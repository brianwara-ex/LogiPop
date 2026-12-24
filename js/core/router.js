/* Router berbasis hash (#/mode, #/instrument, ...). Tidak perlu server khusus.
   Setiap halaman mendaftar dengan: L.router.register('/path', { title, viewClass, guard, render }) */
(function (L) {
  'use strict';
  var routes = {};
  var cleanup = null;

  function currentPath() {
    return location.hash.replace(/^#/, '') || '/';
  }

  function go(path) {
    if (currentPath() === path) render();
    else location.hash = '#' + path;
  }

  function render() {
    var path = currentPath();
    var page = routes[path];
    if (!page) {   // jangan diam-diam: tulis di console supaya salah rute / script gagal dimuat cepat ketahuan
      console.warn('Rute tidak terdaftar:', path);
      page = routes['/'];
    }

    if (page.guard) {
      var redirect = page.guard(L.state.get());
      if (redirect) { location.replace('#' + redirect); return; }
    }

    if (cleanup) {
      try { cleanup(); } catch (e) { console.error(e); }
      cleanup = null;
    }

    var view = document.getElementById('view');
    document.body.dataset.page = path.slice(1) || 'home';
    view.innerHTML = '';
    view.className = 'view ' + (page.viewClass || '');
    document.title = (page.title ? page.title + ' · ' : '') + 'Logipop';

    var result = page.render(view, { go: go });
    if (typeof result === 'function') cleanup = result;

    view.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  L.router = {
    register: function (path, page) { routes[path] = page; },
    go: go,
    start: function () {
      window.addEventListener('hashchange', render);
      render();
    }
  };
})(window.Logipop = window.Logipop || {});
