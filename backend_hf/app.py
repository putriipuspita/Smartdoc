# Server Backend SmartDoc untuk Hugging Face Spaces
import os
import re
import uuid
import json
import shutil
import sqlite3
import fitz
import docx
import openpyxl
import chromadb

from typing import Optional, List
from pptx import Presentation
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sentence_transformers import SentenceTransformer
from gliner import GLiNER

# Konfigurasi Direktori Penyimpanan Lokal Server
FOLDER_UTAMA = "/app/data"
FOLDER_UNGGAHAN = os.path.join(FOLDER_UTAMA, "unggahan")
JALUR_DB = os.path.join(FOLDER_UTAMA, "smartdoc.db")
JALUR_CHROMA = os.path.join(FOLDER_UTAMA, "chroma_db")

os.makedirs(FOLDER_UNGGAHAN, exist_ok=True)
os.makedirs(JALUR_CHROMA, exist_ok=True)

# Inisialisasi Tabel Database SQLite
def inisialisasi_database():
    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    kursor.execute('''
        CREATE TABLE IF NOT EXISTS dokumen (
            id TEXT PRIMARY KEY,
            nama_file TEXT NOT NULL,
            judul TEXT NOT NULL,
            url_pdf TEXT NOT NULL,
            ukuran TEXT NOT NULL,
            metadata_json TEXT NOT NULL,
            teks_ringkas TEXT NOT NULL
        )
    ''')
    koneksi.commit()
    koneksi.close()

inisialisasi_database()

# Pemuatan Model Pretrained Transformers
model_gliner = GLiNER.from_pretrained("urchade/gliner_multi-v2.1")
model_embedding = SentenceTransformer("BAAI/bge-m3")

# Inisialisasi Basis Data Vektor ChromaDB
klien_chroma = chromadb.PersistentClient(path=JALUR_CHROMA)
koleksi_dokumen = klien_chroma.get_or_create_collection(name="smartdoc_vektor")

# Ekstraksi Teks Berdasarkan Format Berkas
def ekstrak_teks_dokumen(jalur_berkas: str, nama_berkas: str) -> str:
    ekstensi = nama_berkas.lower().split('.')[-1]
    teks_mentah = ""

    try:
        # Pembacaan Berkas PDF
        if ekstensi == "pdf":
            berkas_pdf = fitz.open(jalur_berkas)
            for halaman in berkas_pdf:
                teks_mentah += halaman.get_text() + "\n"
            berkas_pdf.close()

        # Pembacaan Berkas Word
        elif ekstensi in ["docx", "doc"]:
            berkas_word = docx.Document(jalur_berkas)
            for paragraf in berkas_word.paragraphs:
                if paragraf.text.strip():
                    teks_mentah += paragraf.text + "\n"
            for tabel in berkas_word.tables:
                for baris_tabel in tabel.rows:
                    teks_baris = [sel.text.strip() for sel in baris_tabel.cells if sel.text.strip()]
                    if teks_baris:
                        teks_mentah += " | ".join(teks_baris) + "\n"

        # Pembacaan Berkas Excel
        elif ekstensi in ["xlsx", "xls"]:
            buku_kerja = openpyxl.load_workbook(jalur_berkas, data_only=True)
            for nama_lembar in buku_kerja.sheetnames:
                lembar_kerja = buku_kerja[nama_lembar]
                teks_mentah += f"--- Sheet: {nama_lembar} ---\n"
                for baris_excel in lembar_kerja.iter_rows(values_only=True):
                    daftar_nilai = [str(nilai_sel).strip() for nilai_sel in baris_excel if nilai_sel is not None and str(nilai_sel).strip() != '']
                    if daftar_nilai:
                        teks_mentah += " | ".join(daftar_nilai) + "\n"

        # Pembacaan Berkas PowerPoint
        elif ekstensi in ["pptx", "ppt"]:
            presentasi = Presentation(jalur_berkas)
            for indeks, salindia in enumerate(presentasi.slides):
                teks_mentah += f"--- Slide {indeks + 1} ---\n"
                for elemen in salindia.shapes:
                    if hasattr(elemen, "text") and elemen.text.strip():
                        teks_mentah += elemen.text + "\n"
    except Exception as galat:
        print(f"Gagal membaca berkas: {galat}")

    # Pembersihan Spasi dan Baris Kosong Berlebih
    teks_bersih = re.sub(r'\n+', '\n', teks_mentah)
    teks_bersih = re.sub(r'[ \t]+', ' ', teks_bersih).strip()
    return teks_bersih

# Ekstraksi Metadata Standar Persuratan Menggunakan Regex dan GLiNER
def ekstrak_informasi_dokumen(teks_dokumen: str) -> dict:
    hasil_ekstraksi = {}
    if not teks_dokumen:
        return hasil_ekstraksi

    # Normalisasi Format Kunci Nilai
    teks_rapi = re.sub(r'([A-Za-z0-9\s/_\-]{2,35})\s*\n\s*:\s*', r'\1 : ', teks_dokumen)
    pola_bulan = r'(?:Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)'

    # Ekstraksi Tanggal Pembuatan Surat
    cocok_tgl_surat = re.search(rf'[A-Za-z\s]{{3,25}},\s*(\d{{1,2}}\s+{pola_bulan}\s+\d{{4}})', teks_rapi, re.IGNORECASE)
    if cocok_tgl_surat:
        hasil_ekstraksi["Tanggal Surat"] = cocok_tgl_surat.group(1).strip()

    # Ekstraksi Nomor Surat Bersih Tanpa Tanggal Kota
    cocok_nomor = re.search(r'(?:Nomor|No\.?)\s*:\s*([^\n]+)', teks_rapi, re.IGNORECASE)
    if cocok_nomor:
        nomor_bersih = re.sub(rf'\s+[A-Za-z\s]{{2,20}},\s*\d{{1,2}}\s+{pola_bulan}\s+\d{{4}}.*$', '', cocok_nomor.group(1), flags=re.IGNORECASE).strip()
        if nomor_bersih and nomor_bersih not in ["-", "–", "—"]:
            hasil_ekstraksi["Nomor Surat"] = nomor_bersih

    # Ekstraksi Perihal Surat
    cocok_perihal = re.search(r'(?:Perihal|Hal)\s*:\s*([^\n]+)', teks_rapi, re.IGNORECASE)
    if cocok_perihal:
        perihal_bersih = cocok_perihal.group(1).strip()
        if perihal_bersih and perihal_bersih not in ["-", "–", "—"]:
            hasil_ekstraksi["Perihal"] = perihal_bersih

    # Ekstraksi Penerima dari Bagian Kepada Yth
    cocok_penerima = re.search(
        r'(?:Kepada\s*)?Yth\.?\s*\n?\s*([^\n]+(?:\n[^\n]+)?)',
        teks_rapi,
        re.IGNORECASE
    )
    if cocok_penerima:
        calon_penerima = cocok_penerima.group(1)
        calon_penerima = re.split(r'(?:\bdi\s+tempat\b|\bdengan\s+hormat\b|\bassalamu)', calon_penerima, flags=re.IGNORECASE)[0]
        calon_penerima = " ".join(calon_penerima.replace("\n", ", ").split()).strip(" ,.-")
        if len(calon_penerima) >= 3:
            hasil_ekstraksi["Penerima"] = calon_penerima

    # Ekstraksi Entitas Cerdas Menggunakan Transformer GLiNER
    try:
        # Potong Khusus Kop Surat untuk Instansi Pengirim Agar Tidak Tertukar Penerima
        posisi_kop = len(teks_dokumen)
        for batas_kop in ["nomor", "lampiran", "perihal", "yth"]:
            indeks_batas = teks_dokumen.lower().find(batas_kop)
            if indeks_batas != -1 and indeks_batas < posisi_kop:
                posisi_kop = indeks_batas
        teks_kop = teks_dokumen[:posisi_kop] if posisi_kop > 30 else teks_dokumen[:380]

        entitas_kop = model_gliner.predict_entities(teks_kop, ["Organisasi"], threshold=0.35)
        if entitas_kop:
            terbaik_org = max(entitas_kop, key=lambda butir: butir["score"])
            hasil_ekstraksi["Instansi Pengirim"] = terbaik_org["text"].strip()

        bagian_atas = teks_dokumen[:1200]
        bagian_bawah = teks_dokumen[-900:] if len(teks_dokumen) > 900 else teks_dokumen

        # Deteksi Entitas Cadangan Bagian Atas Jika Belum Ditemukan Regex
        label_atas = ["Penerima Surat", "Tanggal", "Nomor Surat", "Jenis Dokumen"]
        entitas_atas = model_gliner.predict_entities(bagian_atas, label_atas, threshold=0.45)
        terbaik_atas = {}
        for entitas in entitas_atas:
            label = entitas["label"]
            skor = entitas["score"]
            nilai = entitas["text"].strip()
            if nilai and (label not in terbaik_atas or skor > terbaik_atas[label][0]):
                terbaik_atas[label] = (skor, nilai)

        if "Penerima" not in hasil_ekstraksi and "Penerima Surat" in terbaik_atas:
            hasil_ekstraksi["Penerima"] = terbaik_atas["Penerima Surat"][1]
        if "Tanggal Surat" not in hasil_ekstraksi and "Tanggal" in terbaik_atas:
            hasil_ekstraksi["Tanggal Surat"] = terbaik_atas["Tanggal"][1]
        if "Nomor Surat" not in hasil_ekstraksi and "Nomor Surat" in terbaik_atas:
            hasil_ekstraksi["Nomor Surat"] = terbaik_atas["Nomor Surat"][1]
        if "Jenis Dokumen" in terbaik_atas:
            hasil_ekstraksi["Jenis Dokumen"] = terbaik_atas["Jenis Dokumen"][1]

        # Deteksi Semua Penandatangan Mulai dari Penutup Surat ke Bawah
        daftar_penandatangan = []
        posisi_ttd = -1
        for penanda in ["wassalamu", "hormat kami", "demikian", "ketua pelaksana"]:
            indeks_temu = teks_dokumen.lower().rfind(penanda)
            if indeks_temu != -1:
                posisi_ttd = indeks_temu
                break

        blok_ttd = teks_dokumen[posisi_ttd:] if posisi_ttd != -1 else bagian_bawah

        # Pencarian Nama Tepat di Atas Baris NIM atau NIP
        baris_ttd = [baris.strip() for baris in blok_ttd.split("\n") if baris.strip()]
        kata_jabatan = ("ketua", "sekretaris", "bendahara", "mengetahui", "pembina", "dekan", "wakil", "panitia", "sgdrc", "bso", "robotika", "wassalamu", "hormat", "demikian", "nim", "nip")
        for indeks_b in range(1, len(baris_ttd)):
            if re.match(r'^(?:NIM|NIP)\.?\s*[:\d]', baris_ttd[indeks_b], re.IGNORECASE):
                calon_nama = baris_ttd[indeks_b - 1].strip(" ,._-")
                if len(calon_nama) >= 4 and not any(calon_nama.lower().startswith(jab) for jab in kata_jabatan):
                    if calon_nama not in daftar_penandatangan:
                        daftar_penandatangan.append(calon_nama)

        # Tambahan Deteksi Nama Menggunakan GLiNER pada Blok Tanda Tangan
        entitas_bawah = model_gliner.predict_entities(blok_ttd, ["Nama Orang"], threshold=0.35)
        for entitas in entitas_bawah:
            calon_nama = entitas["text"].strip(" ,._-")
            if len(calon_nama) >= 4 and not any(kata in calon_nama.lower() for kata in kata_jabatan):
                if not any(calon_nama.lower() in ada.lower() or ada.lower() in calon_nama.lower() for ada in daftar_penandatangan):
                    daftar_penandatangan.append(calon_nama)

        if daftar_penandatangan:
            hasil_ekstraksi["Penandatangan"] = ", ".join(daftar_penandatangan)
    except Exception as galat:
        print(f"Peringatan GLiNER: {galat}")

    # Penentuan Jenis Dokumen Berdasarkan Perihal
    teks_perihal_kecil = hasil_ekstraksi.get("Perihal", "").lower()
    if "undangan" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Undangan"
    elif "peminjaman" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Peminjaman"
    elif "permohonan" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Permohonan"
    elif "pemberitahuan" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Pemberitahuan"
    elif "keputusan" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Keputusan"
    elif "tugas" in teks_perihal_kecil:
        hasil_ekstraksi["Jenis Dokumen"] = "Surat Tugas"

    # Penyusunan Urutan Metadata Standar
    urutan_kunci = [
        "Jenis Dokumen",
        "Nomor Surat",
        "Perihal",
        "Tanggal Surat",
        "Penerima",
        "Instansi Pengirim",
        "Penandatangan"
    ]
    metadata_terurut = {}
    for kunci in urutan_kunci:
        if kunci in hasil_ekstraksi and hasil_ekstraksi[kunci]:
            metadata_terurut[kunci] = hasil_ekstraksi[kunci]

    return metadata_terurut

# Inisialisasi Aplikasi dan Middleware CORS
aplikasi = FastAPI(title="SmartDoc NLP API")

aplikasi.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

aplikasi.mount("/pdf", StaticFiles(directory=FOLDER_UNGGAHAN), name="pdf_statis")
SERVER_URL = ""

# Endpoint Cek Status Server
@aplikasi.get("/")
def cek_status():
    return {"status": "online"}

# Endpoint Ambil Semua Dokumen dan Sinkronisasi Berkas Fisik
@aplikasi.get("/api/dokumen")
def ambil_semua_dokumen():
    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    kursor.execute("SELECT id, nama_file, judul, url_pdf, ukuran, metadata_json, teks_ringkas FROM dokumen")
    semua_baris = kursor.fetchall()

    daftar_dokumen = []
    ada_dihapus = False
    for baris in semua_baris:
        nama_berkas_disk = baris[3].split("/")[-1]
        jalur_berkas_fisik = os.path.join(FOLDER_UNGGAHAN, nama_berkas_disk)

        # Hapus Otomatis Catatan Jika Berkas Fisik Sudah Tidak Ada
        if not os.path.exists(jalur_berkas_fisik):
            kursor.execute("DELETE FROM dokumen WHERE id = ?", (baris[0],))
            try:
                koleksi_dokumen.delete(ids=[baris[0]])
            except Exception:
                pass
            ada_dihapus = True
            continue

        metadata_kamus = json.loads(baris[5])
        daftar_dokumen.append({
            "id": baris[0],
            "nama_file": baris[1],
            "judul": baris[2],
            "url_pdf": baris[3],
            "ukuran": baris[4],
            "kategori": metadata_kamus.get("Jenis Dokumen", "Dokumen Umum"),
            "tanggalUpload": metadata_kamus.get("Tanggal Surat", metadata_kamus.get("Tanggal", "Baru")),
            "metadata": metadata_kamus,
            "teks_ringkas": baris[6]
        })

    if ada_dihapus:
        koneksi.commit()
    koneksi.close()
    return {"total": len(daftar_dokumen), "data": daftar_dokumen}

# Endpoint Hapus Dokumen
@aplikasi.delete("/api/dokumen/{id_dokumen}")
def hapus_dokumen(id_dokumen: str):
    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    kursor.execute("SELECT nama_file, url_pdf FROM dokumen WHERE id = ?", (id_dokumen,))
    baris = kursor.fetchone()
    if not baris:
        koneksi.close()
        return {"status": "gagal"}

    url_pdf = baris[1]
    kursor.execute("DELETE FROM dokumen WHERE id = ?", (id_dokumen,))
    koneksi.commit()
    koneksi.close()

    # Hapus Berkas Fisik di Penyimpanan
    nama_berkas_disk = url_pdf.split("/")[-1]
    jalur_berkas_lengkap = os.path.join(FOLDER_UNGGAHAN, nama_berkas_disk)
    if os.path.exists(jalur_berkas_lengkap):
        try:
            os.remove(jalur_berkas_lengkap)
        except Exception:
            pass

    # Hapus Vektor di ChromaDB
    try:
        koleksi_dokumen.delete(ids=[id_dokumen])
    except Exception:
        pass

    return {"status": "sukses"}

# Endpoint Unduh Berkas Dokumen Asli
@aplikasi.get("/api/unduh/{id_dokumen}")
def unduh_berkas_fisik(id_dokumen: str):
    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    kursor.execute("SELECT nama_file, url_pdf FROM dokumen WHERE id = ?", (id_dokumen,))
    baris = kursor.fetchone()
    koneksi.close()
    if not baris:
        raise HTTPException(status_code=404, detail="Dokumen tidak ditemukan")

    nama_berkas_asli = baris[0]
    nama_berkas_disk = baris[1].split("/")[-1]
    jalur_berkas_lengkap = os.path.join(FOLDER_UNGGAHAN, nama_berkas_disk)

    ekstensi = nama_berkas_asli.lower().split('.')[-1]
    tipe_media = "application/pdf"
    if ekstensi in ["docx", "doc"]:
        tipe_media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    elif ekstensi in ["xlsx", "xls"]:
        tipe_media = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    elif ekstensi in ["pptx", "ppt"]:
        tipe_media = "application/vnd.openxmlformats-officedocument.presentationml.presentation"

    return FileResponse(path=jalur_berkas_lengkap, filename=nama_berkas_asli, media_type=tipe_media)

# Fungsi Pembantu Pemrosesan Satu Dokumen
def proses_simpan_dokumen(berkas: UploadFile, kategori: Optional[str] = None, tanggal_upload: Optional[str] = None) -> dict:
    # Validasi Format Berkas
    ekstensi_diizinkan = [".pdf", ".docx", ".doc", ".xlsx", ".xls", ".pptx", ".ppt"]
    nama_berkas_kecil = berkas.filename.lower()
    if not any(nama_berkas_kecil.endswith(ekstensi_item) for ekstensi_item in ekstensi_diizinkan):
        raise HTTPException(status_code=400, detail="Format berkas tidak didukung")

    # Hapus Dokumen Lama Jika Nama Berkas Sama
    koneksi_cek = sqlite3.connect(JALUR_DB)
    kursor_cek = koneksi_cek.cursor()
    kursor_cek.execute("SELECT id, url_pdf FROM dokumen WHERE LOWER(nama_file) = LOWER(?)", (berkas.filename,))
    duplikat_lama = kursor_cek.fetchall()
    for id_lama, url_lama in duplikat_lama:
        kursor_cek.execute("DELETE FROM dokumen WHERE id = ?", (id_lama,))
        nama_disk_lama = url_lama.split("/")[-1]
        jalur_lama = os.path.join(FOLDER_UNGGAHAN, nama_disk_lama)
        if os.path.exists(jalur_lama):
            try:
                os.remove(jalur_lama)
            except Exception:
                pass
        try:
            koleksi_dokumen.delete(ids=[id_lama])
        except Exception:
            pass
    koneksi_cek.commit()
    koneksi_cek.close()

    # Penyimpanan Berkas Fisik
    id_dokumen = f"dok_{uuid.uuid4().hex[:8]}"
    nama_berkas_simpan = f"{id_dokumen}_{berkas.filename}"
    jalur_simpan = os.path.join(FOLDER_UNGGAHAN, nama_berkas_simpan)

    with open(jalur_simpan, "wb") as berkas_tujuan:
        shutil.copyfileobj(berkas.file, berkas_tujuan)

    # Ekstraksi Teks dan Metadata Menggunakan GLiNER
    teks_dokumen = ekstrak_teks_dokumen(jalur_simpan, berkas.filename)
    metadata_ekstraksi = ekstrak_informasi_dokumen(teks_dokumen)

    jenis_dokumen_final = kategori.strip() if (kategori and kategori.strip()) else metadata_ekstraksi.get("Jenis Dokumen", "Dokumen Umum")
    tanggal_final = tanggal_upload.strip() if (tanggal_upload and tanggal_upload.strip()) else metadata_ekstraksi.get("Tanggal Surat", "Baru")

    metadata_ekstraksi["Jenis Dokumen"] = jenis_dokumen_final
    metadata_ekstraksi["Tanggal Surat"] = tanggal_final

    judul_dokumen = metadata_ekstraksi.get("Perihal/Subjek") or metadata_ekstraksi.get("Perihal") or jenis_dokumen_final or berkas.filename
    ukuran_bita = os.path.getsize(jalur_simpan)
    ukuran_teks = f"{ukuran_bita / (1024 * 1024):.1f} MB" if ukuran_bita > 1024 * 1024 else f"{ukuran_bita / 1024:.0f} KB"

    url_pdf = f"{SERVER_URL}/pdf/{nama_berkas_simpan}"
    teks_ringkas = teks_dokumen[:250] + "..." if len(teks_dokumen) > 250 else (teks_dokumen or "Disimpan")

    dokumen_baru = {
        "id": id_dokumen,
        "nama_file": berkas.filename,
        "judul": judul_dokumen,
        "url_pdf": url_pdf,
        "ukuran": ukuran_teks,
        "kategori": jenis_dokumen_final,
        "tanggalUpload": tanggal_final,
        "metadata": metadata_ekstraksi,
        "teks_ringkas": teks_ringkas
    }

    # Proses Vektorisasi Embedding Deep Learning
    vektor_embedding = model_embedding.encode((teks_dokumen or berkas.filename)[:1500]).tolist()
    metadata_bersih = {kunci: str(nilai) for kunci, nilai in metadata_ekstraksi.items()}
    koleksi_dokumen.add(
        ids=[id_dokumen],
        embeddings=[vektor_embedding],
        documents=[teks_dokumen or berkas.filename],
        metadatas=[metadata_bersih]
    )

    # Penyimpanan Catatan ke Database SQLite
    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    kursor.execute('''
        INSERT INTO dokumen (id, nama_file, judul, url_pdf, ukuran, metadata_json, teks_ringkas)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (id_dokumen, berkas.filename, judul_dokumen, url_pdf, ukuran_teks, json.dumps(metadata_ekstraksi, ensure_ascii=False), teks_ringkas))
    koneksi.commit()
    koneksi.close()

    return dokumen_baru

# Endpoint Unggah Dokumen Satuan
@aplikasi.post("/api/unggah")
async def unggah_dokumen(
    berkas: UploadFile = File(...),
    kategori: Optional[str] = Form(None),
    tanggal_upload: Optional[str] = Form(None)
):
    dokumen_baru = proses_simpan_dokumen(berkas, kategori, tanggal_upload)
    return {"status": "sukses", "data": dokumen_baru}

# Endpoint Unggah Banyak Dokumen Sekaligus
@aplikasi.post("/api/unggah-banyak")
async def unggah_banyak_dokumen(
    berkas_banyak: List[UploadFile] = File(...),
    kategori: Optional[str] = Form(None),
    tanggal_upload: Optional[str] = Form(None)
):
    daftar_berhasil = []
    daftar_gagal = []

    for berkas in berkas_banyak:
        try:
            dokumen_baru = proses_simpan_dokumen(berkas, kategori, tanggal_upload)
            daftar_berhasil.append(dokumen_baru)
        except Exception as galat:
            daftar_gagal.append({"nama_file": berkas.filename, "alasan": str(galat)})

    return {
        "status": "sukses",
        "total_berhasil": len(daftar_berhasil),
        "total_gagal": len(daftar_gagal),
        "data": daftar_berhasil,
        "gagal": daftar_gagal
    }

# Endpoint Pencarian Dokumen Hibrida
@aplikasi.get("/api/pencarian")
def cari_dokumen(kata_kunci: str = ""):
    if not kata_kunci.strip():
        return ambil_semua_dokumen()

    # Preprocessing Kata Kunci dan Padanan Angka Romawi
    kata_kunci_bersih = kata_kunci.strip().lower()
    kata_henti = {
        "dan", "dengan", "atau", "pada", "untuk", "yang", "ini", "itu",
        "ke", "di", "dari", "terkait", "tentang", "pak", "bu", "bapak",
        "ibu", "bersama", "oleh", "kepada", "kami", "mohon"
    }
    peta_romawi = {"1": "i", "2": "ii", "3": "iii", "4": "iv", "i": "1", "ii": "2", "iii": "3", "iv": "4"}
    daftar_kata = [kata for kata in kata_kunci_bersih.split() if len(kata) > 0 and kata not in kata_henti]
    if len(daftar_kata) > 1 and "surat" in daftar_kata:
        daftar_kata = [kata for kata in daftar_kata if kata != "surat"]

    # Pencarian Vektor Semantik pada Seluruh Koleksi
    jumlah_koleksi = koleksi_dokumen.count()
    if jumlah_koleksi == 0:
        return {"kata_kunci": kata_kunci, "total": 0, "hasil": []}

    vektor_kueri = model_embedding.encode(kata_kunci.strip()).tolist()
    hasil_vektor = koleksi_dokumen.query(
        query_embeddings=[vektor_kueri],
        n_results=min(jumlah_koleksi, 100),
        include=["distances", "documents"]
    )

    koneksi = sqlite3.connect(JALUR_DB)
    kursor = koneksi.cursor()
    hasil_pencarian_lengkap = []

    if hasil_vektor and hasil_vektor["distances"] and len(hasil_vektor["ids"][0]) > 0:
        daftar_id = hasil_vektor["ids"][0]
        daftar_jarak = hasil_vektor["distances"][0]
        daftar_teks_dokumen = hasil_vektor.get("documents", [[]])[0]

        for indeks in range(len(daftar_id)):
            id_target = daftar_id[indeks]
            jarak = daftar_jarak[indeks]
            teks_penuh = daftar_teks_dokumen[indeks] if indeks < len(daftar_teks_dokumen) and daftar_teks_dokumen[indeks] else ""

            # Konversi Jarak Vektor ke Skor Kemiripan Kosinus
            skor_vektor = max(0, min(100, int((1.0 - (jarak / 2.0)) * 100)))

            kursor.execute("SELECT id, nama_file, judul, url_pdf, ukuran, metadata_json, teks_ringkas FROM dokumen WHERE id = ?", (id_target,))
            baris = kursor.fetchone()
            if baris:
                nama_berkas = baris[1]
                teks_ringkas = baris[6]
                metadata_kamus = json.loads(baris[5])
                teks_judul = f"{nama_berkas} {baris[2]} {metadata_kamus.get('Perihal', '')} {metadata_kamus.get('Penerima', '')}".lower()
                teks_gabungan = f"{teks_judul} {teks_penuh} {teks_ringkas} {' '.join(str(nilai) for nilai in metadata_kamus.values())}".lower()

                # Perhitungan Skor Hibrida Berdasarkan Kecocokan Kata Utuh
                jumlah_cocok = 0
                jumlah_cocok_judul = 0
                for kata in daftar_kata:
                    varian = peta_romawi.get(kata)
                    pola_kata = rf'(?<![a-z0-9]){re.escape(kata)}(?![a-z0-9])'
                    pola_varian = rf'(?<![a-z0-9]){re.escape(varian)}(?![a-z0-9])' if varian else None

                    cocok_isi = bool(re.search(pola_kata, teks_gabungan)) or bool(pola_varian and re.search(pola_varian, teks_gabungan))
                    cocok_judul = bool(re.search(pola_kata, teks_judul)) or bool(pola_varian and re.search(pola_varian, teks_judul))

                    if cocok_isi:
                        jumlah_cocok += 1
                    if cocok_judul:
                        jumlah_cocok_judul += 1

                rasio_kata = (jumlah_cocok / len(daftar_kata)) if daftar_kata else 0
                rasio_judul = (jumlah_cocok_judul / len(daftar_kata)) if daftar_kata else 0
                skor_akhir = min(100, int((skor_vektor * 0.45) + (rasio_kata * 40) + (rasio_judul * 25)))

                # Filter Relevansi Ketat Agar Dokumen Tidak Terkait Tersaring
                ambang_rasio = 0.5 if len(daftar_kata) <= 2 else 0.65
                lolos_kata = (len(daftar_kata) == 1 and jumlah_cocok == 1) or (len(daftar_kata) >= 2 and rasio_kata >= ambang_rasio)
                lolos_semantik = (jumlah_cocok == 0 and skor_vektor >= 68)

                if lolos_kata or lolos_semantik:
                    hasil_pencarian_lengkap.append({
                        "id": baris[0],
                        "nama_file": baris[1],
                        "judul": baris[2],
                        "url_pdf": baris[3],
                        "ukuran": baris[4],
                        "kategori": metadata_kamus.get("Jenis Dokumen", "Dokumen Umum"),
                        "tanggalUpload": metadata_kamus.get("Tanggal Surat", metadata_kamus.get("Tanggal", "Baru")),
                        "skor_match": skor_akhir,
                        "metadata": metadata_kamus,
                        "teks_ringkas": baris[6]
                    })

    koneksi.close()
    hasil_pencarian_lengkap.sort(key=lambda butir: butir["skor_match"], reverse=True)
    if len(hasil_pencarian_lengkap) > 1 and hasil_pencarian_lengkap[0]["skor_match"] >= 75:
        batas_skor = hasil_pencarian_lengkap[0]["skor_match"] - 18
        hasil_pencarian_lengkap = [butir for butir in hasil_pencarian_lengkap if butir["skor_match"] >= batas_skor]
    return {"kata_kunci": kata_kunci, "total": len(hasil_pencarian_lengkap), "hasil": hasil_pencarian_lengkap}
