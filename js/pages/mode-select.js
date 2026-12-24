/* Halaman 3 di Figma: Pilih Mode Permainan (Learning / Free Play / Challenge) */
(function (L) {
  'use strict';

  L.router.register('/mode', {
    title: 'Pilih Mode',
    viewClass: 'view--scene',
    render: function (root, ctx) {
      var cards = L.config.modes.map(function (m) {
        return '<article class="mode-card mode-card--' + m.theme + '" data-id="' + m.id + '">' +
          '<div class="mode-card__icon" aria-hidden="true">' + m.icon + '</div>' +
          '<h2 class="mode-card__title">' + m.title + '</h2>' +
          '<p class="mode-card__sub">' + m.subtitle + '</p>' +
          '<button class="btn btn--white btn--sm" type="button">Main Sekarang</button>' +
        '</article>';
      }).join('');

      root.innerHTML =
        '<section class="page">' +
          '<button class="btn btn--ghost btn--sm back" type="button" data-back>‹ Beranda</button>' +
          '<h1 class="title">Pilih Mode Bermain!</h1>' +
          '<div class="card-grid">' + cards + '</div>' +
        '</section>';

      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/'); });

      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var card = e.target.closest('[data-id]');
        if (!card) return;
        var mode = L.helpers.findMode(card.getAttribute('data-id'));
        L.state.set({ mode: mode.id, instrument: null, song: null });
        ctx.go('/instrument');
      });
    }
  });
})(window.Logipop = window.Logipop || {});
