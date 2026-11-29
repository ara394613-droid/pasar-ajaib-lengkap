# Panduan PASAR AJAIB ke GitHub Pages (tanpa CMD)

Paket ini disiapkan sesuai alur: ambil konfigurasi Web App di Firebase Console, tempel ke file proyek, lalu unggah folder proyek ke GitHub. GitHub Actions akan melakukan build dan menerbitkan website otomatis.

## 1. Ambil konfigurasi dari Firebase

1. Buka Firebase Console dan pilih proyek Anda.
2. Klik ikon roda gigi **Project settings** > **General**.
3. Pada bagian **Your apps**, pilih aplikasi Web (ikon `</>`). Jika belum ada, buat Web App terlebih dahulu.
4. Pilih **SDK setup and configuration** > **Config**.
5. Salin nilai `apiKey`, `authDomain`, `databaseURL`, `projectId`, dan `appId`.

## 2. Tempel konfigurasi ke proyek

1. Ekstrak ZIP ini.
2. Buka `pasar-ajaib-lengkap/src/firebase.js` dengan Notepad atau editor teks.
3. Ganti lima teks `TEMPEL_...` dengan nilai yang sesuai dari Firebase Console. Contoh format:

```js
const firebaseConfig = {
  apiKey: 'AIza...',
  authDomain: 'nama-proyek.firebaseapp.com',
  databaseURL: 'https://nama-proyek-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'nama-proyek',
  appId: '1:123456789:web:abcdef',
};
```

Gunakan nilai persis dari proyek Anda, jangan gunakan contoh di atas. Jika `databaseURL` tidak muncul di objek Config, buka Realtime Database di Firebase Console dan salin URL database proyek Anda. Pastikan Realtime Database sudah dibuat.

Jika Cloud Functions Anda tidak berada di `asia-southeast1`, ubah argumen terakhir pada `getFunctions(app, 'asia-southeast1')` ke region proyek Anda.

**Penting:** yang ditempel adalah konfigurasi Firebase Web App, bukan file service-account JSON, bukan private key Admin SDK, dan bukan token rahasia.

## 3. Unggah ke GitHub

1. Buat repository bernama `pasar-ajaib`.
2. Ekstrak ZIP dan buka folder `pasar-ajaib-lengkap`.
3. Unggah seluruh ISI folder tersebut ke root repository GitHub (jangan mengunggah folder pembungkusnya saja).
4. Pastikan folder tersembunyi `.github/workflows` ikut terunggah. Di Windows, aktifkan File Explorer > View > Show > Hidden items.
5. Klik **Commit changes** pada GitHub.

## 4. Aktifkan GitHub Pages

1. Buka repository > **Settings** > **Pages**.
2. Pada **Build and deployment** > **Source**, pilih **GitHub Actions**.
3. Buka tab **Actions**. Workflow akan berjalan otomatis setelah commit. Tunggu sampai job selesai dengan tanda centang hijau.
4. Alamat website: `https://USERNAME.github.io/pasar-ajaib/` (ganti USERNAME dengan username GitHub Anda).

## 5. Pengaturan Firebase

- Firebase Authentication > Settings > Authorized domains: tambahkan `USERNAME.github.io`.
- Aktifkan metode login yang memang digunakan aplikasi (misalnya Anonymous untuk siswa dan Email/Password untuk guru).
- Pastikan Realtime Database Rules membatasi akses sesuai ruang kelas dan identitas pengguna. Jangan memakai rules terbuka untuk produksi.
- Jika memakai Cloud Functions, deploy fungsi ke proyek Firebase dan pastikan region-nya cocok.

## Catatan

- Proyek menggunakan Vite, sehingga GitHub Pages tidak cukup hanya menayangkan `index.html` mentah. GitHub Actions pada paket ini otomatis menjalankan `npm install`, tes, `npm run build`, lalu menerbitkan folder `dist`.
- Firebase Web API key secara desain tersedia di browser. Keamanan data harus ditegakkan melalui Firebase Security Rules, Authentication, App Check (jika digunakan), dan pembatasan API key; jangan pernah memasukkan service-account private key ke repository.
- Build dan uji browser belum dapat dinyatakan lulus sampai workflow GitHub Actions Anda berjalan sukses.
