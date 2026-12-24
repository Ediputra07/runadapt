# Status RunAdapt

Terakhir diperbarui: 24 Desember 2026

## Selesai (di `main`)
- PR 1-4: skema, profil, rencana, lari, check-in, adaptasi R1-R4, dasbor.
- Fix zona waktu (#28).
- PR 5 (#29): rate limiter terpisah, koleksi Postman gabungan, dokumentasi API.

## Belum
- [ ] Deploy `main` terbaru ke VM-backend, lalu jalankan koleksi "RunAdapt API" penuh di environment "RunAdapt - VM lab".
- [ ] PR #30 (Adimas, frontend + check-in): perbaiki sebelum merge, lihat di bawah.
- [ ] Sajikan frontend di VM-frontend.
- [ ] Jihar: skenario uji, sumber angka aturan, SRS diselaraskan.
- [ ] Alan: dokumen arsitektur dan runbook.
- [ ] Farhan: ERD, skrip backup, seeder demo.
- [ ] Screenshot pengujian, video.

## PR #30
1. Konflik di `backend/routes/api.php`.
2. `DailyCheckinController` menduplikasi `CheckinController`. Kalau route versi PR dipakai,
   `POST /api/checkins` tidak menjalankan mesin adaptasi.
3. Frontend memanggil `GET /checkins` (riwayat) yang belum ada di `main`, dan mengharapkan
   `{status, message, data}`, sedangkan `main` mengembalikan `{data, adaptation}`.
4. Frontend memakai Next.js dengan middleware dan rewrites, jadi butuh server Node.
   VM-frontend sekarang hanya Nginx untuk file statis.

Usul perbaikan:
- Hapus `DailyCheckinController`. Tambahkan `index` (paginate 15) di `CheckinController`.
- `checkin_date` yang dikirim frontend diabaikan backend (selalu hari ini).
- Sepakati cara deploy Next.js: container Node di VM-frontend, atau ubah ke static export.

## Menjalankan VM
1. Nyalakan VM-backend, tunggu sekitar 1 menit, lalu VM-frontend.
2. `curl localhost/api/health` di VM-backend sampai `"database":"ok"`.
3. Matikan dengan `sudo shutdown now` di kedua VM sebelum PC lab mati (sekitar 22.00).
