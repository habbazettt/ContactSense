/**
 * api.js
 * Connectivity Module to FastAPI Backend (http://localhost:8000)
 * Handles stateless file ingestion, real-time financial simulation, and PDF generation.
 */

const BASE_URL = 'http://localhost:8000';

/**
 * Custom Error helper to parse API exception payloads
 */
class APIError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'APIError';
    this.status = status;
  }
}

/**
 * Uploads contract and triggers Neural OCR + PII Masking + Vertex AI audit pipeline
 * Endpoint: POST /api/v1/analysis/full-audit/
 * @param {File} file PDF or JPG/PNG contract document
 * @returns {Promise<object>} Parsed audit payload
 */
export async function uploadAndAudit(file) {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${BASE_URL}/api/v1/analysis/full-audit/`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errMsg = 'Failed to process audit.';
      try {
        const errorData = await response.json();
        errMsg = errorData.detail || errMsg;
      } catch (e) {
        // Fallback for non-JSON errors
      }
      throw new APIError(errMsg, response.status);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw new APIError('Network error. Make sure your local FastAPI container is active on port 8000.', 500);
  }
}

/**
 * Hits the backend financial simulation calculator
 * Endpoint: POST /api/v1/financial/simulate/
 * @param {number} baseSalary Base wage amount (Rp)
 * @param {number} allowance Allowance amount (Rp)
 * @param {string} ptkpStatus Indonesian PTKP category code (TK/0, K/1, etc.)
 * @param {boolean} hasNpwp Whether employee owns an active NPWP tax ID
 * @returns {Promise<object>} Exact tax and BPJS deductions breakdown
 */
export async function simulateFinancial(baseSalary, allowance, ptkpStatus, hasNpwp) {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/financial/simulate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base_salary: baseSalary,
        allowance: allowance,
        ptkp_status: ptkpStatus,
        has_npwp: hasNpwp,
      }),
    });

    if (!response.ok) {
      let errMsg = 'Simulation failed.';
      try {
        const errorData = await response.json();
        errMsg = errorData.detail || errMsg;
      } catch (e) {}
      throw new APIError(errMsg, response.status);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw new APIError('Failed to connect to simulation engine.', 500);
  }
}

/**
 * Hits the PDF compiler, retrieves report bytes, and triggers browser file download
 * Endpoint: POST /api/v1/reports/generate/
 * @param {object} auditResult Original AI Audit result containing clauses & risk category
 * @param {object} financialData Updated pay slip simulation results from variables
 * @param {object} documentMeta Original uploaded file metadata
 * @returns {Promise<Blob>} Returns the compiled PDF Blob
 */
export async function generatePDFReport(auditResult, financialData, documentMeta) {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/reports/generate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audit_result: auditResult,
        financial_data: financialData,
        document_meta: documentMeta,
      }),
    });

    if (!response.ok) {
      let errMsg = 'Failed to generate report.';
      try {
        const errorData = await response.json();
        errMsg = errorData.detail || errMsg;
      } catch (e) {}
      throw new APIError(errMsg, response.status);
    }

    return await response.blob();
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw new APIError('Report generator disconnected.', 500);
  }
}

/**
 * Submits user feedback to the stateless feedback endpoint
 * Endpoint: POST /api/v1/feedback/submit/
 * @param {object} feedbackData { rating, category, message, contact_email }
 * @returns {Promise<object>} Confirmation response
 */
export async function submitFeedback(feedbackData) {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/feedback/submit/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feedbackData),
    });

    if (!response.ok) {
      let errMsg = 'Gagal mengirim feedback.';
      try {
        const errorData = await response.json();
        errMsg = errorData.detail || errMsg;
      } catch (e) {}
      throw new APIError(errMsg, response.status);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw new APIError('Tidak dapat terhubung ke server feedback.', 500);
  }
}
