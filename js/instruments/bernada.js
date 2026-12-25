/* Xilofon, angklung, suling, ukulele, dan kalimba. Lagunya memakai chart 'piano' (satu oktaf Do sampai Do). */
(function (L) {
  'use strict';
  [
    { id: 'xylophone', name: 'Xilofon' },
    { id: 'angklung', name: 'Angklung', baru: true, tahan: true, isi: '<i></i><i></i>' },
    { id: 'suling', name: 'Suling', baru: true, tahan: true, isi: '<i></i>' },
    { id: 'ukulele', name: 'Ukulele', baru: true, isi: '<i></i>' },
    { id: 'kalimba', name: 'Kalimba', baru: true, isi: '<i></i>' }
  ].forEach(function (a) {
    var NADA = L.nadaDasar(), bunyi = L.bunyi.alat(a.id, NADA);
    L.instruments.register({
      id: a.id, name: a.name, image: 'assets/gambar/' + a.id + '.svg', chart: 'piano', baru: a.baru, tahan: a.tahan,
      lanes: NADA, keyHelp: 'A sampai K', sound: bunyi,
      createController: function (host, o) {
        bunyi.siapkan();
        return L.papanNada(host, NADA, { jenis: a.id, nama: a.name, isi: function () { return a.isi || ''; } }, o);
      }
    });
  });
})(window.Logipop = window.Logipop || {});
