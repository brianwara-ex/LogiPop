/* Langkah 1: pilih mode (Belajar / Main Bebas / Tantangan). */
(function (L) {
  'use strict';
  L.router.register('/mode', {
    title: 'Pilih Mode', viewClass: 'view--menu',
    render: function (root, ctx) {
      root.innerHTML = '<div class="page"><section class="kotak kotak--pilih">' + L.helpers.kepala('Beranda', 'Mau main yang mana?') +
        '<div class="kotak__isi"><div class="card-grid card-grid--3">' + L.config.modes.map(L.kartuMode).join('') + '</div></div></section></div>';
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/'); });
      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var k = e.target.closest('[data-mode]');
        if (k) L.pilihMode(k.dataset.mode, ctx.go);
      });
    }
  });
})(window.Logipop = window.Logipop || {});
