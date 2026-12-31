# API RunAdapt

Laravel menyediakan REST API untuk SPA di `frontend/`. Mulai dari [setup laptop](../README.md#mulai-di-laptop). Jalankan perintah berikut di folder `backend/`. PHP lokal memerlukan ekstensi SQLite untuk tes dan PostgreSQL untuk integrasi yang sudah disetujui. Periksa versi dengan `php -v` dan `composer check-platform-reqs`.

## Koneksi lokal

1. Pada clone bersih, pasang dependensi dari `composer.lock`. Pastikan file lingkungan mengarah ke SQLite milikmu. Jika memakai nama database eksplisit, gunakan path absolut menuju `backend/database/database.sqlite`.
2. Periksa apakah terminal mewarisi pengaturan database lain. URL koneksi di `DB_URL` dapat mengubah tujuan meskipun nama koneksinya sqlite. Hapus pengaturan eksternal hanya di sesi lokal khusus pengembangan. Jangan mencetak nilai koneksi ke log.
3. Jika ada konfigurasi lama yang di-cache, bersihkan melalui `php artisan config:clear` di laptop. Gunakan `php artisan about --only=environment` untuk memeriksa lingkungan. Hentikan proses bila alamat tujuan belum jelas.
4. Setelah memastikan koneksi lokal, ikuti langkah migrasi dan penyajian pada README utama. Buat akun baru lewat SPA. Data demo bersifat opsional. Baca [dampak seeder](../docs/qa/demo-adaptasi.md) sebelum memilih akun.

## Pengujian

Di laptop, dari direktori backend yang bersih:

```bash
composer validate --strict --no-check-publish
composer install --prefer-dist --no-interaction
composer audit --locked
php vendor/bin/phpunit
```

[Konfigurasi PHPUnit](phpunit.xml) memakai SQLite dalam memori. Jalankan pengujian di shell khusus tanpa konfigurasi database eksternal, tanpa cache konfigurasi lab dan tanpa koneksi Supabase. Kelas dasar tes memeriksa koneksi efektif sebelum Laravel menyegarkan skema dan membuat kunci sementara dalam memori selama tes. Gunakan `php vendor/bin/phpunit --filter AccessTokenTest` untuk memeriksa perilaku Sanctum. Untuk perubahan aturan, jalankan seluruh suite dan cocokkan hasil dengan [skenario uji](../docs/qa/skenario-adaptasi.md).

## Menelusuri permintaan

| Pertanyaan | Lokasi awal |
|---|---|
| Bagaimana masukan diperiksa? | [Rute](routes/api.php) dan [controller](app/Http/Controllers/) |
| Siapa yang berhak mengakses satu sesi? | [Pengujian kontrak aktivitas](tests/Feature/ActivityContractTest.php) dan filter pemilik pada controller |
| Apa yang mengubah target sesi? | [Aturan](app/Services/AdaptationRules.php), [penyimpanan](app/Services/AdaptationService.php) dan [konfigurasi](config/adaptation.php) |
| Bagaimana memeriksa hasil lewat HTTP? | [Contoh API dan panduan Postman](../docs/api/README.md) |

`GET /api/health` menampilkan instance dan hasil pemeriksaan database. Respons dengan `database: "error"` memerlukan diagnosis meskipun status HTTP 200. Periksa kedua instance sesuai [runbook](../docs/deploy/runbook.md).

Untuk rilis, baca [prosedur backend lab](../deploy/vm-backend/README.md). Pemilik database mengelola migrasi bersama melalui laptop. Container aplikasi menjalankan versi yang sama di belakang Nginx.
