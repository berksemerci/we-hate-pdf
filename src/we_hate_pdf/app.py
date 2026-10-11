from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from . import __version__
from .conversion_service import pdf_to_docx, pdf_to_xlsx
from .errors import PdfToolError
from .pdf_service import compose_pdfs, compress_pdf, merge_pdfs, page_count, split_pdf

MAX_FILE_SIZE = 100 * 1024 * 1024
STATIC_DIR = Path(__file__).parent / "static"

app = FastAPI(
    title="We Hate PDF",
    description="Yerel ve açık kaynaklı PDF araç kutusu",
    version=__version__,
    docs_url=None,
    redoc_url=None,
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.exception_handler(PdfToolError)
async def pdf_error_handler(_request: Request, exc: PdfToolError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": str(exc)})


async def read_upload(file: UploadFile) -> bytes:
    if file.content_type not in {"application/pdf", "application/octet-stream"}:
        raise PdfToolError(f"{file.filename or 'Dosya'} bir PDF gibi görünmüyor.")
    chunks: list[bytes] = []
    total = 0
    while chunk := await file.read(1024 * 1024):
        total += len(chunk)
        if total > MAX_FILE_SIZE:
            raise PdfToolError("Dosya boyutu 100 MB sınırını aşıyor.")
        chunks.append(chunk)
    return b"".join(chunks)


def download(
    data: bytes,
    media_type: str,
    filename: str,
    extra_headers: dict[str, str] | None = None,
) -> Response:
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    headers.update(extra_headers or {})
    return Response(
        content=data,
        media_type=media_type,
        headers=headers,
    )


@app.get("/", include_in_schema=False)
async def home() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "version": __version__}


@app.post("/api/page-count")
async def count_pages(file: UploadFile = File(...)) -> dict[str, int]:
    return {"pages": page_count(await read_upload(file))}


@app.post("/api/merge")
async def merge(files: list[UploadFile] = File(...)) -> Response:
    if len(files) > 30:
        raise PdfToolError("Tek seferde en fazla 30 PDF birleştirilebilir.")
    documents = [await read_upload(file) for file in files]
    return download(merge_pdfs(documents), "application/pdf", "birlestirilmis.pdf")


@app.post("/api/organize")
async def organize(files: list[UploadFile] = File(...), pages: str = Form(...)) -> Response:
    if len(files) > 10:
        raise PdfToolError("Sayfa düzenleyicide en fazla 10 PDF kullanılabilir.")
    result = compose_pdfs([await read_upload(file) for file in files], pages)
    return download(result, "application/pdf", "duzenlenmis.pdf")


@app.post("/api/split")
async def split(file: UploadFile = File(...), groups: str = Form(...)) -> Response:
    result = split_pdf(await read_upload(file), groups)
    return download(result, "application/zip", "bolunmus-pdfler.zip")


@app.post("/api/convert/word")
async def convert_word(
    file: UploadFile = File(...), mode: str = Form("editable")
) -> Response:
    result = pdf_to_docx(await read_upload(file), mode=mode)
    return download(
        result,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "donusturulmus.docx",
    )


@app.post("/api/convert/excel")
async def convert_excel(file: UploadFile = File(...)) -> Response:
    result = pdf_to_xlsx(await read_upload(file))
    return download(
        result,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "donusturulmus.xlsx",
    )


@app.post("/api/compress")
async def compress(file: UploadFile = File(...), level: str = Form("balanced")) -> Response:
    document = await read_upload(file)
    result = compress_pdf(document, level=level)
    saved_percent = max(0, round((1 - len(result) / len(document)) * 100)) if document else 0
    return download(
        result,
        "application/pdf",
        "sikistirilmis.pdf",
        {
            "X-Original-Size": str(len(document)),
            "X-Output-Size": str(len(result)),
            "X-Saved-Percent": str(saved_percent),
        },
    )
