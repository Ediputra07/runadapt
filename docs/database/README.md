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

**Verifikasi Supabase masih terbuka.** Pemilik proyek dapat memakai Table Editor atau menjalankan kueri metadata berikut di SQL Editor untuk membandingkan tipe fisik, nullability dan constraint. Cocokkan dengan migrasi pada revisi yang sama. Tabel lain milik sistem atau aplikasi berbeda perlu ditandai terpisah.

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
