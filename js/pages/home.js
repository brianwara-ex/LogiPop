/* Halaman 1: Beranda / Landing Page */
(function (L) {
  'use strict';

  L.router.register('/', {
    title: 'Beranda',
    viewClass: 'view--scene',
    render: function (root, ctx) {
      root.innerHTML =
        '<section class="home">' +
          '<h1 class="title">Ayo Main Musik Bersama!</h1>' +
          '<button class="btn btn--primary btn--xl" type="button" data-start>MULAI BERMAIN!</button>' +
          '<div class="shortcuts">' +
            '<button class="shortcut shortcut--green" type="button" data-action="profile"><span class="shortcut__icon">🧒</span><span>profile</span></button>' +
            '<button class="shortcut shortcut--peach" type="button" data-action="mode"><span class="shortcut__icon">🥁</span><span>Mode</span></button>' +
            '<button class="shortcut shortcut--lilac" type="button" data-action="tutorial"><span class="shortcut__icon">📖</span><span>tutorial</span></button>' +
          '</div>' +
        '</section>';

      root.querySelector('[data-start]').addEventListener('click', function () { ctx.go('/mode'); });

      root.querySelector('.shortcuts').addEventListener('click', function (e) {
        var b = e.target.closest('[data-action]');
        if (!b) return;
        var action = b.getAttribute('data-action');
        if (action === 'mode') ctx.go('/mode');
        else if (action === 'profile') ctx.go('/profile');
        else if (action === 'tutorial') ctx.go('/tutorial');
      });
    }
  });
})(window.Logipop = window.Logipop || {});
