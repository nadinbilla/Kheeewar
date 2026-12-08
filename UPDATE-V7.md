# Kheewar V7 — Avatar Boutique

Pembaruan berbasis V6. Gunakan folder `Kheeewar-main` sebagai proyek Vite yang sama.

## Avatar Studio
- Semua pengguna bebas memilih warna baju, celana, sepatu; Akhwat juga warna kerudung. Tersedia 20 swatch dan pemilih warna bebas. Warna tidak memerlukan koin atau permata.
- Model klasik tersedia gratis. Model tambahan hanya dapat dipakai bila sudah dimiliki. Avatar Studio bisa mengubah karakter dan memakai koleksi yang kompatibel.
- Pemilihan warna tidak mengganti model baju/celana/kerudung yang telah dibeli. Satu aksesori dapat dipakai pada satu waktu; warna setiap model aksesori yang pernah dipakai disimpan terpisah.

## Toko & Inventori
79 entri model unik, termasuk starter dan tanpa aksesori. Akhwat: 64 entri (15 baju, 9 celana, 7 kerudung, 7 tas, 7 kacamata, 6 headset, 6 topi, 6 bunga, tanpa aksesori). Ikhwan: 54 entri (15 baju, 9 celana, 8 rambut, 6 tas, 5 kacamata, 4 headset, 6 topi, tanpa aksesori). Model uniseks dihitung pada kedua katalog, dan cukup dibeli sekali. Bunga/kerudung tidak tersedia bagi Ikhwan. Harga ditetapkan dalam koin/permata virtual. Pratinjau kartu toko menggunakan warna contoh; penggantian warna dilakukan di Studio atau dialog warna aksesori. Setelah membeli, klik Pakai; khusus aksesori bisa klik Pilih warna & pakai. Tidak ada pembayaran nyata.

## Migrasi dari V6
- Kunci penyimpanan progres dan akun lokal tidak diubah; XP, level, saldo, misi dan riwayat tetap ada pada origin/browser yang sama.
- Model pakaian/celana/aksesori yang telah dimiliki dikonversi ke ID model V7. Model rambut/aksesori/model lama yang sudah dikenakan ikut dimigrasi. Warna yang dulunya berbayar sekarang gratis, tanpa pengurangan atau pengembalian saldo. Model lama yang identik digabung (mis. cargo olive dan cargo lilac).
- Penyimpanan tetap lokal; berbeda browser, profil, atau domain tidak otomatis tersinkron. Supabase lama tetap untuk realtime dan peringkat opsional. Tidak ada migrasi SQL baru untuk V7.
- Renderer SVG dan renderer CPU 3D mendukung model baru serta warna sepatu; metadata tampilan disertakan dalam presence realtime. Tampilan 3D merupakan interpretasi dari model SVG, bukan mesh pakaian identik.

## Deploy
Ekstrak ZIP, salin isi folder proyek ke repo yang sudah dipakai (termasuk src, public, scripts dan konfigurasi). Pertahankan environment variable Vercel yang sudah ada. Jalankan `npm install`, `npm test`, `npm run dev` atau `npm run build`.

V5/V6 audio Arab masih memakai generator saat build; MP3 bacaan belum disertakan. Lihat UPDATE-V5.md jika generator gagal. Peta, latar destinasi, musik dan fitur belajar tidak diubah dalam V7.

## Verifikasi
Tes Node: `npm test` (ekonomi, misi, migrasi, filter gender, warna, pembelian, 237 render CPU). Pemeriksaan parser JSX/JS dilakukan. Build Vite lengkap serta pengujian UI di browser belum dilakukan di lingkungan pembuat ZIP (dependensi npm belum tersedia).
