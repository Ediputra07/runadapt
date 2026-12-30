# Backup dan uji pemulihan PostgreSQL

Pemilik database menjalankan [backup-db.sh](../../deploy/scripts/backup-db.sh) dari laptop. Arsip format custom memuat struktur serta data skema public, termasuk hash akun dan data pengguna. Batasi akses ke folder `backups/` pada laptop dengan penyimpanan terenkripsi. Git mengabaikan direktori ini dan berkas `.dump`.

## Menyiapkan sumber

Sepakati waktu pengujian tanpa perubahan data oleh anggota tim. Catat versi dan dua hitungan berikut di SQL Editor. Hitungan berguna jika tidak ada penulisan selama dump.

```sql
SELECT version();
SELECT (SELECT count(*) FROM public.users) AS users,
       (SELECT count(*) FROM public.training_plans) AS training_plans;
```

Gunakan koneksi langsung atau session pooler yang disetujui pemilik database. Masukkan host, port, nama database dan pengguna di terminal. Masukkan versi mayor dari hasil kueri. Jalankan di root repo melalui Git Bash atau Bash Linux dengan Docker aktif.

```bash
(
  set -e
  read -rp 'Host PostgreSQL: ' PGHOST
  read -rp 'Port: ' PGPORT
  read -rp 'Database: ' PGDATABASE
  read -rp 'Pengguna: ' PGUSER
  read -rp 'Versi mayor: ' PGMAJOR
  export PGHOST PGPORT PGDATABASE PGUSER PGMAJOR
  read -rsp 'Kata sandi database: ' PGPASSWORD
  echo
  export PGPASSWORD
  bash deploy/scripts/backup-db.sh
)
```

Skrip memakai klien Docker `postgres` sesuai PGMAJOR. Opsi `BACKUP_CLIENT=native` memakai psql, pg_dump dan pg_restore yang sudah terpasang di PATH. Skrip membandingkan versi server dan pg_dump, membuat arsip sementara, memeriksa daftar isinya lalu mencetak lokasi arsip final bertanggal UTC. Gunakan hanya laptop dan daemon Docker tepercaya karena proses klien menerima variabel koneksi. Setelah selesai, blok subshell membuang variabel yang dibaca.

## Restore ke container uji yang terisolasi

Pakai arsip buatan tim yang sudah diverifikasi. Jalankan dari root repo. Blok ini membuat container PostgreSQL sementara tanpa jaringan, tanpa port publik, dan memulihkan ke database baru. Seluruh data di container uji bersifat sementara dan dibuang saat container berhenti. Arsip sumber tetap di laptop.

```bash
(
  set -euo pipefail
  read -rp 'Path arsip di backups/: ' file
  read -rp 'Versi mayor saat backup: ' major
  [[ $major =~ ^[1-9][0-9]$ && $file == backups/runadapt-*.dump && -s $file ]]
  id=$(docker run --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust \
    -e POSTGRES_DB=verifikasi "postgres:$major")
  trap 'docker stop "$id" >/dev/null' EXIT
  for i in {1..60}; do
    if docker exec "$id" pg_isready -h 127.0.0.1 -U postgres -d verifikasi >/dev/null; then break; fi
    sleep 1
  done
  docker exec "$id" pg_isready -h 127.0.0.1 -U postgres -d verifikasi
  docker exec -i "$id" pg_restore --schema=public --exit-on-error --no-owner \
    --no-privileges --single-transaction -U postgres -d verifikasi < "$file"
  docker exec "$id" psql -X -v ON_ERROR_STOP=1 -U postgres -d verifikasi \
    -c 'SELECT (SELECT count(*) FROM public.users) AS users,
               (SELECT count(*) FROM public.training_plans) AS training_plans;'
)
```

Jika restore gagal, catat pesan setelah menyamarkan identitas proyek. Cek ekstensi, ketergantungan di luar skema public dan kecocokan versi. Buat ulang container verifikasi saat mencoba lagi. Simpan screenshot versi, jumlah kedua tabel sebelum dan sesudah, beserta tanggal. Hindari menampilkan koneksi, isi tabel atau log yang memuat nilai baris.

## Hasil pemeriksaan #23

| Lingkungan | users asal → hasil | training_plans asal → hasil | Hasil |
|---|---:|---:|---|
| Laptop, PostgreSQL 17.10, klien native, dua tabel sintetis dengan FK | 2 → 2 | 3 → 3 | Lulus dengan pg_restore --schema=public. Uji versi klien berbeda ditolak. Arsip diabaikan Git. |
| Supabase → container PostgreSQL 17.12 lokal | 42 → 42 | 40 → 40 | Lulus. pg_restore selesai dengan kode 0. |

Arsip mencakup skema public. Untuk pemulihan layanan secara menyeluruh, tim perlu menyiapkan konfigurasi aplikasi, kebijakan akses, layanan Supabase di luar skema ini dan strategi penyimpanan salinan secara terpisah.

### Bukti ringkas untuk #23

Untuk pengujian berikutnya, isi satu baris per percobaan di issue. Tulis `belum diukur` untuk nilai yang belum tersedia. Lampirkan hasil kedua kueri hitung yang sudah disamarkan. Periksa juga kode keluar pg_restore sebelum menilai hasil.

| Tanggal WIB dan revisi | Mayor server / klien | users asal / lokal | training_plans asal / lokal | Status restore | Selisih dan tindak lanjut |
|---|---|---|---|---|---|
| 30 Desember 2026, 6865135 | 17 / 17 | 42 / 42 | 40 / 40 | Berhasil | Selisih hitungan kedua tabel nol. |

Pada 30 Desember 2026, [hasil kueri Supabase](supabase-hitungan.png) pukul 11.35 WIB menunjukkan PostgreSQL 17.12. Tim membuat arsip skema `public` pukul 12.19 WIB dengan pg_dump 17.12. Ada jeda sekitar 45 menit antara kueri dan pencadangan. Aktivitas penulisan selama jeda itu belum diketahui.

Pukul 12.21 WIB, pg_restore 17.12 memulihkan arsip ke database baru dalam container PostgreSQL 17.12 tanpa jaringan. Direktori data memakai tmpfs. Setelah kedua hitungan dicatat, container sementara dihentikan. Lihat [ringkasan log pemulihan lokal](restore-lokal.png).

Bila angka berbeda, cek apakah data berubah saat pencadangan dan ulangi dalam jendela tanpa penulisan yang disepakati. Dua jumlah yang sama hanya membuktikan kecocokan hitungan kedua tabel. Gunakan [pemeriksaan ERD](README.md#pemeriksaan-otomatis) pada hasil restore untuk memeriksa struktur tanpa mengungkap baris pengguna.
