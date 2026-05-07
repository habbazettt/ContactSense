"""
Financial Router — Handles tax simulation and PDF report generation.

Endpoints:
    POST /api/v1/financial/simulate/    — Calculate THP from salary inputs
    POST /api/v1/reports/generate/      — Generate downloadable PDF audit report
"""

import os
import dataclasses
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response
from pydantic import BaseModel, Field
from slowapi import Limiter
from slowapi.util import get_remote_address

from services.financial_service import simulate_thp, PTKP_MAP
from services.pdf_service import generate_audit_pdf
from utils.file_manager import create_temp_directory, cleanup_temp_directory

router = APIRouter(prefix="/api/v1", tags=["Financial"])

limiter = Limiter(key_func=get_remote_address)


# ===================================================================
# Request / Response Models
# ===================================================================
class SimulationRequest(BaseModel):
    base_salary: int = Field(..., gt=0, description="Gaji pokok bulanan (Rp)")
    allowance: int = Field(0, ge=0, description="Total tunjangan tetap (Rp)")
    ptkp_status: str = Field(
        "TK/0",
        description="Status PTKP: TK/0, TK/1, TK/2, TK/3, K/0, K/1, K/2, K/3",
    )
    has_npwp: bool = Field(True, description="Apakah memiliki NPWP?")


class ReportRequest(BaseModel):
    """Full audit data to be compiled into a PDF report."""
    audit_result: dict = Field(..., description="Output dari AI analysis")
    financial_data: dict | None = Field(None, description="Output dari simulasi finansial")
    document_meta: dict | None = Field(None, description="Metadata dokumen")


# ===================================================================
# Endpoints
# ===================================================================
@router.post(
    "/financial/simulate/",
    summary="Simulasi Take Home Pay",
    response_description="Rincian potongan BPJS, PPh 21 TER 2026, dan estimasi THP.",
    responses={
        400: {"description": "Status PTKP tidak valid."},
    },
)
@limiter.limit("30/minute")
async def simulate_salary(request: Request, body: SimulationRequest):
    """
    Menghitung estimasi Take Home Pay bulanan berdasarkan:

    - **Gaji Pokok** + **Tunjangan Tetap** = Pendapatan Bruto
    - Potongan **BPJS** (JHT 2%, JP 1%, Kesehatan 1%) dengan ceiling 2026
    - Potongan **PPh 21 TER 2026** sesuai kategori PTKP (A/B/C)
    - Surcharge **+20%** jika tidak memiliki NPWP

    **Status PTKP yang diterima:**
    `TK/0`, `TK/1`, `TK/2`, `TK/3`, `K/0`, `K/1`, `K/2`, `K/3`
    """
    try:
        result = simulate_thp(
            base_salary=body.base_salary,
            allowance=body.allowance,
            ptkp_status=body.ptkp_status,
            has_npwp=body.has_npwp,
        )
        return {
            "status": "success",
            "simulation": dataclasses.asdict(result),
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post(
    "/reports/generate/",
    summary="Generate PDF Audit Report",
    response_description="File PDF laporan audit profesional.",
    responses={
        400: {"description": "Data audit tidak lengkap."},
    },
)
@limiter.limit("10/hour")
async def generate_report(request: Request, body: ReportRequest):
    """
    Mengkompilasi hasil audit risiko dan simulasi finansial ke dalam
    **laporan PDF profesional** berformat A4.

    **Isi Laporan:**
    1. Header & Session ID
    2. Executive Summary (Safety Score + Kategori Risiko)
    3. Risk Clause Breakdown (color-coded)
    4. Financial & Tax Projection (TER 2026)
    5. Disclaimer

    PDF langsung dikembalikan sebagai *response body* yang dapat diunduh.
    Seluruh file sementara dihapus setelah respons terkirim (**Stateless**).
    """
    temp_dir = create_temp_directory()

    try:
        pdf_bytes = generate_audit_pdf(
            audit_result=body.audit_result,
            financial_data=body.financial_data,
            document_meta=body.document_meta,
        )

        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=ContractSense_Audit_Report.pdf",
            },
        )

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"PDF generation failed: {str(e)}")

    finally:
        # Stateless cleanup
        cleanup_temp_directory(temp_dir)
