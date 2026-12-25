/* PABRIK BUNYI: semua suara LogiPop dihitung di browser, jadi tidak ada file audio yang perlu diunduh.
   Nada petik/pukul dihitung sekali menjadi AudioBuffer lalu dipakai ulang (ringan saat dimainkan).
   Pakai di js/instruments/: sound: L.bunyi.alat('kalimba', NADA) */
(function (L) {
  'use strict';
  var SR = 44100, simpanan = {};
  var DIAM = { release: function () {} };
  var acak = (function () { var s = 12345; return function () { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; })();

  function kosong(detik) { return new Float32Array(Math.ceil(SR * detik)); }
  // tambahkan satu nada sinus yang meluruh; memakai rumus berulang supaya cepat
  function parsial(d, f, amp, luruh, mulai, fase) {
    if (f > SR * 0.45) return;
    var w = 2 * Math.PI * f / SR, k = 2 * Math.cos(w), a = Math.sin((fase || 0) - w), b = Math.sin(fase || 0), e = amp, r = Math.exp(-luruh / SR), n = d.length;
    for (var i = mulai || 0; i < n; i++) { d[i] += b * e; e *= r; var c = k * b - a; a = b; b = c; if (e < 0.00002) break; }
  }
  function desis(d, amp, luruh, lembut, mulai) {     // lembut 0..1 = makin gelap
    var y = 0, e = amp, r = Math.exp(-luruh / SR);
    for (var i = mulai || 0; i < d.length && e > 0.00003; i++) { y += (acak() - y) * (1 - lembut); d[i] += y * e; e *= r; }
  }
  function rapikan(d, puncak) {                      // samakan keras suara, hilangkan bunyi klik di ujung
    var m = 0, i, n = d.length;
    for (i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i]));
    var k = puncak / (m || 1), ujung = Math.min(n, 1500);
    for (i = 0; i < n; i++) d[i] *= k;
    for (i = 0; i < 40; i++) d[i] *= i / 40;
    for (i = 0; i < ujung; i++) d[n - 1 - i] *= i / ujung;
    return d;
  }

  var BUAT = {
    piano: function (f) {
      var d = kosong(3);
      for (var n = 1; n <= 12; n++) {
        var fn = n * f * Math.sqrt(1 + 0.0004 * n * n), a = Math.abs(Math.sin(n * Math.PI / 7.3)) / Math.pow(n, 1.15), l = 0.9 + n * 0.5 + f / 700;
        parsial(d, fn * 0.9996, a * 0.6, l, 0, n); parsial(d, fn * 1.0005, a * 0.4, l * 0.7, 0, n * 2);
      }
      desis(d, 0.25, 160, 0.93);
      return rapikan(d, 0.62);
    },
    xylophone: function (f) {
      var d = kosong(1.1); f *= 2;
      parsial(d, f, 1, 5.5); parsial(d, f * 3, 0.32, 17); parsial(d, f * 6.1, 0.12, 40); desis(d, 0.35, 260, 0.6);
      return rapikan(d, 0.6);
    },
    kalimba: function (f) {
      var d = kosong(2.2);
      parsial(d, f, 1, 2.6); parsial(d, f * 2, 0.16, 5); parsial(d, f * 5.4, 0.12, 22); parsial(d, f * 6.27, 0.08, 30); parsial(d, 190, 0.18, 38); desis(d, 0.12, 300, 0.8);
      return rapikan(d, 0.62);
    },
    ukulele: function (f) {                          // Karplus-Strong: getaran senar nilon
      var d = kosong(2), N = SR / f, n = Math.floor(N), g = new Float32Array(n), y = 0, i, p = 0, lalu = 0;
      for (i = 0; i < n; i++) { y += (acak() - y) * 0.42; g[i] = y; }
      for (i = 0; i < n; i++) g[i] -= 0.7 * g[(i + Math.floor(n * 0.2)) % n];
      var redam = Math.pow(0.5, 1 / (f * 0.55)), pecahan = N - n;
      for (i = 0; i < d.length; i++) { var x = g[p]; d[i] = x; var rata = 0.5 * (x + lalu); g[p] = redam * (rata * (1 - pecahan * 0.5) + x * pecahan * 0.5); lalu = x; p = (p + 1) % n; }
      parsial(d, 118, 0.12, 30); parsial(d, 246, 0.07, 26);
      return rapikan(d, 0.66);
    },
    angklung: function (f) {                         // dua tabung bambu berjarak satu oktaf, digoyang berulang
      var d = kosong(1.44), jeda = 0.09;
      for (var k = 0; k < 16; k++) {
        var m = Math.floor(k * jeda * SR), v = k % 2 ? 0.8 : 1;
        parsial(d, f, 0.8 * v, 13, m); parsial(d, f * 2, 0.75 * v, 17, m); parsial(d, f * 2.76, 0.12 * v, 45, m); parsial(d, f * 4.1, 0.08 * v, 60, m); desis(d, 0.1 * v, 210, 0.55, m);
      }
      return rapikan(d, 0.55);
    },
    bass: function () { var d = kosong(0.5), fase = 0, e = 1; for (var i = 0; i < d.length; i++) { var t = i / SR; fase += 2 * Math.PI * (46 + 110 * Math.exp(-t * 34)) / SR; d[i] = Math.sin(fase) * e; e *= 0.99979; } desis(d, 0.3, 300, 0.7); return rapikan(d, 0.95); },
    snare: function () { var d = kosong(0.32); parsial(d, 186, 0.7, 24); parsial(d, 331, 0.4, 30); desis(d, 0.75, 17, 0.12); return rapikan(d, 0.7); },
    tom1: function () { return tom(236); }, tom2: function () { return tom(178); }, floor: function () { return tom(112); },
    hihat: function () { return logam(0.13, 42, 0.32); }, crash: function () { return logam(1.7, 3.1, 0.42); },
    ketuk: function () { var d = kosong(0.09); parsial(d, 880, 0.8, 70); parsial(d, 1320, 0.4, 90); return rapikan(d, 0.3); }
  };
  function tom(f) { var d = kosong(0.6), fase = 0, e = 1; for (var i = 0; i < d.length; i++) { fase += 2 * Math.PI * f * (1 + 0.5 * Math.exp(-i / SR * 26)) / SR; d[i] = Math.sin(fase) * e; e *= 0.99984; } parsial(d, f * 1.62, 0.2, 14); desis(d, 0.18, 120, 0.6); return rapikan(d, 0.82); }
  function logam(detik, luruh, puncak) {
    var d = kosong(detik), F = [317, 465, 583, 819, 1167, 1541], e = 1, r = Math.exp(-luruh / SR), sebelum = 0, y = 0;
    for (var i = 0; i < d.length; i++) {
      var s = 0; for (var k = 0; k < 6; k++) s += (i * F[k] * 8.3 / SR) % 1 < 0.5 ? 1 : -1;
      var x = s * 0.12 + acak() * 0.8; y = 0.72 * (y + x - sebelum); sebelum = x; d[i] = y * e; e *= r;
    }
    return rapikan(d, puncak);
  }

  function ambil(jenis, f) {
    var k = jenis + ':' + (f || 0);
    if (!simpanan[k]) {
      var d = BUAT[jenis](f), b = new AudioBuffer({ length: d.length, numberOfChannels: 1, sampleRate: SR });
      b.copyToChannel(d, 0); simpanan[k] = b;
    }
    return simpanan[k];
  }
  // redam: detik untuk menghilang setelah tombol dilepas. ulang: bunyi berputar selama ditahan (angklung)
  function putar(ctx, dest, buf, opsi) {
    var o = opsi || {}, s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, selesai = false;
    s.buffer = buf; s.playbackRate.value = o.laju || 1; g.gain.value = o.keras || 1;
    if (o.ulang) { s.loop = true; s.loopEnd = buf.duration; }
    s.connect(g); g.connect(dest); s.start(t);
    return { release: function () {
      if (selesai || !o.redam) return;
      selesai = true;
      var mulai = Math.max(ctx.currentTime, t + (o.paling || 0));
      g.gain.setValueAtTime(o.keras || 1, mulai); g.gain.setTargetAtTime(0.0001, mulai, o.redam / 3);
      try { s.stop(mulai + o.redam * 2); } catch (e) { /* sudah berhenti */ }
    } };
  }

  // Alat tiup: nada berjalan terus selama ditahan
  function tiup(ctx, dest, f, jenis) {
    var t = ctx.currentTime, out = ctx.createGain(), osc = [], suling = jenis === 'suling', saring = ctx.createBiquadFilter();
    saring.type = 'lowpass'; saring.frequency.value = suling ? 5200 : 2300;
    if (suling) f *= 2;
    (suling ? [[1, 'sine', 0.55, 0], [2, 'sine', 0.1, 0], [3, 'sine', 0.05, 0]] : [[1, 'sawtooth', 0.2, -5], [1, 'sawtooth', 0.2, 5], [2, 'square', 0.04, 0]]).forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = p[1]; o.frequency.value = f * p[0]; o.detune.value = p[3]; g.gain.value = p[2]; o.connect(g); g.connect(saring); o.start(t); osc.push(o);
    });
    var getar = ctx.createOscillator(), dalam = ctx.createGain();
    getar.frequency.value = suling ? 5.2 : 4.6; dalam.gain.setValueAtTime(0, t); dalam.gain.linearRampToValueAtTime(suling ? 11 : 5, t + 0.5);
    getar.connect(dalam); osc.forEach(function (o) { dalam.connect(o.detune); }); getar.start(t);
    var napas = null;
    if (suling) {
      napas = ctx.createBufferSource(); napas.buffer = ambilDesis(); napas.loop = true;
      var bp = ctx.createBiquadFilter(), ng = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.6;
      ng.gain.setValueAtTime(0.16, t); ng.gain.exponentialRampToValueAtTime(0.045, t + 0.14); napas.connect(bp); bp.connect(ng); ng.connect(saring); napas.start(t);
    }
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.75, t + (suling ? 0.07 : 0.03)); saring.connect(out); out.connect(dest);
    var selesai = false;
    return { release: function () {
      if (selesai) return; selesai = true;
      var n = Math.max(ctx.currentTime, t + 0.12); out.gain.cancelScheduledValues(n); out.gain.setTargetAtTime(0.0001, n, 0.05);
      osc.concat(getar, napas || []).forEach(function (o) { try { o.stop(n + 0.35); } catch (e) { /* sudah berhenti */ } });
    } };
  }
  function ambilDesis() { if (!simpanan.desis) { var d = kosong(1); for (var i = 0; i < d.length; i++) d[i] = acak(); var b = new AudioBuffer({ length: d.length, numberOfChannels: 1, sampleRate: SR }); b.copyToChannel(d, 0); simpanan.desis = b; } return simpanan.desis; }

  var OPSI = { piano: { redam: 0.32 }, xylophone: { redam: 0.5, paling: 0.25 }, kalimba: { redam: 0.7, paling: 0.4 }, ukulele: { redam: 0.35, paling: 0.25 }, angklung: { redam: 0.16, paling: 0.34, ulang: true } };

  L.bunyi = {
    // Fungsi sound() untuk alat bernada. NADA = [{ id, freq }]
    alat: function (jenis, NADA) {
      var fn = function (ctx, dest, id) {
        var n = NADA.find(function (x) { return x.id === id; });
        if (!n) return DIAM;
        return BUAT[jenis] ? putar(ctx, dest, ambil(jenis, n.freq), OPSI[jenis]) : tiup(ctx, dest, n.freq, jenis);
      };
      // hitung semua nada lebih dulu, sedikit demi sedikit, agar tekanan pertama tidak tersendat
      fn.siapkan = function () { if (!BUAT[jenis] || !window.AudioBuffer) return; var a = NADA.slice(); (function lanjut() { var n = a.shift(); if (!n) return; ambil(jenis, n.freq); setTimeout(lanjut, 12); })(); };
      return fn;
    },
    pukul: function (ctx, dest, id, laju) { return putar(ctx, dest, ambil(id), { laju: laju || 1 }); },
    nada: function (ctx, dest, jenis, f, keras) { return putar(ctx, dest, ambil(jenis, f), { keras: keras }); },
    // bunyikan pada waktu tertentu (musik latar dan efek)
    jadwal: function (ctx, dest, jenis, f, kapan, keras) {
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = ambil(jenis, f); g.gain.value = keras; s.connect(g); g.connect(dest); s.start(kapan);
      s.onended = function () { g.disconnect(); };
    }
  };
})(window.Logipop = window.Logipop || {});
