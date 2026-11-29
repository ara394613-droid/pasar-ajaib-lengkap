# PASAR AJAIB — Status Tahap D

## Fitur yang ditambahkan

- **Efek suara sintetis** melalui Web Audio API: klik, berhasil, gagal, masuk pasar, dan mulai sesi. Tidak mengunduh musik atau audio pihak ketiga.
- **Kontrol suara global** pada bilah atas; siswa/guru dapat menyalakan atau mematikan efek suara. Audio diaktifkan setelah interaksi pengguna untuk mengikuti kebijakan autoplay browser.
- **Ekspor daftar siswa ke CSV** dari dashboard guru. Isi ekspor adalah snapshot nama, avatar, status online/offline terakhir, dan kode ruangan; tidak menyertakan UID Firebase.
- **Ekspor katalog 63 barang ke CSV**, termasuk kategori, satuan, harga grosir, modal satuan, dan harga eceran.
- **Proteksi CSV formula injection**, escaping tanda kutip/koma, dan BOM UTF-8 agar file lebih mudah dibuka di Excel/LibreOffice.
- **Polish antarmuka**: fokus keyboard yang terlihat, ukuran tombol sentuh, wrapping tombol ekspor, aria-live pada daftar pemain, dan tata letak bilah atas pada layar sempit.
- Tes unit CSV baru ditambahkan ke perintah `npm test`.

## Pengujian yang dijalankan

- `node --check src/main.js`: lulus.
- `node --check src/audio.js`: lulus.
- `node --check src/csv.js`: lulus.
- `npm test`: lulus; 10.000 soal ekonomi lolos pemeriksaan dasar dan tes CSV lulus.

## Batasan dan pekerjaan tersisa sebelum rilis kelas

- Audio Web Audio perlu dicoba pada browser/perangkat sasaran dan volume speaker kelas; browser tanpa Web Audio akan berjalan tanpa efek suara.
- Unduhan CSV harus diuji langsung pada browser sekolah dan perangkat mobile.
- Build Vite dan render Three.js belum diverifikasi di lingkungan ini karena dependensi npm belum terpasang (percobaan instalasi sebelumnya tidak selesai). Jalankan `npm install` lalu `npm run build` di komputer pengembang.
- Ekspor daftar siswa adalah snapshot roster/status presence, bukan rekap transaksi, nilai, atau progres belajar. Fitur transaksi/ledger server-otoritatif dan integrasi gameplay belum tersedia.
- Uji Firebase dengan dua atau lebih klien, aturan keamanan database, deploy Cloud Functions, uji WebGL, serta uji beban 30 siswa masih wajib sebelum digunakan sebagai permainan kelas sungguhan.
