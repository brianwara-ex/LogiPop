/* Langkah 2: pilih alat musik. Main Bebas langsung main; Belajar dan Tantangan lanjut pilih lagu. */
(function (L) {
  'use strict';
  L.kartuAlat = function (i) {
    return '<button type="button" class="kartu" data-id="' + i.id + '"><img src="' + i.image + '" alt="" width="240" height="150">' +
      (i.baru ? '<span class="kartu__baru">Baru</span>' : '') +
      '<span class="kartu__isi"><span class="kartu__nama">' + i.name + '</span></span></button>';
  };
  L.router.register('/instrument', {
    title: 'Pilih Alat Musik', viewClass: 'view--menu',
    guard: function (s) { return L.helpers.findMode(s.mode) ? null : '/mode'; },
    render: function (root, ctx) {
      var mode = L.helpers.findMode(L.state.get().mode);
      root.innerHTML = '<div class="page"><section class="kotak kotak--pilih">' + L.helpers.kepala('Mode', 'Pilih alat musikmu', '<span class="tanda">' + mode.title + '</span>') +
        '<div class="kotak__isi"><div class="card-grid">' + L.instruments.all().map(L.kartuAlat).join('') + '</div></div></section></div>';
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/mode'); });
      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var k = e.target.closest('[data-id]');
        if (!k) return;
        L.state.set({ instrument: k.dataset.id, song: null });
        ctx.go(mode.needsSong ? '/song' : '/free-play');
      });
    }
  });
})(window.Logipop = window.Logipop || {});
