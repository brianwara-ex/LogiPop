/* Mesin audio (Web Audio API). Suara tiap alat musik ada di js/instruments/. */
(function (L) {
  'use strict';

  var ctx = null, master = null, analyser = null;
  var voices = new Map();
  var volume = 1;
  var lastGestureAt = 0;

  function init() {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8 * volume;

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
      if (ctx.state === 'suspended') { var resume = ctx.resume(); if (resume && resume.catch) resume.catch(function () {}); }
      var key = voiceKey || noteId;
      L.audio.noteOff(key);
      voices.set(key, inst.sound(ctx, master, noteId, variant));
    },
    setVolume: function (v) { volume = v; if (master) master.gain.value = 0.8 * v; },
    // bunyi ketukan / melodi pengiring
    tick: function (freq) {
      init();
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.36);
    },
    noteOff: function (voiceKey) {
      var v = voices.get(voiceKey);
      if (v) { v.release(); voices.delete(voiceKey); }
    },
    unlock: function () { init(); if (ctx.state === 'suspended') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } },
    stopAll: function () {
      voices.forEach(function (v) { v.release(); });
      voices.clear();
    },
    // null sebelum ada suara pertama (browser butuh interaksi pengguna dulu)
    getAnalyser: function () { return analyser; }
  };
})(window.Logipop = window.Logipop || {});
