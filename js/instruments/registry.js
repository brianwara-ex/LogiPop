/* Registri alat musik. SEMUA mode (Free Play, Learning, Challenge, Tutorial) membaca data dari sini,
   jadi alat musik baru cukup satu file berisi L.instruments.register({...}):

     id, name, icon, theme, image
     chart      : data lagu yang dipakai (default = id). Mis. xilofon bisa memakai chart 'piano'.
     lanes      : [{ id, label, color, key }] urut kiri -> kanan (lajur balok jatuh & tutorial)
     sound(ctx, dest, noteId, variant) -> { release() }
     createController(host, { onPlay(noteId), onStop(noteId), variant })
                  -> { setActive(id, on), setTarget(id), destroy() }
     variants   : (opsional) [{ label, soon }] pilihan suara di Free Play
     keyHelp    : (opsional) petunjuk tombol keyboard

   Tanpa `lanes` + `sound` + `createController`, alat tampil sebagai "Segera hadir". */
(function (L) {
  'use strict';
  var list = [];
  L.instruments = {
    register: function (def) { def.chart = def.chart || def.id; list.push(def); },
    all: function () { return list.slice(); },
    get: function (id) { return list.find(function (i) { return i.id === id; }); },
    isReady: function (id) { var i = L.instruments.get(id); return !!(i && i.lanes && i.sound && i.createController); }
  };
})(window.Logipop = window.Logipop || {});
