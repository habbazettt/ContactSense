import React, { useEffect } from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export default function Toast({ message, type = 'error', onClose, duration = 6000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  // Rich themes with custom glassmorphism and ambient glowing shadows
  const config = {
    error: {
      title: 'Security & API Failure',
      icon: <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />,
      classes: 'bg-rose-950/80 border-rose-500/30 text-rose-200 shadow-rose-950/30 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
    },
    warning: {
      title: 'Compliance Alert',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400 animate-bounce" />,
      classes: 'bg-amber-950/80 border-amber-500/30 text-amber-200 shadow-amber-950/30 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
    },
    success: {
      title: 'Stateless Operations',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 font-bold" />,
      classes: 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200 shadow-emerald-950/30 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
    },
    info: {
      title: 'ITGC Auditor Info',
      icon: <Info className="w-5 h-5 text-indigo-400 animate-pulse" />,
      classes: 'bg-indigo-950/80 border-indigo-500/30 text-indigo-200 shadow-indigo-950/30 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
    }
  };

  const currentTheme = config[type] || config.error;

  return (
    <div className={`fixed top-6 right-6 z-50 max-w-sm w-full p-4 rounded-xl shadow-2xl backdrop-blur-md flex items-start gap-3 border transition-all duration-300 animate-slideLeft ${currentTheme.classes}`}>
      <div className="shrink-0 mt-0.5">
        {currentTheme.icon}
      </div>

      <div className="flex-1 text-left">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">
          {currentTheme.title}
        </h4>
        <p className="text-[11px] leading-relaxed">
          {message}
        </p>
      </div>

      <button 
        onClick={onClose}
        className="shrink-0 text-slate-400 hover:text-white p-0.5 rounded-lg transition-colors duration-150 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
