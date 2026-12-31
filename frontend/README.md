# SPA RunAdapt

Aplikasi Next.js App Router menggunakan React dan TypeScript. Pelari dapat melihat jadwal, mengisi check-in, mencatat lari dan memeriksa perubahan program.

## Pengembangan

Gunakan Node.js 24 dan npm dengan [package-lock.json](package-lock.json). Jalankan API lokal terlebih dahulu sesuai [panduan utama](../README.md#mulai-di-laptop). Dari direktori `frontend/`:

```bash
npm ci
npm run dev
```

Buka http://localhost:3000. Dalam mode pengembangan, [konfigurasi Next.js](next.config.ts) meneruskan `/api/` ke http://127.0.0.1:8000. Sesuaikan target saat menjalankan server pengembangan bila port Laravel berbeda. Klien mengirim permintaan relatif melalui [modul API](src/lib/api.ts). Jangan memasukkan rahasia ke variabel yang dikirim ke peramban.

## Pemeriksaan produksi

```bash
npm run lint
npm run build
npm run test:export
```

Build membuat ekspor statis di `out/`. Skrip sesudah build menyiapkan berkas data halaman yang diminta Next Link. Tes ekspor membaca hasil build, sehingga perubahan sumber memerlukan build ulang. Di lab, Nginx menyajikan hasil ekspor dan meneruskan panggilan API. Ikuti [panduan VM-frontend](../deploy/vm-frontend/README.md).

## Cek navigasi dan tampilan

1. Muat ulang Dasbor satu kali dengan **Network → Preserve log → Doc** aktif. Pindah ke Rencana lalu Check-in lewat menu. Pastikan tampilan berubah dan hanya dokumen awal tercatat.
2. Buka URL Check-in di tab baru. Uji pemuatan langsung terpisah. Pada ekspor statis, pastikan respons data navigasi berisi data halaman dan aset yang hilang memberi 404.
3. Periksa tampilan sempit, fokus keyboard, teks pesan validasi dan akses tombol dari bagian bawah layar. Pakai data sintetis. Coba 601 menit lalu perbaiki menjadi 600 menit.
4. Jika API lambat, lihat respons health serta koneksi database sebelum mengulang aksi simpan. Catat hasil pertama dan hasil uji ulang secara terpisah.

Sebelum memperbarui Next.js, periksa [instruksi folder](AGENTS.md), dokumentasi lokal versi terpasang dan perubahan skrip ekspor. Simpan screenshot yang sudah disensor sesuai [panduan kontribusi](../CONTRIBUTING.md).
