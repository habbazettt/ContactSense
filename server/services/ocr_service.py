"""
OCR Service Module (Google AI Studio Multimodal Integration)

This module provides text extraction from PDF and image files.
- Uses PyMuPDF as a fast, resource-friendly local extractor for digital PDFs.
- Uses Gemini 3.5 Multimodal capabilities to perform high-fidelity verbatim OCR on images (JPG/PNG).
"""

import os
import fitz  # PyMuPDF
import google.generativeai as genai
from PIL import Image


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extracts all text content from a digital PDF file using PyMuPDF.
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


import time
import logging

logger = logging.getLogger("uvicorn.error")

def extract_text_from_image(file_path: str) -> str:
    """
    Extracts all textual content from a scanned contract image (JPG/PNG)
    verbatim using Gemini 3.5 Multimodal capabilities.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY environment variable is not configured. "
            "Please check your server/.env file."
        )

    # 1. Open the image using Pillow
    try:
        img = Image.open(file_path)
    except Exception as e:
        raise ValueError(f"Failed to open image file: {str(e)}")

    # 2. Configure and invoke Gemini 3.5 Flash Multimodality
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(
        "gemini-3.5-flash",
        system_instruction="You are an expert high-fidelity document OCR scanner. Your only job is to extract text verbatim from input images."
    )

    prompt = (
        "Extract all textual content from this scanned document page verbatim. "
        "Do not summarize, do not translate, and do not add any comments or headers. "
        "Return the extracted text exactly as it appears in the document."
    )

    logger.info("🛰️ [Gemini API] Requesting scanned image multimodal text extraction...")
    
    safety_settings = [
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
    ]

    start_time = time.perf_counter()
    try:
        response = model.generate_content(
            [prompt, img],
            safety_settings=safety_settings
        )
        duration = time.perf_counter() - start_time
        logger.info(f"✨ [Gemini API] OCR extraction successfully returned in: {duration:.4f}s")
        
        if not response.text:
            raise Exception("Gemini returned an empty text extraction response.")
        return response.text
    except Exception as e:
        logger.error(f"❌ [Gemini API] OCR extraction failed: {str(e)}")
        raise Exception(f"Gemini Multimodal OCR text extraction failed: {str(e)}")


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
