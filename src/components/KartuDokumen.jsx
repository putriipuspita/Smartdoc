// Komponen Kartu Dokumen Hasil Pencarian (Grid 2 Kolom)
import React from 'react';
import { Calendar, User, ChevronRight } from 'lucide-react';

export default function KartuDokumen({ dokumen, pilihDokumen }) {
  const skorMatch = dokumen.skorKecocokan || 95;

  // Fungsi penentuan gambar ikon dari public/gambar/ berdasarkan tipe file
  const dapatkanGambarIkon = (dok) => {
    const namaKecil = (dok.namaFile || '').toLowerCase();
    const tipeKecil = (dok.tipeFile || '').toLowerCase();

    if (namaKecil.endsWith('.doc') || namaKecil.endsWith('.docx') || tipeKecil.includes('word') || tipeKecil.includes('doc')) {
      return '/gambar/ikon word.jpg';
    }
    if (namaKecil.endsWith('.xls') || namaKecil.endsWith('.xlsx') || tipeKecil.includes('excel') || tipeKecil.includes('xls')) {
      return '/gambar/ikon excel.jpg';
    }
    if (namaKecil.endsWith('.ppt') || namaKecil.endsWith('.pptx') || tipeKecil.includes('ppt')) {
      return '/gambar/ikon ppt.jpg';
    }
    return '/gambar/ikon pdf.jpg';
  };

  const urlGambarIkon = dapatkanGambarIkon(dokumen);

  return (
    /* Container Kartu Dokumen */
    <div
      onClick={() => pilihDokumen && pilihDokumen(dokumen)}
      className="bg-white border-[1.5px] border-[#D1D5DB] hover:border-[#50e1d8] rounded-[16px] p-4 cursor-pointer transition-all duration-200 shadow-sm hover:shadow-[0_8px_22px_rgba(80,225,216,0.2)] flex items-center justify-between gap-3 group min-h-[115px] overflow-hidden"
    >
      {/* Sisi Kiri: Gambar Ikon & Detail Teks */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Gambar Ikon Berkas (Memenuhi Kotak Kiri) */}
        <div className="w-[88px] h-[88px] rounded-[12px] overflow-hidden shrink-0 border border-[#E5E7EB] bg-gray-50 flex items-center justify-center">
          <img
            src={urlGambarIkon}
            alt={dokumen.tipeFile || 'Dokumen'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            onError={(e) => {
              e.target.src = '/gambar/ikon pdf.jpg';
            }}
          />
        </div>

        {/* Informasi Utama Dokumen */}
        <div className="min-w-0 flex-1 space-y-1.5 pr-1">
          {/* Judul Dokumen */}
          <h3 className="text-[0.95rem] font-extrabold text-black truncate">
            {dokumen.namaFile}
          </h3>

          {/* Metadata (Jenis Dokumen, Tanggal, Penulis) */}
          <div className="flex items-center gap-2.5 text-[0.75rem] text-black font-semibold flex-wrap">
            <span className="text-black font-semibold shrink-0">
              {dokumen.kategori}
            </span>
            <span className="flex items-center gap-1 shrink-0">
              <Calendar size={12} className="text-gray-400" />
              <span>{dokumen.tanggalUpload}</span>
            </span>
            <span className="flex items-center gap-1 min-w-0 max-w-full" title={dokumen.penulis || 'Pengguna'}>
              <User size={12} className="text-gray-400 shrink-0" />
              <span className="truncate">{dokumen.penulis || 'Pengguna'}</span>
            </span>
          </div>

          {/* Ringkasan Deskripsi Dokumen */}
          <p className="text-xs text-black font-semibold line-clamp-2 leading-relaxed pt-0.5">
            {dokumen.ringkasanSingkat}
          </p>
        </div>
      </div>

      {/* Sisi Kanan: Skor Match % & Tanda Panah */}
      <div className="flex flex-col items-end justify-between self-stretch shrink-0 mr-1 py-0.5">
        {/* Lencana Skor Match % */}
        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-[6px] text-xs font-extrabold shrink-0">
          {skorMatch}% Match
        </span>
        {/* Ikon Tanda Panah Kanan */}
        <div className="flex-1 flex items-center justify-end">
          <ChevronRight
            size={24}
            className="text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all duration-200 shrink-0"
          />
        </div>
      </div>
    </div>
  );
}
