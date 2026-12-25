/* Halaman Profil (#/profile): akun, profil anak, foto hewan, lencana, pengaturan, dan rekor.
   Datanya dari L.profile (js/profile/profile-store.js) dan L.akun (js/firebase/akun.js). */
(function (L) {
  'use strict';
  var esc = L.helpers.esc;
  function fmt(n) { return Number(n).toLocaleString('id-ID'); }
  function kotak(judul, isi, kelas, kanan) {
    return '<section class="kotak ' + (kelas || '') + '"><header class="kotak__kepala"><h2 class="p-judul">' + judul + '</h2>' + (kanan || '') + '</header><div class="kotak__isi">' + isi + '</div></section>';
  }

  L.router.register('/profile', {
    title: 'Profil', viewClass: 'view--profile',
    render: function (root, ctx) {
      var P = L.profile, resetTimer = 0, testTimer = 0;
      root.innerHTML = '<div class="page">' +
        '<section class="kotak kotak--halaman"><header class="kotak__kepala"><button class="btn btn--ghost btn--sm" type="button" data-back>' + L.ikon('kembali') + 'Beranda</button><h1 class="title">Profil</h1></header>' +
          '<div class="kotak__isi p-me"><div class="p-me__foto" data-foto></div><div class="p-me__isi"><b class="p-me__nama" data-nama></b><span class="subtitle" data-sejak></span><div class="p-me__akun" data-akun></div></div>' +
          '<dl class="hasil__angka p-angka" data-angka></dl></div></section>' +
        kotak('Foto hewan', '<div class="akun__pilih p-foto" data-hewan role="group" aria-label="Pilih foto hewan"></div>') +
        kotak('Profil di perangkat ini', '<ul class="p-anak" data-anak></ul>', '', '<span class="tanda" data-jumlah></span><span class="p-kanan"><button type="button" class="btn btn--primary btn--sm" data-tambah>' + L.ikon('tambah') + 'Buat profil</button><button type="button" class="btn btn--ghost btn--sm" data-pin>' + L.ikon('kunci') + 'PIN orang tua</button></span>') +
        kotak('Lencana', '<div class="card-grid" data-lencana></div>', '', '<span class="tanda" data-jml-lencana></span>') +
        '<div class="p-dua">' +
          kotak('Suara dan tampilan',
            '<div class="p-atur"><label for="p-music">Musik</label><input id="p-music" type="range" min="0" max="100" step="5" data-vol="musicVolume"><output data-out="musicVolume"></output></div>' +
            '<div class="p-atur"><label for="p-effect">Alat musik</label><input id="p-effect" type="range" min="0" max="100" step="5" data-vol="effectVolume"><output data-out="effectVolume"></output></div>' +
            '<div class="p-atur p-atur--saklar"><span id="p-huruf">Tampilkan nama nada</span><button class="saklar" type="button" role="switch" aria-labelledby="p-huruf" data-huruf><i></i></button></div>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-tes>' + L.ikon('suara') + 'Coba suara</button>') +
          kotak('Rekor terbaik', '<div data-rekor></div>') +
        '</div>' +
        kotak('Tombol keyboard', '<div data-keys></div>') +
        '<div class="tengah"><button class="btn btn--ghost btn--sm" type="button" data-reset>Hapus progres profil ini</button></div>' +
      '</div>';
      var $ = function (s) { return root.querySelector(s); };

      function gambar() {
        var d = P.get(), st = d.stats, daftar = P.listProfiles(), akun = L.akun.aktif(), ada = P.activeProfileId(), top = 0;
        Object.keys(d.best).forEach(function (k) { if (k.split(':')[2] === 'challenge') top = Math.max(top, d.best[k].score); });
        $('[data-foto]').innerHTML = L.hewan.muka(d.avatar);
        $('[data-nama]').textContent = ada ? d.name : 'Tamu';
        $('[data-sejak]').textContent = 'Bermain sejak ' + new Date(d.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        $('[data-angka]').innerHTML = [['Lagu selesai', fmt(st.plays)], ['Skor tertinggi', fmt(top)], ['Kombo terbaik', fmt(st.bestCombo)]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');
        $('[data-akun]').innerHTML = akun
          ? '<button type="button" class="btn btn--ghost btn--sm" data-akt="keluar">' + L.ikon('keluar') + 'Keluar</button><button type="button" class="btn btn--ghost btn--sm" data-akt="sandi">Ganti kata sandi</button><button type="button" class="btn btn--ghost btn--sm" data-akt="hapus">Hapus akun</button>'
          : '<a class="btn btn--primary btn--sm" href="#/masuk">Masuk atau buat akun</a>';
        $('[data-hewan]').innerHTML = P.AVATARS.map(function (a) { return '<button type="button" class="pilih-hewan" data-avatar="' + a + '" aria-pressed="' + (a === d.avatar) + '" aria-label="' + L.hewan.NAMA[a] + '">' + L.hewan.muka(a) + '</button>'; }).join('');

        var lokal = daftar.filter(function (p) { return !p.akun; });
        $('[data-jumlah]').textContent = lokal.length + ' dari ' + P.MAX_PROFILES;
        $('[data-tambah]').disabled = lokal.length >= P.MAX_PROFILES;
        $('[data-anak]').innerHTML = lokal.map(function (p) {
          var n = esc(p.name);
          return '<li class="' + (p.active ? 'is-aktif' : '') + '" data-id="' + esc(p.id) + '">' + L.hewan.muka(p.avatar) + '<span class="p-anak__isi"><b>' + n + '</b><small>' + (p.age ? p.age + ' tahun' : 'Umur belum diisi') + '</small></span><span class="p-anak__aksi">' +
            (p.active ? '<span class="tanda">' + L.ikon('cek') + 'Dipakai</span>' : '<button type="button" class="btn btn--primary btn--sm" data-act="pick" aria-label="Pakai profil ' + n + '">Pakai</button>') +
            '<button type="button" class="btn btn--ghost btn--sm" data-act="edit" aria-label="Ubah profil ' + n + '">Ubah</button><button type="button" class="btn btn--ghost btn--sm" data-act="delete" aria-label="Hapus profil ' + n + '">Hapus</button></span></li>';
        }).join('') || '<li class="p-kosong">Belum ada profil. ' + (akun ? 'Kamu sedang memakai akun ' + esc(akun.username) + '.' : 'Kamu sedang bermain sebagai tamu.') + '</li>';

        var dapat = 0;
        $('[data-lencana]').innerHTML = P.BADGES.map(function (b) {
          var on = !!d.badges[b.id]; if (on) dapat++;
          return '<div class="kartu kartu--lencana' + (on ? ' is-dapat' : '') + '"><img src="assets/gambar/' + b.gambar + '.svg" alt="" width="240" height="150">' + (on ? '' : '<span class="kunci">' + L.ikon('kunci') + '</span>') +
            '<span class="kartu__isi"><span class="kartu__nama">' + esc(b.name) + '</span><span class="kartu__ket">' + esc(b.desc) + '</span></span><span class="sr-only">' + (on ? 'Sudah didapat' : 'Belum didapat') + '</span></div>';
        }).join('');
        $('[data-jml-lencana]').textContent = dapat + ' dari ' + P.BADGES.length;

        var rekor = Object.keys(d.best).map(function (k) { var p = k.split(':'), song = L.songs.get(p[0]), ins = L.instruments.get(p[1]); return song && ins ? { song: song, ins: ins, mode: p[2], e: d.best[k] } : null; }).filter(Boolean)
          .sort(function (a, b) { return a.mode !== b.mode ? (a.mode === 'challenge' ? -1 : 1) : a.mode === 'challenge' ? b.e.score - a.e.score : b.e.accuracy - a.e.accuracy; });
        $('[data-rekor]').innerHTML = rekor.length ? '<ul class="p-rekor">' + rekor.slice(0, 6).map(function (r) {
          return '<li><img src="' + L.songs.gambar(r.song) + '" alt="" width="80" height="50"><span class="p-anak__isi"><b>' + esc(r.song.title) + '</b><small>' + r.ins.name + ', ' + (r.mode === 'challenge' ? 'Tantangan' : 'Belajar') + '</small></span><span class="p-rekor__nilai"><b>' + (r.mode === 'challenge' ? fmt(r.e.score) : r.e.accuracy + '%') + '</b><span class="stars" role="img" aria-label="' + r.e.stars + ' dari 5 bintang">' + L.bintang(r.e.stars) + '</span></span></li>';
        }).join('') + '</ul>' : '<p class="p-kosong">Selesaikan satu lagu, lalu rekormu muncul di sini.</p>';

        ['musicVolume', 'effectVolume'].forEach(function (k) { var v = Math.round(d.settings[k] * 100); $('[data-vol="' + k + '"]').value = v; $('[data-out="' + k + '"]').textContent = v + '%'; });
        $('[data-huruf]').setAttribute('aria-checked', String(d.settings.showNotes));
      }
      function tesSuara() { clearTimeout(testTimer); L.audio.noteOn('piano', 'C4', 'profile-test'); testTimer = setTimeout(function () { L.audio.noteOff('profile-test'); }, 400); }

      function klik(e) {
        var b = e.target.closest('button'); if (!b) return;
        var d = b.dataset;
        if ('back' in d) ctx.go('/');
        else if ('tambah' in d) L.profileForm.open();
        else if ('pin' in d) L.parentPin.change();
        else if ('tes' in d) tesSuara();
        else if ('huruf' in d) P.setSetting('showNotes', !P.settings().showNotes);
        else if (d.avatar) { P.setAvatar(d.avatar); var f = $('[data-avatar="' + d.avatar + '"]'); if (f) f.focus({ preventScroll: true }); }
        else if (d.akt) akun(d.akt);
        else if (d.act) anak(d.act, b.closest('[data-id]').dataset.id);
      }
      function akun(a) {
        if (a === 'keluar') L.akun.keluar().then(function () { L.toast.show('Kamu sudah keluar. Sampai jumpa!'); }, function (e) { L.toast.show(e.message); });
        else if (a === 'sandi') L.dialog({ judul: 'Ganti kata sandi', isian: [['lama', 'Kata sandi sekarang'], ['baru', 'Kata sandi baru'], ['ulang', 'Tulis lagi yang baru']], tombol: 'Simpan', kirim: function (v) { return L.akun.gantiSandi(v.lama, v.baru, v.ulang).then(function () { L.toast.show('Kata sandi sudah diganti.'); }); } });
        else L.dialog({ judul: 'Hapus akun ini?', teks: 'Username dan semua progresnya dihapus selamanya. Minta orang tua mengisi kata sandinya.', isian: [['sandi', 'Kata sandi']], tombol: 'Hapus selamanya', kirim: function (v) { return L.akun.hapus(v.sandi).then(function () { L.toast.show('Akun sudah dihapus.'); }); } });
      }
      function anak(a, id) {
        var p = P.listProfiles().find(function (x) { return x.id === id; }); if (!p) return;
        if (a === 'pick') { P.switchProfile(id); L.toast.show('Halo, ' + p.name + '!'); }
        else if (a === 'edit') L.parentPin.require(function () { L.profileForm.open(id); });
        else L.parentPin.require(function () {
          L.dialog({ judul: 'Hapus profil ' + p.name + '?', teks: 'Semua progresnya ikut hilang dan tidak bisa dikembalikan.', isian: [], tombol: 'Hapus', kirim: function () { P.deleteProfile(id); L.toast.show('Profil ' + p.name + ' dihapus.'); return Promise.resolve(); } });
        });
      }
      root.addEventListener('click', klik);
      root.querySelectorAll('[data-vol]').forEach(function (inp) {
        inp.addEventListener('input', function () { P.setSetting(inp.dataset.vol, inp.value / 100); });
        inp.addEventListener('change', function () { if (inp.dataset.vol === 'effectVolume') tesSuara(); });
      });
      var reset = $('[data-reset]'), siap = false;
      function batal() { siap = false; reset.textContent = 'Hapus progres profil ini'; }
      reset.addEventListener('click', function () {
        clearTimeout(resetTimer);
        if (!siap) { siap = true; reset.textContent = 'Tekan lagi untuk menghapus'; resetTimer = setTimeout(batal, 3500); return; }
        batal(); L.parentPin.require(function () { P.reset(); L.toast.show('Progres sudah dihapus.'); });
      });

      L.keys.mount($('[data-keys]'));
      gambar();
      var lepas = [P.onChange(gambar), L.akun.onChange(gambar)];
      return function () { root.removeEventListener('click', klik); lepas.forEach(function (f) { f(); }); clearTimeout(resetTimer); clearTimeout(testTimer); L.audio.noteOff('profile-test'); };
    }
  });
})(window.Logipop = window.Logipop || {});
