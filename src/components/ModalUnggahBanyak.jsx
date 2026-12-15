// Komponen Modal Upload Banyak Dokumen
import React, { useState } from 'react';
import { UploadCloud, CheckCircle, FileText, X } from 'lucide-react';

export default function ModalUnggahBanyak({ apakahBuka, tutupModal, tanganiUnggahBanyak }) {
  // State Daftar Berkas dan Status Proses
  const [daftarBerkas, setDaftarBerkas] = useState([]);
  const [sedangDrag, setSedangDrag] = useState(false);
  const [sedangMengunggah, setSedangMengunggah] = useState(false);
  const [berhasil, setBerhasil] = useState(false);
  const [progresUnggah, setProgresUnggah] = useState({ selesai: 0, total: 0 });

  if (!apakahBuka) return null;

  // Tutup Modal dan Reset State
  const tanganiTutup = () => {
    setDaftarBerkas([]);
    setSedangDrag(false);
    setSedangMengunggah(false);
    setBerhasil(false);
    setProgresUnggah({ selesai: 0, total: 0 });
    tutupModal();
  };

  // Tambah Banyak Berkas Tanpa Duplikasi
  const tanganiTambahBerkas = (fileList) => {
    const berkasBaru = Array.from(fileList || []);
    if (berkasBaru.length === 0) return;

    setDaftarBerkas((sebelumnya) => {
      const gabungan = [...sebelumnya];
      berkasBaru.forEach((file) => {
        const sudahAda = gabungan.some((f) => f.name === file.name && f.size === file.size);
        if (!sudahAda) {
          gabungan.push(file);
        }
      });
      return gabungan;
    });
  };

  // Hapus Satu Berkas dari Daftar
  const tanganiHapusItem = (indexTarget) => {
    setDaftarBerkas((sebelumnya) => sebelumnya.filter((_, idx) => idx !== indexTarget));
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
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      tanganiTambahBerkas(e.dataTransfer.files);
    }
  };

  // Submit Unggah Banyak Dokumen
  const tanganiSubmit = async (e) => {
    e.preventDefault();
    if (daftarBerkas.length === 0) return;

    setSedangMengunggah(true);
    setProgresUnggah({ selesai: 0, total: daftarBerkas.length });

    if (tanganiUnggahBanyak) {
      await tanganiUnggahBanyak({
        daftarBerkas: daftarBerkas,
        kategori: '',
        tanggalUpload: '',
        onProgres: (selesai, total) => {
          setProgresUnggah({ selesai, total });
        }
      });
    }

    setSedangMengunggah(false);
    setBerhasil(true);
    setTimeout(() => {
      tanganiTutup();
    }, 900);
  };

  const jumlahBerkas = daftarBerkas.length;
  const persenProgres =
    progresUnggah.total > 0
      ? Math.round((progresUnggah.selesai / progresUnggah.total) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={tanganiTutup}
    >
      {/* Container Modal Upload Banyak */}
      <div
        className="bg-white rounded-[16px] max-w-[460px] w-full px-5 py-4 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] border-[1.5px] border-[#D1D5DB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="pb-2.5 border-b border-[#E5E7EB] mb-3.5 text-center">
          <h3 className="text-[0.95rem] font-extrabold text-black uppercase tracking-normal">
            UPLOAD BANYAK DOKUMEN
          </h3>
        </div>

        {/* Tampilan State Berhasil */}
        {berhasil ? (
          <div className="text-center py-8 px-4 bg-[#E6FAF8] border border-[#A3F3EE] rounded-xl">
            <CheckCircle size={44} className="text-[#0D9488] mx-auto mb-2" />
            <h4 className="text-sm font-extrabold text-black mb-1">Berhasil Diunggah!</h4>
            <p className="text-xs text-gray-600 font-semibold">
              {jumlahBerkas} dokumen telah tersimpan ke database.
            </p>
          </div>
        ) : sedangMengunggah ? (
          /* Tampilan State Proses Upload */
          <div className="text-center py-8 px-5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl">
            <UploadCloud size={44} className="text-[#50e1d8] mx-auto mb-2 animate-bounce" />
            <h4 className="text-sm font-extrabold text-black mb-1">
              Mengunggah {progresUnggah.selesai} dari {progresUnggah.total || jumlahBerkas} Dokumen...
            </h4>
            <div className="w-full bg-[#E5E7EB] h-2 rounded-[4px] overflow-hidden mt-3 mb-2">
              <div
                className="bg-[#50e1d8] h-full transition-all duration-300"
                style={{ width: `${persenProgres}%` }}
              />
            </div>
            <p className="text-xs text-gray-600 font-semibold">
              {persenProgres}% selesai — mohon tunggu sebentar.
            </p>
          </div>
        ) : (
          /* Form Unggah Banyak Berkas */
          <form onSubmit={tanganiSubmit} className="space-y-4">
            {/* Area Drag and Drop Banyak Berkas */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[13px] font-extrabold text-black">
                  Berkas Dokumen
                </label>
                {jumlahBerkas > 0 && (
                  <span className="text-[11px] font-bold text-[#111827] bg-[#F3F4F6] border border-[#D1D5DB] px-2 py-0.5 rounded-[4px]">
                    {jumlahBerkas} berkas dipilih
                  </span>
                )}
              </div>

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
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => {
                      tanganiTambahBerkas(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <UploadCloud size={28} className="text-[#0D9488]" />
                  <span className="text-[13px] font-extrabold text-black">
                    Klik atau Seret Berkas ke Sini
                  </span>
                </label>
              </div>
            </div>

            {/* Daftar Berkas Terpilih */}
            {jumlahBerkas > 0 && (
              <div className="max-h-[170px] overflow-y-auto border border-[#D1D5DB] rounded-[6px] divide-y divide-[#E5E7EB] bg-white">
                {daftarBerkas.map((file, idx) => (
                  <div
                    key={`${file.name}-${file.size}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-[#F9FAFB]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={14} className="text-gray-500 shrink-0" />
                      <span className="font-semibold text-black truncate">{file.name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0">
                        ({file.size > 1024 * 1024
                          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                          : `${Math.max(1, Math.round(file.size / 1024))} KB`})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => tanganiHapusItem(idx)}
                      className="text-gray-400 hover:text-red-600 p-0.5 cursor-pointer shrink-0"
                      title="Hapus berkas"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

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

              {/* Tombol Upload Semua */}
              <button
                type="submit"
                disabled={jumlahBerkas === 0}
                className="w-[135px] py-1.5 text-xs font-extrabold text-[#0F172A] bg-[#50e1d8] border border-[#3CD0C7] rounded-[8px] hover:bg-[#3CD0C7] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_2px_6px_rgba(80,225,216,0.3)] cursor-pointer transition-all duration-150"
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
