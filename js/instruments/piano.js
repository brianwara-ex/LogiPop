/* PIANO: delapan tuts putih dan lima tuts hitam. */
(function (L) {
  'use strict';
  var WHITE = L.nadaDasar();
  // `after` = index tuts putih yang berada tepat di kiri tuts hitam ini.
  var BLACK = [
    { id: 'C#4', label: 'Do#',  freq: 277.18, key: 'w', after: 0 },
    { id: 'D#4', label: 'Re#',  freq: 311.13, key: 'e', after: 1 },
    { id: 'F#4', label: 'Fa#',  freq: 369.99, key: 't', after: 3 },
    { id: 'G#4', label: 'Sol#', freq: 415.30, key: 'y', after: 4 },
    { id: 'A#4', label: 'La#',  freq: 466.16, key: 'u', after: 5 }
  ];
  var SEMUA = WHITE.concat(BLACK);
  var SUARA = { 'Piano': L.bunyi.alat('piano', SEMUA), 'Kotak musik': L.bunyi.alat('kalimba', SEMUA), 'Suling': L.bunyi.alat('suling', SEMUA) };

  L.instruments.register({
    id: 'piano', name: 'Piano', image: 'assets/gambar/piano.svg', tahan: true,
    lanes: WHITE, blackLanes: BLACK, keyHelp: 'A sampai K, dan W E T Y U',
    variants: Object.keys(SUARA).map(function (n) { return { label: n }; }),
    sound: function (ctx, dest, noteId, variant) { return (SUARA[variant] || SUARA.Piano)(ctx, dest, noteId); },
    createController: function (host, o) {
      SUARA.Piano.siapkan();
      return L.PianoKeyboard.create(host, {
        whiteKeys: WHITE, blackKeys: BLACK,
        onNoteOn: function (n, source) { o.onPlay(n.id, source); },
        onNoteOff: function (n, source) { o.onStop(n.id, source); }
      });
    }
  });
})(window.Logipop = window.Logipop || {});
