/* Bilah atas: logo, menu, tombol suara, dan akun. */
(function (L) {
  'use strict';
  var MENU = [['#/', 'Beranda'], ['#/mode', 'Main'], ['#/tutorial', 'Tutorial'], ['#/profile', 'Profil']];
  var GRUP = { mode: '#/mode', instrument: '#/mode', song: '#/mode', play: '#/mode', 'free-play': '#/mode', 'tutorial-learn': '#/tutorial' };

  L.navbar = {
    render: function () {
      var el = document.getElementById('navbar');
      el.className = 'navbar';
      el.innerHTML =
        '<a class="navbar__brand" href="#/" aria-label="LogiPop, ke Beranda"><img src="assets/gambar/logo.svg" alt="" width="172" height="69"></a>' +
        '<nav class="navbar__menu" aria-label="Menu utama">' + MENU.map(function (m) { return '<a href="' + m[0] + '">' + m[1] + '</a>'; }).join('') + '</nav>' +
        '<span class="navbar__account"><button class="mute" type="button" data-music></button>' +
        '<a class="navbar__kid" href="#/profile" data-kid></a>' +
        '<a class="btn btn--primary btn--sm" href="#/masuk" data-masuk>Masuk</a></span>';
      var music = el.querySelector('[data-music]');
      function label(on) { music.innerHTML = L.ikon(on ? 'suara' : 'bisu'); music.setAttribute('aria-label', on ? 'Matikan suara' : 'Nyalakan suara'); music.setAttribute('aria-pressed', String(!on)); }
      music.addEventListener('click', function () { label(L.sound.toggleMusic()); });
      label(L.sound.isMusicOn());

      var kid = el.querySelector('[data-kid]'), masuk = el.querySelector('[data-masuk]');
      function update() {
        var p = L.profile.listProfiles().find(function (x) { return x.active; }), akun = L.akun && L.akun.aktif();
        var nama = akun ? akun.username : p ? p.name : 'Tamu';
        kid.innerHTML = L.hewan.muka((p && p.avatar) || L.profile.get().avatar);
        kid.setAttribute('aria-label', 'Profil ' + nama); kid.title = nama;
        masuk.hidden = !!akun;
        masuk.style.display = akun ? 'none' : '';
      }
      function tandai() {
        var hal = location.hash.replace(/^#\/?/, '') || '', aktif = GRUP[hal] || '#/' + hal;
        el.querySelectorAll('.navbar__menu a').forEach(function (a) {
          if (a.getAttribute('href') === aktif) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
      }
      L.profile.onChange(update);
      if (L.akun) L.akun.onChange(update);
      window.addEventListener('hashchange', tandai);
      update(); tandai();
    }
  };
})(window.Logipop = window.Logipop || {});
