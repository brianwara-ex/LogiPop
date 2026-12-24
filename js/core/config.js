/* Daftar mode permainan. Data tiap alat musik ada di js/instruments/. */
(function (L) {
  'use strict';

  L.config = {
    // Tiga pilihan di halaman "Pilih Mode"
    modes: [
      { id: 'learning',  icon: '📖', title: 'Learning Mode',  subtitle: 'Belajar Seru',   theme: 'blue', needsSong: true},
      { id: 'free-play', icon: '🎵', title: 'Free Play',      subtitle: 'Bermain Bebas',  theme: 'green', needsSong: false},
      { id: 'challenge', icon: '🏆', title: 'Challenge Mode', subtitle: 'Tantangan Seru', theme: 'orange', needsSong: true}
    ]
  };

  L.helpers = {
    findMode: function (id) { return L.config.modes.find(function (m) { return m.id === id; }); }
  };
})(window.Logipop = window.Logipop || {});
