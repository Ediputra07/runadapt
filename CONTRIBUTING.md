# Panduan Kontribusi

Aturan kerja tim RunAdapt. Singkat, tapi wajib diikuti semua anggota.

## Ringkasan alur

```
Issue ──▶ branch dari main ──▶ commit ──▶ pull request ──▶ 1 review ──▶ squash & merge ──▶ issue tertutup
```

## 1. Persiapan sekali saja

```bash
git config --global user.name  "Nama Kamu"
git config --global user.email "email-github-kamu@example.com"
git config --global core.autocrlf input   # Windows: cegah file CRLF
git clone https://github.com/Ediputra07/runadapt.git
cd runadapt
cp .env.example .env
```

Pakai editor yang mendukung **EditorConfig** (VS Code: pasang ekstensi *EditorConfig for VS Code*).

## 2. Mulai dari issue

- Setiap pekerjaan punya **issue**. Buat lewat template **Tugas** atau **Bug**.
- Assign issue ke dirimu, lalu pindahkan kartunya ke **In Progress** di GitHub Projects.
- Satu issue = satu pekerjaan yang bisa selesai dalam 1–2 hari. Kalau lebih besar, pecah.

## 3. Branch

Selalu mulai dari `main` terbaru:

```bash
git checkout main
git pull
git checkout -b feat/checkin-api
```

| Awalan | Untuk | Contoh |
|---|---|---|
| `feat/` | fitur baru | `feat/checkin-api` |
| `fix/` | perbaikan bug | `fix/login-token` |
| `docs/` | dokumentasi | `docs/diagram-deployment` |
| `chore/` | konfigurasi, Docker, deployment | `chore/compose-vm-db` |

Tidak ada branch `dev`. Semua branch fitur langsung ke `main` lewat pull request.

## 4. Commit

Format: `<jenis>: <ringkasan>`, huruf kecil, tanpa titik di akhir.

```
feat: tambah endpoint check-in harian
fix: perbaiki validasi RPE di atas 10
docs: tambah diagram arsitektur deployment
chore: tambah docker-compose untuk vm-db
```

Commit sering tidak masalah. Semua commit di satu PR akan digabung jadi satu saat merge.

## 5. Pull request

```bash
git push -u origin feat/checkin-api
```

1. Buka repo di GitHub, klik **Compare & pull request**.
2. Isi template. Tulis `Closes #12` di bagian *Terkait* supaya issue tertutup otomatis setelah merge.
3. Reviewer ditunjuk otomatis oleh **CODEOWNERS**. Minimal 1 approval.
4. Label area (`backend`, `frontend`, …) dipasang otomatis oleh workflow.
5. Setelah disetujui: **Squash and merge**. Branch terhapus otomatis.

### Aturan review

- Review dalam **24 jam**. Kalau sibuk, bilang di grup supaya orang lain yang review.
- Cek: bisa dijalankan, tidak ada rahasia ter-commit, `.env.example` diperbarui bila perlu.
- Komentar yang wajib diubah tulis jelas; saran opsional awali dengan `nit:`.

### Branch tertinggal dari `main`

```bash
git checkout feat/checkin-api
git fetch origin
git merge origin/main     # selesaikan konflik bila ada, lalu commit dan push
```

Pakai `merge`, bukan `rebase`, supaya tidak perlu force push.

## 6. Rilis untuk demo

Versi stabil ditandai dengan **tag** di `main`. VM di-deploy dari tag, bukan dari commit sembarang.

```bash
git checkout main && git pull
git tag v0.1-skeleton
git push origin v0.1-skeleton
```

| Tag | Isi |
|---|---|
| `v0.1-skeleton` | 2 instance backend + DB di VM terpisah berjalan |
| `v0.x` | penambahan fitur |
| `v1.0-demo` | versi yang dipresentasikan |

## 7. Rahasia

- `.env` **tidak pernah** di-commit. Nilai rahasia dibagikan lewat kanal privat.
- Variabel baru: tambahkan **namanya** ke `.env.example`, tanpa nilai.
- Kalau rahasia terlanjur ter-commit: **segera ganti kuncinya** dan kabari tim. Menghapus file tidak menghapusnya dari riwayat Git.

## 8. Dokumentasi dan bukti uji

- Notulen rapat: `docs/rapat/YYYY-MM-DD.md`.
- Screenshot pengujian ditempel di PR terkait. Ini sumber utama bahan laporan.
- Setiap anggota menulis dokumentasi bagian teknis yang ia kerjakan di `docs/`.

## Bantuan

Bingung atau stuck lebih dari 1 jam? Tanya di grup atau tulis komentar di issue. Lebih cepat bertanya daripada menebak.
