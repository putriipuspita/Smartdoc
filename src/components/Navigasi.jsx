// Komponen Navigasi Header SmartDoc
import React from 'react';
import { Upload, FolderUp } from 'lucide-react';

export default function Navigasi({ bukaModalUnggah, bukaModalUnggahBanyak, resetPencarian }) {
  return (
    <header className="sticky top-0 z-50 bg-white border-b [border-width:1.5px] border-[#D1D5DB] shadow-sm">
      <div className="max-w-[1260px] mx-auto px-8 py-[0.95rem] flex items-center justify-between gap-6">
        {/* Logo dan Judul SmartDoc */}
        <div
          onClick={() => resetPencarian && resetPencarian()}
          className="flex items-center gap-[0.65rem] shrink-0 cursor-pointer hover:opacity-80 transition-opacity duration-150 group"
          title="Kembali ke Halaman Utama SmartDoc"
        >
          {/* Gambar Logo */}
          <img
            src="/logo.png"
            alt="Logo SmartDoc"
            className="h-[38px] w-auto object-contain group-hover:scale-105 transition-transform duration-150"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
            }}
          />
          {/* Teks Brand SmartDoc */}
          <h1 className="text-[1.3rem] font-extrabold text-black leading-none tracking-normal">
            Smart<span className="text-[#50e1d8]">Doc</span>
          </h1>
        </div>

        {/* Judul Halaman Utama */}
        <div className="hidden lg:block text-center flex-1">
          <h2 className="text-[1.25rem] font-extrabold text-black uppercase tracking-normal">
            PENCARIAN DOKUMEN
          </h2>
        </div>

        {/* Area Tombol Upload Dokumen */}
        <div className="flex items-center gap-[0.65rem] shrink-0">
          {/* Tombol Upload Banyak Dokumen */}
          <button
            className="bg-[#E6FAF8] hover:bg-[#50e1d8] text-[#0F172A] border [border-width:1.5px] border-[#A3F3EE] hover:border-[#3CD0C7] px-[1.05rem] py-[0.45rem] rounded-[10px] font-extrabold text-[0.875rem] flex items-center gap-[0.45rem] cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(80,225,216,0.35)] transition-all duration-150"
            onClick={bukaModalUnggahBanyak}
          >
            <FolderUp size={16} />
            <span>Upload Banyak</span>
          </button>

          {/* Tombol Upload Dokumen Satuan */}
          <button
            className="bg-[#50e1d8] hover:bg-[#3CD0C7] text-[#0F172A] border [border-width:1.5px] border-[#3CD0C7] px-[1.25rem] py-[0.45rem] rounded-[10px] font-extrabold text-[0.875rem] flex items-center gap-[0.45rem] cursor-pointer shadow-[0_2px_8px_rgba(80,225,216,0.35)] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(80,225,216,0.45)] transition-all duration-150"
            onClick={bukaModalUnggah}
          >
            <Upload size={16} />
            <span>Upload Dokumen</span>
          </button>
        </div>
      </div>
    </header>
  );
}
