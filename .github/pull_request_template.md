## Ringkasan

<!-- Apa yang diubah dan kenapa, 1–3 kalimat. -->

Terkait: <!-- tautan tugas Notion atau issue, misal #12 -->

## Jenis perubahan

- [ ] feat: fitur baru
- [ ] fix: perbaikan bug
- [ ] docs: dokumentasi
- [ ] chore: konfigurasi, Docker, deployment

## Bagian yang terdampak

- [ ] frontend
- [ ] backend
- [ ] database
- [ ] deploy
- [ ] docs

## Cara menguji

<!-- Langkah yang bisa diikuti reviewer. Contoh:
1. Jalankan `docker compose up`
2. Kirim POST /api/checkins dengan body ...
3. Hasil yang diharapkan: status 201 dan data tersimpan
-->

1.
2.
3.

## Bukti pengujian

<!-- Tempel screenshot (Postman, tampilan UI, log container). Ini dipakai untuk laporan. -->

## Checklist

- [ ] Sudah dijalankan dan diuji di lokal
- [ ] Tidak ada rahasia (`.env`, password, token) yang ikut ter-commit
- [ ] Variabel lingkungan baru sudah ditambahkan ke `.env.example`
- [ ] Perubahan skema database sudah dikabarkan ke Farhan
- [ ] Perubahan endpoint API sudah dikabarkan ke Adimas
- [ ] Dokumentasi diperbarui bila perlu