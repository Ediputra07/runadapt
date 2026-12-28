# Status RunAdapt

Terakhir diperbarui: 29 Desember 2026

## Sedang ditinjau
- [Skenario adaptasi #14](qa/skenario-adaptasi.md) berisi 18 kasus. Untuk seeder #24, gunakan R1-01, R2-01, R4-01 dan R3-01 sebagai kondisi awal demo.
- Uji lokal `AdaptationRulesTest` pada 29 Desember lulus 23 kasus dengan 45 pemeriksaan. Perubahan target tersimpan dan respons API masih perlu diuji. Pemilik VM menangani deployment dan uji lab.

## Selesai (di main)
- Backend: auth, profil, rencana, lari, check-in, adaptasi R1-R4, dasbor, rate limiter.
- Frontend Next.js (PR #32): daftar/login, onboarding, rencana, check-in.

## Belum
- [ ] Deploy main ke VM-backend, jalankan koleksi "RunAdapt API" di "RunAdapt - VM lab".
- [ ] Pasang hasil static export di VM-frontend (`deploy/vm-frontend/README.md`).
- [ ] Frontend #21: uji check-in dan adaptasi R1 lewat browser lab. Hubungkan catat lari, lewati sesi, dasbor dan riwayat adaptasi ke API.
- [ ] Frontend: hapus klaim Strava; ganti placeholder Riwayat dan Progres.
- [ ] Jihar: skenario uji, sumber angka aturan, SRS diselaraskan.
- [ ] Alan: dokumen arsitektur dan runbook.
- [ ] Farhan: ERD, skrip backup, seeder demo.
- [ ] Screenshot pengujian, video.

## Menjalankan VM
1. Nyalakan VM-backend, tunggu sekitar 1 menit, lalu VM-frontend.
2. `curl localhost/api/health` di VM-backend sampai "database":"ok".
3. `sudo shutdown now` di kedua VM sebelum PC lab mati (sekitar 22.00).
