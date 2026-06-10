import React, { useState } from 'react';
import { Shield, Download, Lock, Menu, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ onExport, isExportReady = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => { navigate('/'); setIsMobileOpen(false); }} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-all duration-300">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
              ContractSense
            </span>
            <span className="ml-1 text-xs font-semibold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              AI
            </span>
          </div>
        </div>

        {/* Middle Section: Security Badge */}
        <div className="hidden lg:flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/60 border border-slate-800/80 shadow-inner">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-medium text-slate-400 tracking-wide flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            ITGC COMPLIANT • SECURE STATELESS SESSION
          </span>
        </div>

        {/* Desktop Right Section (Desktop and Tablet) */}
        <div className="hidden md:flex items-center gap-4">
          {location.pathname !== '/docs' && (
            <button
              onClick={() => navigate('/docs')}
              className="text-xs font-semibold text-slate-400 hover:text-white transition-colors duration-200 px-3 py-1.5 rounded-lg hover:bg-slate-800/50 cursor-pointer"
            >
              Deliverables Docs
            </button>
          )}

          {isDashboard && (
            <button
              onClick={() => navigate('/')}
              className="text-xs font-semibold text-slate-400 hover:text-white transition-colors duration-200 px-3 py-1.5 rounded-lg hover:bg-slate-800/50 cursor-pointer"
            >
              Analyze Another
            </button>
          )}
          
          <div className="relative group">
            <button
              disabled={!isExportReady}
              onClick={onExport}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 shadow-md ${
                isExportReady
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white cursor-pointer hover:shadow-indigo-500/20 hover:scale-[1.02]'
                  : 'bg-slate-900/60 text-slate-500 border border-slate-800/80 cursor-not-allowed'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Export Audit PDF</span>
            </button>
            
            {!isExportReady && (
              <div className="absolute right-0 top-12 scale-0 group-hover:scale-100 transition-all duration-250 origin-top-right z-50 w-64 p-3 rounded-xl glass-modal text-left shadow-2xl pointer-events-none">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Export is locked. Upload a contract on the homepage and complete the legal & financial audit to download your report.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Hamburger Menu Toggle Button */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="p-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-900/50 transition-all duration-200 cursor-pointer"
            aria-label="Toggle menu"
          >
            {isMobileOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-slate-400" />}
          </button>
        </div>

      </div>

      {/* Mobile Dropdown Panel Menu */}
      {isMobileOpen && (
        <div className="md:hidden border-t border-slate-900 bg-slate-950/95 backdrop-blur-lg px-4 py-4 space-y-3 animate-slideDown text-left shadow-2xl">
          {location.pathname !== '/docs' && (
            <button
              onClick={() => { navigate('/docs'); setIsMobileOpen(false); }}
              className="w-full text-left text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-200 py-2 border-b border-slate-900/60 block cursor-pointer"
            >
              Deliverables Docs
            </button>
          )}

          {isDashboard && (
            <button
              onClick={() => { navigate('/'); setIsMobileOpen(false); }}
              className="w-full text-left text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-200 py-2 border-b border-slate-900/60 block cursor-pointer"
            >
              Analyze Another
            </button>
          )}

          <div className="py-2">
            <button
              disabled={!isExportReady}
              onClick={() => { onExport(); setIsMobileOpen(false); }}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-300 shadow-md ${
                isExportReady
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white cursor-pointer shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-900/60 text-slate-500 border border-slate-800/80 cursor-not-allowed'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Export Audit PDF</span>
            </button>
            {!isExportReady && (
              <p className="text-[10px] text-slate-500 text-center mt-2 leading-tight">
                Export is locked until contract audit is fully simulated.
              </p>
            )}
          </div>
        </div>
      )}

    </header>
  );
}
