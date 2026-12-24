/* PENGAIT OTOMATIS: menghubungkan profil ke permainan TANPA mengubah play.js, rules.js, engine.js, atau backing.js.
   Pasang SETELAH js/game/backing.js, js/game/drum-stage.js, dan js/profile/profile-store.js.

   Yang dilakukan (semua dibungkus, fungsi aslinya tetap dipanggil):
     1. L.createGame     -> saat event 'finish', hasil lagu dicatat ke profil (skor, rekor, lencana).
     2. L.audio.setVolume-> volume akhir = volume yang diminta game x "Efek Suara" di profil.
     3. L.createBacking  -> volume pengiring MP3 = volume game x "Volume Musik" di profil.
   Jika salah satu fungsi tidak ada (mis. proyek diubah), bagian itu dilewati tanpa error.
   Untuk mencabut fitur ini cukup hapus script ini dari index.html. */
(function (L) {
  'use strict';

  /* 1. Catat hasil permainan */
  if (typeof L.createGame === 'function') {
    var createGame = L.createGame;
    L.createGame = function (opts) {
      var game = null, userOnEvent = opts && opts.onEvent;
      var wrapped = Object.assign({}, opts, {
        onEvent: function (type, d) {
          if (userOnEvent) userOnEvent(type, d);
          if (type === 'finish' && game) {
            try { L.profile.recordGame(game); } catch (e) { console.warn('Profil gagal mencatat hasil:', e); }
          }
        }
      });
      game = createGame(wrapped);
      return game;
    };
  }

  /* 2. Efek suara */
  if (L.audio && typeof L.audio.setVolume === 'function') {
    var setVolume = L.audio.setVolume, requested = 1;
    L.audio.setVolume = function (v) { requested = v; setVolume(v * L.profile.settings().effectVolume); };
    L.profile.onChange(function () { L.audio.setVolume(requested); });
    L.audio.setVolume(1);   // terapkan pengaturan tersimpan sejak awal
  }

  /* 3. Volume musik pengiring (file MP3) */
  if (typeof L.createBacking === 'function') {
    var createBacking = L.createBacking;
    L.createBacking = function (chart) {
      var backing = createBacking(chart), setBackingVolume = backing.setVolume, requested = 1;
      function apply() { setBackingVolume(requested * L.profile.settings().musicVolume); }
      backing.setVolume = function (v) { requested = v; apply(); };
      apply();
      return backing;
    };
  }
})(window.Logipop = window.Logipop || {});
