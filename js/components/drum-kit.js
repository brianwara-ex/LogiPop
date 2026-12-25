/* Komponen drum kit (klik, sentuh, keyboard komputer). */
(function (L) {
  'use strict';

  // Panggil onHit(idPad) saat tombol drum ditekan. Mengembalikan fungsi untuk berhenti mendengarkan.
  L.keyName = function (p) { return p.key === ' ' ? 'Spasi' : p.key.toUpperCase(); };

  L.listenPadKeys = function (pads, onHit) {
    function key(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      var p = pads.find(function (x) { return x.key === e.key.toLowerCase(); });
      if (p) { e.preventDefault(); onHit(p.id); }
    }
    window.addEventListener('keydown', key);
    return function () { window.removeEventListener('keydown', key); };
  };

  L.DrumKit = function (host, pads, onHit) {
    host.innerHTML = '<div class="kit">' + pads.map(function (p) {
      var x = p.pos;
      return '<button type="button" class="pad" data-pad="' + p.id + '" aria-label="' + p.name +
        '" style="left:' + x[0] + '%;top:' + x[1] + '%;height:' + x[2] + '%;--c:' + p.color + '">' +
        '<img src="' + p.image + '" alt="" draggable="false">' +
        '<span>' + p.name + ' <kbd>' + L.keyName(p) + '</kbd></span></button>';
    }).join('') + '</div>';
    var kit = host.firstChild;
    function animate(id) {
      var el = kit.querySelector('[data-pad="' + id + '"]');
      el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit');
    }
    function hit(id) { animate(id); onHit(id); }
    kit.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('[data-pad]');
      if (el) { e.preventDefault(); hit(el.dataset.pad); }
    });
    kit.addEventListener('click', function (e) { // aktivasi lewat tombol Enter
      var el = e.target.closest('[data-pad]');
      if (el && e.detail === 0) hit(el.dataset.pad);
    });
    var stopKeys = L.listenPadKeys(pads, hit);
    return { el: kit, hit: hit, destroy: stopKeys,
      setActive: function (id, on) { if (on) animate(id); },
      setTarget: function (id) {
        kit.querySelectorAll('[data-pad]').forEach(function (b) { b.classList.toggle('is-next', b.dataset.pad === id); });
      } };
  };
})(window.Logipop = window.Logipop || {});
