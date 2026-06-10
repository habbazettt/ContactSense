import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FileText, ArrowLeft, Download, ShieldCheck, Layers, Cpu, 
  Scale, ExternalLink, Bookmark, ShieldAlert, Coins, Lock, HelpCircle 
} from 'lucide-react';

export default function DocsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Parse active tab segment from URL query params
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') === 'legal-sources' ? 'legal-sources' : 'deliverables';

  const [activeSegment, setActiveSegment] = useState(initialTab);
  const [selectedDoc, setSelectedDoc] = useState('brd');

  // Synchronize component state if the URL query parameter changes (e.g., from footer links)
  useEffect(() => {
    const tab = new URLSearchParams(location.search).get('tab');
    if (tab === 'legal-sources') {
      setActiveSegment('legal-sources');
    } else {
      setActiveSegment('deliverables');
    }
  }, [location.search]);

  const docs = {
    brd: {
      title: 'Business Requirement Document (BRD)',
      path: '/docs/brd.pdf',
      icon: <ShieldCheck className="w-5 h-5 text-indigo-400" />,
      desc: 'Menjabarkan kebutuhan bisnis, visi produk, kepatuhan ITGC, arsitektur data stateless, serta model monetisasi pay-per-audit untuk ContractSense AI.',
      stats: '662.9 KB • PDF Format'
    },
    fsd: {
      title: 'Functional Specification Document (FSD)',
      path: '/docs/fsd.pdf',
      icon: <Layers className="w-5 h-5 text-cyan-400" />,
      desc: 'Spesifikasi fungsionalitas detail: modular Dropzone, penyamar PII (NIK/No. HP/Email), kalkulator pajak TER 2026 BPJS, compiler ReportLab, dan visualisasi interaktif.',
      stats: '827.4 KB • PDF Format'
    },
    srs: {
      title: 'System Requirement Specification (SRS)',
      path: '/docs/srs.pdf',
      icon: <Cpu className="w-5 h-5 text-emerald-400" />,
      desc: 'Spesifikasi kebutuhan sistem: diagram infrastruktur monorepo, SDK Google AI Studio Gemini API, skema validasi Pydantic JSON, rate limiting Slowapi, dan Docker containerization.',
      stats: '675.5 KB • PDF Format'
    }
  };

  const legalSources = [
    {
      id: 'pp-35-2021',
      title: 'PP Nomor 35 Tahun 2021',
      category: 'Hukum Ketenagakerjaan (PKWT & PHK)',
      subtitle: 'Ketentuan PKWT sepihak, larangan jaminan ijazah asli, dan ganti rugi sisa kontrak.',
      application: 'Diimplementasikan pada Neural AI Auditor. Mesin membandingkan klausul penalti pemutusan hubungan kerja sepihak dengan formula Pasal 17 (ganti rugi sisa masa kerja). Platform juga mendeteksi praktik ilegal penahanan ijazah asli pekerja berdasarkan asas kebebasan hak asasi bekerja.',
      reference: 'PP No. 35/2021 Pasal 17, Pasal 28',
      icon: <Scale className="w-6 h-6 text-indigo-400" />,
      badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      link: 'https://peraturan.bpk.go.id/Details/161848/PP-No-35-Tahun-2021'
    },
    {
      id: 'pmk-168-2023',
      title: 'PMK Nomor 168 Tahun 2023',
      category: 'Perpajakan Indonesia (TER 2026)',
      subtitle: 'Tabel Tarif Efektif Rata-Rata (TER) PPh Pasal 21 untuk Kategori A, B, dan C.',
      application: 'Diintegrasikan secara penuh ke dalam FastAPI calculation engine dan client-side fallback engine untuk menghitung pemotongan PPh 21 bulanan secara real-time berdasarkan besaran penghasilan bruto dan kategori PTKP pekerja.',
      reference: 'PMK No. 168/2023 Lampiran Kategori A/B/C',
      icon: <Coins className="w-6 h-6 text-emerald-400" />,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      link: 'https://peraturan.bpk.go.id/Details/277028/PMK-No-168-Tahun-2023'
    },
    {
      id: 'uu-27-2022',
      title: 'UU Nomor 27 Tahun 2022 (UU PDP)',
      category: 'Keamanan Data & Privasi Siber',
      subtitle: 'Perlindungan Data Pribadi (Personally Identifiable Information/PII).',
      application: 'Mendasari arsitektur "Stateless Client-RAM" kami. Sebelum dokumen atau teks kontrak dikirimkan ke server LLM, regex parser kami menyamarkan data NIK, Nomer HP, Email, dan Rekening Bank pekerja secara lokal di dalam memori peramban.',
      reference: 'UU No. 27/2022 Pasal 4, Pasal 20',
      icon: <Lock className="w-6 h-6 text-rose-400" />,
      badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      link: 'https://peraturan.bpk.go.id/Details/229600/UU-No-27-Tahun-2022'
    },
    {
      id: 'pp-36-2021',
      title: 'PP Nomor 36 Tahun 2021',
      category: 'Kebijakan Pengupahan',
      subtitle: 'Ketentuan batas Upah Minimum Regional/Kabupaten (UMK/UMR).',
      application: 'Kalkulator audit normative ketenagakerjaan menyinkronkan batas minimum upah bulanan pekerja untuk mendeteksi apabila nilai gaji pokok PKWT berada di bawah batas minimum UMK daerah yang sah secara regulasi.',
      reference: 'PP No. 36/2021 Pasal 4',
      icon: <Scale className="w-6 h-6 text-cyan-400" />,
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      link: 'https://peraturan.bpk.go.id/Details/161849/PP-No-36-Tahun-2021'
    },
    {
      id: 'uu-6-2023',
      title: 'UU Nomor 6 Tahun 2023',
      category: 'Hukum Ketenagakerjaan (Cipta Kerja)',
      subtitle: 'Penetapan Perpu Cipta Kerja Menjadi Undang-Undang Resmi.',
      application: 'Menyediakan kerangka hukum normative untuk audit perlindungan durasi kontrak PKWT, ketentuan alih daya (outsourcing), jaminan perlindungan hak pekerja, dan batas maksimum jam kerja lembur.',
      reference: 'UU No. 6/2023 Bab IV Ketenagakerjaan',
      icon: <Layers className="w-6 h-6 text-amber-400" />,
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      link: 'https://peraturan.bpk.go.id/Details/246473/UU-No-6-Tahun-2023'
    }
  ];

  const activeDoc = docs[selectedDoc];

  return (
    <div className="flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full gap-6 h-auto md:h-[calc(100vh-80px)] md:overflow-hidden select-none">
      
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-4 shrink-0 text-left">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/')}
            className="p-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-900/50 transition-all duration-200 cursor-pointer"
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-left">
            <h1 className="text-lg font-bold text-white tracking-wide">Documentation & Compliance</h1>
            <p className="text-[10px] text-slate-500 font-medium">
              Review deliverables ContractSense dan sumber regulasi ketenagakerjaan yang kami implementasikan.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          CS-COMPLIANCE-BOARD
        </span>
      </div>

      {/* Segment Switcher */}
      <div className="flex bg-slate-950/40 border border-slate-900/80 p-1 rounded-2xl shrink-0 select-none">
        <button
          onClick={() => {
            setActiveSegment('deliverables');
            navigate('/docs');
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer text-center ${
            activeSegment === 'deliverables'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          ContractSense Deliverables (BRD, FSD, SRS)
        </button>
        <button
          onClick={() => {
            setActiveSegment('legal-sources');
            navigate('/docs?tab=legal-sources');
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer text-center ${
            activeSegment === 'legal-sources'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Sumber Hukum & Referensi Regulasi
        </button>
      </div>

      {/* Conditional Segment Rendering */}
      {activeSegment === 'deliverables' ? (
        // ==================== SEGMENT 1: DELIVERABLES PENAMPIL PDF ====================
        <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-y-auto md:overflow-hidden h-auto md:h-full pb-10 md:pb-0 animate-fadeIn">
          
          {/* Sidebar: Doc Selectors */}
          <div className="w-full md:w-[30%] flex flex-col gap-4 shrink-0 h-auto">
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5 space-y-4 backdrop-blur-md shadow-xl text-left">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Pilih Dokumen
              </h3>
              
              <div className="space-y-2">
                {Object.keys(docs).map((key) => {
                  const doc = docs[key];
                  const isActive = selectedDoc === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedDoc(key)}
                      className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                        isActive 
                          ? 'bg-slate-900/60 border-indigo-500/40 shadow-inner' 
                          : 'bg-slate-950/20 border-slate-900 hover:border-slate-800 hover:bg-slate-900/20'
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">{doc.icon}</div>
                      <div className="leading-tight">
                        <div className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-400'}`}>
                          {key.toUpperCase()}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          {doc.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metadata Card */}
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5 space-y-3 backdrop-blur-md shadow-xl text-left hidden md:block">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Detail Dokumen
              </h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-sans min-h-[60px]">
                {activeDoc.desc}
              </p>
              <div className="border-t border-slate-900 my-2 pt-2 flex justify-between items-center text-[9px] text-slate-500 font-mono">
                <span>{activeDoc.stats}</span>
                <a 
                  href={activeDoc.path} 
                  download
                  className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-bold transition-all duration-150 cursor-pointer"
                >
                  <Download className="w-3 h-3" /> Unduh PDF
                </a>
              </div>
            </div>
          </div>

          {/* PDF Canvas: Embed / iframe Viewer */}
          <div className="flex-1 bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md flex flex-col h-[550px] md:h-[calc(100vh-250px)] min-h-[450px]">
            {/* Action Bar */}
            <div className="px-5 py-3 border-b border-slate-900 bg-slate-950/80 flex items-center justify-between shrink-0 text-left">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  {activeDoc.title}
                </span>
              </div>
              
              <a 
                href={activeDoc.path} 
                download
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold transition-all duration-150 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Unduh
              </a>
            </div>

            {/* IFrame Viewer */}
            <div className="flex-1 bg-slate-950/80 p-1 relative min-h-[500px] md:h-full">
              <iframe 
                src={`${activeDoc.path}#toolbar=1&navpanes=0`} 
                className="w-full h-full min-h-[500px] md:min-h-0 border-0 rounded-xl"
                title={activeDoc.title}
              />
            </div>
          </div>

        </div>
      ) : (
        // ==================== SEGMENT 2: SUMBER HUKUM & REGULASI GRID ====================
        <div className="flex-1 overflow-y-auto pb-10 space-y-6 text-left animate-fadeIn">
          
          <div className="p-5 rounded-2xl bg-gradient-to-tr from-indigo-950/20 via-slate-900/50 to-cyan-950/15 border border-slate-800 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Peta Regulasi & Sumber Kepatuhan Hukum</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Bagaimana ContractSense AI mengadaptasi peraturan perundang-undangan Indonesia demi melindungi hak-hak pekerja.
              </p>
            </div>
          </div>

          {/* Legal Sources Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {legalSources.map((source) => (
              <div 
                key={source.id}
                className="bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/5"
              >
                <div className="space-y-4">
                  {/* Category Badge & Real Link */}
                  <div className="flex justify-between items-center">
                    <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded border uppercase tracking-widest ${source.badgeColor}`}>
                      {source.category}
                    </span>
                    <a 
                      href={source.link} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-500 hover:text-white border border-slate-850 hover:border-slate-800 transition-all duration-200 cursor-pointer"
                      title="Lihat Sumber Hukum Resmi di Database BPK"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Title */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-900/80 border border-slate-850 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-250">
                      {source.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors duration-250">
                        {source.title}
                      </h4>
                      <p className="text-[9px] text-slate-500 leading-none mt-1">
                        Indonesian Regulatory Statute
                      </p>
                    </div>
                  </div>

                  <p className="text-[10px] text-indigo-300 font-medium font-sans leading-relaxed">
                    "{source.subtitle}"
                  </p>

                  <div className="border-t border-slate-900/60 my-2 pt-3 space-y-2">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Penerapan Sistem:</span>
                    <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                      {source.application}
                    </p>
                  </div>
                </div>

                {/* Statutory Reference Badge */}
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-900 text-[9px] text-slate-400 font-mono select-none">
                  <Bookmark className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="font-bold text-slate-500">REFERENSI:</span>
                  <span className="text-slate-300">{source.reference}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Compliance Statement Note */}
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-indigo-300 leading-relaxed font-sans flex items-start gap-3">
            <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block mb-0.5">Pernyataan Kepatuhan Hukum & Privasi Siber</span>
              Seluruh audit otomatis ketenagakerjaan dan perhitungan pajak bayangan di ContractSense AI dikembangkan berdasarkan standar undang-undang ketenagakerjaan Republik Indonesia yang berlaku secara resmi. Sesi pemrosesan bersifat 100% stateless dan terlindungi penyamaran data RAM lokal demi mematuhi mandat privasi UU PDP No. 27 Tahun 2022.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
