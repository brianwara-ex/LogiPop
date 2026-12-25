/* Perayaan: tiap 5 nada benar beruntun, dan saat lagu selesai */
(function (L) {
  'use strict';
  var WARNA = ['#ffd166', '#54a0ff', '#5fcb7e', '#ff6b6b', '#a78bfa'];
  var PUJIAN = ['Hebat!', 'Keren!', 'Luar biasa!', 'Juara!'];
  var MASKOT = ['singa', 'kelinci', 'beruang'];
  function rayakan(teks, ke) {
    document.querySelectorAll('.fx').forEach(function (n) { n.remove(); });
    var box = document.createElement('div');
    box.className = 'fx';
    box.setAttribute('role', 'status');
    var keping = '';
    for (var i = 0; i < 16; i++) {
      var sudut = i / 16 * Math.PI * 2, r = 130 + (i % 3) * 50;
      keping += '<i style="background:' + WARNA[i % 5] + ';--dx:' + Math.round(Math.cos(sudut) * r) + 'px;--dy:' + Math.round(Math.sin(sudut) * r) + 'px"></i>';
    }
    box.innerHTML = keping + '<div class="fx__kartu">' + L.hewan.muka(MASKOT[ke % 3]) + teks + '</div>';
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 1500);
  }
  var createGame = L.createGame;
  L.createGame = function (opts) {
    var beruntun = 0, own = opts.onEvent;
    return createGame(Object.assign({}, opts, { onEvent: function (type, d) {
      if (own) own(type, d);
      if (type === 'hit') { if (++beruntun % 5 === 0) rayakan('Kombo ' + beruntun + '! ' + PUJIAN[(beruntun / 5 - 1) % 4], beruntun / 5 - 1); }
      else if (type === 'wrong' || type === 'miss' || type === 'dropped') beruntun = 0;
      else if (type === 'finish') rayakan('Lagu selesai!', 0);
    } }));
  };
  window.addEventListener('hashchange', function () { document.querySelectorAll('.fx').forEach(function (n) { n.remove(); }); });
})(window.Logipop = window.Logipop || {});
