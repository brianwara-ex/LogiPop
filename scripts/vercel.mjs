/* Dijalankan Vercel saat deploy (lihat buildCommand di vercel.json).
   1. Menyalin file website ke folder dist/. README, aturan database, dan skrip tidak ikut.
   2. Menulis dist/js/firebase/config.js dari Environment Variables di dashboard Vercel.
   Tanpa variabel itu website tetap jalan, tetapi hanya untuk tamu (tanpa login). */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const DIST = 'dist';
const WAJIB = { apiKey: 'FIREBASE_API_KEY', authDomain: 'FIREBASE_AUTH_DOMAIN', projectId: 'FIREBASE_PROJECT_ID', appId: 'FIREBASE_APP_ID' };
const isi = (nama) => (process.env[nama] || '').trim();

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST);
for (const f of ['index.html', 'css', 'js', 'assets']) {
  cpSync(f, `${DIST}/${f}`, { recursive: true, filter: (p) => !/(^|\/)(\.[^/]+|config(\.example)?\.js)$/.test(p) || p === 'js/core/config.js' });
}

const kurang = Object.values(WAJIB).filter((nama) => !isi(nama));
if (kurang.length) {
  console.warn(`Login akun MATI. Environment Variables yang belum diisi: ${kurang.join(', ')}`);
} else {
  const config = Object.fromEntries(Object.entries(WAJIB).map(([kunci, nama]) => [kunci, isi(nama)]));
  config.appCheckKey = isi('FIREBASE_APP_CHECK_KEY');
  if (/PRIVATE KEY|private_key/.test(Object.values(config).join())) throw new Error('Ini kunci service account, bukan config web. Jangan dipakai di website.');
  writeFileSync(`${DIST}/js/firebase/config.js`, `window.LOGIPOP_FIREBASE = ${JSON.stringify(config, null, 2)};\n`);
  console.log(`Login akun siap untuk project ${config.projectId}.`);
}
