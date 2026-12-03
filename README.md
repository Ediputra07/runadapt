# RunAdapt

**Pelatih lari adaptif berbasis web.** Aplikasi SPA yang menyusun rencana latihan lari sesuai tujuan dan level pengguna, lalu menyesuaikan sesi berikutnya dari data lari dan check-in harian.

Proyek akhir mata kuliah **Cloud Computing** · Kelompok 3 · Sistem Informasi, Universitas Trunojoyo Madura

> Status: **setup awal**. Stack dan penyedia cloud belum final.
> Dibuat untuk keperluan akademik, **bukan alat medis**.

---

## Daftar isi

- [Tim](#tim)
- [Persyaratan proyek](#persyaratan-proyek)
- [Arsitektur](#arsitektur)
- [Struktur repository](#struktur-repository)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Kontribusi](#kontribusi)
- [Tautan](#tautan)

## Tim

| Nama | Peran | Area |
|---|---|---|
| Edi | Backend/API Lead | `backend/` |
| Adimas | Frontend Developer | `frontend/` |
| Farhan | Database Engineer | `database/` |
| Alan | Cloud/DevOps Engineer | `deploy/` |
| Jihar | System Analyst & QA Lead | `docs/` |

## Persyaratan proyek

Dari ketentuan dosen. Dicentang setelah ada bukti pengujian.

- [ ] Arsitektur SPA dengan frontend, backend, dan database
- [ ] Frontend terpisah dari backend (minimal VM berbeda, boleh layanan cloud berbeda)
- [ ] Backend minimal **2 instance** application server dalam **container**
- [ ] Database pada **VM berbeda**, dijalankan sebagai **container**
- [ ] Dokumentasi arsitektur aplikasi, arsitektur deployment, dan konfigurasi
- [ ] Screenshot hasil pengujian
- [ ] Presentasi dan demo live

## Arsitektur

```
Pengguna ──HTTPS──▶ Frontend SPA (hosting statis)
                        │
                        ▼ HTTPS / REST
              ┌─ VM Backend ─────────────────┐
              │  Reverse proxy (Nginx)       │
              │     ├── app1 (container)     │
              │     └── app2 (container)     │
              └──────────────┬───────────────┘
                             │ jaringan privat / firewall
              ┌─ VM Database ┴───────────────┐
              │  PostgreSQL (container)      │
              └──────────────────────────────┘
```

Rancangan sementara. Detail ada di `docs/`.

## Struktur repository

```
.
├── frontend/              SPA
├── backend/               REST API + Dockerfile
├── database/              skrip init, seed, catatan skema
├── deploy/
│   ├── vm-backend/        docker-compose: 2 instance backend + reverse proxy
│   └── vm-db/             docker-compose: database
├── docs/
│   └── rapat/             notulen rapat
├── .github/               template issue/PR, CODEOWNERS, workflow
├── .env.example           daftar variabel lingkungan (tanpa nilai rahasia)
└── CONTRIBUTING.md        aturan kerja tim
```

## Menjalankan secara lokal

Prasyarat: Git dan Docker (Docker Desktop + WSL2 di Windows), atau GitHub Codespaces.

```bash
git clone https://github.com/Ediputra07/runadapt.git
cd runadapt
cp .env.example .env      # isi nilainya, minta ke tim lewat kanal privat
# perintah menjalankan menyusul setelah stack ditetapkan
```

## Kontribusi

Baca **[CONTRIBUTING.md](CONTRIBUTING.md)** sebelum mulai. Ringkasnya:

1. Ambil tugas dari **GitHub Projects**, atau buat issue baru
2. Buat branch dari `main`: `feat/…`, `fix/…`, `docs/…`, `chore/…`
3. Buka pull request, minta 1 review, lalu **squash and merge**

## Tautan

| Apa | Tautan |
|---|---|
| Papan tugas (GitHub Projects) | _isi tautan_ |
| Dokumen kebutuhan (SRS) | _isi tautan Google Drive_ |
| Aplikasi (frontend) | _menyusul_ |
| API (backend) | _menyusul_ |
