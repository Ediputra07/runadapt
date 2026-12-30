# RunAdapt - konteks untuk AI agent

Baca file ini, lalu `docs/STATUS.md`, sebelum mengerjakan apa pun.

## Proyek
Pelatih lari adaptif berbasis web. Proyek akhir Cloud Computing, Kelompok 3, SI UTM.
Bukan alat medis.

| Nama | Peran | Folder |
|---|---|---|
| Edi | Backend/API Lead | `backend/` |
| Adimas | Frontend | `frontend/` |
| Farhan | Database | `backend/database/` dan `docs/database/` |
| Alan | Cloud/DevOps | `deploy/` |
| Jihar | System Analyst & QA | `docs/` |

## Arsitektur yang berlaku
Browser -> VM-frontend (Nginx, container; `/api/` diteruskan) -> VM-backend (Nginx LB -> app1, app2) -> PostgreSQL di Supabase.
- VM VirtualBox di PC lab. VM-backend hanya di jaringan host-only.
- Backend: Laravel + Sanctum, PHP 8.4, Docker Compose.
- Konfigurasi aktif ada di deploy/vm-frontend dan deploy/vm-backend. Diagram di docs/deploy menjelaskan peran Supabase.

## Sumber kebenaran
| Topik | File |
|---|---|
| Endpoint, validasi, aturan R1-R4 | `docs/api/README.md` |
| Routes | `backend/routes/api.php` |
| Deploy | `deploy/vm-backend/README.md`, `deploy/vm-frontend/README.md` |
| Aturan Git | `CONTRIBUTING.md` |
| Status dan pekerjaan berikutnya | `docs/STATUS.md` |

Kalau dokumen bertentangan dengan kode di `main`, kode yang berlaku. Laporkan bedanya.
SRS di Drive masih v0.1 (Strava dan admin masih Must) dan belum sesuai MVP.

## Lingkup MVP
Masuk: daftar/login/logout, onboarding (jalur, level, sesi per minggu), rencana dari template,
catat lari manual, check-in harian, mesin adaptasi 4 aturan, dasbor ringkas.
Di luar: Strava, verifikasi email, reset kata sandi, panel admin, PAR-Q, trail, grafik tren.

## Aturan keras
- Jangan commit `.env` atau menulis password/APP_KEY di file mana pun.
- Jangan jalankan `migrate` di VM. Database dipakai bersama; migrasi hanya dari laptop.
- Jangan push langsung ke `main`. Branch, PR, 1 approval, squash merge.
- Angka di `config/adaptation.php` dan `config/plan_templates.php` masih placeholder.
- Jangan menandai tugas selesai tanpa bukti uji. Jangan mengarang hasil.

## Gaya kerja
Bahasa Indonesia, singkat, langkah demi langkah. Konfirmasi dulu sebelum mengubah atau
mengeksekusi. Koreksi kalau asumsi pengguna keliru.

## Akhir sesi
Perbarui `docs/STATUS.md`.
