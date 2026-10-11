from __future__ import annotations

import re
from io import BytesIO

import pdfplumber
from docx import Document
from openpyxl import Workbook

from .errors import PdfToolError


def _open_pdf(document: bytes):
    if not document:
        raise PdfToolError("PDF dosyası boş.")
    try:
        return pdfplumber.open(BytesIO(document))
    except Exception as exc:
        raise PdfToolError("Dosya geçerli veya okunabilir bir PDF değil.") from exc


def pdf_to_docx(document: bytes) -> bytes:
    """Extract readable text into a DOCX, preserving page boundaries."""
    output_document = Document()
    with _open_pdf(document) as pdf:
        if not pdf.pages:
            raise PdfToolError("PDF dosyasında sayfa bulunamadı.")
        for number, page in enumerate(pdf.pages, start=1):
            output_document.add_heading(f"Sayfa {number}", level=1)
            text = page.extract_text(x_tolerance=2, y_tolerance=3) or ""
            if text.strip():
                for paragraph in re.split(r"\n\s*\n", text):
                    output_document.add_paragraph(paragraph.strip())
            else:
                output_document.add_paragraph("[Bu sayfada çıkarılabilir metin bulunamadı]")
            if number < len(pdf.pages):
                output_document.add_page_break()
    output = BytesIO()
    output_document.save(output)
    return output.getvalue()


def _safe_cell(value: object) -> object:
    if isinstance(value, str) and value.startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


def pdf_to_xlsx(document: bytes) -> bytes:
    """Extract detected tables; fall back to one text row per PDF line."""
    workbook = Workbook()
    workbook.remove(workbook.active)
    with _open_pdf(document) as pdf:
        if not pdf.pages:
            raise PdfToolError("PDF dosyasında sayfa bulunamadı.")
        for page_number, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables()
            if tables:
                for table_number, table in enumerate(tables, start=1):
                    title = f"S{page_number}-Tablo{table_number}"[:31]
                    sheet = workbook.create_sheet(title=title)
                    for row in table:
                        sheet.append([_safe_cell(cell or "") for cell in row])
            else:
                sheet = workbook.create_sheet(title=f"Sayfa {page_number}")
                text = page.extract_text() or ""
                for line in text.splitlines():
                    sheet.append([_safe_cell(line)])
                if not text:
                    sheet.append(["Bu sayfada çıkarılabilir veri bulunamadı"])
    output = BytesIO()
    workbook.save(output)
    return output.getvalue()
