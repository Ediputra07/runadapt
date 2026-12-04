# VM-backend

Menjalankan **2 instance aplikasi** dalam container di belakang **Nginx** sebagai load balancer.

```
Klien ──▶ VM-backend :80
           └─ lb (nginx:alpine)
                ├─ app1
                └─ app2
```

`app1` dan `app2` menjalankan image Laravel yang sama (dibangun dari `backend/`), dengan konfigurasi yang sama dari `.env`. Hanya `hostname` yang berbeda, sehingga endpoint `/api/health` menunjukkan instance mana yang melayani. Database berada di Supabase (PostgreSQL), di luar VM.

## Isi folder

| File | Fungsi |
|---|---|
| `setup-vm.sh` | Menyiapkan VM Ubuntu bersih: Docker, Docker Compose, Git |
| `compose.yml` | Definisi 3 container: `app1`, `app2`, `lb` |
| `.env.example` | Daftar variabel lingkungan untuk kedua instance. Salin ke `.env` |
| `nginx.conf` | Konfigurasi load balancer round-robin + passive health check |

## Spesifikasi VM (uji di laptop)

| Item | Nilai |
|---|---|
| Hypervisor | VirtualBox |
| OS | Ubuntu Server LTS |
| RAM / CPU / Disk | 1536 MB / 2 vCPU / 15 GB |
| Jaringan | Adapter 1 NAT (internet), Adapter 2 Host-only (akses dari host) |

## Menjalankan

Di VM:

```bash
git clone https://github.com/Ediputra07/runadapt.git
cd runadapt/deploy/vm-backend
bash setup-vm.sh          # sekali saja, lalu logout dan login lagi
cp .env.example .env      # isi APP_KEY dan kredensial Supabase
docker compose up -d --build
docker compose ps         # app1, app2, lb harus Up
```

`APP_KEY` harus **sama** untuk kedua instance (keduanya membaca `.env` yang sama). Kalau berbeda, data terenkripsi dari satu instance tidak bisa dibaca instance lain.

## Pengujian

Ganti `<IP_VM>` dengan IP VM (contoh di laptop: `192.168.56.101`). Jalankan dari komputer host.

**1. Pembagian beban (round-robin)**
```bash
for i in $(seq 1 20); do curl -s -m 5 http://<IP_VM>/api/health | grep -o "app[12]"; done | sort | uniq -c
```
Hasil: sekitar 10 `app1` dan 10 `app2`. Respons lengkap juga harus berisi `"database":"ok"`.

**2. Failover (satu instance mati)**
```bash
# di VM
docker compose stop app1
```
```bash
# di host
for i in $(seq 1 10); do curl -s -m 5 http://<IP_VM>/api/health | grep -o "app[12]"; done | sort | uniq -c
```
Hasil: 10 `app2`, tanpa error. Satu request pertama bisa tertunda sekitar 2 detik saat Nginx mendeteksi `app1` mati.

**3. Pemulihan**
```bash
# di VM
docker compose start app1
```
Tunggu sekitar 10 detik, ulangi uji 1: kembali seimbang.

## Catatan

- Urutan respons tidak selalu selang-seling sempurna (`app1 app1 app2 ...`) karena Nginx memakai beberapa worker process, masing-masing dengan penghitung round-robin sendiri. Yang diuji adalah proporsinya.
- Health check bersifat **pasif**: Nginx (versi open source) baru mengetahui instance mati setelah ada request yang gagal ke instance tersebut.
