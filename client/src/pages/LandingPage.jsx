import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Sparkles, Award, TrendingUp, CheckCircle, FileQuestion, ArrowRight, Play } from 'lucide-react';
import Dropzone from '../components/Dropzone';
import PIIMaskModal from '../components/PIIMaskModal';
import LoadingOverlay from '../components/LoadingOverlay';
import { uploadAndAudit } from '../services/api';

export default function LandingPage({ setSessionFile, setAuditPayload, triggerToast }) {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempFile, setTempFile] = useState(null);
  
  // Smart progress loader states
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAuditComplete, setIsAuditComplete] = useState(false);

  const handleFileAccepted = (file) => {
    setTempFile(file);
    setIsModalOpen(true);
  };

  const handleConsentConfirm = async () => {
    setIsModalOpen(false);
    setIsProcessing(true);
    setIsAuditComplete(false);

    try {
      // Perform genuine stateless full-audit handshake with FastAPI backend
      const data = await uploadAndAudit(tempFile);
      
      // Save full API audit payload to global state
      setAuditPayload(data);
      setSessionFile(tempFile);
      
      // Trigger snap to 100% with successful green visuals
      setIsAuditComplete(true);
    } catch (err) {
      // Reset loading overlay instantly on connection error
      setIsProcessing(false);
      setTempFile(null);
      // Trigger floating premium toast alert for rates (429) or file mismatches
      triggerToast(err.message, 'error');
    }
  };

  const handleLoadingRedirect = () => {
    setIsProcessing(false);
    setIsAuditComplete(false);
    navigate('/dashboard');
  };

  const handleConsentCancel = () => {
    setIsModalOpen(false);
    setTempFile(null);
  };

  // Spectacular Premium Demo Mode Fallback (Allows testing full styled UI without running Docker)
  const enterDemoMode = () => {
    setIsProcessing(true);
    setIsAuditComplete(false);
    
    // Simulate high-end processing overlays for UX delight
    setTimeout(() => {
      const demoFile = new File([""], "Draft_Siti_PKWT.pdf", { type: "application/pdf" });
      
      const demoPayload = {
        status: "success",
        document_meta: {
          file_name: "Draft_Siti_PKWT.pdf",
          file_size_bytes: 145028,
          status: "SANITIZED",
          pii_masked_count: 4,
          pii_details: {}
        },
        audit_result: {
          overall_risk_score: 40,
          risk_category: "CRITICAL",
          risk_clauses: [
            {
              pillar: "Termination Penalty",
              severity: "CRITICAL",
              is_void_by_law: true,
              original_text: "Pasal 8 Ayat 4: Pihak Kedua wajib membayar denda pelanggaran sebesar Rp 50.000.000,- apabila melakukan pemutusan hubungan kerja sepihak sebelum masa kontrak berakhir.",
              translated_text: "Anda dituntut denda Rp 50 juta jika resign sebelum masa kontrak 2 tahun berakhir. Dalam UU Cipta Kerja PP 35/2021 Pasal 17, ganti rugi pemutusan PKWT sepihak adalah sebesar upah pekerja sampai waktu berakhirnya jangka waktu perjanjian kerja, bukan denda tetap nominal sepihak. Klausa denda tetap seperti ini batal demi hukum.",
              legal_reference: "PP No. 35/2021 Pasal 17, KUHPerdata Pasal 1320"
            },
            {
              pillar: "Document Retention",
              severity: "CRITICAL",
              is_void_by_law: true,
              original_text: "Pasal 8 Ayat 5: Pihak Kedua wajib menyerahkan dokumen ijazah asli kelisan kelulusan kepada Pihak Pertama sebagai jaminan loyalitas kerja selama masa kontrak berlangsung.",
              translated_text: "Perusahaan meminta menahan ijazah asli Anda sebagai jaminan kelulusan. Di hukum ketenagakerjaan Indonesia (UU No. 13/2003 & UU Cipta Kerja), penahanan ijazah tidak pernah dibenarkan secara legal karena melanggar kemerdekaan hak asasi bekerja. Ini adalah praktek ilegal.",
              legal_reference: "UUD 1945 Pasal 28D, UU HAM No. 39/1999"
            },
            {
              pillar: "Non-Compete Clause",
              severity: "HIGH",
              is_void_by_law: false,
              original_text: "Pasal 12 Ayat 2: Pihak Kedua dilarang bekerja di perusahaan kompetitor sejenis di wilayah Republik Indonesia selama 2 tahun setelah masa kontrak berakhir.",
              translated_text: "Anda dilarang bekerja di kompetitor di seluruh Indonesia selama 2 tahun setelah keluar. Larangan non-compete di Indonesia sangat sulit ditegakkan karena melanggar hak konstitusional warga untuk mencari nafkah, kecuali perusahaan membayar kompensasi penuh selama masa larangan.",
              legal_reference: "UUD 1945 Pasal 28, KUHPerdata Pasal 1338"
            }
          ],
          financial_parameters: {
            extracted_base_salary: 12000000,
            extracted_allowance: 0,
            contract_type: "PKWT",
            contract_duration_months: 24
          },
          summary: "Kontrak ini memiliki risiko TINGGI dengan denda pengunduran diri Rp 50 Juta dan penahanan ijazah asli kelulusan secara ilegal. Disarankan meminta revisi klausul tersebut sebelum menandatangani."
        }
      };

      setAuditPayload(demoPayload);
      setSessionFile(demoFile);
      setIsAuditComplete(true); // Snap loader to 100% success!
      triggerToast('Welcome to ContractSense AI Demo Mode! Offline styled preview activated.', 'success');
    }, 2800);
  };

  const personas = [
    {
      title: "Strategic Professional (Andi)",
      role: "Strategic Analyst",
      tagline: "Evaluate Non-Compete clauses & simulate high-level tax implications.",
      focus: ["Non-Compete Boundaries", "Executive Tax Allowance", "Severance Structuring"]
    },
    {
      title: "First-Jobber (Siti)",
      role: "Normative Protection",
      tagline: "Uncover minimum wage violations and demystify the new TER 2026 tax tables.",
      focus: ["Normative Rights (UMK/Cuti)", "TER 2026 Tax Bands", "Statutory Protections"]
    },
    {
      title: "Freelance Expert (Budi)",
      role: "IP & Payment Shield",
      tagline: "Secure intellectual property rights and bulletproof your payment penalty clauses.",
      focus: ["Intellectual Property Protection", "Late Payment Fees", "Dispute Resolution"]
    }
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 z-10 relative">
      
      {/* Background ambient light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-3xl bg-indigo-500/5 -z-10 pointer-events-none" />

      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 animate-fadeIn">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold tracking-widest uppercase mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Empowering Indonesian Employees
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
          Audit Employment Contracts With{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent glow-text-blue">
            Absolute Privacy
          </span>
        </h1>
        
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
          An AI-powered legal audit and tax simulator compliant with Indonesian labor laws (UU Cipta Kerja) and the new <strong>TER 2026</strong> tax regulations. Client-RAM processed for ultimate confidentiality.
        </p>

        {/* Demo Mode trigger */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={enterDemoMode}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 hover:text-white text-xs font-bold transition-all duration-300 hover:scale-[1.02] cursor-pointer shadow-lg hover:shadow-indigo-500/5"
          >
            <Play className="w-3.5 h-3.5 fill-indigo-400 stroke-indigo-400" />
            <span>Explore with Demo PKWT Contract (No Server Needed)</span>
          </button>
        </div>
      </div>

      {/* Dropzone Area */}
      <section className="mb-20 animate-slideUp">
        <Dropzone 
          onFileAccepted={handleFileAccepted} 
          isProcessing={isProcessing}
        />
        <div className="mt-4 flex items-center justify-center gap-6 text-[10px] text-slate-500 font-medium">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> AES-256 Client Masking
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" /> Zero DB Retention
          </span>
          <span className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-500" /> UU Cipta Kerja Audited
          </span>
        </div>
      </section>

      {/* Value Propositions / Persona Alignment */}
      <section className="border-t border-slate-900 pt-16 animate-fadeIn">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-white mb-3">Tailored For Every Career Journey</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Our legal parser adapts to your professional profile, protecting your interests and maximizing net output.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {personas.map((persona, index) => (
            <div 
              key={index}
              className="glass-panel glass-panel-hover p-6 rounded-2xl border border-slate-900 text-left flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1"
            >
              <div>
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded-md border border-indigo-500/10 uppercase tracking-widest">
                  {persona.role}
                </span>
                <h3 className="text-base font-bold text-slate-200 mt-4 group-hover:text-white transition-colors duration-250">
                  {persona.title}
                </h3>
                <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                  {persona.tagline}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-950 pt-4">
                <span className="text-[9px] font-semibold text-slate-500 tracking-wider uppercase block mb-2">Key Risk Pillars Analyzed:</span>
                <ul className="space-y-1.5">
                  {persona.focus.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span className="w-1 h-1 rounded-full bg-indigo-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PII Masking Consent Modal Popup */}
      <PIIMaskModal 
        isOpen={isModalOpen}
        fileName={tempFile?.name || ''}
        onConfirm={handleConsentConfirm}
        onCancel={handleConsentCancel}
      />

      {/* Full-Screen Asynchronous secure scan loading overlay */}
      <LoadingOverlay 
        isOpen={isProcessing}
        isComplete={isAuditComplete}
        onComplete={handleLoadingRedirect}
      />

    </main>
  );
}
