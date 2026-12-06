"""Extract raw text from an uploaded resume PDF."""
from __future__ import annotations

import io

from pypdf import PdfReader
from pypdf.errors import PdfReadError


class PdfExtractionError(Exception):
    """Raised when a PDF can't be read or contains no extractable text."""


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract and concatenate text from every page of a PDF.

    Raises PdfExtractionError for a corrupt file or a PDF with no
    extractable text (e.g. a pure image scan with no text layer).
    """
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
    except PdfReadError as exc:
        raise PdfExtractionError(f"Could not read this PDF: {exc}") from exc
    except Exception as exc:  # pypdf can raise a few different error types
        raise PdfExtractionError(f"Could not read this PDF: {exc}") from exc

    if reader.is_encrypted:
        try:
            reader.decrypt("")
        except Exception as exc:
            raise PdfExtractionError("This PDF is password-protected.") from exc

    text_parts: list[str] = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)

    text = "\n".join(text_parts).strip()
    if not text:
        raise PdfExtractionError(
            "No text could be extracted from this PDF. It may be a scanned "
            "image without a text layer — try a text-based PDF export of the resume."
        )
    return text
