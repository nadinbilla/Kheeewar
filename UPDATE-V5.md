# Kheewar V5 – Bacaan MP3

V5 memakai V4 sebagai dasar. Peta, avatar, latar Home yang telah diperbaiki, chat, catatan, Supabase, musik, dan semua destinasi tetap.

## Status
- Pemutar menggunakan MP3 statis terlebih dahulu, lalu suara Arab browser (jika tersedia) sebagai cadangan.
- Daftar 32 kalimat dari delapan destinasi ada di `scripts/arabic-lines.json`. Sebanyak 29 objek tampil di ruang; tiga objek Study Hall tetap disembunyikan seperti sebelumnya.
- ZIP sumber ini belum berisi 32 MP3: akses internet ke penyedia suara tidak tersedia saat ZIP dibuat. Tidak ada MP3 kosong atau palsu.
- Sintesis memakai layanan online Microsoft Edge melalui library pihak ketiga `edge-tts` tanpa API key. Layanan dapat membatasi akses; pengucapan hasil sintesis perlu diperiksa sebelum digunakan sebagai materi pelajaran.

## GitHub + Vercel
1. Ekstrak ZIP. Upload/replace isi folder `Kheeewar-main` ke root repo yang sudah ada (termasuk `scripts`, `src` dan `public`). Jangan hapus environment variables Supabase yang lama.
2. Deploy seperti biasa. `npm run build` menjalankan pembuat MP3 otomatis ketika `VERCEL` tersedia. Periksa Build Logs: jika ada `32/32 MP3 present`, semua aset sudah dibuat. Jika generator gagal, website tetap bisa dibuild; audio memerlukan langkah cadangan berikut.
3. Cadangan tanpa Supabase: pastikan `.github/workflows/arabic-audio.yml` juga ada di GitHub. Buka Actions > Generate Arabic MP3 > Run workflow. Setelah sukses, download artifact `kheewar-arabic-mp3`, ekstrak file MP3 ke `public/audio/arabic/` dan commit/push ulang supaya Vercel redeploy. Alternatif: jalankan `npm run audio:generate` di komputer yang memiliki Python dan internet, lalu upload folder MP3 yang sama ke GitHub.
4. Klik bulatan pink di Home > Tanaman > Dengarkan bacaan. Uji juga di perangkat yang tidak memiliki suara Arab. Backsound akan meredup saat audio dibaca.

Tidak perlu tabel, policy, API key, atau pengaturan Supabase baru. Jika Vercel memakai Build Command khusus, pastikan `npm run build` dijalankan agar prebuild aktif.
