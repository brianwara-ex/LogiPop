/* PEMBACA FILE MIDI: membuka .mid dari komputer dan menjadikannya lagu latihan.
   File dibaca di browser saja, tidak dikirim ke mana pun.
   L.midi.buka(file)  -> Promise berisi lagu yang sudah terdaftar di L.songs
   L.midi.baca(bytes) -> { bpm, notes: [{ beat, dur, nada, saluran, trek }] } */
(function (L) {
  'use strict';
  var MAKS_BYTE = 2 * 1024 * 1024, MAKS_NADA = 160;
  var TANGGA = [0, 2, 4, 5, 7, 9, 11], ID = { 0: 'C4', 2: 'D4', 4: 'E4', 5: 'F4', 7: 'G4', 9: 'A4', 11: 'B4', 12: 'C5' };

  function baca(buf) {
    var d = new DataView(buf), p = 0;
    function teks(n) { var s = ''; for (var i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p + i)); p += n; return s; }
    function panjang() { var v = 0, b, i = 0; do { b = d.getUint8(p++); v = v * 128 + (b & 127); } while (b & 128 && ++i < 4); return v; }
    if (d.byteLength < 14 || teks(4) !== 'MThd') throw new Error('Ini bukan file MIDI.');
    var kepala = d.getUint32(p); p += 4;
    var trek = d.getUint16(p + 2), bagi = d.getUint16(p + 4); p += kepala;
    if (bagi & 0x8000) throw new Error('Jenis MIDI ini belum didukung.');
    var notes = [], bpm = 0;
    for (var t = 0; t < trek && p + 8 <= d.byteLength; t++) {
      var tanda = teks(4), besar = d.getUint32(p); p += 4;
      var akhir = Math.min(p + besar, d.byteLength);
      if (tanda !== 'MTrk') { p = akhir; continue; }
      var tik = 0, status = 0, buka = {};
      while (p < akhir) {
        tik += panjang();
        var b = d.getUint8(p);
        if (b & 0x80) { p++; if (b < 0xf0) status = b; } else b = status;
        if (b === 0xff) { var jenis = d.getUint8(p++), n = panjang(); if (jenis === 0x51 && n === 3 && !bpm) bpm = 60000000 / ((d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2)); p += n; }
        else if (b === 0xf0 || b === 0xf7) { var s = panjang(); p += s; }
        else {
          var perintah = b & 0xf0, sal = b & 15, a1 = d.getUint8(p++), a2 = perintah === 0xc0 || perintah === 0xd0 ? 0 : d.getUint8(p++), k = sal * 128 + a1;
          if (perintah === 0x90 && a2) { if (!buka[k]) buka[k] = { beat: tik / bagi, nada: a1, saluran: sal, trek: t }; }
          else if ((perintah === 0x80 || perintah === 0x90) && buka[k]) { var x = buka[k]; delete buka[k]; x.dur = tik / bagi - x.beat; if (x.dur > 0) notes.push(x); }
        }
      }
      p = akhir;
    }
    return { bpm: Math.round(bpm) || 100, notes: notes };
  }

  // Pilih trek yang paling mirip melodi: nadanya cukup banyak, tinggi, dan jarang bertumpuk
  function melodi(notes) {
    var grup = {};
    notes.forEach(function (n) { if (n.saluran !== 9) (grup[n.trek + ':' + n.saluran] = grup[n.trek + ':' + n.saluran] || []).push(n); });
    var calon = Object.keys(grup).map(function (k) {
      var g = grup[k].sort(function (a, b) { return a.beat - b.beat || b.nada - a.nada; });
      var satu = g.filter(function (n, i) { return !i || n.beat - g[i - 1].beat > 0.06; });
      var tinggi = satu.reduce(function (s, n) { return s + n.nada; }, 0) / satu.length;
      return { satu: satu, nilai: Math.min(satu.length, 60) + tinggi * 1.2 + satu.length / g.length * 40 };
    }).filter(function (c) { return c.satu.length >= 4; }).sort(function (a, b) { return b.nilai - a.nilai; });
    return calon.length ? calon[0].satu : [];
  }

  // Geser ke C mayor lalu lipat ke satu oktaf Do sampai Do
  function sederhanakan(satu) {
    var terbaik = 0, cocok = -1;
    for (var g = 0; g < 12; g++) { var c = satu.filter(function (n) { return TANGGA.indexOf((n.nada + g) % 12) !== -1; }).length + ((satu[satu.length - 1].nada + g) % 12 === 0 ? satu.length * 0.15 : 0); if (c > cocok) { cocok = c; terbaik = g; } }
    var urut = satu.map(function (n) { return n.nada + terbaik; }).sort(function (a, b) { return a - b; }), dasar = Math.floor(urut[Math.floor(urut.length / 2)] / 12) * 12;
    var mulai = Math.floor(satu[0].beat), out = [];
    satu.slice(0, MAKS_NADA).forEach(function (n) {
      var x = n.nada + terbaik - dasar;
      while (x > 12) x -= 12; while (x < 0) x += 12;
      if (!(x in ID)) x -= 1;
      var beat = Math.round((n.beat - mulai) * 4) / 4, lalu = out[out.length - 1];
      if (lalu && beat - lalu.beat < 0.25) return;
      if (lalu) lalu.dur = Math.min(lalu.dur, beat - lalu.beat);
      out.push({ id: ID[x], beat: beat, dur: Math.max(0.25, Math.min(4, Math.round(n.dur * 4) / 4)) });
    });
    return out;
  }

  L.midi = {
    baca: baca,
    keLagu: function (buf, judul) {
      var m = baca(buf), notes = melodi(m.notes);
      if (notes.length < 4) throw new Error('Melodi tidak ditemukan di file ini.');
      var nama = String(judul || 'Lagu MIDI').replace(/\.midi?$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 28) || 'Lagu MIDI';
      return L.songs.dariMelodi({ id: 'midi-' + Date.now(), title: nama, level: 'Dari file MIDI', gambar: 'midi', bpm: Math.max(50, Math.min(140, m.bpm)), notes: sederhanakan(notes) });
    },
    buka: function (file) {
      if (file.size > MAKS_BYTE) return Promise.reject(new Error('File terlalu besar. Pilih yang di bawah 2 MB.'));
      return file.arrayBuffer().then(function (b) {
        var s;
        try { s = L.midi.keLagu(b, file.name); } catch (e) { throw e instanceof RangeError ? new Error('File MIDI ini rusak.') : e; }
        L.songs.register(s);
        return s;
      });
    }
  };
})(window.Logipop = window.Logipop || {});
