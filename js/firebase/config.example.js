/* CONTOH pengaturan Firebase. Yang dipakai saat coding di komputer adalah js/firebase/config.js
   (sudah ada di komputermu, dan tidak ikut masuk Git karena tercatat di .gitignore).

   Isi config.js dari: Firebase Console > Project settings > General > Your apps > Web app > Config.
   Di Firebase Hosting file ini tidak diperlukan: pengaturannya diambil otomatis dari /__/firebase/init.json

   JANGAN pernah menaruh service account (file JSON berisi "private_key") di folder ini. LogiPop tidak membutuhkannya. */
window.LOGIPOP_FIREBASE = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: '',
  appCheckKey: ''   // boleh kosong. Site key reCAPTCHA Enterprise, jika App Check sudah dinyalakan
};
