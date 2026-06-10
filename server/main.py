from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import uvicorn
from dotenv import load_dotenv

from routers import document_router, analysis_router, financial_router, feedback_router

# Load environment variables
load_dotenv()

# -------------------------------------------------------------------
# API Documentation Metadata
# -------------------------------------------------------------------
API_DESCRIPTION = """
## ContractSense AI — Backend API

**Strategic Employment Risk & Financial Intelligence Platform**

Platform ini menganalisis dokumen kontrak kerja menggunakan AI untuk:

- 📄 **Document Ingestion** — Upload & ekstraksi teks dari PDF/gambar (OCR).
- 🔒 **PII Sanitization** — Menyamarkan data pribadi sensitif (NIK, No. HP, dsb).
- ⚖️ **Risk Audit Engine** — Mendeteksi klausul berbahaya & memberikan skor risiko (1-100).
- 💰 **Financial Simulator** — Kalkulasi PPh 21 TER 2026 & BPJS untuk estimasi Take Home Pay.
- 📊 **Market Benchmarking** — Perbandingan kompensasi terhadap rata-rata industri.
- 📝 **Report Export** — Generate laporan audit profesional dalam format PDF.

### Arsitektur
- **Stateless Processing** — Tidak ada data yang disimpan secara permanen.
- **ITGC Compliant** — Seluruh file sementara dihapus otomatis setelah setiap sesi.

### Rate Limiting
- Upload dokumen: **5 request / jam** per IP.
"""

TAGS_METADATA = [
    {
        "name": "Health",
        "description": "Endpoint untuk memeriksa status server.",
    },
    {
        "name": "Documents",
        "description": "Upload dokumen kontrak kerja (PDF/JPG/PNG). "
                       "File divalidasi, disimpan sementara, lalu diekstrak teksnya via OCR.",
    },
    {
        "name": "Analysis",
        "description": "Pipeline audit end-to-end: Upload → OCR → PII Sanitization → "
                       "AI Risk Analysis. Mengembalikan skor risiko (1-100), daftar klausul "
                       "berbahaya, dan parameter finansial.",
    },
    {
        "name": "Financial",
        "description": "Simulasi Take Home Pay (THP) menggunakan PPh 21 TER 2026 & BPJS, "
                       "serta generate laporan audit profesional dalam format PDF.",
    },
    {
        "name": "Feedback",
        "description": "Endpoint penerimaan feedback pengguna. "
                       "Data dicatat ke server log (stateless, tanpa database persisten).",
    },
]

# -------------------------------------------------------------------
# App Initialization
# -------------------------------------------------------------------
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="ContractSense AI",
    description=API_DESCRIPTION,
    version="1.0.0",
    openapi_tags=TAGS_METADATA,
    docs_url="/docs",
    redoc_url="/redoc",
    contact={
        "name": "ContractSense AI Team",
    },
    license_info={
        "name": "Private / Portfolio Project",
    },
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------------
# Routers
# -------------------------------------------------------------------
app.include_router(document_router)
app.include_router(analysis_router)
app.include_router(financial_router)
app.include_router(feedback_router)

# -------------------------------------------------------------------
# Health Check
# -------------------------------------------------------------------
@app.get("/health", tags=["Health"])
@limiter.limit("60/minute")
def health_check(request: Request):
    """
    Memeriksa apakah server backend berjalan dengan baik.

    **Response:**
    - `status`: `"ok"` jika server aktif.
    - `message`: Pesan konfirmasi.
    """
    return {"status": "ok", "message": "ContractSense AI Backend is running."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

