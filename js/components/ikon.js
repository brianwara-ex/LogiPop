/* Ikon garis sederhana (SVG). Pakai: L.ikon('main') */
(function (L) {
  'use strict';
  var P = {
    main: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', kembali: '<path d="M15 5l-7 7 7 7"/>', jeda: '<path d="M8 5v14M16 5v14"/>',
    ulang: '<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 4v4.500H9"/>', rumah: '<path d="M4 11l8-7 8 7v8.500H4zM10 19.500v-5h4v5"/>',
    suara: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', bisu: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
    kunci: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', berkas: '<path d="M12 15V4M7.500 8.500L12 4l4.500 4.500M4.500 15v4.500h15V15"/>',
    acak: '<path d="M4 7h3.500l9 10H20M4 17h3.500l3-3.300M13.500 10.300l3-3.300H20M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>',
    pagi: '<path d="M12 7a5 5 0 0 1 5 5H7a5 5 0 0 1 5-5zM12 2.500v1.500M4.500 5.500l1 1M19.500 5.500l-1 1M3 16h18M7 20h10"/>', siang: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>', malam: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    kanan: '<path d="M9 5l7 7-7 7"/>', tambah: '<path d="M12 5v14M5 12h14"/>', keluar: '<path d="M14 4.500H5v15h9M10 12h10M16.500 8.500L20 12l-3.500 3.500"/>',
    rekam: '<circle cx="12" cy="12" r="6" fill="currentColor"/>', henti: '<path d="M7 7h10v10H7z" fill="currentColor"/>', cek: '<path d="M5 12.500l4.500 4.500L19 7.500"/>'
  };
  L.ikon = function (n) { return '<svg class="ikon" aria-hidden="true" viewBox="0 0 24 24">' + P[n] + '</svg>'; };
  // Bintang isi / kosong untuk nilai
  L.bintang = function (jumlah, dari) {
    var s = '';
    for (var i = 0; i < (dari || 5); i++) s += '<svg class="bintang-nilai' + (i < jumlah ? ' on' : '') + '" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>';
    return s;
  };
})(window.Logipop = window.Logipop || {});
