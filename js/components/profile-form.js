/* Dialog buat dan ubah profil anak. Pakai: L.profileForm.open() atau open(idProfil). */
(function (L) {
  'use strict';

  function choices(name, list, label, kelas) {
    return list.map(function (v) {
      return '<label class="pf-choice ' + (kelas || '') + '"><input type="radio" name="' + name + '" value="' + v + '"><span>' + label(v) + '</span></label>';
    }).join('');
  }

  function open(id) {
    var P = L.profile;
    if (!id && P.jumlahLokal() >= P.MAX_PROFILES) {
      L.toast.show('Sudah ada 5 profil. Hapus salah satu untuk membuat yang baru.');
      L.router.go('/profile');
      return;
    }
    var current = id && P.listProfiles().find(function (p) { return p.id === id; });
    var d = L.bukaDialog(
      '<form novalidate aria-labelledby="pf-title">' +
        '<h2 id="pf-title">' + (current ? 'Ubah profil' : 'Buat profil') + '</h2>' +
        '<div class="isian"><label for="pf-name">Nama panggilan</label><input id="pf-name" name="kid" maxlength="16" autocomplete="off"></div>' +
        '<fieldset><legend>Umur</legend><div class="pf-row">' + choices('age', P.AGES, function (a) { return a; }) + '</div></fieldset>' +
        '<fieldset><legend>Foto hewan</legend><div class="pf-row">' + choices('avatar', P.AVATARS, function (a) { return L.hewan.muka(a) + '<span class="sr-only">' + L.hewan.NAMA[a] + '</span>'; }, 'pf-choice--foto') + '</div></fieldset>' +
        '<p class="pf-error" role="alert"></p>' +
        '<div class="pf-actions"><button type="button" class="btn btn--ghost btn--sm" data-cancel>Batal</button>' +
        '<button type="submit" class="btn btn--primary btn--sm">' + (current ? 'Simpan' : 'Buat profil') + '</button></div>' +
      '</form>');
    if (!d) return;
    var box = d.box, form = box.querySelector('form'), saved = false;
    form.elements.kid.value = current ? current.name : '';
    if (current && current.age) form.elements.age.value = String(current.age);
    form.elements.avatar.value = current ? current.avatar : P.AVATARS[0];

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
      d.tutup();
      L.toast.show(current ? 'Profil diperbarui.' : 'Selamat datang, ' + input.name.trim() + '!');
      L.router.go('/profile');
    });

    form.elements.kid.focus();
  }

  L.profileForm = { open: open };
})(window.Logipop = window.Logipop || {});
