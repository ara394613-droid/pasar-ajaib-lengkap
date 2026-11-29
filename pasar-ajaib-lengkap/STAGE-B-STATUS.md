# PASAR AJAIB — Tahap B (fondasi ekonomi & generator)

## Sudah dibuat pada tahap ini
- Bank data terpisah `src/market-data.js`: 63 barang, kategori, satuan, harga beli per unit, harga grosir paket 5 unit, harga eceran, emoji.
- `src/economy.js`: 16 tipe soal, tiga tingkat kesulitan, pembangkit acak, pilihan jawaban unik, parser angka Indonesia, evaluasi jawaban, dan kalkulasi nilai stok/kekayaan.
- `tests/economy.test.js`: pemeriksaan 10.000 soal; memeriksa bank barang, jawaban tidak negatif, empat pilihan unik, jawaban benar tepat sekali, evaluasi benar/salah, parser angka, dan perhitungan kekayaan.
- Label antarmuka disesuaikan menjadi Matematika Kelas 4.

## Belum selesai / tidak boleh dianggap siap kelas
- Generator masih merupakan modul lokal; belum dipakai untuk alur transaksi live.
- Belum ada ledger transaksi server yang otoritatif untuk kulakan, penjualan, belanja siswa, stok, reputasi, dan kekayaan akhir. Karena itu hasil ekonomi belum aman dari manipulasi klien.
- Belum ada integrasi soal server-issued + answer key privat per siswa.
- Dashboard belum menampilkan peringkat, akurasi per tipe soal, atau laporan harian.
- Belum diuji dengan Firebase aktif, dua browser/perangkat, 30 siswa, reconnect, maupun permainan penuh.
- Build Vite belum dapat dijalankan di lingkungan kerja ini karena dependensi `vite` belum terpasang (`vite: not found`). Sintaks modul dan test Node berhasil.

## Pengujian yang berhasil
Jalankan `npm test` dari folder proyek. Hasil yang dicatat saat pengembangan: 63 produk, 16 tipe soal, 10.000 iterasi pemeriksaan lulus.

Catatan: tes tersebut adalah tes unit generator dan aturan data, bukan uji end-to-end multiplayer atau uji keamanan produksi.

## Perbaikan setelah pemeriksaan Tahap C
- Ditemukan kasus batas acak pada `compare_promos`: potongan rupiah dapat melebihi nilai belanja kecil sehingga jawaban menjadi negatif.
- Potongan Promo B kini dibatasi agar harga akhir minimal Rp500.
- Setelah perbaikan, suite `npm test` dijalankan 5 kali berturut-turut; setiap run memeriksa 10.000 soal dan semuanya lulus (total 50.000 soal yang dibangkitkan selama lima run).
