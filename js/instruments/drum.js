/* DRUM: data pad dan kontrol (drum kit). Suaranya dari js/audio/bunyi.js. */
(function (L) {
  'use strict';

  // pos = [left%, top%, tinggi%] sesuai posisi di Figma. Urutan array = urutan gambar (yang terakhir paling depan).
  var PADS = [
    { id:'hihat', name:'Hi-hat', color:'#ffd166', pos:[-10,-15,80], label:'Hi-hat', image:'assets/drum/hihat.png', hint:'Bunyi “cik” pendek' },
    { id:'tom1',  name:'Tom 1', color:'#2ec4b6', pos:[23,-18,40], label:'Tom 1', image:'assets/drum/tom1.png', hint:'Tom bernada tinggi' },
    { id:'tom2',  name:'Tom 2', color:'#a78bfa', pos:[55,-18,41], label:'Tom 2', image:'assets/drum/tom2.png', hint:'Tom bernada sedang' },
    { id:'bass',  name:'Bass', color:'#ff9f43', pos:[30,-4,72], label:'Bass', image:'assets/drum/bass.png', hint:'Dentum rendah' },
    { id:'snare', name:'Snare', color:'#54a0ff', pos:[10,10,64], label:'Snare', image:'assets/drum/snare.png', hint:'Bunyi “tak” yang tajam' },
    { id:'floor', name:'Floor Tom', color:'#ff7eb6', pos:[54,10,67], label:'Floor Tom', image:'assets/drum/floor.png', hint:'Tom bernada rendah' },
    { id:'crash', name:'Simbal', color:'#ff6b6b', pos:[70,-10,75], label:'Simbal', image:'assets/drum/crash.png', hint:'Bunyi “cesss” panjang' }
  ];

  // Lajur dari kiri ke kanan, sama dengan letak drum di layar. Tombolnya satu baris: A S D F tangan kiri, G H J tangan kanan.
  var LAJUR = ['hihat', 'snare', 'tom1', 'bass', 'tom2', 'floor', 'crash'].map(function (id, i) {
    var p = PADS.find(function (x) { return x.id === id; });
    p.key = 'asdfghj'[i];
    return p;
  });

  var LAJU = { 'Akustik': 1, 'Mainan': 1.7, 'Raksasa': 0.6 };   // kecepatan putar = tinggi rendah bunyi
  L.instruments.register({
    id: 'drum', name: 'Drum', image: 'assets/gambar/drum.svg',
    lanes: LAJUR,
    keyHelp: 'A sampai J',
    variants: Object.keys(LAJU).map(function (n) { return { label: n }; }),
    sound: function (ctx, dest, noteId, variant) { return L.bunyi.pukul(ctx, dest, noteId, LAJU[variant]); },
    createController: function (host, o) {
      return L.DrumKit(host, PADS, o.onPlay);
    }
  });
})(window.Logipop = window.Logipop || {});
