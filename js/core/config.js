/* Daftar mode permainan. Data tiap alat musik ada di js/instruments/. */
(function (L) {
  'use strict';

  L.config = {
    // Tiga pilihan di halaman "Pilih Mode"
    modes: [
      { id: 'learning',  title: 'Belajar',    subtitle: 'Balok menunggumu, jadi santai saja.', image: 'assets/gambar/belajar.svg',   needsSong: true },
      { id: 'free-play', title: 'Main Bebas', subtitle: 'Bunyikan apa saja dan rekam lagumu.',           image: 'assets/gambar/bebas.svg',     needsSong: false },
      { id: 'challenge', title: 'Tantangan',  subtitle: 'Tekan tepat waktu dan kumpulkan bintang.',      image: 'assets/gambar/tantangan.svg', needsSong: true }
    ]
  };

  L.helpers = {
    findMode: function (id) { return L.config.modes.find(function (m) { return m.id === id; }); },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    // Kepala kotak halaman: tombol kembali, judul, lalu isi tambahan (sudah berupa HTML)
    kepala: function (kembali, judul, kanan) {
      return '<header class="kotak__kepala"><button class="btn btn--ghost btn--sm" type="button" data-back>' + L.ikon('kembali') + kembali + '</button>' +
        '<h1 class="title">' + judul + '</h1><div class="kepala__kanan">' + (kanan || '') + '</div></header>';
    }
  };
})(window.Logipop = window.Logipop || {});
