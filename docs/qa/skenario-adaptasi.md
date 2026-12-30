# Skenario uji adaptasi R1–R4

Gunakan tabel ini untuk [issue #14](https://github.com/Ediputra07/runadapt/issues/14) dan persiapan akun demo #24. Untuk demo satu aksi, siapkan kondisi awal **R1-01, R2-01, R4-01 dan R3-01** pada akun terpisah. Jalankan hanya kolom *Input baru* saat merekam.

## Persiapan

- H adalah hari pengujian menurut server. Riwayat di tabel diurutkan dari lama ke baru. Gunakan rencana aktif level pemula, tiga sesi per minggu pada hari ke-1, 3 dan 6. Minggu rencana dihitung sejak tanggal mulai. Sisakan sesi terbuka dan satu minggu berikutnya.
- Mulai setiap kasus dengan data terpisah. Asumsikan nyeri dan jumlah sesi terlewat nol, kelelahan 1, serta riwayat lari dan adaptasi kosong kecuali disebutkan. Untuk check-in, isi tidur 8 jam dan waktu tersedia 45 menit. Siapkan check-in lampau sebagai data uji lokal karena server memberi tanggal hari ini.
- Untuk contoh numerik Health, target sesi minggu pertama berurutan **2 km / 20 menit, 2 km / 20 menit, 3 km / 30 menit**. Minggu kedua awalnya **2,1 / 21, 2,1 / 21, 3,2 / 32**. Gunakan ID sesi dari rencana aktif saat mencatat lari atau melewati sesi.
- Angka mengikuti [konfigurasi sementara](../../backend/config/adaptation.php) dan [template rencana](../../backend/config/plan_templates.php). Sesuaikan ekspektasi bila angka berubah. Lihat [format permintaan API](../api/README.md).

## Kasus per aturan

| ID | Jalur | Data sebelumnya (urut tanggal) | Input baru | Hasil yang diharapkan (aturan, aksi, perubahan target) |
|---|---|---|---|---|
| R1-01 | health | Mulai H, sesi pertama masih terbuka | Check-in H, nyeri 5 | R1, `rest`. Sesi hari ini menjadi istirahat, jarak dan durasi menjadi `null`. Alasan memuat anjuran konsultasi. |
| R1-02 | health | Mulai H | Check-in H, nyeri 3 | `null`. Sesi hari ini tetap 2 km / 20 menit. |
| R1-03 | recovery | Izin pemulihan sudah diberikan, mulai H | Check-in H, nyeri 3 | R1, `rest`. Sesi pertama menjadi istirahat dan target durasi dikosongkan. |
| R1-04 | recovery | Izin pemulihan sudah diberikan, mulai H | Check-in H, nyeri 2 | `null`. Target sesi pertama tetap. |
| R2-01 | health | Mulai H−2. Sesi 1 selesai pada H−2 dengan RPE 8 | Catat lari sesi 2 pada H, RPE 8 | R2, `deload`. Sesi 3 turun dari 3 km / 30 menit menjadi 2,4 km / 24 menit. |
| R2-02 | health | Mulai H−2. Sesi 1 selesai pada H−2 dengan RPE 7 | Catat lari sesi 2 pada H, RPE 8 | `null`. Sesi 3 tetap 3 km / 30 menit. |
| R2-03 | health | Mulai H. Check-in H−1 dengan kelelahan 4 | Check-in H, kelelahan 4 | R2, `deload`. Sesi pertama turun dari 2 km / 20 menit menjadi 1,6 km / 16 menit. |
| R2-04 | health | Mulai H. Check-in H−2 dengan kelelahan 4, kemarin kosong | Check-in H, kelelahan 4 | `null`. Hanya satu hari berurutan terhitung. Sesi pertama tetap 2 km / 20 menit. |
| R4-01 | health | Mulai H−2. Sesi 1 sudah dilewati pada H−2 | Lewati sesi 2 pada H | R4, `hold`. Ketiga target minggu kedua mengikuti minggu pertama, yaitu 2 / 20, 2 / 20 dan 3 / 30. |
| R4-02 | health | Mulai H, belum ada sesi terlewat | Lewati sesi 1 pada H | `null`. Satu sesi berstatus `skipped`, target minggu kedua tetap. |
| R3-01 | health | Mulai H−5. Sesi 1 dan 2 selesai pada H−5 dan H−3 dengan RPE 5 dan 6 | Catat lari sesi 3 pada H, RPE 6 | R3, `progress`. Target minggu kedua menjadi 2,2 / 22, 2,2 / 22 dan 3,3 / 33 dari target minggu pertama. |
| R3-02 | health | Mulai H−5. Sesi 1 dan 2 selesai pada H−5 dan H−3 dengan RPE 5 dan 6 | Catat lari sesi 3 pada H, RPE 7 | `null`. Satu RPE melebihi 6, target minggu kedua tetap. |
| R3-03 | health | Mulai H−5. Sesi 1 dan 2 selesai dengan RPE 5 pada H−5 dan H−3. Check-in H−1 nyeri 1 | Catat lari sesi 3 pada H, RPE 5 | `null`. Nyeri terakhir masih positif, target minggu kedua tetap. |

## Prioritas dan pengulangan

Urutan keputusan adalah **R1 → R2 → R4 → R3**. Untuk kasus P, siapkan kondisi sebelum evaluasi tanpa menjalankan aturan sebelumnya. Jika aturan pertama yang cocok sudah pernah diterapkan dalam jendelanya, hasilnya `null`. Mesin berhenti pada aturan tersebut.

| ID | Jalur | Data sebelumnya (urut tanggal) | Input baru | Hasil yang diharapkan (aturan, aksi, perubahan target) |
|---|---|---|---|---|
| P-01 | health | Dua lari terakhir H−3 dan H−1 dengan RPE 8 dan 8. Sesi terbuka hari ini | Check-in H, nyeri 4 | R1 mengalahkan R2. Hanya `rest`, target sesi dikosongkan. |
| P-02 | health | Mulai H−5 dengan 5 sesi per minggu. Lewati sesi 1–3 pada H−5, H−4 dan H−2. Sesi 4 selesai pada H−1 dengan RPE 8 | Catat lari bebas H, RPE 8 | R2 mengalahkan R4. Hanya `deload` pada sesi 5 di H+1, target minggu depan tetap. |
| P-03 | health | Minggu ini dua sesi dilewati lalu dua sesi selesai dengan RPE 5 dan 5. Gunakan 5 sesi per minggu | Selesaikan sesi kelima pada H dengan RPE 5 | R4 mengalahkan R3. Hanya `hold`, target minggu depan sama dengan minggu ini. |
| B-01 | health | R1 sudah diterapkan hari ini, nyeri 5. Lari terakhir RPE 9 | Catat lari bebas H, RPE 9 | `null`. R1 dibatasi per hari. R2 tidak dijalankan dan target sesi berikutnya tetap. |
| B-02 | health | Tiga sesi selesai dengan RPE 5. R3 sudah diterapkan minggu ini | Check-in H, nyeri 0 dan kelelahan 1 | `null`. R3 dibatasi per minggu rencana. Target tidak naik dua kali. |

R1 dan R3 tidak bisa sama-sama lolos saat check-in hari ini mencatat nyeri di atas ambang R1. Nilai nyeri terbaru juga menghalangi R3. Gunakan P-01 dan P-02 untuk menunjukkan dua benturan yang dapat terjadi.

## Cara memeriksa

1. Dari `backend/`, jalankan `php vendor/bin/phpunit --testsuite Unit --filter AdaptationRulesTest`. [Tes unit](../../backend/tests/Unit/AdaptationRulesTest.php) memeriksa keputusan [AdaptationRules](../../backend/app/Services/AdaptationRules.php) tanpa database. Pada tingkat unit, riwayat diurutkan **terbaru dahulu**. Untuk R2-04, masukkan hanya kelelahan hari ini karena ada jeda.
2. Untuk uji API, ambil `GET /api/plans/current` dan `GET /api/adaptations` sebelum input baru. Gunakan `POST /api/checkins`, `POST /api/runs` atau `PATCH /api/sessions/{id}` dengan `status=skipped`. Pastikan permintaan valid dan berhasil sebelum menilai adaptasi.
3. Bandingkan `adaptation.rule_code`, `action`, `reason`, `before` dan `after` dengan tabel. Muat ulang rencana dan riwayat. Harus ada tepat satu kejadian baru dengan target berstatus `adjusted` untuk kasus positif. Untuk `null`, pastikan tidak ada kejadian baru atau perubahan target. Status `done` dan `skipped` dari input tetap tersimpan.
4. Catat ID kasus, versi kode, tanggal, hasil aktual dan bukti tersamarkan di PR. Uji unit hanya memeriksa keputusan. Perubahan sesi dan data tersimpan perlu diverifikasi lewat [layanan adaptasi](../../backend/app/Services/AdaptationService.php) dan API.

## Catatan reviewer #25

Buka PR #27 dan perbaikan kueri #45 di GitHub RunAdapt. Catat commit yang ditinjau dan revisi yang diuji ulang. Untuk memeriksa perubahan terkini, gunakan SQLite dalam memori sesuai phpunit.xml di laptop, setelah memastikan konfigurasi Laravel tidak di-cache.

```bash
cd backend
APP_ENV=testing DB_CONNECTION=sqlite DB_DATABASE=:memory: DB_URL='' php vendor/bin/phpunit --do-not-cache-result --filter 'ActivityContractTest|AdaptationRulesTest|DemoScenarioSeederTest'
```

| Fokus review | Bukti yang perlu dicocokkan |
|---|---|
| Kueri | Periksa pemuatan relasi dan operasi penyimpanan batch. Bandingkan eksekusi R3 dan R4 dengan perubahan #45. |
| Batas | Cek batas bawah dan atas RPE, kelelahan dan nyeri sesuai kontrak API dan penolakan check-in kedua pada tanggal yang sama untuk pemilik yang sama. |
| Kepemilikan | Periksa respons pengguna kedua saat mencoba mencatat atau melewati sesi milik pelari lain. Pastikan data pemilik tetap sama. |
| Postman | Cantumkan environment lokal, tanggal, commit, jumlah tes lulus dan gagal, serta tautan bukti Run collection milik reviewer. |

Pada 30 Desember, pengujian lokal kode 6865135 dengan PHPUnit dan SQLite dalam memori menghasilkan 28 tes terpilih lulus (145 asersi). Pengujian lengkap meluluskan 30 tes (147 asersi). Reviewer tetap perlu memeriksa hasil Postman dan diff.

Reviewer mencatat keputusan **Approve** atau **Request changes** disertai alasan teknis, lokasi kode dan temuan yang masih terbuka. Jika PR sudah digabung, catat tinjauan susulan dengan tanggal sebenarnya di #25 dan tautkan hasilnya ke PR. Tandai dengan jelas bila hasil berlaku hanya untuk main terbaru.
