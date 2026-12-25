/* Musik latar dan efek suara (dihitung di browser, lihat js/audio/bunyi.js), serta pengaturan tombol keyboard. */
(function (L) {
  'use strict';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }

  /* ---------- Suara ---------- */
  var on = get('logipop.music.v1') !== 'off';
  var DIAM = ['#/play', '#/free-play', '#/tutorial-learn'];   // agar tidak menabrak suara alat musik

  /* Musik latar: arpeggio kalimba dan petikan ukulele buatan sendiri, C - Am - F - G. Dijadwalkan sedikit di depan. */
  var F = { C3: 130.81, E3: 164.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25 };
  var AKOR = [['C3', 'E4', 'G4', 'C5', 'E5'], ['A3', 'E4', 'A4', 'C5', 'E5'], ['F3', 'F4', 'A4', 'C5', 'F4'], ['G3', 'D4', 'G4', 'B4', 'D5']];
  var POLA = [[1, 2, 3, 2, 4, 3, 2, 3], [2, 3, 4, 3, 2, 0, 1, 2]], KETUK = 60 / 96 / 2;
  var bus = null, detak = 0, langkah = 0, berikut = 0;
  function jadwal() {
    var j = L.audio.jalur(), ctx = j.ctx;
    if (ctx.state !== 'running') return;
    if (berikut < ctx.currentTime) berikut = ctx.currentTime + 0.08;
    while (berikut < ctx.currentTime + 0.5) {
      var bar = Math.floor(langkah / 8), akor = AKOR[bar % 4], k = langkah % 8, id = POLA[Math.floor(bar / 4) % 2][k];
      main('kalimba', F[akor[id]], berikut, k % 4 ? 0.34 : 0.46);
      if (k === 0 || k === 4) main('ukulele', F[akor[k ? 1 : 0]], berikut, 0.4);
      berikut += KETUK; langkah++;
    }
  }
  function main(jenis, f, kapan, keras) { L.bunyi.jadwal(L.audio.jalur().ctx, bus, jenis, f, kapan, keras); }
  function mulaiMusik() {
    if (detak) return;
    L.audio.unlock();
    var j = L.audio.jalur();
    if (!bus) { bus = j.ctx.createGain(); bus.connect(j.tujuan); }
    bus.gain.cancelScheduledValues(0); bus.gain.setTargetAtTime(0.42 * L.profile.settings().musicVolume, j.ctx.currentTime, 0.2);
    detak = setInterval(jadwal, 160); jadwal();
  }
  function hentiMusik() { if (!detak) return; clearInterval(detak); detak = 0; if (bus) { var c = L.audio.jalur().ctx; bus.gain.cancelScheduledValues(0); bus.gain.setTargetAtTime(0, c.currentTime, 0.12); } }

  var tersentuh = false;       // browser baru mengizinkan suara setelah ada sentuhan pertama
  function update() {
    L.audio.setMuted(!on);
    if (on && tersentuh && !document.hidden && DIAM.indexOf(location.hash) === -1 && L.profile.settings().musicVolume > 0) {
      mulaiMusik(); bus.gain.setTargetAtTime(0.42 * L.profile.settings().musicVolume, L.audio.jalur().ctx.currentTime, 0.1);
    } else hentiMusik();
  }

  /* Efek: [jenis bunyi, nada, jeda detik, keras] */
  var EFEK = {
    klik: [['ketuk', 0, 0, 0.5]],
    salah: [['kalimba', F.E3, 0, 0.5], ['kalimba', F.C3, 0.11, 0.5]],
    selesai: [['kalimba', F.C4, 0, 0.6], ['kalimba', F.E4, 0.12, 0.6], ['kalimba', F.G4, 0.24, 0.6], ['xylophone', F.C5, 0.38, 0.7], ['piano', F.C4, 0.38, 0.5], ['piano', F.E4, 0.38, 0.4], ['piano', F.G4, 0.38, 0.4]],
    lencana: [['xylophone', F.G4, 0, 0.5], ['xylophone', F.C5, 0.1, 0.5], ['xylophone', F.E5, 0.2, 0.5]]
  }, last = {};
  function sfx(name) {
    var now = performance.now();
    if (!on || now - (last[name] || -999) < 120) return;
    last[name] = now;
    var v = L.profile.settings().effectVolume; if (!v) return;
    L.audio.unlock();
    var j = L.audio.jalur();
    EFEK[name].forEach(function (e) { L.bunyi.jadwal(j.ctx, j.tujuan, e[0], e[1], j.ctx.currentTime + 0.01 + e[2], e[3] * v * 0.7); });
  }
  L.sound = {
    isMusicOn: function () { return on; },
    efek: sfx,
    toggleMusic: function () { on = !on; set('logipop.music.v1', on ? 'on' : 'off'); update(); return on; }
  };
  L.audio.setMuted(!on);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    tersentuh = true;
    if (b && !b.matches('.key, .pad, .nada')) sfx('klik');
    update();
  }, true);
  window.addEventListener('hashchange', update);
  document.addEventListener('visibilitychange', update);
  L.profile.onChange(update);

  var createGame = L.createGame;
  L.createGame = function (opts) {
    var own = opts.onEvent;
    return createGame(Object.assign({}, opts, { onEvent: function (type, d) {
      if (own) own(type, d);
      if (type === 'wrong') sfx('salah');
      if (type === 'finish') sfx('selesai');
    } }));
  };

  /* ---------- Tombol keyboard (berlaku untuk semua profil di perangkat ini) ---------- */
  var KEYS = 'logipop.keys.v1';
  var all = L.instruments.all();
  function lanes(i) { return (i.lanes || []).concat(i.blackLanes || []); }
  var groups = [
    { id: 'nada', title: 'Alat musik bernada', list: all.filter(function (i) { return i.id !== 'drum'; }) },
    { id: 'drum', title: 'Drum', list: all.filter(function (i) { return i.id === 'drum'; }) }
  ];
  var defaults = {};
  groups.forEach(function (g) {
    defaults[g.id] = {};
    g.list.forEach(function (i) { lanes(i).forEach(function (n) { defaults[g.id][n.id] = n.key; }); i.keyHelp = 'sesuai huruf di layar'; });
  });
  var custom = {};
  try { custom = JSON.parse(get(KEYS)) || {}; } catch (e) { custom = {}; }
  function current(g) { return Object.assign({}, defaults[g.id], custom[g.id]); }
  function apply() {
    groups.forEach(function (g) {
      var map = current(g);
      g.list.forEach(function (i) { lanes(i).forEach(function (n) { n.key = map[n.id]; }); });
    });
  }
  apply();

  function name(k) { return k === ' ' ? 'Spasi' : k.toUpperCase(); }
  L.keys = {
    mount: function (host) {
      function draw() {
        host.innerHTML = groups.map(function (g) {
          var map = current(g);
          return '<h3 class="kb__judul">' + g.title + '</h3><div class="kb">' + Object.keys(map).map(function (id) {
            var pad = lanes(g.list[0]).find(function (n) { return n.id === id; });
            var label = g.id === 'drum' ? pad.name : pad.label + (id === 'C5' ? ' tinggi' : '');
            return '<button type="button" class="kb__key" data-g="' + g.id + '" data-n="' + id + '">' + label + '<kbd>' + name(map[id]) + '</kbd></button>';
          }).join('') + '</div>';
        }).join('') + '<p class="p-hint">Bawaannya satu baris: tangan kiri A S D F, tangan kanan G H J K. Untuk mengganti, klik satu nada, lalu tekan tombol baru (huruf, angka, atau spasi). Esc untuk batal.</p>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-kreset>Kembalikan bawaan</button>';
      }
      host.addEventListener('click', function (e) {
        if (e.target.closest('[data-kreset]')) { custom = {}; set(KEYS, '{}'); apply(); draw(); return; }
        var b = e.target.closest('[data-n]');
        if (b) { b.querySelector('kbd').textContent = '...'; b.focus(); }
      });
      host.addEventListener('keydown', function (e) {
        var b = e.target.closest('[data-n]');
        if (!b || b.querySelector('kbd').textContent !== '...') return;
        e.preventDefault(); e.stopPropagation();
        var k = e.key.toLowerCase();
        if (k === 'escape' || k === 'tab') { draw(); return; }
        if (!/^[a-z0-9 ]$/.test(k)) return;
        var g = groups.find(function (x) { return x.id === b.dataset.g; }), map = current(g);
        Object.keys(map).forEach(function (id) { if (map[id] === k) map[id] = map[b.dataset.n]; });   // tukar jika sudah dipakai
        map[b.dataset.n] = k;
        custom[g.id] = map; set(KEYS, JSON.stringify(custom)); apply(); draw();
      });
      host.addEventListener('keyup', function (e) { if (e.key === ' ') e.preventDefault(); });
      draw();
    }
  };
})(window.Logipop = window.Logipop || {});
