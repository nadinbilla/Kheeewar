# Kheewar V13 — Account & Cloud Save

## Sebelum memasang
- Jangan hapus data browser, tabel Supabase, atau project Supabase lama.
- Gunakan alamat production Vercel yang tetap (bukan URL preview unik). LocalStorage V12 hanya tersedia pada browser dan origin tempat pengguna bermain sebelumnya.
- Login V12 bukan autentikasi online; pengguna V12 perlu mendaftarkan email yang sama satu kali di V13 (kecuali sudah memiliki akun email/password Supabase).
- Konfirmasi email harus tetap aktif. Jangan menonaktifkannya untuk menghindari kesulitan pengiriman email.

## 1. Database
Buka project Supabase yang sama untuk chat/call. SQL Editor → New query. Salin seluruh isi `supabase/cloud-save-v13.sql`, lalu Run. Tabel baru `kheewar_saves_v13` menggunakan RLS per ID pengguna; tidak menghapus tabel lain.

## 2. Auth
Authentication → Sign In / Providers → Email: aktifkan Email, sign-up dan Confirm email. URL Configuration → Site URL: masukkan URL production Kheewar (lihat Vercel Settings → Domains); masukkan URL yang sama sebagai Redirect URL. Email konfirmasi akan menggunakan Site URL. Supabase default SMTP hanya mengirim kepada anggota tim project. Untuk pengguna umum, atur Custom SMTP dari penyedia email sendiri melalui Authentication → SMTP Settings; ikuti https://supabase.com/docs/guides/auth/auth-smtp. Uji dengan alamat anggota tim dahulu.

## 3. Vercel & GitHub
Vercel project → Settings → Environment Variables. Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` yang sudah digunakan untuk chat/call masih mengarah ke project yang sama. Gunakan public anon key atau publishable key; jangan gunakan secret/service_role. Nama variabel mengikuti project sebelumnya. Jangan commit file .env berisi kredensial.
Upload isi folder project V13 ke branch main, termasuk `src/lib/cloudSave.js` yang baru; atau gunakan ZIP patch mengikuti struktur folder. Commit, lalu cek Deployments sampai Ready. Redeploy jika variabel lingkungan diubah.

## 4. Migrasi dan uji
Buka alamat production yang sama dengan versi lama, menggunakan browser yang menyimpan progres lama. Daftar sekali dengan email sama dan konfirmasi email, lalu login. Jika belum ada simpanan cloud, konfirmasi impor saat diminta. Jika simpanan cloud sudah ada, cloud menjadi sumber utama. Data lokal dari domain lain, mode incognito, atau browser yang sudah dibersihkan tidak dapat diimpor otomatis. Bila data lama hanya ada pada URL deployment unik, jangan hapus data atau lanjut membuat save cloud sebelum menyelamatkan data lama dari origin itu.
Akun baru tanpa progres lama mulai XP, koin, permata 0. Main, beli item, simpan avatar, tunggu indikator Tersimpan online, lalu logout dan login di perangkat lain dengan email/password yang sama. Cek Table Editor → kheewar_saves_v13: satu baris per pengguna. Jangan edit saldo manual.

## Batasan
- Simpanan cloud adalah snapshot progres dan profil (level dihitung dari XP), bukan riwayat chat/voice call. Hadiah sosial tetap tersimpan dalam progres. Belum ada pemulihan password mandiri di UI.
- Gunakan satu perangkat/tab aktif pada satu waktu. Revision check mencegah snapshot lama menimpa snapshot terbaru. Jika konflik, muat ulang untuk membaca cloud; cadangan perubahan yang konflik disimpan lokal, bukan digabung otomatis. Jika jaringan gagal, tombol Coba simpan lagi tersedia; logout diblokir saat penyimpanan gagal. Tidak dapat menjamin penyimpanan bila browser ditutup sebelum request selesai dan penyimpanan lokal tidak tersedia.
- Ekonomi masih dihitung di client; RLS melindungi akun dari akses akun lain, bukan anti-cheat untuk saldo sendiri.
- Tes unit bawaan, tes writer dengan database tiruan, dan parsing JSX/JS lolos. Belum diuji terhadap Supabase nyata, build Vite lengkap, SMTP atau lintas perangkat. Uji dengan akun percobaan sebelum publikasi.
