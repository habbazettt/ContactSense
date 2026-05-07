"""
PII Sanitizer Service

Detects and masks Personally Identifiable Information (PII) from
extracted contract text before it is sent to the LLM endpoint.

Masked patterns:
  - NIK (Nomor Induk Kependudukan) — 16 digit
  - Phone numbers (Indonesian formats)
  - Email addresses
  - Bank account numbers (10-16 digit sequences)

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
    counts = {"nik": 0, "phone": 0, "email": 0, "bank_account": 0}

    # Order matters: NIK before bank_account (NIK is 16 digits,
    # which overlaps with bank account range). Process NIK first
    # so the 16-digit pattern is consumed before the broader check.

    text, n = _NIK_PATTERN.subn(MASK_LABEL, text)
    counts["nik"] = n

    text, n = _PHONE_PATTERN.subn(MASK_LABEL, text)
    counts["phone"] = n

    text, n = _EMAIL_PATTERN.subn(MASK_LABEL, text)
    counts["email"] = n

    # Bank account last (broadest pattern — avoid double-masking)
    text, n = _BANK_ACCOUNT_PATTERN.subn(MASK_LABEL, text)
    counts["bank_account"] = n

    total = sum(counts.values())

    return SanitizationResult(
        sanitized_text=text,
        masked_count=total,
        details=counts,
    )
