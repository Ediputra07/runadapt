# RunAdapt · Spesifikasi kebutuhan perangkat lunak

**Versi 0.3 untuk demonstrasi lab, 30 Desember 2026**

| Versi | Perubahan |
|---|---|
| 0.1 | Draf awal Bab 1. Rencana memakai tiga layanan cloud dan sinkronisasi Strava. |
| 0.2 | Draf Drive 17 Desember. Tim beralih ke input manual dan mempertahankan asumsi tiga layanan cloud. |
| 0.3 | Revisi lab 30 Desember. S-03, S-04, BAT-01, BAT-02 dan BAT-07 mengikuti implementasi pada commit 57a3055. Tabel R1 sampai R4 mencatat sumber tiap ambang. |

## 1. Tujuan dan lingkup

RunAdapt membantu pelari menyusun jadwal mingguan dan memahami perubahan sasaran setelah mencatat latihan atau kondisi harian. Pengguna utama adalah pelari. Operator lab menyiapkan infrastruktur dan penguji memeriksa perilaku sistem dengan akun uji terpisah.

| Sasaran | Hasil yang dapat diperiksa |
|---|---|
| S-01 | Pelari yang melengkapi profil dapat melihat sesi yang dikelompokkan per minggu. |
| S-02 | Setelah sebuah aturan berlaku, pelari melihat alasan dan target yang berubah pada rencana. |
| S-03 | Dua VM terpisah melayani SPA dan API. Pada VM-backend, Nginx membagi permintaan ke dua container Laravel yang memakai PostgreSQL di Supabase. |
| S-04 | Pemilik akun dapat masuk, keluar dan mengakses catatannya sendiri. Fitur pengelolaan oleh admin masuk prioritas Could. |

### 1.1 Prioritas rilis

| Prioritas | Modul dan batas penerimaan |
|---|---|
| Must | M1 daftar, masuk dan keluar. M2 profil awal. M4 catat lari manual. M5 check-in harian. M6 rencana dan sesi. M7 adaptasi R1–R4. M8 ringkasan mingguan. M10 alasan dan riwayat perubahan rencana. |
| Could | Verifikasi email, reset kata sandi dan penghapusan akun pada M1, administrasi akun M9 dan audit administratif M10. Tim dapat mendemonstrasikan MVP dengan akun pengguna biasa. |
| Won’t pada rilis ini | Integrasi Strava M3 dan webhook M11. BAT-10 mencatat ketergantungan akses serta perubahan API. Tim memilih input manual agar demo dapat diulang tanpa akun pengembang pihak ketiga. M12 PAR-Q, M13 jalur trail, M14 unggah berkas olahraga dan koneksi perangkat juga ditunda. |

### 1.2 Batas dan asumsi

| ID | Keputusan |
|---|---|
| BAT-01 | Dua VM Ubuntu berjalan di VirtualBox pada PC lab. Nginx frontend menyajikan SPA dan meneruskan API melalui jaringan host-only ke Nginx backend. Dua container Laravel mengakses PostgreSQL di Supabase. Lampirkan persetujuan dosen atas penggunaan database terkelola dalam laporan. |
| BAT-02 | Listrik, jam operasi PC lab, jaringan dan koneksi Supabase memengaruhi ketersediaan. Operator memeriksa respons kedua instance dan status database setelah startup. Pemilik database memverifikasi hasil pemulihan cadangan secara terpisah. |
| BAT-03 | Laravel menyimpan data aplikasi di PostgreSQL Supabase. Browser lab masih memakai HTTP. Tim memakai akun uji dan menyamarkan identitas sebelum menerbitkan bukti. |
| BAT-04 | Server membatasi akses profil, sesi, riwayat dan check-in sesuai pemilik token. |
| BAT-05 | Jalur pemulihan memerlukan konfirmasi izin sebelum pengguna membuat rencana. |
| BAT-07 | Tim menetapkan seluruh ambang R1 sampai R4 sebagai heuristik untuk simulasi. Tabel bagian 3 memetakan angka ke skenario uji. Periksa konfigurasi dan ulangi uji setiap kali ambang berubah. |
| BAT-06 | Mesin memilih satu aturan dari kondisi yang terukur dan menyimpan alasan penyesuaian. |
| BAT-08 | Input aktivitas berasal dari formulir manual. |
| BAT-09 | RunAdapt adalah prototipe pendidikan. Saat aturan nyeri aktif, tampilkan alasan perubahan dan anjuran konsultasi sesuai respons aplikasi. |
| BAT-10 | Tim meninjau ulang ketentuan layanan dan webhook bila integrasi penyedia aktivitas dibuka kembali. |

TBD-01 dan TBD-05 kembali dibahas bila M3 masuk lingkup. TBD-02 mengikuti prioritas email. Lengkapi identitas akademik TBD-03 serta jadwal pengumpulan TBD-06 dari GCR sebelum penyerahan. Status TBD-04 tercatat di bagian 3.

## 2. Alur dan kontrak

| ID | Perilaku yang harus dapat diuji | Modul |
|---|---|---|
| F-01 | Akun baru dapat mendaftar. Login menghasilkan token untuk API. Logout mengakhiri sesi dan akses tanpa token ke endpoint terlindungi menghasilkan HTTP 401. | M1 |
| F-02 | Pengguna memilih jalur, tingkat dan 2–6 sesi per minggu. Jalur Recovery memerlukan konfirmasi izin sebelum pembuatan rencana. | M2 |
| F-03 | Rencana empat minggu memuat tanggal sesi dalam WIB, target, intensitas serta status. Pengguna dapat menandai sesi terbuka sebagai dilewati. | M6 |
| F-04 | Form menerima tanggal hari ini atau lampau, jarak 0,1–100 km, durasi 1–600 menit dan tingkat usaha 1–10. Sesi yang terhubung menjadi selesai. Catatan muncul di riwayat. | M4 |
| F-05 | Sistem menerima satu check-in per pengguna tiap hari. Input mencakup tidur 0–24 jam, kelelahan 1–5, nyeri 0–10 dan waktu tersedia 0–600 menit. Tampilkan entri tersimpan saat halaman dibuka kembali. | M5 |
| F-06 | Setelah input yang relevan, sistem mengevaluasi aturan menurut prioritas. Jika ada perubahan, simpan kode, alasan dan keadaan sesi sebelum serta sesudah perubahan. | M7, M10 |
| F-07 | Dasbor menunjukkan sesi minggu berjalan, persentase sesi selesai yang sudah jatuh tempo, status check-in dan perubahan terakhir. Bila penyebut nol, jelaskan bahwa belum ada sesi jatuh tempo. | M8 |

Kontrak permintaan dan respons mengikuti [panduan API](../api/README.md) dan [rute Laravel](../../backend/routes/api.php). Pengguna lain yang mengirim ID sesi di luar rencananya harus ditolak. Data uji dalam laporan memakai akun simulasi dan identitas tersamarkan.

## 3. Sumber aturan dan TBD-04

Tim menggunakan angka pada bagian 3 draf ERD dan endpoint MVP tanggal 10 Desember, lalu menerapkannya di [konfigurasi](../../backend/config/adaptation.php) dan [mesin keputusan](../../backend/app/Services/AdaptationRules.php). Tabel ini mendokumentasikan perilaku perangkat lunak untuk demonstrasi.

| Prioritas | Pemicu dan aksi pada prototipe | Asal dan status angka | Skenario |
|---|---|---|---|
| R1 | Nyeri hari ini ≥4 atau ≥3 khusus Recovery. Ubah sesi terbuka berikutnya menjadi istirahat. | Heuristik tim untuk kedua ambang. | R1-01–04 |
| R2 | Dua lari terakhir masing-masing RPE ≥8 atau dua hari berturut-turut kelelahan ≥4. Kalikan target sesi berikutnya dengan 0,8. | Heuristik tim untuk jumlah pengulangan, kedua ambang dan penurunan 20%. | R2-01–04 |
| R4 | Sedikitnya dua sesi dilewati pada minggu rencana berjalan. Pertahankan target minggu berikutnya. | Heuristik tim untuk batas dua sesi. | R4-01–02 |
| R3 | Tiga sesi terakhir selesai dengan RPE masing-masing ≤6 dan catatan nyeri terbaru nol atau kosong. Kalikan target minggu berikutnya dengan 1,1 bila tersedia. | Heuristik tim untuk jumlah sesi, batas RPE, kondisi nyeri dan kenaikan 10%. | R3-01–03 |

Mesin berhenti pada aturan pertama yang memenuhi kondisi. Bila batas pengulangan aturan itu sudah tercapai, hasilnya kosong. Periksa benturan dan pengulangan dengan [skenario P dan B](../qa/skenario-adaptasi.md). Seluruh target awal dan kenaikan bawaan pada [template](../../backend/config/plan_templates.php) juga bersifat sementara.

**Keputusan TBD-04.** Tim memberi label heuristik pada seluruh ambang prototipe. Penanggung jawab SRS meninjau sumber, pemilik backend mencocokkan angka dengan konfigurasi, dan QA memeriksa batas serta urutan eksekusi. Validasi kepelatihan oleh pakar masih terbuka.

## 4. Verifikasi penerimaan

| Fokus | Prosedur | Kriteria lulus |
|---|---|---|
| S-01 | Daftar, pilih Health pemula, buat rencana dan masuk kembali | Rencana yang sama tampil dengan sesi per minggu dan penanda hari ini bila terjadwal. |
| S-02 | Jalankan [skenario demo](../qa/demo-adaptasi.md) dengan akun uji terpisah | Kode, alasan, target dan status sesudah perubahan sesuai tabel skenario. |
| S-03 | Ikuti [runbook](../deploy/runbook.md) dan lihat diagram [deployment](../deploy/arsitektur.md) | Navigasi menu SPA cukup memakai dokumen awal. Kedua instance menjawab permintaan health dengan database ok. Urutan dapat bervariasi. Saat satu instance berhenti, instance lain tetap menjawab. |
| S-04 | Uji akses tanpa token dan perubahan sesi milik akun uji lain | Permintaan ditolak dan catatan akun pemilik tetap sama. |

## 5. Hasil demonstrasi dan lampiran

Pada 30 Desember 2026, penguji memeriksa 26 respons health di VM-backend. Saat kedua instance aktif, app1 dan app2 masing-masing menjawab tiga kali. Ketika app1 berhenti, app2 menjawab sepuluh kali. Setelah pemulihan, kedua instance menjawab lima kali masing-masing. Seluruh respons menunjukkan HTTP 200 dan database ok. Uji ini mencakup penghentian satu instance pada host yang tetap menyala.

Di browser lab, formulir menolak 601 menit dan menerima 600 menit. Riwayat membedakan lari mandiri dari sesi rencana. Saat satu-satunya sesi yang jatuh tempo selesai, progres naik dari 0% menjadi 100%.


Gunakan [ERD](../database/README.md) untuk struktur data. Sertakan ringkasan tes API, bukti navigasi, kedua VM dan failover di laporan. Cantumkan versi commit serta lingkungan setiap pengujian agar pembaca bisa membedakan pengujian laptop dan lab.
