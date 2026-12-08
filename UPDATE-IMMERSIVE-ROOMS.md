# Kheewar — Immersive Rooms v2

Pembaruan ini menggunakan proyek Vite React asli yang kamu unggah. Peta beranda, aset peta, menu, jalur perjalanan, login demo, Avatar Studio, dan konfigurasi Supabase/Vercel tetap dipertahankan. Perubahan visual hanya untuk ruang destinasi; di beranda hanya ditambah kontrol musik.

## Isi pembaruan
- Semua 8 ruangan memakai aset latar asli yang dioptimalkan ke ukuran 1600 × 900, rasio 16:9; detail awal bervariasi sesuai resolusi sumber. Plaza masih menggunakan perspektif ilustrasi lama (pandangan lebih tinggi), bukan model 3D lingkungan baru.
- Avatar baru: renderer Canvas 3D berbasis geometri ellipsoid dan depth buffer, tanpa paket tambahan. Tampak depan, belakang, samping, putaran halus, kaki dan tangan bergerak, pose duduk, warna dan aksesori profil. Avatar di peta/Avatar Studio tidak diubah. Ruangan merupakan 2.5D: latar ilustrasi statis + avatar 3D, bukan dunia 3D bebas kamera; tidak ada collision detection penuh dengan furnitur.
- Titik interaksi, kursi, catatan, papan tulis Study Hall, kontrol panah/WASD, panel teman dan chat yang dapat dibuka, dan panggilan realtime asli tetap ada. Posisi beberapa kursi dan hotspot disesuaikan dengan latar. Chat dan panggilan realtime memerlukan konfigurasi Supabase yang sama dengan versi lama. Data lokal yang sudah ada tetap memakai key semula.
- Musik orisinal: `public/audio/world.mp3` untuk beranda, `public/audio/room.mp3` untuk destinasi, pengulangan, volume, tombol on/off, dan merendahkan volume ketika panggilan/dikte. Browser dapat memblokir autoplay; klik tombol musik atau berinteraksi dengan halaman. Tidak ada lagu game pihak ketiga.

## Jalankan lokal
1. Ekstrak ZIP dan masuk ke direktori `Kheeewar-main` (yang berisi `package.json`).
2. Jalankan `npm install` lalu `npm run dev`.
3. Buka alamat localhost yang ditampilkan Vite. Jangan buka index.html langsung.
4. Untuk build produksi: `npm run build`, kemudian `npm run preview` untuk menguji.

## GitHub / Vercel
Unggah isi direktori `Kheeewar-main` ke root repository yang sama. Jangan mengunggah ZIP sebagai pengganti source. Vercel: framework Vite, build `npm run build`, output `dist`. Pertahankan environment variables Supabase dari deployment sebelumnya. ZIP tidak mengandung node_modules atau rahasia environment. Tidak ada deployment GitHub/Vercel yang dijalankan dari sini.

## Pemeriksaan
- Parser TypeScript untuk seluruh JSX/JS baru dan file utama: lulus tanpa kesalahan sintaks.
- Renderer Canvas diuji secara terpisah untuk dua tipe karakter, tampak depan/samping/belakang dan duduk; hasil render diperiksa visual.
- Semua 8 gambar dan 2 file audio lokal tersedia.
- Aset dan komponen peta beranda dibandingkan dengan ZIP sumber.
- Build Vite dan pengujian website lengkap tidak dapat dilakukan di lingkungan pembuat ZIP: akses npm terhambat (EAI_AGAIN) dan dependensi proyek belum terpasang. Uji ulang di komputer atau Vercel setelah npm install.
