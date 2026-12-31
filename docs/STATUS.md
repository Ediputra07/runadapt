# Status RunAdapt

Terakhir diperbarui 31 Desember 2026

## Aplikasi dan lab

- Tim menyampaikan tugas kuliah sudah selesai. Pekerjaan berlanjut ke pemeliharaan repo.
- Frontend SPA dan backend lab terakhir dilaporkan pada revisi `57a3055`. Hasil uji lab 30 Desember menunjukkan kedua instance menjawab dengan database OK. Saat app1 dihentikan, app2 melayani 10 permintaan health. Setelah app1 dinyalakan kembali, kedua instance kembali menjawab. Lihat [bukti infrastruktur](bukti-uji/infra/README.md).
- Koleksi Postman lulus 95/95 pada 29 Desember sebelum pembaruan backend tersebut. Simpan hasil uji berikutnya bersama revisi yang diuji.
- [Issue #18](https://github.com/Ediputra07/runadapt/issues/18) masih terbuka. Anggota kedua perlu mencoba [runbook](deploy/runbook.md) secara mandiri dan mencatat hasil, langkah yang membingungkan serta revisi yang dipakai.
- Untuk skenario adaptasi, gunakan [daftar kasus](qa/skenario-adaptasi.md) dan [panduan demo](qa/demo-adaptasi.md). Parameter adaptasi dan templat latihan masih perlu validasi.

## Pemeliharaan

- PR #51 sampai #57 dan #59 sudah masuk main. [CI di main](https://github.com/Ediputra07/runadapt/actions/runs/52970456161) gagal saat Docker memasang ekstensi PHP 8.6. Kembalikan runtime ke PHP 8.4 sesuai tes Laravel dan cek build sebelum deploy ulang. #58 tertunda karena lint TypeScript 7.
- Label internal `docs` dan `deploy` berhasil pada #59. Cek job label pada PR Dependabot berikutnya.
- Ruleset `protect-main` membatasi metode merge ke squash. Pada pengecekan setelah #59, jumlah persetujuan wajib di GitHub kembali ke nol. Ikuti aturan satu persetujuan tim.

- Branch `chore/pemeliharaan-repo` menambahkan [panduan pemeliharaan](PEMELIHARAAN.md), CI, Dependabot, tes token dan pembaruan dependensi. Hasil lokal pada 31 Desember meliputi PHPUnit 32 tes dan 159 asersi lulus, lint frontend, build SPA dan dua tes ekspor lulus. Audit Composer dan npm melaporkan nol temuan saat diuji.
- Periksa CI dan minta satu persetujuan sebelum squash merge. Perubahan ini belum diuji di VM. Saat rilis berikutnya, ikuti panduan [backend](../deploy/vm-backend/README.md) dan [frontend](../deploy/vm-frontend/README.md), lalu uji kembali health, navigasi dan autentikasi.
