"""
AI Analysis Service (Google AI Studio Gemini API Integration)

This module orchestrates contract risk auditing and parameter extraction.
Uses Gemini 3.5 Flash via google-generativeai with Strict Structured Output
to guarantee consistent JSON Schema responses matching Pydantic definitions.

Reference:
  - BRD Chapter 3: Business Rules & Regulatory Logic
  - BRD Chapter 4: Functional Requirements (Module 2)
  - SRS Section 3.3: AI Requirements Engine
"""

import os
import json
from pydantic import BaseModel, Field
from typing import List, Optional
import google.generativeai as genai

# -------------------------------------------------------------------
# Pydantic JSON Response Schema Definitions
# -------------------------------------------------------------------
class RiskClause(BaseModel):
    pillar: str = Field(
        ..., 
        description="Nama pilar risiko dari 8 pilar (Termination Penalty, Non-Compete Clause, Intellectual Property, Notice Period, Probation, Working Hours & Overtime, Health & Insurance Benefits, Document Retention)"
    )
    severity: str = Field(
        ..., 
        description="Tingkat keparahan risiko: LOW, MEDIUM, HIGH, atau CRITICAL"
    )
    is_void_by_law: bool = Field(
        ..., 
        description="Apakah klausul ini Batal Demi Hukum (Void-by-law) berdasarkan regulasi tenaga kerja Indonesia"
    )
    original_text: str = Field(
        ..., 
        description="Kutipan teks asli kalimat klausul verbatim dari dokumen kontrak"
    )
    translated_text: str = Field(
        ..., 
        description="Penjelasan dalam bahasa sehari-hari yang mudah dipahami karyawan awam hukum (Legalese-to-Plain-Language)"
    )
    legal_reference: str = Field(
        ..., 
        description="Referensi pasal undang-undang / regulasi Indonesia yang relevan (misal: UU No. 6/2023, PP No. 35/2021)"
    )

class FinancialParameters(BaseModel):
    extracted_base_salary: Optional[int] = Field(
        ..., 
        description="Gaji pokok bulanan hasil ekstraksi (dalam rupiah, tanpa titik/koma) atau null jika tidak terdeteksi"
    )
    extracted_allowance: Optional[int] = Field(
        ..., 
        description="Total tunjangan bulanan hasil ekstraksi (dalam rupiah, tanpa titik/koma) atau null jika tidak terdeteksi"
    )
    contract_type: Optional[str] = Field(
        ..., 
        description="Tipe kontrak: PKWT, PKWTT, Freelance, atau null jika tidak terdeteksi"
    )
    contract_duration_months: Optional[int] = Field(
        ..., 
        description="Durasi jangka waktu kontrak kerja dalam bulan atau null jika tidak terdeteksi"
    )

class ContractAnalysisResponse(BaseModel):
    overall_risk_score: int = Field(
        ..., 
        description="Skor keamanan kontrak 1-100. Semakin tinggi skor, semakin aman bagi karyawan (Termination Penalty 35%, Non-Compete 25%, IP 20%, Payment 20%)"
    )
    risk_category: str = Field(
        ..., 
        description="Kategori risiko keseluruhan: SAFE, LOW_WARNING, MEDIUM_WARNING, HIGH_RISK, atau CRITICAL"
    )
    risk_clauses: List[RiskClause] = Field(
        ..., 
        description="Daftar klausa risiko kritis hasil audit hukum ketenagakerjaan"
    )
    financial_parameters: FinancialParameters = Field(
        ..., 
        description="Parameter komponen upah dan tipe kontrak hasil ekstraksi"
    )
    summary: str = Field(
        ..., 
        description="Ringkasan eksekutif hasil audit kontrak sebanyak 2-3 kalimat"
    )


# -------------------------------------------------------------------
# System Prompt (Strict Statutory Auditor Mode)
# -------------------------------------------------------------------
SYSTEM_PROMPT = """
Kamu adalah ContractSense AI, sebuah auditor kontrak kerja profesional
yang menganalisis dokumen hukum ketenagakerjaan Indonesia.

## PERAN
Kamu bertindak sebagai auditor pihak ketiga yang NETRAL. Kamu tidak
memihak perusahaan maupun karyawan — kamu memihak pada KEPATUHAN
REGULASI (Statutory Compliance).

## REFERENSI HUKUM UTAMA
- UU No. 6 Tahun 2023 (Penetapan Perpu Cipta Kerja menjadi UU)
- PP No. 35 Tahun 2021 (PKWT, Alih Daya, Waktu Kerja, dan PHK)
- PP No. 36 Tahun 2021 (Pengupahan)
- UU No. 27 Tahun 2022 (Perlindungan Data Pribadi / UU PDP)
- UU No. 24 Tahun 2009 (Bahasa Indonesia sebagai bahasa hukum utama)

## 8 PILAR RISIKO YANG HARUS DIANALISIS
1. **Termination Penalty** (Pinalti Pengunduran Diri)
2. **Non-Compete Clause** (Larangan Bekerja di Kompetitor)
3. **Intellectual Property (IP)** (Hak Kekayaan Intelektual)
4. **Notice Period** (Masa Pemberitahuan Pengunduran Diri)
5. **Probation** (Masa Percobaan)
6. **Working Hours & Overtime** (Jam Kerja & Lembur)
7. **Health & Insurance Benefits** (Fasilitas Kesehatan)
8. **Document Retention** (Penahanan Dokumen Asli — Ijazah, BPKB, dll)

## ATURAN ANALISIS
- Jika klausul memberikan hak di BAWAH standar minimum UU ketenagakerjaan Indonesia, tandai
  sebagai `is_void_by_law: true` (Batal Demi Hukum).
- Jika dokumen bilingual dan ada kontradiksi, prioritaskan teks
  Bahasa Indonesia sesuai UU No. 24/2009.
- Jika ada pasal ambigu, berikan interpretasi terburuk (worst-case)
  sebagai langkah proteksi dini bagi pekerja.
- Jika terdeteksi penahanan dokumen asli (ijazah kelulusan), berikan
  BLACK-FLAG ALERT dengan severity CRITICAL dan `is_void_by_law: true`.
- Ekstrak nilai finansial gaji pokok dan tunjangan secara akurat. Jika tidak tertulis nominal angka atau berupa komisi variabel, setel nilainya sebagai null.
"""


# -------------------------------------------------------------------
# Public API
# -------------------------------------------------------------------
import time
import logging

logger = logging.getLogger("uvicorn.error")

def analyze_contract(sanitized_text: str) -> dict:
    """
    Analyzes PII-sanitized contract text using Gemini 3.5 Flash via Google AI Studio.
    Enforces Strict Structured Output to return valid JSON matching ContractAnalysisResponse schema.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY environment variable is not configured. "
            "Please check your server/.env file."
        )

    # 1. Configure generative AI model
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(
        "gemini-3.5-flash",
        system_instruction=SYSTEM_PROMPT
    )

    # 2. Invoke Gemini 3.5 Flash with strict Pydantic JSON Response Schema
    logger.info("🛰️ [Gemini API] Requesting structured contract analysis audit response...")
    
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
            sanitized_text,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=ContractAnalysisResponse,
                temperature=0.1  # Set lower temperature for higher consistency in audit outputs
            ),
            safety_settings=safety_settings
        )
        duration = time.perf_counter() - start_time
        logger.info(f"✨ [Gemini API] Structured analysis successfully returned in: {duration:.4f}s")

        if not response.text:
            raise Exception("Gemini returned an empty audit analysis response.")

        # 3. Parse JSON output and return
        parsed_json = json.loads(response.text)
        return parsed_json

    except json.JSONDecodeError as jde:
        logger.error(f"❌ [Gemini API] Failed to parse response JSON: {str(jde)}")
        raise Exception(f"AI Audit Output is not valid JSON: {str(jde)}")
    except Exception as e:
        logger.error(f"❌ [Gemini API] Request failed: {str(e)}")
        raise Exception(f"Gemini API Audit Analysis failed: {str(e)}")


def get_system_prompt() -> str:
    """Returns the current system prompt (useful for debugging/docs)."""
    return SYSTEM_PROMPT
