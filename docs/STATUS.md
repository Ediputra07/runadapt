# Status RunAdapt

Terakhir diperbarui 31 Desember 2026

## Aplikasi dan lab

- Tim menyampaikan tugas kuliah sudah selesai. Pekerjaan berlanjut ke pemeliharaan repo.
- Frontend SPA dan backend lab terakhir dilaporkan pada revisi `57a3055`. Hasil uji lab 30 Desember menunjukkan kedua instance menjawab dengan database OK. Saat app1 dihentikan, app2 melayani 10 permintaan health. Setelah app1 dinyalakan kembali, kedua instance kembali menjawab. Lihat [bukti infrastruktur](bukti-uji/infra/README.md).
- Koleksi Postman lulus 95/95 pada 29 Desember sebelum pembaruan backend tersebut. Simpan hasil uji berikutnya bersama revisi yang diuji.
- [Issue #18](https://github.com/Ediputra07/runadapt/issues/18) masih terbuka. Anggota kedua perlu mencoba [runbook](deploy/runbook.md) secara mandiri dan mencatat hasil, langkah yang membingungkan serta revisi yang dipakai.
- Untuk skenario adaptasi, gunakan [daftar kasus](qa/skenario-adaptasi.md) dan [panduan demo](qa/demo-adaptasi.md). Parameter adaptasi dan templat latihan masih perlu validasi.

## Pemeliharaan

- PR #50 sudah masuk `main`. Ruleset `protect-main` aktif dengan satu persetujuan dan squash merge. Tinjau #54 dan #56 lebih dulu. #58 gagal lint karena dukungan TypeScript 7 di typescript-eslint. Uji image backend pada versi PHP yang diusulkan #52 sebelum memutuskan upgrade.
- Workflow Label PR mengalami `startup_failure` pada #51 hingga #58. Periksa label pada PR internal dan pastikan job label dilewati pada PR Dependabot.

- Branch `chore/pemeliharaan-repo` menambahkan [panduan pemeliharaan](PEMELIHARAAN.md), CI, Dependabot, tes token dan pembaruan dependensi. Hasil lokal pada 31 Desember meliputi PHPUnit 32 tes dan 159 asersi lulus, lint frontend, build SPA dan dua tes ekspor lulus. Audit Composer dan npm melaporkan nol temuan saat diuji.
- Periksa CI dan minta satu persetujuan sebelum squash merge. Perubahan ini belum diuji di VM. Saat rilis berikutnya, ikuti panduan [backend](../deploy/vm-backend/README.md) dan [frontend](../deploy/vm-frontend/README.md), lalu uji kembali health, navigasi dan autentikasi.
