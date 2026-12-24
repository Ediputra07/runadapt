# Status RunAdapt

Terakhir diperbarui: 24 Desember 2026

## Selesai (di main)
- Backend: auth, profil, rencana, lari, check-in, adaptasi R1-R4, dasbor, rate limiter.
- Frontend Next.js (PR #32): daftar/login, onboarding, rencana, check-in.

## Belum
- [ ] Deploy main ke VM-backend, jalankan koleksi "RunAdapt API" di "RunAdapt - VM lab".
- [ ] Putuskan cara deploy Next.js di VM-frontend (butuh server Node atau static export).
- [ ] Frontend: catat lari, lewati sesi, dasbor, adaptasi.
- [ ] Frontend: hapus klaim Strava; ganti placeholder Riwayat dan Progres.
- [ ] Jihar: skenario uji, sumber angka aturan, SRS diselaraskan.
- [ ] Alan: dokumen arsitektur dan runbook.
- [ ] Farhan: ERD, skrip backup, seeder demo.
- [ ] Screenshot pengujian, video.

## Menjalankan VM
1. Nyalakan VM-backend, tunggu sekitar 1 menit, lalu VM-frontend.
2. `curl localhost/api/health` di VM-backend sampai "database":"ok".
3. `sudo shutdown now` di kedua VM sebelum PC lab mati (sekitar 22.00).
