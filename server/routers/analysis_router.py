"""
Analysis Router — Orchestrates the full contract audit pipeline.

Pipeline: Upload → OCR → PII Sanitization → AI Analysis → Response + Cleanup

Endpoints:
    POST /api/v1/analysis/full-audit/
"""

import os
from fastapi import APIRouter, UploadFile, File, HTTPException, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from utils.file_manager import create_temp_directory, cleanup_temp_directory
from services.ocr_service import extract_text
from services.sanitizer_service import sanitize_pii
from services.ai_service import analyze_contract

router = APIRouter(prefix="/api/v1/analysis", tags=["Analysis"])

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

limiter = Limiter(key_func=get_remote_address)


# -------------------------------------------------------------------
# Helpers (shared validation logic)
# -------------------------------------------------------------------
def _validate_file(filename: str, content_type: str | None):
    """Validate file extension and MIME type."""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' not allowed. Accepted: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    if content_type and content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Content type '{content_type}' not allowed.",
        )


async def _read_file(file: UploadFile) -> bytes:
    """Read and validate file size."""
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(contents)} bytes). Max: {MAX_FILE_SIZE_BYTES} bytes (5 MB).",
        )
    return contents


import time
import logging

logger = logging.getLogger("uvicorn.error")

# -------------------------------------------------------------------
# Endpoint
# -------------------------------------------------------------------
@router.post(
    "/full-audit/",
    summary="Audit Lengkap Kontrak Kerja",
    response_description="Hasil audit risiko, sanitasi PII, dan parameter finansial.",
    responses={
        400: {"description": "File tidak valid atau tipe tidak didukung."},
        413: {"description": "Ukuran file melebihi batas 5 MB."},
        429: {"description": "Rate limit terlampaui (maks 5 audit/jam)."},
    },
)
@limiter.limit("5/hour")
async def full_audit(request: Request, file: UploadFile = File(...)):
    """
    Pipeline audit kontrak kerja end-to-end:

    1. **Validasi** — Cek ekstensi, MIME type, dan ukuran file.
    2. **OCR** — Ekstraksi teks dari PDF/gambar (PyMuPDF / Cloud Vision).
    3. **PII Sanitization** — Deteksi & masking data pribadi (NIK, No. HP, Email).
    4. **AI Analysis** — Analisis 8 pilar risiko hukum + ekstraksi parameter finansial.
    5. **Cleanup** — Hapus seluruh file sementara (stateless).

    **Rate Limit:** 5 request per jam per IP.
    """
    logger.info("=========================================")
    logger.info("🚀 STARTING E2E CONTRACT AUDIT PIPELINE")
    logger.info("=========================================")
    
    start_total = time.perf_counter()

    # 1. Validate
    start_val = time.perf_counter()
    _validate_file(file.filename or "unknown", file.content_type)
    contents = await _read_file(file)
    logger.info(f"👉 [PERF] 1. File Validation & Read: {time.perf_counter() - start_val:.4f}s (Size: {len(contents) / 1024:.2f} KB)")

    # 2. Save to temp directory
    start_temp = time.perf_counter()
    temp_dir = create_temp_directory()

    try:
        safe_filename = os.path.basename(file.filename or "upload")
        file_path = os.path.join(temp_dir, safe_filename)

        with open(file_path, "wb") as f:
            f.write(contents)
        logger.info(f"👉 [PERF] 2. Storing ephemeral file on disk: {time.perf_counter() - start_temp:.4f}s")

        # 3. OCR — extract text
        start_ocr = time.perf_counter()
        logger.info(f"🔍 [OCR] Extracting text content from {safe_filename}...")
        raw_text = extract_text(file_path)
        logger.info(f"👉 [PERF] 3. OCR Text Extraction completed: {time.perf_counter() - start_ocr:.4f}s (Extracted: {len(raw_text)} chars)")

        # 4. PII Sanitization
        start_sanitize = time.perf_counter()
        sanitization = sanitize_pii(raw_text)
        logger.info(f"👉 [PERF] 4. Local PII Regex Sanitization: {time.perf_counter() - start_sanitize:.4f}s (Masked: {sanitization.masked_count} sensitive fields)")

        # 5. AI Analysis
        start_ai = time.perf_counter()
        logger.info("🤖 [AI] Sending PII-masked text payload to Gemini 3.5 Flash Model...")
        audit_result = analyze_contract(sanitization.sanitized_text)
        logger.info(f"👉 [PERF] 5. Gemini 3.5 Flash Analysis & Parsing: {time.perf_counter() - start_ai:.4f}s")

        total_time = time.perf_counter() - start_total
        logger.info("=========================================")
        logger.info(f"✨ SUCCESS: FULL PIPELINE COMPLETED IN: {total_time:.4f}s")
        logger.info("=========================================")

        return {
            "status": "success",
            "document_meta": {
                "file_name": safe_filename,
                "file_size_bytes": len(contents),
                "status": "SANITIZED",
                "pii_masked_count": sanitization.masked_count,
                "pii_details": sanitization.details,
                "sanitized_text": sanitization.sanitized_text,
            },
            "audit_result": audit_result,
        }

    except ValueError as e:
        logger.error(f"❌ PIPELINE ERROR: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"❌ PIPELINE CRITICAL ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        # 6. Stateless cleanup
        start_cleanup = time.perf_counter()
        cleanup_temp_directory(temp_dir)
        logger.info(f"🧹 [ITGC] Stateless RAM & Disk Cleanup took: {time.perf_counter() - start_cleanup:.4f}s")
