# RunAdapt

[![CI](https://github.com/Ediputra07/runadapt/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ediputra07/runadapt/actions/workflows/ci.yml)

Pelatih lari adaptif berbasis web. Pelari memilih jalur, level, dan jumlah sesi per minggu. RunAdapt menyusun jadwal dari templat lalu menyesuaikannya berdasarkan check-in dan catatan lari. Misalnya, saat aturan nyeri terpenuhi, sesi berikutnya berubah menjadi istirahat dan pelari bisa membaca alasannya.

Proyek akhir mata kuliah **Cloud Computing** · Kelompok 3 · Sistem Informasi, Universitas Trunojoyo Madura. Angka latihan dalam [konfigurasi adaptasi](backend/config/adaptation.php) dan [templat rencana](backend/config/plan_templates.php) masih sementara. Aplikasi ini bukan alat medis.

[Mulai di laptop](#mulai-di-laptop) · [Arsitektur](#arsitektur) · [Panduan operasi](docs/deploy/runbook.md) · [Kontribusi](CONTRIBUTING.md) · [Keamanan](SECURITY.md)

## Mulai di laptop

Gunakan dua terminal di root repo, PHP 8.4 dengan PDO SQLite, Composer 2, Node.js 24 dan npm. Cek juga ekstensi PHP dengan `composer check-platform-reqs` sesudah instalasi. Untuk Windows, contoh perintah memakai Git Bash. Buat clone baru bila checkout lama memakai koneksi ke database tim.

```bash
git clone https://github.com/Ediputra07/runadapt.git
cd runadapt
```

**Terminal 1 — API.** Pasang dependensi dan buat file lokal hanya bila belum ada.

```bash
cd backend
composer install --prefer-dist --no-interaction
test -f .env || cp .env.example .env
test -f database/database.sqlite || touch database/database.sqlite
```

Pada instalasi baru, jalankan `php artisan key:generate` sekali dari folder backend. Pertahankan kunci yang sudah dipakai. Simpan konfigurasi privat di laptop. Pastikan koneksi efektif memakai SQLite lokal, tanpa URL database eksternal. Jika sebelumnya memakai konfigurasi lab, ikuti [pemeriksaan backend](backend/README.md#koneksi-lokal) dahulu.

```bash
php artisan migrate --database=sqlite
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal 2 — SPA.** Kembali ke root repo di terminal baru.

```bash
cd frontend
npm ci
npm run dev
```

Buka [RunAdapt lokal](http://localhost:3000), buat akun uji, isi profil dan buka rencana. Periksa [health melalui frontend](http://localhost:3000/api/health). Harapkan HTTP 200 dan `database: "ok"`. Jika gagal, bandingkan dengan [health langsung ke API](http://127.0.0.1:8000/api/health). Status HTTP saja belum memastikan koneksi database sehat.

## Arsitektur

![Diagram alur permintaan dari browser ke dua VM lab dan Supabase](docs/deploy/arsitektur.png)

- **VM-frontend** menjalankan Nginx dalam container. Nginx menyajikan SPA Next.js hasil ekspor statis serta meneruskan permintaan `/api/` ke VM-backend melalui jaringan host-only.
- **VM-backend** menjalankan Nginx sebagai penyeimbang beban serta dua container Laravel, `app1` dan `app2`. Laravel Sanctum memvalidasi token untuk endpoint yang dilindungi.
- **Database** memakai PostgreSQL terkelola di Supabase. Rancangan awal mensyaratkan database dalam container pada VM tersendiri. Menurut tim, dosen mengizinkan Supabase sebagai alternatif. Kedua VM aplikasi tetap berbagi satu PC fisik.

[Diagram dan konfigurasi deployment](docs/deploy/arsitektur.md) menjelaskan jaringan dan batas pengujian. Ketika tim menghentikan app1 pada uji lab, app2 menjawab 10 dari 10 permintaan health. Lihat [bukti uji dan pemulihan](docs/bukti-uji/infra/README.md).

## Peta repo

| Keperluan | Mulai di sini |
|---|---|
| Mengubah menu dan memeriksa navigasi SPA | [Frontend](frontend/README.md) |
| Menjalankan tes Laravel atau menelusuri endpoint | [Backend](backend/README.md) dan [kontrak API](docs/api/README.md) |
| Memahami empat aturan latihan | [Skenario adaptasi](docs/qa/skenario-adaptasi.md) dan [panduan demo](docs/qa/demo-adaptasi.md) |
| Memeriksa tabel atau memulihkan arsip | [ERD](docs/database/README.md) dan [prosedur pemulihan](docs/database/backup.md) |
| Menyiapkan lab | [VM-frontend](deploy/vm-frontend/README.md), [VM-backend](deploy/vm-backend/README.md) dan [runbook](docs/deploy/runbook.md) |
| Meninjau perubahan | [Panduan kontribusi](CONTRIBUTING.md), [pemeliharaan](docs/PEMELIHARAAN.md) dan [status](docs/STATUS.md) |

## Tim dan tanggung jawab

| Nama | Peran | Area |
|---|---|---|
| Edi | Backend/API Lead | `backend/` |
| Adimas | Frontend Developer | `frontend/` |
| Farhan | Database Engineer | `backend/database/` dan `docs/database/` |
| Alan | Cloud/DevOps Engineer | `deploy/` |
| Jihar | System Analyst & QA Lead | `docs/` |

Baca [kode etik](CODE_OF_CONDUCT.md) sebelum berkolaborasi. Gunakan [jalur laporan privat](SECURITY.md) untuk kerentanan. Lihat [status lisensi dan aset](LICENSE.md) sebelum menggunakan ulang materi.
