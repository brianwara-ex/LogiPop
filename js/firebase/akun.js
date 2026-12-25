/* AKUN USERNAME (tanpa email) memakai Firebase Authentication + Cloud Firestore.

   Yang disimpan di mana:
   - Kata sandi : hanya di Firebase Authentication, dalam bentuk acak (hash). Tidak pernah ditulis ke Firestore atau localStorage.
   - Token masuk: dibuat dan diperbarui sendiri oleh Firebase SDK di browser anak. Tidak ada token yang ditulis di kode ini.
   - Username, foto hewan, dan progres: Firestore, dokumen users/{uid}. Siapa boleh membaca diatur firestore.rules.
   - Pengaturan project: js/firebase/config.js (tidak masuk Git), atau otomatis di Firebase Hosting.

   Firebase hanya diunduh saat dibutuhkan, jadi tamu tidak memuatnya sama sekali.
   L.akun: aktif() daftar() masuk() keluar() gantiSandi() hapus() onChange() periksa() */
(function (L) {
  'use strict';
  var CDN = 'https://www.gstatic.com/firebasejs/13.5.1/';
  var INGAT = 'logipop.akun.v1';          // tanda bahwa browser ini pernah masuk (isinya bukan token)
  var LOKAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  var alat = null, kini = null, pendengar = [], jeda = 0, tersimpan = '', dibuat = null;

  function galat(pesan) { var e = new Error(pesan); e.ramah = true; return e; }
  function kabari() { pendengar.slice().forEach(function (f) { try { f(kini); } catch (e) { console.error(e); } }); }

  /* ---------- Menyalakan Firebase ---------- */
  function muatConfig() {
    return new Promise(function (ya) {
      if (window.LOGIPOP_FIREBASE) return ya();
      var s = document.createElement('script');
      s.src = 'js/firebase/config.js'; s.onload = s.onerror = ya; document.head.appendChild(s);
    }).then(function () { return window.LOGIPOP_FIREBASE; });
  }
  function ambilConfig() {
    if (LOKAL) return muatConfig();
    return fetch('/__/firebase/init.json').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).catch(muatConfig);
  }
  function nyalakan() {
    if (alat) return alat;
    alat = ambilConfig().then(function (c) {
      if (!c || !c.apiKey || !c.projectId || !c.appId) throw galat('Akun belum bisa dipakai karena Firebase belum disiapkan. Kamu tetap bisa main sebagai tamu.');
      return Promise.all(['app', 'auth', 'firestore-lite'].concat(c.appCheckKey ? 'app-check' : []).map(function (n) { return import(CDN + 'firebase-' + n + '.js'); })).then(function (m) {
        var app = m[0].initializeApp({ apiKey: c.apiKey, authDomain: c.authDomain, projectId: c.projectId, appId: c.appId });
        if (m[3]) m[3].initializeAppCheck(app, { provider: new m[3].ReCaptchaEnterpriseProvider(c.appCheckKey), isTokenAutoRefreshEnabled: true });
        return { A: m[1], F: m[2], auth: m[1].getAuth(app), db: m[2].getFirestore(app), domain: c.projectId + '.firebaseapp.com' };
      });
    });
    alat.catch(function () { alat = null; });     // boleh dicoba lagi
    return alat;
  }
  // Firebase Auth meminta bentuk email. Username dijadikan alamat internal yang tidak punya kotak surat.
  function alamat(s, username) { return username + '@' + s.domain; }

  /* ---------- Aturan isian ---------- */
  var MUDAH = ['12345678', '123456789', 'password', 'katasandi', 'qwertyui', '11111111', '00000000', 'abcdefgh', 'logipop1', 'sayangku'];
  function rapikan(u) { return String(u || '').trim().toLowerCase(); }
  function periksa(d) {        // d = { username, sandi, ulang, izin }. Mengembalikan { field, message } atau null
    var u = rapikan(d.username), s = String(d.sandi || '');
    if (!u) return { field: 'username', message: 'Tulis dulu username-nya.' };
    if (!/^[a-z0-9_]{3,20}$/.test(u)) return { field: 'username', message: 'Pakai 3 sampai 20 huruf, angka, atau garis bawah, tanpa spasi.' };
    if (s.length < 8) return { field: 'sandi', message: 'Kata sandi minimal 8 huruf atau angka.' };
    if (s.toLowerCase().indexOf(u) !== -1 || MUDAH.indexOf(s.toLowerCase()) !== -1) return { field: 'sandi', message: 'Kata sandi ini terlalu mudah ditebak. Coba yang lain.' };
    if (s !== d.ulang) return { field: 'ulang', message: 'Kedua kata sandi belum sama.' };
    if (!d.izin) return { field: 'izin', message: 'Minta orang tua mencentang izinnya dulu.' };
    return null;
  }
  function terjemah(e) {
    if (e && e.ramah) return e;
    var k = (e && e.code) || '';
    var PESAN = {
      'auth/email-already-in-use': 'Username ini sudah dipakai. Coba yang lain, ya.',
      'auth/invalid-credential': 'Username atau kata sandi belum cocok.', 'auth/wrong-password': 'Username atau kata sandi belum cocok.', 'auth/user-not-found': 'Username atau kata sandi belum cocok.', 'auth/invalid-email': 'Username atau kata sandi belum cocok.',
      'auth/user-disabled': 'Akun ini sedang dinonaktifkan.', 'auth/weak-password': 'Kata sandi ini terlalu mudah ditebak. Coba yang lain.',
      'auth/too-many-requests': 'Terlalu sering mencoba. Tunggu beberapa menit, lalu coba lagi.',
      'auth/network-request-failed': 'Internetnya sedang terputus. Coba lagi nanti.',
      'auth/operation-not-allowed': 'Login username belum dinyalakan di Firebase (Authentication > Email/Password).',
      'auth/configuration-not-found': 'Login username belum dinyalakan di Firebase (Authentication > Email/Password).',
      'permission-denied': 'Database belum mengizinkan akun ini. Pasang isi firestore.rules di Firebase (Firestore > Rules).'
    };
    if (!PESAN[k]) console.warn('Akun:', k || (e && e.message));
    return galat(PESAN[k] || (navigator.onLine === false ? PESAN['auth/network-request-failed'] : 'Ada kendala. Coba lagi sebentar lagi.'));
  }
  function jalankan(fn) { return nyalakan().then(fn).catch(function (e) { throw terjemah(e); }); }

  /* ---------- Data di Firestore ---------- */
  function dok(s, uid) { return s.F.doc(s.db, 'users', uid); }
  function tulis(s) {
    var isi = L.profile.eksporAkun(kini.uid);
    if (!isi) return Promise.resolve();
    var data = { username: kini.username, avatar: isi.avatar, progres: isi.progres, izinOrangTua: true, dibuat: dibuat || s.F.serverTimestamp(), diubah: s.F.serverTimestamp() };
    return s.F.setDoc(dok(s, kini.uid), data).then(function () { tersimpan = isi.avatar + isi.progres; });
  }
  function pasang(s, user, awal) {     // awal = { avatar } saat baru mendaftar
    var username = user.email.split('@')[0];
    return s.F.getDoc(dok(s, user.uid)).then(function (d) {
      var jauh = d.exists() ? d.data() : null;
      dibuat = jauh ? jauh.dibuat : null;
      L.profile.pasangAkun(user.uid, username, jauh ? { avatar: jauh.avatar, progres: jauh.progres } : { avatar: awal && awal.avatar });
      kini = { uid: user.uid, username: username };
      try { localStorage.setItem(INGAT, '1'); } catch (e) { /* mode privat */ }
      tersimpan = jauh ? jauh.avatar + jauh.progres : '';
      kabari();
      if (jauh) return null;
      return tulis(s).then(function () { return s.F.getDoc(dok(s, user.uid)); }).then(function (b) { dibuat = b.data().dibuat; });
    });
  }
  function simpan() {
    clearTimeout(jeda); jeda = 0;
    if (!kini) return Promise.resolve();
    var isi = L.profile.eksporAkun(kini.uid);
    if (!isi || isi.avatar + isi.progres === tersimpan) return Promise.resolve();
    return nyalakan().then(tulis).catch(function (e) { console.warn('Progres belum tersimpan ke akun:', e.code || e.message); });
  }
  function lepas() {
    clearTimeout(jeda); jeda = 0;
    if (kini) L.profile.lepasAkun(kini.uid);      // bersihkan jejak di komputer bersama
    kini = null; dibuat = null; tersimpan = '';
    try { localStorage.removeItem(INGAT); } catch (e) { /* abaikan */ }
    kabari();
  }

  L.akun = {
    aktif: function () { return kini; },
    onChange: function (f) { pendengar.push(f); return function () { pendengar = pendengar.filter(function (x) { return x !== f; }); }; },
    periksa: periksa,
    daftar: function (d) {
      var salah = periksa(d); if (salah) return Promise.reject(galat(salah.message));
      return jalankan(function (s) {
        return s.A.setPersistence(s.auth, s.A.browserLocalPersistence)
          .then(function () { return s.A.createUserWithEmailAndPassword(s.auth, alamat(s, rapikan(d.username)), d.sandi); })
          .then(function (r) { return pasang(s, r.user, { avatar: d.avatar }); });
      });
    },
    masuk: function (d) {
      var u = rapikan(d.username);
      if (!u || !d.sandi) return Promise.reject(galat('Isi username dan kata sandinya dulu.'));
      if (!/^[a-z0-9_]{3,20}$/.test(u)) return Promise.reject(galat('Username atau kata sandi belum cocok.'));
      return jalankan(function (s) {
        return s.A.setPersistence(s.auth, d.ingat ? s.A.browserLocalPersistence : s.A.browserSessionPersistence)
          .then(function () { return s.A.signInWithEmailAndPassword(s.auth, alamat(s, u), d.sandi); })
          .then(function (r) { return pasang(s, r.user); });
      });
    },
    keluar: function () { return simpan().then(function () { return jalankan(function (s) { return s.A.signOut(s.auth); }); }).then(lepas); },
    gantiSandi: function (lama, baru, ulang) {
      if (!kini) return Promise.reject(galat('Masuk dulu, ya.'));
      var salah = periksa({ username: kini.username, sandi: baru, ulang: ulang, izin: true });
      if (salah) return Promise.reject(galat(salah.message));
      return jalankan(function (s) {
        var u = s.auth.currentUser;
        return s.A.reauthenticateWithCredential(u, s.A.EmailAuthProvider.credential(u.email, lama)).then(function () { return s.A.updatePassword(u, baru); });
      });
    },
    hapus: function (sandi) {
      if (!kini) return Promise.reject(galat('Masuk dulu, ya.'));
      return jalankan(function (s) {
        var u = s.auth.currentUser;
        return s.A.reauthenticateWithCredential(u, s.A.EmailAuthProvider.credential(u.email, sandi))
          .then(function () { return s.F.deleteDoc(dok(s, u.uid)); }).then(function () { return s.A.deleteUser(u); });
      }).then(lepas);
    }
  };

  // Simpan otomatis beberapa detik setelah progres berubah, dan saat tab ditinggalkan
  L.profile.onChange(function () { if (kini) { clearTimeout(jeda); jeda = setTimeout(simpan, 2500); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden && jeda) simpan(); });

  // Pernah masuk di browser ini: pulihkan tanpa mengetik ulang
  var ingat = null; try { ingat = localStorage.getItem(INGAT); } catch (e) { /* mode privat */ }
  if (ingat) jalankan(function (s) {
    return s.auth.authStateReady().then(function () { return s.auth.currentUser ? pasang(s, s.auth.currentUser) : L.profile.lepasSemuaAkun() || lepas(); });
  }).catch(function (e) { console.warn(e.message); });
})(window.Logipop = window.Logipop || {});
