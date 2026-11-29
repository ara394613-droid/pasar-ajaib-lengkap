# PASAR AJAIB — Status Tahap C

## Implementasi pada paket ini

- Integrasi Three.js sebagai dependensi proyek Vite.
- Adegan pasar 3D prosedural tanpa aset eksternal: lantai dan lorong pasar, lima lapak tematik, atap terpal, meja/kotak kayu, keranjang, barang dagangan berbentuk model sederhana, papan nama, timbangan analog, gerobak, lampu, dan pencahayaan pagi.
- Karakter NPC pembeli dengan variasi warna kulit, pakaian, rambut/topi, serta karakter pedagang dan karakter pemain.
- Gerakan NPC, ayunan kaki, gerak ringan terpal, dan aksi tombol sapa/timbang/kemas.
- Kamera dapat diputar dengan drag dan zoom dengan roda mouse; mendukung sentuhan melalui pointer events.
- Pengaturan kualitas Rendah/Sedang/Tinggi (pixel ratio dan bayangan), layout responsif, serta pilihan kurangi animasi.
- Adegan diinisialisasi saat siswa berhasil masuk ruangan.

## Batasan yang diketahui

- Model karakter dan benda adalah geometri prosedural sederhana, bukan model PBR/scan realistis atau rig karakter profesional.
- Belum ada sinkronisasi posisi/avatar pemain secara real-time antar klien; Firebase presence/roster yang sudah ada tetap terpisah dari scene.
- NPC bergerak sebagai dekorasi; belum memiliki AI antrean, tawar-menawar, pathfinding, atau reaksi wajah berbasis hasil transaksi.
- Aksi timbang/kemas/sapa adalah animasi visual lokal, belum mengirim transaksi ekonomi.
- Tidak ada audio pada Tahap C; audio dijadwalkan Tahap D.
- Kualitas grafik dapat diubah, tetapi jumlah NPC ditetapkan saat scene dibuat dan tidak berubah saat tombol kualitas ditekan.

## Pemeriksaan

- `node --check src/market3d.js`: lulus.
- `node --check src/main.js`: lulus.
- `npm test`: lulus; tes ekonomi yang sudah ada melaporkan 63 produk, 16 tipe soal, 10.000 soal lolos pemeriksaan dasar.
- `npm install --no-audit --no-fund`: tidak selesai dalam batas waktu lingkungan ini; dependensi Three.js dan Vite belum tersedia lokal.
- `npm run build`: belum berhasil karena executable Vite belum tersedia (`vite: not found`), bukan karena kesalahan sintaks yang terdeteksi.
- Render WebGL aktual, uji HP, uji browser, dan uji dua klien belum dapat dinyatakan lulus.
