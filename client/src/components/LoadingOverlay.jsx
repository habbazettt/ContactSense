import React, { useState, useEffect } from 'react';
import { BrainCircuit, Sparkles, Shield, Lock, CheckCircle2 } from 'lucide-react';

export default function LoadingOverlay({ isOpen, isComplete, onComplete }) {
  if (!isOpen) return null;

  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);

  const steps = [
    "Establishing secure, stateless Docker connection...",
    "Scanning document structure & metadata...",
    "Running Neural OCR & extracting textual layers...",
    "Locating Indonesian Personally Identifiable Information (PII)...",
    "Applying client-side sanitization algorithms...",
    "Auditing contract against 8 Risk Pillars & UU Cipta Kerja...",
    "Calculating TER 2026 tax categories & BPJS liabilities...",
    "Stateless handshake complete! Redirecting to dashboard..."
  ];

  // Smart non-linear progress simulation
  useEffect(() => {
    if (!isOpen) return;

    setProgress(0);
    setStepIndex(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 30) {
          // Fast start
          return prev + 3;
        } else if (prev < 65) {
          // Medium progress during OCR
          return prev + 1.5;
        } else if (prev < 90) {
          // Slow down during Vertex/Gemini AI API Call
          return prev + 0.8;
        } else if (prev < 96) {
          // Crawl and hold at 96% while waiting for API promise resolution
          return prev + 0.1;
        }
        return prev;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Sync stepIndex with progress
  useEffect(() => {
    if (progress >= 100) {
      setStepIndex(steps.length - 1);
      return;
    }
    const idx = Math.min(Math.floor((progress / 100) * (steps.length - 1)), steps.length - 2);
    setStepIndex(idx);
  }, [progress]);

  // Snap to 100% immediately when API call is complete
  useEffect(() => {
    if (isComplete && isOpen) {
      setProgress(100);
      setStepIndex(steps.length - 1);

      // Delay briefly for visual satisfaction before triggering redirect callback
      const redirectTimer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 900);

      return () => clearTimeout(redirectTimer);
    }
  }, [isComplete, isOpen, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl">
      
      {/* Background radial glowing effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full blur-3xl bg-indigo-600/10 pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[200px] h-[200px] rounded-full blur-3xl bg-cyan-600/5 pointer-events-none" />

      {/* Main Loading Visual Box */}
      <div className="text-center max-w-md w-full relative z-10 space-y-8 animate-fadeIn">
        
        {/* Glowing brain orb */}
        <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
          <div className={`absolute inset-0 rounded-3xl blur-xl opacity-30 animate-pulse transition-all duration-300 ${
            progress === 100 ? 'bg-emerald-500' : 'bg-gradient-to-tr from-indigo-600 to-cyan-500'
          }`} />
          <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-2xl relative group">
            {progress === 100 ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-400 animate-scaleIn" />
            ) : (
              <BrainCircuit className="w-10 h-10 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
            )}
            {progress !== 100 && (
              <Sparkles className="w-4 h-4 text-cyan-400 absolute top-4 right-4 animate-bounce" />
            )}
          </div>
        </div>

        {/* Text descriptions */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-white flex items-center justify-center gap-2">
            {progress === 100 ? 'Analysis Complete' : 'Secure Auditing Active'}
          </h3>
          
          <div className="h-6 flex items-center justify-center">
            <p className={`text-xs font-medium tracking-wide transition-colors duration-300 ${
              progress === 100 ? 'text-emerald-400' : 'text-indigo-300 animate-pulse'
            }`}>
              {steps[stepIndex]}
            </p>
          </div>
        </div>

        {/* Custom Progress Gauge with Percentage */}
        <div className="space-y-3">
          <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-900 overflow-hidden shadow-inner relative flex items-center">
            <div 
              className={`h-2 rounded-full transition-all duration-300 animate-progress-glow ${
                progress === 100 
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                  : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400'
              }`} 
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold uppercase tracking-widest px-1">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-500" /> AES-256 SANDBOX
            </span>
            <span className={`text-xs font-extrabold font-mono transition-colors duration-300 ${
              progress === 100 ? 'text-emerald-400' : 'text-indigo-400'
            }`}>{Math.round(progress)}%</span>
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-500" /> STATELESS
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
