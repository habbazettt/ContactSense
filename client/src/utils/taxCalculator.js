/**
 * taxCalculator.js
 * Frontend Real-Time Calculation Engine for BPJS & PPh 21 TER (Tarif Efektif Rata-rata) 2026
 * Compliance: PP No. 36/2021 (Wage Guidelines) & PMK No. 168/2023 (TER Brackets)
 */

export const PTKP_OPTIONS = [
  { value: 'TK/0', label: 'TK/0 (Kategori A) - Single, 0 Dependents', category: 'A' },
  { value: 'TK/1', label: 'TK/1 (Kategori A) - Single, 1 Dependent', category: 'A' },
  { value: 'K/0', label: 'K/0 (Kategori A) - Married, 0 Dependents', category: 'A' },
  { value: 'TK/2', label: 'TK/2 (Kategori B) - Single, 2 Dependents', category: 'B' },
  { value: 'TK/3', label: 'TK/3 (Kategori B) - Single, 3 Dependents', category: 'B' },
  { value: 'K/1', label: 'K/1 (Kategori B) - Married, 1 Dependent', category: 'B' },
  { value: 'K/2', label: 'K/2 (Kategori B) - Married, 2 Dependents', category: 'B' },
  { value: 'K/3', label: 'K/3 (Kategori C) - Married, 3 Dependents', category: 'C' },
];

// BPJS Parameter Ceilings 2026
export const BPJS_CEILINGS = {
  KESEHATAN: 12000000, // Rp 12M ceiling base
  PENSION: 10038100,   // Rp 10.038.100 ceiling base
};

export const BPJS_RATES = {
  KESEHATAN_EE: 0.01, // 1% employee contribution
  JHT_EE: 0.02,       // 2% employee contribution
  JP_EE: 0.01,        // 1% employee contribution
};

/**
 * Calculates BPJS Kesehatan, JHT, and JP employee contributions
 * @param {number} gross Monthly gross salary
 * @returns {object} BPJS deductions breakdown
 */
export function calculateBPJS(gross) {
  const kesBase = Math.min(gross, BPJS_CEILINGS.KESEHATAN);
  const jpBase = Math.min(gross, BPJS_CEILINGS.PENSION);

  const kesehatan = Math.round(kesBase * BPJS_RATES.KESEHATAN_EE);
  const jht = Math.round(gross * BPJS_RATES.JHT_EE);
  const jp = Math.round(jpBase * BPJS_RATES.JP_EE);

  return {
    kesehatan,
    jht,
    jp,
    total: kesehatan + jht + jp
  };
}

/**
 * Finds the PPh 21 TER rate based on monthly gross salary and TER Category (A, B, C)
 * Brackets based on PMK No. 168/2023
 * @param {number} gross Monthly gross salary
 * @param {string} category 'A' | 'B' | 'C'
 * @returns {number} Tax rate percentage (e.g. 0.05 for 5%)
 */
export function getTERRate(gross, category) {
  if (category === 'A') {
    if (gross <= 5400000) return 0;
    if (gross <= 5600000) return 0.0025;
    if (gross <= 5900000) return 0.005;
    if (gross <= 6400000) return 0.0075;
    if (gross <= 6900000) return 0.01;
    if (gross <= 7400000) return 0.0125;
    if (gross <= 8000000) return 0.015;
    if (gross <= 8700000) return 0.0175;
    if (gross <= 9600000) return 0.02;
    if (gross <= 10900000) return 0.0225;
    if (gross <= 12300000) return 0.025;
    if (gross <= 13800000) return 0.03;
    if (gross <= 15300000) return 0.04;
    if (gross <= 17200000) return 0.05;
    if (gross <= 19500000) return 0.06;
    if (gross <= 19600000) return 0.07;
    if (gross <= 22700000) return 0.07;
    if (gross <= 26600000) return 0.08;
    if (gross <= 28100000) return 0.09;
    if (gross <= 30100000) return 0.10;
    if (gross <= 32800000) return 0.11;
    if (gross <= 35400000) return 0.12;
    if (gross <= 38900000) return 0.13;
    if (gross <= 43700000) return 0.14;
    if (gross <= 49600000) return 0.15;
    if (gross <= 50600000) return 0.16;
    return 0.17; // Maximum average bracket cap
  }

  if (category === 'B') {
    if (gross <= 6200000) return 0;
    if (gross <= 6500000) return 0.0025;
    if (gross <= 6850000) return 0.005;
    if (gross <= 7300000) return 0.0075;
    if (gross <= 7800000) return 0.01;
    if (gross <= 8300000) return 0.0125;
    if (gross <= 8900000) return 0.015;
    if (gross <= 9600000) return 0.0175;
    if (gross <= 10500000) return 0.02;
    if (gross <= 11200000) return 0.0225;
    if (gross <= 12000000) return 0.025;
    if (gross <= 13100000) return 0.03;
    if (gross <= 15100000) return 0.04;
    if (gross <= 16950000) return 0.05;
    if (gross <= 19100000) return 0.06;
    if (gross <= 21100000) return 0.07;
    if (gross <= 23300000) return 0.08;
    if (gross <= 25300000) return 0.09;
    if (gross <= 28100000) return 0.10;
    if (gross <= 30800000) return 0.11;
    if (gross <= 33900000) return 0.12;
    if (gross <= 37700000) return 0.13;
    if (gross <= 42700000) return 0.14;
    if (gross <= 49100000) return 0.15;
    if (gross <= 53800000) return 0.16;
    return 0.17;
  }

  if (category === 'C') {
    if (gross <= 6600000) return 0;
    if (gross <= 6950000) return 0.0025;
    if (gross <= 7350000) return 0.005;
    if (gross <= 7800000) return 0.0075;
    if (gross <= 8350000) return 0.01;
    if (gross <= 9050000) return 0.0125;
    if (gross <= 9800000) return 0.015;
    if (gross <= 10850000) return 0.0175;
    if (gross <= 11850000) return 0.02;
    if (gross <= 12950000) return 0.0225;
    if (gross <= 14050000) return 0.025;
    if (gross <= 15550000) return 0.03;
    if (gross <= 17050000) return 0.04;
    if (gross <= 19050000) return 0.05;
    if (gross <= 21050000) return 0.06;
    if (gross <= 23150000) return 0.07;
    if (gross <= 25350000) return 0.08;
    if (gross <= 28150000) return 0.09;
    if (gross <= 30950000) return 0.10;
    if (gross <= 33950000) return 0.11;
    if (gross <= 37350000) return 0.12;
    if (gross <= 41250000) return 0.13;
    if (gross <= 46350000) return 0.14;
    if (gross <= 53150000) return 0.15;
    return 0.16;
  }

  return 0;
}

/**
 * Calculates complete gross-to-net salary projections
 * @param {number} base Base monthly salary
 * @param {number} allowance Allowance monthly earnings
 * @param {string} ptkpStatus PTKP select value (TK/0, K/1, etc.)
 * @param {boolean} hasNpwp Whether employee owns NPWP
 * @returns {object} Final financial projection
 */
export function simulateTakeHomePay(base, allowance, ptkpStatus, hasNpwp) {
  const gross = base + allowance;
  
  // 1. Calculate BPJS
  const bpjs = calculateBPJS(gross);

  // 2. Find PTKP Category
  const option = PTKP_OPTIONS.find(opt => opt.value === ptkpStatus) || PTKP_OPTIONS[0];
  const category = option.category;

  // 3. Find PPh 21 TER Rate
  let terRate = getTERRate(gross, category);
  
  // 4. Surcharge check: Add 20% surcharge if non-NPWP (tax = rate * 1.2 * gross)
  let surchargeRate = 1.0;
  if (!hasNpwp) {
    surchargeRate = 1.2;
  }
  
  const taxRate = terRate * surchargeRate;
  const pph21 = Math.round(gross * taxRate);

  // 5. Final Take Home Pay
  const netPay = gross - bpjs.total - pph21;

  return {
    gross,
    bpjs,
    terCategory: category,
    baseTERRate: terRate,
    appliedTaxRate: taxRate,
    pph21,
    netPay,
    nonNpwpSurcharge: !hasNpwp ? Math.round(gross * terRate * 0.2) : 0
  };
}
