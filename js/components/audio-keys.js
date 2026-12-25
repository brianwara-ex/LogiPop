/* Musik latar, efek suara (assets/audio), dan pengaturan tombol keyboard. */
(function (L) {
  'use strict';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }

  /* ---------- Suara ---------- */
  var on = get('logipop.music.v1') !== 'off';
  var bgm = new Audio('assets/audio/musik-latar.mp3');
  bgm.loop = true;
  var SILENT = ['#/play', '#/free-play', '#/tutorial-learn'];   // agar tidak menabrak suara alat musik
  function update() {
    bgm.volume = 0.35 * L.profile.settings().musicVolume;
    L.audio.setMuted(!on);
    if (on && !document.hidden && SILENT.indexOf(location.hash) === -1) bgm.play().catch(function () {});
    else bgm.pause();
  }
  function sfx(name) {
    if (!on) return;
    var a = new Audio('assets/audio/' + name + '.mp3');
    a.volume = L.profile.settings().effectVolume;
    a.play().catch(function () {});
  }
  L.sound = {
    isMusicOn: function () { return on; },
    toggleMusic: function () { on = !on; set('logipop.music.v1', on ? 'on' : 'off'); update(); return on; }
  };
  L.audio.setMuted(!on);
  // Browser baru mengizinkan musik setelah ada interaksi pertama
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    if (b && !b.matches('.key, .pad, .xylo-bar')) sfx('click');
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
      if (type === 'wrong') sfx('nada-salah');
      if (type === 'finish' && opts.mode === 'challenge') sfx('challenge-selesai');
    } }));
  };

  /* ---------- Tombol keyboard (berlaku untuk semua profil di perangkat ini) ---------- */
  var KEYS = 'logipop.keys.v1';
  var all = L.instruments.all();
  function lanes(i) { return (i.lanes || []).concat(i.blackLanes || []); }
  var groups = [
    { id: 'nada', title: 'Piano, Xilofon, Melodika', list: all.filter(function (i) { return i.id !== 'drum'; }) },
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

  function name(k) { return k === ' ' ? 'SPACE' : k.toUpperCase(); }
  L.keys = {
    mount: function (host) {
      function draw() {
        host.innerHTML = groups.map(function (g) {
          var map = current(g);
          return '<h3>' + g.title + '</h3><div class="kb">' + Object.keys(map).map(function (id) {
            var pad = lanes(g.list[0]).find(function (n) { return n.id === id; });
            var label = g.id === 'drum' ? pad.name : pad.label + (id === 'C5' ? ' tinggi' : '');
            return '<button type="button" class="kb__key" data-g="' + g.id + '" data-n="' + id + '">' + label + '<kbd>' + name(map[id]) + '</kbd></button>';
          }).join('') + '</div>';
        }).join('') + '<p class="p-hint">Klik satu nada, lalu tekan tombol baru (huruf, angka, atau spasi). Esc untuk batal.</p>' +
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
