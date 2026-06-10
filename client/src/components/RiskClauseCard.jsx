import React, { useState } from 'react';
import { ChevronDown, AlertTriangle, Scale, BrainCircuit, FileText, CheckCircle2 } from 'lucide-react';

export default function RiskClauseCard({ clause, isExpanded, onToggle }) {
  const [activeSubTab, setActiveSubTab] = useState('explainer'); // 'explainer' | 'legalese'

  const severityColors = {
    CRITICAL: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
    HIGH: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    MEDIUM: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
  };

  const severityShadows = {
    CRITICAL: 'shadow-[0_0_15px_rgba(244,63,94,0.06)] border-rose-950/60',
    HIGH: 'shadow-[0_0_12px_rgba(245,158,11,0.04)] border-amber-950/40',
    MEDIUM: 'shadow-[0_0_8px_rgba(234,179,8,0.02)] border-yellow-950/20',
  };

  return (
    <div 
      className={`rounded-xl border transition-all duration-300 overflow-hidden ${
        clause.voidByLaw 
          ? 'border-rose-500/50 bg-rose-950/5 shadow-[0_0_20px_rgba(244,63,94,0.1)]' 
          : isExpanded
          ? severityShadows[clause.severity] + ' bg-slate-900/40'
          : 'border-slate-900 bg-slate-900/20 hover:border-slate-800/80'
      }`}
    >
      
      {/* Accordion Collapsed Trigger Header */}
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-start justify-between gap-4 text-left cursor-pointer focus:outline-none select-none"
      >
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[8px] font-bold px-2 py-0.5 rounded-md border tracking-wider uppercase font-sans ${severityColors[clause.severity]}`}>
              {clause.severity}
            </span>
            <span className="text-[8px] font-bold text-slate-500 font-mono tracking-wider">
              {clause.pillar}
            </span>
            {clause.voidByLaw && (
              <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-md bg-rose-600 text-white flex items-center gap-1 animate-pulse shadow-md shadow-rose-950/30">
                <AlertTriangle className="w-2.5 h-2.5" /> VOID BY LAW
              </span>
            )}
          </div>
          
          <h4 className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-white transition-colors duration-200">
            {clause.title}
          </h4>
        </div>

        <ChevronDown 
          className={`w-4 h-4 text-slate-500 mt-1 shrink-0 transition-transform duration-300 ${
            isExpanded ? 'rotate-180 text-indigo-400' : ''
          }`} 
        />
      </button>

      {/* Expanded Accordion Area with smooth CSS transition height */}
      <div 
        className={`transition-all duration-300 overflow-hidden ${
          isExpanded ? 'max-h-[800px] border-t border-slate-950/60 bg-slate-950/20' : 'max-h-0'
        }`}
      >
        <div className="p-5 space-y-5 text-left">
          
          {/* Comparative Table Layout - Side by Side on Desktop, Stacked on Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column: Original Legalese */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-900 flex flex-col gap-2.5">
              <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase font-mono flex items-center gap-1.5 select-none">
                <FileText className="w-3.5 h-3.5" /> Bahasa Hukum Asli (Legalese)
              </span>
              <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed italic font-mono select-text">
                "{clause.legalese}"
              </p>
            </div>

            {/* Right Column: Layman Explainer */}
            <div className={`p-4 rounded-xl border flex flex-col gap-2.5 ${
              clause.voidByLaw 
                ? 'bg-rose-500/5 border-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.02)]' 
                : 'bg-indigo-500/5 border-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.02)]'
            }`}>
              <span className={`text-[9px] font-bold tracking-wider uppercase flex items-center gap-1.5 select-none ${
                clause.voidByLaw ? 'text-rose-400' : 'text-indigo-400'
              }`}>
                <BrainCircuit className="w-3.5 h-3.5" /> Arti & Dampak Karyawan (Plain Language)
              </span>
              <p className="text-[10px] sm:text-xs text-slate-300 leading-relaxed font-sans select-text">
                {clause.plainLanguage}
              </p>
            </div>
          </div>

          {/* Compliance & Regulatory Reference Footnote */}
          <div className="flex items-center justify-between gap-4 px-1 pt-3.5 text-[10px] text-slate-500 font-medium border-t border-slate-900/60 select-none">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="leading-tight">
                Rujukan Regulasi Resmi:{' '}
                <strong className="text-slate-300 font-semibold">{clause.reference}</strong>
              </span>
            </div>
            
            {clause.voidByLaw && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3 text-rose-400" /> Batal Demi Hukum
              </span>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
