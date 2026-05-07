"""
PDF Report Generation Service

Generates a professional A4 audit report using ReportLab.
Layout follows the FSD Section 5.1 (Professional Audit Report Structure):
  1. Document Header (logo placeholder, timestamp, session ID)
  2. Executive Summary (overall risk score + status)
  3. Risk Clauses Breakdown (color-coded by severity)
  4. Financial & Tax Projection (TER 2026)
"""

import os
import time
from dataclasses import dataclass
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)


# ===================================================================
# Color Palette
# ===================================================================
COLOR_PRIMARY = colors.HexColor("#1a1a2e")
COLOR_SAFE = colors.HexColor("#2ecc71")
COLOR_LOW = colors.HexColor("#27ae60")
COLOR_MEDIUM = colors.HexColor("#f39c12")
COLOR_HIGH = colors.HexColor("#e74c3c")
COLOR_CRITICAL = colors.HexColor("#c0392b")
COLOR_HEADER_BG = colors.HexColor("#ecf0f1")
COLOR_VOID_BG = colors.HexColor("#fadbd8")

SEVERITY_COLORS = {
    "LOW": COLOR_LOW,
    "MEDIUM": COLOR_MEDIUM,
    "HIGH": COLOR_HIGH,
    "CRITICAL": COLOR_CRITICAL,
}

RISK_CATEGORY_LABELS = {
    "SAFE": "✅ Aman",
    "LOW_WARNING": "🟢 Risiko Rendah",
    "MEDIUM_WARNING": "🟡 Risiko Sedang",
    "HIGH_RISK": "🔴 Risiko Tinggi",
    "CRITICAL": "🚨 Kritis",
}


# ===================================================================
# Styles
# ===================================================================
def _build_styles():
    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="ReportTitle",
        fontName="Helvetica-Bold",
        fontSize=18,
        textColor=COLOR_PRIMARY,
        spaceAfter=4 * mm,
    ))
    styles.add(ParagraphStyle(
        name="SectionHeader",
        fontName="Helvetica-Bold",
        fontSize=13,
        textColor=COLOR_PRIMARY,
        spaceAfter=3 * mm,
        spaceBefore=6 * mm,
    ))
    styles.add(ParagraphStyle(
        name="SubHeader",
        fontName="Helvetica-Bold",
        fontSize=10,
        textColor=colors.HexColor("#2c3e50"),
        spaceAfter=2 * mm,
    ))
    styles.add(ParagraphStyle(
        name="BodyText2",
        fontName="Helvetica",
        fontSize=9,
        textColor=colors.HexColor("#333333"),
        leading=13,
        spaceAfter=2 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Disclaimer",
        fontName="Helvetica-Oblique",
        fontSize=7,
        textColor=colors.HexColor("#999999"),
        spaceBefore=8 * mm,
    ))

    return styles


# ===================================================================
# Formatting Helpers
# ===================================================================
def _fmt_currency(value) -> str:
    """Format integer to Indonesian Rupiah string."""
    if value is None:
        return "N/A"
    return f"Rp{int(value):,}".replace(",", ".")


def _fmt_percent(value) -> str:
    if value is None:
        return "N/A"
    return f"{value}%"


# ===================================================================
# PDF Builder
# ===================================================================
def generate_audit_pdf(
    audit_result: dict,
    financial_data: dict | None = None,
    document_meta: dict | None = None,
) -> bytes:
    """
    Generate a complete PDF audit report.

    Args:
        audit_result: Output from AI analysis service (risk_clauses, score, etc.)
        financial_data: Output from financial simulation (optional).
        document_meta: File metadata (filename, pii count, etc.)

    Returns:
        PDF file as bytes.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
    )

    styles = _build_styles()
    elements = []
    session_id = f"CS-{int(time.time())}"

    # ------ 1. HEADER ------
    elements.append(Paragraph("ContractSense AI", styles["ReportTitle"]))
    elements.append(Paragraph(
        "Professional Contract Audit Report",
        styles["SubHeader"],
    ))

    header_data = [
        ["Session ID", session_id],
        ["Dokumen", (document_meta or {}).get("file_name", "N/A")],
        ["PII Masked", str((document_meta or {}).get("pii_masked_count", 0))],
    ]
    header_table = Table(header_data, colWidths=[35 * mm, 130 * mm])
    header_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#555555")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 4 * mm))
    elements.append(HRFlowable(width="100%", color=COLOR_PRIMARY, thickness=1))

    # ------ 2. EXECUTIVE SUMMARY ------
    elements.append(Paragraph("Executive Summary", styles["SectionHeader"]))

    score = audit_result.get("overall_risk_score", "N/A")
    category = audit_result.get("risk_category", "N/A")
    category_label = RISK_CATEGORY_LABELS.get(category, category)
    summary_text = audit_result.get("summary", "")

    elements.append(Paragraph(
        f"<b>Overall Safety Score:</b> {score} / 100 &nbsp;&nbsp;|&nbsp;&nbsp; "
        f"<b>Status:</b> {category_label}",
        styles["BodyText2"],
    ))
    if summary_text:
        elements.append(Paragraph(summary_text, styles["BodyText2"]))

    # ------ 3. RISK CLAUSES ------
    risk_clauses = audit_result.get("risk_clauses", [])
    if risk_clauses:
        elements.append(Paragraph("Risk Audit Breakdown", styles["SectionHeader"]))

        for i, clause in enumerate(risk_clauses, 1):
            severity = clause.get("severity", "LOW")
            pillar = clause.get("pillar", "Unknown")
            is_void = clause.get("is_void_by_law", False)

            # Header row
            void_tag = " — ⛔ BATAL DEMI HUKUM" if is_void else ""
            elements.append(Paragraph(
                f"<b>{i}. [{severity}] {pillar}{void_tag}</b>",
                styles["SubHeader"],
            ))

            # Clause detail table
            clause_data = [
                ["Teks Asli", Paragraph(clause.get("original_text", "-"), styles["BodyText2"])],
                ["Penjelasan", Paragraph(clause.get("translated_text", "-"), styles["BodyText2"])],
                ["Ref. Hukum", clause.get("legal_reference", "-")],
            ]
            sev_color = SEVERITY_COLORS.get(severity, COLOR_LOW)
            row_bg = COLOR_VOID_BG if is_void else COLOR_HEADER_BG

            clause_table = Table(clause_data, colWidths=[28 * mm, 137 * mm])
            clause_table.setStyle(TableStyle([
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("BACKGROUND", (0, 0), (0, -1), row_bg),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                ("LINEBELOW", (0, -1), (-1, -1), 0.5, sev_color),
            ]))
            elements.append(clause_table)
            elements.append(Spacer(1, 3 * mm))

    # ------ 4. FINANCIAL PROJECTION ------
    if financial_data:
        elements.append(Paragraph(
            "Financial &amp; Tax Projection (TER 2026)",
            styles["SectionHeader"],
        ))

        fin_rows = [
            ["Komponen", "Jumlah"],
            ["Gaji Pokok", _fmt_currency(financial_data.get("base_salary"))],
            ["Tunjangan", _fmt_currency(financial_data.get("allowance"))],
            ["Pendapatan Bruto", _fmt_currency(financial_data.get("gross_salary"))],
            ["", ""],
            ["BPJS JHT (2%)", _fmt_currency(
                financial_data.get("bpjs", {}).get("jht_employee"))],
            ["BPJS JP (1%)", _fmt_currency(
                financial_data.get("bpjs", {}).get("jp_employee"))],
            ["BPJS Kesehatan (1%)", _fmt_currency(
                financial_data.get("bpjs", {}).get("kesehatan_employee"))],
            ["", ""],
            ["Kategori TER", financial_data.get("tax", {}).get("ter_category", "N/A")],
            ["Tarif TER", _fmt_percent(
                financial_data.get("tax", {}).get("ter_rate_percent"))],
            ["PPh 21 Bulanan", _fmt_currency(
                financial_data.get("tax", {}).get("pph21_monthly"))],
            ["", ""],
            ["Total Potongan", _fmt_currency(financial_data.get("total_deductions"))],
            ["Take Home Pay", _fmt_currency(financial_data.get("take_home_pay"))],
        ]

        fin_table = Table(fin_rows, colWidths=[80 * mm, 85 * mm])
        fin_table.setStyle(TableStyle([
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("BACKGROUND", (0, 0), (-1, 0), COLOR_PRIMARY),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#d5f5e3")),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("ALIGN", (1, 0), (1, -1), "RIGHT"),
            ("LINEBELOW", (0, 0), (-1, -2), 0.25, colors.HexColor("#cccccc")),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        elements.append(fin_table)

    # ------ DISCLAIMER ------
    elements.append(Paragraph(
        "Disclaimer: Dokumen ini dihasilkan oleh ContractSense AI sebagai alat "
        "bantu pengambilan keputusan (Decision Support System), bukan pengganti "
        "nasihat hukum formal. Simulasi finansial bersifat estimasi — hasil akhir "
        "dapat bervariasi tergantung kebijakan internal perusahaan.",
        styles["Disclaimer"],
    ))

    # Build PDF
    doc.build(elements)
    pdf_bytes = buffer.getvalue()
    buffer.close()

    return pdf_bytes
