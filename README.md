<div align="center">
  <img src="public/logo.png" alt="SmartDoc Logo" width="84" />
  <h1>SmartDoc</h1>
  <p><strong>Sistem Ekstraksi Informasi Otomatis & Pencarian Semantik Dokumen Berbasis Deep Learning Transformers</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-18.3-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/GLiNER-DeBERTa--v3-FF9D00?style=flat-square&logo=huggingface&logoColor=white" alt="GLiNER" />
    <img src="https://img.shields.io/badge/BGE--M3-XLM--RoBERTa-4F46E5?style=flat-square&logo=huggingface&logoColor=white" alt="BGE-M3" />
    <img src="https://img.shields.io/badge/ChromaDB-Vector_DB-111827?style=flat-square" alt="ChromaDB" />
  </p>
</div>

---

## Ringkasan Proyek

**SmartDoc** adalah aplikasi pengelolaan arsip dokumen berbasis **Natural Language Processing (NLP)** yang dirancang untuk menjawab dua kendala utama pengelolaan arsip digital organisasi dan instansi:

1. **Keterbatasan pencarian berbasis nama berkas** — pengguna sering lupa nama berkas dan hanya mengingat isi, penerima, atau konteks surat.
2. **Pencatatan metadata secara manual** — ekstraksi nomor surat, tanggal pembuatan, penerima, instansi pengirim, dan para penandatangan dari puluhan hingga ratusan berkas memakan waktu lama.

SmartDoc memproses seluruh inferensi AI secara mandiri menggunakan **model *pre-trained* Deep Learning Transformers *open-source*** (`GLiNER` & `BGE-M3`) pada **Google Colab GPU T4**, tanpa bergantung pada API Generative AI komersial.

---

## Arsitektur & Pipeline NLP

```mermaid
flowchart LR
    A["Frontend Web<br/>(React + Vite + Tailwind)"] <-->|"REST API via Ngrok"| B["Backend Server<br/>(FastAPI - Colab GPU T4)"]
    B --> C["Ekstraksi Teks Multi-Format<br/>(PDF, Word, Excel, PPT)"]
    C --> D["GLiNER (DeBERTa-v3)<br/>+ Regex Hybrid"]
    C --> E["BGE-M3 (XLM-RoBERTa)<br/>Dense Vector 1024-dim"]
    D --> F[("SQLite<br/>7 Metadata Standar")]
    E --> G[("ChromaDB<br/>Vector Database")]
    B --> H[("Google Drive<br/>Arsip Berkas Asli")]
    F & G --> I["Pencarian Semantik Hibrida<br/>(Cosine Similarity + Kata Utuh + Romawi)"]
```

---

## Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| **Ekstraksi Multi-Format** | Membaca teks mentah dari dokumen `.pdf`, `.docx`, `.doc`, `.xlsx`, `.xls`, `.pptx`, dan `.ppt` secara otomatis. |
| **7 Metadata Standar Persuratan** | Mengekstrak **Jenis Dokumen**, **Nomor Surat** *(bersih tanpa tanggal kota)*, **Perihal**, **Tanggal Surat** *(tanggal pembuatan surat)*, **Penerima**, **Instansi Pengirim** *(khusus kop surat)*, dan seluruh **Penandatangan** *(blok tanda tangan bawah surat)*. |
| **Pencarian Semantik Hibrida** | Menggabungkan *Cosine Similarity* vektor BGE-M3, pencocokan kata utuh teks penuh, prioritas judul/perihal, penghapusan *stop words*, padanan angka biasa ↔ Romawi (`3` ↔ `III`), dan penyaringan ambang skor otomatis. |
| **Upload Satuan & Upload Banyak** | Mendukung unggah satuan dengan input manual maupun unggah puluhan berkas sekaligus secara bertahap dilengkapi *progress bar* dan fitur ***auto-replace*** anti-duplikat. |
| **Pratinjau PDF & Sinkronisasi Drive** | Pratinjau PDF langsung berdampingan dengan metadata, serta sinkronisasi otomatis apabila berkas dihapus langsung dari Google Drive. |

---

## Model Pre-trained Transformers

| Tugas NLP | Model | Arsitektur Dasar | Sumber Resmi |
| :--- | :--- | :--- | :--- |
| **Named Entity Recognition (Zero-Shot NER)** | `urchade/gliner_multi-v2.1` | Bidirectional Transformer (`DeBERTa-v3`) | [Hugging Face](https://huggingface.co/urchade/gliner_multi-v2.1) |
| **Semantic Text Embedding & Retrieval** | `BAAI/bge-m3` | Multi-lingual Transformer (`XLM-RoBERTa`, 1024-dim) | [Hugging Face](https://huggingface.co/BAAI/bge-m3) |

---

## Struktur Proyek

```text
SmartDoc/
├── Backend_SmartDoc.ipynb          # Notebook backend FastAPI + GLiNER + BGE-M3 (Google Colab)
├── index.html                      # Entry HTML aplikasi web
├── package.json                    # Konfigurasi & dependensi React + Vite + Tailwind
├── public/
│   ├── logo.png                    # Logo SmartDoc
│   └── gambar/                     # Ikon berkas (PDF, Word, Excel, PowerPoint)
└── src/
    ├── main.jsx                    # Entry point React
    ├── App.jsx                     # Pengaturan state & navigasi utama
    ├── styles/
    │   └── index.css               # Gaya utama & konfigurasi Tailwind CSS
    ├── services/
    │   └── layananApi.js           # Integrasi REST API, upload bertahap, dan preview blob PDF
    └── components/
        ├── Navigasi.jsx            # Header navigasi & tombol Upload Satuan / Upload Banyak
        ├── PencarianUtama.jsx      # Search bar dengan auto-reset otomatis
        ├── TabelDokumenUtama.jsx   # Tabel arsip dokumen dengan paginasi
        ├── HasilPencarianDokumen.jsx # Grid hasil pencarian & workspace pratinjau + metadata
        ├── KartuDokumen.jsx        # Kartu ringkasan dokumen + skor kecocokan
        ├── ModalUnggah.jsx         # Modal unggah dokumen satuan
        ├── ModalUnggahBanyak.jsx   # Modal unggah banyak berkas dengan indikator progres
        ├── ModalDetailDokumen.jsx  # Modal detail dokumen
        └── ModalKonfirmasiHapus.jsx # Dialog konfirmasi hapus dokumen
```

---

## Panduan Menjalankan Proyek

### 1. Menjalankan Backend (Google Colab — GPU T4)
1. Unggah dan buka [`Backend_SmartDoc.ipynb`](Backend_SmartDoc.ipynb) di **Google Colab** dengan runtime **T4 GPU**.
2. Buka menu **Secrets** (ikon kunci di bilah kiri Colab), tambahkan secret baru bernama **`NGROK_TOKEN`** berisi Authtoken ngrok pribadi Anda (tersedia gratis di [dashboard.ngrok.com](https://dashboard.ngrok.com/get-started/your-authtoken)), lalu aktifkan akses notebook-nya.
3. Jalankan cell **Instalasi Pustaka**, lalu lakukan **`Runtime → Restart session`** satu kali agar versi `protobuf` aktif.
4. Jalankan berurutan mulai dari **Import Pustaka** sampai **Menjalankan Server dan Tunnel Publik**.
5. Salin **`URL PUBLIK AKTIF`** yang muncul (contoh: `https://xxxx.ngrok-free.dev`).

### 2. Menjalankan Frontend (Lokal)
1. Buka [`src/services/layananApi.js`](src/services/layananApi.js) dan perbarui `ALAMAT_BACKEND_API` dengan URL publik aktif dari Colab.
2. Instal dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka **`http://localhost:5173`** di browser.

---

## Pengembangan Selanjutnya (*Future Work*)

- Integrasi **OCR** (*Optical Character Recognition*) untuk mendukung pembacaan dokumen PDF hasil pindaian gambar (*scanned PDF*).
- Eksperimen ***fine-tuning* GLiNER** pada korpus surat dinas berbahasa Indonesia yang dianotasi secara manual untuk meningkatkan akurasi entitas khusus.
- Deployment backend secara persisten pada server berbasis kontainer (seperti *Hugging Face Spaces* atau *Cloud GPU*) agar dapat diakses 24 jam tanpa sesi Colab aktif.
