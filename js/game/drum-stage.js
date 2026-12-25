/* Tampilan permainan drum (titik jatuh di atas drum kit) untuk Learning & Challenge.
   Hanya mengganti BENTUK tampilan drum. Alur, skor, jeda, dan halaman hasil tetap dari js/pages/play.js.
   Pasang SETELAH js/game/tile-renderer.js dan js/instruments/drum.js. Alat musik lain tidak terpengaruh. */
(function (L) {
  'use strict';
  var createTileRenderer = L.createTileRenderer;   // renderer asli (piano, dll.)

  L.createTileRenderer = function (canvas, lanes) {
    var drum = L.instruments.get('drum');
    if (!drum || lanes !== drum.lanes) return createTileRenderer(canvas, lanes);
    return createDrumStage(canvas, lanes);
  };

  function createDrumStage(canvas, lanes) {
    var c = canvas.getContext('2d');
    var game_ = canvas.closest('.game');
    var song = L.songs.get(L.state.get().song);
    game_.classList.add('game--drum');

    // Skor di atas
    var head = document.createElement('div');
    head.className = 'drum-head';
    head.innerHTML = 'Skor <b>0</b>';
    game_.querySelector('.hud__bar').appendChild(head);

    // Baris pesan di antara jalur dan drum kit
    var bar = document.createElement('div');
    bar.className = 'drum-msg';
    bar.setAttribute('aria-live', 'polite');
    bar.innerHTML = '<span></span><strong></strong><span></span>';
    var lanesBox = canvas.parentNode;
    lanesBox.parentNode.insertBefore(bar, lanesBox.nextSibling);

    var score = head.querySelector('b');
    var combo = bar.children[0], msg = bar.children[1], stars = bar.children[2];
    var note = 'Siap-siap…';
    var BEATS = 3.5;   // lebih sedikit ketuk terlihat = jarak antar titik lebih lega
    canvas.style.touchAction = 'none';
    canvas.onpointerdown = function (e) {   // seluruh lajur bisa diketuk, bukan hanya gambar drum
      var box = canvas.getBoundingClientRect();
      var lane = lanes[Math.floor((e.clientX - box.left) / box.width * lanes.length)];
      var pad = lane && game_.querySelector('[data-pad="' + lane.id + '"]');
      if (pad) pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    };
    function set(el, text) { if (el.textContent !== text) el.textContent = text; }

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, canvas.clientWidth * dpr);
      canvas.height = Math.max(1, canvas.clientHeight * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // kotak tombol berbentuk lonjong di dasar jalur
    function pill(x, y, w, h) {
      var r = h / 2;
      c.beginPath();
      c.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
      c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
      c.closePath();
    }

    function draw(game, now) {
      var w = canvas.clientWidth, h = canvas.clientHeight, laneW = w / lanes.length;
      var target = game.mode === 'learning' && game.waiting ? game.nextTarget() : null;
      c.clearRect(0, 0, w, h);

      lanes.forEach(function (p, i) {
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2;
        if (i) { c.setLineDash([8, 8]); c.beginPath(); c.moveTo(i * laneW, 0); c.lineTo(i * laneW, h); c.stroke(); c.setLineDash([]); }
        var pw = laneW * 0.8, ph = h * 0.2, px = i * laneW + laneW * 0.1, py = h - ph - 2;
        pill(px, py, pw, ph);
        var nyala = target && target.lane === i;
        c.fillStyle = nyala ? p.color : 'rgba(43,45,66,.85)'; c.fill();
        c.lineWidth = 4; c.strokeStyle = nyala ? '#fff' : p.color; c.stroke();
        c.fillStyle = nyala ? '#2b2d42' : '#fff';
        c.font = '700 18px Fredoka, system-ui, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(L.keyName(p), px + pw / 2, py + ph / 2, pw - 6);
      });

      // titik nada: tepat di tombol saat waktunya ditekan
      var hitY = h * 0.89 - 1;
      game.tiles.forEach(function (t) {
        var y = hitY * (1 - (t.beat - game.cur) / BEATS);
        if (y < -32 || y > h + 32) return;
        var alpha = t.state === 'hit' ? 1 - (now - t.hitAt) / 250 : t.state === 'miss' ? 0.35 : 1;
        if (alpha <= 0) return;
        c.globalAlpha = alpha;
        c.fillStyle = t.state === 'miss' ? '#8892b0' : lanes[t.lane].color;
        c.beginPath();
        var rad = Math.max(16, Math.min(30, laneW * 0.4, hitY / BEATS * 0.3));
        c.arc((t.lane + 0.5) * laneW, y, rad, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 4; c.strokeStyle = '#2b2d42'; c.stroke();
        c.beginPath(); c.arc((t.lane + 0.5) * laneW, y, rad * 0.62, Math.PI * 1.1, Math.PI * 1.6); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.lineCap = 'butt';
        c.globalAlpha = 1;
      });

      var st = game.stats, ratio = game.total() ? st.hits / game.total() : 0;
      set(score, st.score.toLocaleString('id-ID'));
      set(combo, game.mode === 'challenge' && st.combo > 1 ? 'Kombo ' + st.combo : '');
      set(msg, target ? 'Ketuk ' + lanes[target.lane].name + ' sekarang!' : note);
      set(stars, '★'.repeat(ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : ratio > 0.15 ? 1 : 0));
    }

    return {
      resize: resize,
      draw: draw,
      addFeedback: function (text) { note = text; },
      reset: function () { note = 'Siap-siap…'; }
    };
  }
})(window.Logipop = window.Logipop || {});
