/* SATU daftar lagu untuk semua alat musik.
   Tiap lagu punya data per chart (lihat `chart` pada alat musik): { bpm, notes, backing? }.
     notes   : L.songs.parse("ID:DURASI ... R:1") atau L.songs.pattern(...). ID harus sama dengan lanes alatnya.
     backing : pengiring opsional { file (MP3), offset (detik), beats, melody }.
   Melodi piano Pelangi-Pelangi masih versi awal dari ingatan: cocokkan dengan not aslinya. */
(function (L) {
  'use strict';

  var DRUM = { K: 'bass', S: 'snare', H: 'hihat', '1': 'tom1', '2': 'tom2', F: 'floor', C: 'crash' };
  var C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392, A = 440;
  var list = [];

  L.songs = {
    all: function () { return list.slice(); },
    get: function (id) { return list.find(function (s) { return s.id === id; }); },
    register: function (def) { list.push(def); },
    // Pola berulang: satu huruf per ketukan ('-' = istirahat), 4 ketukan pertama sebagai intro.
    pattern: function (pattern, beats, map) {
      var out = [];
      for (var i = 4; i < beats; i++) {
        var id = map[pattern[i % pattern.length]];
        if (id) out.push({ id: id, beat: i, dur: 1 });
      }
      return out;
    },

    parse: function (text) {
      var beat = 0, out = [];
      text.trim().split(/\s+/).forEach(function (tok) {
        var parts = tok.split(':');
        var dur = parseFloat(parts[1] || '1');
        if (parts[0] !== 'R') out.push({ id: parts[0], beat: beat, dur: dur });
        beat += dur;
      });
      return out;
    }
  };

  L.songs.register({
    id: 'pelangi', title: 'Pelangi-Pelangi', emoji: '🌈', theme: 'sky', level: 'Mudah',
    piano: {
      bpm: 90,
      notes: L.songs.parse(
          'E4:1 G4:1 G4:1 G4:1 A4:1 A4:1 G4:2 ' +
          'E4:1 G4:1 G4:1 G4:1 A4:1 A4:1 G4:2 ' +
          'G4:1 A4:1 B4:1 C5:1 B4:1 A4:1 G4:2 ' +
          'E4:1 G4:1 A4:1 A4:1 G4:1 E4:1 D4:2 ' +
          'E4:1 G4:1 G4:1 G4:1 A4:1 G4:1 E4:1 C4:2'
        )
    },
    drum: {
      bpm: 100,
      notes: L.songs.pattern('K-S-K-S-KHSHK1SC', 64, DRUM),
      backing: { file: 'assets/songs/pelangi.mp3', offset: 0, beats: 64 }
    }
  });

  L.songs.register({
    id: 'bintang', title: 'Bintang Kecil', emoji: '⭐', theme: 'sun', level: 'Sedang',
    drum: {
      bpm: 96,
      notes: L.songs.pattern('KHSHKHSHK12FKSC-', 64, DRUM),
      backing: { file: 'assets/songs/bintang-kecil.mp3', offset: 0, beats: 64 }
    }
  });

  L.songs.register({ id: 'kakatua', title: 'Burung Kakatua', emoji: '🦜', theme: 'mint' });
  L.songs.register({ id: 'balonku', title: 'Balonku Ada Lima', emoji: '🎈', theme: 'peach' });

  L.songs.register({
    id: 'twinkle', title: 'Twinkle Twinkle', emoji: '✨', theme: 'sky', level: 'Mudah',
    drum: {
      bpm: 92,
      notes: L.songs.pattern('K-S-K-S-KHSHK-C-', 48, DRUM),
      backing: { beats: 48, melody: [C,C,G,G,A,A,G,0,F,F,E,E,D,D,C,0,G,G,F,F,E,E,D,0,G,G,F,F,E,E,D,0,C,C,G,G,A,A,G,0,F,F,E,E,D,D,C,0] }
    }
  });
})(window.Logipop = window.Logipop || {});
