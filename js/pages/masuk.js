/* Halaman Masuk / Buat akun: username dan kata sandi saja, tanpa email. */
(function (L) {
  'use strict';
  var SIAPA = ['singa', 'kelinci', 'beruang', 'panda', 'pelangi', 'bintang', 'melodi', 'irama', 'awan', 'drum'];
  var SIFAT = ['ceria', 'riang', 'hebat', 'lincah', 'ramah', 'berani', 'cerdas', 'santai'];
  function pilih(a) { return a[Math.floor(Math.random() * a.length)]; }
  function namaSeru() { return pilih(SIAPA) + '_' + pilih(SIFAT) + '_' + (10 + Math.floor(Math.random() * 990)); }
  function isian(id, label, tipe, bantu, lengkap, tombol) {
    return '<div class="isian"><label for="m-' + id + '">' + label + '</label>' + (tombol ? '<span class="isian__baris">' : '') + '<input id="m-' + id + '" name="' + id + '" type="' + tipe + '" autocomplete="' + lengkap + '" autocapitalize="none" spellcheck="false" maxlength="' + (tipe === 'text' ? 20 : 64) + '" aria-describedby="k-' + id + '">' + (tombol ? tombol + '</span>' : '') + '<small id="k-' + id + '" data-ket="' + id + '">' + bantu + '</small></div>';
  }

  L.router.register('/masuk', {
    title: 'Masuk', viewClass: 'view--menu',
    render: function (root, ctx) {
      if (L.akun.aktif()) { setTimeout(function () { ctx.go('/profile'); }); return null; }
      var baru = true, avatar = 'kelinci', sibuk = false, hidup = true;
      root.innerHTML = '<div class="page"><section class="kotak kotak--halaman">' + L.helpers.kepala('Beranda', 'Akun LogiPop', '') +
        '<div class="kotak__isi akun"><div class="akun__tokoh"><h2 data-judul></h2><div class="akun__besar" data-besar></div>' +
          '<div class="akun__pilih" role="group" aria-label="Pilih foto hewan">' + L.profile.AVATARS.map(function (a) {
            return '<button type="button" class="pilih-hewan" data-avatar="' + a + '" aria-label="' + L.hewan.NAMA[a] + '">' + L.hewan.muka(a) + '</button>';
          }).join('') + '</div></div>' +
        '<form class="akun__form" novalidate><div class="tab" role="tablist"><button type="button" role="tab" data-tab="baru">Buat akun</button><button type="button" role="tab" data-tab="lama">Sudah punya akun</button></div><div class="akun__form" data-isi style="padding:0"></div></form></div></section></div>';
      var form = root.querySelector('form'), isi = root.querySelector('[data-isi]');

      function tokoh() {
        root.querySelector('[data-besar]').innerHTML = '';
        root.querySelector('[data-besar]').appendChild(L.hewan.buat(avatar, { diam: true }));
        root.querySelectorAll('[data-avatar]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.avatar === avatar)); });
      }
      function gambar() {
        root.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String((b.dataset.tab === 'baru') === baru)); });
        root.querySelector('[data-judul]').textContent = baru ? 'Pilih temanmu' : 'Senang bertemu lagi!';
        root.querySelector('.akun__pilih').style.display = baru ? '' : 'none';
        isi.innerHTML = baru
          ? isian('username', 'Username', 'text', 'Jangan pakai nama asli, nama sekolah, atau nomor telepon.', 'username', '<button class="btn btn--ghost btn--sm" type="button" data-seru>' + L.ikon('acak') + 'Carikan nama</button>') +
            '<div class="dua">' + isian('sandi', 'Kata sandi', 'password', 'Minimal 8 huruf atau angka.', 'new-password') + isian('ulang', 'Tulis lagi', 'password', 'Sama seperti di sebelahnya.', 'new-password') + '</div>' +
            '<label class="centang"><input type="checkbox" name="izin">Orang tua atau wali sudah mengizinkan dan mencatat kata sandinya.</label>' +
            '<p class="akun__salah" role="alert"></p><button class="btn btn--primary" type="submit">Buat akun</button>' +
            '<p class="subtitle">Tanpa email. Yang disimpan hanya username, foto hewan, dan progres bermain.</p>'
          : isian('username', 'Username', 'text', '', 'username') + isian('sandi', 'Kata sandi', 'password', 'Lupa? Tanyakan ke orang tua yang mencatatnya.', 'current-password') +
            '<label class="centang"><input type="checkbox" name="ingat">Ingat saya di perangkat ini. Jangan dicentang di komputer sekolah.</label>' +
            '<p class="akun__salah" role="alert"></p><button class="btn btn--primary" type="submit">Masuk</button>';
      }
      function pesan(teks) { isi.querySelector('.akun__salah').textContent = teks || ''; }

      root.querySelector('[data-back]').addEventListener('click', function () { ctx.go('/'); });
      root.addEventListener('click', klik);
      function klik(e) {
        var t = e.target.closest('[data-tab]'), a = e.target.closest('[data-avatar]');
        if (t && !sibuk) { baru = t.dataset.tab === 'baru'; gambar(); }
        else if (a) { avatar = a.dataset.avatar; tokoh(); }
        else if (e.target.closest('[data-seru]')) { form.elements.username.value = namaSeru(); pesan(''); }
      }
      form.addEventListener('submit', function (e) {
        e.preventDefault(); if (sibuk) return;
        var x = form.elements, d = { username: x.username.value, sandi: x.sandi.value };
        if (baru) {
          d.ulang = x.ulang.value; d.izin = x.izin.checked; d.avatar = avatar;
          var salah = L.akun.periksa(d);
          if (salah) { pesan(salah.message); x[salah.field].focus(); return; }
        } else d.ingat = x.ingat.checked;
        var b = isi.querySelector('[type=submit]'), teks = b.textContent;
        sibuk = true; b.disabled = true; b.textContent = 'Sebentar, ya'; pesan('');
        (baru ? L.akun.daftar(d) : L.akun.masuk(d)).then(function () {
          L.toast.show('Halo, ' + L.akun.aktif().username + '!'); if (hidup) ctx.go('/profile');
        }, function (err) {
          sibuk = false; if (!hidup) return;
          b.disabled = false; b.textContent = teks; pesan(err.message);
        });
      });
      tokoh(); gambar();
      return function () { hidup = false; root.removeEventListener('click', klik); };
    }
  });
})(window.Logipop = window.Logipop || {});
