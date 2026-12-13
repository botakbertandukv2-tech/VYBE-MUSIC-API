VYBE MUSIC 2.0 — BACKEND JAMENDO (NODE.JS 24)

PENTING:
- Backend ini hanya memerlukan JAMENDO_CLIENT_ID.
- Client Secret Jamendo tidak diperlukan untuk endpoint yang digunakan aplikasi ini. Jangan masukkan atau bagikan Client Secret.

LANGKAH PTERODACTYL:
1. Upload ZIP ini ke folder utama server dan pilih Unarchive/Extract.
2. Pastikan package.json, server.js, dan .env berada langsung di folder utama server (bukan di dalam folder bertingkat).
3. Buka file .env, isi nilai setelah JAMENDO_CLIENT_ID= dengan Client ID Jamendo milikmu. Jangan beri tanda kutip.
4. Simpan file .env.
5. Jalankan server. Jika panel menyediakan Console command saat server berjalan, jalankan `npm install` hanya jika dependencies belum terpasang. Jika server langsung menjalankan startup command, pastikan startup command adalah `npm start`.
6. Buka alamat server yang diberikan panel ditambah /health untuk memeriksa status. Field configured harus bernilai true.

CONTOH .env:
JAMENDO_CLIENT_ID=client_id_kamu

Jangan mengunggah file .env ke repositori publik atau membagikan isinya.
