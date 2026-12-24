/* Langkah 2: Pilih Alat Musik. Free Play langsung main; Learning & Challenge lanjut pilih lagu. */
(function (L) {
  'use strict';

  L.router.register('/instrument', {
    title: 'Pilih Alat Musik',
    viewClass: 'view--scene',
    guard: function (s) { return L.helpers.findMode(s.mode) ? null : '/mode'; },
    render: function (root, ctx) {
      var mode = L.helpers.findMode(L.state.get().mode);
      var cards = L.instruments.all().map(function (i) {
        return '<article class="instrument-card" data-id="' + i.id + '">' +
          '<div class="instrument-card__art" aria-hidden="true">' + (i.image ? '<img src="' + i.image + '" alt="">' : '<span class="instrument-card__emoji">' + i.icon + '</span>') + '</div>' +
          '<h2 class="instrument-card__name">' + i.name + '</h2>' +
          '<button class="btn btn--sm ' + (L.instruments.isReady(i.id) ? 'btn--primary">PILIH SEKARANG' : 'btn--muted">Segera hadir') + '</button>' +
        '</article>';
      }).join('');

      root.innerHTML =
        '<section class="page">' +
          '<button class="btn btn--ghost btn--sm back" type="button" data-back>‹ Pilih mode</button>' +
          '<h1 class="title">Pilih Alat Musik Favoritmu!</h1>' +
          '<p class="subtitle">Mode: ' + mode.icon + ' ' + mode.title + '</p>' +
          '<div class="card-grid">' + cards + '</div>' +
        '</section>';

      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/mode'); });
      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var card = e.target.closest('[data-id]');
        if (!card) return;
        var ins = L.instruments.get(card.dataset.id);
        if (!L.instruments.isReady(ins.id)) { L.toast.show(ins.name + ' segera hadir!'); return; }
        L.state.set({ instrument: ins.id, song: null });
        ctx.go(mode.needsSong ? '/song' : '/free-play');
      });
    }
  });
})(window.Logipop = window.Logipop || {});
