// Komponen Modal Detail Dokumen
import React, { useState, useEffect } from 'react';
import { X, FileText, Download, CheckSquare, Users, Building, FileCheck } from 'lucide-react';
import { tanganiUnduhDokumen, ambilUrlPreviewPdf } from '../services/layananApi';

export default function ModalDetailDokumen({ dokumen, apakahBuka, tutupModal }) {
  const [urlPreviewBlob, setUrlPreviewBlob] = useState('');

  useEffect(() => {
    let aktif = true;
    let urlSementara = '';

    const muatPreview = async () => {
      if (!apakahBuka || !dokumen) {
        setUrlPreviewBlob('');
        return;
      }
      const urlHasil = await ambilUrlPreviewPdf(dokumen);
      if (aktif) {
        urlSementara = urlHasil;
        setUrlPreviewBlob(urlHasil);
      } else if (urlHasil && urlHasil.startsWith('blob:')) {
        URL.revokeObjectURL(urlHasil);
      }
    };

    muatPreview();

    return () => {
      aktif = false;
      if (urlSementara && urlSementara.startsWith('blob:')) {
        URL.revokeObjectURL(urlSementara);
      }
    };
  }, [apakahBuka, dokumen]);

  if (!apakahBuka || !dokumen) return null;

  const ekstraksi = dokumen.ekstraksiAi || {};
  const ringkasan = ekstraksi.ringkasanEksekutif || dokumen.ringkasanSingkat || 'Ringkasan ekstraksi dokumen tidak tersedia.';
  const entitas = ekstraksi.entitasPenting || [
    { label: 'Tipe Dokumen', nilai: dokumen.kategori || 'PDF' },
    { label: 'Tanggal Upload', nilai: dokumen.tanggalUpload || '15 Agustus 2026' }
  ];
  const peserta = ekstraksi.pesertaPenyusun || [dokumen.penulis || 'Divisi Operasional'];
  const instruksi = ekstraksi.instruksiTugas || ['Dokumen telah berhasil diurai oleh sistem.'];

  const urlPdfPreview = dokumen.urlPdf || `/dokumen/${dokumen.namaFile}` || '/sample_dokumen.pdf';

  return (
    <div
      className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={tutupModal}
    >
      <div
        className="bg-white rounded-[16px] max-w-[1000px] w-full max-h-[90vh] flex flex-col shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] border-[1.5px] border-[#D1D5DB] my-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-4 px-6 bg-white border-b-[1.5px] border-[#D1D5DB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-[38px] h-[38px] rounded-[8px] bg-[#E6FAF8] text-[#0D9488] flex items-center justify-center font-extrabold text-xs border border-[#A3F3EE] shrink-0">
              PDF
            </div>
            <div>
              <h3 className="text-base font-extrabold text-black leading-tight">
                {dokumen.namaFile}
              </h3>
              <p className="text-xs text-gray-600 font-semibold">
                {dokumen.kategori} • Diunggah {dokumen.tanggalUpload}
              </p>
            </div>
          </div>
          <button
            className="text-gray-500 hover:text-black p-1 rounded-md hover:bg-gray-100 transition-all duration-150 cursor-pointer"
            onClick={tutupModal}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
          {/* Hasil Ekstraksi */}
          <div className="space-y-4.5">
            {/* Ringkasan */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
                <FileText size={15} className="text-[#0D9488]" />
                <span>Ringkasan Eksekutif</span>
              </h4>
              <div className="bg-[#F9FAFB] border-[1.5px] border-[#E5E7EB] rounded-[10px] p-3.5 text-xs text-black leading-relaxed font-semibold">
                <p>{ringkasan}</p>
              </div>
            </div>

            {/* Entitas */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
                <Building size={15} className="text-[#0D9488]" />
                <span>Entitas Teridentifikasi</span>
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                {entitas.map((item, idx) => (
                  <div key={idx} className="bg-[#F9FAFB] border-[1.5px] border-[#D1D5DB] rounded-[8px] p-2.5">
                    <span className="text-[0.7rem] text-gray-600 font-bold block">{item.label}</span>
                    <span className="text-[0.825rem] font-extrabold text-black mt-0.5 block">{item.nilai}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pihak Terlibat */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
                <Users size={15} className="text-[#0D9488]" />
                <span>Pihak Terlibat / Penyusun</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {peserta.map((nama, idx) => (
                  <span key={idx} className="bg-[#E6FAF8] text-[#0F172A] border border-[#A3F3EE] px-2.5 py-1 rounded-[6px] text-xs font-bold">
                    {nama}
                  </span>
                ))}
              </div>
            </div>

            {/* Rekomendasi */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
                <CheckSquare size={15} className="text-[#0D9488]" />
                <span>Instruksi & Tugas Rekomendasi</span>
              </h4>
              <div className="space-y-2">
                {instruksi.map((tugas, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-[#F9FAFB] border-[1.5px] border-[#D1D5DB] p-2.5 rounded-[8px] text-xs text-black font-semibold">
                    <CheckSquare size={15} className="text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{tugas}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live PDF Viewer */}
          <div className="bg-[#F9FAFB] border-[1.5px] border-[#D1D5DB] rounded-[12px] p-4 flex flex-col h-full min-h-[420px]">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-3 flex items-center justify-between pb-2 border-b border-[#E5E7EB] shrink-0">
              <div className="flex items-center gap-1.5">
                <FileCheck size={15} className="text-[#0D9488]" />
                <span>Preview Berkas PDF</span>
              </div>
              <span className="text-[0.7rem] bg-[#E6FAF8] text-[#0D9488] border border-[#A3F3EE] px-2 py-0.5 rounded-md font-extrabold">
                PDF Viewer Live
              </span>
            </h4>

            <div className="bg-white border border-[#D1D5DB] rounded-[10px] flex-1 overflow-hidden relative min-h-[350px]">
              <iframe
                src={urlPreviewBlob || urlPdfPreview}
                className="w-full h-full min-h-[350px] border-none"
                title={`Preview PDF ${dokumen.namaFile}`}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="p-3.5 px-6 bg-[#F9FAFB] border-t-[1.5px] border-[#D1D5DB] flex items-center justify-end gap-3 shrink-0">
          <button
            className="bg-[#F3F4F6] text-[#111827] border-[1.5px] border-[#D1D5DB] hover:bg-[#E5E7EB] px-4 py-2 rounded-[8px] font-extrabold text-xs cursor-pointer transition-colors duration-150"
            onClick={tutupModal}
          >
            Tutup
          </button>
          <button
            className="bg-[#50e1d8] hover:bg-[#3CD0C7] text-[#0F172A] border-[1.5px] border-[#3CD0C7] px-4.5 py-2 rounded-[8px] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-[0_2px_6px_rgba(80,225,216,0.3)] transition-all duration-150"
            onClick={() => tanganiUnduhDokumen(dokumen)}
          >
            <Download size={14} />
            <span>Unduh Laporan Ekstraksi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
