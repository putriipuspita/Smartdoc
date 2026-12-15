// Komponen Tabel Database Dokumen Halaman Utama
import React, { useState } from 'react';
import { Eye, Download, Trash2, ChevronRight, ChevronLeft, FileText } from 'lucide-react';
import { tanganiUnduhDokumen, tanganiLihatDokumenPdf } from '../services/layananApi';
import ModalKonfirmasiHapus from './ModalKonfirmasiHapus';

export default function TabelDokumenUtama({ daftarDokumen, sedangMemuat, tanganiHapusDokumen }) {
  // State paginasi tabel (10 item per halaman)
  const [halamanSaatIni, setHalamanSaatIni] = useState(1);
  
  // State Modal Konfirmasi Hapus Custom
  const [dokumenAkanDihapus, setDokumenAkanDihapus] = useState(null);
  const [modalHapusTerbuka, setModalHapusTerbuka] = useState(false);

  const itemPerHalaman = 10;
  const totalDokumen = daftarDokumen.length;
  const totalHalaman = Math.ceil(totalDokumen / itemPerHalaman) || 1;
  const indeksAwal = (halamanSaatIni - 1) * itemPerHalaman;
  const indeksAkhir = Math.min(indeksAwal + itemPerHalaman, totalDokumen);
  const daftarDokumenHalaman = daftarDokumen.slice(indeksAwal, indeksAwal + itemPerHalaman);

  // Fungsi untuk berpindah halaman paginasi
  const tanganiGantiHalaman = (nomorHalaman) => {
    if (nomorHalaman >= 1 && nomorHalaman <= totalHalaman) {
      setHalamanSaatIni(nomorHalaman);
    }
  };

  // Fungsi saat tombol hapus di baris tabel diklik (Membuka Modal)
  const mintaKonfirmasiHapus = (dokumen) => {
    setDokumenAkanDihapus(dokumen);
    setModalHapusTerbuka(true);
  };

  // Fungsi eksekusi hapus instan saat dikonfirmasi di modal
  const eksekusiHapus = async () => {
    if (dokumenAkanDihapus && tanganiHapusDokumen) {
      const idDok = dokumenAkanDihapus.id;
      setModalHapusTerbuka(false);
      setDokumenAkanDihapus(null);
      await tanganiHapusDokumen(idDok);
    }
  };

  return (
    <section className="bg-white border-[1.5px] border-[#D1D5DB] rounded-[16px] p-[30px] shadow-sm mb-8">
      {/* Header Tabel & Lencana Total Dokumen */}
      <div className="flex items-center justify-between mb-[22px]">
        <h2 className="text-[1.2rem] font-extrabold text-black uppercase tracking-normal m-0">
          DAFTAR DOKUMEN
        </h2>
        <div className="bg-[#F9FAFB] border-[1.5px] border-[#D1D5DB] rounded-[10px] px-[15px] py-[6px] flex items-center gap-[8px] text-[0.95rem] text-black font-extrabold">
          <FileText size={17} className="text-[#0D9488]" />
          <span>{totalDokumen} Dokumen</span>
        </div>
      </div>

      {/* Tabel Data Dokumen Utama */}
      {sedangMemuat ? (
        <div className="text-center py-14 border-[1.5px] border-dashed border-[#D1D5DB] rounded-xl text-[#4B5563]">
          <p>Memuat daftar dokumen...</p>
        </div>
      ) : (
        <>
          <div className="w-full border-[1.5px] border-[#D1D5DB] rounded-[12px] bg-white overflow-x-auto">
            <table className="w-full border-collapse table-fixed text-left">
              <thead>
                <tr className="bg-[#F3F4F6] border-b-[1.5px] border-[#D1D5DB]">
                  <th className="w-[28%] text-left py-[16px] px-[20px] pl-[24px] font-extrabold text-black text-[0.9rem] capitalize tracking-normal bg-[#F3F4F6]">
                    Nama Dokumen
                  </th>
                  <th className="w-[20%] text-left py-[16px] px-[20px] font-extrabold text-black text-[0.9rem] capitalize tracking-normal bg-[#F3F4F6]">
                    Jenis Dokumen
                  </th>
                  <th className="w-[18%] text-left py-[16px] px-[20px] font-extrabold text-black text-[0.9rem] capitalize tracking-normal bg-[#F3F4F6]">
                    Tanggal
                  </th>
                  <th className="w-[34%] text-center py-[16px] px-[20px] pr-[24px] font-extrabold text-black text-[0.9rem] capitalize tracking-normal bg-[#F3F4F6]">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {daftarDokumenHalaman.map((dokumen) => (
                  <tr key={dokumen.id} className="hover:bg-[#F9FAFB] transition-colors duration-150 border-b border-[#E5E7EB]">
                    <td className="py-[18px] px-[20px] pl-[24px] align-middle text-left font-semibold text-black text-[0.875rem]">
                      <span>{dokumen.namaFile}</span>
                    </td>
                    <td className="py-[18px] px-[20px] align-middle text-left font-semibold text-black text-[0.875rem]">
                      <span className="bg-transparent p-0 border-none">{dokumen.kategori}</span>
                    </td>
                    <td className="py-[18px] px-[20px] align-middle text-left font-semibold text-black text-[0.875rem]">
                      {dokumen.tanggalUpload}
                    </td>
                    <td className="py-[18px] px-[20px] pr-[24px] align-middle text-right">
                      {/* Tombol Aksi per Baris Tabel */}
                      <div className="flex items-center justify-end gap-[8px]">
                        {/* Tombol Lihat Dokumen */}
                        <button
                          className="bg-[#E6FAF8] text-[#0F172A] border-[1.5px] border-[#A3F3EE] hover:bg-[#50e1d8] px-[12px] py-[7px] rounded-[6px] text-[0.775rem] font-bold flex items-center gap-[5px] cursor-pointer whitespace-nowrap transition-all duration-150"
                          onClick={() => tanganiLihatDokumenPdf(dokumen)}
                          title={`Buka ${dokumen.namaFile} di Tab Baru`}
                        >
                          <Eye size={15} />
                          <span>Lihat Dokumen</span>
                        </button>

                        {/* Tombol Unduh Dokumen */}
                        <button
                          className="bg-[#F3F4F6] text-[#111827] border-[1.5px] border-[#D1D5DB] hover:bg-[#E5E7EB] hover:text-black px-[12px] py-[7px] rounded-[6px] text-[0.775rem] font-bold flex items-center gap-[5px] cursor-pointer whitespace-nowrap transition-all duration-150"
                          onClick={() => tanganiUnduhDokumen(dokumen)}
                          title={`Unduh ${dokumen.namaFile}`}
                        >
                          <Download size={15} />
                          <span>Unduh</span>
                        </button>

                        {/* Tombol Hapus Dokumen */}
                        <button
                          className="bg-[#FEF2F2] text-[#991B1B] border-[1.5px] border-[#FCA5A5] hover:bg-[#FEE2E2] px-[12px] py-[7px] rounded-[6px] text-[0.775rem] font-bold flex items-center gap-[5px] cursor-pointer whitespace-nowrap transition-all duration-150"
                          onClick={() => mintaKonfirmasiHapus(dokumen)}
                          title={`Hapus ${dokumen.namaFile}`}
                        >
                          <Trash2 size={15} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Area Paginasi Tabel */}
          <div className="flex items-center justify-between mt-[24px] pt-[18px] border-t-[1.5px] border-[#E5E7EB] flex-wrap gap-4">
            <div className="text-[0.85rem] text-[#111827] font-semibold">
              Menampilkan <strong className="text-black font-extrabold">{totalDokumen > 0 ? indeksAwal + 1 : 0}-{indeksAkhir}</strong> dari <strong className="text-black font-extrabold">{totalDokumen}</strong> dokumen
            </div>

            {/* Tombol Kontrol Paginasi */}
            <div className="flex items-center gap-2">
              {/* Tombol Halaman Sebelumnya */}
              <button
                className="w-[36px] h-[36px] rounded-[8px] border-[1.5px] border-[#D1D5DB] bg-white text-black flex items-center justify-center cursor-pointer hover:enabled:bg-[#E6FAF8] hover:enabled:border-[#50e1d8] hover:enabled:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-[#F3F4F6] transition-all duration-150"
                onClick={() => tanganiGantiHalaman(halamanSaatIni - 1)}
                disabled={halamanSaatIni === 1}
                title="Halaman Sebelumnya"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="bg-[#50e1d8] text-[#0F172A] font-extrabold px-[12px] py-[6px] rounded-[6px] text-[0.825rem] border border-[#3CD0C7]">
                {halamanSaatIni} / {totalHalaman}
              </span>

              {/* Tombol Halaman Selanjutnya */}
              <button
                className="w-[36px] h-[36px] rounded-[8px] border-[1.5px] border-[#D1D5DB] bg-white text-black flex items-center justify-center cursor-pointer hover:enabled:bg-[#E6FAF8] hover:enabled:border-[#50e1d8] hover:enabled:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-[#F3F4F6] transition-all duration-150"
                onClick={() => tanganiGantiHalaman(halamanSaatIni + 1)}
                disabled={halamanSaatIni === totalHalaman || totalHalaman === 0}
                title="Halaman Selanjutnya"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal Konfirmasi Hapus Presisi */}
      <ModalKonfirmasiHapus
        apakahBuka={modalHapusTerbuka}
        tutupModal={() => setModalHapusTerbuka(false)}
        konfirmasiHapus={eksekusiHapus}
        namaDokumen={dokumenAkanDihapus?.namaFile}
      />
    </section>
  );
}
