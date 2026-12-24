/* Pengiring lagu (opsional): MP3 bila ada, kalau tidak melodi / ketukan sintetis. Mengikuti waktu game. */
(function (L) {
  'use strict';
  L.createBacking = function (chart) {
    var b = chart.backing, audio = null, beat = 0;
    if (b && b.file) {
      audio = new Audio(b.file);
      audio.onerror = function () { audio = null; L.toast.show('File lagu belum ada, pakai ketukan pengiring.'); };
    }
    function pause() { if (audio) audio.pause(); }
    return {
      pause: pause,
      reset: function () { beat = 0; pause(); if (audio) audio.currentTime = 0; },
      setVolume: function (v) { if (audio) audio.volume = v; },
      update: function (game) {
        if (!b) return;
        if (game.waiting) { pause(); beat = Math.max(beat, Math.floor(game.cur) + 1); return; }
        if (audio) {
          var t = (b.offset || 0) + game.cur * 60 / chart.bpm;
          if (t < 0 || audio.ended) return;
          audio.playbackRate = game.tempo;
          if (Math.abs(audio.currentTime - t) > 0.25) audio.currentTime = t;
          if (audio.paused) audio.play().catch(function () {});
          beat = Math.floor(game.cur) + 1;
        } else {
          while (beat < b.beats && game.cur >= beat) {
            var hz = b.melody ? b.melody[beat] : (beat % 4 ? 660 : 880);
            if (hz) L.audio.tick(hz);
            beat++;
          }
        }
      }
    };
  };
})(window.Logipop = window.Logipop || {});
