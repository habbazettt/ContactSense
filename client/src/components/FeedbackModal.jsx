import React, { useState } from 'react';
import { X, Send, MessageSquarePlus, Star, Sparkles, Bug, Lightbulb, Palette, HelpCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { submitFeedback } from '../services/api';

const CATEGORIES = [
  { id: 'ui_ux', label: 'UI/UX Design', icon: Palette, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  { id: 'accuracy', label: 'Akurasi Analisis', icon: Sparkles, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  { id: 'feature_request', label: 'Permintaan Fitur', icon: Lightbulb, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { id: 'bug_report', label: 'Laporan Bug', icon: Bug, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { id: 'other', label: 'Lainnya', icon: HelpCircle, color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
];

const EMOJI_RATINGS = [
  { value: 1, emoji: '😞', label: 'Sangat Buruk' },
  { value: 2, emoji: '😕', label: 'Kurang' },
  { value: 3, emoji: '😐', label: 'Biasa' },
  { value: 4, emoji: '😊', label: 'Bagus' },
  { value: 5, emoji: '🤩', label: 'Luar Biasa!' },
];

export default function FeedbackModal({ isOpen, onClose, triggerToast }) {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const resetForm = () => {
    setRating(0);
    setCategory('');
    setMessage('');
    setContactEmail('');
    setIsSuccess(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      triggerToast?.('Mohon pilih rating terlebih dahulu.', 'warning');
      return;
    }
    if (!category) {
      triggerToast?.('Mohon pilih kategori feedback.', 'warning');
      return;
    }
    if (message.trim().length < 5) {
      triggerToast?.('Pesan feedback minimal 5 karakter.', 'warning');
      return;
    }

    setIsSubmitting(true);

    try {
      await submitFeedback({
        rating,
        category,
        message: message.trim(),
        contact_email: contactEmail.trim() || null,
      });
      setIsSuccess(true);
      triggerToast?.('Feedback berhasil dikirim! Terima kasih.', 'success');
    } catch (err) {
      triggerToast?.(err.message || 'Gagal mengirim feedback.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative animate-scaleUp max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-900 bg-slate-950/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-cyan-500/10 border border-indigo-500/30 flex items-center justify-center">
              <MessageSquarePlus className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Kirim Feedback</h3>
              <p className="text-[9px] text-slate-500 font-medium">Bantu kami meningkatkan ContractSense AI</p>
            </div>
          </div>
          <button 
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {isSuccess ? (
            /* ========== SUCCESS STATE ========== */
            <div className="p-10 flex flex-col items-center text-center space-y-5 animate-fadeIn">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Terima Kasih! 🎉</h3>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                  Feedback Anda telah berhasil diterima dan dicatat oleh tim pengembang kami. Masukan Anda sangat berharga untuk pengembangan ContractSense AI kedepannya.
                </p>
              </div>
              <button
                onClick={handleClose}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all duration-150 cursor-pointer shadow-lg shadow-indigo-600/15"
              >
                Tutup
              </button>
            </div>
          ) : (
            /* ========== FORM STATE ========== */
            <div className="p-6 space-y-6">
              
              {/* 1. Emoji Rating */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Bagaimana pengalaman Anda? <span className="text-rose-400">*</span>
                </label>
                <div className="flex items-center justify-center gap-3">
                  {EMOJI_RATINGS.map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setRating(item.value)}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border transition-all duration-200 cursor-pointer select-none ${
                        rating === item.value
                          ? 'bg-indigo-500/10 border-indigo-500/30 scale-110 shadow-lg shadow-indigo-500/10'
                          : 'bg-slate-950/60 border-slate-900 hover:border-slate-800 hover:bg-slate-900/30'
                      }`}
                    >
                      <span className={`text-2xl transition-transform duration-200 ${
                        rating === item.value ? 'scale-110' : 'grayscale opacity-50 hover:grayscale-0 hover:opacity-100'
                      }`}>
                        {item.emoji}
                      </span>
                      <span className={`text-[8px] font-bold tracking-wider ${
                        rating === item.value ? 'text-indigo-400' : 'text-slate-600'
                      }`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Category Selector */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Kategori Feedback <span className="text-rose-400">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all duration-200 cursor-pointer select-none ${
                          isActive 
                            ? cat.color + ' ring-1 ring-current/20 shadow-sm'
                            : 'bg-slate-950/60 border-slate-900 text-slate-500 hover:border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Message Textarea */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Pesan Anda <span className="text-rose-400">*</span>
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan pengalaman Anda menggunakan ContractSense AI, hal yang bisa diperbaiki, atau fitur yang Anda harapkan..."
                  maxLength={2000}
                  rows={4}
                  className="w-full bg-slate-950/80 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-200 resize-none font-sans leading-relaxed"
                />
                <div className="flex justify-end">
                  <span className={`text-[9px] font-medium ${message.length > 1800 ? 'text-amber-400' : 'text-slate-600'}`}>
                    {message.length}/2000
                  </span>
                </div>
              </div>

              {/* 4. Optional Contact Email */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Email Kontak <span className="text-slate-600 font-normal">(Opsional)</span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  className="w-full bg-slate-950/80 border border-slate-900 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-200 font-sans"
                />
                <p className="text-[9px] text-slate-600 font-sans">
                  Email hanya digunakan jika tim kami perlu menghubungi Anda terkait feedback ini.
                </p>
              </div>

            </div>
          )}
        </div>

        {/* Footer Submit Bar */}
        {!isSuccess && (
          <div className="px-6 py-4 border-t border-slate-900 bg-slate-950/40 flex items-center justify-between shrink-0">
            <p className="text-[9px] text-slate-600 font-sans max-w-[200px]">
              Feedback dicatat secara stateless. Tidak ada data yang disimpan permanen.
            </p>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white transition-all duration-200 cursor-pointer shadow-lg select-none ${
                isSubmitting
                  ? 'bg-slate-700 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/15 hover:shadow-indigo-500/20'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Mengirim...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Kirim Feedback
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
