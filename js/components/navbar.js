/* Navbar atas: logo "Logipop" + tombol Signup (sesuai desain Figma). */
(function (L) {
  'use strict';

  L.navbar = {
    render: function () {
      var el = document.getElementById('navbar');
      el.className = 'navbar';
      el.innerHTML =
        '<a class="navbar__brand" href="#/">Logipop</a>' +
        '<span class="navbar__account"><button class="mute" type="button" data-music></button><a class="navbar__kid" href="#/profile" data-kid></a>' +
        '<button class="btn btn--primary btn--sm" type="button" data-signup>Sign Up</button></span>';
      el.querySelector('[data-signup]').addEventListener('click', function () { L.profileForm.open(); });
      var music = el.querySelector('[data-music]');
      function label(on) { music.textContent = on ? '🔊' : '🔇'; music.setAttribute('aria-label', on ? 'Matikan suara' : 'Nyalakan suara'); music.setAttribute('aria-pressed', String(!on)); }
      music.addEventListener('click', function () { label(L.sound.toggleMusic()); });
      label(L.sound.isMusicOn());
      var kid = el.querySelector('[data-kid]');
      function update() {
        var p = L.profile.listProfiles().find(function (x) { return x.active; });
        kid.textContent = p ? p.avatar + ' ' + p.name : '🙂 Tamu';
      }
      L.profile.onChange(update);
      update();
    }
  };
})(window.Logipop = window.Logipop || {});
