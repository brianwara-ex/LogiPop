/* LAGU LATIHAN: lagu rakyat domain publik, disederhanakan ke satu oktaf (Do sampai Do) agar muat di semua alat musik.
   Versi .mid-nya ada di assets/midi/. Pasang SETELAH songs-extra.js.
   Format nada (L.songs.parse): "ID:DURASI" dalam ketuk, R = jeda. */
(function (L) {
  'use strict';
  var HZ = {}; L.nadaDasar().forEach(function (n) { HZ[n.id] = n.freq; });
  var DRUM = { K: 'bass', S: 'snare', H: 'hihat', '1': 'tom1', '2': 'tom2', F: 'floor', C: 'crash' };
  var POLA = ['K-S-K-S-KHSHK-C-', 'KHSHKHSHK12FKSC-', 'K-SHK-SHK1S2K-C-'];

  function pengiring(notes) {
    var akhir = notes[notes.length - 1], n = Math.ceil(akhir.beat + akhir.dur), out = [];
    for (var i = 0; i < n; i++) { var x = notes.find(function (t) { return t.beat <= i && i < t.beat + t.dur; }); out.push(x ? HZ[x.id] || 0 : 0); }
    return { beats: n, melody: out };
  }
  // Bagian drum dibuat otomatis dari panjang melodinya
  L.songs.dariMelodi = function (def) {
    var b = pengiring(def.notes);
    return { id: def.id, title: def.title, level: def.level, gambar: def.gambar, favorit: def.favorit,
      piano: { bpm: def.bpm, notes: def.notes },
      drum: { bpm: def.bpm, notes: L.songs.pattern(POLA[(def.pola || 0) % 3], b.beats, DRUM), backing: b } };
  };
  L.songs.gambar = function (s) { return 'assets/gambar/' + (s.gambar || s.id) + '.svg'; };

  [
    { id: 'buns', title: 'Hot Cross Buns', level: 'Mudah', bpm: 88, not: 'E4:1 D4:1 C4:2 E4:1 D4:1 C4:2 C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4:1 D4:1 C4:2' },
    { id: 'london', title: 'London Bridge', level: 'Mudah', bpm: 96, favorit: true, pola: 1, not: 'G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:1 E4:1 F4:2 E4:1 F4:1 G4:2 G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:2 G4:2 E4:1 C4:3' },
    { id: 'lightly', title: 'Lightly Row', level: 'Mudah', bpm: 96, not: 'G4:1 E4:1 E4:2 F4:1 D4:1 D4:2 C4:1 D4:1 E4:1 F4:1 G4:1 G4:1 G4:2 G4:1 E4:1 E4:2 F4:1 D4:1 D4:2 C4:1 E4:1 G4:1 G4:1 C4:4' },
    { id: 'frere', title: 'Are You Sleeping', level: 'Sedang', bpm: 92, pola: 2, not: 'C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 C4:1 G4:1 C4:2 C4:1 G4:1 C4:2' },
    { id: 'baa', title: 'Baa Baa Black Sheep', level: 'Sedang', bpm: 96, gambar: 'mary', not: 'C4:1 C4:1 G4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2' },
    { id: 'macdonald', title: 'Old MacDonald', level: 'Sedang', bpm: 104, pola: 1, not: 'F4:1 F4:1 F4:1 C4:1 D4:1 D4:1 C4:2 A4:1 A4:1 G4:1 G4:1 F4:3 C4:1 F4:1 F4:1 F4:1 C4:1 D4:1 D4:1 C4:2 A4:1 A4:1 G4:1 G4:1 F4:4' },
    { id: 'jingle', title: 'Jingle Bells', level: 'Sedang', bpm: 112, favorit: true, pola: 1, not: 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4' },
    { id: 'row', title: 'Row Your Boat', level: 'Sulit', bpm: 84, pola: 2, not: 'C4:1.5 C4:1.5 C4:1 D4:.5 E4:1.5 E4:1 D4:.5 E4:1 F4:.5 G4:3 C5:.5 C5:.5 C5:.5 G4:.5 G4:.5 G4:.5 E4:.5 E4:.5 E4:.5 C4:.5 C4:.5 C4:.5 G4:1 F4:.5 E4:1 D4:.5 C4:3' }
  ].forEach(function (d) { d.notes = L.songs.parse(d.not); L.songs.register(L.songs.dariMelodi(d)); });

  ['twinkle', 'mary', 'ode'].forEach(function (id) { var s = L.songs.get(id); if (s && id !== 'ode') s.favorit = true; });
  // Lagu yang pengiring MP3-nya belum ada: pakai melodinya sendiri sebagai pengiring drum
  L.songs.all().forEach(function (s) {
    var b = s.drum && s.drum.backing;
    if (b && b.file && !b.melody && s.piano) b.melody = pengiring(s.piano.notes).melody.concat(new Array(b.beats).fill(0)).slice(0, b.beats);
  });
})(window.Logipop = window.Logipop || {});
