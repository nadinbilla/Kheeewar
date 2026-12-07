# Update Study Hall — Ruang Kelas 3D Interaktif

Study Hall uses a sharper 3D-rendered classroom background and keeps its chalkboard interaction. The same movement/seat/note pattern is now available in every destination.

## Study Hall features

- **Bergerak:** tombol panah atau WASD menggerakkan avatar di scene.
- **Arah hadap:** bergerak ke kiri/kanan menampilkan sisi avatar; bergerak menuju papan menampilkan tampak belakang; bergerak ke arah kamera menampilkan wajah avatar.
- **Duduk:** pilih salah satu penanda kursi. Avatar berpindah ke kursi, menghadap papan, dan menampilkan pose duduk.
- **Berdiri:** gunakan tombol Berdiri untuk keluar dari kursi.
- **Menulis di papan:** klik papan atau tombol Papan tulis, masukkan materi/kalimat Arab, lalu pilih Tulis di papan.
- **Menghapus papan:** buka editor papan lalu pilih Hapus papan. Perubahan diterima anggota Study Hall yang sedang online.
- **Menulis di kertas:** pilih Kertas catatan, tulis catatan, lalu simpan. Catatan disimpan lokal di browser/profil perangkat.
- **Multiplayer:** posisi, arah hadap, status bergerak, dan kursi avatar dibagikan melalui Supabase Presence. Isi papan disebarkan melalui Broadcast.

## Supabase

Koneksi tetap memakai private channel `destination:study`. Tidak ada tabel baru yang diperlukan. Anonymous Sign-Ins harus aktif; kebijakan Realtime untuk role `authenticated` perlu mengizinkan event Presence dan Broadcast pada topik `destination:%`.

## Visual limitation

Latar kelas adalah gambar 3D-rendered yang tajam. Avatar menggunakan karakter SVG/chibi Kheewar dengan rotasi 2.5D, overlay tampak belakang, animasi langkah, dan pose duduk. Ini belum merupakan model 3D rigged dengan skeletal animation atau fisika WebGL.

## Deploy

1. Ekstrak ZIP.
2. Upload isi folder project ke repository GitHub yang terhubung dengan Vercel.
3. Commit dan push perubahan.
4. Uji Study Hall memakai dua perangkat berbeda dan pastikan keduanya melihat posisi, arah hadap, dan status duduk masing-masing.

Catatan validasi: pemeriksaan sintaks JSX/JavaScript dan referensi aset lokal berhasil. Build produksi belum dapat diuji di lingkungan ini karena `npm install` mengalami timeout saat mengakses package registry.
