/* Tutorial untuk semua alat musik: pilih alat (/tutorial), lalu coba tiap nada (/tutorial-learn). */
(function (L) {
  'use strict';

  L.router.register('/tutorial', {
    title: 'Tutorial', viewClass: 'view--tutorial',
    render: function (root, ctx) {
      root.innerHTML = '<section class="page"><button class="btn btn--ghost btn--sm back" data-back>‹ Beranda</button>' +
        '<h1 class="title">Mau Belajar Alat Musik Apa?</h1><div class="dcards">' +
        L.instruments.all().map(function (i) {
          return '<button type="button" class="dcard dcard--big" data-ins="' + i.id + '"><i>' + i.icon + '</i><b>' + i.name + '</b></button>';
        }).join('') + '</div></section>';
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/'); });
      root.querySelector('.dcards').addEventListener('click', function (e) {
        var c = e.target.closest('[data-ins]');
        if (!c) return;
        if (!L.instruments.isReady(c.dataset.ins)) { L.toast.show('Tutorial alat musik ini segera hadir!'); return; }
        L.state.set({ mode: 'free-play', instrument: c.dataset.ins, song: null });
        ctx.go('/tutorial-learn');
      });
    }
  });

  L.router.register('/tutorial-learn', {
    title: 'Tutorial', viewClass: 'view--tutorial',
    guard: function (s) { return L.instruments.isReady(s.instrument) ? null : '/tutorial'; },
    render: function (root, ctx) {
      var ins = L.instruments.get(L.state.get().instrument);
      root.innerHTML = '<section class="page"><button class="btn btn--ghost btn--sm back" data-back>‹ Pilih alat musik</button>' +
        '<h1 class="title">Belajar ' + ins.name + ' Yuk!</h1>' +
        '<p class="subtitle" data-info>Tekan tombol di keyboard atau klik, lalu dengarkan bunyinya!</p><div class="dcards">' +
        ins.lanes.map(function (p) {
          return '<div class="dcard" data-card="' + p.id + '" style="--c:' + p.color + '">' +
            (p.image ? '<img src="' + p.image + '" alt="">' : '') +
            '<b>' + p.label + '</b><kbd>' + L.keyName(p) + '</kbd>' + (p.hint ? '<small>' + p.hint + '</small>' : '') + '</div>';
        }).join('') + '</div><div class="keyboard-host stage--' + ins.id + '"></div>' +
        '<button class="btn btn--primary" data-go>SAYA SIAP MAIN! →</button></section>';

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
