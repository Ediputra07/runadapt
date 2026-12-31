# Melaporkan masalah keamanan

Jika menemukan akses silang akun, token yang bocor, data check-in terbuka, atau masalah pada artefak deployment, **hentikan pengujian segera setelah gejalanya terkonfirmasi**. Gunakan hanya akun uji milikmu.

## Kanal privat

1. Gunakan [Report a vulnerability](https://github.com/Ediputra07/runadapt/security/advisories/new) di GitHub. Pemelihara dan pelapor dapat membahas bukti lewat advisori privat.
2. Jika formulir gagal dimuat, hubungi pemilik melalui kanal privat tim. Jika belum punya kanal privat, minta cara menghubungi tim tanpa menyertakan rincian teknis.
3. Sertakan revisi atau tanggal, lingkungan, dampak, langkah minimal dengan data sintetis, serta hasil aktual dan harapan. Hilangkan alamat jaringan lab, kredensial, token, isi database dan identitas. Jangan mengirim arsip database, isi lingkungan atau respons autentikasi lengkap.

## Tindak lanjut tim

- Pemelihara menilai laporan pada versi terbaru di `main` dan versi lab yang masih digunakan. Target awal tim adalah mengonfirmasi penerimaan dalam tiga hari kerja. Jika akses pengguna terancam, segera beri tahu pengelola layanan melalui jalur privat.
- Bila kunci atau token terpapar, pemilik layanan mencabut atau merotasinya dahulu, memeriksa log akses, lalu memperbarui layanan terkait. Koordinasikan rotasi kunci aplikasi di kedua instance supaya data terenkripsi tetap dapat dibaca. Menghapus file dari riwayat Git saja tidak membatalkan akses.
- Reproduksi di laptop dengan data buatan. Tambah tes regresi, lakukan review privat dan verifikasi perbaikan sebelum menerbitkan rincian. Sepakati waktu publikasi dengan pelapor.

## Lingkungan yang didukung

Tim memprioritaskan revisi `main` dan deployment lab aktif. Sertakan commit atau tanggal bukti untuk membedakan keduanya. Layanan lab memakai HTTP pada jaringan terbatas. Gunakan akun demo dan hindari input pribadi. Sebelum akses publik, tinjau TLS, proxy tepercaya, pembatasan permintaan, token dan konfigurasi debug.

Akses VM berada pada operator lab. Migrasi hanya dilakukan pemilik database dari laptop. Lihat [panduan operasi](docs/deploy/runbook.md) dan [pemulihan database](docs/database/backup.md).
