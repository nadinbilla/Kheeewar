# Kheewar V6 — Adventure & Boutique

Versi ini berasal dari V5 (Vite). Peta, rute, delapan latar ruangan, avatar 3D, catatan, papan tulis, chat dan musik tetap menggunakan aset/fitur sebelumnya.

## Pasang
1. Ekstrak ZIP dan unggah **isi** folder `Kheeewar-main` ke repository GitHub yang sama, termasuk folder `src`, `public`, `scripts`, `.github` dan `supabase`. Jangan membuat folder proyek bersarang. Jangan hapus environment variable Vercel yang sudah digunakan.
2. Vercel: Framework Vite, `npm install`, `npm run build`, output `dist` (sudah di `vercel.json`).
3. Lokal: `npm install`, `npm run dev`. Tes logika tanpa instalasi: `node tests/progression.test.mjs`.

## Ekonomi dan misi
- Akun baru mulai Level 1, 0 XP, 0 koin dan 0 permata. Empat barang starter (Rose pink, Denim blue, Hijab Navy, Tanpa aksesori) gratis. Profil lama mempertahankan pakaian yang sedang dipakai, bukan saldo contoh yang tertanam di gambar peta.
- Kunjungan pertama per destinasi: 20 XP + 15 koin. Objek baru: 5 XP + 5 koin. Bacaan yang selesai diputar: 10 XP + 5 koin. Jawaban benar pertama per soal: 10 XP + 5 koin. Hadiah ini tidak berulang untuk objek/tempat/soal yang sama.
- Misi harian: check-in (10 XP/10 koin), 2 destinasi, 3 objek, 2 soal benar (masing-masing 30 XP/30 koin). Klaim bonus semua misi: 100 XP, 100 koin, 3 permata. Reset mengikuti tanggal lokal browser. Misi destinasi: semua objek interaktif di tempat tersebut, lalu klaim 50 XP, 60 koin, 1 permata. Objek yang tidak tampil (jam, pesawat kertas, tas di Study Hall) tidak dihitung.
- Level 2: 200 XP, level 3: 400, level 4: 700, level 5: 1100, level 6: 1600, level 7: 2300. Level berlanjut setelah itu. Tiap kenaikan level: 100 koin + 5 permata. Popup untuk level dan klaim misi, toast untuk aktivitas kecil.
- Toko: 40 pilihan, termasuk barang starter, warna/model baju, celana, hijab dan aksesori. Beli dengan saldo virtual, bukan pembayaran nyata. Barang dibeli sekali; pakai melalui Inventori atau Avatar Studio. Model pakaian/celana baru memiliki detail SVG dan 3D. Warna aksesori dan model rambut tetap tersedia gratis di Studio.
- Notifikasi menampilkan riwayat hadiah. Peringkat lokal mengurutkan XP akun yang pernah menggunakan browser ini, tanpa akun palsu.

## Penyimpanan dan peringkat global (opsional)
Progres, saldo, inventori dan profil demo tersimpan di localStorage per email pada browser yang sama. Logout tidak menghapus progres; masuk lagi dengan profil yang sama. Ini bukan autentikasi akun server (kata sandi pada formulir lama hanya divalidasi format). Jangan gunakan kata sandi asli. Data dapat hilang saat cache/site data dihapus, tidak otomatis tersinkron ke perangkat lain, dan skor lokal dapat dimodifikasi oleh pengguna. Mode lokal tidak perlu konfigurasi Supabase tambahan.

Untuk **peringkat komunitas**: buka Supabase SQL Editor, jalankan `supabase/leaderboard-v6.sql` sekali. Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sudah terpasang di Vercel, dan anonymous sign-in diaktifkan seperti fitur ruang realtime sebelumnya. Jangan gunakan service-role key di frontend. Deploy ulang jika mengubah env. Di menu Peringkat pilih **Publikasikan & lihat peringkat global** untuk mengirim nama panggilan dan XP (tanpa email) dan melihat 50 skor teratas. Tombol dapat diulang untuk memperbarui skor. RLS membatasi penulisan pada pemilik sesi, tetapi XP masih berasal dari klien, sehingga ini bukan kompetisi anti-cheat atau sinkronisasi progres lintas perangkat. Untuk produksi dengan akun sungguhan, perlu Supabase Auth dan perhitungan XP server-side.

## Audio Arab
Sistem V5 dipertahankan: generator MP3 dan fallback suara Arab browser. ZIP ini belum membawa MP3 bacaan yang dihasilkan. Ikuti `UPDATE-V5.md`; jika build Vercel tidak menghasilkan MP3, jalankan workflow GitHub Actions lalu unggah 32 file hasil generate ke `public/audio/arabic/`. XP mendengarkan hanya diberikan ketika audio selesai, bukan ketika gagal dimuat.

## Validasi
Tes unit logika ekonomi, level, hadiah anti-duplikasi, pembelian, progres misi, pemisahan profil dan peringkat lokal dilakukan menggunakan Node. Sintaks JSX/JS diperiksa menggunakan TypeScript transpileModule. Build Vite penuh dan uji interaksi browser/Supabase belum dijalankan karena dependensi tidak tersedia di lingkungan pembuatan. Peringkat global belum diuji pada proyek Supabase Anda.
