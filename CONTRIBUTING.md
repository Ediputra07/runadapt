# Berkontribusi ke RunAdapt

Gunakan [panduan instalasi laptop](README.md#mulai-di-laptop) dan [kode etik](CODE_OF_CONDUCT.md). Jika temuan memungkinkan akses ke akun atau data pelari lain, ikuti [panduan keamanan](SECURITY.md) sebelum membuka issue.

## 1. Mulai dari issue

Cari [issue terkait](https://github.com/Ediputra07/runadapt/issues) sebelum membuat yang baru. Pakai **Bug** untuk perilaku yang bisa diulang dan **Tugas** untuk fitur, dokumentasi atau operasi. Tuliskan hasil yang diharapkan, cara memeriksa, komponen dan bukti. Gunakan data sintetis. Ambil satu pekerjaan yang bisa diperiksa dalam satu PR.

## 2. Buat branch dari main

Periksa perubahan lokal dengan `git status -sb`. Simpan pekerjaanmu di branch terpisah sebelum berpindah. Di clone milik tim yang bersih, jalankan dari root:

```bash
git fetch origin main
git switch -c feat/checkin-api origin/main
```

| Awalan | Contoh |
|---|---|
| `feat/` | `feat/checkin-api` |
| `fix/` | `fix/navigasi-checkin` |
| `docs/` | `docs/diagram-deployment` |
| `chore/` | `chore/ci-frontend` |

Gunakan konfigurasi Git milikmu. Kalau branch tertinggal, jalankan `git fetch origin main` lalu `git merge origin/main` pada branch kerja dan uji kembali hasil penyatuan. Koordinasikan perubahan pada branch yang dipakai bersama.

## 3. Verifikasi perubahan

| Area | Pemeriksaan sebelum meminta review |
|---|---|
| Laravel dan database | [Tes backend](backend/README.md#pengujian). Tambah skenario gagal dan cek akses pengguna lain bila menyentuh data privat. Cocokkan migrasi dengan [ERD](docs/database/README.md). |
| SPA | [Lint, build dan tes ekspor](frontend/README.md#pemeriksaan-produksi). Coba menu dan URL langsung. Sertakan lebar layar bila mengubah tampilan. |
| Deployment | Cek sintaks dan konfigurasi tanpa mencetak rahasia. Ikuti [runbook](docs/deploy/runbook.md) bersama operator. Jangan menjalankan migrasi atau seeder pada VM lab. |
| Dokumentasi | Cocokkan perintah dengan folder, kontrak dan versi sebenarnya. Periksa tautan lokal dan sebutkan hal yang belum diuji. |
| Dependensi | Sertakan manifest dan lockfile yang berubah. Tinjau catatan rilis, dampak dan hasil audit sesuai [panduan pemeliharaan](docs/PEMELIHARAAN.md). |

Bila endpoint berubah, perbarui [kontrak API](docs/api/README.md), koleksi Postman dan penanganan kesalahan SPA. Laporkan perubahan skema ke penanggung jawab database. Pakai blok hitam permanen untuk menyensor tangkapan layar. Periksa ulang bahwa salinan yang dibagikan sudah aman.

## 4. Commit dan pull request

Gunakan format `jenis: ringkasan` dengan huruf kecil dan tanpa titik akhir. Contoh berikut mengasumsikan hanya dua file tersebut yang kamu ubah.

```bash
git add -- README.md CONTRIBUTING.md
git diff --cached --check
git diff --cached --stat
git commit -m "docs: perjelas cara menyiapkan lingkungan lokal"
git push -u origin HEAD
```

1. Buka PR ke `main` dan isi [templat PR](.github/pull_request_template.md). Cantumkan `Closes #nomor` jika semua syarat selesai, atau `Refs #nomor` bila masih perlu uji lanjutan. Untuk perubahan yang berasal dari Dependabot, tautkan PR atau advisori terkait tanpa menyalin data sensitif.
2. Periksa pemilik area di [CODEOWNERS](.github/CODEOWNERS). Minta satu anggota lain memeriksa hasil dan meninggalkan **Approve** atau **Request changes** disertai alasan. Target review tim 24 jam. Alihkan ke anggota lain bila berhalangan.
3. Selesaikan komentar dan cek CI untuk commit terbaru. Setelah satu persetujuan dan semua pemeriksaan yang relevan lulus, gunakan **Squash and merge**. Semua perubahan ke `main` melalui PR.
4. Catat bukti pada issue. Perbarui [status proyek](docs/STATUS.md) saat ada perubahan status tim. Penggabungan dokumen operasi belum membuktikan operator lain berhasil menjalankannya.

## 5. Serah terima

Catat revisi yang diuji serta waktu dan lingkungan pengujian. Periksa dampak perubahan sebelum memilih komponen yang perlu di-deploy. Untuk perubahan panduan saja, cukup tinjau tautan dan perintah. Simpan data akses, cadangan dan bukti mentah di ruang privat tim.
