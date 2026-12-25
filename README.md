# LogiPop

Website belajar musik untuk anak umur 4 sampai 8 tahun. HTML, CSS, dan JavaScript biasa, tanpa proses build.

## Menjalankan
Pakai salah satu:
- VS Code: pasang ekstensi Live Server, klik kanan `index.html`, lalu pilih Open with Live Server.
- Terminal: `python3 -m http.server 8000`, lalu buka `http://localhost:8000`.

Tanpa pengaturan Firebase, semua permainan tetap jalan sebagai tamu. Hanya akun yang belum bisa dipakai.

## Alur
    Beranda → Pilih Mode → Pilih Alat Musik ─┬─ Main Bebas ───────────────────→ #/free-play
                                             └─ Belajar / Tantangan → Pilih Lagu → #/play → Hasil

| Mode | Isi |
|---|---|
| Belajar | Balok berhenti sampai nada yang benar ditekan |
| Main Bebas | Bunyikan apa saja, rekam, lalu putar ulang |
| Tantangan | Tekan tepat waktu. Tingkat Mudah, Sedang, atau Sulit |

Halaman lain: Tutorial (`#/tutorial`), Profil (`#/profile`), dan Masuk (`#/masuk`). Jeda permainan: tombol Jeda atau `Esc`.

## Struktur
Yang dipakai website hanya file yang dimuat `index.html`. Urutan `<script>` di sana penting.

    index.html
    js/core/         config (mode), state, router
    js/audio/        bunyi (semua suara dihitung di browser), engine, recorder, midi (pembaca .mid)
    js/data/         songs, songs-extra, songs-latihan
    js/instruments/  registry, nada (Do sampai Do), piano, drum, melodica,
                     bernada (xilofon, angklung, suling, ukulele, kalimba)
    js/components/   pemandangan (langit parallax), hewan, ikon, navbar, dialog, toast,
                     piano-keyboard, drum-kit, papan-nada, recorder-controls, wave,
                     parent-pin, profile-form, audio-keys, fx
    js/game/         rules (aturan dan skor), tile-renderer, drum-stage, backing (pengiring)
    js/profile/      profile-store (data profil), profile-hooks
    js/firebase/     akun, config.example (contoh pengaturan)
    js/pages/        satu file per halaman
    css/tema.css         warna, huruf, tombol, margin, dan kartu semua halaman
    css/pemandangan.css  langit, parallax, dan gerak hewan
    css/game.css         layar permainan
    css/profile.css      halaman Profil dan dialognya
    css/instruments/     piano, papan (alat bernada), drum
    assets/gambar/   logo, ikon tab, gambar alat musik, mode, dan lagu (SVG)
    assets/drum/     gambar bagian drum
    assets/midi/     contoh file MIDI untuk latihan
    assets/songs/    tempat MP3 pengiring (opsional)
    firestore.rules  aturan akses database
    firebase.json    pengaturan Firebase Hosting dan header keamanan
    vercel.json      pengaturan Vercel, dengan header keamanan yang sama
    scripts/vercel.mjs   menyiapkan folder dist/ saat deploy di Vercel

## Mengubah tampilan
- **Warna dan ukuran:** ubah variabel di bagian atas `css/tema.css`. Semua halaman ikut berubah.
- **Waktu di tiap halaman:** `WAKTU` di `js/components/pemandangan.js`. 0 = pagi, 1 = malam.
- **Warna langit dan kota:** `PAL` di file yang sama.
- **Warna nada:** `js/instruments/nada.js`.

## Tombol keyboard
Tombol bawaan ada di satu baris, dan letak tangannya sama untuk semua alat musik: tangan kiri `A S D F`, tangan kanan `G H J K`.

| Tombol | A | S | D | F | G | H | J | K |
|---|---|---|---|---|---|---|---|---|
| Alat bernada | Do | Re | Mi | Fa | Sol | La | Si | Do tinggi |
| Drum | Hi-hat | Snare | Tom 1 | Bass | Tom 2 | Floor Tom | Simbal | |

Tuts hitam piano memakai `W E T Y U`, tepat di atas tuts putihnya. Semua tombol bisa diganti di halaman Profil.

## Menambah alat musik
Alat dengan delapan nada (Do sampai Do):
1. Tambahkan satu baris di `js/instruments/bernada.js`.
2. Simpan gambarnya sebagai `assets/gambar/<id>.svg`.
3. Tambahkan bunyinya di `BUAT` dalam `js/audio/bunyi.js`. Tanpa ini, alat memakai bunyi tiup.
4. Tambahkan bentuknya di `css/instruments/papan.css` dengan kelas `.papan--<id>`.

Alat dengan bentuk lain: buat `js/instruments/<id>.js` berisi `L.instruments.register({...})`, lalu muat di `index.html`. Penjelasan isiannya ada di `js/instruments/registry.js`.

Alat baru langsung muncul di semua mode dan di Tutorial.

## Menambah lagu
Tambahkan satu baris di `js/data/songs-latihan.js`. Nada ditulis `NADA:KETUKAN`, dan `R` berarti diam:

    { id: 'laguku', title: 'Laguku', level: 'Mudah', bpm: 96, not: 'C4:1 D4:1 E4:2 R:1 G4:1' }

- Nada yang tersedia: `C4 D4 E4 F4 G4 A4 B4 C5`. Bagian drum dibuat otomatis.
- Gambarnya `assets/gambar/<id>.svg`, atau pakai gambar lagu lain dengan `gambar: 'mary'`.
- Anak juga bisa membuka file `.mid` sendiri (maksimal 2 MB) lewat tombol Buka MIDI di halaman Pilih Lagu. File itu hanya dibaca di browser.
- MP3 pengiring `pelangi.mp3` dan `bintang-kecil.mp3` belum disertakan. Tanpa MP3, pengiringnya dibuat di browser.

## Profil dan PIN orang tua
- Sampai 5 profil anak per perangkat, masing-masing dengan kemajuan dan pengaturan sendiri. Data disimpan di localStorage.
- Umur anak menentukan tempo dan tingkat awal.
- Nada panjang (2 ketuk atau lebih) harus ditahan di piano, angklung, suling, dan melodika.
- PIN 4 angka diminta sebelum mengubah atau menghapus profil dan menghapus kemajuan. Lupa PIN: jawab soal perkalian. PIN ini hanya pengaman dari anak, bukan keamanan data.

## Akun (Firebase)
Login memakai username dan kata sandi, tanpa email.

| Data | Disimpan di |
|---|---|
| Username, avatar, kemajuan | Firestore, dokumen `users/{uid}` |
| Kata sandi | Firebase Authentication, dalam bentuk teracak (hash) |
| Token login | Browser anak, diurus Firebase SDK |

Menyiapkannya:
1. Buat project di Firebase Console. Buka Authentication, klik Get started, lalu nyalakan Email/Password.
2. Buat database Firestore, lalu tempel isi `firestore.rules` ke tab Rules.
3. Salin `js/firebase/config.example.js` menjadi `js/firebase/config.js`, lalu isi `apiKey`, `authDomain`, `projectId`, dan `appId`.

Di Firebase Hosting, pengaturan ini dibaca otomatis, jadi `config.js` tidak ikut diunggah. Di Vercel, lihat bagian berikutnya.

**Keamanan**
- `config.js` tidak masuk Git. `apiKey` web bukan rahasia; yang melindungi data adalah `firestore.rules`.
- File service account adalah rahasia dan tidak dibutuhkan website ini. Jangan simpan di folder ini.
- Kata sandi tidak bisa direset lewat email, jadi orang tua perlu mencatatnya.

## Memasang di Vercel
1. Di Vercel, pilih Add New > Project, lalu impor repo GitHub ini. Pengaturan build dibaca dari `vercel.json`, jadi tidak perlu diubah.
2. Buka Settings > Environment Variables, lalu isi nama berikut dengan nilai dari `js/firebase/config.js` di komputermu.

| Nama | Nilai |
|---|---|
| `FIREBASE_API_KEY` | `apiKey` |
| `FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `FIREBASE_PROJECT_ID` | `projectId` |
| `FIREBASE_APP_ID` | `appId` |
| `FIREBASE_APP_CHECK_KEY` | `appCheckKey`, boleh tidak dibuat |

3. Deploy ulang setelah mengisi atau mengubahnya, karena nilainya dibaca saat build.

Kalau mengubah header keamanan, ubah di `vercel.json` dan `firebase.json` sekaligus.
