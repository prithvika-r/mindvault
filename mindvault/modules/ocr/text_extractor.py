"""Lightweight text extractor for documents using OCR and native extraction methods.

This module provides a TextExtractor class that can extract text from various file formats:
- PDFs (using PyPDF2 with OCR fallback via pdf2image + pytesseract)
- Images (using pytesseract)
- DOCX files (using python-docx)
"""

from pathlib import Path
import os

from typing import Union

try:
    import pytesseract
except Exception:  # pragma: no cover - import check
    pytesseract = None

try:
    from pdf2image import convert_from_path
except Exception:  # pdf2image may be missing
    convert_from_path = None

try:
    from PyPDF2 import PdfReader
except Exception:  # PyPDF2 may be missing
    PdfReader = None

try:
    import docx
except Exception:  # python-docx may be missing
    docx = None

from PIL import Image


class TextExtractor:
    """Simple OCR helper.

    Usage:
        extractor = TextExtractor(tesseract_cmd=None)
        text = extractor.process("path/to/cert.pdf")
    """

    def __init__(self, tesseract_cmd: str = None):
        # If a tesseract_cmd is provided, set it on pytesseract
        if tesseract_cmd and pytesseract is not None:
            pytesseract.pytesseract.tesseract_cmd = tesseract_cmd
        # Else, honor env var if present
        elif pytesseract is not None:
            env_cmd = os.environ.get("MINDVAULT_TESSERACT")
            if env_cmd:
                pytesseract.pytesseract.tesseract_cmd = env_cmd

    def extract_from_image(self, image_path: Union[str, Path]) -> str:
        """Extract text from an image file using pytesseract."""
        if pytesseract is None:
            raise RuntimeError("pytesseract is not installed")

        image = Image.open(image_path)
        return pytesseract.image_to_string(image)

    def extract_from_pdf(self, pdf_path: Union[str, Path]) -> str:
        """Extract text from PDF using PyPDF2, with OCR fallback if needed.

        First attempts to extract text directly using PyPDF2.
        If no text is found (scanned PDF), falls back to OCR using pdf2image + pytesseract.
        """
        if PdfReader is None:
            raise RuntimeError("PyPDF2 is not installed")

        # First try native PDF text extraction
        text = ""
        reader = PdfReader(str(pdf_path))
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

        # If no text was found, fall back to OCR
        if not text.strip():
            if convert_from_path is None:
                raise RuntimeError("pdf2image is not installed")
            if pytesseract is None:
                raise RuntimeError("pytesseract is not installed")

            pages = convert_from_path(str(pdf_path))
            texts = []
            for page in pages:
                texts.append(pytesseract.image_to_string(page))
            text = "\n\n".join(texts)

        return text

    def extract_from_docx(self, docx_path: Union[str, Path]) -> str:
        """Extract text from a DOCX file using python-docx."""
        if docx is None:
            raise RuntimeError("python-docx is not installed")

        doc = docx.Document(docx_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])

    def process(self, path: Union[str, Path]) -> str:
        """Auto-detect file type by extension and extract text accordingly."""
        path = Path(path)
        if not path.exists():
            raise FileNotFoundError(f"File not found: {path}")

        ext = path.suffix.lower()
        if ext == ".pdf":
            return self.extract_from_pdf(path)
        elif ext in [".png", ".jpg", ".jpeg"]:
            return self.extract_from_image(path)
        elif ext == ".docx":
            return self.extract_from_docx(path)
        else:
            raise ValueError(f"Unsupported file format: {ext}")


__all__ = ["TextExtractor"]