# Update Study Hall — Ruang Kelas 3D Interaktif

Update ini mengubah tampilan Study Hall menjadi ruang kelas bergaya 3D render dan menambahkan interaksi kelas.

## Fitur

- **Bergerak:** gunakan tombol panah atau WASD untuk menggerakkan avatar di area kelas.
- **Duduk:** klik salah satu penanda kursi di atas bangku. Avatar berpindah ke posisi duduk; klik tombol **Berdiri** untuk bangun.
- **Menulis di papan:** klik hotspot papan atau tombol **Papan tulis**, tulis materi/kalimat, lalu pilih **Tulis di papan**.
- **Menghapus papan:** buka editor papan lalu pilih **Hapus papan**. Perubahan dikirim ke anggota Study Hall yang sedang online.
- **Menulis di kertas:** pilih **Kertas catatan**, tulis catatan, lalu pilih **Simpan catatan**. Catatan disimpan secara lokal di browser/profil perangkat tersebut.
- **Multiplayer:** posisi avatar dan status duduk disimpan di Supabase Presence. Isi papan disebarkan melalui Supabase Broadcast dan juga dicatat di localStorage browser.

## Supabase

Kode menggunakan channel privat `destination:study`. File `supabase/realtime-policies.sql` yang sudah ada mengizinkan role `authenticated` membaca dan mengirim event pada topik `destination:%`, sehingga event `classroom-action` memakai kebijakan yang sama. Anonymous Sign-Ins tetap harus diaktifkan di Supabase Authentication.

## Deploy

1. Ekstrak ZIP dan unggah perubahan ke repository GitHub Kheewar dengan struktur folder yang sama.
2. Commit dan push ke branch yang terhubung dengan Vercel.
3. Jalankan deployment baru di Vercel.
4. Uji Study Hall memakai dua perangkat/browser yang berbeda. Masuk ke Study Hall di kedua perangkat, lalu coba gerak, duduk, menulis, dan menghapus papan.

Catatan: artwork kelas adalah latar 3D-rendered dengan avatar dan elemen interaktif di atasnya. Ini belum menjadi simulasi WebGL penuh dengan model 3D yang dapat diputar bebas atau collision fisika. Tulisan papan tersinkron untuk anggota yang sedang online; catatan kertas tetap pribadi per browser/profil.
