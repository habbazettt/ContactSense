import React, { useState, useRef, useEffect } from 'react';
import { MessageSquareCode, X, Send, Sparkles, User, BrainCircuit } from 'lucide-react';

export default function SidebarChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Halo! Saya adalah Asisten Hukum & Karir Anda. Setelah dokumen Anda selesai diaudit oleh AI, Anda bisa berkonsultasi secara mendalam dengan saya untuk menyusun naskah negosiasi gaji, membedah klausul risiko, atau membandingkan kompensasi Anda dengan standar pasar Indonesia 2026. Ada yang ingin Anda tanyakan?",
      time: '13:00'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Add user message
    const newMsg = {
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInputText('');

    // Simulate standard prompt response
    setTimeout(() => {
      const replies = [
        "Sesuai regulasi UU Cipta Kerja, penahanan ijazah tidak diatur secara tertulis namun sering memicu sengketa. Saya merekomendasikan draf penolakan halus berikut untuk diajukan ke HR...",
        "Berdasarkan simulasi finansial Anda, PPh 21 TER Kategori A memotong sekitar Rp 350.000 dari take-home-pay Anda. Anda bisa menegosiasikan tunjangan pajak (tax allowance) agar gaji bersih Anda tetap utuh.",
        "Klausul non-compete selama 2 tahun yang tertulis di kontrak Anda memiliki cakupan yang terlampau luas. Anda berhak mengajukan pembatasan cakupan industri kompetitor agar karir masa depan Anda aman."
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: randomReply,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Chat window overlay panel */}
      {isOpen && (
        <div className="w-[360px] sm:w-[380px] h-[480px] rounded-2xl glass-modal border border-slate-800 shadow-[0_15px_40px_rgba(0,0,0,0.4)] flex flex-col mb-4 overflow-hidden animate-slideUp">
          
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-indigo-950/40 via-slate-950/80 to-purple-950/40 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow shadow-indigo-500/20">
                <BrainCircuit className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-white flex items-center gap-1">
                  Career Counselor
                  <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
                </h4>
                <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                  ONLINE • SECURE SANDBOX
                </span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all duration-150"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conversation messages space */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
            {messages.map((msg, index) => (
              <div 
                key={index}
                className={`flex items-start gap-2.5 max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border text-[9px] font-bold ${
                  msg.sender === 'user'
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-indigo-950 border-indigo-800 text-indigo-300'
                }`}>
                  {msg.sender === 'user' ? <User className="w-3 h-3" /> : <BrainCircuit className="w-3 h-3" />}
                </div>

                {/* Message Balloon */}
                <div className={`p-3 rounded-2xl text-left text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-900/90 text-slate-300 border border-slate-800 rounded-tl-none shadow-sm shadow-black/20'
                }`}>
                  <p>{msg.text}</p>
                  <span className="text-[8px] text-slate-500 block text-right mt-1.5 select-none leading-none">
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input Footer */}
          <form 
            onSubmit={handleSend}
            className="p-3 bg-slate-950/60 border-t border-slate-900 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about risk clauses, salary standard, etc..."
              className="flex-1 bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-600 transition-all duration-200"
            />
            <button
              type="submit"
              className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 hover:from-indigo-500 hover:to-purple-400 flex items-center justify-center shadow shadow-indigo-500/20 text-white cursor-pointer transition-all duration-300 active:scale-95 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

      {/* Floating Action Button (FAB) with Glowing Pulsing Circle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 hover:scale-110 active:scale-95 transition-all duration-300 hover:rotate-6 cursor-pointer relative group"
        title="Open Negotiation Advisory Chat"
      >
        {/* Animated glowing backlight */}
        <span className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 blur opacity-40 group-hover:opacity-75 animate-pulse transition-opacity duration-300" />
        
        {isOpen ? (
          <X className="w-6 h-6 z-10" />
        ) : (
          <MessageSquareCode className="w-6 h-6 z-10" />
        )}
      </button>

    </div>
  );
}
