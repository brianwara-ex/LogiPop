/* DATA PROFIL pemain: nama, avatar, pengaturan suara, statistik, rekor, dan lencana.
   Disimpan di localStorage (tetap ada setelah browser ditutup), berbeda dari L.state yang sessionStorage.
   Tidak bergantung pada halaman mana pun. Pasang setelah js/core/state.js (sebelum profile-hooks.js).

   API:  L.profile.get()                  salinan seluruh data
         L.profile.settings()             { musicVolume, effectVolume, showNotes }
         L.profile.setName(txt) / setAvatar(id) / setSetting(key, value)
         L.profile.recordGame(game)       dipanggil otomatis oleh profile-hooks.js saat lagu selesai
         L.profile.reset()
         L.profile.onChange(fn)           -> fungsi untuk berhenti mendengarkan
         L.profile.AVATARS, L.profile.BADGES  (daftar yang bisa diubah di bawah) */
(function (L) {
  'use strict';

  var KEY = 'logipop.profile.v1';
  var INDEX_KEY = 'logipop.profiles.v1';
  var ACTIVE_KEY = 'logipop.active-profile.v1';
  var MAX_PROFILES = 5;
  var activeId = null;   // null = mode tamu (belum ada profil)
  var profileIndex = [];
  function profileKey(id) { return KEY + '.' + (id || 'guest'); }
  var AGES = [4, 5, 6, 7, 8];
  var DEFAULT_NAME = 'Teman Musik';
  var AVATARS = ['singa', 'beruang', 'kelinci', 'panda', 'kelinci-putih'];   // gambar: L.hewan.muka(id)
  var LAMA = { '🧒': 'singa', '👧': 'kelinci', '🦁': 'singa', '🐰': 'kelinci', '🐻': 'beruang', '🐼': 'panda', '🦊': 'beruang', '🐯': 'singa' };   // profil versi sebelumnya memakai emoji

  /* Daftar lencana. test(data, hasil) dicek tiap lagu selesai. Tambah lencana = tambah satu baris. */
  var BADGES = [
    { id: 'first',      gambar: 'ode', name: 'Nada Pertama',  desc: 'Selesaikan 1 lagu',            color: '#fbbf24', test: function (d) { return d.stats.plays >= 1; } },
    { id: 'learner',    gambar: 'belajar', name: 'Murid Rajin',   desc: '3 lagu di mode Belajar',      color: '#3b82f6', test: function (d) { return d.stats.learningPlays >= 3; } },
    { id: 'challenger', gambar: 'tantangan', name: 'Penantang',     desc: 'Selesaikan 1 Tantangan',       color: '#f97316', test: function (d) { return d.stats.challengePlays >= 1; } },
    { id: 'star5',      gambar: 'bintang', name: 'Bintang Lima',  desc: 'Raih 5 bintang',               color: '#f472b6', test: function (d, r) { return r && r.stars === 5; } },
    { id: 'combo10',    gambar: 'drum', name: 'Kombo 10',      desc: 'Kombo 10 atau lebih',          color: '#ef4444', test: function (d) { return d.stats.bestCombo >= 10; } },
    { id: 'perfect',    gambar: 'xylophone', name: 'Tepat Sasaran', desc: 'Ketepatan 100%',                 color: '#22c55e', test: function (d, r) { return r && r.accuracy >= 100; } },
    { id: 'allround',   gambar: 'piano', name: 'Serba Bisa',    desc: 'Main dengan 2 alat musik',     color: '#a855f7', test: function (d) { return Object.keys(d.stats.instruments).length >= 2; } },
    { id: 'collector',  gambar: 'pelangi', name: 'Kolektor Lagu', desc: 'Mainkan 3 lagu berbeda',       color: '#14b8a6', test: function (d) { return Object.keys(d.stats.songs).length >= 3; } }
  ];

  function fresh() {
    return {
      v: 1, name: DEFAULT_NAME, age: null, avatar: AVATARS[0], created: Date.now(),
      settings: { musicVolume: 1, effectVolume: 1, showNotes: true },
      stats: { plays: 0, learningPlays: 0, challengePlays: 0, totalScore: 0, bestCombo: 0, songs: {}, instruments: {} },
      best: {},     // 'idLagu:idAlat:mode' -> { score, accuracy, stars, combo, at }
      badges: {}    // idLencana -> waktu didapat
    };
  }

  function clamp01(n, fallback) { n = Number(n); return isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback; }

  function load(storageKey) {
    var d = fresh();
    try {
      var saved = JSON.parse(localStorage.getItem(storageKey || KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (typeof saved.name === 'string' && saved.name.trim()) d.name = saved.name.slice(0, 20);
        var foto = LAMA[saved.avatar] || saved.avatar;
        if (AVATARS.indexOf(foto) !== -1) d.avatar = foto;
        if (AGES.indexOf(saved.age) !== -1) d.age = saved.age;
        if (saved.created) d.created = saved.created;
        if (saved.settings) {
          d.settings.musicVolume = clamp01(saved.settings.musicVolume, 1);
          d.settings.effectVolume = clamp01(saved.settings.effectVolume, 1);
          d.settings.showNotes = saved.settings.showNotes !== false;
        }
        Object.assign(d.stats, saved.stats || {});
        d.stats.songs = d.stats.songs || {}; d.stats.instruments = d.stats.instruments || {};
        d.best = saved.best || {}; d.badges = saved.badges || {};
          Object.keys(d.stats).forEach(function (k) { if (typeof fresh().stats[k] === 'number') d.stats[k] = Number(d.stats[k]) || 0; });
      }
    } catch (e) { /* penyimpanan tidak tersedia / rusak: pakai data baru */ }
    return d;
  }

  
  // Profil otomatis "Teman Musik" dari versi lama yang belum pernah dipakai tidak boleh memakan 1 dari 5 slot.
  function isUnused(p) {
    var d = load(profileKey(p.id));
    return p.id === 'child-1' && d.name === DEFAULT_NAME && d.avatar === AVATARS[0] && !d.stats.plays && !Object.keys(d.best).length;
  }

  function initProfiles() {
    try {
      var raw = localStorage.getItem(INDEX_KEY);
      if (raw === null) {
        var legacy = localStorage.getItem(KEY);   // data versi satu-profil
        if (legacy) {
          localStorage.setItem(profileKey('child-1'), legacy);
          var old = load(profileKey('child-1'));
          profileIndex = [{ id: 'child-1', name: old.name, age: old.age, avatar: old.avatar, created: old.created }];
        }
      } else {
        var list = JSON.parse(raw);
        profileIndex = Array.isArray(list) ? list.filter(function (p) { return p && p.id; }) : [];
      }
      if (profileIndex.length === 1 && isUnused(profileIndex[0])) profileIndex = [];
      localStorage.setItem(INDEX_KEY, JSON.stringify(profileIndex));
      activeId = localStorage.getItem(ACTIVE_KEY);
    } catch (e) { /* penyimpanan tidak tersedia / rusak */ }
    if (!profileIndex.some(function (p) { return p.id === activeId; })) activeId = profileIndex[0] ? profileIndex[0].id : null;
  }
  initProfiles();
  var data = load(profileKey(activeId));
  var listeners = [];

  function save() { try { localStorage.setItem(profileKey(activeId), JSON.stringify(data)); var meta=profileIndex.find(function(p){return p.id===activeId;}); if(meta){meta.name=data.name;meta.avatar=data.avatar;meta.age=data.age;} localStorage.setItem(INDEX_KEY,JSON.stringify(profileIndex)); }  catch (e) { /* abaikan */ } }
  function emit() { listeners.slice().forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } }); }
  function applyUi() { if (document.body) document.body.classList.toggle('pref-hide-notes', !data.settings.showNotes); }

  L.profile = {
    AVATARS: AVATARS,
    BADGES: BADGES,
    DEFAULT_NAME: DEFAULT_NAME,
    MAX_PROFILES: MAX_PROFILES,
    listProfiles: function () { return profileIndex.map(function(p){return Object.assign({},p,{active:p.id===activeId});}); },
    AGES: AGES,
    activeProfileId: function () { return activeId; },
    // Mengembalikan pesan kesalahan, atau '' jika valid. exceptId = profil yang sedang diedit.
    validate: function (input, exceptId) {
      var name = String(input.name || '').trim();
      if (!name) return { field: 'name', message: 'Nama anak belum diisi.' };
      if (name.length > 16) return { field: 'name', message: 'Nama maksimal 16 huruf.' };
      if (profileIndex.some(function (p) { return p.id !== exceptId && String(p.name).toLowerCase() === name.toLowerCase(); }))
        return { field: 'name', message: 'Nama ini sudah dipakai. Coba tambahkan inisial.' };
      if (AGES.indexOf(Number(input.age)) === -1) return { field: 'age', message: 'Pilih umur 4 sampai 8 tahun.' };
      if (AVATARS.indexOf(input.avatar) === -1) return { field: 'avatar', message: 'Pilih satu avatar.' };
      return null;
    },
    createProfile: function (input) {
      if (L.profile.jumlahLokal() >= MAX_PROFILES) return { ok: false, message: 'Sudah ada 5 profil. Hapus salah satu untuk membuat yang baru.' };
      var error = L.profile.validate(input);
      if (error) return { ok: false, field: error.field, message: error.message };
      var id = 'child-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      var profile = fresh();
      profile.name = input.name.trim(); profile.age = Number(input.age); profile.avatar = input.avatar;
      var next = profileIndex.concat({ id: id, name: profile.name, age: profile.age, avatar: profile.avatar, created: profile.created });
      try { localStorage.setItem(profileKey(id), JSON.stringify(profile)); localStorage.setItem(INDEX_KEY, JSON.stringify(next)); }
      catch (e) { return { ok: false, message: 'Profil gagal disimpan. Cek ruang penyimpanan atau mode privat browser.' }; }
      profileIndex = next;
      L.profile.switchProfile(id);
      return { ok: true, id: id };
    },
    updateProfile: function (id, input) {
      var meta = profileIndex.find(function (p) { return p.id === id; });
      if (!meta) return { ok: false, message: 'Profil tidak ditemukan.' };
      var error = L.profile.validate(input, id);
      if (error) return { ok: false, field: error.field, message: error.message };
      var target = id === activeId ? data : load(profileKey(id));
      target.name = meta.name = input.name.trim();
      target.age = meta.age = Number(input.age);
      target.avatar = meta.avatar = input.avatar;
      try { localStorage.setItem(profileKey(id), JSON.stringify(target)); localStorage.setItem(INDEX_KEY, JSON.stringify(profileIndex)); }
      catch (e) { return { ok: false, message: 'Perubahan gagal disimpan.' }; }
      emit();
      return { ok: true, id: id };
    },
    switchProfile: function (id) {
      if (!profileIndex.some(function (p) { return p.id === id; })) return false;
      if (activeId) save();
      activeId = id;
      try { localStorage.setItem(ACTIVE_KEY, id); } catch (e) { /* abaikan */ }
      data = load(profileKey(id)); applyUi(); emit(); return true;
    },
    deleteProfile: function (id) {
      if (!profileIndex.some(function (p) { return p.id === id; })) return false;
      profileIndex = profileIndex.filter(function (p) { return p.id !== id; });
      try {
        localStorage.removeItem(profileKey(id));
        if (id === 'child-1') localStorage.removeItem(KEY);   // salinan data versi lama
        localStorage.setItem(INDEX_KEY, JSON.stringify(profileIndex));
      } catch (e) { /* abaikan */ }
      if (activeId === id) {
        activeId = profileIndex[0] ? profileIndex[0].id : null;
        try { if (activeId) localStorage.setItem(ACTIVE_KEY, activeId); else localStorage.removeItem(ACTIVE_KEY); } catch (e) { /* abaikan */ }
        data = activeId ? load(profileKey(activeId)) : fresh();
      }
      applyUi(); emit(); return true;
    },

    get: function () { return JSON.parse(JSON.stringify(data)); },
    settings: function () { return Object.assign({}, data.settings); },
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },

    setAvatar: function (id) { if (AVATARS.indexOf(id) !== -1) { data.avatar = id; save(); emit(); } },
    setSetting: function (key, value) {
      if (!(key in data.settings)) return;
      data.settings[key] = key === 'showNotes' ? !!value : clamp01(value, 1);
      applyUi(); save(); emit();
    },

    // Dipanggil saat lagu selesai (Learning / Challenge). Mengembalikan lencana baru.
    recordGame: function (game) {
      var r = game.result(), s = L.state.get();
      if (!r.total) return [];
      var st = data.stats;
      st.plays++;
      if (game.mode === 'challenge') { st.challengePlays++; st.totalScore += r.stats.score; } else st.learningPlays++;
      st.bestCombo = Math.max(st.bestCombo, r.stats.maxCombo);
      if (s.song) st.songs[s.song] = 1;
      if (s.instrument) st.instruments[s.instrument] = 1;

      var key = [s.song, s.instrument, game.mode].join(':');
      var entry = { score: r.stats.score, accuracy: r.accuracy, stars: r.stars, combo: r.stats.maxCombo, at: Date.now() };
      var prev = data.best[key];
      if (!prev || entry.score > prev.score || (entry.score === prev.score && entry.accuracy > prev.accuracy)) data.best[key] = entry;

      var won = [];
      BADGES.forEach(function (b) {
        if (!data.badges[b.id] && b.test(data, r)) { data.badges[b.id] = Date.now(); won.push(b); }
      });
      save(); emit();
      if (won.length && L.toast) L.toast.show('Lencana baru: ' + won.map(function (b) { return b.name; }).join(', '));
      return won;
    },

    jumlahLokal: function () { return profileIndex.filter(function (p) { return !p.akun; }).length; },

    /* ---------- Akun online (dipanggil js/firebase/akun.js) ----------
       Akun punya satu profil sendiri di browser ini, terpisah dari profil lokal, dan dibersihkan saat keluar. */
    pasangAkun: function (uid, username, jauh) {
      var id = 'akun-' + uid, simpanan = null, lokal = null;
      try { simpanan = jauh.progres ? JSON.parse(jauh.progres) : null; } catch (e) { simpanan = null; }
      try { lokal = localStorage.getItem(profileKey(id)) ? load(profileKey(id)) : null; } catch (e) { lokal = null; }
      if (!simpanan) simpanan = lokal || (activeId === null ? JSON.parse(JSON.stringify(data)) : fresh());   // akun baru: progres tamu ikut
      else if (lokal && lokal.stats.plays > (simpanan.stats ? simpanan.stats.plays : 0)) simpanan = lokal;       // tadi bermain tanpa internet
      simpanan.name = username;
      if (jauh.avatar) simpanan.avatar = jauh.avatar;
      try { localStorage.setItem(profileKey(id), JSON.stringify(simpanan)); } catch (e) { /* abaikan */ }
      profileIndex = profileIndex.filter(function (p) { return p.id !== id && !p.akun; }).concat({ id: id, akun: true, name: username, avatar: simpanan.avatar, age: null });
      L.profile.switchProfile(id);
    },
    eksporAkun: function (uid) {
      var id = 'akun-' + uid; if (!profileIndex.some(function (p) { return p.id === id; })) return null;
      var d = id === activeId ? data : load(profileKey(id));
      return { avatar: d.avatar, progres: JSON.stringify({ v: d.v, created: d.created, settings: d.settings, stats: d.stats, best: d.best, badges: d.badges }) };
    },
    lepasAkun: function (uid) { L.profile.deleteProfile('akun-' + uid); },
    lepasSemuaAkun: function () { profileIndex.filter(function (p) { return p.akun; }).forEach(function (p) { L.profile.deleteProfile(p.id); }); },

    reset: function () { data = Object.assign(fresh(), { name: data.name, age: data.age, avatar: data.avatar, created: data.created, settings: data.settings }); applyUi(); save(); emit(); }
  };

  applyUi();
  // Tab lain mengubah daftar/profil aktif: muat ulang agar data tidak saling menimpa.
  window.addEventListener('storage', function (e) { if (e.key === INDEX_KEY || e.key === ACTIVE_KEY) location.reload(); });
})(window.Logipop = window.Logipop || {});
