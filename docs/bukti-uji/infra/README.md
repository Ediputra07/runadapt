# Uji load balancing, failover dan pemulihan RunAdapt

**29 Desember 2026 · VM lab · Waktu WIB**

Penguji membuka `/uji.html` di VM-frontend dari laptop lewat Tailscale. Tombol **Kirim 10 request** memanggil `GET /api/health`. Nginx meneruskan permintaan ke load balancer di VM-backend. Penghitung menunjukkan instance yang menjawab.

| Bukti | Waktu | Kondisi menurut penguji | app1 | app2 | Respons terakhir | Kesimpulan |
|---|---|---|---:|---:|---|---|
| V2 | 04:06:19 | Kedua instance aktif | 6 | 4 | app1, HTTP 200, database ok | Kedua instance melayani permintaan. |
| V3 | 04:07:58 | app1 dihentikan | 0 | 10 | app2, HTTP 200, database ok | app2 melayani seluruh permintaan saat app1 berhenti. |
| V4 | 04:09:11 | app1 dinyalakan kembali | 4 | 6 | app2, HTTP 200, database ok | app1 kembali melayani permintaan bersama app2. |

Dalam tiga putaran, kedua penghitung mencatat total 30 respons, masing-masing 10 per putaran. Pembagian beban kembali berjalan setelah pemulihan. Halaman uji hanya menampilkan rincian respons terakhir tiap putaran. Status database untuk setiap permintaan memerlukan log tambahan.

Ketiga PNG berasal dari laptop penguji. Waktu pada tabel mengikuti respons API. Waktu tangkapan layar berturut-turut 04:06:30, 04:08:02 dan 04:09:16 WIB. Salinan lokal cocok dengan berkas asli berdasarkan SHA-256.

## Uji terminal VM-backend, 30 Desember 2026

Penguji mengirim permintaan ke `http://localhost/api/health` melalui Nginx di VM-backend. Waktu berikut berasal dari respons pertama dan terakhir dalam setiap putaran (WIB). Penguji memeriksa status HTTP dan nilai `database` pada setiap respons.

| Bukti | Waktu | Kondisi | app1 | app2 | HTTP 200 dan database ok |
|---|---|---|---:|---:|---:|
| V31 | 07.21.34-07.21.49 | Ketiga container aktif | 3 | 3 | 6/6 |
| V32 | 07.24.16-07.24.30 | app1 berhenti, app2 dan lb tetap aktif | 0 | 10 | 10/10 |
| V33 | 07.26.29-07.26.50 | app1 kembali aktif bersama app2 dan lb | 5 | 5 | 10/10 |

Saat app1 berhenti, app2 melayani seluruh permintaan uji. Di akhir V32, Compose menyalakan kembali app1. Pada V33, app1 menjawab permintaan pertama dan kedua instance bergantian melayani sepuluh permintaan. Pengujian ini mencakup 26 permintaan health ke load balancer backend. Jalur melalui VM-frontend diuji terpisah pada V2-V4.

## Status container dan firewall kedua VM (#19)

| Bukti lokal | Hasil Docker Compose | Port yang dipublikasikan ke host |
|---|---|---|
| V12 · runadapt-frontend, 18.49 WIB | Nginx `web` berjalan 57 menit | `web` pada TCP 80 |
| V13 · runadapt-backend, 18.52 WIB | Nginx `lb` dan dua instance Laravel `app1` dan `app2` berjalan 4 jam | Hanya `lb` pada TCP 80. Kedua aplikasi memakai port internal 80. |

UFW aktif di kedua VM. Kebijakan bawaan menolak trafik masuk dan trafik yang diteruskan, serta mengizinkan trafik keluar. Aturan mengizinkan TCP 22 dan 80 dari semua sumber IPv4 dan IPv6.

Kedua salinan PNG cocok dengan sumber berdasarkan SHA-256.

## Akses dari laptop dan VM-frontend

Pada 29 Desember 2026, penguji memanggil `GET /api/health` melalui tiga jalur dengan batas waktu koneksi 5 detik.

| Bukti lokal | Jalur | Hasil |
|---|---|---|
| V15 · VM-frontend | VM-frontend langsung ke alamat host-only VM-backend | 18.55.50 WIB, HTTP 200, app1, database ok |
| V14 · Laptop | Laptop di rumah lewat Tailscale ke VM-frontend | 18.56.14 WIB, HTTP 200, app2, database ok |
| V14, permintaan kedua | Laptop di rumah langsung ke alamat host-only VM-backend pada TCP 80 | Koneksi habis waktu setelah 5.016 ms. curl melaporkan galat 28 dan kode 000 karena tidak menerima respons HTTP. |

VM-frontend berhasil menjangkau backend. Laptop di rumah hanya berhasil melalui frontend pada percobaan ini. Uji dari perangkat lain di LAN lab masih diperlukan untuk memverifikasi akses dari LAN. Hasil ini belum mengidentifikasi penyebab timeout.

Salinan V14 dan V15 cocok dengan sumber berdasarkan SHA-256.

## Lampiran pengujian #19

Klik kode untuk membuka salinan publik. Blok hitam menutup akun, alamat jaringan, bagian desktop pribadi dan keluaran di luar putaran uji. Penguji menyimpan sumber secara terpisah. Kolom SHA-256 mengacu pada sumber sebelum penyamaran.

| Salinan publik | Berkas lokal | SHA-256 berkas asli |
|---|---|---|
| [V2](V2.png) | V2-normal.png | `02e0d704f3dc3fd43b353209cb202fee5f4bfe39c1ed1b7f2fce66336dc063f0` |
| [V3](V3.png) | V3-failover.png | `bb0115183f5a893ea12171f176d76d5bb255b9196c4c00cf0c3fce5e61f9cc3b` |
| [V4](V4.png) | V4-pemulihan.png | `a799190060cfa7054ba998f5c67687254bb6edc45fab4a4710c4a0dd78e2ad34` |
| [V12](V12.png) | V12-vm-frontend.png | `6c42c8e5a0f4d8b3f2e6d8eacb87f64ad539ab0b913a6f41b9f250c1fd0a4f41` |
| [V13](V13.png) | V13-vm-backend.png | `f621c6819eee5c943c2f1f4c2ae02380f80b2105ff24cf6762cf38f2200d74cf` |
| [V14](V14.png) | V14-akses-laptop.png | `ff3715e11dde42f6f50a0dd6f130e33ce284a70e16095e304cedd2c9e956168a` |
| [V15](V15.png) | V15-akses-frontend.png | `52109823d25824b17cd238ed456d5cef6a26b8ed629f9d7c759bbf94e9864767` |
| [V31](V31.png) | V31-backend-normal.png | `b0a39544e05ed56f67164cae5989bd641ae6b679a8704bba40d995551af02c8e` |
| [V32](V32.png) | V32-failover-app1.png | `0e61b475e075a72604755adf8dcdd471c9a68c9a20159f43278c6a78b6b974ea` |
| [V33](V33.png) | V33-pemulihan-app1.png | `4a53271863722cced7f1e36e3b928b7e67423abddcfe96119ba0a2445cddef2f` |

### Pemeriksaan sebelum penutupan

- [x] Rekam status Compose dan respons terminal saat normal, failover dan pemulihan (V31-V33).
- [x] Lampirkan status layanan dan firewall kedua VM (V12-V13), pengujian dari laptop (V2-V4 dan V14) serta akses dari VM-frontend (V15).
- [ ] Uji dari perangkat lain di LAN lab dan bandingkan dengan V14. Pastikan perangkat memakai alamat bridged frontend dan catat jalur yang dipakai. Buka aplikasi, lalu buka `/uji.html` dan kirim 10 permintaan. Rekam penghitung, respons terakhir dan waktu. Jika gagal, catat juga galatnya.
- [ ] Minta satu anggota tim memeriksa lima kategori bukti, keterbacaan hasil dan privasi sebelum merge.

Samarkan alamat di bilah URL, akun dan elemen pribadi pada bukti tambahan. Simpan waktu, nama layanan dan hasil asli agar penguji lain bisa memeriksanya.
