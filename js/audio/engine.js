/* Mesin audio (Web Audio API). Suara tiap alat musik ada di js/instruments/. */
(function (L) {
  'use strict';

  var ctx = null, master = null, analyser = null;
  var voices = new Map();   // voiceKey -> suara yang sedang ditahan
  var live = new Set();     // semua suara yang masih berbunyi
  var MAX_VOICES = 12, muted = false;
  var TTL = { piano: 3200, xylophone: 1300, drum: 1900, kalimba: 2400, ukulele: 2200 };   // ms; alat lain dibersihkan saat dilepas

  function dispose(v, delay) {
    clearTimeout(v.timer);
    v.timer = setTimeout(function () { live.delete(v); v.bus.disconnect(); if (voices.get(v.key) === v) voices.delete(v.key); }, delay);
  }
  function steal() {
    var v = live.values().next().value;
    live.delete(v); v.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.01); v.release(); dispose(v, 60);
  }
  var volume = 1;
  var lastGestureAt = 0;

  function init() {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8 * volume;

    var comp = ctx.createDynamicsCompressor();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;

    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);
  }

  L.audio = {
    // voiceKey memungkinkan satu nada dimainkan dari beberapa sumber (keyboard, layar, rekaman)
    noteOn: function (instrumentId, noteId, voiceKey, variant) {
      var inst = L.instruments.get(instrumentId);
      if (!inst || !inst.sound) return;
      init();
      if (ctx.state !== 'running') { var resume = ctx.resume(); if (resume && resume.catch) resume.catch(function () {}); }
      var key = voiceKey || noteId;
      L.audio.noteOff(key);
      while (live.size >= MAX_VOICES) steal();
      var bus = ctx.createGain(); bus.connect(master);
      var v = { key: key, bus: bus, release: inst.sound(ctx, bus, noteId, variant).release };
      voices.set(key, v); live.add(v);
      if (TTL[instrumentId]) dispose(v, TTL[instrumentId]);
    },
    setVolume: function (v) { volume = v; if (master) master.gain.value = muted ? 0 : 0.8 * v; },
    setMuted: function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8 * volume; },
    activeVoices: function () { return live.size; },
    // bunyi ketukan / melodi pengiring
    tick: function (freq) {
      init();
      L.bunyi.nada(ctx, master, 'kalimba', freq, 0.45);
    },
    // jalur untuk musik latar dan efek (js/components/audio-keys.js): tidak ikut volume alat musik
    jalur: function () { init(); return { ctx: ctx, tujuan: ctx.destination }; },
    noteOff: function (voiceKey) {
      var v = voices.get(voiceKey);
      if (v) { v.release(); voices.delete(voiceKey); dispose(v, 900); }
    },
    unlock: function () { init(); if (ctx.state !== 'running') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } },
    stopAll: function () {
      live.forEach(function (v) { v.release(); dispose(v, 500); });
      voices.clear();
    },
    // null sebelum ada suara pertama (browser butuh interaksi pengguna dulu)
    getAnalyser: function () { return analyser; }
  };
})(window.Logipop = window.Logipop || {});
