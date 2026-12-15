// Komponen Hasil Pencarian dan Detail Dokumen
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Download, Eye } from 'lucide-react';
import KartuDokumen from './KartuDokumen';
import { tanganiUnduhDokumen, tanganiLihatDokumenPdf, ambilUrlPreviewPdf } from '../services/layananApi';

export default function HasilPencarianDokumen({
  daftarDokumen = [],
  sedangMemuat = false,
  resetPencarian,
  kataKunci = ''
}) {
  // State dokumen terpilih dan URL pratinjau PDF
  const [dokumenDetail, setDokumenDetail] = useState(null);
  const [urlPreviewBlob, setUrlPreviewBlob] = useState('');
  const [sedangMuatPreview, setSedangMuatPreview] = useState(false);
  const totalDokumen = daftarDokumen.length;

  // Muat PDF via fetch agar bebas layar peringatan ngrok
  useEffect(() => {
    let aktif = true;
    let urlSementara = '';

    const muatPreview = async () => {
      if (!dokumenDetail) {
        setUrlPreviewBlob('');
        return;
      }
      setSedangMuatPreview(true);
      const urlHasil = await ambilUrlPreviewPdf(dokumenDetail);
      if (aktif) {
        urlSementara = urlHasil;
        setUrlPreviewBlob(urlHasil);
        setSedangMuatPreview(false);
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
  }, [dokumenDetail]);

  // Render Tampilan Workspace Detail Dokumen (saat kartu diklik)
  if (dokumenDetail) {
    const namaFile = dokumenDetail.namaFile || 'order_10889.pdf';
    const targetUrl = dokumenDetail.urlPdf || '/dokumen/order_10889.pdf';

    // Pemetaan informasi metadata hasil ekstraksi dokumen
    const meta = dokumenDetail.metadatas || {};
    const punyaTanggalSurat = Boolean(meta['Tanggal Surat']);
    const entitasArray = Object.entries(meta).filter(([label, nilai]) => {
      if (label === 'Tanggal' && (punyaTanggalSurat || String(nilai).trim().toLowerCase() === 'baru')) {
        return false;
      }
      return true;
    });

    const daftarInformasiDokumen = entitasArray.length > 0
      ? entitasArray.map(([label, nilai], index) => ({
          id: `meta-${index}`,
          label: label,
          nilai: String(nilai || '-'),
          multiline: String(nilai).length > 60
        }))
      : [
          { id: 'jenis', label: 'Jenis Dokumen', nilai: dokumenDetail.kategori || 'Dokumen Resmi' },
          { id: 'tanggal', label: 'Tanggal Surat', nilai: dokumenDetail.tanggalUpload || '-' }
        ];

    return (
      <div className="w-full animate-in fade-in duration-200">
        {/* Kotak Utama Workspace Detail */}
        <div className="bg-white border-[1.5px] border-[#D1D5DB] rounded-[16px] p-6 shadow-sm space-y-6">

          {/* Header Workspace Detail */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] gap-4 flex-wrap">
            {/* Judul Nama Dokumen */}
            <h2 className="text-base font-extrabold text-black truncate min-w-0">
              {namaFile}
            </h2>

            {/* Kelompok 3 Tombol Aksi (Kembali, Buka Penuh, Unduh) */}
            <div className="flex items-center gap-2.5 ml-auto shrink-0">
              {/* Tombol Kembali */}
              <button
                onClick={() => setDokumenDetail(null)}
                className="bg-[#E6FAF8] hover:bg-[#50e1d8] text-[#0F172A] border border-[#A3F3EE] hover:border-[#50e1d8] px-3.5 py-1.5 rounded-[8px] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-150"
              >
                <ArrowLeft size={15} />
                <span>Kembali</span>
              </button>

              {/* Tombol Buka Penuh (Tab Baru) */}
              <button
                onClick={() => tanganiLihatDokumenPdf(dokumenDetail)}
                className="bg-[#E6FAF8] hover:bg-[#50e1d8] text-[#0F172A] border border-[#A3F3EE] hover:border-[#50e1d8] px-3.5 py-1.5 rounded-[8px] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-150"
                title="Buka PDF Fullscreen di Tab Baru"
              >
                <Eye size={15} />
                <span>Buka Penuh</span>
              </button>

              {/* Tombol Unduh PDF Direct */}
              <button
                onClick={() => tanganiUnduhDokumen(dokumenDetail)}
                className="bg-[#E6FAF8] hover:bg-[#50e1d8] text-[#0F172A] border border-[#A3F3EE] hover:border-[#50e1d8] px-3.5 py-1.5 rounded-[8px] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-150"
                title="Unduh Berkas PDF Direct"
              >
                <Download size={15} />
                <span>Unduh</span>
              </button>
            </div>
          </div>

          {/* Grid Content Workspace Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

            {/* Live Preview PDF */}
            <div className="lg:col-span-7 bg-gray-100 border border-[#D1D5DB] rounded-[12px] overflow-hidden min-h-[600px] flex items-center justify-center">
              {sedangMuatPreview ? (
                <p className="text-xs font-semibold text-gray-500">Memuat pratinjau dokumen...</p>
              ) : (
                <iframe
                  src={urlPreviewBlob || targetUrl}
                  className="w-full h-full min-h-[600px] border-none rounded-[12px]"
                  title={`Preview ${namaFile}`}
                />
              )}
            </div>

            {/* Tabel Informasi Dokumen (Kolom Kanan) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-base font-extrabold text-black">
                  Informasi Dokumen
                </h3>
              </div>

              {/* Data Key-Value Informasi Dokumen */}
              <div className="space-y-3 font-semibold text-[13.5px] text-black">
                {daftarInformasiDokumen.map((item) => (
                  <div
                    key={item.id}
                    className={`grid grid-cols-12 ${item.multiline ? 'items-start pt-1' : 'items-baseline'} gap-1`}
                  >
                    <span className="col-span-4">{item.label}</span>
                    <span className="col-span-1 text-center font-bold">:</span>
                    <span className={`col-span-7 ${item.tebal ? 'font-extrabold' : ''} ${item.multiline ? 'leading-relaxed' : ''}`}>
                      {item.nilai}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    );
  }

  // Render Tampilan Grid Hasil Pencarian (saat belum ada kartu yang diklik)
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-200">
      {/* Teks Jumlah Dokumen */}
      <div className="px-1">
        <p className="text-sm font-bold text-black">
          Ditemukan {totalDokumen} dokumen
        </p>
      </div>

      {/* Grid 2 Kolom Kartu Hasil Pencarian */}
      {sedangMemuat ? (
        <div className="text-center py-16 border border-dashed border-[#D1D5DB] rounded-[16px] text-gray-500 text-xs bg-white">
          <p>Menganalisis pencarian semantik NLP...</p>
        </div>
      ) : totalDokumen === 0 ? (
        <div className="text-center py-16 border border-dashed border-[#D1D5DB] rounded-[16px] text-gray-500 text-xs bg-white">
          <p>Tidak ada dokumen yang sesuai dengan kata kunci "{kataKunci}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {daftarDokumen.map((dok) => (
            <KartuDokumen
              key={dok.id}
              dokumen={dok}
              pilihDokumen={(d) => setDokumenDetail(d)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
