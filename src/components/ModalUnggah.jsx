// Komponen Modal Upload Dokumen
import React, { useState } from 'react';
import { UploadCloud, CheckCircle } from 'lucide-react';

export default function ModalUnggah({ apakahBuka, tutupModal, tanganiUnggahBerka }) {
  // State Input Form dan Status Upload
  const [namaFile, setNamaFile] = useState('');
  const [kategori, setKategori] = useState('');
  const [tanggalInput, setTanggalInput] = useState('');
  const [berkasFile, setBerkasFile] = useState(null);
  const [sedangDrag, setSedangDrag] = useState(false);
  const [sedangMengunggah, setSedangMengunggah] = useState(false);
  const [berhasil, setBerhasil] = useState(false);

  if (!apakahBuka) return null;

  // Tutup Modal dan Reset Form
  const tanganiTutup = () => {
    setNamaFile('');
    setKategori('');
    setTanggalInput('');
    setBerkasFile(null);
    setSedangDrag(false);
    setSedangMengunggah(false);
    setBerhasil(false);
    tutupModal();
  };

  // Pilih Berkas dari Komputer
  const tanganiPilihBerkas = (file) => {
    if (file) {
      setBerkasFile(file);
      setNamaFile(file.name);
    }
  };

  // Event Drag and Drop
  const tanganiDragOver = (e) => {
    e.preventDefault();
    setSedangDrag(true);
  };

  const tanganiDragLeave = (e) => {
    e.preventDefault();
    setSedangDrag(false);
  };

  const tanganiDrop = (e) => {
    e.preventDefault();
    setSedangDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      tanganiPilihBerkas(file);
    }
  };

  // Format Tanggal ke Bahasa Indonesia
  const formatTanggalIndo = (strTanggal) => {
    const hariIni = new Date();
    const namaBulan = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    if (!strTanggal) {
      return `${hariIni.getDate()} ${namaBulan[hariIni.getMonth()]} ${hariIni.getFullYear()}`;
    }
    const bagian = strTanggal.split('-');
    if (bagian.length < 3) return strTanggal;
    const [tahun, bulan, tgl] = bagian;
    const idxBulan = parseInt(bulan, 10) - 1;
    return `${parseInt(tgl, 10)} ${namaBulan[idxBulan] || namaBulan[hariIni.getMonth()]} ${tahun}`;
  };

  // Submit Form Unggah
  const tanganiSubmit = async (e) => {
    e.preventDefault();
    if (!namaFile.trim()) return;

    setSedangMengunggah(true);

    if (tanganiUnggahBerka) {
      await tanganiUnggahBerka({
        namaFile: namaFile.trim(),
        kategori: kategori.trim(),
        tanggalUpload: formatTanggalIndo(tanggalInput),
        berkasFile: berkasFile
      });
    }

    setSedangMengunggah(false);
    setBerhasil(true);
    setTimeout(() => {
      tanganiTutup();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={tanganiTutup}
    >
      {/* Container Modal Upload */}
      <div
        className="bg-white rounded-[16px] max-w-[460px] w-full px-5 py-4 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] border-[1.5px] border-[#D1D5DB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="pb-2.5 border-b border-[#E5E7EB] mb-3.5 text-center">
          <h3 className="text-[0.95rem] font-extrabold text-black uppercase tracking-normal">
            UPLOAD DOKUMEN BARU
          </h3>
        </div>

        {/* Tampilan State Berhasil */}
        {berhasil ? (
          <div className="text-center py-8 px-4 bg-[#E6FAF8] border border-[#A3F3EE] rounded-xl">
            <CheckCircle size={44} className="text-[#0D9488] mx-auto mb-2" />
            <h4 className="text-sm font-extrabold text-black mb-1">Berhasil Diunggah!</h4>
            <p className="text-xs text-gray-600 font-semibold">Dokumen "{namaFile}" telah tersimpan ke database.</p>
          </div>
        ) : sedangMengunggah ? (
          /* Tampilan State Proses Upload */
          <div className="text-center py-8 px-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl">
            <UploadCloud size={44} className="text-[#50e1d8] mx-auto mb-2 animate-bounce" />
            <h4 className="text-sm font-extrabold text-black mb-1">Mengunggah Dokumen...</h4>
            <p className="text-xs text-gray-600 font-semibold">Mohon tunggu sebentar, data sedang diproses.</p>
          </div>
        ) : (
          /* Form Upload Dokumen */
          <form onSubmit={tanganiSubmit} className="space-y-4">
            {/* Input Nama Dokumen */}
            <div>
              <label className="block text-[13px] font-extrabold text-black mb-1.5">
                Nama Dokumen
              </label>
              <input
                type="text"
                required
                className="w-full bg-white border-[1.5px] border-[#D1D5DB] rounded-[9px] px-3.5 py-2 text-[13.5px] font-semibold text-black placeholder:text-[12px] placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:border-[#50e1d8] focus:ring-2 focus:ring-[#50e1d8]/25 font-sans"
                placeholder="Contoh: PO_015_2026.pdf"
                value={namaFile}
                onChange={(e) => setNamaFile(e.target.value)}
              />
            </div>

            {/* Input Jenis Dokumen */}
            <div>
              <label className="block text-[13px] font-extrabold text-black mb-1.5">
                Jenis Dokumen
              </label>
              <input
                type="text"
                className="w-full bg-white border-[1.5px] border-[#D1D5DB] rounded-[9px] px-3.5 py-2 text-[13.5px] font-semibold text-black placeholder:text-[12px] placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:border-[#50e1d8] focus:ring-2 focus:ring-[#50e1d8]/25 font-sans"
                placeholder="Contoh: Purchase Order, Invoice, Notulensi..."
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
              />
            </div>

            {/* Input Tanggal */}
            <div>
              <label className="block text-[13px] font-extrabold text-black mb-1.5">
                Tanggal
              </label>
              <input
                type="date"
                required
                className={`w-full bg-white border-[1.5px] border-[#D1D5DB] rounded-[9px] px-3.5 py-2 focus:outline-none focus:border-[#50e1d8] focus:ring-2 focus:ring-[#50e1d8]/25 cursor-pointer font-sans ${
                  !tanggalInput ? 'text-gray-400 font-normal text-[12px]' : 'text-black font-semibold text-[13.5px]'
                }`}
                value={tanggalInput}
                onChange={(e) => setTanggalInput(e.target.value)}
              />
            </div>

            {/* Area Drag and Drop Berkas Dokumen */}
            <div>
              <label className="block text-[13px] font-extrabold text-black mb-1.5">
                Berkas Dokumen
              </label>
              <div
                onDragOver={tanganiDragOver}
                onDragLeave={tanganiDragLeave}
                onDrop={tanganiDrop}
                className={`border-[1.5px] border-dashed rounded-[10px] py-3.5 px-3 text-center cursor-pointer transition-all duration-150 ${
                  sedangDrag
                    ? 'border-[#0D9488] bg-[#D6F7F4]'
                    : 'border-[#50e1d8] bg-[#E6FAF8] hover:bg-[#D6F7F4]'
                }`}
              >
                <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => tanganiPilihBerkas(e.target.files[0])}
                  />
                  <UploadCloud size={28} className="text-[#0D9488]" />
                  <span className="text-[13px] font-extrabold text-black">
                    {berkasFile ? berkasFile.name : 'Klik atau Seret Berkas ke Sini'}
                  </span>
                </label>
              </div>
            </div>

            {/* Tombol Aksi Form */}
            <div className="pt-3 flex items-center justify-center gap-3.5 border-t border-[#E5E7EB]">
              {/* Tombol Batal */}
              <button
                type="button"
                className="w-[135px] py-1.5 text-xs font-extrabold text-[#111827] bg-[#F3F4F6] border border-[#D1D5DB] rounded-[8px] hover:bg-gray-200 cursor-pointer transition-colors duration-150"
                onClick={tanganiTutup}
              >
                Batal
              </button>

              {/* Tombol Upload Dokumen */}
              <button
                type="submit"
                className="w-[135px] py-1.5 text-xs font-extrabold text-[#0F172A] bg-[#50e1d8] border border-[#3CD0C7] rounded-[8px] hover:bg-[#3CD0C7] shadow-[0_2px_6px_rgba(80,225,216,0.3)] cursor-pointer transition-all duration-150"
              >
                Upload Dokumen
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
