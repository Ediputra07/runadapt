# Pemeliharaan RunAdapt

Mulai dari [status](STATUS.md) dan [runbook lab](deploy/runbook.md). Catat hash main, hash yang dipakai untuk build SPA dan revisi checkout backend sebelum mengambil keputusan deployment. Selalu sebutkan di lingkungan mana tes dijalankan.

## Jadwal

| Kapan | Operator | Pemeriksaan | Bukti yang disimpan |
|---|---|---|---|
| Setiap PR | Penulis dan reviewer | Cek perilaku, hak akses, manifest, tes dan dokumentasi. Periksa ulang setelah commit baru. | Hasil CI dan persetujuan pada PR. |
| Saat menerima peringatan | Pemilik komponen | Periksa jalur pemakaian paket, versi terpengaruh dan perbaikan minimum. Prioritaskan paparan data atau akun. | Referensi privat dan bukti uji perbaikan. |
| Tiap pekan | Pemilik area | Periksa PR Dependabot, perubahan mayor, advisori, PR tertunda dan pekerjaan tanpa penanggung jawab. | PR kecil dan keputusan review. |
| Sebelum mengubah skema atau membuat rilis | Database dan DevOps | Siapkan cadangan baru dan periksa pemulihan terisolasi. Tentukan revisi tujuan serta rencana pemulihan aplikasi. | Waktu, versi, hitungan sebelum/sesudah dan kendala. |
| Sesudah perubahan layanan | Operator dan QA | Periksa kesehatan kedua instance dari frontend. Cek navigasi SPA, autentikasi akun uji serta satu alur aplikasi. | Waktu, revisi, kode HTTP, hasil database dan bukti tersensor. |

## Dependensi

[Dependabot](../.github/dependabot.yml) memeriksa Composer, npm, Dockerfile, dua konfigurasi Compose dan GitHub Actions setiap minggu. PR pembaruan mengikuti aturan review yang sama dengan perubahan tim. Batas PR pada konfigurasi mengatur pembaruan versi. GitHub mengelola peringatan dan PR keamanan secara terpisah melalui pengaturan repositori.

- **Laravel:** dari backend, jalankan `composer validate --strict --no-check-publish`, `composer audit --locked`, lalu [tes lokal](../backend/README.md#pengujian). Periksa cakupan paket yang berubah pada composer.lock. Jangan memperbarui paket langsung di VM.
- **Next.js:** dari frontend, gunakan `npm ci`, `npm audit` dan [pemeriksaan ekspor](../frontend/README.md#pemeriksaan-produksi). Tinjau perubahan mayor dan dependensi transitif sebelum menyetujui lockfile. Jangan mengatasi konflik dengan pembaruan paksa.
- **Nginx dan Docker:** periksa image dasar pada [Dockerfile](../backend/Dockerfile) dan kedua file Compose. Untuk perubahan versi, uji sintaks Nginx dan health di lingkungan uji sebelum merencanakan deployment.
- **Label PR:** cek label sesuai berkas di PR internal. PR dari fork dilewati dan Dependabot memberi label sendiri. Jika gagal, cek event, izin token dan nama label di GitHub.
- **Actions:** cocokkan hash tindakan dengan rilis pada repo penerbit dan periksa perubahan izin. Workflow yang dapat menulis label hanya membaca metadata PR. Jangan checkout atau menjalankan kode dari branch pengirim di workflow tersebut.

## Rilis dan pemulihan

1. Setelah PR masuk main, bandingkan revisi terpasang dengan revisi tujuan. Bila hanya panduan yang berubah, verifikasi panduan. Bila ada perubahan lockfile, buat ulang artefak terkait dan uji sebelum mengganti layanan.
2. Siapkan arsip SPA dan revisi backend yang kompatibel. Simpan artefak sebelumnya di lokasi privat tim. Periksa hasil [pemulihan database](database/backup.md) sebelum perubahan skema. Hanya pemilik database yang menjalankan migrasi dari laptop setelah persetujuan tim.
3. Ikuti [runbook](deploy/runbook.md). Periksa kode HTTP, properti database dan kedua nama instance. Jika salah satu gagal, hentikan tahap rilis berikutnya dan catat gejala pertama.
4. Bila perlu kembali, pulihkan pasangan arsip SPA dan konfigurasi Nginx yang cocok. Untuk backend, gunakan revisi sebelumnya yang kompatibel dengan skema saat ini. Pemulihan aplikasi dan pemulihan data memerlukan keputusan terpisah.
5. Catat hasil aktual di PR atau issue. Laporkan kebocoran melalui [kanal privat](../SECURITY.md).

## Saat anggota berganti

Operator baru membaca runbook di PC lab. Minta anggota kedua mencatat tahap yang berhasil dan kendala di [issue #18](https://github.com/Ediputra07/runadapt/issues/18). Pastikan tim mengganti akses yang dulu dipegang anggota lama, memeriksa pemilik folder dan menguji koneksi kedua instance sebelum demo.

## Memeriksa PR dari laptop

Jalankan dari root dengan Python 3.10 atau lebih baru di clone Git. Pemeriksaan membaca daftar berkas yang dilacak Git. Tambahkan dokumen baru ke index sebelum mengecek tautan agar CI dan laptop memakai cakupan yang sama.

```bash
python scripts/check-repo.py
git diff --cached --check
```

Perintah ini memeriksa tujuan berkas Markdown lokal dan nama berkas privat yang umum. Ia melewati URL eksternal dan tautan ke judul bagian. Tetap periksa isi diff dan lampiran secara manual.

## Pengaturan GitHub di luar Git

Pemilik memeriksa **Settings → Security** untuk peringatan dependensi, pembaruan keamanan, pelaporan privat dan perlindungan saat push. Cek **Insights → Dependency graph → Dependabot** setelah konfigurasi masuk ke branch utama. Pastikan lima ekosistem terdeteksi. Bila direktori atau manifest berpindah, ubah juga konfigurasi Dependabot, labeler dan pemilik kode.

Tim mewajibkan satu persetujuan dan squash merge. Periksa nilai minimum persetujuan pada ruleset `protect-main` sebelum menggabungkan PR. Setelah menggabungkan PR dependensi, periksa konflik dan jalankan kembali CI bila branch lain berubah. Pastikan jumlah persetujuan pada ruleset main sesuai dengan aturan itu. Jika GitHub belum mewajibkan suatu pemeriksaan, reviewer tetap meninjau hasil job CI terbaru secara manual. Jangan menyamakan keberhasilan pelabelan dengan kelulusan tes.
