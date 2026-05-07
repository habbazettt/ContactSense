"""
AI Analysis Service (Mock / Local Fallback)

Contains the system prompt design for Vertex AI (Gemini 1.5) and a
mock response generator for local development while GCP credits are
being provisioned.

When cloud credits are available, replace `analyze_contract()` with
a real call to the Vertex AI SDK.

Reference:
  - BRD Chapter 3: Business Rules & Regulatory Logic
  - BRD Chapter 4: Functional Requirements (Module 2)
  - SRS Section 3.3: AI Requirements Engine
"""

# -------------------------------------------------------------------
# System Prompt (Production-Ready for Vertex AI / Gemini 1.5)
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
- Jika klausul memberikan hak di BAWAH standar minimum UU, tandai
  sebagai `is_void_by_law: true` (Batal Demi Hukum).
- Jika dokumen bilingual dan ada kontradiksi, prioritaskan teks
  Bahasa Indonesia sesuai UU No. 24/2009.
- Jika ada pasal ambigu, berikan interpretasi terburuk (worst-case)
  sebagai langkah proteksi dini bagi pengguna.
- Jika terdeteksi penahanan dokumen asli (ijazah, paspor), berikan
  BLACK-FLAG ALERT dengan severity CRITICAL.

## PEMBOBOTAN RISK SCORE (1-100, semakin tinggi = semakin aman)
- Termination Penalty: 35%
- Non-Compete Clause: 25%
- IP Ownership: 20%
- Payment & Compensation: 20%

## FORMAT OUTPUT
Kamu WAJIB mengembalikan respons dalam format JSON berikut:
{
  "overall_risk_score": <integer 1-100>,
  "risk_category": "<SAFE | LOW_WARNING | MEDIUM_WARNING | HIGH_RISK | CRITICAL>",
  "risk_clauses": [
    {
      "pillar": "<nama pilar>",
      "severity": "<LOW | MEDIUM | HIGH | CRITICAL>",
      "is_void_by_law": <true | false>,
      "original_text": "<kutipan teks asli dari kontrak>",
      "translated_text": "<penjelasan bahasa awam>",
      "legal_reference": "<referensi pasal UU yang relevan>"
    }
  ],
  "financial_parameters": {
    "extracted_base_salary": <integer | null>,
    "extracted_allowance": <integer | null>,
    "contract_type": "<PKWT | PKWTT | Freelance | null>",
    "contract_duration_months": <integer | null>
  },
  "summary": "<ringkasan eksekutif 2-3 kalimat>"
}

JANGAN menambahkan teks apapun di luar JSON. Output HARUS valid JSON.
"""


# -------------------------------------------------------------------
# Mock Response (Simulated Vertex AI output for local development)
# -------------------------------------------------------------------
MOCK_AI_RESPONSE = {
    "overall_risk_score": 58,
    "risk_category": "MEDIUM_WARNING",
    "risk_clauses": [
        {
            "pillar": "Termination Penalty",
            "severity": "HIGH",
            "is_void_by_law": True,
            "original_text": (
                "Pihak Kedua wajib membayar denda sebesar Rp50.000.000 "
                "apabila mengundurkan diri sebelum masa kontrak 2 tahun berakhir."
            ),
            "translated_text": (
                "Anda akan didenda 50 juta jika resign sebelum 2 tahun. "
                "Denda ini berpotensi bertentangan dengan prinsip kebebasan "
                "kerja dalam UU Cipta Kerja karena nilainya melebihi "
                "kompensasi wajar."
            ),
            "legal_reference": "UU No. 6/2023, PP No. 35/2021 Pasal 17",
        },
        {
            "pillar": "Non-Compete Clause",
            "severity": "MEDIUM",
            "is_void_by_law": False,
            "original_text": (
                "Pihak Kedua dilarang bekerja di perusahaan kompetitor "
                "selama 2 tahun setelah kontrak berakhir."
            ),
            "translated_text": (
                "Anda tidak boleh bekerja di perusahaan sejenis selama "
                "2 tahun setelah resign. Durasi ini di atas rata-rata "
                "industri (biasanya 6-12 bulan) dan cakupannya terlalu luas."
            ),
            "legal_reference": "Analisis berdasarkan praktik umum industri",
        },
        {
            "pillar": "Document Retention",
            "severity": "CRITICAL",
            "is_void_by_law": True,
            "original_text": (
                "Pihak Kedua wajib menyerahkan ijazah asli sebagai "
                "jaminan selama masa kontrak berlangsung."
            ),
            "translated_text": (
                "⚠️ BLACK-FLAG ALERT: Perusahaan meminta ijazah asli Anda "
                "sebagai jaminan. Ini adalah praktik ilegal yang melanggar "
                "norma ketenagakerjaan dan membatasi mobilitas karier Anda."
            ),
            "legal_reference": "UU No. 6/2023 — Pelarangan penahanan dokumen pribadi",
        },
        {
            "pillar": "Working Hours & Overtime",
            "severity": "LOW",
            "is_void_by_law": False,
            "original_text": (
                "Jam kerja adalah 8 jam per hari, 5 hari per minggu. "
                "Lembur dihitung sesuai peraturan yang berlaku."
            ),
            "translated_text": (
                "Jam kerja sudah sesuai standar (40 jam/minggu). "
                "Namun klausul lembur masih terlalu umum — sebaiknya "
                "minta rincian tarif lembur per jam."
            ),
            "legal_reference": "PP No. 35/2021 Pasal 21-23",
        },
    ],
    "financial_parameters": {
        "extracted_base_salary": 15000000,
        "extracted_allowance": 2000000,
        "contract_type": "PKWT",
        "contract_duration_months": 24,
    },
    "summary": (
        "Kontrak ini memiliki risiko SEDANG dengan 2 klausul kritis yang "
        "memerlukan perhatian segera: denda pengunduran diri yang berlebihan "
        "dan penahanan ijazah asli (ilegal). Disarankan untuk menegosiasikan "
        "kedua klausul tersebut sebelum menandatangani."
    ),
}


# -------------------------------------------------------------------
# Public API
# -------------------------------------------------------------------
def analyze_contract(sanitized_text: str) -> dict:
    """
    Analyzes sanitized contract text and returns structured risk audit.

    Currently returns a MOCK response for local development.
    Will be replaced with a real Vertex AI (Gemini 1.5) call in EPIC 8.

    Args:
        sanitized_text: PII-cleaned contract text.

    Returns:
        dict matching the JSON schema defined in SYSTEM_PROMPT.
    """
    # TODO (EPIC 8): Replace with real Vertex AI call:
    #
    #   from google.cloud import aiplatform
    #   model = GenerativeModel("gemini-1.5-flash")
    #   response = model.generate_content(
    #       [SYSTEM_PROMPT, sanitized_text],
    #       generation_config={"response_mime_type": "application/json"}
    #   )
    #   return json.loads(response.text)

    return MOCK_AI_RESPONSE


def get_system_prompt() -> str:
    """Returns the current system prompt (useful for debugging/docs)."""
    return SYSTEM_PROMPT
