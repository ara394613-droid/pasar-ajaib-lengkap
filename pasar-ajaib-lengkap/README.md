# PASAR AJAIB — Matematika Kelas 4

Fondasi web game kelas dengan Firebase Authentication, Realtime Database, Cloud Functions, modul ekonomi, generator soal, pasar 3D, efek suara, dan ekspor CSV.

## Deploy GitHub Pages tanpa CMD
Ikuti **[GITHUB-PAGES-PANDUAN.md](GITHUB-PAGES-PANDUAN.md)**. Workflow `.github/workflows/deploy-pages.yml` akan menjalankan instalasi dependensi, tes, build Vite, dan publikasi GitHub Pages setiap kali ada commit ke branch `main`.

Repository GitHub harus bernama `pasar-ajaib` agar URL base Pages sesuai. Isi Firebase melalui Repository Variables bernama `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, dan opsional `VITE_FIREBASE_FUNCTIONS_REGION`.

## Struktur penting
- `src/firebase.js` — konfigurasi Firebase dari environment variables.
- `src/main.js`, `src/style.css`, `index.html` — antarmuka siswa dan guru.
- `src/market3d.js`, `src/market3d.css` — pasar 3D prosedural.
- `src/market-data.js` — bank 63 barang.
- `src/economy.js` — 16 tipe soal dan kalkulasi ekonomi lokal.
- `src/audio.js`, `src/csv.js` — efek suara dan ekspor CSV.
- `functions/index.js` — Cloud Functions.
- `database.rules.json` — aturan Realtime Database.
- `.github/workflows/deploy-pages.yml` — build dan deploy otomatis.

## Pengembangan lokal
Memerlukan Node.js 20 atau lebih baru:
```bash
npm install
npm test
npm run dev
```

## Status dan batasan
Lihat `STAGE-B-STATUS.md`, `STAGE-C-STATUS.md`, dan `STAGE-D-STATUS.md`. GitHub Pages hanya meng-host frontend statis; Authentication, Realtime Database, Database Rules, dan Cloud Functions harus tetap disiapkan di Firebase. Proyek belum boleh digunakan untuk penilaian kompetitif sebelum transaksi server-otoritatif, sinkronisasi aktivitas multiplayer, dan uji lintas perangkat diselesaikan.


## Publikasi GitHub Pages

Paket ini memakai GitHub Actions untuk build dan deploy. Ikuti `GITHUB-PAGES-PANDUAN.md`. Tempel konfigurasi Firebase Web App Anda di `src/firebase.js` sebelum mengunggah isi folder proyek ke repository.
