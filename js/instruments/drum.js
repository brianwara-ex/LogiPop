/* DRUM: data pad, suara sintetis, dan kontrol (drum kit). */
(function (L) {
  'use strict';

  // pos = [left%, top%, tinggi%] sesuai posisi di Figma. Urutan array = urutan lajur.
  var PADS = [
    { id:'hihat', name:'Hi-hat',    key:'j', color:'#eab308', pos:[-10,-15,80], label:'Hi-hat', image:'assets/drum/hihat.png', hint:'Bunyi “cik” pendek' },
    { id:'tom1',  name:'Tom 1',     key:'d', color:'#14b8a6', pos:[23,-18,40], label:'Tom 1', image:'assets/drum/tom1.png', hint:'Tom bernada tinggi' },
    { id:'tom2',  name:'Tom 2',     key:'f', color:'#a855f7', pos:[55,-18,41], label:'Tom 2', image:'assets/drum/tom2.png', hint:'Tom bernada sedang' },
    { id:'bass',  name:'Bass',      key:' ', color:'#f97316', pos:[30,-4,72], label:'Bass', image:'assets/drum/bass.png', hint:'Dentum rendah' },
    { id:'snare', name:'Snare',     key:'s', color:'#3b82f6', pos:[10,10,64], label:'Snare', image:'assets/drum/snare.png', hint:'Bunyi “tak” yang tajam' },
    { id:'floor', name:'Floor Tom', key:'h', color:'#ec4899', pos:[54,10,67], label:'Floor Tom', image:'assets/drum/floor.png', hint:'Tom bernada rendah' },
    { id:'crash', name:'Simbal',    key:'g', color:'#ef4444', pos:[70,-10,75], label:'Simbal', image:'assets/drum/crash.png', hint:'Bunyi “cesss” panjang' }
  ];

  function env(ctx, dest, vol, dur) {
    var g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(Math.max(vol, .0001), t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    g.connect(dest); return g;
  }
  function tone(ctx, dest, type, from, to, vol, dur) {
    var o = ctx.createOscillator(), t = ctx.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    o.connect(env(ctx, dest, vol, dur)); o.start(t); o.stop(t + dur);
  }
  var buffers = {};   // buffer noise dibuat sekali lalu dipakai ulang
  function noise(ctx, dest, hp, vol, dur) {
    var b = buffers[dur];
    if (!b) {
      b = buffers[dur] = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
      var d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = b; f.type = 'highpass'; f.frequency.value = hp;
    s.connect(f); f.connect(env(ctx, dest, vol, dur)); s.start();
  }
  var silent = { release: function () {} };
  L.instruments.register({
    id: 'drum', name: 'Drum Gembira', icon: '🥁', theme: 'peach', image: 'assets/images/drum.png',
    lanes: PADS,
    keyHelp: 'S D F G H J dan SPACE',
    variants: [{ label: 'Akustik' }, { label: 'Mainan' }, { label: 'Lucu' }],
    sound: function (ctx, dest, noteId, variant) {
      var toy = variant === 'Mainan', wave = toy ? 'square' : 'sine', m = toy ? 1.8 : 1;
      if (variant === 'Lucu') {
        var f = 150 + PADS.findIndex(function (p) { return p.id === noteId; }) * 90;
        tone(ctx, dest, 'sawtooth', f, f * 3, .3, .25);
      } else if (noteId === 'bass') tone(ctx, dest, wave, 150 * m, 45, .9, .4);
      else if (noteId === 'snare') { noise(ctx, dest, 1200, .6, .2); tone(ctx, dest, wave, 220 * m, 120, .4, .15); }
      else if (noteId === 'hihat') noise(ctx, dest, 7000, .35, .09);
      else if (noteId === 'crash') noise(ctx, dest, 4000, .45, 1.2);
      else { var hz = { tom1:260, tom2:190, floor:120 }[noteId] * m; tone(ctx, dest, wave, hz, hz * .6, .7, .35); }
      return silent;
    },
    createController: function (host, o) {
      return L.DrumKit(host, PADS, o.onPlay);
    }
  });
})(window.Logipop = window.Logipop || {});
