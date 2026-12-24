/* Modal "Create Your Profile" / edit profil. Pakai: L.profileForm.open() atau open(idProfil). */
(function (L) {
  'use strict';

  function choices(name, list, label) {
    return list.map(function (v) {
      return '<label class="pf-choice"><input type="radio" name="' + name + '" value="' + v + '"><span>' + label(v) + '</span></label>';
    }).join('');
  }

  function open(id) {
    var P = L.profile;
    if (document.querySelector('.pf')) return;   // cegah modal ganda
    if (!id && P.listProfiles().length >= P.MAX_PROFILES) {
      L.toast.show('Sudah ada 5 profil. Hapus salah satu untuk membuat yang baru.');
      L.router.go('/profile');
      return;
    }
    var current = id && P.listProfiles().find(function (p) { return p.id === id; });
    var box = document.createElement('dialog');
    box.className = 'pf';
    box.setAttribute('aria-labelledby', 'pf-title');
    box.innerHTML =
      '<form novalidate>' +
        '<h2 id="pf-title">' + (current ? 'Edit Profile' : 'Create Your Profile') + '</h2>' +
        '<label class="pf-label" for="pf-name">Nama anak</label>' +
        '<input id="pf-name" class="p-input" name="kid" maxlength="16" autocomplete="off">' +
        '<fieldset><legend>Umur</legend><div class="pf-row">' + choices('age', P.AGES, function (a) { return a + ' tahun'; }) + '</div></fieldset>' +
        '<fieldset><legend>Avatar</legend><div class="pf-row">' + choices('avatar', P.AVATARS, String) + '</div></fieldset>' +
        '<p class="pf-error" role="alert"></p>' +
        '<div class="pf-actions"><button type="button" class="btn btn--ghost" data-cancel>Batal</button>' +
        '<button type="submit" class="btn btn--primary">' + (current ? 'Simpan Perubahan' : 'Create Profile') + '</button></div>' +
      '</form>';
    document.body.appendChild(box);

    var form = box.querySelector('form'), saved = false;
    form.elements.kid.value = current ? current.name : '';
    if (current && current.age) form.elements.age.value = String(current.age);
    form.elements.avatar.value = current ? current.avatar : P.AVATARS[0];

    function close() {
      window.removeEventListener('hashchange', close);
      if (box.open) box.close();
      box.remove();
    }
    window.addEventListener('hashchange', close);
    box.addEventListener('close', close);
    box.querySelector('[data-cancel]').addEventListener('click', close);
    // Agar mengetik nama tidak ikut membunyikan piano/drum atau menjeda permainan.
    ['keydown', 'keyup'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (saved) return;   // klik berkali-kali tidak membuat duplikat
      var input = { name: form.elements.kid.value, age: form.elements.age.value, avatar: form.elements.avatar.value };
      var result = current ? P.updateProfile(current.id, input) : P.createProfile(input);
      if (!result.ok) {
        box.querySelector('.pf-error').textContent = result.message;
        if (result.field === 'name') form.elements.kid.focus();
        return;
      }
      saved = true;
      close();
      L.toast.show(current ? 'Profil diperbarui.' : 'Selamat datang, ' + input.name.trim() + '!');
      L.router.go('/profile');
    });

    box.showModal();
    form.elements.kid.focus();
  }

  L.profileForm = { open: open };
})(window.Logipop = window.Logipop || {});
