import React from 'react';
import { ShieldAlert, Check, X, ShieldCheck, Lock } from 'lucide-react';

export default function PIIMaskModal({ isOpen, fileName, onConfirm, onCancel }) {
  if (!isOpen) return null;

  const protectedFields = [
    { name: 'Nomor Induk Kependudukan (NIK)', desc: '16-digit Indonesian national identity number', active: true },
    { name: 'Phone Numbers', desc: 'Indonesian mobile numbers (+62 / 08...)', active: true },
    { name: 'Email Addresses', desc: 'Personal and professional emails', active: true },
    { name: 'Bank Accounts', desc: 'Financial transaction details & bank account numbers', active: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop blur overlay */}
      <div 
        onClick={onCancel} 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity duration-300"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-2xl glass-modal border border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-10 animate-scaleIn">
        
        {/* Header section with brand banner */}
        <div className="bg-gradient-to-r from-indigo-950/40 via-slate-950/60 to-cyan-950/40 p-6 border-b border-slate-800/80 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">PII Masking Consent</h2>
            <p className="text-xs text-slate-400 mt-1 truncate max-w-[280px] sm:max-w-xs">
              File: <span className="text-slate-300 font-semibold">{fileName}</span>
            </p>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs mb-5">
            <Lock className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold">Stateless Protection Active:</span> Before sending your document to our AI Core Engine, all Personally Identifiable Information (PII) listed below will be replaced with <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-300 font-mono">[DATA_MASKED]</code>. 
            </p>
          </div>

          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Fields Scheduled for Masking:
          </h3>

          <div className="space-y-3.5 mb-6">
            {protectedFields.map((field, idx) => (
              <div 
                key={idx} 
                className="flex items-start justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-900 hover:border-slate-800 transition-colors duration-200"
              >
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-200">{field.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{field.desc}</div>
                </div>
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-slate-500 text-center leading-relaxed mb-6">
            By proceeding, you authorize ContractSense to sanitize these fields locally. Your original data never touches external LLM databases and is immediately flushed at session close.
          </p>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onCancel}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800/80 text-slate-300 text-xs font-bold transition-all duration-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold transition-all duration-300 shadow-lg shadow-indigo-500/15 cursor-pointer hover:scale-[1.02]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Mask & Audit</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
