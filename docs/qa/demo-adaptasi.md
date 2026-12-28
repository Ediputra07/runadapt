# Demo satu aksi untuk R1–R4

Jalankan dari folder `backend/` di laptop pada hari demo setelah memastikan koneksi mengarah ke database yang disepakati tim. Tutup sesi demo lama sebelum mengulang. Perintah ini mengganti profil, rencana beserta sesi, riwayat lari, check-in dan adaptasi keempat akun demo.

```sh
php artisan db:seed --class=DemoScenarioSeeder
```

Masukkan kata sandi demo minimal delapan karakter lewat prompt tersembunyi. Gunakan nilai yang sama saat login dan saat menyiapkan ulang. Jika ada akun dengan nama, peran atau kata sandi yang tidak sesuai, seeder membatalkan seluruh transaksi. Koordinasikan dengan pemilik akun jika ada benturan.

## Rekaman

Login dengan akun yang sesuai. Gunakan Postman untuk aksi yang belum terhubung ke UI. Ambil ID sesi hari ini dari `GET /api/plans/current` setiap kali data disiapkan ulang. Gunakan tanggal hari ini untuk catatan lari dan sertakan `plan_session_id` dari akun tersebut.

| Akun | Satu aksi setelah login | Hasil yang perlu direkam |
|---|---|---|
| `demo-r1@test.com` | Check-in dengan tidur 8 jam, kelelahan 1, nyeri 5 dan waktu tersedia 45 menit | R1 mengubah sesi hari ini menjadi istirahat. Tampilkan alasannya. |
| `demo-r2@test.com` | Catat sesi hari ini, 2 km dalam 20 menit, RPE 8 | R2 menurunkan sesi berikutnya dari 30 ke 24 menit. |
| `demo-r3@test.com` | Catat sesi hari ini, 3 km dalam 30 menit, RPE 6 | R3 menaikkan durasi minggu depan menjadi 22, 22 dan 33 menit. |
| `demo-r4@test.com` | Lewati sesi hari ini dengan `PATCH /api/sessions/{id}` dan `{"status":"skipped"}` | R4 menahan durasi minggu depan pada 20, 20 dan 30 menit. |

Bandingkan hasil dengan [skenario QA](skenario-adaptasi.md). Periksa `adaptation` di respons, lalu ambil ulang rencana aktif dan `GET /api/adaptations`. Samarkan token serta data login dari rekaman. Untuk mengulang satu adegan, ingat bahwa seeder menyiapkan ulang keempat akun sekaligus sehingga bukti sebelumnya perlu disimpan dahulu.

## Verifikasi lokal

Gunakan environment pengujian SQLite `:memory:` sesuai `phpunit.xml`. Jalankan `php vendor/bin/phpunit --filter DemoScenarioSeederTest` dari `backend/`. Tes memeriksa login, satu aksi per akun, target sesi tersimpan, pengulangan lintas tahun, akun lain dan pembatalan transaksi saat alamat bentrok.
