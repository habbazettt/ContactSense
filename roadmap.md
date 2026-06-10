# 🚀 ContractSense AI - Development Roadmap

**Target Completion:** End of May 2026
**Core Stack:** React JS (Frontend), Python FastAPI (Backend), Google Cloud Platform (Vision API & Vertex AI)
**Architecture Principle:** Stateless Processing & Strict ITGC Compliance

---

## 📌 EPIC 1: Infrastructure & Core Setup (ITGC Alignment)

*Fokus: Membangun pondasi repositori, konfigurasi environment, dan tata kelola direktori sementara yang aman di lokal.*

- [x] Inisiasi repositori Monorepo / Multi-repo untuk Frontend dan Backend.
- [x] Inisiasi *project* FastAPI (Python) dan instalasi *dependencies* dasar (`fastapi`, `uvicorn`, `python-dotenv`, `PyMuPDF`).
- [x] Inisiasi *project* React JS (via Vite) dan instalasi Tailwind CSS.
- [x] Konfigurasi `CORS Middleware` di FastAPI untuk mengizinkan akses hanya dari *domain/port* lokal React.
- [x] Konfigurasi *Rate Limiting Middleware* di FastAPI (Maksimal 5 request/jam per IP).
- [x] Buat modul *utility* di Python untuk *generator* `designated timestamped folders` (direktori sementara).

## 📌 EPIC 2: Backend - Ingestion & Mock OCR Engine

*Fokus: Menerima file dari klien, menyimpannya sementara, dan mengekstrak teks dasar sebelum migrasi Cloud.*

- [x] Buat *endpoint* `POST /api/v1/documents/upload/` untuk menerima file (Multipart form-data) dengan batasan ukuran 5 MB.
- [x] Tulis logika untuk menyimpan file PDF/Gambar ke dalam `designated timestamped folders`.
- [x] Buat *middleware* pembatas file (*reject* jika bukan PDF/JPG/PNG atau file *corrupt*).
- [x] **MOCK CLOUD:** Buat modul ekstraksi teks sementara (*fallback*) menggunakan PyMuPDF (untuk PDF) sebagai pengganti Google Cloud Vision API sementara credit diproses.

## 📌 EPIC 3: Backend - Security & Mock AI Requirements Logic

*Fokus: Sanitasi data pribadi dan pemrosesan hukum secara mock/lokal sebelum dihubungkan ke Gemini.*

- [x] Tulis fungsi `Regex Data Sanitizer` untuk mendeteksi dan mengganti NIK, No. HP, dan Email dengan `[DATA_MASKED]`.
- [x] Rancang *System Prompt* yang presisi untuk Vertex AI, memasukkan parameter UU Cipta Kerja dan 8 pilar risiko hukum.
- [x] **MOCK CLOUD:** Buat respon *mock* (hardcode JSON) yang mensimulasikan hasil dari Vertex AI (berisi `overall_risk_score`, `risk_clauses`, dll) agar frontend dapat mulai *development*.

## 📌 EPIC 4: Backend - Financial Engine & Export

*Fokus: Kalkulasi pajak TER 2026 dan pembuatan laporan PDF (Full Local).*

- [x] Buat fungsi kalkulator BPJS (Kesehatan, JHT, JP) berdasarkan regulasi batas atas (*ceiling price*) tahun berjalan.
- [x] Buat fungsi pemetaan kategori Pajak TER 2026 (A, B, C) berdasarkan status PTKP.
- [x] Tulis logika perhitungan PPh 21 menggunakan persentase TER untuk menemukan *Take Home Pay* (THP).
- [x] Implementasikan library pembuat PDF (seperti `ReportLab` atau `WeasyPrint`) untuk merender *Executive Summary*.
- [x] Buat *endpoint* unduhan presisi: `GET /api/v1/models/:model_id/documents/:document_id/download/`.
- [x] **CRITICAL:** Tulis *script* / blok `finally` untuk melakukan *Stateless Cleanup* (menghapus folder *timestamp* dan isinya secara permanen setelah response dikirim/timeout).

## 📌 EPIC 5: Frontend - UI/UX Foundation

*Fokus: Menerjemahkan wireframe ke dalam komponen React yang fungsional.*

- [x] Setup struktur navigasi dasar (SPA Router) untuk layar utama `/` dan dasbor `/dashboard`.
- [x] Bangun layout utama *Split-Pane* (40% Kiri untuk Viewer, 60% Kanan untuk Control Panel).
- [x] Buat komponen `Dropzone` interaktif dengan animasi *drag-and-drop* dan validasi file lokal (maks 5 MB).
- [x] Buat komponen modal dialog untuk persetujuan *PII Masking*.
- [x] Implementasikan PDF Viewer / Image Viewer sederhana di panel kiri.

## 📌 EPIC 6: Frontend - Dashboard & State Management

*Fokus: Mengelola data dari backend (mock) dan merendernya ke visual dasbor.*

- [x] Buat komponen *Card* akordeon untuk menampilkan klausul risiko (Sorot *badge* merah jika status `Void-by-law` bernilai *true*).
- [x] Buat indikator visual (Circular Progress) untuk *Overall Safety Score* (1-100).
- [x] Bangun antarmuka *Financial Simulator* dengan form *dropdown* (PTKP, NPWP) dan tabel rincian pajak TER 2026.
- [x] Buat komponen indikator status asinkron (*Loading Spinners* dinamis: "Sanitizing...", "Auditing logic...").

## 📌 EPIC 7: Integration, Handshake, & Polish (Local / Mock Phase)

*Fokus: Menyambungkan Frontend dan Backend dengan data mock, memastikan kelancaran alur UI/UX.*

- [x] Sambungkan komponen `Dropzone` Frontend dengan *endpoint* unggah Backend.
- [x] Tangani *Exception Flows* di UI (tampilkan *toast* error jika API mengirim status 429 Rate Limit atau 500 Server Error).
- [x] Sambungkan fitur *Financial Simulator* agar angka bereaksi (*re-calculate*) saat pengguna mengubah input manual (Koreksi Gaji Pokok).
- [x] Sambungkan tombol "Export Report" ke *endpoint* spesifik untuk mengunduh PDF.

## 📌 EPIC 8: Cloud Services Integration & Final Engine (Google AI Studio Edition)

*Fokus: Menghapus data mock dan menggantinya dengan ekosistem Google AI Studio asli.*

- [x] Setup *Gemini API Key* dan simpan *credentials* dengan aman di file `.env`.
- [x] Instal *dependencies* cloud (`google-generativeai`, `pillow`).
- [x] Integrasikan *Gemini Multimodal OCR* untuk memproses file gambar/PDF scanned secara advance (menggantikan *Mock OCR*).
- [x] Buat fungsi pemanggilan asli Gemini 1.5 Flash yang mengirimkan *sanitized text* dan *Requirements prompt*.
- [x] Konfigurasi *output* Gemini secara ketat (*Strict Structured Output*) menggunakan `response_schema` agar menghasilkan JSON Schema yang konsisten.
- [x] Sinkronisasi ulang frontend jika ada penyesuaian skema JSON dari respon AI asli.

## 📌 EPIC 9: Testing & Deployment (Pre-Launch & WOW Factor)

*Fokus: Kesiapan rilis ke environment produksi cloud dan optimalisasi "WOW Factor" (ContractSense).*

- [x] Uji coba skenario *Happy Path* dengan AI asli, dari awal unggah hingga unduh PDF.
- [x] Uji coba *Stateless Compliance*: Pantau terminal server dan pastikan `designated timestamped folders` benar-benar terhapus setelah eksekusi.
- [x] **WOW FACTOR 1:** Optimalisasi Web Responsiveness Penuh (Desktop & Mobile) - Split Grid Responsif.
- [x] **WOW FACTOR 2:** Live Stateless Audit Terminal / Log Compliance - Cyber Glowing Console.
- [x] **WOW FACTOR 3:** Peta Perjalanan Emosional Karyawan (Mood Journey Tracker) - Dynamic Emotional Gauge.
- [x] **WOW FACTOR 4:** Uji Penanganan Error Asinkron (Sandbox Toast Debugger) - HTTP 429, 413, 500 Simulation.
- [x] **WOW FACTOR 5:** Deliverables Documentation Hub - Embedded PDF Viewer for BRD, FSD, and SRS.
- [x] Konfigurasi *Docker container* untuk FastAPI Backend.
- [x] Buat Dokumen Panduan Deploy Backend ke Google Cloud Run.
- [x] Buat Dokumen Panduan Deploy Frontend ke Vercel.
- [x] Verifikasi keberhasilan kompilasi produksi Frontend (`npm run build` berhasil).
