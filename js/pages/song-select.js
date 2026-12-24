/* Halaman 4 di Figma: Pilih Lagu Anak-Anak! (untuk mode Learning & Challenge) */
(function (L) {
  'use strict';

  L.router.register('/song', {
    title: 'Pilih Lagu',
    viewClass: 'view--scene',
    guard: function (s) {
      var m = L.helpers.findMode(s.mode);
      if (!m || !m.needsSong) return '/mode';
      return L.instruments.isReady(s.instrument) ? null : '/instrument';
    },
    render: function (root, ctx) {
      var mode = L.helpers.findMode(L.state.get().mode);

      var ins = L.instruments.get(L.state.get().instrument);
      var cards = L.songs.all().map(function (song) {
        var chart = song[ins.chart], ready = !!chart;
        return '<article class="song-card' + (ready ? '' : ' is-soon') + '" data-id="' + song.id + '">' +
          '<div class="song-card__art song-card__art--' + song.theme + '" aria-hidden="true">' + song.emoji + '</div>' +
          '<h2 class="song-card__name">' + song.title + '</h2>' +
          (ready && song.level ? '<small>' + song.level + '</small>' : '') +
          '<button class="btn ' + (ready ? 'btn--primary' : 'btn--muted') + ' btn--sm" type="button">' + (ready ? 'Mulai' : 'Segera hadir') + '</button>' +
        '</article>';
      }).join('');

      root.innerHTML =
        '<section class="page">' +
          '<button class="btn btn--ghost btn--sm back" type="button" data-back>‹ Pilih alat musik</button>' +
          '<h1 class="title">Pilih Lagu Anak-Anak!</h1>' +
          '<p class="subtitle">Mode: ' + mode.icon + ' ' + mode.title + ', ' + ins.name + '</p>' +
          '<div class="card-grid card-grid--4">' + cards + '</div>' +
        '</section>';

      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/instrument'); });

      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var card = e.target.closest('[data-id]');
        if (!card) return;
        var id = card.getAttribute('data-id');
        if (!L.songs.get(id)[ins.chart]) {
          L.toast.show(L.songs.get(id).title + ' segera hadir!');
          return;
        }
        L.state.set({ song: id });
        ctx.go('/play');
      });
    }
  });
})(window.Logipop = window.Logipop || {});
