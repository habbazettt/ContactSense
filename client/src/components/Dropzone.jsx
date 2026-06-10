import React, { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function Dropzone({ onFileAccepted, isProcessing = false, processingStep = 0 }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  const maxSize = 5 * 1024 * 1024; // 5 MB

  const validateAndProcessFile = (file) => {
    setErrorMessage('');
    if (!file) return;

    // Validate type
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Unsupported file format. Please upload a PDF, JPG, or PNG.');
      return;
    }

    // Validate size
    if (file.size > maxSize) {
      setErrorMessage('File too large. Maximum size is 5MB for secure, stateless analysis.');
      return;
    }

    // Success
    onFileAccepted(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isProcessing) return;

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (isProcessing) return;

    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    if (isProcessing) return;
    fileInputRef.current.click();
  };

  // Dynamic processing text
  const processingSteps = [
    { text: 'Scanning document metadata...', percentage: 20 },
    { text: 'Running Neural OCR & extracting text layers...', percentage: 45 },
    { text: 'Detecting Personally Identifiable Information (PII)...', percentage: 70 },
    { text: 'Formulating legal auditing matrices...', percentage: 90 }
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative w-full h-80 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer overflow-hidden transition-all duration-500 ${
          isProcessing
            ? 'border-indigo-600/40 bg-slate-950/40 cursor-not-allowed'
            : isDragActive
            ? 'border-cyan-500 bg-slate-900/40 shadow-[0_0_30px_rgba(6,182,212,0.15)] scale-[1.01]'
            : 'border-slate-800 bg-slate-900/20 hover:border-slate-700/80 hover:bg-slate-900/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleChange}
          disabled={isProcessing}
        />

        {/* Ambient neon backlights inside dropzone */}
        <div className={`absolute -right-20 -bottom-20 w-60 h-60 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500 ${
          isDragActive ? 'bg-cyan-500 opacity-30' : 'bg-indigo-500'
        }`} />
        <div className="absolute -left-20 -top-20 w-60 h-60 rounded-full blur-3xl bg-emerald-500 opacity-10 pointer-events-none" />

        {isProcessing ? (
          // Processing/Scanning state with laser line shader
          <div className="w-full h-full flex flex-col items-center justify-center z-10 px-4">
            
            {/* Laser scanning line */}
            <div className="absolute left-0 w-full h-0.5 bg-laser-gradient animate-laser-scan z-20 pointer-events-none" />

            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-6 animate-pulse">
              <FileText className="w-8 h-8 text-indigo-400" />
            </div>

            <h3 className="text-lg font-bold text-white mb-2">Processing Your Contract</h3>
            
            {/* Progress status indicators */}
            <p className="text-sm text-indigo-300 font-medium h-5 transition-all duration-300">
              {processingSteps[processingStep]?.text || 'Finalizing audit model...'}
            </p>

            {/* Premium Animated Progress Bar */}
            <div className="w-full max-w-md bg-slate-950/80 rounded-full h-2.5 p-0.5 border border-slate-800/80 mt-6 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 h-1.5 rounded-full animate-progress-glow transition-all duration-500" 
                style={{ width: `${processingSteps[processingStep]?.percentage || 95}%` }}
              />
            </div>
            
            <span className="text-[10px] text-slate-500 tracking-wider font-semibold mt-4">
              SECURE DOCKER ENVIRONMENT • DATA HELD IN CLIENT-RAM ONLY
            </span>
          </div>
        ) : (
          // Default State
          <div className="flex flex-col items-center justify-center z-10">
            
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border transition-all duration-300 ${
              isDragActive
                ? 'bg-cyan-500/10 border-cyan-500/30 scale-110 shadow-lg shadow-cyan-500/10'
                : 'bg-slate-800/40 border-slate-700/60'
            }`}>
              <UploadCloud className={`w-8 h-8 transition-colors duration-300 ${
                isDragActive ? 'text-cyan-400' : 'text-slate-400'
              }`} />
            </div>

            <h3 className="text-xl font-semibold text-white mb-2 font-display">
              {isDragActive ? 'Drop your contract here!' : 'Upload employment contract'}
            </h3>
            
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-6">
              Drag & drop your PDF or image here, or <span className="text-indigo-400 hover:text-indigo-300 underline font-medium">browse local files</span>.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] text-slate-500 font-medium">
              <span className="flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-full border border-slate-800/60">
                <FileText className="w-3.5 h-3.5" /> PDF, PNG, or JPG
              </span>
              <span className="flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-full border border-slate-800/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Max size 5 MB
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {errorMessage && (
        <div className="mt-4 flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-left animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">File Rejected:</span> {errorMessage}
          </div>
        </div>
      )}
    </div>
  );
}
