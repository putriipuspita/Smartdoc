// Komponen Utama Aplikasi SmartDoc
import React, { useState, useEffect } from 'react';
import Navigasi from './components/Navigasi';
import PencarianUtama from './components/PencarianUtama';
import TabelDokumenUtama from './components/TabelDokumenUtama';
import HasilPencarianDokumen from './components/HasilPencarianDokumen';
import ModalDetailDokumen from './components/ModalDetailDokumen';
import ModalUnggah from './components/ModalUnggah';
import ModalUnggahBanyak from './components/ModalUnggahBanyak';
import { cariDokumenLayanan, unggahDokumenLayanan, unggahBanyakDokumenLayanan, ambilSemuaDokumenLayanan, hapusDokumenLayanan } from './services/layananApi';

export default function App() {
  const [daftarDokumen, setDaftarDokumen] = useState([]);
  const [dokumenDetailTerpilih, setDokumenDetailTerpilih] = useState(null);
  const [modalDetailTerbuka, setModalDetailTerbuka] = useState(false);
  const [modalUnggahTerbuka, setModalUnggahTerbuka] = useState(false);
  const [modalUnggahBanyakTerbuka, setModalUnggahBanyakTerbuka] = useState(false);
  const [kataKunciPencarian, setKataKunciPencarian] = useState('');
  const [sedangMemuat, setSedangMemuat] = useState(false);
  const [sedangMencari, setSedangMencari] = useState(false);

  useEffect(() => {
    muatDataAwal();
  }, []);

  const muatDataAwal = async () => {
    setSedangMemuat(true);
    const hasil = await ambilSemuaDokumenLayanan();
    setDaftarDokumen(hasil);
    setSedangMemuat(false);
  };

  const tanganiPencarian = async (kataKunci) => {
    setSedangMemuat(true);
    const pencarianAktif = kataKunci.trim().length > 0;
    setSedangMencari(pencarianAktif);
    const hasil = await cariDokumenLayanan(kataKunci);
    setDaftarDokumen(hasil);
    setSedangMemuat(false);
  };

  const resetPencarian = async () => {
    setKataKunciPencarian('');
    setSedangMencari(false);
    await muatDataAwal();
  };

  const bukaDetailDokumen = (dokumen) => {
    setDokumenDetailTerpilih(dokumen);
    setModalDetailTerbuka(true);
  };

  // Fungsi Hapus Instan Optimis
  const tanganiHapusDokumen = (idDokumen) => {
    // Hapus tampilan di tabel seketika
    setDaftarDokumen((sebelumnya) => sebelumnya.filter((d) => d.id !== idDokumen));

    // Pembersihan di backend dan penyimpanan lokal
    hapusDokumenLayanan(idDokumen);
  };

  // Fungsi Unggah Dokumen Satuan
  const tanganiUnggahBerka = async (dataForm) => {
    setSedangMemuat(true);
    await unggahDokumenLayanan(dataForm);
    const daftarTerbaru = await ambilSemuaDokumenLayanan();
    setDaftarDokumen(daftarTerbaru);
    setKataKunciPencarian('');
    setSedangMencari(false);
    setSedangMemuat(false);
  };

  // Fungsi Unggah Banyak Dokumen Sekaligus
  const tanganiUnggahBanyak = async (dataForm) => {
    setSedangMemuat(true);
    await unggahBanyakDokumenLayanan(dataForm);
    const daftarTerbaru = await ambilSemuaDokumenLayanan();
    setDaftarDokumen(daftarTerbaru);
    setKataKunciPencarian('');
    setSedangMencari(false);
    setSedangMemuat(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      {/* Navigasi Header */}
      <Navigasi
        bukaModalUnggah={() => setModalUnggahTerbuka(true)}
        bukaModalUnggahBanyak={() => setModalUnggahBanyakTerbuka(true)}
        totalDokumen={daftarDokumen.length}
        resetPencarian={resetPencarian}
      />

      {/* Konten Utama */}
      <main className="max-w-[1260px] w-full mx-auto px-8 py-8 flex-1">
        {/* Search Bar */}
        <PencarianUtama
          kataKunciPencarian={kataKunciPencarian}
          setKataKunciPencarian={setKataKunciPencarian}
          tanganiPencarian={tanganiPencarian}
          resetPencarian={resetPencarian}
        />

        {/* Tampilan Utama */}
        {sedangMencari ? (
          <HasilPencarianDokumen
            daftarDokumen={daftarDokumen}
            bukaDetailDokumen={bukaDetailDokumen}
            sedangMemuat={sedangMemuat}
            resetPencarian={resetPencarian}
            kataKunci={kataKunciPencarian}
          />
        ) : (
          <TabelDokumenUtama
            daftarDokumen={daftarDokumen}
            bukaDetailDokumen={bukaDetailDokumen}
            sedangMemuat={sedangMemuat}
            tanganiHapusDokumen={tanganiHapusDokumen}
          />
        )}
      </main>

      {/* Modal Detail */}
      <ModalDetailDokumen
        dokumen={dokumenDetailTerpilih}
        apakahBuka={modalDetailTerbuka}
        tutupModal={() => setModalDetailTerbuka(false)}
      />

      {/* Modal Unggah Satuan */}
      <ModalUnggah
        apakahBuka={modalUnggahTerbuka}
        tutupModal={() => setModalUnggahTerbuka(false)}
        tanganiUnggahBerka={tanganiUnggahBerka}
      />

      {/* Modal Unggah Banyak */}
      <ModalUnggahBanyak
        apakahBuka={modalUnggahBanyakTerbuka}
        tutupModal={() => setModalUnggahBanyakTerbuka(false)}
        tanganiUnggahBanyak={tanganiUnggahBanyak}
      />
    </div>
  );
}
