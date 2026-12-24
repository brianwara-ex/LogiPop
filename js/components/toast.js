/* Pesan singkat di bawah layar. Pakai: L.toast.show('Teks') */
(function (L) {
  'use strict';
  var timer = null;

  L.toast = {
    show: function (message) {
      var root = document.getElementById('toast-root');
      root.innerHTML = '';
      var el = document.createElement('div');
      el.className = 'toast';
      el.textContent = message;
      root.appendChild(el);
      clearTimeout(timer);
      timer = setTimeout(function () { el.classList.add('toast--out'); setTimeout(function () { el.remove(); }, 250); }, 2400);
    }
  };
})(window.Logipop = window.Logipop || {});
