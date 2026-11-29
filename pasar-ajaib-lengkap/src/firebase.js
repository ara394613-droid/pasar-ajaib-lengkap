import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFunctions } from 'firebase/functions';

// CARA PAKAI:
// 1. Buka Firebase Console > Project settings > General > Your apps > SDK setup and configuration > Config.
// 2. Salin nilai dari firebaseConfig milik proyek Anda ke bagian di bawah ini.
// 3. Jangan masukkan service-account JSON / private key di sini.
// Konfigurasi Web Firebase (apiKey, authDomain, dll.) memang dipakai di browser.
const firebaseConfig = {
  apiKey: 'TEMPEL_API_KEY_DARI_FIREBASE',
  authDomain: 'TEMPEL_AUTH_DOMAIN_DARI_FIREBASE',
  databaseURL: 'TEMPEL_DATABASE_URL_DARI_FIREBASE',
  projectId: 'TEMPEL_PROJECT_ID_DARI_FIREBASE',
  appId: 'TEMPEL_APP_ID_DARI_FIREBASE',
};

const missing = Object.entries(firebaseConfig)
  .filter(([, value]) => !value || String(value).startsWith('TEMPEL_'))
  .map(([key]) => key);

if (missing.length) {
  throw new Error(`Konfigurasi Firebase belum diisi: ${missing.join(', ')}. Buka src/firebase.js dan tempel nilai dari Firebase Console.`);
}

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
// Ganti region ini jika Cloud Functions proyek Anda berada di region lain.
export const functions = getFunctions(app, 'asia-southeast1');
