/* MELODIKA: tuts tiup, nada berjalan selama tuts ditahan. */
(function (L) {
  'use strict';
  var NADA = L.nadaDasar();
  L.instruments.register({
    id: 'melodica', name: 'Melodika', image: 'assets/gambar/melodika.svg', chart: 'piano', tahan: true,
    lanes: NADA, keyHelp: 'A sampai K', sound: L.bunyi.alat('melodika', NADA),
    createController: function (host, o) {
      return L.PianoKeyboard.create(host, {
        whiteKeys: NADA, blackKeys: [],
        onNoteOn: function (n, source) { o.onPlay(n.id, source); },
        onNoteOff: function (n, source) { o.onStop(n.id, source); }
      });
    }
  });
})(window.Logipop = window.Logipop || {});
