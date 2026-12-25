/* Delapan nada dasar (satu oktaf C mayor) yang dipakai semua alat musik bernada.
   `key` = tombol keyboard komputer. Tiap alat mendapat salinannya sendiri. */
(function (L) {
  'use strict';
  var NADA = [
    { id: 'C4', label: 'Do',  freq: 261.63, key: 'a', color: '#ff6b6b' },
    { id: 'D4', label: 'Re',  freq: 293.66, key: 's', color: '#ff9f43' },
    { id: 'E4', label: 'Mi',  freq: 329.63, key: 'd', color: '#ffd166' },
    { id: 'F4', label: 'Fa',  freq: 349.23, key: 'f', color: '#5fcb7e' },
    { id: 'G4', label: 'Sol', freq: 392.00, key: 'g', color: '#2ec4b6' },
    { id: 'A4', label: 'La',  freq: 440.00, key: 'h', color: '#54a0ff' },
    { id: 'B4', label: 'Si',  freq: 493.88, key: 'j', color: '#a78bfa' },
    { id: 'C5', label: 'Do',  freq: 523.25, key: 'k', color: '#ff7eb6' }
  ];
  L.nadaDasar = function () { return NADA.map(function (n) { return Object.assign({}, n); }); };
})(window.Logipop = window.Logipop || {});
