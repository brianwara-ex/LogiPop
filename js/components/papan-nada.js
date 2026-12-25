/* Papan delapan nada untuk xilofon, angklung, suling, ukulele, dan kalimba (sentuh banyak jari, tetikus, keyboard).
   L.papanNada(host, NADA, { jenis, nama, isi(n, i) }, { onPlay, onStop }) -> { setActive, setTarget, destroy }
   Bentuk tiap alat ada di css/instruments/papan.css (.papan--angklung, dst.). */
(function (L) {
  'use strict';
  L.papanNada = function (host, NADA, alat, o) {
    host.innerHTML = '<div class="papan papan--' + alat.jenis + '" role="group" aria-label="' + alat.nama + '">' + NADA.map(function (n, i) {
      return '<button type="button" class="nada" data-note="' + n.id + '" style="--c:' + n.color + ';--i:' + i + '" aria-label="' + n.label + (i === 7 ? ' tinggi' : '') + '">' +
        '<span class="nada__bentuk" aria-hidden="true">' + (alat.isi ? alat.isi(n, i) : '') + '</span><span class="nada__nama">' + n.label + '</span><kbd>' + L.keyName(n) + '</kbd></button>';
    }).join('') + '</div>';
    var papan = host.firstChild, aktif = new Map(), ditekan = new Set();
    function el(id) { return papan.querySelector('[data-note="' + id + '"]'); }
    function on(id, src) {
      if (!id || aktif.has(src)) return;
      aktif.set(src, id);
      var b = el(id); if (b) { b.classList.remove('is-active'); void b.offsetWidth; b.classList.add('is-active'); }
      o.onPlay(id, src);
    }
    function off(src) {
      var id = aktif.get(src); if (!id) return;
      aktif.delete(src);
      if (Array.from(aktif.values()).indexOf(id) === -1) { var b = el(id); if (b) b.classList.remove('is-active'); }   // mungkin masih ditahan jari lain
      o.onStop(id, src);
    }
    function turun(e) { var b = e.target.closest('[data-note]'); if (!b) return; e.preventDefault(); if (b.releasePointerCapture) { try { b.releasePointerCapture(e.pointerId); } catch (x) { /* tidak ditangkap */ } } on(b.dataset.note, 'p' + e.pointerId); }
    function geser(e) {                               // menggeser jari = membunyikan nada berikutnya
      var src = 'p' + e.pointerId; if (!aktif.has(src)) return;
      var t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('[data-note]');
      if (!b || !papan.contains(b) || b.dataset.note === aktif.get(src)) return;
      off(src); on(b.dataset.note, src);
    }
    function naik(e) { off('p' + e.pointerId); }
    function kd(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var k = e.key.toLowerCase(), n = NADA.find(function (x) { return x.key === k; });
      if (!n || ditekan.has(k)) return;
      if (k === ' ') e.preventDefault();
      ditekan.add(k); on(n.id, 'k' + k);
    }
    function ku(e) { var k = e.key.toLowerCase(); ditekan.delete(k); off('k' + k); }
    function klik(e) { if (e.detail) return; var b = e.target.closest('[data-note]'); if (!b) return; on(b.dataset.note, 'enter'); setTimeout(function () { off('enter'); }, 260); }   // Enter
    function lepas() { ditekan.clear(); Array.from(aktif.keys()).forEach(off); }   // pindah tab: keyup tidak pernah datang
    var W = [['pointerup', naik], ['pointercancel', naik], ['pointermove', geser], ['keydown', kd], ['keyup', ku], ['blur', lepas]];
    papan.addEventListener('pointerdown', turun); papan.addEventListener('click', klik);
    papan.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    W.forEach(function (w) { window.addEventListener(w[0], w[1]); });
    return {
      setActive: function (id, nyala) { var b = el(id); if (b) b.classList.toggle('is-active', nyala); },
      setTarget: function (id) { papan.querySelectorAll('[data-note]').forEach(function (b) { b.classList.toggle('is-target', b.dataset.note === id); }); },
      destroy: function () { W.forEach(function (w) { window.removeEventListener(w[0], w[1]); }); host.innerHTML = ''; }
    };
  };
})(window.Logipop = window.Logipop || {});
