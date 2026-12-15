// Service API Dokumen SmartDoc
const ALAMAT_BACKEND_API = "https://dropkick-vagueness-resupply.ngrok-free.dev";
const KUNCI_LOKAL = "smartdoc_daftar_dokumen_lokal";

// Helper Ambil Dokumen dari LocalStorage
function ambilDokumenDariLokal() {
  try {
    const dataString = localStorage.getItem(KUNCI_LOKAL);
    return dataString ? JSON.parse(dataString) : [];
  } catch (e) {
    return [];
  }
}

// Helper Simpan Dokumen Lokal
function simpanDokumenKeLokal(daftar) {
  try {
    localStorage.setItem(KUNCI_LOKAL, JSON.stringify(daftar));
  } catch (e) {
    console.error("Gagal simpan ke localStorage:", e);
  }
}

// Helper Unduh Dokumen Murni Native
export async function tanganiUnduhDokumen(dokumen) {
  if (!dokumen) return;
  const namaFile = dokumen.namaFile || 'dokumen.pdf';

  if (dokumen.berkasFileRaw instanceof File) {
    const urlBlob = URL.createObjectURL(dokumen.berkasFileRaw);
    const link = document.createElement('a');
    link.href = urlBlob;
    link.download = namaFile;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(urlBlob), 1000);
    return;
  }

  if (dokumen.urlPdf) {
    try {
      const respon = await fetch(dokumen.urlPdf, {
        headers: { "ngrok-skip-browser-warning": "69420" }
      });
      const blob = await respon.blob();
      const urlBlob = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = namaFile;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(urlBlob), 2000);
    } catch (e) {
      window.open(dokumen.urlPdf, '_blank');
    }
  }
}

// Helper Ambil URL Blob Preview PDF Tanpa Peringatan Ngrok
export async function ambilUrlPreviewPdf(dokumen) {
  if (!dokumen) return '';

  if (dokumen.berkasFileRaw instanceof File) {
    return URL.createObjectURL(dokumen.berkasFileRaw);
  }

  if (dokumen.urlPdf) {
    try {
      const respon = await fetch(dokumen.urlPdf, {
        headers: { "ngrok-skip-browser-warning": "69420" }
      });
      if (respon.ok) {
        const blob = await respon.blob();
        return URL.createObjectURL(blob);
      }
    } catch (e) {
      console.error("Gagal memuat pratinjau PDF:", e);
    }
    return dokumen.urlPdf;
  }

  return '';
}

// Helper Lihat PDF Asli di Jendela Baru
export async function tanganiLihatDokumenPdf(dokumen) {
  if (!dokumen) return;

  if (dokumen.berkasFileRaw instanceof File) {
    const urlBlob = URL.createObjectURL(dokumen.berkasFileRaw);
    window.open(urlBlob, '_blank');
    return;
  }

  if (dokumen.urlPdf) {
    try {
      const respon = await fetch(dokumen.urlPdf, {
        headers: { "ngrok-skip-browser-warning": "69420" }
      });
      const blob = await respon.blob();
      const urlBlob = URL.createObjectURL(blob);
      window.open(urlBlob, '_blank');
    } catch (e) {
      window.open(dokumen.urlPdf, '_blank');
    }
  }
}

// Fungsi Hapus Dokumen
export async function hapusDokumenLayanan(idDokumen) {
  try {
    await fetch(`${ALAMAT_BACKEND_API}/api/dokumen/${idDokumen}`, {
      method: "DELETE"
    });
  } catch (error) {
    console.error("Gagal hapus di backend:", error);
  }

  // Hapus dari LocalStorage
  const daftarLokal = ambilDokumenDariLokal();
  const daftarBaru = daftarLokal.filter(d => d.id !== idDokumen);
  simpanDokumenKeLokal(daftarBaru);

  return true;
}

// Helper Penyesuai URL
function dapatkanUrlAktif(urlPdfAsli) {
  if (!urlPdfAsli) return '';
  if (typeof urlPdfAsli === 'string' && urlPdfAsli.includes('/pdf/')) {
    const jalur = urlPdfAsli.substring(urlPdfAsli.indexOf('/pdf/'));
    return `${ALAMAT_BACKEND_API}${jalur}`;
  }
  return urlPdfAsli;
}

// Fungsi Ambil Semua Dokumen
export async function ambilSemuaDokumenLayanan() {
  try {
    const respon = await fetch(`${ALAMAT_BACKEND_API}/api/dokumen`, {
      headers: { "ngrok-skip-browser-warning": "69420" }
    });
    if (respon.ok) {
      const dataJson = await respon.json();
      if (Array.isArray(dataJson.data)) {
        const hasilFormatted = dataJson.data.map((item) => ({
          id: item.id,
          namaFile: item.nama_file,
          tipeFile: "PDF",
          ukuranFile: item.ukuran,
          tanggalUpload: item.metadata["Tanggal Surat"] || item.metadata.Tanggal || "Baru Saja",
          kategori: item.metadata["Jenis Dokumen"] || "Dokumen Umum",
          urlPdf: dapatkanUrlAktif(item.url_pdf),
          skorKecocokan: 100,
          penulis: item.metadata["Penandatangan"] || item.metadata["Instansi Pengirim"] || item.metadata["Nama Pengirim"] || "AI Engine",
          ringkasanSingkat: item.teks_ringkas,
          metadatas: item.metadata,
          ekstraksiAi: {
            ringkasanEksekutif: item.teks_ringkas,
            entitasPenting: Object.entries(item.metadata).map(([k, v]) => ({ label: k, nilai: String(v) })),
            pesertaPenyusun: [item.metadata["Nama Pengirim"] || "Internal"],
            instruksiTugas: ["Telah diindeks oleh ChromaDB."]
          }
        }));
        simpanDokumenKeLokal(hasilFormatted);
        return hasilFormatted;
      }
    }
  } catch (error) {
    console.error("Backend offline, menggunakan penyimpanan lokal:", error);
  }

  // Fallback LocalStorage
  return ambilDokumenDariLokal().map(d => ({ ...d, urlPdf: dapatkanUrlAktif(d.urlPdf) }));
}

// Fungsi Pencarian Dokumen
export async function cariDokumenLayanan(kataKunci = "") {
  if (!kataKunci.trim()) {
    return await ambilSemuaDokumenLayanan();
  }

  try {
    const respon = await fetch(`${ALAMAT_BACKEND_API}/api/pencarian?kata_kunci=${encodeURIComponent(kataKunci)}`, {
      headers: { "ngrok-skip-browser-warning": "69420" }
    });
    if (respon.ok) {
      const dataJson = await respon.json();
      if (Array.isArray(dataJson.hasil)) {
        return dataJson.hasil.map((item) => ({
          id: item.id,
          namaFile: item.nama_file,
          tipeFile: "PDF",
          ukuranFile: item.ukuran,
          tanggalUpload: item.metadata["Tanggal Surat"] || item.metadata.Tanggal || "Terbaru",
          kategori: item.metadata["Jenis Dokumen"] || "Dokumen Umum",
          urlPdf: dapatkanUrlAktif(item.url_pdf),
          skorKecocokan: item.skor_match,
          penulis: item.metadata["Penandatangan"] || item.metadata["Instansi Pengirim"] || item.metadata["Nama Pengirim"] || "AI Engine",
          ringkasanSingkat: item.teks_ringkas,
          metadatas: item.metadata,
          ekstraksiAi: {
            ringkasanEksekutif: item.teks_ringkas,
            entitasPenting: Object.entries(item.metadata).map(([k, v]) => ({ label: k, nilai: String(v) })),
            pesertaPenyusun: [item.metadata["Nama Pengirim"] || "Internal"],
            instruksiTugas: ["Hasil pencarian semantik BGE-M3."]
          }
        }));
      }
    }
  } catch (error) {
    console.error("Gagal melakukan pencarian semantik:", error);
  }

  // Fallback filter lokal berbasis kata kunci fleksibel
  const dokumenLokal = ambilDokumenDariLokal();
  const stopWords = new Set(["dan", "dengan", "atau", "pada", "untuk", "yang", "ini", "itu", "ke", "di", "dari", "terkait", "tentang", "pak", "bu", "bapak", "ibu"]);
  const petaRomawi = { "1": "i", "2": "ii", "3": "iii", "4": "iv", "i": "1", "ii": "2", "iii": "3", "iv": "4" };
  const daftarKata = kataKunci
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((k) => k.length > 0 && !stopWords.has(k));

  if (daftarKata.length === 0) {
    return dokumenLokal.map((d) => ({ ...d, urlPdf: dapatkanUrlAktif(d.urlPdf) }));
  }

  return dokumenLokal
    .map((dokumen) => {
      const nilaiMeta = dokumen.metadatas ? Object.values(dokumen.metadatas).join(" ") : "";
      const teksGabungan = `${dokumen.namaFile || ""} ${dokumen.kategori || ""} ${dokumen.penulis || ""} ${dokumen.ringkasanSingkat || ""} ${nilaiMeta}`.toLowerCase();
      let jumlahCocok = 0;
      daftarKata.forEach((kata) => {
        const kataAman = kata.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const polaKata = new RegExp(`(^|[^a-z0-9])${kataAman}([^a-z0-9]|$)`, "i");
        const varian = petaRomawi[kata];
        const polaVarian = varian ? new RegExp(`(^|[^a-z0-9])${varian}([^a-z0-9]|$)`, "i") : null;
        if (polaKata.test(teksGabungan) || (polaVarian && polaVarian.test(teksGabungan))) {
          jumlahCocok += 1;
        }
      });
      const rasio = jumlahCocok / daftarKata.length;
      const skorLokal = Math.round(rasio * 100);
      return { ...dokumen, urlPdf: dapatkanUrlAktif(dokumen.urlPdf), skorKecocokan: skorLokal, _cocok: jumlahCocok, _rasio: rasio };
    })
    .filter((d) => {
      if (daftarKata.length === 1) return d._cocok === 1;
      if (daftarKata.length <= 3) return d._rasio >= 0.5;
      return d._rasio >= 0.6;
    })
    .sort((a, b) => b._cocok - a._cocok);
}

// Helper Pemetaan Hasil Unggah Backend
function formatDokumenDariBackend(info, berkas, namaFileAlternatif, kategoriInput, tanggalInput) {
  const kategoriHasil = (kategoriInput || "").trim() || info.metadata["Jenis Dokumen"] || "Dokumen Umum";
  const tanggalHasil = (tanggalInput || "").trim() || info.metadata["Tanggal Surat"] || info.metadata.Tanggal || "Baru Saja";
  const namaPengirim = info.metadata["Penandatangan"] || info.metadata["Instansi Pengirim"] || info.metadata["Nama Pengirim"] || "User Upload";

  return {
    id: info.id,
    namaFile: namaFileAlternatif || info.nama_file,
    tipeFile: "PDF",
    ukuranFile: info.ukuran,
    tanggalUpload: tanggalHasil,
    kategori: kategoriHasil,
    urlPdf: dapatkanUrlAktif(info.url_pdf),
    berkasFileRaw: berkas || null,
    skorKecocokan: 100,
    penulis: namaPengirim,
    ringkasanSingkat: info.teks_ringkas,
    metadatas: {
      ...info.metadata,
      "Jenis Dokumen": kategoriHasil,
      "Tanggal Surat": tanggalHasil
    },
    ekstraksiAi: {
      ringkasanEksekutif: info.teks_ringkas,
      entitasPenting: Object.entries({
        ...info.metadata,
        "Jenis Dokumen": kategoriHasil,
        "Tanggal Surat": tanggalHasil
      }).map(([k, v]) => ({ label: k, nilai: String(v) })),
      pesertaPenyusun: [namaPengirim],
      instruksiTugas: ["Telah berhasil diproses oleh GLiNER & ChromaDB."]
    }
  };
}

// Fungsi Unggah Dokumen Tunggal
export async function unggahDokumenLayanan(dataInput) {
  const berkas = dataInput?.berkasFile || (dataInput instanceof File ? dataInput : null);
  const namaFileForm = dataInput?.namaFile || (berkas ? berkas.name : "dokumen.pdf");
  const kategoriInput = (dataInput?.kategori || "").trim();
  const kategoriFallback = kategoriInput || "Dokumen Umum";

  let dokumenBaruHasil = null;

  if (berkas) {
    try {
      const formulirData = new FormData();
      formulirData.append("berkas", berkas);
      formulirData.append("kategori", kategoriInput);
      formulirData.append("tanggal_upload", dataInput?.tanggalUpload || "");

      const respon = await fetch(`${ALAMAT_BACKEND_API}/api/unggah`, {
        method: "POST",
        headers: { "ngrok-skip-browser-warning": "69420" },
        body: formulirData,
      });

      if (respon.ok) {
        const dataJson = await respon.json();
        dokumenBaruHasil = formatDokumenDariBackend(
          dataJson.data,
          berkas,
          namaFileForm,
          kategoriInput,
          dataInput?.tanggalUpload
        );
      }
    } catch (error) {
      console.error("Gagal upload ke backend:", error);
    }
  }

  // Objek Simulasi Client
  if (!dokumenBaruHasil) {
    dokumenBaruHasil = {
      id: `dok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      namaFile: namaFileForm,
      tipeFile: "PDF",
      ukuranFile: berkas ? `${(berkas.size / (1024 * 1024)).toFixed(1)} MB` : "1.2 MB",
      tanggalUpload: dataInput?.tanggalUpload || "Baru Saja",
      kategori: kategoriFallback,
      urlPdf: berkas ? URL.createObjectURL(berkas) : "/dokumen/order_10889.pdf",
      berkasFileRaw: berkas,
      skorKecocokan: 100,
      penulis: "Pengguna",
      ringkasanSingkat: `Dokumen ${namaFileForm} berhasil diunggah ke sistem.`,
      metadatas: { tanggalDokumen: dataInput?.tanggalUpload || "Baru saja", jenisDokumen: kategoriFallback },
      ekstraksiAi: {
        ringkasanEksekutif: `Dokumen ${namaFileForm} siap diakses.`,
        entitasPenting: [{ label: "Jenis Dokumen", nilai: kategoriFallback }],
        pesertaPenyusun: ["User"],
        instruksiTugas: []
      }
    };
  }

  // Simpan Data Tanpa Duplikat Nama Berkas
  const daftarLokalLama = ambilDokumenDariLokal();
  const namaBaruKecil = (dokumenBaruHasil.namaFile || "").toLowerCase();
  const daftarDibarui = [
    dokumenBaruHasil,
    ...daftarLokalLama.filter(
      (d) => d.id !== dokumenBaruHasil.id && (d.namaFile || "").toLowerCase() !== namaBaruKecil
    )
  ];
  simpanDokumenKeLokal(daftarDibarui);

  return dokumenBaruHasil;
}

// Fungsi Unggah Banyak Dokumen Sekaligus
export async function unggahBanyakDokumenLayanan(dataInput) {
  const daftarBerkas = Array.isArray(dataInput?.daftarBerkas) ? dataInput.daftarBerkas : [];
  const kategoriInput = (dataInput?.kategori || "").trim();
  const tanggalInput = (dataInput?.tanggalUpload || "").trim();
  const onProgres = typeof dataInput?.onProgres === "function" ? dataInput.onProgres : null;
  const totalBerkas = daftarBerkas.length;

  if (onProgres) {
    onProgres(0, totalBerkas);
  }

  if (daftarBerkas.length <= 1) {
    const hasilTunggal = await unggahDokumenLayanan({
      namaFile: dataInput?.namaFile || (daftarBerkas[0]?.name || "dokumen.pdf"),
      kategori: kategoriInput,
      tanggalUpload: tanggalInput,
      berkasFile: daftarBerkas[0] || dataInput?.berkasFile || null
    });
    if (onProgres) {
      onProgres(totalBerkas, totalBerkas);
    }
    return [hasilTunggal];
  }

  // Kirim Berkas Secara Bertahap Agar Tidak Timeout di Tunnel
  const ukuranBatch = 5;
  const hasilSemua = [];

  for (let i = 0; i < daftarBerkas.length; i += ukuranBatch) {
    const potonganBerkas = daftarBerkas.slice(i, i + ukuranBatch);
    let batchBerhasil = false;

    try {
      const formulirData = new FormData();
      potonganBerkas.forEach((berkas) => {
        formulirData.append("berkas_banyak", berkas);
      });
      formulirData.append("kategori", kategoriInput);
      formulirData.append("tanggal_upload", tanggalInput);

      const respon = await fetch(`${ALAMAT_BACKEND_API}/api/unggah-banyak`, {
        method: "POST",
        headers: { "ngrok-skip-browser-warning": "69420" },
        body: formulirData,
      });

      if (respon.ok) {
        const dataJson = await respon.json();
        if (Array.isArray(dataJson.data) && dataJson.data.length > 0) {
          const daftarFormatted = dataJson.data.map((info, idx) =>
            formatDokumenDariBackend(
              info,
              potonganBerkas[idx] || null,
              info.nama_file,
              kategoriInput,
              tanggalInput
            )
          );
          hasilSemua.push(...daftarFormatted);
          batchBerhasil = true;
          if (onProgres) {
            onProgres(Math.min(i + potonganBerkas.length, totalBerkas), totalBerkas);
          }
        }
      }
    } catch (error) {
      console.error("Gagal upload batch ke backend, mencoba unggah berurutan:", error);
    }

    // Cadangan Unggah Berurutan Jika Batch Gagal
    if (!batchBerhasil) {
      for (let j = 0; j < potonganBerkas.length; j += 1) {
        const berkas = potonganBerkas[j];
        const hasilItem = await unggahDokumenLayanan({
          namaFile: berkas.name,
          kategori: kategoriInput,
          tanggalUpload: tanggalInput,
          berkasFile: berkas
        });
        hasilSemua.push(hasilItem);
        if (onProgres) {
          onProgres(Math.min(i + j + 1, totalBerkas), totalBerkas);
        }
      }
    }
  }

  // Simpan Seluruh Hasil ke LocalStorage Tanpa Duplikat
  const idBaru = new Set(hasilSemua.map(d => d.id));
  const namaBaruSet = new Set(hasilSemua.map(d => (d.namaFile || "").toLowerCase()));
  const daftarLokalLama = ambilDokumenDariLokal();
  const daftarDibarui = [
    ...hasilSemua,
    ...daftarLokalLama.filter(
      (d) => !idBaru.has(d.id) && !namaBaruSet.has((d.namaFile || "").toLowerCase())
    )
  ];
  simpanDokumenKeLokal(daftarDibarui);

  return hasilSemua;
}
