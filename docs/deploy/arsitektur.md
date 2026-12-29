# Arsitektur deployment RunAdapt

Peramban mengunduh SPA dari VM-frontend. Setiap panggilan API melewati dua Nginx sebelum mencapai salah satu dari dua container Laravel. Keduanya menyimpan data di basis data PostgreSQL yang sama pada Supabase.

![Alur browser, web, lb, app1 dan app2 ke Supabase](arsitektur.png)

[Sunting diagram di diagrams.net](arsitektur.drawio) · [Panduan operator](runbook.md)

## Batas jaringan

PC lab Windows 11 menjalankan dua VM Ubuntu Server di VirtualBox. Browser di LAN memakai alamat bridged frontend. Laptop di rumah memakai Tailscale pada frontend. Frontend dan backend berbagi jaringan host-only. Backend menggunakan NAT untuk koneksi keluar ke Supabase.

| Mesin | RAM, CPU, disk menurut #17 | Adapter 1 | Adapter 2 | Layanan yang mendengarkan di VM |
|---|---|---|---|---|
| VM-frontend | 1 GB, 1 vCPU, 10 GB | Bridged, DHCP LAN | Host-only, alamat statis frontend | SSH 22, HTTP 80 ke web |
| VM-backend | 3 GB, 2 vCPU, 20 GB | NAT | Host-only, alamat statis backend | SSH 22, HTTP 80 ke lb |

Alamat LAN dapat berubah. Catat alamat aktual melalui `ip -br -4 addr` di setiap VM dan cocokkan alamat host-only backend dengan tujuan proxy frontend. Samarkan alamat pada salinan publik. [README backend](../../deploy/vm-backend/README.md) menyebut RAM 1536 MB dan disk 15 GB, berbeda dari #17. Gunakan **VirtualBox → Settings → System dan Storage** untuk mengonfirmasi alokasi saat membuat laporan. Periksa pula mode adapter di **Network**.

## Perjalanan satu permintaan

1. Container [web](../../deploy/vm-frontend/compose.yml) menyajikan hasil ekspor Next.js dari direktori `site/`. Klik menu memperbarui URL dan tampilan melalui JavaScript. Uji browser 29 Desember menunjukkan hanya dokumen Dasbor yang dimuat sampai pengguna mencapai Check-in.
2. Untuk `GET /api/health`, [Nginx frontend](../../deploy/vm-frontend/default.conf.template) mempertahankan awalan `/api/` dan meneruskan permintaan ke alamat host-only backend. Batas koneksi 5 detik dan batas baca 30 detik.
3. [Compose backend](../../deploy/vm-backend/compose.yml) menerbitkan port 80 untuk `lb`. Di jaringan Docker, [Nginx](../../deploy/vm-backend/nginx.conf) membagi permintaan secara round-robin ke `app1:80` dan `app2:80`. Masing-masing menjalankan [Laravel di Apache](../../backend/Dockerfile). Hanya load balancer memetakan port ke host.
4. Laravel memeriksa koneksi dengan `SELECT 1` dan mengembalikan nama instance serta status database. Untuk operasi terautentikasi, Sanctum memeriksa token. Konfigurasi [PostgreSQL](../../backend/config/database.php) menggunakan skema public. Contoh deployment menetapkan SSL mode require dan port 5432. Gunakan pengaturan koneksi proyek dari pemilik database.

## Pembagian beban dan pemulihan

Jika satu instance gagal, instance lain dapat melayani permintaan. Nginx menunggu hingga 2 detik untuk terhubung. Dengan `max_fails=1` dan `fail_timeout=10s`, satu kegagalan yang memenuhi syarat dalam 10 detik membuat Nginx melewati instance tersebut selama 10 detik. Setelah itu Nginx bisa mencobanya lagi. Kebijakan percobaan ulang mencakup galat koneksi, timeout, HTTP 502, 503 dan 504. HTTP 200 dengan `database: error` tetap dihitung sebagai respons HTTP berhasil oleh Nginx.

Pada uji 29 Desember, pembagian 10 respons app1/app2 berubah dari 6/4 menjadi 0/10 saat app1 dihentikan, lalu 4/6 setelah pemulihan. Dari laptop rumah, API melalui frontend merespons HTTP 200 sementara akses langsung ke alamat host-only backend timeout. Uji dari LAN lab perlu dicatat tersendiri. Kedua VM berbagi satu PC fisik dan dua instance memakai satu database sehingga gangguan host atau database dapat berdampak pada keduanya.

## Kesesuaian dengan tugas

| Kriteria | Implementasi dan bukti |
|---|---|
| SPA dengan database | Next.js, Laravel dan PostgreSQL. Tunjukkan Network dengan Keep log aktif dan filter Doc saat berpindah halaman. |
| Frontend terpisah dari backend | Dua VM. Rekam `hostname` dan `docker compose ps` di masing-masing VM. |
| Minimal dua application server dalam container | `app1` dan `app2` beserta load balancer. Gunakan halaman `/uji.html` untuk menunjukkan kedua nama instance. |
| Database terpisah | Tim memakai PostgreSQL terkelola di Supabase berdasarkan persetujuan dosen yang dilaporkan tim. Redaksi awal tugas meminta container database pada VM terpisah. Lampirkan konfirmasi pengecualian tersebut dalam laporan. |
