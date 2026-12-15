// Komponen Modal Konfirmasi Hapus Dokumen (Kotak Kecil Kompak Presisi)
import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ModalKonfirmasiHapus({ apakahBuka, tutupModal, konfirmasiHapus, namaDokumen }) {
  if (!apakahBuka) return null;

  return (
    <div
      className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={tutupModal}
    >
      {/* Modal Dialog Box Kompak (Ukuran Lebih Ringkas) */}
      <div
        className="bg-white rounded-[16px] max-w-[340px] w-full px-5 py-5 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] border-[1.5px] border-[#D1D5DB] text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ikon Peringatan Hapus Dibuat Lebih Besar */}
        <div className="w-14 h-14 rounded-full bg-[#FEF2F2] border border-[#FCA5A5] flex items-center justify-center mx-auto mb-3 text-[#DC2626]">
          <AlertTriangle size={28} />
        </div>

        {/* Judul Modal */}
        <h3 className="text-[0.95rem] font-extrabold text-black uppercase mb-2.5 tracking-normal">
          HAPUS DOKUMEN?
        </h3>

        {/* Pesan Konfirmasi: Teks Hitam, Nama Dokumen Bold, Jarak Antar Baris Tambah */}
        <p className="text-[13px] font-normal text-black mb-6 leading-[1.65]">
          Apakah Anda yakin ingin menghapus <strong className="font-extrabold text-black">"{namaDokumen || 'dokumen ini'}"</strong>? Tindakan ini tidak dapat dibatalkan.
        </p>

        {/* Tombol Aksi Modal Konfirmasi */}
        <div className="flex items-center justify-center gap-3">
          {/* Tombol Batal */}
          <button
            type="button"
            className="w-[110px] py-2 text-xs font-extrabold text-[#111827] bg-[#F3F4F6] border border-[#D1D5DB] rounded-[8px] hover:bg-gray-200 cursor-pointer transition-colors duration-150"
            onClick={tutupModal}
          >
            Batal
          </button>

          {/* Tombol Konfirmasi Hapus */}
          <button
            type="button"
            className="w-[110px] py-2 text-xs font-extrabold text-white bg-[#DC2626] border border-[#B91C1C] rounded-[8px] hover:bg-[#B91C1C] shadow-[0_2px_6px_rgba(220,38,38,0.3)] cursor-pointer transition-all duration-150"
            onClick={konfirmasiHapus}
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
