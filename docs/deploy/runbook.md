# Menjalankan RunAdapt di lab

**Operator** memegang akses VirtualBox dan SSH. **Penguji** membuka browser atau Postman. Siapkan kedua VM yang sudah terpasang, akun uji dan akses ke host lab. Pada tiap tahap, lanjutkan setelah pemeriksaan berhasil.

## 1. Nyalakan backend dan periksa database

Di PC lab buka VirtualBox Manager. Pilih VM-backend, buka panah di samping **Start** lalu pilih **Headless Start**. Tunggu sekitar satu menit. Buka **Show** untuk login lewat konsol. Dari rumah, SSH ke backend lewat frontend baru tersedia setelah langkah 2.

Jalankan di **VM-backend**.

```bash
date -Is
cd ~/runadapt/deploy/vm-backend
docker compose ps
docker compose exec -T lb nginx -t
curl -sS --max-time 35 http://localhost/api/health
```

Pastikan jam sesuai, layanan `lb`, `app1`, `app2` berjalan dan Nginx menerima konfigurasinya. Jika layanan belum berjalan, cek `docker compose ps -a` dan jalankan `docker compose up -d` dari direktori yang sama. Setelah database menjawab ok, periksa pembagian beban.

```bash
for i in 1 2 3 4; do
  curl -sS --max-time 35 -w ' HTTP %{http_code}\n' http://localhost/api/health
  sleep 2
done
```

Periksa HTTP 200, `database` bernilai `ok` dan kemunculan kenama kedua instance. Ulangi bila koneksi awal lambat. Jika database tetap error, gunakan tabel diagnosis di bawah.

## 2. Nyalakan frontend

Pilih VM-frontend di VirtualBox dan lakukan **Headless Start**. Masuk lewat konsol atau SSH. Di **VM-frontend** jalankan perintah berikut.

```bash
date -Is
hostname -I
ip -br -4 addr
cd ~/runadapt/deploy/vm-frontend
docker compose ps
docker compose exec -T web nginx -t
curl -fsS -o /dev/null -w 'SPA HTTP %{http_code}\n' http://localhost/
curl -fsS http://localhost/api/health
```

Harapkan `web` berjalan, SPA HTTP 200 dan database ok. Jika alamat bridged berubah, pakai IP LAN baru untuk browser dan variabel `base_url` Postman di LAN. Dari rumah gunakan alamat Tailscale frontend yang sudah disepakati. Di laptop, alias SSH frontend dan backend mengikuti konfigurasi masing-masing anggota.

## 3. Uji dari laptop

1. Buka beranda frontend. Di Chrome, pilih **Network → Keep log → Doc**, kosongkan log, muat ulang dasbor sekali lalu klik Rencana dan Check-in. Hanya dokumen awal yang seharusnya muncul.
2. Buka `/uji.html`, kirim 10 permintaan dan pastikan kedua instance menjawab. Catat angka aktual. Gunakan [prosedur uji backend](../../deploy/vm-backend/README.md#pengujian) untuk demo failover terjadwal dengan operator.
3. Untuk uji lengkap, pilih **RunAdapt - VM lab** lalu **RunAdapt API → Run collection**. Koleksi membuat akun uji dan mengubah data skenario. Simpan ringkasan setiap putaran, termasuk kegagalan. Lihat [panduan Postman](../api/README.md#postman).

## 4. Deploy ulang setelah PR masuk main

Periksa komponen yang berubah dan catat hash versi lama dengan `git rev-parse --short HEAD`. Jika kedua komponen berubah, siapkan API dahulu lalu SPA. Hentikan langkah berikut bila build atau pemeriksaan gagal.

**VM-backend** untuk perubahan Laravel atau konfigurasi load balancer.

```bash
(
  set -e
  cd ~/runadapt
  test "$(git branch --show-current)" = main
  git pull --ff-only origin main
  git rev-parse --short HEAD
  cd deploy/vm-backend
  docker compose config --quiet
  docker compose up -d --build
  docker compose ps
  docker compose exec -T lb nginx -t
)
```

Jika hanya isi berkas Nginx yang berubah, muat ulang dengan `docker compose exec -T lb nginx -s reload` setelah `nginx -t` berhasil. Jika IP internal app berubah, reload juga menyegarkan alamat upstream. Ulangi warm-up pada langkah 1 dan cek lewat frontend.

**VM-frontend** untuk perubahan Next.js atau template Nginx. Ikuti [build di laptop, kirim arsip, cadangkan site dan buat ulang web](../../deploy/vm-frontend/README.md#memasang-spa). Gunakan commit yang sama untuk arsip dan template. Bila perlu kembali ke versi sebelumnya, pasangkan cadangan site dengan template dari commit lama dan buat ulang web. Verifikasi langkah 2–3.

**Database bersama.** Hanya pemilik database menjalankan migrasi dari laptop setelah koordinasi tim. Jangan menjalankan migrasi atau seeder di VM. Hindari merekam isi file lingkungan dan token.

## 5. Diagnosis

| Gejala | Langkah operator |
|---|---|
| VM berhenti di GRUB | Buka **Show** pada VM terkait dan pilih entri Ubuntu biasa. Catat pesan bila proses terhenti lagi. |
| Jam meleset | Bandingkan `date -Is` dengan waktu laptop. Periksa `timedatectl status` dan minta operator menyelaraskan jam sebelum demo. |
| HTTP 504 atau koneksi lambat | Bandingkan health di backend dan frontend. Cek `docker compose logs --tail 30 lb` atau `web` pada VM terkait. Catat waktu dan status sebelum mengulang. |
| HTTP 200 tetapi database error | Periksa properti database setiap respons, catat instance, lalu ulangi langkah 1. Bila kedua instance gagal, periksa konektivitas keluar dan status Supabase bersama pemilik database. |
| Menu macet tetapi URL langsung terbuka | Periksa respons data navigasi di Network, jalankan tes ekspor di laptop dan verifikasi template Nginx sesuai versi build. |
| SSH dari rumah gagal | Periksa koneksi Tailscale laptop dan konfirmasi ke penjaga lab bahwa PC dan kedua VM menyala. Saat frontend mati, jalur SSH melalui frontend juga terputus. |

## 6. Matikan sebelum PC lab dimatikan

Selesaikan rekaman dan pastikan tidak ada penguji aktif. Sebelum batas operasional lab sekitar pukul 22.00 WIB, buka dua sesi terminal. Di VM-backend jalankan `sudo shutdown now` dahulu agar jalur SSH masih tersedia. Tunggu sampai VirtualBox menunjukkan **Powered Off**, lalu jalankan `sudo shutdown now` di VM-frontend. Pastikan keduanya mati sebelum operator mematikan PC.

## Uji serah terima #18

Pada 29 Desember penguji melaporkan health lewat kedua VM, pembagian beban dan putaran Postman yang lulus. Minta anggota kedua mengikuti panduan dari awal tanpa arahan lisan. Catat tanggal, operator, nama kedua instance, hasil health, kendala dan waktu kedua VM selesai dimatikan. Verifikasi mandiri ini masih menunggu pelaksanaan.

### Hasil operator kedua

Operator kedua mengisi tabel ini di komentar #18 setelah mengikuti panduan tanpa arahan lisan. Gunakan akun uji. Bila sistem sedang dipakai, jadwalkan tahap daya bersama tim. Catat langkah yang sudah dijalankan dan biarkan tahap lain tertunda.

| Tahap | Bukti yang dicatat |
|---|---|
| Mulai | Tanggal, jam WIB, revisi, peran operator kedua dan status awal kedua VM. |
| Backend | Catat jam mulai, status layanan dari `docker compose ps` dan satu respons HTTP 200 dengan database ok dari setiap instance. |
| Frontend | Catat jam mulai, status layanan, hasil `nginx -t`, status HTTP beranda dan hasil health lewat frontend. |
| Perangkat kedua | Gunakan IP bridged terbaru dari langkah 2. Catat apakah aplikasi terbuka dari LAN lab. Buka `/uji.html`, kirim 10 permintaan dan rekam pembagian app1/app2 serta respons terakhir (#19). |
| Penutupan | Waktu masing-masing VM mencapai Powered Off menurut VirtualBox, kendala, bagian panduan yang perlu diperbaiki dan bukti tersamarkan. |

Uji akses melengkapi bukti #19 jika kedua VM sudah aktif. Untuk #18, anggota kedua juga harus berhasil menyalakan sistem secara mandiri. Catat bila operator perlu dibantu, perbaiki panduan lalu ulangi bagian yang gagal.
