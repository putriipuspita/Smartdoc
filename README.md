# SmartDoc — Sistem Ekstraksi Informasi & Pencarian Semantik Dokumen Berbasis NLP

**SmartDoc** adalah aplikasi pengelolaan arsip dokumen cerdas berbasis **Natural Language Processing (NLP)** dengan arsitektur **Deep Learning Transformers**. Sistem ini secara otomatis mengekstrak teks dan metadata penting dari berbagai format dokumen (PDF, Word, Excel, PowerPoint) serta menyediakan pencarian dokumen berbasis makna semantik (bukan sekadar pencocokan nama berkas).

---

## Fitur Utama

- **Ekstraksi Teks Multi-Format:** Mendukung pembacaan dokumen `.pdf`, `.docx`, `.doc`, `.xlsx`, `.xls`, `.pptx`, dan `.ppt`.
- **Ekstraksi Metadata Otomatis (Zero-Shot NER + Regex):** Mengekstrak 7 metadata standar persuratan secara otomatis (`Jenis Dokumen`, `Nomor Surat`, `Perihal`, `Tanggal Surat`, `Penerima`, `Instansi Pengirim`, dan seluruh `Penandatangan`).
- **Pencarian Semantik Hibrida:** Menggabungkan kemiripan kosinus (*Cosine Similarity*) vektor embedding dengan pencocokan kata utuh teks penuh, bobot judul/perihal, penghapusan *stop words*, serta padanan angka biasa dan angka Romawi.
- **Upload Satuan & Upload Banyak Sekaligus:** Pengunggahan massal bertahap dengan indikator progres, dilengkapi fitur *auto-replace* agar tidak terjadi duplikasi nama berkas.
- **Pratinjau PDF & Sinkronisasi Google Drive:** Pratinjau PDF langsung berdampingan dengan metadata, serta sinkronisasi otomatis apabila berkas dihapus langsung dari Google Drive.

---

## Arsitektur & Model NLP

| Komponen | Teknologi / Model | Peran |
| :--- | :--- | :--- |
| **Named Entity Recognition (NER)** | [`urchade/gliner_multi-v2.1`](https://huggingface.co/urchade/gliner_multi-v2.1) (DeBERTa-v3) | Ekstraksi metadata entitas dokumen secara *Zero-Shot* |
| **Semantic Text Embedding** | [`BAAI/bge-m3`](https://huggingface.co/BAAI/bge-m3) (XLM-RoBERTa) | Representasi vektor semantik berdimensi 1024 |
| **Vector Database** | ChromaDB | Penyimpanan dan pencarian kemiripan vektor dokumen |
| **Relational Database** | SQLite (`smartdoc.db`) | Penyimpanan catatan dokumen dan metadata terstruktur |
| **Backend API** | FastAPI + Uvicorn + PyNgrok (Google Colab GPU T4) | Pemrosesan AI, ekstraksi, dan layanan REST API |
| **Frontend Web** | React + Vite + Tailwind CSS | Antarmuka pengguna pencarian, pratinjau, dan unggah |

---

## Cara Menjalankan Proyek

### 1. Menjalankan Backend (Google Colab)
1. Unggah dan buka file `Backend_SmartDoc.ipynb` di **Google Colab** dengan runtime **GPU (T4)**.
2. Buka menu **Secrets** (ikon kunci di bilah kiri Colab), tambahkan secret baru bernama `NGROK_TOKEN` dengan isi Authtoken ngrok pribadi Anda (ambil gratis di [dashboard.ngrok.com](https://dashboard.ngrok.com/get-started/your-authtoken)), lalu aktifkan akses notebook-nya.
3. Jalankan cell dari **Instalasi Pustaka** *(lakukan `Runtime -> Restart session` sekali setelah instalasi selesai)*, lalu jalankan mulai dari **Import Pustaka** sampai **Menjalankan Server dan Tunnel Publik**.
4. Salin `URL PUBLIK AKTIF` yang muncul (contoh: `https://xxxx.ngrok-free.dev`).

### 2. Menjalankan Frontend (Lokal)
1. Buka file `src/services/layananApi.js` dan ubah `ALAMAT_BACKEND_API` dengan URL ngrok aktif dari Colab.
2. Pasang dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:5173` pada browser.
