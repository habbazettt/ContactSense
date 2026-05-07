"""
Financial Calculation Service

Handles:
  - BPJS deductions (Kesehatan, JHT, JP) with ceiling prices
  - PPh 21 TER 2026 monthly tax calculation (Categories A, B, C)
  - Take Home Pay (THP) estimation

Reference:
  - BRD Section 3.2: Taxation Logic PPh 21 TER 2026
  - BRD Section 3.3: Social Security & Mandatory Deduction Logic
  - SRS Section 3.4: Financial & Tax Calculation Engine
"""

from dataclasses import dataclass, field

# ===================================================================
# BPJS CONSTANTS (2026)
# ===================================================================
BPJS_JHT_RATE = 0.02          # 2% employee contribution
BPJS_JP_RATE = 0.01           # 1% employee contribution
BPJS_KES_RATE = 0.01          # 1% employee contribution

BPJS_JP_CEILING = 10_042_300  # Batas atas upah JP 2026
BPJS_KES_CEILING = 12_000_000 # Batas atas upah BPJS Kesehatan

# Employer contributions (for Total Compensation visibility)
BPJS_JHT_EMPLOYER = 0.037     # 3.7%
BPJS_JP_EMPLOYER = 0.02       # 2%
BPJS_KES_EMPLOYER = 0.04      # 4%
BPJS_JKK_EMPLOYER = 0.0024    # 0.24% (risk group II avg)
BPJS_JKM_EMPLOYER = 0.003     # 0.3%


# ===================================================================
# PTKP & TER CATEGORY MAPPING
# ===================================================================
PTKP_MAP = {
    "TK/0": {"category": "A", "annual": 54_000_000},
    "TK/1": {"category": "A", "annual": 58_500_000},
    "K/0":  {"category": "A", "annual": 58_500_000},
    "TK/2": {"category": "B", "annual": 63_000_000},
    "TK/3": {"category": "B", "annual": 67_500_000},
    "K/1":  {"category": "B", "annual": 63_000_000},
    "K/2":  {"category": "B", "annual": 67_500_000},
    "K/3":  {"category": "C", "annual": 72_000_000},
}


# ===================================================================
# TER 2026 RATE TABLES (PMK 168/2023)
# Each entry: (upper_bound_inclusive, rate_percentage)
# ===================================================================
TER_TABLE_A = [
    (5_400_000,    0.0),
    (5_650_000,    0.25),
    (5_950_000,    0.50),
    (6_300_000,    0.75),
    (6_750_000,    1.0),
    (7_500_000,    1.25),
    (8_550_000,    1.50),
    (9_650_000,    1.75),
    (10_050_000,   2.0),
    (10_350_000,   2.25),
    (10_700_000,   2.50),
    (11_050_000,   3.0),
    (11_600_000,   3.50),
    (12_500_000,   4.0),
    (13_750_000,   5.0),
    (15_100_000,   6.0),
    (16_950_000,   7.0),
    (19_750_000,   8.0),
    (24_150_000,   9.0),
    (26_450_000,   10.0),
    (28_000_000,   11.0),
    (30_050_000,   12.0),
    (32_400_000,   13.0),
    (35_400_000,   14.0),
    (39_100_000,   15.0),
    (43_850_000,   16.0),
    (47_800_000,   17.0),
    (54_800_000,   18.0),
    (62_800_000,   19.0),
    (71_000_000,   20.0),
    (80_000_000,   21.0),
    (93_000_000,   22.0),
    (109_000_000,  23.0),
    (129_000_000,  24.0),
    (163_000_000,  25.0),
    (211_000_000,  26.0),
    (374_000_000,  28.0),
    (459_000_000,  30.0),
    (555_000_000,  32.0),
    (1_000_000_000, 34.0),
    (float("inf"), 36.0),
]

TER_TABLE_B = [
    (6_200_000,    0.0),
    (6_500_000,    0.25),
    (6_850_000,    0.50),
    (7_300_000,    0.75),
    (9_200_000,    1.0),
    (10_750_000,   1.50),
    (11_250_000,   2.0),
    (11_600_000,   2.50),
    (12_600_000,   3.0),
    (13_600_000,   4.0),
    (14_950_000,   5.0),
    (16_400_000,   6.0),
    (18_450_000,   7.0),
    (21_850_000,   8.0),
    (26_000_000,   9.0),
    (27_700_000,   10.0),
    (29_350_000,   11.0),
    (31_450_000,   12.0),
    (33_950_000,   13.0),
    (37_100_000,   14.0),
    (41_100_000,   15.0),
    (45_800_000,   16.0),
    (49_500_000,   17.0),
    (56_300_000,   18.0),
    (64_300_000,   19.0),
    (71_000_000,   20.0),
    (80_000_000,   21.0),
    (93_000_000,   22.0),
    (109_000_000,  23.0),
    (129_000_000,  24.0),
    (163_000_000,  25.0),
    (211_000_000,  26.0),
    (374_000_000,  28.0),
    (459_000_000,  30.0),
    (555_000_000,  32.0),
    (1_000_000_000, 34.0),
    (float("inf"), 36.0),
]

TER_TABLE_C = [
    (6_600_000,    0.0),
    (6_950_000,    0.25),
    (7_350_000,    0.50),
    (7_800_000,    0.75),
    (8_850_000,    1.0),
    (9_800_000,    1.25),
    (10_950_000,   1.50),
    (11_200_000,   1.75),
    (12_050_000,   2.0),
    (12_550_000,   2.25),
    (13_800_000,   2.50),
    (14_800_000,   3.0),
    (15_550_000,   3.50),
    (17_050_000,   4.0),
    (19_500_000,   5.0),
    (22_700_000,   6.0),
    (26_600_000,   7.0),
    (28_100_000,   8.0),
    (30_100_000,   9.0),
    (32_600_000,   10.0),
    (35_400_000,   11.0),
    (38_900_000,   12.0),
    (43_000_000,   13.0),
    (47_000_000,   14.0),
    (51_200_000,   15.0),
    (56_500_000,   16.0),
    (62_700_000,   17.0),
    (72_500_000,   18.0),
    (80_000_000,   19.0),
    (93_000_000,   20.0),
    (109_000_000,  21.0),
    (129_000_000,  22.0),
    (163_000_000,  23.0),
    (211_000_000,  24.0),
    (374_000_000,  25.0),
    (459_000_000,  27.0),
    (555_000_000,  29.0),
    (1_000_000_000, 31.0),
    (float("inf"), 34.0),
]

TER_TABLES = {"A": TER_TABLE_A, "B": TER_TABLE_B, "C": TER_TABLE_C}


# ===================================================================
# Data Classes
# ===================================================================
@dataclass
class BPJSResult:
    jht_employee: int
    jp_employee: int
    kesehatan_employee: int
    total_employee: int
    # Employer side (informational)
    jht_employer: int
    jp_employer: int
    kesehatan_employer: int
    jkk_employer: int
    jkm_employer: int
    total_employer: int


@dataclass
class TaxResult:
    ptkp_status: str
    ter_category: str
    ter_rate_percent: float
    pph21_monthly: int
    has_npwp: bool
    npwp_surcharge: int  # 0 if has NPWP, 20% extra if not


@dataclass
class FinancialSimulation:
    gross_salary: int
    base_salary: int
    allowance: int
    bpjs: BPJSResult
    tax: TaxResult
    total_deductions: int
    take_home_pay: int


# ===================================================================
# Calculation Functions
# ===================================================================
def calculate_bpjs(gross_salary: int) -> BPJSResult:
    """Calculate BPJS deductions with ceiling prices applied."""

    # Employee contributions
    jht_emp = round(gross_salary * BPJS_JHT_RATE)
    jp_base = min(gross_salary, BPJS_JP_CEILING)
    jp_emp = round(jp_base * BPJS_JP_RATE)
    kes_base = min(gross_salary, BPJS_KES_CEILING)
    kes_emp = round(kes_base * BPJS_KES_RATE)

    # Employer contributions
    jht_er = round(gross_salary * BPJS_JHT_EMPLOYER)
    jp_er = round(jp_base * BPJS_JP_EMPLOYER)
    kes_er = round(kes_base * BPJS_KES_EMPLOYER)
    jkk_er = round(gross_salary * BPJS_JKK_EMPLOYER)
    jkm_er = round(gross_salary * BPJS_JKM_EMPLOYER)

    return BPJSResult(
        jht_employee=jht_emp,
        jp_employee=jp_emp,
        kesehatan_employee=kes_emp,
        total_employee=jht_emp + jp_emp + kes_emp,
        jht_employer=jht_er,
        jp_employer=jp_er,
        kesehatan_employer=kes_er,
        jkk_employer=jkk_er,
        jkm_employer=jkm_er,
        total_employer=jht_er + jp_er + kes_er + jkk_er + jkm_er,
    )


def get_ter_category(ptkp_status: str) -> dict:
    """Map PTKP status to TER category and annual PTKP value."""
    status = ptkp_status.upper().strip()
    if status not in PTKP_MAP:
        raise ValueError(
            f"Invalid PTKP status: '{status}'. "
            f"Valid options: {', '.join(PTKP_MAP.keys())}"
        )
    return PTKP_MAP[status]


def _lookup_ter_rate(gross_monthly: int, category: str) -> float:
    """Find the TER rate percentage for a given gross income and category."""
    table = TER_TABLES[category]
    for upper_bound, rate in table:
        if gross_monthly <= upper_bound:
            return rate
    return table[-1][1]  # fallback to highest bracket


def calculate_pph21(
    gross_salary: int,
    ptkp_status: str,
    has_npwp: bool = True,
) -> TaxResult:
    """
    Calculate monthly PPh 21 using TER 2026 method.
    Applies 20% surcharge if taxpayer has no NPWP.
    """
    ptkp_info = get_ter_category(ptkp_status)
    category = ptkp_info["category"]
    ter_rate = _lookup_ter_rate(gross_salary, category)

    base_tax = round(gross_salary * ter_rate / 100)
    surcharge = 0
    if not has_npwp:
        surcharge = round(base_tax * 0.20)

    return TaxResult(
        ptkp_status=ptkp_status.upper().strip(),
        ter_category=category,
        ter_rate_percent=ter_rate,
        pph21_monthly=base_tax + surcharge,
        has_npwp=has_npwp,
        npwp_surcharge=surcharge,
    )


def simulate_thp(
    base_salary: int,
    allowance: int = 0,
    ptkp_status: str = "TK/0",
    has_npwp: bool = True,
) -> FinancialSimulation:
    """
    Full Take Home Pay simulation.
    Combines BPJS deductions + PPh 21 TER to estimate net monthly pay.
    """
    gross = base_salary + allowance
    bpjs = calculate_bpjs(gross)
    tax = calculate_pph21(gross, ptkp_status, has_npwp)

    total_deductions = bpjs.total_employee + tax.pph21_monthly
    thp = gross - total_deductions

    return FinancialSimulation(
        gross_salary=gross,
        base_salary=base_salary,
        allowance=allowance,
        bpjs=bpjs,
        tax=tax,
        total_deductions=total_deductions,
        take_home_pay=thp,
    )
