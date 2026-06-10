import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Scale, Calculator, ArrowRight, X, ChevronRight, ChevronLeft } from 'lucide-react';

export default function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Automatically check if onboarding has been completed on first load
  useEffect(() => {
    const isCompleted = localStorage.getItem('cs_onboarding_completed');
    if (isCompleted !== 'true') {
      setIsOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem('cs_onboarding_completed', 'true');
    setIsOpen(false);
  };

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  const slides = [
    {
      title: "Selamat Datang di ContractSense AI",
      subtitle: "Platform Audit Kontrak & Intelijen Finansial Karyawan",
      description: "ContractSense AI dirancang khusus untuk membantu pekerja profesional Indonesia memahami hak-hak hukum ketenagakerjaan dan mensimulasikan kesejahteraan finansial secara transparan.",
      icon: <ShieldCheck className="w-10 h-10 text-indigo-400" />,
      color: "from-indigo-500/10 to-indigo-950/20 border-indigo-500/30"
    },
    {
      title: "Privasi Tanpa Kompromi (100% Stateless)",
      subtitle: "Teknologi Penyamaran PII di Memori RAM Lokal",
      description: "Menghormati UU PDP No. 27/2022. Dokumen Anda tidak disimpan permanen di database. Semua data sensitif (NIK, Nama, No. HP, Rekening Bank) disamarkan langsung di RAM peramban sebelum dikirim ke AI.",
      icon: <Lock className="w-10 h-10 text-rose-400 animate-pulse" />,
      color: "from-rose-500/10 to-rose-950/20 border-rose-500/30"
    },
    {
      title: "Audit Klausul Hukum Ketenagakerjaan",
      subtitle: "Kepatuhan UU Cipta Kerja (PP No. 35/2021)",
      description: "Unggah kontrak Anda dan deteksi klausul berisiko secara instan. Ketahui aturan penalti pengunduran diri sepihak, penahanan ijazah ilegal, hak pesangon PKWT, dan klausul non-compete.",
      icon: <Scale className="w-10 h-10 text-cyan-400" />,
      color: "from-cyan-500/10 to-cyan-950/20 border-cyan-500/30"
    },
    {
      title: "Kalkulator Take Home Pay TER 2026",
      subtitle: "Kepatuhan Pajak PMK 168/2023 & Potongan BPJS",
      description: "Bandingkan gaji bruto dengan slip gaji bayangan Anda secara interaktif. Hitung potongan BPJS Kesehatan, JHT, JP, dan potongan PPh 21 TER terbaru untuk memperkuat posisi negosiasi kontrak Anda.",
      icon: <Calculator className="w-10 h-10 text-emerald-400" />,
      color: "from-emerald-500/10 to-emerald-950/20 border-emerald-500/30"
    }
  ];

  if (!isOpen) return null;

  const slide = slides[currentSlide];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Modal Wrapper */}
      <div className="w-full max-w-lg bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative animate-scaleUp">
        
        {/* Top Header Controls */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-900 bg-slate-950/80">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Walkthrough Tour ({currentSlide + 1} / {slides.length})
            </span>
          </div>
          <button 
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
            title="Lewati onboarding"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Body Container */}
        <div className="p-8 flex flex-col items-center text-center space-y-6">
          {/* Animated Glow Icon Backdrop */}
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-tr ${slide.color} border flex items-center justify-center shadow-xl`}>
            {slide.icon}
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white tracking-wide">
              {slide.title}
            </h2>
            <h3 className="text-xs font-semibold text-indigo-400">
              {slide.subtitle}
            </h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-sm">
            {slide.description}
          </p>
        </div>

        {/* Bottom Navigation Panel */}
        <div className="px-6 py-4 border-t border-slate-900 bg-slate-950/40 flex items-center justify-between">
          {/* Skip / Back Button */}
          {currentSlide > 0 ? (
            <button
              onClick={handlePrev}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl border border-slate-900 hover:border-slate-800 text-xs font-semibold text-slate-400 hover:text-white transition-all duration-150 cursor-pointer hover:bg-slate-900/10"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Kembali
            </button>
          ) : (
            <button
              onClick={handleClose}
              className="text-xs font-semibold text-slate-500 hover:text-slate-300 transition-all duration-150 cursor-pointer"
            >
              Lewati Semua
            </button>
          )}

          {/* Slide Dot Indicators */}
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <span
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === idx ? 'w-5 bg-indigo-500' : 'w-1.5 bg-slate-800 hover:bg-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Next / Finish Button */}
          <button
            onClick={handleNext}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all duration-150 cursor-pointer shadow-lg shadow-indigo-600/15"
          >
            {currentSlide === slides.length - 1 ? (
              <>Mulai Aplikasi <ArrowRight className="w-3.5 h-3.5" /></>
            ) : (
              <>Lanjut <ChevronRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
