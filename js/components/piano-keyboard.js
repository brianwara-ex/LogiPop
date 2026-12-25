/* Komponen keyboard piano (mouse, sentuhan multi-jari, dan keyboard komputer).
   Pakai:
     var kb = L.PianoKeyboard.create(container, {
       whiteKeys, blackKeys,
       onNoteOn(note), onNoteOff(note)
     });
     kb.setActive('C4', true);   // untuk menyorot tuts (mis. saat putar ulang)
     kb.destroy();
*/
(function (L) {
  'use strict';

  function hint(n) { return n.key === ' ' ? 'Spasi' : n.key.toUpperCase(); }

  function create(container, opts) {
    var white = opts.whiteKeys, black = opts.blackKeys;
    var all = white.concat(black);
    var byId = {}, byKey = {};
    all.forEach(function (n) { byId[n.id] = n; byKey[n.key] = n; });

    var whiteW = 100 / white.length;      // lebar tuts putih (%)
    var blackW = whiteW * 0.6;            // lebar tuts hitam (%)

    var html = '<div class="piano" role="group" aria-label="Keyboard piano">';
    white.forEach(function (n) {
      html += '<button type="button" class="key key--white" data-note="' + n.id + '" ' +
              'style="--key-color:' + n.color + '" aria-label="' + n.label + '">' +
              '<span class="key__label">' + n.label + '</span><kbd>' + hint(n) + '</kbd></button>';
    });
    black.forEach(function (n) {
      var left = (n.after + 1) * whiteW - blackW / 2;
      html += '<button type="button" class="key key--black" data-note="' + n.id + '" ' +
              'style="left:' + left + '%;width:' + blackW + '%" aria-label="' + n.label + '">' +
              '<kbd>' + hint(n) + '</kbd></button>';
    });
    html += '</div>';
    container.innerHTML = html;

    var piano = container.firstChild;
    var pointers = new Map();     // pointerId -> noteId
    var keyboardDown = new Set(); // tombol keyboard komputer yang sedang ditekan

    function el(id) { return piano.querySelector('[data-note="' + id + '"]'); }
    function setActive(id, on) { var e = el(id); if (e) e.classList.toggle('is-active', on); }

    var targetId = null;
    function setTarget(id) {      // sorot tuts yang harus ditekan (mode Learning)
      if (id === targetId) return;
      var old = targetId && el(targetId); if (old) old.classList.remove('is-target');
      targetId = id;
      var cur = id && el(id); if (cur) cur.classList.add('is-target');
    }

    function noteOn(id, source) {
      setActive(id, true);
      opts.onNoteOn(byId[id], source);
    }
    function noteOff(id, source) {
      setActive(id, false);
      opts.onNoteOff(byId[id], source);
    }

    function noteAt(x, y) {
      var t = document.elementFromPoint(x, y);
      var k = t && t.closest && t.closest('[data-note]');
      return k && piano.contains(k) ? k.getAttribute('data-note') : null;
    }

    function onPointerDown(e) {
      var k = e.target.closest('[data-note]');
      if (!k || pointers.has(e.pointerId)) return;
      e.preventDefault();
      var id = k.getAttribute('data-note');
      pointers.set(e.pointerId, id);
      if (piano.setPointerCapture) { try { piano.setPointerCapture(e.pointerId); } catch (err) {} }
      noteOn(id, 'pointer:' + e.pointerId);
    }
    function onPointerMove(e) {
      if (!pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var next = noteAt(e.clientX, e.clientY);
      if (next === prev) return;
      if (!next) return;   // jari keluar dari keyboard: nada tetap ditahan sampai diangkat
      if (prev) noteOff(prev, 'pointer:' + e.pointerId);
      pointers.set(e.pointerId, next);
      if (next) noteOn(next, 'pointer:' + e.pointerId);
    }
    function onPointerUp(e) {
      if (!pointers.has(e.pointerId)) return;
      var id = pointers.get(e.pointerId);
      if (id) noteOff(id, 'pointer:' + e.pointerId);
      pointers.delete(e.pointerId);
    }

    function isTyping(e) {
      var t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    }
    function onKeyDown(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e)) return;
      var k = e.key.toLowerCase();
      if (!byKey[k]) return;
      if (k === ' ') e.preventDefault();   // spasi jangan menekan tombol lain / menggulir halaman
      if (keyboardDown.has(k)) return;
      keyboardDown.add(k);
      noteOn(byKey[k].id, 'key:' + k);
    }
    function onKeyUp(e) {
      var k = e.key.toLowerCase();
      if (!keyboardDown.has(k)) return;
      keyboardDown.delete(k);
      noteOff(byKey[k].id, 'key:' + k);
    }

    // Pindah tab / jendela: keyup tidak pernah datang, jadi lepaskan semua nada agar tidak macet
    function releaseAll() {
      keyboardDown.forEach(function (k) { noteOff(byKey[k].id, 'key:' + k); });
      keyboardDown.clear();
      pointers.forEach(function (id, p) { if (id) noteOff(id, 'pointer:' + p); });
      pointers.clear();
    }

    piano.style.touchAction = 'none';
    piano.addEventListener('pointerdown', onPointerDown);
    piano.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAll);
    piano.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    return {
      setActive: setActive,
      setTarget: setTarget,
      destroy: function () {
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', releaseAll);
        container.innerHTML = '';
      }
    };
  }

  L.PianoKeyboard = { create: create };
})(window.Logipop = window.Logipop || {});
