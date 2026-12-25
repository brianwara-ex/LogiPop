# Logipop

## Alur
    Beranda → Pilih Mode → Pilih Alat Musik ─┬─ Free Play ──────────────→ Main bebas (#/free-play)
                                             └─ Learning / Challenge → Pilih Lagu → Main (#/play) → Skor
Jeda: tombol ⏸ atau `Esc`.

## Menjalankan
Buka `index.html`, atau `python3 -m http.server 8000`. Urutan `<script>` di index.html penting.

## Struktur
    js/core/         config (mode), state, router
    js/instruments/  registry + SATU file per alat musik (data, suara, kontrol)
    js/pages/        satu halaman per langkah, dipakai semua alat musik
    js/game/         rules (skor), tile-renderer, backing (pengiring)
    js/audio/        engine, recorder
    js/components/   navbar, toast, piano-keyboard, drum-kit, recorder-controls, wave
    js/data/         songs
    css/             per halaman; css/instruments/ per alat
    assets/          images, drum, songs

## Menambah alat musik
1. Buat `js/instruments/namaalat.js` berisi `L.instruments.register({...})` (penjelasan field di `registry.js`).
2. Tambahkan `<script>`-nya di `index.html`.
3. Lagu: pakai data yang sudah ada dengan `chart: 'piano'` / `'drum'` (ID nada harus sama),
   atau tambahkan data `namaalat` pada lagu di `js/data/songs.js`.

Halaman Free Play, Learning, Challenge, dan Tutorial otomatis bisa dipakai.
Alat dengan tampilan baru (bukan tuts / pad) perlu satu komponen kontrol di `js/components/`.

MP3 belum disertakan: taruh `pelangi.mp3` dan `bintang-kecil.mp3` di `assets/songs/`.


## Pembaruan LogiPop
- Long note (2 ketuk atau lebih) harus ditahan di Piano dan Melodika. Umur 4–8 menentukan kesulitan awal. Titik drum lebih besar.
- Jalankan: buka folder di VS Code, pasang ekstensi Live Server, klik kanan index.html > Open with Live Server.
- PIN orang tua (4 angka) untuk edit, hapus, dan reset progres. Lupa PIN: jawab soal perkalian. Ini pengaman dari anak, bukan keamanan data.
- Sign Up berfungsi: nama, umur 4–6, dan avatar; profil bisa dipilih, diedit, dan dihapus di halaman Profil. Tanpa profil, anak bermain sebagai Tamu.
- Profil anak lokal: hingga 5 profil, progres dan pengaturan terpisah per profil. Tidak memerlukan login.
- Alat musik aktif: piano, drum, xilofon, dan melodika.
- Xilofon dan melodika mendukung klik/sentuh serta tombol keyboard.
- Challenge Mode memiliki tingkat Mudah, Sedang, dan Sulit. Tempo serta toleransi ketukan menyesuaikan tingkat.
- Beranda menampilkan identitas LogiPop dan pintasan lagu piano.

Catatan: progres disimpan di LocalStorage browser/perangkat. MP3 pengiring `assets/songs/pelangi.mp3` dan `assets/songs/bintang-kecil.mp3` belum disertakan; permainan tetap dapat berjalan dengan chart nada.
