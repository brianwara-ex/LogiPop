/* Menggambar balok jatuh di <canvas>. Hanya membaca state game, tidak mengubahnya.
   Ubah tampilan balok / garis / teks umpan balik di sini. */
(function (L) {
  'use strict';

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // lanes: [{ color, label }, ...] urut kiri → kanan
  L.createTileRenderer = function (canvas, lanes) {
    var c = canvas.getContext('2d');
    var feedbacks = [];

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, canvas.clientWidth * dpr);
      canvas.height = Math.max(1, canvas.clientHeight * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(game, now) {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var n = lanes.length, laneW = w / n;
      var ppb = h / L.GAME_CONFIG.VISIBLE_BEATS;   // piksel per ketuk
      var line = h - 6;                             // posisi garis tekan
      c.clearRect(0, 0, w, h);

      var target = (game.mode === 'learning' && game.waiting) ? game.nextTarget() : null;

      // jalur
      for (var i = 0; i < n; i++) {
        c.globalAlpha = (target && target.lane === i) ? 0.22 : 0.07;
        c.fillStyle = lanes[i].color;
        c.fillRect(i * laneW, 0, laneW, h);
        c.globalAlpha = 0.2; c.strokeStyle = '#fff'; c.lineWidth = 2;
        if (i > 0) { c.setLineDash([8, 8]); c.beginPath(); c.moveTo(i * laneW, 0); c.lineTo(i * laneW, h); c.stroke(); c.setLineDash([]); }
      }
      c.globalAlpha = 1;

      // balok
      game.tiles.forEach(function (t) {
        var yBottom = line - (t.beat - game.cur) * ppb;
        var yTop = line - (t.beat + t.dur - game.cur) * ppb;
        if (yTop > h || yBottom < -4) return;

        var alpha = 1;
        if (t.state === 'hit') alpha = 1 - (now - t.hitAt) / 250;
        if (t.state === 'miss') alpha = 0.3;
        if (alpha <= 0) return;

        var x = t.lane * laneW + 4, tw = laneW - 8;
        var y = yTop + 3, th = Math.max(yBottom - yTop - 6, 22);

        c.globalAlpha = alpha;
        roundRect(c, x + 2, y + 2, tw - 4, th - 4, 18);
        c.fillStyle = t.state === 'miss' ? '#8892b0' : lanes[t.lane].color; c.fill();
        if (t.state === 'holding') {           // progres tahan: terisi dari bawah
          var p = Math.min(1, t.held / (t.dur * game.holdRatio)), vis = Math.max(0, Math.min(y + th, line) - y);
          c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x, y + vis * (1 - p), tw, vis * p); c.restore();
        } else if (th >= 34) { c.fillStyle = 'rgba(255,255,255,.45)'; roundRect(c, x + 14, y + 8, tw - 28, 5, 3); c.fill(); }
        roundRect(c, x + 2, y + 2, tw - 4, th - 4, 18);
        c.lineWidth = 4; c.strokeStyle = '#2b2d42'; c.stroke();

        // nama nada di dalam pil putih
        var uk = Math.max(14, Math.min(23, laneW * 0.21)), pt = Math.min(uk + 13, th - 12), dasar = Math.min(y + th, Math.max(line, y + pt + 14)) - 9;
        var tipis = th < 34;                  // layar pendek: tulis langsung di balok tanpa pil
        if (tipis) uk = Math.min(uk, Math.max(11, th - 7));
        c.font = '700 ' + uk + 'px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        var pl = Math.min(tw - 12, Math.max(c.measureText(lanes[t.lane].label).width + uk * 1.1, uk * 2));
        if (!tipis) {
          roundRect(c, x + tw / 2 - pl / 2, dasar - pt, pl, pt, pt / 2);
          c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.stroke();
        }
        c.fillStyle = '#2b2d42'; c.fillText(lanes[t.lane].label, x + tw / 2, tipis ? y + th / 2 + 1 : dasar - pt / 2 + 1, pl - 8);
        if (game.isLong(t) && th > pt + uk + 24) c.fillText(t.state === 'holding' ? 'Terus!' : 'Tahan', x + tw / 2, dasar - pt - uk * 0.75, tw - 12);
        c.globalAlpha = 1;
      });

      // garis tekan
      c.fillStyle = '#ffd166'; c.fillRect(0, line - 1, w, 7);

      // umpan balik ("Sempurna!", dst.)
      feedbacks = feedbacks.filter(function (f) { return now - f.t0 < 700; });
      feedbacks.forEach(function (f) {
        var age = (now - f.t0) / 700;
        c.globalAlpha = 1 - age;
        c.fillStyle = f.color;
        c.font = '700 22px Fredoka, system-ui, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#2b2d42'; c.strokeText(f.text, f.lane * laneW + laneW / 2, line - 46 - age * 50);
        c.fillText(f.text, f.lane * laneW + laneW / 2, line - 46 - age * 50);
      });
      c.globalAlpha = 1;
    }

    return {
      resize: resize,
      draw: draw,
      addFeedback: function (text, lane, color) { if (feedbacks.length >= 6) feedbacks.shift();
        feedbacks.push({ text: text, lane: lane, color: color, t0: performance.now() }); },
      reset: function () { feedbacks = []; }
    };
  };
})(window.Logipop = window.Logipop || {});
