/* Langkah 3 (Belajar dan Tantangan): pilih lagu, atau buka file MIDI sendiri. */
(function (L) {
  'use strict';
  L.router.register('/song', {
    title: 'Pilih Lagu', viewClass: 'view--menu',
    guard: function (s) {
      var m = L.helpers.findMode(s.mode);
      if (!m || !m.needsSong) return '/mode';
      return L.instruments.isReady(s.instrument) ? null : '/instrument';
    },
    render: function (root, ctx) {
      var mode = L.helpers.findMode(L.state.get().mode), ins = L.instruments.get(L.state.get().instrument);
      var lagu = L.songs.all().filter(function (s) { return !!s[ins.chart]; });
      root.innerHTML = '<div class="page"><section class="kotak kotak--pilih">' +
        L.helpers.kepala('Alat musik', 'Pilih lagu', '<span class="tanda">' + mode.title + ', ' + ins.name + '</span>' +
          '<label class="btn btn--ghost btn--sm" tabindex="0" role="button" data-midi>' + L.ikon('berkas') + 'Buka MIDI<input class="sr-only" type="file" accept=".mid,.midi,audio/midi" tabindex="-1"></label>') +
        '<div class="kotak__isi"><div class="card-grid">' + lagu.map(function (s) {
          return '<button type="button" class="kartu" data-id="' + s.id + '"><img src="' + L.songs.gambar(s) + '" alt="" width="240" height="150">' +
            '<span class="kartu__isi"><span class="kartu__nama">' + L.helpers.esc(s.title) + '</span><span class="kartu__ket">' + (s.level || 'Mudah') + '</span></span></button>';
        }).join('') + '</div></div></section></div>';
      function mulai(id) { L.state.set({ song: id }); ctx.go('/play'); }
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/instrument'); });
      root.querySelector('.card-grid').addEventListener('click', function (e) { var k = e.target.closest('[data-id]'); if (k) mulai(k.dataset.id); });
      var tombol = root.querySelector('[data-midi]'), berkas = tombol.querySelector('input');
      tombol.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); berkas.click(); } });
      berkas.addEventListener('change', function () {
        var f = berkas.files[0];
        if (!f) return;
        L.midi.buka(f).then(function (s) { mulai(s.id); }, function (err) { L.toast.show(err.message); berkas.value = ''; });
      });
    }
  });
})(window.Logipop = window.Logipop || {});
