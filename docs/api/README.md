# Dokumentasi API RunAdapt

Backend: Laravel, autentikasi token (Laravel Sanctum). Semua respons berformat JSON.

## Base URL

| Lingkungan | Base URL | Keterangan |
|---|---|---|
| Lokal (laptop, `php artisan serve`) | `http://127.0.0.1:8000` | Untuk pengembangan |
| VM lab (lewat VM-frontend) | `http://10.5.8.48` | Jalur yang dipakai pengguna dan video demo. IP dari DHCP kampus, cek dengan `hostname -I` di VM-frontend bila berubah |

SPA memanggil API dengan path relatif `/api/...`. Nginx di VM-frontend meneruskannya ke VM-backend, jadi SPA tidak perlu tahu IP backend.

## Aturan umum

- Selalu kirim header `Accept: application/json`. Tanpa header ini, error validasi Laravel berupa redirect, bukan JSON.
- Untuk body JSON, kirim juga `Content-Type: application/json`.
- Endpoint bertanda 🔒 butuh header `Authorization: Bearer <token>`. Token didapat dari register atau login.
- Tanggal memakai format `YYYY-MM-DD` dan zona waktu `Asia/Jakarta` (`APP_TIMEZONE` di `.env`).

### Format error

| Status | Arti | Contoh body |
|---|---|---|
| 401 | Token tidak ada atau tidak valid | `{"message":"Unauthenticated."}` |
| 404 | Data tidak ada atau milik pengguna lain | `{"message":"Sesi tidak ditemukan."}` |
| 422 | Validasi gagal atau aksi tidak diizinkan | `{"message":"...","errors":{"field":["..."]}}` |
| 429 | Terlalu banyak percobaan | `{"message":"Too Many Attempts."}` |

Batas percobaan: **login 6 kali per menit per email + IP**, **register 10 kali per menit per IP**. Penghitung keduanya terpisah.

## Sistem

### GET /api/health
Status instance dan koneksi database. Dipakai untuk uji load balancing dan warm-up setelah VM menyala.
```json
{"status":"ok","instance":"app1","database":"ok","time":"2026-12-19T21:38:45+07:00"}
```

## Autentikasi

### POST /api/auth/register
| Field | Aturan |
|---|---|
| `name` | wajib, maks 100 karakter |
| `email` | wajib, format email, unik |
| `password` | wajib, min 8 karakter |
| `password_confirmation` | wajib, sama dengan `password` |

**201** `{"user":{...},"token":"1|AbC..."}`

### POST /api/auth/login
`email`, `password` wajib. **200** sama seperti register. **422** bila email atau kata sandi salah.

### POST /api/auth/logout 🔒
Mencabut token yang dipakai. **200** `{"message":"Berhasil keluar."}`

### GET /api/me 🔒
**200** `{"user":{...}}`

## Profil dan rencana

### GET /api/profile 🔒
**200** `{"data": profil}` atau `{"data": null}` bila belum onboarding.

### PUT /api/profile 🔒
| Field | Aturan |
|---|---|
| `track` | wajib: `kompetisi`, `health`, `recovery` |
| `level` | wajib: `pemula`, `menengah`, `lanjut` |
| `sessions_per_week` | wajib, 2–6 |
| `recovery_cleared` | wajib (true/false) bila `track` = `recovery`; diabaikan untuk jalur lain |

**200** `{"message":"Profil tersimpan.","data":{...}}`

### POST /api/plans 🔒
Membuat rencana 4 minggu dari template sesuai profil. Rencana aktif sebelumnya diarsipkan.

| Field | Aturan |
|---|---|
| `start_date` | opsional, `YYYY-MM-DD`, tidak boleh sebelum hari ini. Default hari ini |

**201** `{"message":"Rencana dibuat.","data":{"id":1,"track":"health","level":"pemula","start_date":"...","weeks":4,"status":"active","sessions":[...]}}`

**422** bila profil belum diisi, atau jalur Recovery tanpa izin tenaga medis (`recovery_cleared` bukan `true`).

Hari latihan dihitung dari tanggal mulai (3 sesi: hari ke-0, ke-2, ke-5; sesi `long` selalu terakhir dalam minggu). Target naik 5% per minggu. Angka template ada di `backend/config/plan_templates.php`.

### GET /api/plans/current 🔒
**200** `{"data":{...,"sessions":[...]}}`. **404** bila belum ada rencana aktif.

Field tiap sesi: `id`, `scheduled_date`, `type` (`easy`, `interval`, `long`, `recovery`, `rest`), `target_distance_km`, `target_duration_min`, `intensity` (`low`, `moderate`, `high`), `status` (`planned`, `done`, `skipped`, `adjusted`).

## Lari, check-in, dan sesi

Tiga endpoint di bawah menjalankan **mesin adaptasi** setelah data disimpan. Responsnya memuat `adaptation`: `null` bila tidak ada perubahan, atau objek keputusan bila rencana diubah.
```json
"adaptation": {
  "rule_code": "R2",
  "action": "deload",
  "reason": "Tanda kelelahan: usaha (RPE) 8 dan 9 pada dua lari terakhir. Target sesi berikutnya diturunkan 20%.",
  "plan_session_id": 15,
  "before": [{"id":15,"target_distance_km":3,"target_duration_min":30, "...": "..."}],
  "after":  [{"id":15,"target_distance_km":2.4,"target_duration_min":24, "...": "..."}]
}
```
`reason` adalah kalimat siap tampil untuk pengguna.

### GET /api/runs 🔒
Riwayat lari terbaru (maks 100). **200** `{"data":[...]}`

### POST /api/runs 🔒
| Field | Aturan |
|---|---|
| `run_date` | wajib, `YYYY-MM-DD`, tidak boleh setelah hari ini |
| `distance_km` | wajib, 0,1–100 |
| `duration_min` | wajib, 1–600 |
| `rpe` | wajib, 1–10 (usaha yang dirasakan) |
| `plan_session_id` | opsional. Tanpa ini, lari dikaitkan otomatis ke sesi terbuka pada tanggal yang sama |

Sesi yang dikaitkan berubah menjadi `done`. **201** `{"data":{...},"adaptation":...}`. **422** bila sesi bukan milik pengguna atau sudah tercatat selesai.

### GET /api/checkins 🔒
Riwayat milik pengguna aktif, terbaru dahulu. Gunakan `?page=2` untuk halaman berikutnya. **200** mengembalikan paginasi Laravel berisi 15 entri per halaman. Baca daftar di `data.data`, nomor halaman di `data.current_page` dan jumlah halaman di `data.last_page`.

### GET /api/checkins/today 🔒
**200** `{"data": check-in}` atau `{"data": null}`.

### POST /api/checkins 🔒
Sekali per hari. Server menentukan tanggal hari ini. Kirim empat field di bawah. Untuk mengecek apakah pengguna sudah mengisi, gunakan `GET /api/checkins/today`.

| Field | Aturan |
|---|---|
| `sleep_hours` | wajib, 0–24 |
| `fatigue` | wajib, 1–5 |
| `pain` | wajib, 0–10 (0 = tidak nyeri) |
| `available_minutes` | wajib, 0–600 |

**201** `{"data":{...},"adaptation":...}`. **422** bila sudah check-in hari ini.

### PATCH /api/sessions/{id} 🔒
Body `{"status":"skipped"}` (satu-satunya nilai yang diterima). **200** `{"data": sesi, "adaptation": ...}`. **404** bila sesi milik pengguna lain. **422** bila sesi sudah `done` atau `skipped`.

## Adaptasi dan dasbor

### GET /api/adaptations 🔒
Riwayat keputusan adaptasi, terbaru dulu (maks 100). **200** `{"data":[{"rule_code","action","reason","before","after","created_at",...}]}`

### GET /api/dashboard 🔒
```json
{"data":{
  "has_plan": true,
  "week": 1,
  "weeks_total": 4,
  "sessions_this_week": [...],
  "compliance_percent": 100,
  "checkin_today": false,
  "last_adaptation": {...}
}}
```
`compliance_percent`: sesi selesai dibagi sesi yang jadwalnya sudah jatuh tempo minggu ini (tanpa sesi `rest`), `null` bila belum ada yang jatuh tempo.

## Mesin adaptasi

Dievaluasi setiap ada catatan lari, check-in, atau sesi dilewati. Prioritas **R1 → R2 → R4 → R3**, hanya satu aturan per evaluasi. Aturan yang sama tidak diterapkan ulang dalam jendelanya (R1/R2: hari yang sama, R3/R4: minggu rencana yang sama); selama aturan berprioritas lebih tinggi masih terpenuhi, aturan di bawahnya tidak dijalankan.

| Kode | Kondisi | Aksi |
|---|---|---|
| R1 Nyeri | nyeri check-in hari ini ≥ 4 (jalur Recovery ≥ 3) | `rest`: sesi terbuka berikutnya menjadi istirahat |
| R2 Kelelahan | RPE ≥ 8 pada 2 lari terakhir, atau kelelahan ≥ 4 dua hari berturut-turut | `deload`: target sesi berikutnya × 0,8 |
| R4 Terlewat | ≥ 2 sesi dilewati di minggu berjalan | `hold`: target minggu depan = target minggu ini |
| R3 Lancar | 3 sesi terakhir selesai, RPE ≤ 6, tanpa nyeri | `progress`: target minggu depan = minggu ini × 1,1 |

Ambang di `backend/config/adaptation.php` masih **placeholder** sampai sumbernya ditetapkan (SRS TBD-04). Uji unit: `php artisan test --testsuite=Unit`.

## Postman

| File | Isi |
|---|---|
| `runadapt.postman_collection.json` | Semua endpoint, termasuk kasus negatif dan skenario R1–R4, dengan test otomatis |
| `runadapt-lokal.postman_environment.json` | `base_url` lokal |
| `runadapt-vm.postman_environment.json` | `base_url` VM lab (lewat VM-frontend) |

### Cara pakai
1. Postman → **Import** → pilih ketiga file. Hapus koleksi lama `RunAdapt - Profil & Rencana (PR 2)` dan `RunAdapt - Lari, Check-in & Adaptasi (PR 3+4)` bila masih ada.
2. Pilih environment di kanan atas.
3. Klik kanan koleksi **RunAdapt API** → **Run collection** → **Run**. Semua test harus hijau.

Akun demo: `edi@test.com` / `rahasia123` (variabel `demo_email` dan `demo_password` di tab **Variables** koleksi). Folder Skenario R1–R4 membuat akun uji baru (`uji-r1-...@test.com` dan seterusnya) tiap kali dijalankan. Semua akun ini hanya untuk pengujian.

### Urutan
Sistem → Auth → Profil & Rencana → Skenario R1 nyeri → Skenario R2 kelelahan → Skenario R4 sesi terlewat → Skenario R3 lancar.

Skenario memakai template **health pemula 3 sesi**. Bila angka di `plan_templates.php` atau `adaptation.php` diubah, test yang memeriksa angka pasti (R2 2,4 km, R4 2,0 km, R3 2,2 km) ikut perlu disesuaikan.
