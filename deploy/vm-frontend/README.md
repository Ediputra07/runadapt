# VM-frontend

Menyajikan SPA dan menjadi **satu-satunya pintu masuk** dari jaringan lab. Permintaan ke `/api/` diteruskan ke VM-backend lewat jaringan host-only, sehingga VM-backend tidak perlu terbuka ke LAN.

```
Browser (PC/laptop di LAN lab)
   │  http://<IP bridged VM-frontend>
VM-frontend: nginx (container)
   ├─ /        → file statis di site/ (SPA)
   └─ /api/    → BACKEND_URL (VM-backend: lb → app1, app2) → Supabase
```

## Isi folder

| File | Fungsi |
|---|---|
| `compose.yml` | Container `web` (nginx:alpine) |
| `default.conf.template` | Konfigurasi Nginx; `${BACKEND_URL}` diisi dari `.env` saat container mulai |
| `.env.example` | `BACKEND_URL` (alamat VM-backend dari sisi VM-frontend) |
| `site/` | Hasil build SPA yang disajikan Nginx, termasuk halaman uji `/uji.html` |

## Spesifikasi VM

| Item | Nilai |
|---|---|
| RAM / CPU / Disk | 1 GB / 1 vCPU / 10 GB |
| Adapter 1 | **Bridged** ke Ethernet lab (IP `10.5.8.x` dari DHCP) — akses dari LAN dan internet |
| Adapter 2 | **Host-only** — menjangkau VM-backend `192.168.56.101` |

## Menjalankan

```bash
git clone https://github.com/Ediputra07/runadapt.git
bash runadapt/deploy/vm-backend/setup-vm.sh   # Docker + firewall (skrip yang sama)
# logout, login lagi
cd ~/runadapt/deploy/vm-frontend
cp .env.example .env
docker compose up -d
```

## Pengujian

Buka `http://<IP bridged VM-frontend>` dari browser PC lab atau laptop di LAN lab.

1. **Load balancing:** klik "Kirim 10 request". Penghitung app1 dan app2 sama-sama bertambah.
2. **Login lewat frontend:** login dengan akun uji, lalu "Cek /api/me" menampilkan data user.
3. **Backend tidak terbuka ke LAN:** dari laptop lain di LAN, `http://192.168.56.101` tidak dapat dibuka. Hanya PC lab (host) dan VM-frontend yang bisa menjangkaunya.

## Memasang SPA

### 1. Laptop, Git Bash

Setelah PR masuk ke main, gunakan Node.js 22.6+ atau 24 dan alias SSH `rf`.
Build di checkout sementara agar file lokal dan arsip sebelumnya tetap aman.
Jalankan `npm run build` agar langkah `postbuild` menyiapkan data navigasi Next.js di Windows.

```bash
(
  set -eo pipefail
  cd ~/Documents/runadapt
  git fetch origin main
  git rev-parse --short origin/main
  build=$(mktemp -d)
  git archive origin/main frontend | tar -xf - -C "$build"
  cd "$build/frontend"
  npm ci
  npm run build
  npm run test:export
  tar -czf ../spa-next.tar.gz -C out .
  scp ../spa-next.tar.gz rf:~/
)
```

### 2. VM-frontend

Setelah transfer sukses, jalankan `ssh rf` dari laptop. Pada VM cek `date -Is` dan pastikan jamnya sesuai. Jalankan dari akun pemilik repo.

```bash
(
  set -e
  cd ~/runadapt
  test "$(git branch --show-current)" = main
  git pull --ff-only origin main
  git rev-parse --short HEAD
  cd deploy/vm-frontend
  baru=$(mktemp -d ./site-new.XXXXXX)
  tar -xzf ~/spa-next.tar.gz -C "$baru"
  test -s "$baru/index.html"
  test -s "$baru/signup/__next.signup.__PAGE__.txt"
  chmod -R a+rX "$baru"
  cadangan="site-backup-$(date +%s)"
  if [ -d site ]; then mv site "$cadangan"; echo "$cadangan"; fi
  mv "$baru" site
  docker compose up -d --force-recreate web
  docker compose exec -T web nginx -t
  docker compose ps
)
```

### 3. Verifikasi di VM-frontend dan browser

```bash
curl -fsS http://localhost/api/health
curl -fsS http://localhost/signup/__next.signup.__PAGE__.txt | head -c 100
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost/signup/__hilang.txt
```

Harapkan database `ok`, data navigasi berupa teks Next.js, dan HTTP 404 untuk berkas yang hilang.
Di laptop buka beranda, tekan Ctrl+Shift+R, lalu klik **Daftar → Masuk**.
Sesudah login cek **Dasbor → Rencana → Check-in** dan tanggal sesi dalam WIB.
Halaman uji load balancing tersedia di `/uji.html`.
