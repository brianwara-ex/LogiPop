/* LAGU TAMBAHAN. Pasang SETELAH js/data/songs.js (file ini tidak mengubah songs.js).
   Isinya:
     1. Chart piano untuk lagu yang sudah ada tetapi baru punya chart drum (Bintang Kecil, Twinkle Twinkle).
     2. Lagu baru: Mary Had a Little Lamb dan Ode to Joy (piano + drum).
   Aturan aman: chart yang SUDAH ada tidak ditimpa, dan lagu dengan id yang sama tidak didaftarkan ulang,
   jadi data buatan sendiri di songs.js selalu menang.

   Format nada (L.songs.parse): "ID:DURASI" dalam ketuk, R = jeda. Contoh: "E4:1 G4:2 R:1 C5:1.5"
   ID piano: C4 D4 E4 F4 G4 A4 B4 C5  (do = C: 1=C4 2=D4 3=E4 4=F4 5=G4 6=A4 7=B4 1'=C5)
   Melodi di sini adalah lagu tradisional / domain publik, hanya nada tanpa lirik. */
(function (L) {
  'use strict';

  var HZ = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25 };
  var DRUM = { K: 'bass', S: 'snare', H: 'hihat', '1': 'tom1', '2': 'tom2', F: 'floor', C: 'crash' };

  function totalBeats(notes) { var n = notes[notes.length - 1]; return Math.ceil(n.beat + n.dur); }

  // Melodi pengiring per ketukan (dibunyikan sebagai "tik" bernada saat main drum)
  function melodyOf(notes, beats) {
    var out = [];
    for (var i = 0; i < beats; i++) {
      var n = notes.find(function (x) { return x.beat <= i && i < x.beat + x.dur; });
      out.push(n ? (HZ[n.id] || 0) : 0);
    }
    return out;
  }

  // Chart drum otomatis: pola ketukan berulang + melodi lagu sebagai pengiring
  function drumFrom(notes, bpm, pattern) {
    var beats = totalBeats(notes);
    return { bpm: bpm, notes: L.songs.pattern(pattern, beats, DRUM), backing: { beats: beats, melody: melodyOf(notes, beats) } };
  }

  function addChart(songId, chart, data) { var s = L.songs.get(songId); if (s && !s[chart]) s[chart] = data; }
  function addSong(def) { if (!L.songs.get(def.id)) L.songs.register(def); }

  /* ---------- Melodi ---------- */
  var TWINKLE = L.songs.parse(
    'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2  F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 ' +
    'G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2  G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 ' +
    'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2  F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2');

  var MARY = L.songs.parse(
    'E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2  D4:1 D4:1 D4:2  E4:1 G4:1 G4:2 ' +
    'E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1  D4:1 D4:1 E4:1 D4:1 C4:4');

  // Versi pendek (tanpa bagian tengah): frasa 1 + frasa 2, diulang
  var ODE_1 = 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:0.5 D4:2 ';
  var ODE_2 = 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:0.5 C4:2 ';
  var ODE = L.songs.parse(ODE_1 + ODE_2 + ODE_1 + ODE_2);

  /* ---------- 1. Lengkapi lagu yang sudah ada ---------- */
  addChart('bintang', 'piano', { bpm: 96, notes: TWINKLE });   // Bintang Kecil: nada yang sama dengan Twinkle Twinkle
  addChart('twinkle', 'piano', { bpm: 92, notes: TWINKLE });

  /* ---------- 2. Lagu baru ---------- */
  addSong({
    id: 'mary', title: 'Mary Had a Little Lamb', emoji: '🐑', theme: 'mint', level: 'Mudah',
    piano: { bpm: 100, notes: MARY },
    drum: drumFrom(MARY, 100, 'K-S-K-S-KHSHK-C-')
  });

  addSong({
    id: 'ode', title: 'Ode to Joy', emoji: '🎻', theme: 'sun', level: 'Sedang',
    piano: { bpm: 100, notes: ODE },
    drum: drumFrom(ODE, 100, 'KHSHKHSHK12FKSC-')
  });

  /* ---------- 3. Belum diisi (kartunya tetap "Segera hadir") ----------
     Kakatua & Balonku sudah ada kartunya di songs.js tetapi belum punya nada. Isi dengan not angka lagunya:
       addChart('kakatua', 'piano', { bpm: 100, notes: L.songs.parse('E4:1 G4:1 ...') });
       addChart('balonku', 'piano', { bpm: 100, notes: L.songs.parse('...') });
     Chart drum otomatis dari melodi:  addChart('balonku', 'drum', drumFrom(notes, 100, 'K-S-K-S-KHSHK-C-')); */

  /* Burung Kakatua (lagu daerah Maluku): versi sederhana untuk latihan, belum dicocokkan dengan partitur resmi. */
  var KAKATUA = L.songs.parse('G4:1 E4:2 G4:1 C5:2 B4:1 A4:1 G4:2 F4:1 D4:2 F4:1 B4:2 A4:1 G4:3 G4:1 E4:2 G4:1 C5:2 B4:1 A4:3 A4:1 G4:2 F4:1 E4:2 D4:1 C4:3');
  addChart('kakatua', 'piano', { bpm: 100, notes: KAKATUA });
  addChart('kakatua', 'drum', drumFrom(KAKATUA, 100, 'K-SK-S'));
  L.songs.get('kakatua').level = 'Sedang';

  /* Pesta Balon: melodi asli buatan untuk LogiPop. */
  var BALON = L.songs.parse('C4:1 E4:1 G4:2 A4:1 G4:1 E4:2 F4:1 A4:1 C5:2 B4:1 A4:1 G4:2 E4:1 G4:1 A4:1 F4:1 D4:2 E4:2 D4:1 F4:1 E4:1 D4:1 C4:4');
  L.songs.register({ id: 'pesta-balon', title: 'Pesta Balon', gambar: 'balonku', emoji: '🎈', theme: 'peach', level: 'Mudah',
    piano: { bpm: 96, notes: BALON }, drum: drumFrom(BALON, 96, 'K-S-K-S-KHSHK-C-') });
})(window.Logipop = window.Logipop || {});
