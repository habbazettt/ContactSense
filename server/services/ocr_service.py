"""
OCR Service Module (Mock / Local Fallback)

This module provides text extraction from PDF and image files.
Currently uses PyMuPDF as a local fallback while Google Cloud Vision
credits are being provisioned.

When cloud credits are available, swap the `extract_text` function
to call Google Cloud Vision API instead.
"""

import os
import fitz  # PyMuPDF


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extracts all text content from a PDF file using PyMuPDF.
    Returns concatenated text from all pages.
    """
    doc = fitz.open(file_path)
    pages_text = []

    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text = page.get_text("text")
        if text.strip():
            pages_text.append(text)

    doc.close()
    return "\n\n".join(pages_text)


def extract_text_from_image(file_path: str) -> str:
    """
    Placeholder for image-based text extraction.
    Will be replaced by Google Cloud Vision API (EPIC 8).
    Currently returns a mock notice.
    """
    filename = os.path.basename(file_path)
    return (
        f"[MOCK OCR] Image file '{filename}' received. "
        "Cloud Vision API integration pending (awaiting GCP credits). "
        "Text extraction from images will be available after EPIC 8."
    )


def extract_text(file_path: str) -> str:
    """
    Unified entry point for text extraction.
    Routes to the correct handler based on file extension.
    """
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext in (".jpg", ".jpeg", ".png"):
        return extract_text_from_image(file_path)
    else:
        raise ValueError(f"Unsupported file type: {ext}")
