# Kheewar V10 — Quiz Adventure & Plaza

Pembaruan langsung dari V9. Gunakan seluruh isi folder Kheeewar-main sebagai pembaruan repository yang sama. Tidak perlu menghapus database atau localStorage. Progres dan koleksi menggunakan storage key yang sama seperti V9.

## Arena kuis (Beranda → Misi → Buka arena kuis)
- 48 kalimat latihan baru (6 per destinasi), langsung tersedia bahkan untuk akun baru. Empat variasi per kalimat: arti, pilih kalimat Arab, lengkapi kata, dan pilih urutan kata sesuai model latihan.
- Empat variasi hotspot dari V9 tetap tersedia setelah hotspot ditemukan: arti, pilih kalimat Arab, ingat objek, ingat destinasi. Total 192 soal langsung terbuka, hingga 328 soal dengan seluruh 34 hotspot aktif ditemukan. Setiap sesi hingga 10 soal, acak, 4 pilihan jawaban, tanpa pengulangan ID dalam sesi, filter destinasi dan jenis latihan, penjelasan setelah menjawab, dan hasil sesi.
- Soal baru yang benar memberi 10 XP dan 5 koin. Hadiah dasar sekali per kombinasi kalimat dan variasi. Riwayat V8/V9 tidak dihapus; hadiah arti kalimat yang sudah diterima sejak V8 tidak diberi ulang.
- Combo dari jawaban benar pada soal berbeda hari ini (termasuk soal lama): 3 = 15 XP/10 koin; 5 = 25 XP/20 koin; 10 = 50 XP/40 koin/1 permata. Salah menjawab atau hari baru mereset combo. Setiap ambang maksimal sekali per hari.
- Streak dari setidaknya satu jawaban benar per hari: 3 hari = 30 XP/25 koin/1 permata; 7 hari = 100 XP/75 koin/3 permata; 14 hari = 150 XP/100 koin/5 permata; 30 hari = 250 XP/200 koin/10 permata. Hari terlewat mereset streak; hari mengikuti tanggal lokal browser. Streak dimulai saat latihan pertama di V10, bukan direkonstruksi dari histori V9. Bonus level lama tetap berlaku.
- Popup hadiah tengah layar untuk hadiah baru dan bonus, antrian tetap dipertahankan; X menutup tanpa menghapus hadiah. Ringkasan skor sesi tidak memberi hadiah ganda.

## Plaza
- Gambar Plaza V9 yang berdiri sendiri dipertahankan; koordinat hotspot dan bangku disesuaikan dengan ilustrasi tersebut.
- Delapan hotspot: air mancur, bangku, bendera, gerbang, lentera, bunga, kios buku, payung. Tiga posisi duduk. Lima kalimat baru masuk manifest MP3. Peta beranda tidak disentuh.
- Misi Plaza menghitung delapan objek sekarang. Jika sudah diklaim di V9, hadiah misi lama tidak diberikan ulang. Hotspot baru masih dapat memberi XP/koin sendiri.
- Audio masih mengikuti V5: 37 file dalam manifest, belum disertakan sebagai MP3 hasil sintesis. Vercel mencoba generator saat build; jika gagal, jalankan GitHub Actions (UPDATE-V5.md). Suara Arab bawaan browser sebagai cadangan jika tersedia.

## Pengujian dan batasan
`npm test` mencakup bank soal, pilihan unik, XP, pengulangan, combo, streak, migrasi, manifest audio dan tes lama. Progres lokal tetap bukan sistem anti-cheat server; Supabase tidak perlu perubahan untuk fitur V10. Build Vite, uji antarmuka langsung dan generasi audio membutuhkan lingkungan dengan dependensi/internet yang tersedia. Latihan urutan kata menilai kecocokan dengan model yang disediakan, bukan seluruh kemungkinan susunan Arab yang gramatikal.
