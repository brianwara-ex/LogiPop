/* Perekam & pemutar ulang nada (untuk tombol Rekam / Putar Ulang). */
(function (L) {
  'use strict';

  L.createRecorder = function () {
    var events = [];
    var startedAt = 0;
    var recording = false;
    var playing = false;
    var timers = [];

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    return {
      isRecording: function () { return recording; },
      isPlaying: function () { return playing; },
      hasRecording: function () { return events.length > 0; },

      start: function () { events = []; startedAt = performance.now(); recording = true; },
      stop: function () { recording = false; },

      // type: 'on' | 'off'
      log: function (type, noteId) {
        if (recording) events.push({ t: performance.now() - startedAt, type: type, noteId: noteId });
      },

      play: function (handler, onEnd) {
        if (!events.length) return;
        clearTimers();
        playing = true;
        events.forEach(function (ev) {
          timers.push(setTimeout(function () { handler(ev); }, ev.t));
        });
        var total = events[events.length - 1].t + 400;
        timers.push(setTimeout(function () {
          playing = false; clearTimers();
          if (onEnd) onEnd();
        }, total));
      },

      stopPlayback: function () { clearTimers(); playing = false; }
    };
  };
})(window.Logipop = window.Logipop || {});
