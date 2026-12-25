/* Beranda: sapaan bersama tiga hewan, lalu pilih mode dan lagu favorit. */
(function (L) {
  'use strict';
  function kartuMode(m) {
    return '<button type="button" class="kartu kartu--mode" data-mode="' + m.id + '"><img src="' + m.image + '" alt="" width="240" height="150">' +
      '<span class="kartu__isi"><span class="kartu__nama">' + m.title + '</span><span class="kartu__ket">' + m.subtitle + '</span><span class="kartu__ajak">' + L.ikon('main') + 'Main</span></span></button>';
  }
  L.kartuMode = kartuMode;
  L.pilihMode = function (id, go) { L.state.set({ mode: id, instrument: null, song: null }); go('/instrument'); };

  /* Judul Beranda: kata "musik" tersusun dari lima balok nada yang bisa dibunyikan (Do sampai Sol). */
  var HURUF = [['m', 'C4', '#ff6b6b'], ['u', 'D4', '#ff9f43'], ['s', 'E4', '#ffd166'], ['i', 'F4', '#5fcb7e'], ['k', 'G4', '#2ec4b6']];
  var LEBAR = [146, 124, 116, 92, 126];
  function kataMusik() {
    var x = 8;
    var isi = HURUF.map(function (h, i) {
      var w = LEBAR[i], kanan = i < 4 ? 'V52c0 5 3 7 7 5a13 13 0 1 1 0 24c-4-2-7 0-7 5' : '', kiri = i ? 'V86c0-5 3-7 7-5a13 13 0 1 0 0-24c-4 2-7 0-7-5' : '';
      var d = 'M26 0H' + (w - 26) + 'a26 26 0 0 1 26 26' + kanan + 'V112a26 26 0 0 1-26 26H26a26 26 0 0 1-26-26' + kiri + 'V26A26 26 0 0 1 26 0Z';
      var s = '<g transform="translate(' + x + ' 12)"><g class="balok" data-nada="' + h[1] + '" style="--i:' + i + '">' +
        '<path d="' + d + '" transform="translate(0 11)" fill="#2b2d42" stroke="#2b2d42" stroke-width="7"/><path d="' + d + '" fill="' + h[2] + '" stroke="#2b2d42" stroke-width="7"/>' +
        '<path d="M26 13H' + (w - 30) + '" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>' +
        '<text class="balok__huruf" x="' + (w / 2 + (i ? 4 : 0)) + '" y="106">' + h[0] + '</text></g></g>';
      x += w; return s;
    }).join('');
    return '<svg class="judul__musik" viewBox="0 0 ' + (x + 8) + ' 170">' + isi + '</svg>';
  }
  function bunyikan(g) {
    var id = g.dataset.nada, kunci = 'judul-' + id;
    g.classList.remove('is-bunyi'); void g.getBBox(); g.classList.add('is-bunyi');
    L.audio.unlock(); L.audio.noteOn('xylophone', id, kunci); setTimeout(function () { L.audio.noteOff(kunci); }, 300);
  }

  L.router.register('/', {
    title: 'Beranda', viewClass: 'view--home',
    render: function (root, ctx) {
      var lagu = L.songs.all().filter(function (s) { return s.piano && s.favorit; }).slice(0, 4);
      root.innerHTML = '<div class="home">' +
        '<section class="bagian sampul" data-bagian="pagi"><h1 class="sr-only">Ayo main musik bersama!</h1>' +
          '<div class="judul" aria-hidden="true"><span class="judul__baris judul__baris--awal">Ayo main</span>' + kataMusik() + '<span class="judul__baris judul__baris--akhir">bersama!</span></div>' +
          '<p class="sampul__kata">Belajar nada dan temukan pola bersama Poppy dan kawan-kawan.</p>' +
          '<div class="sampul__tombol"><button class="btn btn--primary" type="button" data-start>' + L.ikon('main') + 'Mulai bermain</button>' +
          '<button class="btn" type="button" data-tutorial>Tutorial</button></div></section>' +
        '<section class="bagian" data-bagian="siang" aria-labelledby="h-mode"><h2 class="title" id="h-mode">Mau main yang mana?</h2>' +
          '<div class="card-grid card-grid--3">' + L.config.modes.map(kartuMode).join('') + '</div></section>' +
        '<section class="bagian" data-bagian="malam" aria-labelledby="h-lagu"><h2 class="title" id="h-lagu">Lagu favorit</h2>' +
          '<div class="card-grid">' + lagu.map(function (s) {
            return '<button type="button" class="kartu" data-song="' + s.id + '"><img src="' + L.songs.gambar(s) + '" alt="" width="240" height="150"><span class="kartu__isi"><span class="kartu__nama">' + L.helpers.esc(s.title) + '</span></span></button>';
          }).join('') + '</div></section>' +
        '<nav class="waktu" aria-label="Bagian Beranda">' + [['pagi', 'Pagi'], ['siang', 'Siang'], ['malam', 'Malam']].map(function (w) { return '<button type="button" data-ke="' + w[0] + '" title="' + w[1] + '">' + L.ikon(w[0]) + w[1] + '</button>'; }).join('') + '</nav>' +
      '</div>';
      var bagian = Array.from(root.querySelectorAll('[data-bagian]')), pawang = document.getElementById('scene'), mengintip = false;
      function gulir() {
        var tinggi = window.innerHeight, kini = bagian.filter(function (b) { return b.getBoundingClientRect().top < tinggi * 0.5; }).pop() || bagian[0];
        root.querySelectorAll('[data-ke]').forEach(function (b) { if (b.dataset.ke === kini.dataset.bagian) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        var ngumpet = Math.min(1, window.scrollY / (tinggi * 0.45));
        pawang.style.setProperty('--sembunyi', ngumpet.toFixed(3));      // hewan turun ke balik semak
        if (ngumpet > 0.3 && !mengintip) pawang.querySelectorAll('.is-bicara').forEach(function (h) { h.classList.remove('is-bicara', 'is-sapa'); });
        mengintip = ngumpet > 0.3;
      }
      window.addEventListener('scroll', gulir, { passive: true }); gulir();
      root.addEventListener('click', klik); root.addEventListener('pointerdown', tekan);
      function tekan(e) { var b = e.target.closest('[data-nada]'); if (b) bunyikan(b); }
      function klik(e) {
        var m = e.target.closest('[data-mode]'), s = e.target.closest('[data-song]'), w = e.target.closest('[data-ke]');
        if (w) window.scrollTo(0, w.dataset.ke === 'pagi' ? 0 : root.querySelector('[data-bagian="' + w.dataset.ke + '"]').offsetTop);
        else if (m) L.pilihMode(m.dataset.mode, ctx.go);
        else if (s) { L.state.set({ mode: 'learning', instrument: 'piano', song: s.dataset.song }); ctx.go('/play'); }
        else if (e.target.closest('[data-start]')) ctx.go('/mode');
        else if (e.target.closest('[data-tutorial]')) ctx.go('/tutorial');
      }
      return function () { window.removeEventListener('scroll', gulir); root.removeEventListener('click', klik); root.removeEventListener('pointerdown', tekan); };
    }
  });
})(window.Logipop = window.Logipop || {});
