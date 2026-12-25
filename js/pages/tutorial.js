/* Tutorial untuk semua alat musik: pilih alat (/tutorial), lalu coba tiap nada (/tutorial-learn). */
(function (L) {
  'use strict';

  L.router.register('/tutorial', {
    title: 'Tutorial', viewClass: 'view--menu',
    render: function (root, ctx) {
      root.innerHTML = '<div class="page"><section class="kotak kotak--pilih">' + L.helpers.kepala('Beranda', 'Mau belajar alat musik apa?') +
        '<div class="kotak__isi"><div class="card-grid">' + L.instruments.all().map(L.kartuAlat).join('') + '</div></div></section></div>';
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/'); });
      root.querySelector('.card-grid').addEventListener('click', function (e) {
        var c = e.target.closest('[data-id]');
        if (!c) return;
        L.state.set({ mode: 'free-play', instrument: c.dataset.id, song: null });
        ctx.go('/tutorial-learn');
      });
    }
  });

  L.router.register('/tutorial-learn', {
    title: 'Tutorial', viewClass: 'view--menu',
    guard: function (s) { return L.instruments.isReady(s.instrument) ? null : '/tutorial'; },
    render: function (root, ctx) {
      var ins = L.instruments.get(L.state.get().instrument);
      root.innerHTML = '<div class="page"><section class="kotak kotak--halaman">' + L.helpers.kepala('Alat musik', 'Belajar ' + ins.name + ', yuk!') +
        '<div class="kotak__isi"><p class="subtitle">Tekan tombol di keyboard atau sentuh gambarnya, lalu dengarkan bunyinya.</p>' +
        '<div class="dcards" style="margin:16px 0 24px">' + ins.lanes.map(function (p) {
          return '<div class="dcard" data-card="' + p.id + '" style="--c:' + p.color + '">' +
            (p.image ? '<img src="' + p.image + '" alt="">' : '') +
            '<b>' + p.label + '</b><kbd>' + L.keyName(p) + '</kbd>' + (p.hint ? '<small>' + p.hint + '</small>' : '') + '</div>';
        }).join('') + '</div><div class="keyboard-host stage--' + ins.id + '"></div>' +
        '<div class="tengah" style="margin-top:24px"><button class="btn btn--primary" type="button" data-go>Saya siap main' + L.ikon('kanan') + '</button></div></div></section></div>';

      var controller = ins.createController(root.querySelector('.keyboard-host'), {
        onPlay: function (id) {
          L.audio.noteOn(ins.id, id, id, ins.variants && ins.variants[0].label);
          root.querySelectorAll('[data-card]').forEach(function (c) { c.classList.toggle('is-on', c.dataset.card === id); });
        },
        onStop: function (id) { L.audio.noteOff(id); }
      });
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/tutorial'); });
      root.querySelector('[data-go]').addEventListener('click', function () { ctx.go('/free-play'); });
      return function () { controller.destroy(); L.audio.stopAll(); };
    }
  });
})(window.Logipop = window.Logipop || {});
