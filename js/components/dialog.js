/* Kotak dialog dengan isian kata sandi atau konfirmasi.
   L.dialog({ judul, teks, isian: [[nama, label]], tombol, kirim(nilai) -> Promise }) */
(function (L) {
  'use strict';
  // Dasar semua dialog: menutup saat pindah halaman, dan ketikan tidak ikut membunyikan alat musik
  L.bukaDialog = function (html) {
    if (document.querySelector('.pf')) return null;     // cegah dialog ganda
    var box = document.createElement('dialog');
    box.className = 'pf'; box.innerHTML = html; document.body.appendChild(box);
    function tutup() { window.removeEventListener('hashchange', tutup); if (box.open) box.close(); box.remove(); }
    window.addEventListener('hashchange', tutup); box.addEventListener('close', tutup);
    ['keydown', 'keyup'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });
    var b = box.querySelector('[data-cancel]'); if (b) b.addEventListener('click', tutup);
    box.showModal();
    return { box: box, tutup: tutup };
  };
  L.dialog = function (o) {
    var esc = L.helpers.esc;
    var d = L.bukaDialog('<form novalidate aria-label="' + esc(o.judul) + '"><h2>' + esc(o.judul) + '</h2>' + (o.teks ? '<p>' + esc(o.teks) + '</p>' : '') +
      o.isian.map(function (i) { return '<div class="isian"><label for="d-' + i[0] + '">' + i[1] + '</label><input id="d-' + i[0] + '" name="' + i[0] + '" type="password" maxlength="64" autocomplete="off"></div>'; }).join('') +
      '<p class="pf-error" role="alert"></p><div class="pf-actions"><button type="button" class="btn btn--ghost btn--sm" data-cancel>Batal</button><button type="submit" class="btn btn--primary btn--sm">' + esc(o.tombol) + '</button></div></form>');
    if (!d) return;
    var form = d.box.querySelector('form'), kirim = form.querySelector('[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (kirim.disabled) return;
      var v = {}; o.isian.forEach(function (i) { v[i[0]] = form.elements[i[0]].value; });
      kirim.disabled = true;
      o.kirim(v).then(d.tutup, function (err) { kirim.disabled = false; form.querySelector('.pf-error').textContent = err.message; });
    });
  };
})(window.Logipop = window.Logipop || {});
