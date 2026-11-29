from __future__ import annotations

import re
import unicodedata
from collections.abc import Callable
from pathlib import Path
from urllib.parse import quote

from fastapi import FastAPI, File, Form, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from . import __version__
from .conversion_service import pdf_to_docx, pdf_to_xlsx
from .errors import PdfToolError
from .pdf_service import compose_pdfs, compress_pdf, merge_pdfs, page_count, split_pdf
from .preview import PDFIUM_LOCK, render_thumbnail
from .store import MemoryStore

MAX_FILE_SIZE = 100 * 1024 * 1024
STATIC_DIR = Path(__file__).parent / "static"

PDF_TYPE = "application/pdf"
ZIP_TYPE = "application/zip"
DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

app = FastAPI(
    title="We Hate PDF",
    description="Yerel ve açık kaynaklı PDF araç kutusu",
    version=__version__,
    docs_url=None,
    redoc_url=None,
)
# Reject requests whose Host header is not local (blocks DNS-rebinding attacks).
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["127.0.0.1", "localhost", "testserver"],
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

app.state.desktop = False
app.state.startup_files = []  # PDFs passed on the command line ("Open with…")
documents = MemoryStore(max_bytes=600 * 1024 * 1024, max_items=40)
results = MemoryStore(max_bytes=800 * 1024 * 1024, max_items=12)
thumbnails = MemoryStore(max_bytes=64 * 1024 * 1024, max_items=4000)
_thumbnail_keys: dict[tuple[str, int, int], str] = {}


@app.exception_handler(PdfToolError)
async def pdf_error_handler(_request: Request, exc: PdfToolError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": str(exc)})


@app.middleware("http")
async def security_headers(request: Request, call_next: Callable) -> Response:
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    # Kept permissive for scripts: the desktop webviews inject their JS bridge.
    response.headers.setdefault("Content-Security-Policy", "frame-ancestors 'none'")
    return response


async def read_upload(file: UploadFile) -> bytes:
    if file.content_type not in {PDF_TYPE, "application/octet-stream", "", None}:
        raise PdfToolError(f"{file.filename or 'Dosya'} bir PDF gibi görünmüyor.")
    chunks: list[bytes] = []
    total = 0
    while chunk := await file.read(1024 * 1024):
        total += len(chunk)
        if total > MAX_FILE_SIZE:
            raise PdfToolError("Dosya boyutu 100 MB sınırını aşıyor.")
        chunks.append(chunk)
    return b"".join(chunks)


def output_name(source: str | None, suffix: str, extension: str) -> str:
    """Build a friendly output filename such as ``rapor-birlestirilmis.pdf``."""
    stem = Path(source or "").stem.strip() or "belge"
    stem = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', "-", stem)[:80].strip(" .-") or "belge"
    return f"{stem}{'-' + suffix if suffix else ''}.{extension}"


def _ascii_fallback(filename: str) -> str:
    normalized = unicodedata.normalize("NFKD", filename.replace("ı", "i").replace("İ", "I"))
    ascii_name = normalized.encode("ascii", "ignore").decode()
    return re.sub(r'[^A-Za-z0-9._-]+', "-", ascii_name) or "sonuc"


def download(
    data: bytes,
    media_type: str,
    filename: str,
    extra_headers: dict[str, str] | None = None,
) -> Response:
    headers = {
        "Content-Disposition": (
            f'attachment; filename="{_ascii_fallback(filename)}"; '
            f"filename*=UTF-8''{quote(filename)}"
        ),
        "Cache-Control": "no-store",
    }
    headers.update(extra_headers or {})
    if app.state.desktop:
        # The desktop shell saves results through a native dialog; keep a copy for it.
        headers["X-Result-Id"] = results.put(data, filename)
    return Response(content=data, media_type=media_type, headers=headers)


@app.get("/", include_in_schema=False)
async def home() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-store"})


@app.get("/api/health")
async def health() -> dict[str, object]:
    return {"status": "ok", "version": __version__, "desktop": bool(app.state.desktop)}


@app.get("/api/startup-files")
async def startup_files() -> list[dict[str, object]]:
    return [
        {"index": index, "name": path.name}
        for index, path in enumerate(app.state.startup_files)
    ]


@app.get("/api/startup-files/{index}")
async def startup_file(index: int) -> Response:
    files = app.state.startup_files
    if index < 0 or index >= len(files):
        return JSONResponse(status_code=404, content={"detail": "Dosya bulunamadı."})
    path = files[index]
    try:
        if path.stat().st_size > MAX_FILE_SIZE:
            raise PdfToolError(f"{path.name}: dosya boyutu 100 MB sınırını aşıyor.")
        data = await run_in_threadpool(path.read_bytes)
    except OSError as exc:
        raise PdfToolError(f"{path.name} okunamadı.") from exc
    return Response(content=data, media_type=PDF_TYPE, headers={"Cache-Control": "no-store"})


@app.post("/api/page-count")
async def count_pages(file: UploadFile = File(...)) -> dict[str, int]:
    data = await read_upload(file)
    return {"pages": await run_in_threadpool(page_count, data)}


@app.post("/api/documents")
async def register_document(file: UploadFile = File(...)) -> dict[str, object]:
    """Keep a PDF in memory for page previews and return its page count."""
    data = await read_upload(file)
    pages = await run_in_threadpool(page_count, data)
    key = documents.put(data, file.filename or "belge.pdf", pages=pages)
    return {"id": key, "pages": pages, "name": file.filename, "size": len(data)}


@app.get("/api/documents/{document_id}/pages/{page_number}/thumbnail")
async def page_thumbnail(
    document_id: str,
    page_number: int,
    width: int = Query(180, ge=48, le=640),
) -> Response:
    width = (width + 15) // 16 * 16  # bucket widths so the cache stays useful
    cache_key = (document_id, page_number, width)
    cached_key = _thumbnail_keys.get(cache_key)
    cached = thumbnails.get(cached_key) if cached_key else None
    if cached is None:
        document = documents.get(document_id)
        if document is None:
            return JSONResponse(status_code=404, content={"detail": "Belge önizlemesi bulunamadı."})
        image = await run_in_threadpool(render_thumbnail, document.data, page_number, width)
        _thumbnail_keys[cache_key] = thumbnails.put(image, "thumb.jpg")
    else:
        image = cached.data
    return Response(
        content=image,
        media_type="image/jpeg",
        headers={"Cache-Control": "private, max-age=3600"},
    )


@app.delete("/api/documents/{document_id}", status_code=204)
async def forget_document(document_id: str) -> Response:
    documents.pop(document_id)
    for key in [key for key in _thumbnail_keys if key[0] == document_id]:
        thumbnails.pop(_thumbnail_keys.pop(key))
    return Response(status_code=204)


@app.post("/api/merge")
async def merge(files: list[UploadFile] = File(...)) -> Response:
    if len(files) > 30:
        raise PdfToolError("Tek seferde en fazla 30 PDF birleştirilebilir.")
    data = [await read_upload(file) for file in files]
    result = await run_in_threadpool(merge_pdfs, data)
    return download(result, PDF_TYPE, output_name(files[0].filename, "birlestirilmis", "pdf"))


@app.post("/api/organize")
async def organize(files: list[UploadFile] = File(...), pages: str = Form(...)) -> Response:
    if len(files) > 10:
        raise PdfToolError("Sayfa düzenleyicide en fazla 10 PDF kullanılabilir.")
    data = [await read_upload(file) for file in files]
    result = await run_in_threadpool(compose_pdfs, data, pages)
    return download(result, PDF_TYPE, output_name(files[0].filename, "duzenlenmis", "pdf"))


@app.post("/api/split")
async def split(file: UploadFile = File(...), groups: str = Form(...)) -> Response:
    data = await read_upload(file)
    stem = Path(output_name(file.filename, "", "pdf")).stem
    result = await run_in_threadpool(split_pdf, data, groups, stem)
    return download(result, ZIP_TYPE, output_name(file.filename, "bolumler", "zip"))


def _locked_docx(data: bytes, mode: str) -> bytes:
    with PDFIUM_LOCK:
        return pdf_to_docx(data, mode=mode)


@app.post("/api/convert/word")
async def convert_word(file: UploadFile = File(...), mode: str = Form("editable")) -> Response:
    data = await read_upload(file)
    result = await run_in_threadpool(_locked_docx, data, mode)
    return download(result, DOCX_TYPE, output_name(file.filename, "", "docx"))


@app.post("/api/convert/excel")
async def convert_excel(file: UploadFile = File(...)) -> Response:
    data = await read_upload(file)
    result = await run_in_threadpool(pdf_to_xlsx, data)
    return download(result, XLSX_TYPE, output_name(file.filename, "", "xlsx"))


@app.post("/api/compress")
async def compress(file: UploadFile = File(...), level: str = Form("balanced")) -> Response:
    document = await read_upload(file)
    result = await run_in_threadpool(compress_pdf, document, level)
    saved_percent = max(0, round((1 - len(result) / len(document)) * 100)) if document else 0
    return download(
        result,
        PDF_TYPE,
        output_name(file.filename, "sikistirilmis", "pdf"),
        {
            "X-Original-Size": str(len(document)),
            "X-Output-Size": str(len(result)),
            "X-Saved-Percent": str(saved_percent),
        },
    )
