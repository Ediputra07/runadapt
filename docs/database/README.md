# ERD RunAdapt

[Buka PNG resolusi penuh](erd.png) · [Sumber diagrams.net](erd.drawio) · [Sumber DBML](erd.dbml) · [Migrasi Laravel](../../backend/database/migrations)

![Entitas, kolom dan relasi RunAdapt](erd.png)

## Cara membaca

Bagian atas menampilkan tujuh tabel aplikasi. Bagian bawah memuat delapan tabel pendukung Laravel dan Sanctum. Panah berawal dari induk dan berakhir di tabel yang menyimpan foreign key. Label 0..1 berarti paling banyak satu anak. Label 0..N berarti induk dapat memiliki banyak anak.

PK menandai kunci primer, FK menandai kunci asing dan UQ menandai kolom unik. Tanda tanya berarti kolom dapat bernilai null. [DBML](erd.dbml) memuat nilai bawaan, indeks gabungan, aturan hapus dan pilihan nilai enum dari migrasi. Tipe mengikuti padanan PostgreSQL. Validasi tambahan berlaku di Laravel, misalnya batas sesi per minggu.

## Tabel aplikasi

| Tabel | Kegunaan dan batasan |
|---|---|
| users | Identitas akun dan peran. Email unik. |
| runner_profiles | Jalur, tingkat, frekuensi mingguan dan izin recovery. Kunci unik user_id membatasi satu profil per pengguna. |
| training_plans | Menyimpan versi rencana dengan tanggal mulai, jumlah minggu dan status. Indeks pengguna dan status mendukung pencarian rencana aktif. |
| plan_sessions | Sesi pada tanggal tertentu, jenis, target, intensitas dan status. Penghapusan rencana menghapus sesi terkait. |
| run_logs | Catatan lari, durasi, jarak dan RPE. Lari mandiri dapat tersimpan tanpa sesi. |
| daily_checkins | Kondisi harian dan waktu tersedia. Kombinasi user_id dan checkin_date unik. |
| adaptation_events | Kode aturan, alasan perubahan dan snapshot sebelum serta sesudah penyesuaian. |

Penghapusan pengguna menghapus data yang terikat melalui FK pengguna. Penghapusan sesi mengosongkan referensi sesi pada catatan lari dan peristiwa adaptasi sehingga riwayat keduanya tetap tersedia selama pemiliknya ada.

## Tabel pendukung

| Tabel | Kegunaan |
|---|---|
| personal_access_tokens | Token Sanctum dengan pemilik polimorfik melalui tokenable_type dan tokenable_id. |
| password_reset_tokens | Struktur bawaan Laravel untuk token reset per email. |
| sessions | Sesi web Laravel. Kolom user_id diindeks tanpa constraint FK. Sesi latihan tersimpan di plan_sessions. |
| cache | Nilai cache dan waktu kedaluwarsa. |
| cache_locks | Pemilik kunci cache dan waktu kedaluwarsa. |
| jobs | Pekerjaan antrean dan jadwal eksekusi. |
| job_batches | Statistik kelompok pekerjaan dan pekerjaan yang gagal. |
| failed_jobs | Rekaman kegagalan pekerjaan untuk diagnosis. |

## Pencocokan skema #22

Pada 29 Desember 2026, migrasi dari main dijalankan pada SQLite dalam memori di laptop. Pemeriksaan DBML terhadap hasil migrasi cocok untuk 15 tabel, 115 nama kolom beserta urutannya, dan delapan FK beserta aturan hapus. Tabel pelacak internal migrasi Laravel dikelola oleh migrator di luar deklarasi aplikasi.

## Pemeriksaan otomatis

Pemilik database dapat menyalin [cek-erd.sql](cek-erd.sql) ke SQL Editor Supabase untuk #22. Jalankan dengan peran yang dapat melihat seluruh metadata aplikasi. Kueri hanya membaca katalog. Penguji juga dapat menjalankannya lewat psql pada hasil pemulihan lokal [#23](backup.md).

1. Cocokkan revisi migrasi dengan ERD. Bandingkan kolom **erd** dan **aktual** pada baris ringkasan. Acuannya 15 tabel, 115 kolom dan 8 foreign key. Hasil yang cocok hanya memuat baris ringkasan.
2. Periksa semua baris selisih meskipun jumlahnya sama. Tanda `!` menunjukkan kolom wajib dan `?` menunjukkan kolom yang boleh kosong. Nilai kosong pada sisi aktual berarti objek yang direncanakan belum terlihat. Tinjau tabel tambahan secara lokal karena skema public dapat menampung aplikasi lain.
3. Kueri memeriksa nama kolom, tipe, panjang varchar, presisi desimal, nullability, tujuan FK satu kolom dan aturan hapus. Periksa PK, UNIQUE, CHECK, nilai bawaan, indeks dan relasi gabungan lewat kueri detail di bawah. Khusus relasi satu profil per pengguna, pastikan FK ke `users` juga memiliki batas unik.
4. Cantumkan waktu WIB, revisi, jumlah tabel/kolom/FK aktual, hasil cek constraint dan selisih terkonfirmasi pada #22. Lampirkan ringkasan tersamarkan tanpa identitas proyek. Bila ada perbedaan, catat tindak lanjut dan tunggu keputusan pemilik skema.

Kueri memakai nama dan tipe dari [DBML](erd.dbml). Saat mengubah ERD, perbarui dua blok VALUES pada cek-erd.sql dalam revisi yang sama. Kueri mengabaikan urutan kolom dan tabel internal `migrations`.

Pada 30 Desember, penguji menjalankan kueri pada PostgreSQL 17 lokal dalam transaksi baca saja. Skema kosong menghasilkan ringkasan 0/0/0. Skema sintetis dari DBML menghasilkan satu baris ringkasan 15/115/8. Saat penguji mengubah panjang kolom email, mengizinkan nama kosong (NULL), menambah kolom dan menghapus satu FK pada salinan sintetis, kueri menunjukkan keempat selisih tersebut.

### Pemeriksaan lanjutan

Untuk memeriksa rincian lain, pemilik proyek dapat memakai Table Editor dan kueri berikut. Cocokkan dengan migrasi pada revisi yang sama.

```sql
SELECT table_name, ordinal_position, column_name, data_type,
       character_maximum_length, numeric_precision, numeric_scale, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

SELECT c.relname AS tabel, pg_get_constraintdef(k.oid) AS aturan
FROM pg_constraint k
JOIN pg_class c ON c.oid = k.conrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
ORDER BY c.relname, k.conname;

SELECT tablename, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

Catat tanggal, revisi, selisih dan pemeriksa di issue #22. Untuk bukti laporan, tampilkan struktur tabel saja dan samarkan identitas proyek. Selidiki selisih sebelum mengubah skema bersama.
