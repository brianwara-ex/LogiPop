/* Learning & Challenge untuk SEMUA alat musik. Halaman ini hanya membaca data alat yang dipilih
   (lanes, sound, createController) dan data lagunya. Aturan: js/game/rules.js */
(function (L) {
  'use strict';

  var BUNTING = ['#ef4444', '#f97316', '#fbbf24', '#4ade80', '#3b82f6', '#a855f7', '#ec4899'];
  function fmt(n) { return n.toLocaleString('id-ID'); }

  function render(root, ctx) {
    var s = L.state.get();
    var modeId = s.mode, isChallenge = modeId === 'challenge';
    var instrumentId = s.instrument, ins = L.instruments.get(instrumentId);
    var meta = L.songs.get(s.song), chart = meta[ins.chart];
    var song = { title: meta.title, bpm: chart.bpm, notes: chart.notes };
    var variant = ins.variants && ins.variants[0].label;

    document.title = L.helpers.findMode(modeId).title + ' · Logipop';
    root.classList.add('view--game-' + modeId);

    var lanes = ins.lanes;
    var laneIds = lanes.map(function (l) { return l.id; });
    var volume = 1;
    var kid = L.profile.listProfiles().find(function (p) { return p.active; });
    var age = (kid && kid.age) || 6;
    var owner = kid ? kid.id : 'guest';
    var difficulty = (s.difficultyFor === owner && s.difficulty) || (age <= 5 ? 'easy' : age <= 7 ? 'medium' : 'hard');
    var canHold = instrumentId === 'piano' || instrumentId === 'melodica';
    var difficultyTempo = { easy:0.8, medium:1, hard:1.2 };
    var tempoPref = isChallenge ? difficultyTempo[difficulty] : (age <= 5 ? 0.6 : age <= 7 ? 0.75 : 0.9);
    var game = null, phase = 'ready', raf = 0, lastT = performance.now();
    var backing = L.createBacking(chart);

    /* ---------- DOM ---------- */
    var bunting = BUNTING.concat(BUNTING).map(function (c) { return '<i style="border-top-color:' + c + '"></i>'; }).join('');
    root.innerHTML =
      '<section class="game">' +
        '<div class="game__hud">' +
          '<div class="hud__left"><div class="hud__main" data-hud-main></div><div class="hud__sub" data-hud-sub></div></div>' +
          '<div class="hud__mid"><div class="progress"><div class="progress__fill" data-progress></div></div></div>' +
          '<div class="hud__right">' +
            (isChallenge ? '<div class="stars" data-stars aria-label="Bintang">' + '<span>★</span>'.repeat(5) + '</div>' : '') +
            '<button class="btn btn--ghost btn--sm" type="button" data-pause aria-label="Jeda">⏸ Jeda</button>' +
          '</div>' +
        '</div>' +

        '<div class="game__board">' +
          '<div class="game__lanes"><canvas data-canvas aria-hidden="true"></canvas><div class="combo" data-combo></div></div>' +
          '<div class="keyboard-host stage--' + ins.id + '"></div>' +
        '</div>' +

        '<div class="game__bar">' +
          (isChallenge ? '' :
            '<label class="tempo">Tempo <input type="range" min="0.5" max="1.5" step="0.05" value="' + tempoPref + '" data-tempo>' +
            '<span data-tempo-val></span></label>') +
          '<button class="btn btn--ghost btn--sm" type="button" data-volume>🔉 Volume 100%</button>' +
          (isChallenge ? '' : '<button class="btn btn--ghost btn--sm" type="button" data-help>Bantuan Huruf</button>') +
          '<span class="game__bar-info">Lagu: ' + song.title + '</span>' +
          '<span class="game__bar-info">Mode: ' + (isChallenge ? 'Tantangan' : 'Belajar') + '</span>' +
        '</div>' +

        /* Overlay: mulai */
        '<div class="overlay" data-ov-start>' +
          '<div class="panel">' +
            '<h2 class="panel__title">' + song.title + '</h2>' +
            '<p class="panel__text">' + (isChallenge
              ? 'Pilih tingkat tantangan, lalu tekan nada tepat saat balok menyentuh garis. Jaga kombo-mu!'
              : 'Balok akan berhenti menunggumu. Tekan tuts yang menyala untuk lanjut.') + '</p>' +
            (isChallenge ? '<div class="difficulty-pick" role="group" aria-label="Tingkat kesulitan">' +
              '<button type="button" data-difficulty="easy" class="'+(difficulty==='easy'?'is-selected':'')+'">🌱 Mudah</button>' +
              '<button type="button" data-difficulty="medium" class="'+(difficulty==='medium'?'is-selected':'')+'">⭐ Sedang</button>' +
              '<button type="button" data-difficulty="hard" class="'+(difficulty==='hard'?'is-selected':'')+'">🔥 Sulit</button></div>' : '') +
            '<button class="btn btn--primary btn--xl" type="button" data-start>Mulai!</button>' +
          '</div>' +
        '</div>' +

        /* Overlay: jeda */
        '<div class="overlay" data-ov-pause hidden>' +
          '<div class="panel panel--peach">' +
            '<h2 class="panel__title">Permainan Jeda</h2>' +
            '<button class="btn btn--primary" type="button" data-act="resume">Lanjutkan</button>' +
            '<button class="btn btn--white" type="button" data-act="restart">Ulangi Lagu</button>' +
            '<button class="btn btn--white" type="button" data-act="songs">Pilih Lagu Lain</button>' +
            '<button class="btn btn--white" type="button" data-act="home">Kembali ke Menu Utama</button>' +
          '</div>' +
        '</div>' +

        /* Overlay: hasil */
        '<div class="overlay overlay--result" data-ov-result hidden>' +
          '<div class="bunting" aria-hidden="true">' + bunting + '</div>' +
          '<div class="result">' +
            '<span class="result__pal result__pal--l" aria-hidden="true">🦁</span>' +
            '<span class="result__pal result__pal--r" aria-hidden="true">🐰</span>' +
            '<h2 class="result__title" data-r-title></h2>' +
            '<div class="result__trophy" aria-hidden="true">🏆</div>' +
            '<div class="stars stars--big" data-r-stars>' + '<span>★</span>'.repeat(5) + '</div>' +
            '<p data-r-l1></p><p data-r-l2></p><p data-r-l3></p>' +
            '<div class="result__actions">' +
              '<button class="btn btn--primary btn--sm" type="button" data-act="restart">Main Lagi</button>' +
              '<button class="btn btn--white btn--sm" type="button" data-act="songs">Pilih Lagu Lain</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    var $ = function (sel) { return root.querySelector(sel); };
    var el = {
      main: $('[data-hud-main]'), sub: $('[data-hud-sub]'), progress: $('[data-progress]'),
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

    function onGameEvent(type, d) {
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
      if (isChallenge) {
        $('[data-r-l1]').textContent = 'Total Skor: ' + fmt(st.score) + ' Poin';
        $('[data-r-l2]').textContent = 'Akurasi: ' + r.accuracy + '%';
        $('[data-r-l3]').textContent = 'Kombo Maks: x' + st.maxCombo;
      } else {
        $('[data-r-l1]').textContent = 'Nada benar: ' + st.hits + ' dari ' + r.total;
        $('[data-r-l2]').textContent = 'Salah tekan: ' + st.wrong;
        $('[data-r-l3]').textContent = 'Akurasi: ' + r.accuracy + '%';
      }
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
        e.target.textContent = '🔉 Volume ' + volume * 100 + '%';
      } else if (e.target.closest('[data-help]')) $('.keyboard-host').classList.toggle('no-help');
      else if (e.target.closest('[data-difficulty]')) {
        difficulty = e.target.closest('[data-difficulty]').getAttribute('data-difficulty');
        L.state.set({ difficulty: difficulty, difficultyFor: owner });
        tempoPref = difficultyTempo[difficulty]; game.setDifficulty(difficulty); game.setTempo(tempoPref);
        root.querySelectorAll('[data-difficulty]').forEach(function (b) { b.classList.toggle('is-selected', b.getAttribute('data-difficulty') === difficulty); });
      }
      else if (e.target.closest('[data-start]')) start();
      else if (e.target.closest('[data-pause]')) pause();
    });

    function onKey(e) {
      if (e.key === 'Escape') { phase === 'playing' ? pause() : resume(); }
    }
    function onVisibility() { if (document.hidden) pause(); }
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', pause);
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
        setText('main', el.main, 'SKOR: ' + fmt(st.score));
        setText('sub', el.sub, '');
        setStars(el.stars, game.liveStars());
        if (st.combo !== lastCombo) {
          lastCombo = st.combo;
          if (st.combo >= 3) {
            el.combo.textContent = 'KOMBO x' + st.combo + ' 🔥';
            el.combo.classList.remove('pop'); void el.combo.offsetWidth; el.combo.classList.add('pop');
          } else { el.combo.textContent = ''; }
        }
      } else {
        setText('main', el.main, '♫ ' + ins.name.split(' ')[0]);
        setText('sub', el.sub, 'Nada: ' + st.hits + ' / ' + total);
        var t = game.waiting ? game.nextTarget() : null;
        controller.setTarget(t ? t.noteId : null);
      }
      var pct = total ? Math.round(game.done() / total * 100) : 0;
      if (cache.pct !== pct) { cache.pct = pct; el.progress.style.width = pct + '%'; }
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
