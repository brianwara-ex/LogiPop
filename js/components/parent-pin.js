/* PIN orang tua (4 angka) di localStorage. Hanya pengaman dari anak, BUKAN keamanan sungguhan.
   L.parentPin.require(fn) : jalankan fn setelah PIN benar (membuat PIN dulu jika belum ada).
   L.parentPin.change()    : buat atau ganti PIN. */
(function (L) {
  'use strict';
  var KEY = 'logipop.parent-pin.v1';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  // check(isi) mengembalikan pesan kesalahan, atau '' jika diterima
  function ask(title, check, onOk, onForgot) {
    var d = L.bukaDialog('<form novalidate><h2></h2>' +
      '<div class="isian"><input class="pf-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Isian orang tua"></div>' +
      '<p class="pf-error" role="alert"></p>' +
      (onForgot ? '<button type="button" class="btn btn--ghost btn--sm" data-forgot>Lupa PIN?</button>' : '') +
      '<div class="pf-actions"><button type="button" class="btn btn--ghost btn--sm" data-cancel>Batal</button>' +
      '<button type="submit" class="btn btn--primary btn--sm">Lanjut</button></div></form>');
    if (!d) return;
    var box = d.box, close = d.tutup, input = box.querySelector('input');
    box.querySelector('h2').textContent = title;
    if (onForgot) box.querySelector('[data-forgot]').addEventListener('click', function () { close(); onForgot(); });
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!box.isConnected) return;
      var error = check(input.value);
      if (error) { box.querySelector('.pf-error').textContent = error; input.value = ''; input.focus(); return; }
      var value = input.value;
      close(); onOk(value);
    });
    input.focus();
  }

  function create(done) {
    ask('Orang tua: buat PIN 4 angka', function (v) { return /^\d{4}$/.test(v) ? '' : 'PIN harus 4 angka.'; }, function (first) {
      ask('Ulangi PIN', function (v) { return v === first ? '' : 'PIN tidak sama.'; }, function () {
        try { localStorage.setItem(KEY, first); } catch (e) { L.toast.show('PIN gagal disimpan.'); return; }
        L.toast.show('PIN orang tua tersimpan.');
        if (done) done();
      });
    });
  }

  // Lupa PIN: soal perkalian yang hanya bisa dijawab orang dewasa
  function forgot(done) {
    var a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 8);
    ask('Orang tua: berapa ' + a + ' × ' + b + '?', function (v) { return Number(v) === a * b ? '' : 'Jawaban belum benar.'; },
      function () { create(done); });
  }

  function verify(done) {
    ask('Masukkan PIN orang tua', function (v) { return v === read() ? '' : 'PIN salah.'; },
      function () { done(); }, function () { forgot(done); });
  }

  L.parentPin = {
    require: function (fn) { if (read()) verify(fn); else create(fn); },
    change: function () { if (read()) verify(function () { create(); }); else create(); }
  };
})(window.Logipop = window.Logipop || {});
