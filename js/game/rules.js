/* Logika game balok jatuh (tanpa DOM, tanpa suara) — mudah diubah/diuji.

   L.createGame({ mode, song, lanes, tempo, onEvent }) mengembalikan objek game:
     game.cur        posisi waktu saat ini (dalam ketuk). Balok dengan beat == cur tepat di garis.
     game.tiles      [{ lane, noteId, beat, dur, state: 'pending'|'hit'|'miss', hitAt }]
     game.stats      { score, combo, maxCombo, hits, perfect, good, misses, wrong }
     game.update(dtDetik)   majukan waktu
     game.press(laneIndex)  pemain menekan tuts → 'perfect' | 'good' | 'hit' | 'wrong'
     game.result()          ringkasan akhir
   Event (onEvent): 'hit' {lane, kind} · 'miss' {lane} · 'wrong' {lane} · 'finish'

   Dua mode:
     learning  — waktu BERHENTI menunggu balok berikutnya sampai pemain menekan tuts yang benar. Tidak ada gagal.
     challenge — waktu terus berjalan; tekan tepat waktu untuk skor & kombo, terlewat = miss. */
(function (L) {
  'use strict';

  var CFG = {
    VISIBLE_BEATS: 5,    // berapa ketuk yang terlihat dari atas sampai garis (kecil = balok jatuh lebih lambat)
    WINDOW_SEC: 0.30,    // toleransi menekan (detik) di challenge
    PERFECT_SEC: 0.12,   // selisih waktu untuk nilai "Sempurna"
    EARLY_BEATS: 1.0,    // di learning: boleh menekan sampai segini ketuk sebelum balok sampai garis
    LEAD_OUT_BEATS: 0.6  // jeda setelah nada terakhir sebelum lagu dianggap selesai
  };
  L.GAME_CONFIG = CFG;

  L.createGame = function (opts) {
    var mode = opts.mode, song = opts.song;
    var emit = opts.onEvent || function () {};
    var spb = 60 / song.bpm; // detik per ketuk pada tempo 1
    var difficulty = opts.difficulty || 'medium';
    var windowSec = difficulty === 'easy' ? 0.42 : difficulty === 'hard' ? 0.22 : CFG.WINDOW_SEC;

    var laneOf = {};
    opts.lanes.forEach(function (id, i) { laneOf[id] = i; });

    var tiles = [];
    song.notes.forEach(function (n) {
      if (laneOf[n.id] === undefined) { console.warn('Nada tidak ada di keyboard, dilewati:', n.id); return; }
      tiles.push({ lane: laneOf[n.id], noteId: n.id, beat: n.beat, dur: n.dur, state: 'pending', hitAt: 0 });
    });
    var lastTile = tiles[tiles.length - 1];
    var endBeat = lastTile ? lastTile.beat + lastTile.dur : 0;

    var g = {
      mode: mode, song: song, tiles: tiles,
      tempo: opts.tempo || 1,
      cur: Math.min.apply(null, song.notes.map(function (n) { return n.beat; })) - CFG.VISIBLE_BEATS,   // nada pertama langsung terlihat dari atas
      waiting: false, finished: false,
      stats: { score: 0, combo: 0, maxCombo: 0, hits: 0, perfect: 0, good: 0, misses: 0, wrong: 0, dropped: 0 }
    };

    function nextPending() {
      for (var i = 0; i < tiles.length; i++) if (tiles[i].state === 'pending') return tiles[i];
      return null;
    }
    var holding = [];
    var canHold = !!opts.hold, need = opts.holdRatio || 0.8;
    function isLong(t) { return canHold && t.dur >= 2; }
    function startHold(t) { t.state = 'holding'; t.held = 0; holding.push(t); g.stats.hits++; emit('hold', { lane: t.lane }); }
    function endHold(t, full) {
      holding.splice(holding.indexOf(t), 1);
      t.state = 'hit'; t.hitAt = performance.now();
      if (full) { g.stats.score += 50; emit('hit', { lane: t.lane, kind: 'held' }); }
      else { g.stats.dropped++; g.stats.combo = 0; emit('dropped', { lane: t.lane }); }
    }
    function windowBeats() { return windowSec * g.tempo / spb; }

    function registerHit(t, kind) {
      if (isLong(t)) { startHold(t); return; }
      t.state = 'hit'; t.hitAt = performance.now(); g.stats.hits++;
      emit('hit', { lane: t.lane, kind: kind });
    }

    g.holdRatio = need; g.isLong = isLong;
    g.setTempo = function (v) { g.tempo = v; };
    g.setDifficulty = function (v) { difficulty=v; windowSec=v==='easy'?0.42:v==='hard'?0.22:CFG.WINDOW_SEC; };
    g.total = function () { return tiles.length; };
    g.done = function () { return g.stats.hits + g.stats.misses; };
    g.nextTarget = function () { return nextPending(); };

    g.update = function (dt) {
      if (g.finished) return;
      var adv = dt * g.tempo / spb;
      var s = g.stats;
      holding.slice().forEach(function (t) { t.held += adv; if (t.held >= t.dur * need) endHold(t, true); });

      if (mode === 'learning') {
        var next = nextPending();
        if (next) { g.cur = Math.min(g.cur + adv, next.beat); g.waiting = g.cur >= next.beat; }
        else { g.waiting = false; g.cur += adv; }
      } else {
        g.cur += adv;
        var wb = windowBeats();
        for (var i = 0; i < tiles.length; i++) {
          var t = tiles[i];
          if (t.state !== 'pending') continue;
          if (t.beat < g.cur - wb) { t.state = 'miss'; s.misses++; s.combo = 0; emit('miss', { lane: t.lane }); }
          else break;
        }
      }

      if (!holding.length && !nextPending() && g.cur > endBeat + CFG.LEAD_OUT_BEATS) { g.finished = true; emit('finish', {}); }
    };

    g.release = function (lane) {
      holding.slice().forEach(function (t) { if (t.lane === lane) endHold(t, false); });
    };
    // jeda: nada yang sedang ditahan ditutup tanpa hukuman
    g.cancelHolds = function () { holding.slice().forEach(function (t) { t.state = 'hit'; t.hitAt = 0; }); holding.length = 0; };

    g.press = function (lane) {
      if (g.finished) return null;
      var s = g.stats;

      if (mode === 'learning') {
        var next = nextPending();
        if (next && next.lane === lane && next.beat - g.cur <= CFG.EARLY_BEATS) {
          registerHit(next, 'hit'); s.score += 100; return 'hit';
        }
        s.wrong++; emit('wrong', { lane: lane }); return 'wrong';
      }

      // challenge: cari balok di jalur itu yang paling dekat dengan garis
      var wb = windowBeats(), best = null, bestD = Infinity;
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        if (t.state !== 'pending') continue;
        if (t.beat - g.cur > wb) break;
        var d = Math.abs(t.beat - g.cur);
        if (t.lane === lane && d <= wb && d < bestD) { best = t; bestD = d; }
      }
      if (!best) { s.wrong++; s.combo = 0; emit('wrong', { lane: lane }); return 'wrong'; }

      var perfect = (bestD * spb / g.tempo) <= CFG.PERFECT_SEC;
      s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.score += (perfect ? 100 : 60) + Math.min(s.combo, 20) * 5;
      if (perfect) s.perfect++; else s.good++;
      registerHit(best, perfect ? 'perfect' : 'good');
      return perfect ? 'perfect' : 'good';
    };

    g.liveStars = function () {   // bintang berjalan di HUD challenge
      var p = g.done();
      return p ? Math.round(g.stats.hits / p * 5) : 0;
    };

    g.result = function () {
      var s = g.stats, total = tiles.length;
      var acc = mode === 'challenge' ? (total ? (s.hits - s.dropped * 0.5) / total : 0) : (total ? total / (total + s.wrong + s.dropped * 0.5) : 0);
      var pct = Math.round(acc * 100);
      return {
        total: total, accuracy: pct,
        stars: acc >= .95 ? 5 : acc >= .85 ? 4 : acc >= .7 ? 3 : acc >= .5 ? 2 : 1,
        title: pct >= 90 ? 'HEBAT!' : pct >= 60 ? 'BAGUS!' : 'AYO COBA LAGI!',
        stats: s
      };
    };

    return g;
  };
})(window.Logipop = window.Logipop || {});
