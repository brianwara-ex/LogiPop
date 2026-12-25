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
        c.globalAlpha = 0.1; c.fillStyle = '#fff';
        if (i > 0) c.fillRect(i * laneW - 0.5, 0, 1, h);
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
        c.fillStyle = t.state === 'miss' ? '#8892b0' : lanes[t.lane].color;
        if (t.state === 'hit') { c.shadowColor = lanes[t.lane].color; c.shadowBlur = 24; }
        roundRect(c, x, y, tw, th, 12);
        c.fill();
        c.shadowBlur = 0;
        if (t.state === 'holding') {           // progres tahan: terisi dari bawah
          var p = Math.min(1, t.held / (t.dur * game.holdRatio));
          var vis = Math.min(y + th, line) - y;
          c.fillStyle = 'rgba(255,255,255,.65)';
          roundRect(c, x, y + Math.max(0, vis) * (1 - p), tw, Math.max(0, vis) * p, 12); c.fill();
        }

        c.fillStyle = 'rgba(255,255,255,.28)';           // kilau di atas balok
        roundRect(c, x + 6, y + 5, tw - 12, Math.min(10, th / 3), 5);
        c.fill();

        c.fillStyle = '#fff';                             // nama nada
        c.font = '800 ' + Math.max(12, Math.min(18, laneW * 0.22)) + 'px Inter, system-ui, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'bottom';
        c.fillText(lanes[t.lane].label, x + tw / 2, y + th - 8, tw - 6);
        if (game.isLong(t)) c.fillText(t.state === 'holding' ? 'TERUS!' : 'TAHAN', x + tw / 2, Math.min(y + th, line) - 30, tw - 4);
        c.globalAlpha = 1;
      });

      // garis tekan
      var grad = c.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(.5, 'rgba(255,255,255,.9)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = grad; c.fillRect(0, line, w, 3);

      // umpan balik ("Sempurna!", dst.)
      feedbacks = feedbacks.filter(function (f) { return now - f.t0 < 700; });
      feedbacks.forEach(function (f) {
        var age = (now - f.t0) / 700;
        c.globalAlpha = 1 - age;
        c.fillStyle = f.color;
        c.font = '800 18px Inter, system-ui, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(f.text, f.lane * laneW + laneW / 2, line - 46 - age * 50);
      });
      c.globalAlpha = 1;
    }

    return {
      resize: resize,
      draw: draw,
      addFeedback: function (text, lane, color) { feedbacks.push({ text: text, lane: lane, color: color, t0: performance.now() }); },
      reset: function () { feedbacks = []; }
    };
  };
})(window.Logipop = window.Logipop || {});
