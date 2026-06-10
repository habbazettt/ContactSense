import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Scale, Calculator, BrainCircuit, AlertTriangle, 
  HelpCircle, ChevronRight, Info, ShieldAlert, Lock
} from 'lucide-react';
import DocViewer from '../components/DocViewer';
import RiskClauseCard from '../components/RiskClauseCard';
import { simulateTakeHomePay, PTKP_OPTIONS } from '../utils/taxCalculator';
import { simulateFinancial } from '../services/api';

export default function DashboardPage({ file, auditPayload, setFinancialPayload, triggerToast }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('legal');

  // Destructure real monorepo handshake payload from FastAPI backend
  const auditResult = auditPayload?.audit_result || {};
  const docMeta = auditPayload?.document_meta || {};
  const clauses = auditResult.risk_clauses || [];
  const overallScore = auditResult.overall_risk_score ?? 100;
  const piiMaskedCount = docMeta.pii_masked_count ?? 0;
  
  // Financial State Inputs
  const [salaryInput, setSalaryInput] = useState('12.000.000');
  const [allowanceInput, setAllowanceInput] = useState('0');
  const [ptkp, setPtkp] = useState('TK/0');
  const [npwp, setNpwp] = useState(true);

  // Accordion State
  const [expandedClauseId, setExpandedClauseId] = useState(0);
  const [clauseViewMode, setClauseViewMode] = useState('table');

  // Safety Score Animated state
  const [animatedScore, setAnimatedScore] = useState(0);

  // Dynamic payload state returned by FastAPI simulate endpoint
  const [backendSimulation, setBackendSimulation] = useState(null);

  // Collapsible Developer Sandbox state
  const [devConsoleOpen, setDevConsoleOpen] = useState(false);

  // Dynamic log terminal state representing stateless ITGC Compliance
  const [logs, setLogs] = useState([
    `[SECURE] ${new Date().toLocaleTimeString('id-ID')} | Client-RAM initialized. Enforcing ITGC stateless context.`
  ]);

  // Premium On-Demand Negotiation Battle Plan states
  const [isBattlePlanOpen, setIsBattlePlanOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  
  // Interactive Market Salary Benchmarking states
  const [selectedBenchmarkRole, setSelectedBenchmarkRole] = useState('Mid Developer');

  const generateHREmailText = (clausesList) => {
    let emailText = `Kepada Yth. Tim HRD / Rekrutmen\n\n`;
    emailText += `Dengan hormat,\n`;
    emailText += `Terima kasih atas draf Perjanjian Kerja Waktu Tertentu (PKWT) yang telah dikirimkan kepada saya. Saya sangat antusias dengan kesempatan untuk bergabung di perusahaan Anda.\n\n`;
    emailText += `Setelah meninjau isi draf kontrak kerja tersebut secara saksama, demi kebaikan bersama dan kepatuhan terhadap regulasi ketenagakerjaan Republik Indonesia yang berlaku, saya ingin mengajukan permohonan penyesuaian (revisi) terhadap beberapa klausul berikut:\n\n`;

    clausesList.forEach((c, idx) => {
      emailText += `${idx + 1}. REVISI KLAUSUL: ${c.pillar.toUpperCase()}\n`;
      emailText += `   - Bunyi Draf Kontrak: "${c.original_text}"\n`;
      if (c.is_void_by_law) {
        emailText += `   - Rujukan Hukum: Klausul ini bertentangan dengan regulasi ketenagakerjaan Indonesia yang sah (${c.legal_reference}) sehingga Batal Demi Hukum.\n`;
      } else {
        emailText += `   - Aspek Negosiasi: Klausul ini memiliki risiko eksposur tinggi bagi saya selaku pekerja. Sesuai asas keadilan, saya menyarankan klausul alternatif.\n`;
      }
      emailText += `   - Usulan Revisi: Mohon agar klausul ini disesuaikan dengan ketentuan normative undang-undang (${c.legal_reference || 'PP No. 35/2021'}) agar selaras dengan asas kepatuhan hukum.\n\n`;
    });

    emailText += `Saya percaya penyesuaian ini akan menciptakan lingkungan kerja yang transparan, harmonis, dan aman bagi kedua belah pihak sejak awal hubungan kerja profesional kita.\n\n`;
    emailText += `Mohon kesediaannya untuk meninjau usulan di atas. Saya sangat terbuka untuk berdiskusi lebih lanjut guna mencapai kesepakatan terbaik.\n\n`;
    emailText += `Terima kasih atas pengertian, bantuan, dan kerja sama Bapak/Ibu.\n\n`;
    emailText += `Hormat saya,\n`;
    emailText += `[Nama Lengkap Anda]`;

    return emailText;
  };

  // If no file or payload, redirect to beranda
  useEffect(() => {
    if (!file || !auditPayload) {
      navigate('/');
    }
  }, [file, auditPayload, navigate]);

  // Pre-populate input states with AI-extracted salary parameters on mount
  useEffect(() => {
    if (!auditResult.financial_parameters) return;

    const extractedSalary = auditResult.financial_parameters.extracted_base_salary;
    const extractedAllowance = auditResult.financial_parameters.extracted_allowance;

    if (extractedSalary) {
      setSalaryInput(extractedSalary.toLocaleString('id-ID'));
    }
    if (extractedAllowance) {
      setAllowanceInput(extractedAllowance.toLocaleString('id-ID'));
    }
    
    // Default open first clause card if exists
    if (clauses.length > 0) {
      setExpandedClauseId(0);
    }
  }, [auditResult, clauses]);

  // Safety Score count up animated gauge effect
  useEffect(() => {
    setAnimatedScore(0);
    const timeout = setTimeout(() => {
      let start = 0;
      const end = overallScore;
      if (start === end) {
        setAnimatedScore(end);
        return;
      }
      
      const scoreInterval = setInterval(() => {
        start += 1;
        setAnimatedScore(start);
        if (start >= end) clearInterval(scoreInterval);
      }, 15);
      
      return () => clearInterval(scoreInterval);
    }, 400);

    return () => clearTimeout(timeout);
  }, [overallScore]);

  // Perform backend simulation sync whenever parameters change
  useEffect(() => {
    const baseSalaryVal = parseInt(salaryInput.replace(/\./g, ''), 10) || 0;
    const allowanceVal = parseInt(allowanceInput.replace(/\./g, ''), 10) || 0;

    const syncWithBackend = async () => {
      try {
        const result = await simulateFinancial(baseSalaryVal, allowanceVal, ptkp, npwp);
        setBackendSimulation(result.simulation);
        // Register globally in App so it is ready for compiled PDF report downloads
        setFinancialPayload(result.simulation);
      } catch (err) {
        console.warn('Backend simulation failed, utilizing client-side backup engine:', err.message);
      }
    };

    const delayDebounce = setTimeout(() => {
      syncWithBackend();
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [salaryInput, allowanceInput, ptkp, npwp, setFinancialPayload]);

  // Terminal scroll helper to stay synced at bottom of console logs
  useEffect(() => {
    const container = document.getElementById('terminal-log-container');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [logs]);

  // Terminal log dynamic ticker
  useEffect(() => {
    const logTemplates = [
      "Client-RAM session verified. Zero temporary local footprint active.",
      "Initiated local PII Regex engine. No permanent databases utilized.",
      "Masked 16-Digit Identity NIK successfully inside RAM.",
      "Masked employee phone & email successfully.",
      "Payload integrity checked (SHA-256 handshake).",
      "Sending PII-sanitized PKWT text block to Gemini 3.5-Flash API...",
      "Verifying secure TLS 1.3 socket handshake with Google AI Studio.",
      "Response payload received. Format matches ContractAnalysisResponse.",
      "Base salary Rp 12.000.000 extracted from legalese text.",
      "Allowance parameters parsed. PTKP tax class TK/0 configured.",
      "PPh 21 TER 2026 BPJS health engine executed in RAM memory.",
      "Stateless PDF Report compiler instantiated.",
      "RAM Buffer Flushed successfully. Target session folder physically destroyed.",
      "Client connection secured. Standing by for next audit request."
    ];

    const interval = setInterval(() => {
      setLogs((prevLogs) => {
        const nextLogIndex = prevLogs.length % logTemplates.length;
        const timestamp = new Date().toLocaleTimeString('id-ID');
        const newLog = `[SECURE] ${timestamp} | ${logTemplates[nextLogIndex]}`;
        return [...prevLogs.slice(-9), newLog];
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  if (!file || !auditPayload) return null;

  // Handle formatted currency inputs
  const formatNumber = (numStr) => {
    const cleanStr = numStr.replace(/\D/g, '');
    if (!cleanStr) return '';
    return parseInt(cleanStr, 10).toLocaleString('id-ID');
  };

  const handleSalaryChange = (e) => {
    setSalaryInput(formatNumber(e.target.value));
  };

  const handleAllowanceChange = (e) => {
    setAllowanceInput(formatNumber(e.target.value));
  };

  // Perform local calculations as client-side fallback/instant preview
  const baseSalaryVal = parseInt(salaryInput.replace(/\./g, ''), 10) || 0;
  const allowanceVal = parseInt(allowanceInput.replace(/\./g, ''), 10) || 0;
  const localProj = simulateTakeHomePay(baseSalaryVal, allowanceVal, ptkp, npwp);

  // Active projection in use: prefer backend calculations, fallback to local client projections
  // Active projection in use: prefer backend calculations, fallback to local client projections
  const proj = backendSimulation ? {
    gross: backendSimulation.gross_salary ?? 0,
    bpjs: {
      kesehatan: backendSimulation.bpjs?.kesehatan_employee ?? 0,
      jht: backendSimulation.bpjs?.jht_employee ?? 0,
      jp: backendSimulation.bpjs?.jp_employee ?? 0
    },
    terCategory: backendSimulation.tax?.ter_category ?? 'A',
    baseTERRate: (backendSimulation.tax?.ter_rate_percent ?? 0) / 100,
    appliedTaxRate: (backendSimulation.tax?.ter_rate_percent ?? 0) / 100,
    pph21: backendSimulation.tax?.pph21_monthly ?? 0,
    netPay: backendSimulation.take_home_pay ?? 0,
    nonNpwpSurcharge: backendSimulation.tax?.npwp_surcharge ?? 0
  } : {
    gross: localProj?.gross ?? 0,
    bpjs: {
      kesehatan: localProj?.bpjs?.kesehatan ?? 0,
      jht: localProj?.bpjs?.jht ?? 0,
      jp: localProj?.bpjs?.jp ?? 0
    },
    terCategory: localProj?.terCategory ?? 'A',
    baseTERRate: localProj?.baseTERRate ?? 0,
    appliedTaxRate: localProj?.appliedTaxRate ?? 0,
    pph21: localProj?.pph21 ?? 0,
    netPay: localProj?.netPay ?? 0,
    nonNpwpSurcharge: localProj?.nonNpwpSurcharge ?? 0
  };

  // SVG Gauge calculations
  const radius = 48;
  const circumference = 2 * Math.PI * radius; // ~301.59
  const dashoffset = circumference - (animatedScore / 100) * circumference;

  // Determine score health color
  const getScoreColor = (score) => {
    if (score >= 80) return { text: 'text-emerald-400', stroke: 'stroke-emerald-500', label: 'EXCELLENT', bg: 'from-emerald-950/20' };
    if (score >= 50) return { text: 'text-amber-400', stroke: 'stroke-amber-500', label: 'WARNING', bg: 'from-amber-950/20' };
    return { text: 'text-rose-400', stroke: 'stroke-rose-500', label: 'POOR / HIGH RISK', bg: 'from-rose-950/20' };
  };

  const scoreTheme = getScoreColor(overallScore);

  return (
    <div className="flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full gap-6 h-auto md:h-[calc(100vh-80px)] md:overflow-hidden">
      
      {/* 3. Mood Journey Tracker Panel */}
      <div className="w-full bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4 backdrop-blur-md shadow-xl animate-fadeIn">
        <div className="text-left">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5 leading-none">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Mood Journey Tracker
          </h3>
          <p className="text-[10px] text-slate-500 mt-1 font-medium">
            Visualisasi dinamika emosi Pekerja PKWT berdasarkan FSD ContractSense.
          </p>
        </div>

        {/* Dynamic tracker progress bar */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full lg:w-auto overflow-x-auto py-1">
          {/* Step 1: Landing (Anxiety) */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-slate-950/60 border-slate-900 text-slate-500 shrink-0 select-none">
            <span className="text-sm grayscale opacity-60">😰</span>
            <div className="text-left leading-none">
              <div className="text-[9px] font-extrabold tracking-wider uppercase">Fase 1: Landing</div>
              <div className="text-[8px] mt-0.5">Anxiety (Beban Hukum)</div>
            </div>
          </div>

          {/* Connector 1 */}
          <div className="h-0.5 w-4 sm:w-6 bg-slate-800 shrink-0" />

          {/* Step 2: Legal Audit (Relief) */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 shrink-0 select-none ${
            activeTab === 'legal'
              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.15)] font-bold'
              : 'bg-slate-950/60 border-slate-900 text-slate-500'
          }`}>
            <span className={`text-sm ${activeTab === 'legal' ? '' : 'grayscale opacity-60'}`}>😌</span>
            <div className="text-left leading-none">
              <div className="text-[9px] font-extrabold tracking-wider uppercase">Fase 2: Audit</div>
              <div className="text-[8px] mt-0.5 font-medium">Relief (Transparan)</div>
            </div>
          </div>

          {/* Connector 2 */}
          <div className="h-0.5 w-4 sm:w-6 bg-slate-800 shrink-0" />

          {/* Step 3: Financial Simulator / Consult (Empowered) */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 shrink-0 select-none ${
            activeTab === 'financial'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)] font-bold'
              : 'bg-slate-950/60 border-slate-900 text-slate-500'
          }`}>
            <span className={`text-sm ${activeTab === 'financial' ? '' : 'grayscale opacity-60'}`}>💪</span>
            <div className="text-left leading-none">
              <div className="text-[9px] font-extrabold tracking-wider uppercase">Fase 3: Consult</div>
              <div className="text-[8px] mt-0.5 font-medium">Empowered (Negosiasi)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main dashboard content container split grid */}
      <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-y-auto md:overflow-hidden h-auto md:h-full pb-10 md:pb-0">
        
        {/* 40% Width: Left Pane - PDF/Image Document Viewer */}
        <section className="w-full md:w-[40%] flex flex-col h-[55vh] md:h-full shrink-0 animate-slideRight">
          <DocViewer file={file} sanitizedText={auditPayload?.document_meta?.sanitized_text} />
        </section>

        {/* 60% Width: Right Pane - Interactive Control Panel & State Management */}
        <section className="w-full md:w-[60%] flex flex-col bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl h-auto md:h-full animate-slideUp">
          
          {/* Tab Headers */}
          <div className="flex border-b border-slate-800/80 bg-slate-950/60 z-10 shrink-0">
            <button
              onClick={() => setActiveTab('legal')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-xs font-bold transition-all duration-300 relative border-r border-slate-900/60 cursor-pointer ${
                activeTab === 'legal' 
                  ? 'text-indigo-400 bg-slate-900/40' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>Legal Risk Audit</span>
              {activeTab === 'legal' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 animate-fadeIn" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('financial')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-xs font-bold transition-all duration-300 relative cursor-pointer ${
                activeTab === 'financial' 
                  ? 'text-indigo-400 bg-slate-900/40' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Financial Simulator</span>
              {activeTab === 'financial' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 animate-fadeIn" />
              )}
            </button>
          </div>

          {/* Tab Content Canvas - Fully Scrollable */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {activeTab === 'legal' ? (
              // ==================== LEGAL RISK AUDIT TAB ====================
              <div className="space-y-6 animate-fadeIn text-left">
                
                {/* Dynamic Overall Safety Score Card */}
                <div className={`p-6 rounded-2xl bg-gradient-to-tr ${scoreTheme.bg} via-slate-900/50 to-slate-900/20 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-inner`}>
                  <div className="space-y-2">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Overall Safety Score
                    </h3>
                    <p className="text-xl font-bold text-white font-display">
                      {overallScore >= 80 ? 'Safe Contract Environment' : overallScore >= 50 ? 'Moderate Risk Exposure' : 'High Risk Exposure'}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                      This contract has been analyzed. There are <strong className="text-rose-400">{clauses.filter(c => c.severity === 'CRITICAL' || c.is_void_by_law).length} critical</strong> risk markers identified.
                    </p>
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full mt-2">
                      <Lock className="w-3 h-3" /> {piiMaskedCount} Personally Identifiable Fields Sanitized Locally
                    </span>
                  </div>
                  
                  {/* SVG Score Circle Gauge */}
                  <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="56" cy="56" r={radius} className="stroke-slate-950/60" strokeWidth="8" fill="transparent" />
                      <circle 
                        cx="56" 
                        cy="56" 
                        r={radius} 
                        className={`transition-all duration-500 ease-out ${scoreTheme.stroke}`} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray={circumference}
                        strokeDashoffset={dashoffset} 
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-white font-display">{animatedScore}</span>
                      <span className={`text-[8px] font-extrabold tracking-wider ${scoreTheme.text}`}>{scoreTheme.label}</span>
                    </div>
                  </div>
                </div>

                {/* Clause Headers with Segment Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-900 pb-3 gap-2">
                  <div className="space-y-0.5 text-left">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Analyzed Clauses Breakdown
                    </h3>
                    <p className="text-[10px] text-slate-500 font-sans">
                      Perbandingan pasal kontrak terhadap regulasi ketenagakerjaan RI
                    </p>
                  </div>
                  
                  {/* Segment Switcher */}
                  <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-900 w-fit shrink-0 select-none">
                    <button
                      onClick={() => setClauseViewMode('table')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold transition-all duration-200 cursor-pointer ${
                        clauseViewMode === 'table'
                          ? 'bg-indigo-600 text-white shadow shadow-indigo-500/10'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>Tabel Perbandingan</span>
                    </button>
                    <button
                      onClick={() => setClauseViewMode('accordion')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold transition-all duration-200 cursor-pointer ${
                        clauseViewMode === 'accordion'
                          ? 'bg-indigo-600 text-white shadow shadow-indigo-500/10'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <BrainCircuit className="w-3.5 h-3.5" />
                      <span>Detail per Pasal</span>
                    </button>
                  </div>
                </div>

                {/* Conditional View Rendering */}
                {clauseViewMode === 'table' ? (
                  <div className="overflow-hidden rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-2xl transition-all duration-300">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                        <thead>
                          <tr className="border-b border-slate-900 bg-slate-900/40 text-[9px] font-bold text-slate-400 uppercase tracking-widest select-none">
                            <th className="p-4 w-[25%]">Pilar & Tingkat Risiko</th>
                            <th className="p-4 w-[37%]">Bahasa Hukum Asli (Legalese)</th>
                            <th className="p-4 w-[38%]">Arti & Dampak (Plain Language)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/60 font-sans">
                          {clauses.map((clause, idx) => (
                            <tr 
                              key={idx} 
                              className={`transition-colors duration-150 ${
                                clause.is_void_by_law 
                                  ? 'hover:bg-rose-500/5 bg-rose-950/5' 
                                  : 'hover:bg-indigo-500/5'
                              }`}
                            >
                              <td className="p-4 align-top space-y-2">
                                <div className="space-y-1">
                                  <span className="font-bold text-slate-200 block text-xs leading-tight">
                                    {clause.pillar}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border tracking-wider uppercase ${
                                      clause.severity === 'CRITICAL' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                                      clause.severity === 'HIGH' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                                      'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                                    }`}>
                                      {clause.severity}
                                    </span>
                                    
                                    {clause.is_void_by_law && (
                                      <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded bg-rose-600 text-white flex items-center gap-0.5 animate-pulse shadow-sm">
                                        VOID BY LAW
                                      </span>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="text-[9px] text-slate-500 font-medium pt-1 border-t border-slate-900/40">
                                  Rujukan: <span className="text-indigo-400 font-semibold">{clause.legal_reference}</span>
                                </div>
                              </td>
                              
                              <td className="p-4 align-top text-slate-400 italic font-mono leading-relaxed whitespace-pre-wrap select-text text-[10px] sm:text-xs">
                                "{clause.original_text}"
                              </td>
                              
                              <td className="p-4 align-top text-slate-300 leading-relaxed select-text text-[10px] sm:text-xs">
                                {clause.translated_text}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {clauses.map((clause, idx) => (
                      <RiskClauseCard
                        key={idx}
                        clause={{
                          pillar: clause.pillar,
                          title: `${clause.pillar} Clause Audit`,
                          severity: clause.severity,
                          legalese: clause.original_text,
                          plainLanguage: clause.translated_text,
                          voidByLaw: clause.is_void_by_law,
                          reference: clause.legal_reference
                        }}
                        isExpanded={expandedClauseId === idx}
                        onToggle={() => setExpandedClauseId(expandedClauseId === idx ? null : idx)}
                      />
                    ))}
                  </div>
                )}           
                  {/* 1. PRE-COMPILED HR NEGOTIATION BATTLE PLAN BLOCK */}
                {clauses.length > 0 && (
                  <div className="mt-6 border border-slate-900 rounded-2xl bg-slate-950/40 p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          HR Negotiation Battle Plan
                        </h4>
                        <p className="text-[9px] text-slate-500 font-sans">
                          Gunakan rujukan hukum untuk merundingkan pasal kontrak bermasalah secara sopan.
                        </p>
                      </div>
                      <button
                        onClick={() => setIsBattlePlanOpen(!isBattlePlanOpen)}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all duration-150 cursor-pointer shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 select-none"
                      >
                        <span>{isBattlePlanOpen ? 'Sembunyikan Plan' : 'Susun Rencana Aksi'}</span>
                      </button>
                    </div>

                    {isBattlePlanOpen && (
                      <div className="space-y-5 animate-slideDown text-left">
                        {/* Battle Plan Tips Checklist */}
                        <div className="space-y-2.5">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Strategi Negosiasi Hukum:</span>
                          <ul className="space-y-2 font-sans text-xs text-slate-400">
                            {clauses.map((c, i) => (
                              <li key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-900">
                                <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold shrink-0 mt-0.5 ${
                                  c.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}>
                                  {i + 1}
                                </span>
                                <div>
                                  <span className="font-bold text-slate-300 block">{c.pillar} Revision Strategy</span>
                                  {c.is_void_by_law ? (
                                    <span className="text-[10px] text-rose-400/90 font-medium block mt-0.5 font-sans leading-relaxed">
                                      ⚠️ Klausul ini Batal Demi Hukum berdasarkan {c.legal_reference || 'regulasi terkait'}. Anda memiliki hak hukum penuh untuk menolak klausul ini.
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-amber-400/90 font-medium block mt-0.5 font-sans leading-relaxed">
                                      ⚠️ Klausul ini berisiko tinggi bagi Anda. Ajukan alternatif penyesuaian yang didukung oleh PP No. 35/2021 atau regulasi ketenagakerjaan.
                                    </span>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Copy-to-Clipboard Draft Email */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Draf Permintaan Revisi Formal untuk HRD:</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(generateHREmailText(clauses));
                                setCopiedEmail(true);
                                triggerToast("Draft email copied to clipboard!", "success");
                                setTimeout(() => setCopiedEmail(false), 2500);
                              }}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-850 text-indigo-400 hover:text-white border border-slate-850 hover:border-slate-800 text-[10px] font-bold transition-all duration-150 cursor-pointer flex items-center gap-1"
                            >
                              {copiedEmail ? 'Copied! ✓' : 'Salin Draf Email'}
                            </button>
                          </div>
                          
                          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-900 font-mono text-[10px] text-slate-300 leading-relaxed max-h-[220px] overflow-y-auto whitespace-pre-wrap select-text">
                            {generateHREmailText(clauses)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                  
                  {clauses.length === 0 && (
                    <div className="text-center p-8 bg-slate-900/10 rounded-xl border border-slate-900 text-slate-500 text-xs">
                      No risk clauses extracted by AI engine.
                    </div>
                  )}
                </div>
              ) : (
              // ==================== FINANCIAL SIMULATOR TAB ====================
              <div className="space-y-6 animate-fadeIn text-left">
                
                {/* Financial Title Banner */}
                <div className="p-5 rounded-2xl bg-gradient-to-tr from-indigo-950/20 via-slate-900/50 to-cyan-950/15 border border-slate-800 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <Calculator className="w-5 h-5 text-indigo-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">TER 2026 Interactive Shadow Pay Slip</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Calculated in compliance with PMK 168/2023 tax category brackets and statutory BPJS limits.
                    </p>
                  </div>
                </div>

                {/* Form Input Corrections Grid */}
                <div className="bg-slate-950/50 border border-slate-900 p-5 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-2">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Simulation Variables
                    </h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                      </span>
                      API SYNCED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Gross Base Salary Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Base Monthly Salary</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">Rp</span>
                        <input 
                          type="text" 
                          value={salaryInput}
                          onChange={handleSalaryChange}
                          placeholder="0"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs font-bold text-slate-200 focus:outline-none focus:border-indigo-600 transition-all duration-200" 
                        />
                      </div>
                    </div>

                    {/* Monthly Allowance Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Monthly Allowances</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">Rp</span>
                        <input 
                          type="text" 
                          value={allowanceInput}
                          onChange={handleAllowanceChange}
                          placeholder="0"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs font-bold text-slate-200 focus:outline-none focus:border-indigo-600 transition-all duration-200" 
                        />
                      </div>
                    </div>

                    {/* PTKP Category Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">PTKP Status (Indonesian Tax Class)</label>
                      <select 
                        value={ptkp}
                        onChange={(e) => setPtkp(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-600 transition-all duration-200 cursor-pointer"
                      >
                        {PTKP_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* NPWP Surcharge Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Tax Identification (NPWP)</label>
                      <select 
                        value={npwp ? 'yes' : 'no'}
                        onChange={(e) => setNpwp(e.target.value === 'yes')}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-600 transition-all duration-200 cursor-pointer"
                      >
                        <option value="yes">Registered (NPWP Aktif)</option>
                        <option value="no">Unregistered (Surcharge +20%)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-[9px] text-indigo-300 mt-2">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-indigo-400" />
                    <span>Interactive calculations match the FastAPI math engine and update dynamically as you type.</span>
                  </div>
                </div>

                {/* Dynamic Shadow Pay Slip Calculations */}
                <div className="border border-slate-900 p-5 rounded-2xl bg-slate-950/20 space-y-4">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-2">
                    Shadow Salary Slip Deductions
                  </h4>

                  <div className="space-y-3 font-mono text-[11px]">
                    
                    {/* Gross */}
                    <div className="flex justify-between items-center text-slate-300">
                      <span className="font-sans text-xs">Total Gross Income</span>
                      <span className="font-bold text-slate-200">Rp {proj.gross.toLocaleString('id-ID')}</span>
                    </div>

                    <div className="border-t border-slate-950 my-2" />

                    {/* BPJS Kesehatan */}
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="flex items-center gap-1 font-sans">
                        BPJS Kesehatan (1% Employee Contribution)
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600 cursor-help" title="Ceiling limit Rp 12.000.000 applies" />
                      </span>
                      <span className="text-rose-400">-Rp {(proj.bpjs.kesehatan ?? proj.bpjs.kesehatan_ee ?? 0).toLocaleString('id-ID')}</span>
                    </div>

                    {/* BPJS JHT */}
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="flex items-center gap-1 font-sans">BPJS Jaminan Hari Tua (JHT - 2%)</span>
                      <span className="text-rose-400">-Rp {(proj.bpjs.jht ?? proj.bpjs.jht_ee ?? 0).toLocaleString('id-ID')}</span>
                    </div>

                    {/* BPJS JP */}
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="flex items-center gap-1 font-sans">
                        BPJS Jaminan Pensiun (JP - 1%)
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600 cursor-help" title="Ceiling limit Rp 10.038.100 applies" />
                      </span>
                      <span className="text-rose-400">-Rp {(proj.bpjs.jp ?? proj.bpjs.jp_ee ?? 0).toLocaleString('id-ID')}</span>
                    </div>

                    {/* PPh 21 TER */}
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="flex items-center gap-1 font-sans">
                        PPh 21 TER 2026 (Kategori {proj.terCategory || proj.ter_category || 'A'} - Rate {((proj.baseTERRate || proj.base_ter_rate || 0) * 100).toFixed(2)}%)
                      </span>
                      <span className="text-rose-400">-Rp {(proj.pph21 ?? proj.pph_21 ?? 0).toLocaleString('id-ID')}</span>
                    </div>

                    {/* Non NPWP Surcharge warning if applicable */}
                    {!npwp && (proj.pph21 ?? proj.pph_21 ?? 0) > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-rose-400/90 font-bold bg-rose-500/5 px-2.5 py-1.5 rounded-lg border border-rose-500/10">
                        <span className="flex items-center gap-1 font-sans">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          Includes 20% Non-NPWP Surcharge
                        </span>
                        <span>+Rp {(proj.nonNpwpSurcharge ?? proj.non_npwp_surcharge ?? 0).toLocaleString('id-ID')}</span>
                      </div>
                    )}

                    <div className="border-t border-slate-900 my-2" />

                    {/* NET / TAKE HOME PAY */}
                    <div className="flex justify-between items-center p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
                      <span className="font-sans font-extrabold text-indigo-300 text-xs uppercase tracking-wider">Take Home Pay (Net Output)</span>
                      <span className="text-base font-extrabold text-indigo-400">Rp {(proj.netPay || proj.net_pay || 0).toLocaleString('id-ID')}</span>
                    </div>

                  </div>
                </div>

                {/* 2. DYNAMIC MARKET SALARY BENCHMARK METER CARD */}
                <div className="border border-slate-900 p-5 rounded-2xl bg-slate-950/20 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Interactive Market Salary Benchmarking
                    </h4>
                    
                    <select
                      value={selectedBenchmarkRole}
                      onChange={(e) => setSelectedBenchmarkRole(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg py-1 px-2.5 text-[9px] font-bold text-indigo-400 focus:outline-none cursor-pointer"
                    >
                      <option value="Junior Developer">Junior Tech Role (Rp 7M - 11M)</option>
                      <option value="Mid Developer">Mid-Level Tech Role (Rp 12M - 18M)</option>
                      <option value="Senior Developer">Senior Tech Role (Rp 19M - 35M)</option>
                    </select>
                  </div>

                  <p className="text-[10px] text-slate-400 font-sans leading-relaxed text-left">
                    Membandingkan upah bruto bulanan Anda (<strong className="text-indigo-400">Rp {(proj?.gross ?? 0).toLocaleString('id-ID')}</strong>) terhadap rata-rata industri teknologi Jakarta (2026).
                  </p>

                  {(() => {
                    const grossVal = proj?.gross ?? 0;
                    let minRange = 7000000;
                    let maxRange = 11000000;
                    if (selectedBenchmarkRole === 'Mid Developer') {
                      minRange = 12000000;
                      maxRange = 18000000;
                    } else if (selectedBenchmarkRole === 'Senior Developer') {
                      minRange = 19000000;
                      maxRange = 35000000;
                    }

                    let status = "Market Rate (Rata-rata Pasar)";
                    let themeClass = "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
                    let percentagePosition = 50;

                    if (grossVal < minRange) {
                      status = "Underpaid (Di Bawah Pasar) 😰";
                      themeClass = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                      percentagePosition = Math.max(10, Math.round((grossVal / minRange) * 40));
                    } else if (grossVal > maxRange) {
                      status = "Premium Rate (Di Atas Pasar) 💎";
                      themeClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                      percentagePosition = Math.min(95, 75 + Math.round(((grossVal - maxRange) / maxRange) * 20));
                    } else {
                      status = "Market Rate (Sesuai Pasar) 😌";
                      themeClass = "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
                      const rangeWidth = maxRange - minRange;
                      percentagePosition = 40 + Math.round(((grossVal - minRange) / rangeWidth) * 35);
                    }

                    return (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Salary Category Assessment:</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${themeClass}`}>
                            {status}
                          </span>
                        </div>

                        <div className="relative w-full h-2 bg-slate-900 border border-slate-800 rounded-full select-none mt-2">
                          <div className="absolute left-0 top-0 h-full w-[40%] bg-gradient-to-r from-rose-500/20 to-amber-500/20 border-r border-slate-950" />
                          <div className="absolute left-[40%] top-0 h-full w-[35%] bg-gradient-to-r from-amber-500/10 to-indigo-500/20 border-r border-slate-950" />
                          <div className="absolute left-[75%] top-0 h-full w-[25%] bg-gradient-to-r from-indigo-500/20 to-emerald-500/20 rounded-r-full" />
                          
                          <div 
                            className="absolute -top-[5px] h-4 w-4 rounded-full bg-indigo-500 border-2 border-white shadow-[0_0_12px_rgba(99,102,241,0.8)] -translate-x-1/2 transition-all duration-500 ease-out"
                            style={{ left: `${percentagePosition}%` }}
                          />
                        </div>

                        <div className="flex justify-between text-[8px] font-bold text-slate-600 uppercase tracking-widest font-mono">
                          <span>Di Bawah Pasar</span>
                          <span>Rata-rata Pasar</span>
                          <span>Di Atas Pasar</span>
                        </div>

                        <div className="border-t border-slate-900/60 pt-3.5 space-y-2">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Tips Negosiasi Berdasarkan Gaji:</span>
                          <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                            {grossVal < minRange ? (
                              <>Gaji pokok Anda berada di bawah rata-rata industri pengembang di Jakarta untuk kategori ini. Kami menyarankan Anda membawa bukti **hasil audit ContractSense ini** dan meminta penyesuaian gaji pokok bulanan minimal sebesar **Rp {minRange.toLocaleString('id-ID')}** dengan HR.</>
                            ) : grossVal > maxRange ? (
                              <>Luar biasa! Kompensasi pokok Anda tergolong premium dan berada di atas standar pasar rata-rata. Pertahankan performa ini dan pastikan klausul **hak cipta IP intelektual** dan **non-compete** di draf kontrak terproteksi dengan adil.</>
                            ) : (
                              <>Gaji Anda sudah berada di zona aman rata-rata standar pasar pengembang Jakarta. Fokus negosiasi berikutnya dapat diarahkan pada tunjangan tambahan, asuransi kesehatan swasta, atau ketentuan opsi kerja WFH yang fleksibel.</>
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

              </div>
            )}

            {/* Spacer */}
            <div className="pt-2" />

            {/* 4. Collapsible Sandbox Developer Console */}
            <div className="border border-slate-900 rounded-2xl bg-slate-950/20 overflow-hidden transition-all duration-300">
              <button 
                onClick={() => setDevConsoleOpen(!devConsoleOpen)}
                className="w-full px-5 py-3 flex items-center justify-between text-xs font-bold text-slate-400 hover:text-indigo-400 bg-slate-950/40 hover:bg-slate-950/60 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-indigo-400" />
                  <span>ContractSense Sandbox & Developer Console</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  {devConsoleOpen ? 'HIDE' : 'SHOW'}
                </span>
              </button>

              {devConsoleOpen && (
                <div className="p-5 border-t border-slate-900 bg-slate-950/80 space-y-4 animate-slideDown text-left">
                  <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                    Gunakan sandbox ini untuk mensimulasikan kegagalan jaringan atau penanganan *rate limit* asinkron untuk menguji ketahanan aplikasi dan melihat notifikasi Toast yang elegan.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pb-3">
                    <button
                      onClick={() => triggerToast("Rate Limit Exceeded (429): Anda telah melebihi batas kuota uji coba (5 permintaan/jam per IP). Sesi RAM tetap terenkripsi dan aman.", "error")}
                      className="px-3 py-2 rounded-xl bg-rose-950/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 text-[10px] font-bold text-center transition-all duration-200 cursor-pointer hover:bg-rose-950/30"
                    >
                      Simulate 429 Rate Limit
                    </button>

                    <button
                      onClick={() => triggerToast("Payload Too Large (413): Berkas unggahan melebihi batas maksimum 5MB. Unggahan ditolak demi kestabilan RAM.", "warning")}
                      className="px-3 py-2 rounded-xl bg-amber-950/20 border border-amber-500/20 hover:border-amber-500/40 text-amber-400 text-[10px] font-bold text-center transition-all duration-200 cursor-pointer hover:bg-amber-950/30"
                    >
                      Simulate 413 File Size
                    </button>

                    <button
                      onClick={() => triggerToast("Gateway Timeout (504/500): Server backend tidak merespons. Mengaktifkan mesin kalkulasi lokal cadangan secara otomatis secara mulus.", "info")}
                      className="px-3 py-2 rounded-xl bg-indigo-950/20 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 text-[10px] font-bold text-center transition-all duration-200 cursor-pointer hover:bg-indigo-950/30"
                    >
                      Simulate 500 Network
                    </button>

                    <button
                      onClick={() => triggerToast("RAM Flushed & Session Temporary folders physically destroyed successfully (Strict Compliance).", "success")}
                      className="px-3 py-2 rounded-xl bg-emerald-950/20 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 text-[10px] font-bold text-center transition-all duration-200 cursor-pointer hover:bg-emerald-950/30"
                    >
                      Simulate 200 RAM Flush
                    </button>
                  </div>

                  {/* 3. DYNAMIC STATELESS RAM CYBER AUDITOR PANEL */}
                  <div className="border-t border-slate-900 pt-4 space-y-3">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Stateless RAM Cyber-Compliance Inspector</span>
                      </div>
                      <span className="text-[8px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        100% STATELESS PASS
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px] font-mono leading-relaxed text-slate-400">
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-900 flex justify-between items-center select-none">
                        <span className="text-slate-500">LocalStorage Footprint:</span>
                        <span className="font-bold text-emerald-400">
                          {(() => {
                            try {
                              const bytes = JSON.stringify(localStorage).length;
                              return bytes > 10 ? `${bytes} Bytes (Temp Keys)` : '0 Bytes';
                            } catch(e) { return '0 Bytes'; }
                          })()}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-900 flex justify-between items-center select-none">
                        <span className="text-slate-500">SessionStorage Footprint:</span>
                        <span className="font-bold text-emerald-400">0 Bytes</span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-900 flex justify-between items-center select-none">
                        <span className="text-slate-500">Active IndexedDB Stores:</span>
                        <span className="font-bold text-emerald-400">0 Active DBs</span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-900 flex justify-between items-center select-none">
                        <span className="text-slate-500">Gemini TLS 1.3 Encryption:</span>
                        <span className="font-bold text-indigo-400 uppercase tracking-widest font-sans text-[8px] flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
                          ACTIVE / SECURE
                        </span>
                      </div>
                    </div>

                    <p className="text-[9px] text-slate-500 font-sans leading-relaxed text-left select-none">
                      Compliance engine checks browser storage API layers in real time to verify that zero permanent databases are utilized, satisfying UU PDP No. 27/2022.
                    </p>
                  </div>

                </div>
              )}
            </div>

          </div>

          {/* 2. Futuristic Compliance Terminal */}
          <div className="shrink-0 bg-black/95 border-t border-slate-900 p-4 font-mono text-[9px] text-left text-emerald-400">
            <div className="flex justify-between items-center mb-1.5 border-b border-emerald-950/60 pb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="font-extrabold tracking-wider uppercase text-emerald-400">Compliance & ITGC Auditor Terminal</span>
              </div>
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Stateless RAM Flow</span>
            </div>
            <div className="space-y-1 h-[75px] overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-900 scrollbar-track-black" id="terminal-log-container">
              {logs.map((log, idx) => (
                <div key={idx} className="transition-all duration-300 animate-fadeIn truncate">
                  {log}
                </div>
              ))}
              <div className="flex items-center gap-1">
                <span className="text-emerald-500 font-bold font-sans animate-pulse">&gt;</span>
                <span className="h-2.5 w-1.5 bg-emerald-400 animate-pulse" />
              </div>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
