/* Tombol Rekam & Putar Ulang yang dipakai bersama oleh Free Play piano dan drum.
     L.createRecorderControls({
       recBtn, playBtn,
       labels: { rec, stopRec, play, stopPlay },
       onEvent(ev),     // mainkan satu kejadian rekaman {type, noteId}
       beforeStop(rec), // opsional: tutup nada yang masih ditahan
       afterStop(),     // opsional: matikan suara/sorotan sisa pemutaran
     }) -> { log(type, id), isReplayingEvent(), destroy() } */
(function (L) {
  'use strict';

  L.createRecorderControls = function (o) {
    var rec = L.createRecorder();
    var inPlayback = false;

    function refresh() {
      o.recBtn.classList.toggle('is-recording', rec.isRecording());
      o.recBtn.textContent = rec.isRecording() ? o.labels.stopRec : o.labels.rec;
      o.playBtn.textContent = rec.isPlaying() ? o.labels.stopPlay : o.labels.play;
      o.playBtn.disabled = rec.isRecording() || !rec.hasRecording();
    }
    function stopPlayback() {
      rec.stopPlayback();
      if (o.afterStop) o.afterStop();
      refresh();
    }

    o.recBtn.addEventListener('click', function () {
      if (rec.isPlaying()) stopPlayback();
      if (rec.isRecording()) {
        if (o.beforeStop) o.beforeStop(rec);
        rec.stop();
        if (rec.hasRecording()) L.toast.show('Rekaman tersimpan! Tekan "Putar Ulang".');
      } else {
        rec.start();
      }
      refresh();
    });

    o.playBtn.addEventListener('click', function () {
      if (rec.isPlaying()) { stopPlayback(); return; }
      rec.play(function (ev) {
        inPlayback = true; o.onEvent(ev); inPlayback = false;
      }, stopPlayback);
      refresh();
    });

    refresh();
    return {
      log: function (type, id) { if (!inPlayback) rec.log(type, id); },
      destroy: function () { rec.stop(); rec.stopPlayback(); }
    };
  };
})(window.Logipop = window.Logipop || {});
