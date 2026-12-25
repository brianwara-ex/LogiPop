/* Main Bebas untuk SEMUA alat musik. */
(function (L) {
  'use strict';

  L.router.register('/free-play', {
    title: 'Main Bebas',
    viewClass: 'view--play',
    guard: function (s) {
      if (s.mode !== 'free-play') return '/mode';
      return L.instruments.isReady(s.instrument) ? null : '/instrument';
    },
    render: function (root, ctx) {
      var id = L.state.get().instrument, ins = L.instruments.get(id);
      var variants = ins.variants || [];
      var variant = variants.length ? variants[0].label : null;
      var held = new Set(), replayed = new Set(), controls = null;

      var chips = variants.map(function (v, i) {
        return '<button type="button" class="chip' + (i === 0 ? ' is-selected' : '') + '" data-variant="' + v.label + '"' +
          (v.soon ? ' aria-disabled="true"' : '') + '>' + v.label + '</button>';
      }).join('');

      root.innerHTML = '<div class="play"><section class="kotak kotak--halaman">' +
        L.helpers.kepala('Alat musik', 'Mainkan sesukamu', '<span class="tanda">' + ins.name + '</span>') +
        '<div class="kotak__isi kotak__isi--alat">' +
          '<canvas class="play__wave" aria-hidden="true"></canvas>' +
          '<div class="toolbar">' +
            '<button type="button" class="tool tool--rec" data-rec></button>' +
            '<button type="button" class="tool" data-replay></button>' +
            (variants.length > 1 ? '<span class="toolbar__label">Suara</span><div class="toolbar__presets">' + chips + '</div>' : '<div class="toolbar__presets"></div>') +
            '<span class="toolbar__tip">Bisa juga dengan keyboard, ' + (ins.keyHelp || 'sesuai huruf di layar') + '</span>' +
          '</div>' +
          '<div class="keyboard-host stage--' + id + '"></div>' +
        '</div></section></div>';

      var controller = ins.createController(root.querySelector('.keyboard-host'), {
        onPlay: function (n, source) { held.add(n); L.audio.noteOn(id, n, source || n, variant); controls.log('on', n); },
        onStop: function (n, source) { held.delete(n); L.audio.noteOff(source || n); controls.log('off', n); }
      });

      controls = L.createRecorderControls({
        recBtn: root.querySelector('[data-rec]'),
        playBtn: root.querySelector('[data-replay]'),
        labels: { rec: 'Rekam', stopRec: 'Berhenti', play: 'Putar ulang', stopPlay: 'Hentikan' },
        beforeStop: function (rec) { held.forEach(function (n) { rec.log('off', n); }); },
        afterStop: function () {
          replayed.forEach(function (n) { L.audio.noteOff(n); controller.setActive(n, false); });
          replayed.clear();
        },
        onEvent: function (ev) {
          var on = ev.type === 'on';
          if (on) { replayed.add(ev.noteId); L.audio.noteOn(id, ev.noteId, ev.noteId, variant); }
          else { replayed.delete(ev.noteId); L.audio.noteOff(ev.noteId); }
          controller.setActive(ev.noteId, on);
        }
      });

      root.querySelector('.toolbar__presets').addEventListener('click', function (e) {
        var chip = e.target.closest('[data-variant]');
        if (!chip) return;
        chip.blur();
        if (chip.getAttribute('aria-disabled')) { L.toast.show(chip.textContent + ' segera hadir!'); return; }
        variant = chip.dataset.variant;
        root.querySelectorAll('[data-variant]').forEach(function (c) { c.classList.toggle('is-selected', c === chip); });
      });
      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/instrument'); });

      var stopWave = L.createWave(root.querySelector('.play__wave'));

      return function () {
        stopWave();
        controls.destroy();
        controller.destroy();
        L.audio.stopAll();
      };
    }
  });
})(window.Logipop = window.Logipop || {});
