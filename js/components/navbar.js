/* Navbar atas: logo "Logipop" + tombol Signup (sesuai desain Figma). */
(function (L) {
  'use strict';

  L.navbar = {
    render: function () {
      var el = document.getElementById('navbar');
      el.className = 'navbar';
      el.innerHTML =
        '<a class="navbar__brand" href="#/">Logipop</a>' +
        '<button class="btn btn--primary btn--sm" type="button" data-signup>Signup</button>';
      el.querySelector('[data-signup]').addEventListener('click', function () {
        L.toast.show('Fitur Signup segera hadir!');
      });
    }
  };
})(window.Logipop = window.Logipop || {});
