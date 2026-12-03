# RunAdapt

> Nama kerja, bisa berubah sesuai keputusan tim.

Aplikasi web (SPA) pelatih lari yang menyusun rencana latihan sesuai tujuan dan level pengguna, lalu menyesuaikan sesi berikutnya berdasarkan data lari dan check-in harian.

Proyek akhir mata kuliah **Cloud Computing**, Kelompok 3, Sistem Informasi, Universitas Trunodjoyo Madura.

---

## Status

🚧 **Setup awal.** Stack, penyedia cloud, dan topologi deployment belum final. Lihat bagian [Keputusan yang masih terbuka](#keputusan-yang-masih-terbuka).

## Tim

| Nama | Peran | Tanggung jawab utama | Folder |
|---|---|---|---|
| Edi | Backend/API Lead | REST API, logika adaptasi, Dockerfile backend | `backend/` |
| Adimas | Frontend Developer | SPA, integrasi API | `frontend/` |
| Farhan | Database Engineer | ERD, migration, seed, DB container | `database/` |
| Alan | Cloud/DevOps Engineer | VM, jaringan, deployment, reverse proxy | `deploy/` |
| Jihar | System Analyst & QA Lead | Kebutuhan, skenario uji, laporan | `docs/` |

## Persyaratan proyek (dari dosen)

- [ ] Arsitektur SPA dengan frontend, backend, dan database
- [ ] Frontend terpisah dari backend (minimal VM berbeda, boleh layanan cloud berbeda)
- [ ] Backend minimal **2 instance** application server
- [ ] Application server dijalankan sebagai **container**
- [ ] Database pada **VM berbeda**, dijalankan sebagai **container**
- [ ] Dokumentasi arsitektur aplikasi dan arsitektur deployment
- [ ] Dokumentasi konfigurasi deployment
- [ ] Screenshot hasil pengujian
- [ ] Presentasi dan demo live

## Struktur repository

```
.
├── frontend/          # Aplikasi SPA
├── backend/           # REST API + Dockerfile
├── database/          # Skrip init, seed, catatan skema
├── deploy/
│   ├── vm-backend/    # docker-compose: 2 instance backend + reverse proxy
│   └── vm-db/         # docker-compose: database
├── docs/              # SRS, diagram, bukti pengujian
├── .env.example       # Daftar variabel lingkungan (tanpa nilai rahasia)
└── README.md
```

## Cara menjalankan

> Menyusul setelah stack ditetapkan.

```bash
# 1. Clone
git clone https://github.com/Ediputra07/runadapt.git
cd runadapt

# 2. Salin variabel lingkungan, lalu isi nilainya
cp .env.example .env

# 3. Jalankan (perintah menyusul)
```

## Aturan kerja

### Branch

- `main` dilindungi: **tidak ada push langsung**, semua perubahan lewat pull request.
- Nama branch:
  - `feat/<fitur>`: fitur baru, contoh `feat/checkin-api`
  - `fix/<masalah>`: perbaikan, contoh `fix/login-token`
  - `docs/<isi>`: dokumentasi, contoh `docs/diagram-deployment`
  - `chore/<isi>`: konfigurasi atau perawatan, contoh `chore/setup-docker`

### Commit

Awali pesan commit dengan jenis perubahan:

```
feat: tambah endpoint check-in harian
fix: perbaiki validasi RPE
docs: tambah diagram arsitektur deployment
chore: tambah docker-compose vm-db
```

### Alur pull request

1. `git checkout main && git pull`
2. `git checkout -b feat/nama-fitur`
3. Kerjakan, commit, lalu `git push -u origin feat/nama-fitur`
4. Buka pull request ke `main`, isi template
5. Minta minimal **1 review** dari anggota lain
6. Merge setelah disetujui, lalu hapus branch

### Rahasia

- File `.env` **tidak pernah** di-commit. Bagikan nilainya lewat kanal privat.
- Kalau kunci atau password terlanjur ter-commit: **ganti kuncinya**. Menghapus file tidak menghapusnya dari riwayat Git.

## Keputusan yang masih terbuka

| Keputusan | Status | Penanggung jawab |
|---|---|---|
| Stack frontend dan backend | Belum final | Tim |
| Penyedia cloud dan VM | Belum final | Alan |
| 2 instance: 1 VM atau 2 VM | Menunggu konfirmasi dosen | Tim |
| Database terkelola vs container di VM | Menunggu konfirmasi dosen | Tim |
| Integrasi Strava (Must atau Should) | Belum final | Edi, Jihar |

## Tautan

- Manajemen proyek (Notion): _isi tautan_
- Dokumen kebutuhan (SRS): _isi tautan Google Drive_
- Aplikasi (frontend): _menyusul_
- API (backend): _menyusul_

## Disclaimer

Aplikasi ini dibuat untuk keperluan akademik dan **bukan alat medis**. Rekomendasi latihan tidak menggantikan saran tenaga kesehatan.