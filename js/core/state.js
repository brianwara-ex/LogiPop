/* State sederhana: mode & alat musik yang dipilih. Disimpan di sessionStorage supaya aman saat refresh. */
(function (L) {
  'use strict';
  var KEY = 'logipop.state.v1';
  var data = { mode: null, instrument: null, song: null };

  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') data = Object.assign(data, saved);
  } catch (e) { /* abaikan: penyimpanan tidak tersedia */ }

  function persist() {
    try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* abaikan */ }
  }

  L.state = {
    get: function () { return Object.assign({}, data); },
    set: function (patch) { data = Object.assign(data, patch); persist(); },
    reset: function () { data = { mode: null, instrument: null, song: null }; persist(); }
  };
})(window.Logipop = window.Logipop || {});
