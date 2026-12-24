/* DATA PROFIL pemain: nama, avatar, pengaturan suara, statistik, rekor, dan lencana.
   Disimpan di localStorage (tetap ada setelah browser ditutup), berbeda dari L.state yang sessionStorage.
   Tidak bergantung pada halaman mana pun. Pasang setelah js/core/state.js (sebelum profile-hooks.js).

   API:  L.profile.get()                  salinan seluruh data
         L.profile.settings()             { musicVolume, effectVolume, showNotes }
         L.profile.setName(txt) / setAvatar(emoji) / setSetting(key, value)
         L.profile.recordGame(game)       dipanggil otomatis oleh profile-hooks.js saat lagu selesai
         L.profile.reset()
         L.profile.onChange(fn)           -> fungsi untuk berhenti mendengarkan
         L.profile.AVATARS, L.profile.BADGES  (daftar yang bisa diubah di bawah) */
(function (L) {
  'use strict';

  var KEY = 'logipop.profile.v1';
  var DEFAULT_NAME = 'Teman Musik';
  var AVATARS = ['🧒', '👧', '🦁', '🐰', '🐻', '🐼', '🦊', '🐯'];

  /* Daftar lencana. test(data, hasil) dicek tiap lagu selesai. Tambah lencana = tambah satu baris. */
  var BADGES = [
    { id: 'first',      icon: '🎵', name: 'Nada Pertama',  desc: 'Selesaikan 1 lagu',            color: '#fbbf24', test: function (d) { return d.stats.plays >= 1; } },
    { id: 'learner',    icon: '📖', name: 'Murid Rajin',   desc: '3 lagu di Learning Mode',      color: '#3b82f6', test: function (d) { return d.stats.learningPlays >= 3; } },
    { id: 'challenger', icon: '🏆', name: 'Penantang',     desc: 'Selesaikan 1 Challenge',       color: '#f97316', test: function (d) { return d.stats.challengePlays >= 1; } },
    { id: 'star5',      icon: '⭐', name: 'Bintang Lima',  desc: 'Raih 5 bintang',               color: '#f472b6', test: function (d, r) { return r && r.stars === 5; } },
    { id: 'combo10',    icon: '🔥', name: 'Kombo 10',      desc: 'Kombo 10 atau lebih',          color: '#ef4444', test: function (d) { return d.stats.bestCombo >= 10; } },
    { id: 'perfect',    icon: '🎯', name: 'Tepat Sasaran', desc: 'Akurasi 100%',                 color: '#22c55e', test: function (d, r) { return r && r.accuracy >= 100; } },
    { id: 'allround',   icon: '🎹', name: 'Serba Bisa',    desc: 'Main dengan 2 alat musik',     color: '#a855f7', test: function (d) { return Object.keys(d.stats.instruments).length >= 2; } },
    { id: 'collector',  icon: '🎶', name: 'Kolektor Lagu', desc: 'Mainkan 3 lagu berbeda',       color: '#14b8a6', test: function (d) { return Object.keys(d.stats.songs).length >= 3; } }
  ];

  function fresh() {
    return {
      v: 1, name: DEFAULT_NAME, avatar: AVATARS[0], created: Date.now(),
      settings: { musicVolume: 1, effectVolume: 1, showNotes: true },
      stats: { plays: 0, learningPlays: 0, challengePlays: 0, totalScore: 0, bestCombo: 0, songs: {}, instruments: {} },
      best: {},     // 'idLagu:idAlat:mode' -> { score, accuracy, stars, combo, at }
      badges: {}    // idLencana -> waktu didapat
    };
  }

  function clamp01(n, fallback) { n = Number(n); return isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback; }

  function load() {
    var d = fresh();
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (typeof saved.name === 'string' && saved.name.trim()) d.name = saved.name.slice(0, 16);
        if (AVATARS.indexOf(saved.avatar) !== -1) d.avatar = saved.avatar;
        if (saved.created) d.created = saved.created;
        if (saved.settings) {
          d.settings.musicVolume = clamp01(saved.settings.musicVolume, 1);
          d.settings.effectVolume = clamp01(saved.settings.effectVolume, 1);
          d.settings.showNotes = saved.settings.showNotes !== false;
        }
        Object.assign(d.stats, saved.stats || {});
        d.stats.songs = d.stats.songs || {}; d.stats.instruments = d.stats.instruments || {};
        d.best = saved.best || {}; d.badges = saved.badges || {};
      }
    } catch (e) { /* penyimpanan tidak tersedia / rusak: pakai data baru */ }
    return d;
  }

  var data = load();
  var listeners = [];

  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* abaikan */ } }
  function emit() { listeners.slice().forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } }); }
  function applyUi() { if (document.body) document.body.classList.toggle('pref-hide-notes', !data.settings.showNotes); }

  L.profile = {
    AVATARS: AVATARS,
    BADGES: BADGES,
    DEFAULT_NAME: DEFAULT_NAME,

    get: function () { return JSON.parse(JSON.stringify(data)); },
    settings: function () { return Object.assign({}, data.settings); },
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },

    setName: function (txt) {
      data.name = String(txt || '').trim().slice(0, 16) || DEFAULT_NAME;
      save(); emit(); return data.name;
    },
    setAvatar: function (emoji) { if (AVATARS.indexOf(emoji) !== -1) { data.avatar = emoji; save(); emit(); } },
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
      if (won.length && L.toast) L.toast.show('🏅 Lencana baru: ' + won.map(function (b) { return b.name; }).join(', '));
      return won;
    },

    reset: function () { data = fresh(); applyUi(); save(); emit(); }
  };

  applyUi();
})(window.Logipop = window.Logipop || {});
