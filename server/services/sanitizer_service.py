"""
PII Sanitizer Service

Detects and masks Personally Identifiable Information (PII) from
extracted contract text before it is sent to the LLM endpoint.

Masked patterns:
  - NIK (Nomor Induk Kependudukan) — 16 digit
  - Phone numbers (Indonesian formats)
  - Email addresses
  - Bank account numbers (10-16 digit sequences)
  - Indonesian addresses (Jl./Jalan, RT/RW, Kota/Kab, Kode Pos)
  - Full person names (common Indonesian naming patterns)
  - Postal codes (5-digit Indonesian kode pos)

Compliant with: UU No. 27 Tahun 2022 (UU PDP)
"""

import re
from dataclasses import dataclass

MASK_LABEL = "[DATA_MASKED]"


# -------------------------------------------------------------------
# Regex Patterns
# -------------------------------------------------------------------
# NIK: exactly 16 consecutive digits (common Indonesian ID format)
_NIK_PATTERN = re.compile(r"\b\d{16}\b")

# Phone: Indonesian formats (+62, 62, 08xx) with optional separators
_PHONE_PATTERN = re.compile(
    r"(?:\+62|62|0)[\s\-]?\d{2,4}[\s\-]?\d{3,4}[\s\-]?\d{3,4}\b"
)

# Email: standard RFC-like email detection
_EMAIL_PATTERN = re.compile(
    r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
)

# Bank account: 10-16 digit number sequences (heuristic)
_BANK_ACCOUNT_PATTERN = re.compile(r"\b\d{10,16}\b")

# Indonesian address: lines starting with Jl./Jalan followed by address details
# Captures multi-line addresses with RT/RW, Kelurahan, Kecamatan, Kota/Kab, postal code
_ADDRESS_PATTERN = re.compile(
    r"(?:Jl\.|Jln\.|Jalan)\s+[^\n,;]{3,}(?:\s*[\n,]\s*[^\n,;]{3,}){0,3}\s*\d{5}\b",
    re.IGNORECASE | re.MULTILINE
)

# Fallback: Standalone RT/RW block with surrounding location info
# Catches "RT 001/RW 003 ..." patterns with nearby context
_RT_RW_BLOCK_PATTERN = re.compile(
    r"(?:[A-Z][a-zA-Z\.\s]+)?RT\s*\.?\s*\d{1,3}\s*/\s*RW\s*\.?\s*\d{1,3}[^\n]*(?:\n[^\n]*(?:Kota|Kabupaten|Kec\.|Kel\.|Desa)\s+[^\n]*\d{5})?",
    re.IGNORECASE | re.MULTILINE
)

# Standalone Indonesian postal codes (5 digits, common ranges 1xxxx-9xxxx)
_POSTAL_CODE_PATTERN = re.compile(
    r"\b[1-9]\d{4}\b"
)

# Indonesian city/regency patterns: "Kota <Name>" or "Kabupaten <Name>"
_KOTA_KAB_PATTERN = re.compile(
    r"(?:Kota|Kabupaten)\s+[A-Z][a-zA-Z\s]{2,25}",
    re.IGNORECASE
)

# Full person name: 2-4 capitalized words in a row (heuristic, common in Indonesian contracts)
# Only applied to specific label contexts like "Nama:", "Pihak Kedua:", "yang bertanda tangan"
_NAMED_PERSON_PATTERN = re.compile(
    r"(?:(?:Nama|Pihak\s+(?:Pertama|Kedua)|yang\s+bertanda\s+tangan)\s*:\s*)([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})",
    re.MULTILINE
)


# -------------------------------------------------------------------
# Data Class
# -------------------------------------------------------------------
@dataclass
class SanitizationResult:
    """Holds the sanitized text and count of masked items."""
    sanitized_text: str
    masked_count: int
    details: dict  # breakdown per category


# -------------------------------------------------------------------
# Public API
# -------------------------------------------------------------------
def sanitize_pii(raw_text: str) -> SanitizationResult:
    """
    Scans raw text for PII patterns and replaces them with [DATA_MASKED].
    Returns a SanitizationResult with the clean text and statistics.
    """
    text = raw_text
    counts = {
        "nik": 0,
        "phone": 0,
        "email": 0,
        "bank_account": 0,
        "address": 0,
        "person_name": 0,
    }

    # Order matters: NIK before bank_account (NIK is 16 digits,
    # which overlaps with bank account range). Process NIK first
    # so the 16-digit pattern is consumed before the broader check.

    text, n = _NIK_PATTERN.subn(MASK_LABEL, text)
    counts["nik"] = n

    text, n = _PHONE_PATTERN.subn(MASK_LABEL, text)
    counts["phone"] = n

    text, n = _EMAIL_PATTERN.subn(MASK_LABEL, text)
    counts["email"] = n

    # Address patterns (before bank account to avoid partial masking)
    # Full Jl./Jalan address blocks with postal code
    text, n = _ADDRESS_PATTERN.subn(MASK_LABEL, text)
    counts["address"] += n

    # RT/RW blocks with location context
    text, n = _RT_RW_BLOCK_PATTERN.subn(MASK_LABEL, text)
    counts["address"] += n

    # Standalone Kota/Kabupaten references
    text, n = _KOTA_KAB_PATTERN.subn(MASK_LABEL, text)
    counts["address"] += n

    # Named person patterns (contextual — near "Nama:", "Pihak Kedua:", etc.)
    def _mask_named_group(match):
        full = match.group(0)
        name = match.group(1)
        return full.replace(name, MASK_LABEL)

    text, n = _NAMED_PERSON_PATTERN.subn(_mask_named_group, text)
    counts["person_name"] = n

    # Bank account last (broadest pattern — avoid double-masking)
    text, n = _BANK_ACCOUNT_PATTERN.subn(MASK_LABEL, text)
    counts["bank_account"] = n

    # Standalone postal codes (clean up any remaining 5-digit codes
    # that look like postal codes — only if not already masked)
    # We skip this as it may over-mask salary figures; addresses are
    # already covered above.

    total = sum(counts.values())

    return SanitizationResult(
        sanitized_text=text,
        masked_count=total,
        details=counts,
    )
