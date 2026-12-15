// Komponen Search Bar Utama
import React from 'react';
import { Search } from 'lucide-react';

export default function PencarianUtama({
  kataKunciPencarian,
  setKataKunciPencarian,
  aturKataKunciPencarian,
  tanganiPencarian,
  resetPencarian
}) {
  // State handler perubahan input pencarian
  const tanganiPerubahan = setKataKunciPencarian || aturKataKunciPencarian;

  // Reset otomatis saat kolom pencarian dikosongkan
  const tanganiInputBerubah = (nilaiBaru) => {
    if (tanganiPerubahan) {
      tanganiPerubahan(nilaiBaru);
    }
    if (nilaiBaru.trim() === '') {
      if (resetPencarian) {
        resetPencarian();
      } else if (tanganiPencarian) {
        tanganiPencarian('');
      }
    }
  };

  // Fungsi handler submit form pencarian
  const tanganiSubmisi = (e) => {
    e.preventDefault();
    if (tanganiPencarian) {
      tanganiPencarian(kataKunciPencarian);
    }
  };

  return (
    <div className="mb-8">
      {/* Form Input Pencarian */}
      <form onSubmit={tanganiSubmisi}>
        <div className="bg-white border [border-width:1.5px] border-[#D1D5DB] rounded-[14px] p-[0.4rem] pr-[0.4rem] pl-[1.25rem] flex items-center justify-between gap-[0.85rem] shadow-[0_2px_6px_rgba(0,0,0,0.05)] focus-within:border-[#50e1d8] focus-within:ring-3 focus-within:ring-[#50e1d8]/25 transition-all duration-150">
          {/* Ikon Kaca Pembesar */}
          <Search size={20} className="text-[#4B5563] shrink-0" />

          {/* Input Teks Kata Kunci */}
          <input
            type="text"
            className="w-full border-none outline-none focus:outline-none focus:ring-0 bg-transparent text-[0.95rem] font-semibold text-black placeholder:text-[#6B7280] font-sans"
            placeholder="Cari dokumen, notulensi rapat, laporan, atau tanggal..."
            value={kataKunciPencarian || ''}
            onChange={(e) => tanganiInputBerubah(e.target.value)}
          />

          {/* Tombol Cari */}
          <button
            type="submit"
            className="bg-[#50e1d8] hover:bg-[#3CD0C7] text-[#0F172A] border [border-width:1.5px] border-[#3CD0C7] rounded-[10px] px-[1.35rem] py-[0.45rem] font-extrabold text-[0.875rem] flex items-center gap-[0.45rem] cursor-pointer shrink-0 shadow-[0_2px_8px_rgba(80,225,216,0.35)] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(80,225,216,0.45)] transition-all duration-150"
          >
            <Search size={16} />
            <span>Cari</span>
          </button>
        </div>
      </form>
    </div>
  );
}
