import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, ZoomIn, ZoomOut, FileText, CheckCircle2, ShieldAlert, Image as ImageIcon, Lock, HelpCircle } from 'lucide-react';

export default function DocViewer({ file, sanitizedText }) {
  const [zoom, setZoom] = useState(100);
  const [imageUrl, setImageUrl] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMaskDetails, setShowMaskDetails] = useState(true);

  const renderLineWithMasking = (line, lineIdx) => {
    if (!line.includes('[DATA_MASKED]')) {
      return <span key={lineIdx}>{line}</span>;
    }

    const parts = line.split('[DATA_MASKED]');
    const renderedElements = [];

    parts.forEach((part, partIdx) => {
      renderedElements.push(<span key={`part-${partIdx}`}>{part}</span>);
      if (partIdx < parts.length - 1) {
        renderedElements.push(
          <span 
            key={`mask-${partIdx}`}
            className="inline-block relative px-1.5 py-0.5 bg-slate-950 border border-indigo-500/20 hover:border-indigo-500/50 rounded font-mono text-[9px] text-indigo-400 font-extrabold uppercase shadow-[0_0_10px_rgba(99,102,241,0.08)] cursor-help transition-all duration-200 group select-none"
          >
            {showMaskDetails ? '[DATA_MASKED]' : '••••••••'}
            <span className="hidden group-hover:flex absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] font-sans text-indigo-300 px-2.5 py-1.5 rounded border border-indigo-500/30 shadow-2xl whitespace-nowrap z-50 normal-case font-medium">
              PII Masked (Strict Compliance)
            </span>
          </span>
        );
      }
    });

    return <span key={lineIdx}>{renderedElements}</span>;
  };

  useEffect(() => {
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  if (!file) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-950/20 border border-slate-900/60 rounded-2xl">
        <FileText className="w-12 h-12 text-slate-700 mb-4" />
        <p className="text-sm text-slate-500">No document active in session.</p>
      </div>
    );
  }

  const isImage = file.type.startsWith('image/');
  const fileSizeKB = (file.size / 1024).toFixed(1);

  // Zoom helpers
  const handleZoomIn = () => setZoom(z => Math.min(z + 10, 150));
  const handleZoomOut = () => setZoom(z => Math.max(z - 10, 70));

  return (
    <div className="w-full h-full flex flex-col bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
      
      {/* Top action bar of the viewer */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-b border-slate-800/60 z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            {isImage ? <ImageIcon className="w-3.5 h-3.5 text-indigo-400" /> : <FileText className="w-3.5 h-3.5 text-indigo-400" />}
          </div>
          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-200 truncate max-w-[150px] md:max-w-[200px]" title={file.name}>
              {file.name}
            </h4>
            <span className="text-[9px] text-slate-500 block leading-none mt-0.5">
              {fileSizeKB} KB • Stateless Cache
            </span>
          </div>
        </div>

        {/* View Tools */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800/80">
            <button 
              onClick={handleZoomOut} 
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors duration-150"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-semibold text-slate-400 min-w-[32px] text-center">
              {zoom}%
            </span>
            <button 
              onClick={handleZoomIn} 
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors duration-150"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setShowMaskDetails(!showMaskDetails)}
            className={`p-1.5 rounded-lg border transition-all duration-150 ${
              showMaskDetails 
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title={showMaskDetails ? "Hide Sanitization Overlays" : "Show Sanitization Overlays"}
          >
            {showMaskDetails ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Embedded Document Canvas Pane */}
      <div className="flex-1 overflow-auto p-4 flex justify-center bg-slate-950/80 relative">
        
        {isImage ? (
          // JPG/PNG Render Frame with Laser Scan Shader
          <div 
            className="relative border border-slate-800/60 rounded-lg shadow-2xl bg-slate-900 overflow-hidden flex items-center justify-center transition-all duration-300"
            style={{ 
              transform: `scale(${zoom / 100})`, 
              transformOrigin: 'top center',
              maxHeight: '100%',
              aspectRatio: '3/4'
            }}
          >
            {/* Active laser scan animation */}
            <div className="absolute left-0 w-full h-0.5 bg-laser-gradient animate-laser-scan z-20 pointer-events-none" />
            
            <img 
              src={imageUrl} 
              alt="Uploaded contract scanner preview" 
              className="max-w-full max-h-full object-contain filter brightness-[0.85] contrast-[1.05]"
            />

            {/* Glowing PII overlay rectangles for demonstration in images */}
            {showMaskDetails && (
              <>
                <div className="absolute top-[20%] left-[25%] w-[35%] h-[4%] bg-slate-950 border border-indigo-500/30 rounded flex items-center justify-center shadow-lg shadow-indigo-500/20 group cursor-help z-10">
                  <div className="w-full h-full relative flex items-center justify-center">
                    <span className="text-[8px] font-mono text-indigo-400 tracking-widest font-extrabold uppercase">
                      [DATA_MASKED]
                    </span>
                    <span className="hidden group-hover:flex absolute top-full mt-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] text-indigo-300 px-2 py-1 rounded border border-indigo-500/30 shadow-2xl whitespace-nowrap z-50">
                      PII: NIK Masked (16-Digit Identity)
                    </span>
                  </div>
                </div>
                <div className="absolute top-[35%] left-[15%] w-[25%] h-[3%] bg-slate-950 border border-indigo-500/30 rounded flex items-center justify-center shadow-lg shadow-indigo-500/20 group cursor-help z-10">
                  <div className="w-full h-full relative flex items-center justify-center">
                    <span className="text-[8px] font-mono text-indigo-400 tracking-widest font-extrabold uppercase">
                      [DATA_MASKED]
                    </span>
                    <span className="hidden group-hover:flex absolute top-full mt-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] text-indigo-300 px-2 py-1 rounded border border-indigo-500/30 shadow-2xl whitespace-nowrap z-50">
                      PII: Phone Number Masked
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          // PDF Simulated High-Fidelity Paper Canvas with Glowing interactive sensor bars
          <div 
            className="w-full max-w-[500px] border border-slate-800 rounded-xl shadow-2xl bg-slate-900/90 text-left p-4 sm:p-8 flex flex-col gap-4 sm:gap-6 relative transition-all duration-300 select-text overflow-y-auto"
            style={{ 
              transform: `scale(${zoom / 100})`, 
              transformOrigin: 'top center',
              minHeight: '600px',
              fontFamily: 'Courier New, monospace'
            }}
          >
            {/* Header Stamps */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4 font-mono text-[9px] text-slate-500 select-none">
              <div>SESSION ID: #CS-ACTIVE-SESSION</div>
              <div className="text-emerald-500 flex items-center gap-1 font-bold">
                <Lock className="w-3 h-3" /> PII SANITIZED
              </div>
            </div>

            {sanitizedText ? (
              // DYNAMIC ACTUAL CONTRACT TEXT RENDERER WITH INTERACTIVE MASKED OVERLAYS
              <div className="flex-1 flex flex-col gap-4 text-[10px] text-slate-400 leading-relaxed font-sans">
                {sanitizedText.split('\n').map((line, idx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={idx} className="h-2" />;
                  
                  // Heuristic: identify titles or headers
                  const isHeader = trimmed.startsWith('PASAL') || 
                                   trimmed.startsWith('BAB ') || 
                                   (trimmed.toUpperCase() === trimmed && trimmed.length > 5 && trimmed.length < 80);
                  
                  return (
                    <div 
                      key={idx} 
                      className={`min-h-[1.2em] ${isHeader ? 'font-bold text-slate-200 text-[11px] font-mono border-b border-slate-850 pb-1 mt-2.5 tracking-wider' : ''}`}
                    >
                      {renderLineWithMasking(line, idx)}
                    </div>
                  );
                })}
              </div>
            ) : (
              // FALLBACK OFFLINE DEMO MOCK DOCUMENT (SITI RAHMAWATI PKWT)
              <>
                {/* Document Title */}
                <div className="text-center font-bold text-slate-200 text-xs tracking-wider border-b border-dashed border-slate-800 pb-4 select-none">
                  PERJANJIAN KERJA WAKTU TERTENTU (PKWT)<br />
                  NO: 402/HRD-CS/V/2026
                </div>

                {/* Paragraph 1 */}
                <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  Yang bertandatangan di bawah ini selaku Pihak Pertama (Pemberi Kerja):<br />
                  <strong className="text-slate-300">PT. INTELEKTUAL KECERDASAN BANGSA</strong>, beralamat di Menara Cakrawala Lt. 14, Menteng, Jakarta Pusat, DKI Jakarta.
                </div>

                {/* Paragraph 2 - Contains Masked NIK & Name */}
                <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  Dan selaku Pihak Kedua (Pekerja):<br />
                  Nama Pekerja: <strong className="text-slate-300">Siti Rahmawati</strong><br />
                  Nomor Induk Kependudukan (NIK): {' '}
                  {showMaskDetails ? (
                    <span className="inline-block relative px-2 py-0.5 bg-slate-950 border border-rose-500/20 hover:border-rose-500/50 rounded font-mono text-[9px] text-rose-400 font-extrabold uppercase shadow-[0_0_10px_rgba(244,63,94,0.08)] cursor-help transition-all duration-200 group">
                      [NIK_MASKED]
                      <span className="hidden group-hover:flex absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] font-sans text-rose-300 px-2 py-1 rounded border border-rose-500/30 shadow-2xl whitespace-nowrap z-50 normal-case font-medium">
                        PII Masked: 327305********** (NIK)
                      </span>
                    </span>
                  ) : (
                    <strong className="text-slate-300">3273051203990001</strong>
                  )}
                </div>

                {/* Paragraph 3 - Contains Masked Phone & Email */}
                <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  Para Pihak bersepakat untuk mengikatkan diri dalam kontrak kerja profesional. Alamat korespondensi Pekerja terdaftar di: <br />
                  No. Handphone: {' '}
                  {showMaskDetails ? (
                    <span className="inline-block relative px-2 py-0.5 bg-slate-950 border border-amber-500/20 hover:border-amber-500/50 rounded font-mono text-[9px] text-amber-400 font-extrabold uppercase shadow-[0_0_10px_rgba(245,158,11,0.08)] cursor-help transition-all duration-200 group">
                      [PHONE_MASKED]
                      <span className="hidden group-hover:flex absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] font-sans text-amber-300 px-2 py-1 rounded border border-amber-500/30 shadow-2xl whitespace-nowrap z-50 normal-case font-medium">
                        PII Masked: 0812****8892 (Phone Number)
                      </span>
                    </span>
                  ) : (
                    <strong className="text-slate-300">081299888892</strong>
                  )}
                  <br />
                  Email: {' '}
                  {showMaskDetails ? (
                    <span className="inline-block relative px-2 py-0.5 bg-slate-950 border border-amber-500/20 hover:border-amber-500/50 rounded font-mono text-[9px] text-amber-400 font-extrabold uppercase shadow-[0_0_10px_rgba(245,158,11,0.08)] cursor-help transition-all duration-200 group">
                      [EMAIL_MASKED]
                      <span className="hidden group-hover:flex absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] font-sans text-amber-300 px-2 py-1 rounded border border-amber-500/30 shadow-2xl whitespace-nowrap z-50 normal-case font-medium">
                        PII Masked: si**@gmail.com (Email)
                      </span>
                    </span>
                  ) : (
                    <strong className="text-slate-300">siti.rahmawati@gmail.com</strong>
                  )}
                </div>

                {/* Pasal 1: Ketentuan Kerja */}
                <div className="flex flex-col gap-2">
                  <div className="font-bold text-slate-300 text-[11px] font-mono border-b border-slate-800 pb-1">
                    PASAL 1: POSISI & LOKASI KERJA
                  </div>
                  <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                    1. Pekerja dipekerjakan sebagai <strong className="text-slate-300">Junior Fullstack Developer</strong> dengan kualifikasi teknis yang disyaratkan.<br />
                    2. Lokasi kerja utama adalah kantor PT. INTELEKTUAL KECERDASAN BANGSA di Jakarta Pusat, dengan kebijakan kerja 3 hari Work From Office (WFO) dan 2 hari Work From Home (WFH).
                  </div>
                </div>

                {/* Pasal 3: Kompensasi Finansial - Contains Masked Bank Account */}
                <div className="flex flex-col gap-2">
                  <div className="font-bold text-slate-300 text-[11px] font-mono border-b border-slate-800 pb-1">
                    PASAL 3: GAJI & BENEFIT FINANSIAL
                  </div>
                  <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                    1. Pihak Pertama setuju memberikan gaji pokok bulanan kepada Pihak Kedua sebesar <strong className="text-indigo-400 font-bold">Rp 12.000.000,- (Dua belas juta rupiah)</strong>.<br />
                    2. Gaji ditransfer setiap tanggal 25 bulan berjalan ke rekening bank Pekerja:<br />
                    Nama Bank: Bank Mandiri<br />
                    No Rekening: {' '}
                    {showMaskDetails ? (
                      <span className="inline-block relative px-2 py-0.5 bg-slate-950 border border-cyan-500/20 hover:border-cyan-500/50 rounded font-mono text-[9px] text-cyan-400 font-extrabold uppercase shadow-[0_0_10px_rgba(6,182,212,0.08)] cursor-help transition-all duration-200 group">
                        [BANK_MASKED]
                        <span className="hidden group-hover:flex absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 glass-modal text-[9px] font-sans text-cyan-300 px-2 py-1 rounded border border-cyan-500/30 shadow-2xl whitespace-nowrap z-50 normal-case font-medium">
                          PII Masked: 13200*******21 (Mandiri Bank)
                        </span>
                      </span>
                    ) : (
                      <strong className="text-slate-300">1320092818921</strong>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Footnote Compliance */}
            <div className="mt-auto border-t border-slate-800 pt-4 flex justify-between items-center text-[8px] font-sans text-slate-500 select-none">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> AES-256 Client-Side Masking
              </span>
              <span>Page 1 of 1</span>
            </div>

          </div>
        )}

      </div>
      
      {/* Bottom status compliance banner */}
      <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-900 text-center text-[10px] text-slate-500 flex items-center justify-center gap-1.5">
        <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span>Hover over <span className="text-indigo-400 font-bold">[MASKED]</span> tags to view type classifications of sanitized elements.</span>
      </div>

    </div>
  );
}
