import React from 'react';
import { ShieldCheck, Scale, Award, MessageSquarePlus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer({ onOpenFeedback }) {
  return (
    <footer className="w-full bg-slate-950/60 border-t border-slate-900 py-6 mt-auto relative z-10 backdrop-blur-md select-none text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Side: Copyright & Brand */}
        <div className="space-y-1">
          <p className="text-xs text-slate-400 font-semibold font-display">
            © 2026 <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">ContractSense AI</span>. All Rights Reserved.
          </p>
          <p className="text-[10px] text-slate-500 font-medium">
            Stateless Client-RAM Encryption. UU PDP No. 27/2022 & ITGC Cyber-Audit Compliant.
          </p>
        </div>

        {/* Center: Compliance Badges */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2.5 py-1 rounded bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 uppercase tracking-widest">
            <ShieldCheck className="w-3 h-3 text-indigo-400" /> AES-256 RAM Masking
          </span>
          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2.5 py-1 rounded bg-cyan-500/5 text-cyan-400 border border-cyan-500/10 uppercase tracking-widest">
            <Scale className="w-3 h-3 text-cyan-400" /> PP No. 35/2021 Audited
          </span>
          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2.5 py-1 rounded bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 uppercase tracking-widest">
            <Award className="w-3 h-3 text-emerald-400" /> TER 2026 Synced
          </span>
        </div>

        {/* Right Side: Quick Links + Feedback */}
        <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-500">
          <Link to="/" className="hover:text-indigo-400 transition-colors duration-150">Beranda</Link>
          <span>•</span>
          <Link to="/docs" className="hover:text-indigo-400 transition-colors duration-150">Deliverables</Link>
          <span>•</span>
          <Link to="/docs?tab=legal-sources" className="hover:text-indigo-400 transition-colors duration-150">Sumber Hukum</Link>
          <span>•</span>
          <button
            onClick={onOpenFeedback}
            className="inline-flex items-center gap-1 hover:text-indigo-400 transition-colors duration-150 cursor-pointer"
          >
            <MessageSquarePlus className="w-3 h-3" />
            Feedback
          </button>
        </div>

      </div>
    </footer>
  );
}
