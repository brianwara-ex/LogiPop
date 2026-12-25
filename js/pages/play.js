/* Learning & Challenge untuk SEMUA alat musik. Halaman ini hanya membaca data alat yang dipilih
   (lanes, sound, createController) dan data lagunya. Aturan: js/game/rules.js */
(function (L) {
  'use strict';

  function fmt(n) { return n.toLocaleString('id-ID'); }

  function render(root, ctx) {
    var s = L.state.get();
    var modeId = s.mode, isChallenge = modeId === 'challenge';
    var instrumentId = s.instrument, ins = L.instruments.get(instrumentId);
    var meta = L.songs.get(s.song), chart = meta[ins.chart];
    var song = { title: meta.title, bpm: chart.bpm, notes: chart.notes };
    var variant = ins.variants && ins.variants[0].label;

    document.title = L.helpers.findMode(modeId).title + ' · LogiPop';
    root.classList.add('view--game-' + modeId);

    var lanes = ins.lanes;
    var laneIds = lanes.map(function (l) { return l.id; });
    var volume = 1;
    var kid = L.profile.listProfiles().find(function (p) { return p.active; });
    var age = (kid && kid.age) || 6;
    var owner = kid ? kid.id : 'guest';
    var difficulty = (s.difficultyFor === owner && s.difficulty) || (age <= 5 ? 'easy' : age <= 7 ? 'medium' : 'hard');
    var canHold = !!ins.tahan;
    var difficultyTempo = { easy:0.8, medium:1, hard:1.2 };
    var tempoPref = isChallenge ? difficultyTempo[difficulty] : (age <= 5 ? 0.6 : age <= 7 ? 0.75 : 0.9);
    var game = null, phase = 'ready', raf = 0, lastT = performance.now();
    var backing = L.createBacking(chart);

    /* ---------- DOM ---------- */
    var teman = { learning: 'kelinci', challenge: 'singa' }[modeId];
    root.innerHTML =
      '<section class="game">' +
        '<div class="game__hud">' +
          '<button class="btn btn--ghost btn--sm" type="button" data-pause>' + L.ikon('jeda') + '<span>Jeda</span></button>' +
          '<div class="hud__bar"><div class="hud__left"><h1 class="hud__main">' + L.helpers.esc(song.title) + '</h1></div><div class="hud__sub" data-hud-sub></div>' +
          '<div class="progress" role="progressbar" aria-label="Kemajuan lagu" aria-valuemin="0" aria-valuemax="100" data-progress-box><div class="progress__fill" data-progress></div></div>' +
          (isChallenge ? '<div class="stars" data-stars aria-label="Bintang">' + L.bintang(0) + '</div>' : '') +
        '</div></div>' +

        '<div class="game__tengah">' +
          '<div class="game__board">' +
            '<div class="game__lanes"><canvas data-canvas aria-hidden="true"></canvas><div class="combo" data-combo></div></div>' +
            '<div class="keyboard-host stage--' + ins.id + '"></div>' +
          '</div>' +
          '<div class="game__teman" data-teman></div>' +
        '</div>' +

        '<div class="game__bar">' +
          (isChallenge ? '' :
            '<label class="tempo">Tempo <input type="range" min="0.5" max="1.5" step="0.05" value="' + tempoPref + '" data-tempo>' +
            '<span data-tempo-val></span></label>') +
          '<button class="btn btn--ghost btn--sm" type="button" data-volume>' + L.ikon('suara') + '<span>Volume 100%</span></button>' +
          (isChallenge ? '' : '<button class="btn btn--ghost btn--sm" type="button" data-help aria-pressed="false">Tanpa huruf</button>') +
          '<span class="tanda">' + ins.name + ', ' + (isChallenge ? 'Tantangan' : 'Belajar') + '</span>' +
        '</div>' +

        /* Lapisan: mulai */
        '<div class="overlay" data-ov-start>' +
          '<div class="panel">' +
            '<h2 class="panel__title">' + L.helpers.esc(song.title) + '</h2>' +
            '<p class="panel__text">' + (isChallenge
              ? 'Pilih tingkatnya, lalu tekan nada tepat saat balok menyentuh garis.'
              : 'Balok berhenti menunggumu. Tekan nada yang menyala untuk lanjut.') + '</p>' +
            (isChallenge ? '<div class="difficulty-pick" role="group" aria-label="Tingkat kesulitan">' +
              [['easy', 'Mudah'], ['medium', 'Sedang'], ['hard', 'Sulit']].map(function (t) {
                return '<button type="button" class="chip' + (difficulty === t[0] ? ' is-selected' : '') + '" data-difficulty="' + t[0] + '" aria-pressed="' + (difficulty === t[0]) + '">' + t[1] + '</button>';
              }).join('') + '</div>' : '') +
            '<button class="btn btn--primary" type="button" data-start>' + L.ikon('main') + 'Mulai</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="songs">Pilih lagu lain</button>' +
          '</div>' +
        '</div>' +

        /* Lapisan: jeda */
        '<div class="overlay" data-ov-pause hidden>' +
          '<div class="panel">' +
            '<h2 class="panel__title">Istirahat dulu</h2>' +
            '<button class="btn btn--primary" type="button" data-act="resume">' + L.ikon('main') + 'Lanjutkan</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="restart">' + L.ikon('ulang') + 'Ulangi lagu</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="songs">Pilih lagu lain</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="home">' + L.ikon('rumah') + 'Ke Beranda</button>' +
          '</div>' +
        '</div>' +

        /* Lapisan: hasil */
        '<div class="overlay" data-ov-result hidden>' +
          '<div class="panel panel--hasil">' +
            '<div class="hasil__hewan" data-hasil-hewan aria-hidden="true"></div>' +
            '<h2 class="panel__title" data-r-title></h2>' +
            '<div class="stars stars--big" data-r-stars>' + L.bintang(0) + '</div>' +
            '<dl class="hasil__angka"><div><dt data-r-k1></dt><dd data-r-l1></dd></div><div><dt data-r-k2></dt><dd data-r-l2></dd></div><div><dt data-r-k3></dt><dd data-r-l3></dd></div></dl>' +
            '<button class="btn btn--primary" type="button" data-act="restart">' + L.ikon('ulang') + 'Main lagi</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="songs">Pilih lagu lain</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    var $ = function (sel) { return root.querySelector(sel); };
    var el = {
      sub: $('[data-hud-sub]'), progress: $('[data-progress]'),
      stars: $('[data-stars]'), combo: $('[data-combo]'),
      ovStart: $('[data-ov-start]'), ovPause: $('[data-ov-pause]'), ovResult: $('[data-ov-result]'),
      tempo: $('[data-tempo]'), tempoVal: $('[data-tempo-val]')
    };
    var cache = {};
    function setText(key, node, text) { if (cache[key] !== text) { cache[key] = text; node.textContent = text; } }
    function setStars(node, n) {
      var spans = node.children;
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('on', i < n);
    }

    /* ---------- Game, renderer, keyboard ---------- */
    var renderer = L.createTileRenderer($('[data-canvas]'), lanes);
    var kawan = L.hewan.buat(teman), terakhirBicara = 0;
    $('[data-teman]').appendChild(kawan);
    ['singa', 'kelinci', 'beruang'].forEach(function (id) { $('[data-hasil-hewan]').appendChild(L.hewan.buat(id, { diam: true })); });
    function ujar(teks) {                 // teman di samping papan memberi semangat, tidak terlalu sering
      var t = performance.now(); if (t - terakhirBicara < 3500) return;
      terakhirBicara = t; L.hewan.bicara(kawan, teks, 1800);
    }

    function onGameEvent(type, d) {
      if (type === 'hit' && game && game.stats.hits % 6 === 0) ujar(['Hebat!', 'Lanjut terus!', 'Bagus sekali!'][game.stats.hits / 6 % 3]);
      else if (type === 'wrong') ujar(isChallenge ? 'Tidak apa-apa!' : 'Coba ' + lanes[game.nextTarget() ? game.nextTarget().lane : d.lane].label + ', ya');
      if (type === 'hold') renderer.addFeedback('Tahan!', d.lane, '#fde047');
      else if (type === 'dropped') renderer.addFeedback('Tahan lebih lama', d.lane, '#fca5a5');
      else if (type === 'hit') {
        if (d.kind === 'perfect') renderer.addFeedback('Sempurna!', d.lane, '#fde047');
        else if (d.kind === 'good') renderer.addFeedback('Bagus!', d.lane, '#86efac');
        else renderer.addFeedback('Benar!', d.lane, '#86efac');
      } else if (type === 'miss') {
        renderer.addFeedback('Yah!', d.lane, '#cbd5e1');
      } else if (type === 'wrong') {
        renderer.addFeedback(isChallenge ? 'Ups!' : 'Coba lagi', d.lane, '#fca5a5');
      }
    }

    function newGame() {
      game = L.createGame({ mode: modeId, song: song, lanes: laneIds, tempo: tempoPref, difficulty: difficulty, hold: canHold, holdRatio: age <= 5 ? 0.6 : 0.8, onEvent: onGameEvent });
      L.currentGame = game;   // untuk debugging di console: Logipop.currentGame
      renderer.reset();
      backing.reset();
      cache = {};
    }
    newGame();

    // Harus didaftarkan SEBELUM keyboard: jeda dulu, baru keyboard melepas nada (tanpa hukuman nada panjang)
    window.addEventListener('blur', pause);
    var controller = ins.createController($('.keyboard-host'), {
      onPlay: function (id) {
        if (phase !== 'playing') return;
        L.audio.noteOn(instrumentId, id, id, variant);
        var lane = laneIds.indexOf(id);
        if (lane !== -1) game.press(lane);   // nada di luar lajur (tuts hitam) hanya berbunyi
      },
      onStop: function (id) { L.audio.noteOff(id); if (phase === 'playing') game.release(laneIds.indexOf(id)); }
    });

    /* ---------- Alur fase: ready → playing ⇄ paused → done ---------- */
    function show(ov, on) { ov.hidden = !on; }

    function start() {
      if (isChallenge) { tempoPref=difficultyTempo[difficulty]; game.setTempo(tempoPref); }
      L.audio.unlock();
      phase = 'playing'; lastT = performance.now();
      show(el.ovStart, false); show(el.ovPause, false); show(el.ovResult, false);
    }
    function pause() {
      if (phase !== 'playing') return;
      phase = 'paused'; game.cancelHolds(); L.audio.stopAll(); backing.pause(); show(el.ovPause, true);
    }
    function resume() { if (phase === 'paused') start(); }
    function restart() { newGame(); start(); }

    function finish() {
      phase = 'done'; L.audio.stopAll(); backing.pause(); controller.setTarget(null);
      var r = game.result(), st = r.stats;
      $('[data-r-title]').textContent = r.title;
      setStars($('[data-r-stars]'), r.stars);
      (isChallenge ? [['Skor', fmt(st.score)], ['Ketepatan', r.accuracy + '%'], ['Kombo terpanjang', String(st.maxCombo)]]
        : [['Nada benar', st.hits + ' dari ' + r.total], ['Salah tekan', String(st.wrong)], ['Ketepatan', r.accuracy + '%']]
      ).forEach(function (x, i) { $('[data-r-k' + (i + 1) + ']').textContent = x[0]; $('[data-r-l' + (i + 1) + ']').textContent = x[1]; });
      root.querySelectorAll('[data-hasil-hewan] .hewan').forEach(function (h) { h.classList.add('is-sapa'); });
      show(el.ovResult, true);
    }

    $('.game').addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]');
      if (e.target.closest('button')) e.target.closest('button').blur();   // agar SPACE tidak menekan tombol lagi
      if (a) {
        var act = a.getAttribute('data-act');
        if (act === 'resume') resume();
        else if (act === 'restart') restart();
        else if (act === 'songs') ctx.go('/song');
        else if (act === 'home') ctx.go('/');
      } else if (e.target.closest('[data-volume]')) {
        volume = volume > 0.9 ? 0.6 : volume > 0.5 ? 0.3 : 1;
        L.audio.setVolume(volume); backing.setVolume(volume);
        $('[data-volume] span').textContent = 'Volume ' + volume * 100 + '%';
      } else if (e.target.closest('[data-help]')) {
        var sembunyi = $('.keyboard-host').classList.toggle('no-help');
        $('[data-help]').textContent = sembunyi ? 'Dengan huruf' : 'Tanpa huruf'; $('[data-help]').setAttribute('aria-pressed', String(sembunyi));
      }
      else if (e.target.closest('[data-difficulty]')) {
        difficulty = e.target.closest('[data-difficulty]').getAttribute('data-difficulty');
        L.state.set({ difficulty: difficulty, difficultyFor: owner });
        tempoPref = difficultyTempo[difficulty]; game.setDifficulty(difficulty); game.setTempo(tempoPref);
        root.querySelectorAll('[data-difficulty]').forEach(function (b) { var pilih = b.getAttribute('data-difficulty') === difficulty; b.classList.toggle('is-selected', pilih); b.setAttribute('aria-pressed', String(pilih)); });
      }
      else if (e.target.closest('[data-start]')) start();
      else if (e.target.closest('[data-pause]')) pause();
    });

    function onKey(e) {
      if (e.key === 'Escape') { phase === 'playing' ? pause() : resume(); }
    }
    function onVisibility() { if (document.hidden) pause(); }
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);

    if (el.tempo) {
      var syncTempo = function () {
        tempoPref = parseFloat(el.tempo.value);
        game.setTempo(tempoPref);
        el.tempoVal.textContent = Math.round(tempoPref * 100) + '%';
      };
      el.tempo.addEventListener('input', syncTempo);
      el.tempoVal.textContent = Math.round(tempoPref * 100) + '%';
    }

    /* ---------- HUD ---------- */
    var lastCombo = 0;
    function updateHud() {
      var st = game.stats, total = game.total();
      if (isChallenge) {
        setText('sub', el.sub, 'Skor ' + fmt(st.score));
        setStars(el.stars, game.liveStars());
        if (st.combo !== lastCombo) {
          lastCombo = st.combo;
          if (st.combo >= 3) {
            el.combo.textContent = 'Kombo ' + st.combo;
            el.combo.classList.remove('pop'); void el.combo.offsetWidth; el.combo.classList.add('pop');
          } else { el.combo.textContent = ''; }
        }
      } else {
        setText('sub', el.sub, st.hits + ' dari ' + total);
        var t = game.waiting ? game.nextTarget() : null;
        controller.setTarget(t ? t.noteId : null);
      }
      var pct = total ? Math.round(game.done() / total * 100) : 0;
      if (cache.pct !== pct) { cache.pct = pct; el.progress.style.width = pct + '%'; $('[data-progress-box]').setAttribute('aria-valuenow', pct); }
    }

    /* ---------- Loop utama ---------- */
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (phase === 'playing') {
        game.update(dt);
        backing.update(game);
        if (game.finished) finish();
      }
      renderer.draw(game, now);
      updateHud();
    }

    var ro = new ResizeObserver(function () { renderer.resize(); });
    ro.observe($('[data-canvas]'));
    renderer.resize();
    raf = requestAnimationFrame(frame);

    return function cleanup() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', onVisibility);
      controller.destroy();
      backing.pause();
      L.audio.setVolume(1);
      L.audio.stopAll();
      L.currentGame = null;
    };
  }

  L.router.register('/play', {
    viewClass: 'view--game',
    guard: function (s) {
      var mode = L.helpers.findMode(s.mode);
      if (!mode || !mode.needsSong) return '/mode';
      if (!L.instruments.isReady(s.instrument)) return '/instrument';
      var song = L.songs.get(s.song);
      return song && song[L.instruments.get(s.instrument).chart] ? null : '/song';
    },
    render: render
  });
})(window.Logipop = window.Logipop || {});
