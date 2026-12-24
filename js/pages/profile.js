/* Halaman 11 di Figma: Profil Anak & Pengaturan Umum  (#/profile)
   Bagian: Pilih Pahlawan (avatar) · Profil + Koleksi Lencana · Pengaturan Suara · Rekor Terbaik.
   Datanya dari L.profile (js/profile/profile-store.js). */
(function (L) {
  'use strict';

  function fmt(n) { return Number(n).toLocaleString('id-ID'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var VISIBLE = 5;   // jumlah avatar yang tampak sekaligus

  L.router.register('/profile', {
    title: 'Profil',
    viewClass: 'view--profile',

    render: function (root, ctx) {
      var P = L.profile, start = 0, resetTimer = 0, testTimer = 0;

      root.innerHTML =
        '<section class="page profile">' +
          '<button class="btn btn--ghost btn--sm back" type="button" data-back>‹ Beranda</button>' +
          '<h1 class="title">Profil Pemain</h1>' +
          '<section class="p-card p-card--wide p-family" aria-label="Kelola profil anak">' +
            '<h2 class="p-card__title">Profil Anak <span class="p-count" data-profile-count></span></h2>' +
            '<ul class="p-kids" data-profiles></ul>' +
            '<button type="button" class="btn btn--primary btn--sm" data-add-profile>+ Buat profil</button> ' +
            '<button type="button" class="btn btn--ghost btn--sm" data-pin>🔒 PIN orang tua</button>' +
          '</section>' +
          '<div class="p-grid">' +

            '<section class="p-card p-card--wide" aria-labelledby="p-h-hero">' +
              '<h2 class="p-card__title" id="p-h-hero">Pilih Pahlawan</h2>' +
              '<div class="p-heroes">' +
                '<button class="p-arrow" type="button" data-prev aria-label="Pahlawan sebelumnya">‹</button>' +
                '<div class="p-heroes__list" data-heroes></div>' +
                '<button class="p-arrow" type="button" data-next aria-label="Pahlawan berikutnya">›</button>' +
              '</div>' +
            '</section>' +

            '<section class="p-card" aria-label="Profil">' +
              '<div class="p-me">' +
                '<div class="p-me__avatar" data-me-avatar aria-hidden="true"></div>' +
                '<div class="p-me__info">' +
                  '<b class="p-me__name" data-me-name></b>' +
                  '<small class="p-me__since" data-since></small>' +
                '</div>' +
              '</div>' +
              '<div class="p-stats" data-stats></div>' +
              '<h2 class="p-card__title">Koleksi Lencana <span class="p-count" data-badge-count></span></h2>' +
              '<div class="p-badges" data-badges></div>' +
            '</section>' +

            '<section class="p-card" aria-label="Pengaturan suara">' +
              '<h2 class="p-card__title">Pengaturan Suara</h2>' +
              '<div class="p-row"><label for="p-music">Volume Musik</label><input id="p-music" type="range" min="0" max="100" step="5" data-vol="musicVolume"><output data-out="musicVolume"></output></div>' +
              '<div class="p-row"><label for="p-effect">Efek Suara</label><input id="p-effect" type="range" min="0" max="100" step="5" data-vol="effectVolume"><output data-out="effectVolume"></output></div>' +
              '<p class="p-hint">Volume Musik untuk lagu pengiring (MP3). Efek Suara untuk bunyi tuts dan drum.</p>' +
              '<div class="p-row p-row--switch"><span id="p-notes-label">Tampilkan Huruf Not</span>' +
                '<button class="p-switch" type="button" role="switch" aria-labelledby="p-notes-label" data-notes><i></i></button></div>' +
              '<p class="p-hint">Menampilkan nama nada dan huruf tombol di tuts piano.</p>' +
              '<button class="btn btn--primary btn--sm p-test" type="button" data-test>🔊 Coba suara</button>' +
            '</section>' +

            '<section class="p-card p-card--wide" aria-label="Tombol keyboard">' +
              '<h2 class="p-card__title">Tombol Keyboard</h2><div data-keys></div>' +
            '</section>' +

            '<section class="p-card p-card--wide" aria-label="Rekor terbaik">' +
              '<h2 class="p-card__title">Rekor Terbaik</h2>' +
              '<div data-records></div>' +
            '</section>' +
          '</div>' +
          '<button class="btn btn--ghost btn--sm p-reset" type="button" data-reset>Reset Progres</button>' +
        '</section>';

      var $ = function (s) { return root.querySelector(s); };

      function renderProfiles() {
        var list = P.listProfiles();
        $('[data-profile-count]').textContent = list.length + '/' + P.MAX_PROFILES;
        $('[data-add-profile]').disabled = list.length >= P.MAX_PROFILES;
        $('[data-profiles]').innerHTML = list.length ? list.map(function (p) {
          var n = esc(p.name);
          return '<li class="p-kid' + (p.active ? ' is-active' : '') + '" data-id="' + esc(p.id) + '">' +
            '<span class="p-kid__avatar" aria-hidden="true">' + esc(p.avatar) + '</span>' +
            '<span class="p-kid__info"><b>' + n + '</b><small>' + (p.age ? p.age + ' tahun' : 'Umur belum diisi') + '</small></span>' +
            '<span class="p-kid__actions">' +
              (p.active ? '<span class="p-kid__now">✓ Aktif</span>' : '<button type="button" class="btn btn--primary btn--sm" data-act="pick" aria-label="Pilih ' + n + '">Pilih</button>') +
              '<button type="button" class="btn btn--ghost btn--sm" data-act="edit" aria-label="Edit ' + n + '">Edit</button>' +
              '<button type="button" class="btn btn--ghost btn--sm" data-act="delete" aria-label="Hapus ' + n + '">Hapus</button>' +
            '</span></li>';
        }).join('') : '<li class="p-empty">Belum ada profil. Kamu sedang bermain sebagai tamu.</li>';
        $('[data-me-name]').textContent = P.activeProfileId() ? P.get().name : 'Tamu';
      }

      /* ---------- Pahlawan ---------- */
      function renderHeroes() {
        var cur = P.get().avatar, list = P.AVATARS;
        start = Math.max(0, Math.min(start, list.length - VISIBLE));
        $('[data-heroes]').innerHTML = list.slice(start, start + VISIBLE).map(function (a) {
          return '<button type="button" class="p-hero' + (a === cur ? ' is-selected' : '') + '" data-avatar="' + a + '" aria-pressed="' + (a === cur) + '" aria-label="Pahlawan ' + a + '">' + a + '</button>';
        }).join('');
        $('[data-prev]').disabled = start === 0;
        $('[data-next]').disabled = start >= list.length - VISIBLE;
        $('[data-me-avatar]').textContent = cur;
      }

      /* ---------- Profil, statistik, lencana ---------- */
      function renderProfile() {
        var d = P.get(), st = d.stats;
        var bestChallenge = 0;
        Object.keys(d.best).forEach(function (k) { if (k.split(':')[2] === 'challenge') bestChallenge = Math.max(bestChallenge, d.best[k].score); });

        $('[data-since]').textContent = 'Bermain sejak ' + new Date(d.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        $('[data-stats]').innerHTML =
          '<div class="p-stat"><b>' + fmt(st.plays) + '</b><span>Lagu selesai</span></div>' +
          '<div class="p-stat"><b>' + fmt(bestChallenge) + '</b><span>Skor tertinggi</span></div>' +
          '<div class="p-stat"><b>x' + fmt(st.bestCombo) + '</b><span>Kombo terbaik</span></div>';

        var got = 0;
        $('[data-badges]').innerHTML = P.BADGES.map(function (b) {
          var on = !!d.badges[b.id]; if (on) got++;
          return '<div class="p-badge' + (on ? ' is-on' : '') + '" style="--c:' + b.color + '" title="' + esc(b.desc) + '">' +
            '<i aria-hidden="true">' + (on ? b.icon : '🔒') + '</i><b>' + esc(b.name) + '</b><small>' + esc(b.desc) + '</small>' +
            '<span class="sr-only">' + (on ? 'Sudah didapat' : 'Belum didapat') + '</span></div>';
        }).join('');
        $('[data-badge-count]').textContent = got + '/' + P.BADGES.length;
      }

      /* ---------- Rekor ---------- */
      function renderRecords() {
        var d = P.get(), rows = Object.keys(d.best).map(function (k) {
          var p = k.split(':'), e = d.best[k], song = L.songs.get(p[0]), ins = L.instruments.get(p[1]);
          if (!song || !ins) return null;
          return { song: song, ins: ins, mode: p[2], e: e };
        }).filter(Boolean);

        rows.sort(function (a, b) {
          if (a.mode !== b.mode) return a.mode === 'challenge' ? -1 : 1;
          return a.mode === 'challenge' ? b.e.score - a.e.score : b.e.accuracy - a.e.accuracy;
        });

        $('[data-records]').innerHTML = rows.length ? '<ul class="p-records">' + rows.slice(0, 8).map(function (r) {
          var stars = '★★★★★'.slice(0, r.e.stars) + '☆☆☆☆☆'.slice(0, 5 - r.e.stars);
          return '<li><span class="p-rec__song"><i aria-hidden="true">' + r.song.emoji + '</i>' + esc(r.song.title) + '</span>' +
            '<span class="p-rec__meta">' + r.ins.icon + ' ' + (r.mode === 'challenge' ? 'Challenge' : 'Learning') + '</span>' +
            '<b class="p-rec__score">' + (r.mode === 'challenge' ? fmt(r.e.score) + ' poin' : r.e.accuracy + '% akurat') + '</b>' +
            '<span class="p-rec__stars" aria-label="' + r.e.stars + ' bintang">' + stars + '</span></li>';
        }).join('') + '</ul>' : '<p class="p-empty">Belum ada rekor. Selesaikan satu lagu di Learning atau Challenge Mode untuk memulai!</p>';
      }

      /* ---------- Pengaturan ---------- */
      function renderSettings() {
        var s = P.settings();
        ['musicVolume', 'effectVolume'].forEach(function (k) {
          $('[data-vol="' + k + '"]').value = Math.round(s[k] * 100);
          $('[data-out="' + k + '"]').textContent = Math.round(s[k] * 100) + '%';
        });
        var sw = $('[data-notes]');
        sw.setAttribute('aria-checked', String(s.showNotes));
        sw.classList.toggle('is-on', s.showNotes);
      }

      function testSound() {
        if (!L.instruments.isReady('piano')) return;
        clearTimeout(testTimer);
        L.audio.noteOn('piano', 'C4', 'profile-test');
        testTimer = setTimeout(function () { L.audio.noteOff('profile-test'); }, 400);
      }

      /* ---------- Event ---------- */
      $('[data-back]').addEventListener('click', function () { ctx.go('/'); });

      $('[data-add-profile]').addEventListener('click', function () { L.profileForm.open(); });
      $('[data-pin]').addEventListener('click', function () { L.parentPin.change(); });
      $('[data-profiles]').addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var id = b.closest('[data-id]').getAttribute('data-id'), act = b.getAttribute('data-act');
        var p = P.listProfiles().find(function (x) { return x.id === id; });
        if (!p) return;
        if (act === 'edit') { L.parentPin.require(function () { L.profileForm.open(id); }); return; }
        if (act === 'pick') { P.switchProfile(id); L.toast.show('Halo, ' + p.name + '!'); }
        else {
          L.parentPin.require(function () {
            if (!window.confirm('Hapus profil ' + p.name + ' beserta semua progresnya? Tindakan ini tidak bisa dibatalkan.')) return;
            P.deleteProfile(id); L.toast.show('Profil ' + p.name + ' dihapus.'); ctx.go('/profile');
          });
          return;
        }
        ctx.go('/profile');
      });

      $('[data-heroes]').addEventListener('click', function (e) {
        var b = e.target.closest('[data-avatar]');
        if (!b) return;
        P.setAvatar(b.getAttribute('data-avatar'));
        renderHeroes(); renderProfiles();
      });
      $('[data-prev]').addEventListener('click', function () { start--; renderHeroes(); });
      $('[data-next]').addEventListener('click', function () { start++; renderHeroes(); });

      root.querySelectorAll('[data-vol]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var k = inp.getAttribute('data-vol'), v = inp.value / 100;
          P.setSetting(k, v);
          $('[data-out="' + k + '"]').textContent = inp.value + '%';
        });
        inp.addEventListener('change', function () { if (inp.getAttribute('data-vol') === 'effectVolume') testSound(); });
      });

      $('[data-notes]').addEventListener('click', function () { P.setSetting('showNotes', !P.settings().showNotes); renderSettings(); });
      $('[data-test]').addEventListener('click', testSound);

      var resetBtn = $('[data-reset]'), armed = false;
      resetBtn.addEventListener('click', function () {
        if (!armed) {
          armed = true; resetBtn.textContent = 'Klik lagi untuk mereset progres';
          resetTimer = setTimeout(function () { armed = false; resetBtn.textContent = 'Reset Progres'; }, 3500);
          return;
        }
        clearTimeout(resetTimer); armed = false; resetBtn.textContent = 'Reset Progres';
        L.parentPin.require(function () {
        P.reset(); start = 0;
        renderProfiles(); renderHeroes(); renderProfile(); renderRecords(); renderSettings();
        L.toast.show('Progres profil aktif direset.');
        });
      });

      L.keys.mount($('[data-keys]'));

      var idx = P.AVATARS.indexOf(P.get().avatar);
      start = Math.max(0, idx - 2);
      renderProfiles(); renderHeroes(); renderProfile(); renderRecords(); renderSettings();

      return function cleanup() { clearTimeout(resetTimer); clearTimeout(testTimer); L.audio.noteOff('profile-test'); };
    }
  });
})(window.Logipop = window.Logipop || {});
