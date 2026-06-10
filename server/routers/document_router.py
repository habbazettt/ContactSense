"""
Document Router — Handles file upload, validation, and OCR extraction.

Endpoints:
    POST /api/v1/documents/upload/
"""

import os
from fastapi import APIRouter, UploadFile, File, HTTPException, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from utils.file_manager import create_temp_directory, cleanup_temp_directory
from services.ocr_service import extract_text

router = APIRouter(prefix="/api/v1/documents", tags=["Documents"])

# -------------------------------------------------------------------
# Constants
# -------------------------------------------------------------------
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png",
}

# Rate limiter (shares the same instance registered on app.state)
limiter = Limiter(key_func=get_remote_address)


# -------------------------------------------------------------------
# Helpers
# -------------------------------------------------------------------
def _validate_extension(filename: str) -> str:
    """Return the lowercase extension or raise 400."""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' not allowed. Accepted: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    return ext


def _validate_content_type(content_type: str | None):
    """Raise 400 if the MIME type is unexpected."""
    if content_type and content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Content type '{content_type}' not allowed. Accepted: {', '.join(ALLOWED_CONTENT_TYPES)}",
        )


async def _read_and_validate_size(file: UploadFile) -> bytes:
    """Read file bytes and enforce the 5 MB limit."""
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(contents)} bytes). Maximum allowed: {MAX_FILE_SIZE_BYTES} bytes (5 MB).",
        )
    return contents


import time
import logging

logger = logging.getLogger("uvicorn.error")

# -------------------------------------------------------------------
# Endpoint
# -------------------------------------------------------------------
@router.post(
    "/upload/",
    summary="Upload Dokumen Kontrak",
    response_description="Teks hasil ekstraksi beserta metadata file.",
    responses={
        400: {"description": "File type tidak didukung atau file corrupt."},
        413: {"description": "Ukuran file melebihi batas 5 MB."},
        429: {"description": "Rate limit terlampaui (maks 5 upload/jam)."},
    },
)
@limiter.limit("5/hour")
async def upload_document(request: Request, file: UploadFile = File(...)):
    """
    Menerima dokumen kontrak kerja untuk diekstrak teksnya.

    **Alur Proses:**
    1. Validasi ekstensi file (`.pdf`, `.jpg`, `.jpeg`, `.png`).
    2. Validasi MIME type dan batas ukuran (maks **5 MB**).
    3. Simpan file ke *designated timestamped folder* (ephemeral).
    4. Ekstraksi teks via **OCR Service** (saat ini: PyMuPDF untuk PDF).
    5. **Stateless Cleanup** — hapus seluruh file sementara.

    **Catatan:** Endpoint ini terbatas **5 request per jam** per alamat IP.
    """
    logger.info("=========================================")
    logger.info("🚀 STARTING UPLOAD & TEXT EXTRACTION PIPELINE")
    logger.info("=========================================")
    
    start_total = time.perf_counter()

    # Validate file metadata
    start_val = time.perf_counter()
    _validate_extension(file.filename or "unknown")
    _validate_content_type(file.content_type)

    # Read bytes & enforce size limit
    contents = await _read_and_validate_size(file)
    logger.info(f"👉 [PERF] 1. File Validation & Read: {time.perf_counter() - start_val:.4f}s (Size: {len(contents) / 1024:.2f} KB)")

    # Create an isolated temp directory for this request
    start_temp = time.perf_counter()
    temp_dir = create_temp_directory()

    try:
        # Persist file to disk (inside the timestamped folder)
        safe_filename = os.path.basename(file.filename or "upload")
        file_path = os.path.join(temp_dir, safe_filename)

        with open(file_path, "wb") as f:
            f.write(contents)
        logger.info(f"👉 [PERF] 2. Writing ephemeral file on disk: {time.perf_counter() - start_temp:.4f}s")

        # Extract text via OCR service
        start_ocr = time.perf_counter()
        logger.info(f"🔍 [OCR] Extracting text content from {safe_filename}...")
        extracted_text = extract_text(file_path)
        logger.info(f"👉 [PERF] 3. OCR Text Extraction completed: {time.perf_counter() - start_ocr:.4f}s (Extracted: {len(extracted_text)} chars)")

        total_time = time.perf_counter() - start_total
        logger.info("=========================================")
        logger.info(f"✨ SUCCESS: UPLOAD & EXTRACTION COMPLETED IN: {total_time:.4f}s")
        logger.info("=========================================")

        return {
            "status": "success",
            "filename": safe_filename,
            "file_size_bytes": len(contents),
            "extracted_text": extracted_text,
            "temp_directory": os.path.basename(temp_dir),
        }

    except ValueError as e:
        logger.error(f"❌ UPLOAD ERROR: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"❌ UPLOAD CRITICAL ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        # Stateless cleanup — remove all traces
        start_cleanup = time.perf_counter()
        cleanup_temp_directory(temp_dir)
        logger.info(f"🧹 [ITGC] Stateless RAM & Disk Cleanup took: {time.perf_counter() - start_cleanup:.4f}s")
