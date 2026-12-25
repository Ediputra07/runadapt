# VM-frontend

Menyajikan SPA dan menjadi **satu-satunya pintu masuk** dari jaringan lab. Permintaan ke `/api/` diteruskan ke VM-backend lewat jaringan host-only, sehingga VM-backend tidak perlu terbuka ke LAN.

```
Browser (PC/laptop di LAN lab)
   │  http://<IP bridged VM-frontend>
VM-frontend: nginx (container)
   ├─ /        → file statis di public/ (SPA)
   └─ /api/    → BACKEND_URL (VM-backend: lb → app1, app2) → Supabase
```

## Isi folder

| File | Fungsi |
|---|---|
| `compose.yml` | Container `web` (nginx:alpine) |
| `default.conf.template` | Konfigurasi Nginx; `${BACKEND_URL}` diisi dari `.env` saat container mulai |
| `.env.example` | `BACKEND_URL` (alamat VM-backend dari sisi VM-frontend) |
| `public/` | File yang disajikan. Sekarang berisi halaman uji; nanti diganti hasil build SPA |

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

Build dikerjakan di laptop (VM terlalu kecil), lalu hasilnya disalin ke `site/`:

```bash
cd frontend && npm ci && npm run build            # menghasilkan out/
tar -C out -czf ../spa.tar.gz . && cd ..
scp spa.tar.gz rf:~
ssh rf 'cd ~/runadapt && git pull && cd deploy/vm-frontend && rm -rf site && mkdir site && tar -xzf ~/spa.tar.gz -C site && docker compose up -d --force-recreate'
```

Halaman uji load balancing tersedia di `/uji.html`. Pemanggilan API memakai path relatif `/api/...`.
