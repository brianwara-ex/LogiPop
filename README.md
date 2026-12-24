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
