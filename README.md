# RunAdapt

**Pelatih lari adaptif berbasis web.** Aplikasi SPA yang menyusun rencana latihan lari sesuai tujuan dan level pengguna, lalu menyesuaikan sesi berikutnya dari data lari dan check-in harian.

Proyek akhir mata kuliah **Cloud Computing** · Kelompok 3 · Sistem Informasi, Universitas Trunojoyo Madura

> Deployment lab memakai dua VM VirtualBox dan PostgreSQL di Supabase.
> Dibuat untuk keperluan akademik, **bukan alat medis**.

---

## Daftar isi

- [Tim](#tim)
- [Persyaratan proyek](#persyaratan-proyek)
- [Arsitektur](#arsitektur)
- [Struktur repository](#struktur-repository)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Kontribusi](#kontribusi)
- [Tautan](#tautan)

## Tim

| Nama | Peran | Area |
|---|---|---|
| Edi | Backend/API Lead | `backend/` |
| Adimas | Frontend Developer | `frontend/` |
| Farhan | Database Engineer | `backend/database/` dan `docs/database/` |
| Alan | Cloud/DevOps Engineer | `deploy/` |
| Jihar | System Analyst & QA Lead | `docs/` |

## Persyaratan proyek

| Kriteria | Implementasi dan bukti |
|---|---|
| SPA dengan database | Dasbor Next.js memanggil [API Laravel](docs/api/README.md). API menyimpan hasil latihan di PostgreSQL. |
| Frontend dan backend terpisah | [Dua VM di VirtualBox](docs/deploy/arsitektur.md) berkomunikasi melalui jaringan host-only. |
| Dua instance dalam container | [Hasil pengujian](docs/qa/bukti-load-balancing.md) menunjukkan app2 melayani 10 dari 10 permintaan health ketika app1 dihentikan. |
| Database terpisah | Rancangan awal meminta VM database dengan container. Menurut tim, dosen mengizinkan PostgreSQL terkelola di Supabase sebagai alternatif. Lihat [ERD](docs/database/README.md) dan [panduan backup](docs/database/backup.md). |
| Pengujian aplikasi | [Bukti di lab](docs/bukti-uji/infra/README.md) dan [skenario R1–R4](docs/qa/skenario-adaptasi.md). |

## Arsitektur

Browser menjalankan SPA Next.js dari Nginx di VM-frontend. Permintaan `/api/` diteruskan melalui jaringan host-only ke Nginx di VM-backend. Load balancer membagi permintaan ke dua container Laravel yang memakai PostgreSQL di Supabase.

[Diagram dan konfigurasi deployment](docs/deploy/arsitektur.md) dan [panduan operasi lab](docs/deploy/runbook.md)

## Struktur repository

```
.
├── frontend/              SPA Next.js
├── backend/               API Laravel dan Dockerfile
│   └── database/           migrasi, factory dan seeder
├── deploy/
│   ├── vm-frontend/        Nginx untuk SPA dan proxy API
│   ├── vm-backend/         Nginx dan dua instance Laravel
│   └── scripts/            skrip backup PostgreSQL
├── docs/
│   ├── database/           ERD dan panduan pemulihan
│   ├── deploy/             arsitektur dan panduan operasi
│   ├── bukti-uji/          tangkapan layar yang sudah disamarkan
│   └── qa/                 skenario uji dan panduan demo
├── .github/               template issue/PR, CODEOWNERS, workflow
├── .env.example           daftar variabel lingkungan (tanpa nilai rahasia)
└── CONTRIBUTING.md        aturan kerja tim
```

## Menjalankan secara lokal

Siapkan PHP dengan ekstensi PDO SQLite, Composer, Node.js dan npm. Periksa [versi PHP dari Composer](backend/composer.json) dan [dependensi frontend](frontend/package.json). Contoh di bawah memakai Git Bash dari root repo.

**Terminal pertama, API.** Siapkan hanya basis data SQLite lokal milik pengembang.

```bash
cd backend
composer install
test -f .env || cp .env.example .env
test -f database/database.sqlite || touch database/database.sqlite
```

Pastikan koneksi di lingkungan lokal memakai SQLite dan mengarah ke berkas tersebut. Jika kunci aplikasi lokal belum ada, ikuti panduan Laravel untuk membuatnya. Periksa koneksi sebelum menjalankan perintah berikut di laptop. Jangan menjalankan migrasi di VM lab.

```bash
php artisan migrate --database=sqlite
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal kedua, SPA.** Jalankan dari root repo.

```bash
cd frontend
npm ci
npm run dev
```

Buka http://localhost:3000 dan periksa http://127.0.0.1:8000/api/health. Saat pengembangan, Next.js meneruskan panggilan /api/ ke Laravel lokal. Panduan deployment tersedia untuk [VM-frontend](deploy/vm-frontend/README.md) dan [VM-backend](deploy/vm-backend/README.md).

## Kontribusi

Baca **[CONTRIBUTING.md](CONTRIBUTING.md)** sebelum mulai. Ringkasnya:

1. Ambil tugas dari **GitHub Projects**, atau buat issue baru
2. Buat branch dari `main`: `feat/…`, `fix/…`, `docs/…`, `chore/…`
3. Buka pull request, minta 1 review, lalu **squash and merge**

## Tautan

- [Kontrak REST API dan koleksi Postman](docs/api/README.md)
- [Diagram basis data](docs/database/README.md)
- [Panduan demo adaptasi](docs/qa/demo-adaptasi.md)
- [Bukti pembagian beban dan pemulihan](docs/qa/bukti-load-balancing.md)
