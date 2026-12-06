# Dokumentasi API RunAdapt

Backend: Laravel, autentikasi token (Laravel Sanctum). Semua respons berformat JSON.

> Status: endpoint **sistem dan autentikasi**. Endpoint fitur MVP (profil, rencana, lari, check-in, adaptasi, dasbor) menyusul setelah scope disepakati.

## Base URL

| Lingkungan | Base URL |
|---|---|
| Lokal (laptop, `php artisan serve`) | `http://127.0.0.1:8000` |
| VM-backend (laptop, VirtualBox) | `http://192.168.56.101` |

## Aturan umum

- Selalu kirim header `Accept: application/json`. Tanpa header ini, error validasi Laravel berupa redirect, bukan JSON.
- Untuk body JSON, kirim juga `Content-Type: application/json`.
- Endpoint bertanda 🔒 butuh header `Authorization: Bearer <token>`. Token didapat dari register atau login.
- CORS: hanya origin di variabel `CORS_ALLOWED_ORIGINS` (backend `.env`) yang diizinkan browser.

### Format error

| Status | Arti | Contoh body |
|---|---|---|
| 401 | Token tidak ada atau tidak valid | `{"message":"Unauthenticated."}` |
| 422 | Validasi gagal | `{"message":"...","errors":{"email":["The email has already been taken."]}}` |
| 429 | Terlalu banyak percobaan (login: 6/menit, register: 10/menit) | `{"message":"Too Many Attempts."}` |

## Endpoint

### GET /api/health
Status instance dan koneksi database. Dipakai untuk uji load balancing.

```json
{"status":"ok","instance":"app1","database":"ok","time":"2026-12-04T10:00:00+00:00"}
```

### POST /api/auth/register
| Field | Aturan |
|---|---|
| `name` | wajib, maks 100 karakter |
| `email` | wajib, format email, unik |
| `password` | wajib, min 8 karakter |
| `password_confirmation` | wajib, sama dengan `password` |

**201**
```json
{"user":{"id":1,"name":"Edi","email":"edi@test.com","created_at":"...","updated_at":"..."},"token":"1|AbC..."}
```

### POST /api/auth/login
| Field | Aturan |
|---|---|
| `email` | wajib |
| `password` | wajib |

**200**: sama seperti register. **422** bila email atau kata sandi salah (`errors.email`).

### POST /api/auth/logout 🔒
Mencabut token yang dipakai pada request ini.

**200**
```json
{"message":"Berhasil keluar."}
```

### GET /api/me 🔒
**200**
```json
{"user":{"id":1,"name":"Edi","email":"edi@test.com","created_at":"...","updated_at":"..."}}
```

## Postman

File di folder ini:

| File | Isi |
|---|---|
| `runadapt.postman_collection.json` | Semua request di atas, termasuk kasus negatif, dengan test otomatis |
| `runadapt-lokal.postman_environment.json` | `base_url` lokal |
| `runadapt-vm.postman_environment.json` | `base_url` VM-backend |

### Cara pakai
1. Postman → **Import** → pilih ketiga file.
2. Pilih environment di kanan atas: **RunAdapt - Lokal** atau **RunAdapt - VM laptop**.
3. Jalankan **Auth → Login**. Token tersimpan otomatis ke variabel `token`, dan request 🔒 lain langsung memakainya.
4. Untuk menjalankan semua sekaligus: klik kanan koleksi → **Run collection** → **Run**. Semua test harus hijau.

Akun demo yang dipakai koleksi: `edi@test.com` / `rahasia123` (ubah di tab **Variables** koleksi bila berbeda). Akun ini hanya untuk pengujian; jangan dipakai di luar lingkungan uji.

### Urutan Run collection
Health → Register (unik) → Register (email dipakai) → Login → Login (salah) → Me → Me (tanpa token) → Logout.

Kalau **Login (kata sandi salah)** dijalankan lebih dari 6 kali dalam semenit, login akan terkena batas 429. Tunggu satu menit.
