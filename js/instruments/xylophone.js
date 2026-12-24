/* XILOFON: belum ada suara & kontrol, jadi tampil "Segera hadir".
   Untuk mengaktifkan: isi lanes, sound, createController (lihat registry.js). chart 'piano' = pakai lagu piano. */
(function (L) {
  'use strict';
  L.instruments.register({ id: 'xylophone', name: 'Xilofon Ceria', icon: '🎼', theme: 'mint',
    image: 'assets/images/xylophone.png', chart: 'piano' });
})(window.Logipop = window.Logipop || {});
