/* PIANO: data, suara, dan kontrol (keyboard). */
(function (L) {
  'use strict';

  // Satu oktaf: Do Re Mi Fa Sol La Si Do. `key` = tombol keyboard komputer.
  var WHITE = [
    { id: 'C4', label: 'Do',  freq: 261.63, key: 'a', color: '#ef4444' },
    { id: 'D4', label: 'Re',  freq: 293.66, key: 's', color: '#f97316' },
    { id: 'E4', label: 'Mi',  freq: 329.63, key: 'd', color: '#fbbf24' },
    { id: 'F4', label: 'Fa',  freq: 349.23, key: 'f', color: '#4ade80' },
    { id: 'G4', label: 'Sol', freq: 392.00, key: 'g', color: '#2dd4bf' },
    { id: 'A4', label: 'La',  freq: 440.00, key: 'h', color: '#3b82f6' },
    { id: 'B4', label: 'Si',  freq: 493.88, key: 'j', color: '#a855f7' },
    { id: 'C5', label: 'Do',  freq: 523.25, key: 'k', color: '#ec4899' }
  ];
  // `after` = index tuts putih yang berada tepat di kiri tuts hitam ini.
  var BLACK = [
    { id: 'C#4', label: 'Do#',  freq: 277.18, key: 'w', after: 0 },
    { id: 'D#4', label: 'Re#',  freq: 311.13, key: 'e', after: 1 },
    { id: 'F#4', label: 'Fa#',  freq: 369.99, key: 't', after: 3 },
    { id: 'G#4', label: 'Sol#', freq: 415.30, key: 'y', after: 4 },
    { id: 'A#4', label: 'La#',  freq: 466.16, key: 'u', after: 5 }
  ];

  var PARTIALS = [ // [kelipatan frekuensi, volume, bentuk gelombang]
    [1, 1.00, 'triangle'],
    [2, 0.45, 'sine'],
    [3, 0.22, 'sine'],
    [4, 0.10, 'sine'],
    [5, 0.05, 'sine']
  ];

  function synth(ctx, dest, freq) {
    var now = ctx.currentTime;

    var out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(0.5, now + 0.008);   // serangan cepat
    out.gain.exponentialRampToValueAtTime(0.12, now + 0.6);    // turun ke sustain
    out.gain.exponentialRampToValueAtTime(0.0001, now + 4);    // peluruhan panjang

    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 8, 6000), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2, 800), now + 1.2);

    var oscs = PARTIALS.map(function (p, i) {
      var o = ctx.createOscillator();
      o.type = p[2];
      o.frequency.value = freq * p[0];
      o.detune.value = i === 0 ? 0 : (i % 2 ? 3 : -3);
      var g = ctx.createGain();
      g.gain.value = p[1] * 0.5;
      o.connect(g);
      g.connect(filter);
      o.start(now);
      o.stop(now + 4.2);
      return o;
    });

    filter.connect(out);
    out.connect(dest);

    var released = false;
    return {
      release: function () {
        if (released) return;
        released = true;
        var t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t);
        out.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        oscs.forEach(function (o) { try { o.stop(t + 0.4); } catch (e) { /* sudah berhenti */ } });
      }
    };
  }

  var ALL_KEYS = WHITE.concat(BLACK);

  L.instruments.register({
    id: 'piano', name: 'Piano Ceria', icon: '🎹', theme: 'sun', image: 'assets/images/piano.png',
    lanes: WHITE,
    blackLanes: BLACK,
    keyHelp: 'A–K dan W E T Y U',
    variants: [{ label: 'Piano' }, { label: 'Flute', soon: true }, { label: 'Funny Sounds', soon: true }],
    sound: function (ctx, dest, noteId) {
      return synth(ctx, dest, ALL_KEYS.find(function (k) { return k.id === noteId; }).freq);
    },
    createController: function (host, o) {
      return L.PianoKeyboard.create(host, {
        whiteKeys: WHITE,
        blackKeys: BLACK,
        onNoteOn: function (n, source) { o.onPlay(n.id, source); },
        onNoteOff: function (n, source) { o.onStop(n.id, source); }
      });
    }
  });
})(window.Logipop = window.Logipop || {});
