# Kheewar V8 — Social & Conversation Rewards

Upgrade dari V7. Ganti isi repository dengan isi folder proyek ZIP, termasuk `src/lib/socialRewards.js`. Peta, koleksi avatar, aset destinasi, konfigurasi audio V5 dan data lokal V6/V7 tidak dihapus. Key localStorage progres tetap `kheewar-progress-v6`.

## Hadiah
- 5 pasangan pesan berbeda (pesan sendiri terkirim ke kanal realtime dan kemudian mendapat respons dari anggota online yang sama): 15 XP, 10 koin.
- 3 pasangan pesan yang keduanya mengandung huruf Arab: 20 XP, 15 koin. Ini deteksi aksara, bukan penilaian kemampuan bahasa.
- Panggilan WebRTC: 1 menit = 10 XP/5 koin; 5 menit = 30 XP/25 koin; 10 menit = 50 XP/40 koin/1 permata; 30 menit = 100 XP/75 koin/2 permata. Hadiah bertingkat kumulatif, setiap ambang sekali per hari per profil. Hanya segmen connectionState connected dihitung; putus koneksi menghentikan hitungan. Hadiah diselesaikan saat panggilan berakhir atau keluar ruangan. Tidak merekam atau menilai isi suara.
- Misi sosial opsional: 5 chat berbalas + voice call 5 menit, lalu klaim 50 XP, 50 koin, 1 permata di Misi. Bonus 4 misi harian utama tidak mensyaratkan misi sosial.
- Level naik tetap memberi 100 koin/5 permata per level. Semua reward baru tampil dalam modal tengah dengan X atau tombol lanjut; reward beruntun masuk antrean. Penutupan modal tidak memengaruhi saldo. Riwayat menampilkan XP, koin, permata.

## Konfigurasi
Tidak ada tabel atau konfigurasi Supabase tambahan. Chat/call tetap membutuhkan konfigurasi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY, anonymous sign-in dan kebijakan Realtime yang sudah digunakan V7, plus HTTPS dan izin mikrofon. WebRTC menggunakan STUN sebelumnya; koneksi di sebagian jaringan mungkin membutuhkan TURN (belum disediakan). Uji dengan dua browser/profil terpisah di destinasi yang sama, bukan dua tab yang berbagi identitas Supabase.

## Batasan
Progres dan hadiah tersimpan lokal per profil; bukan transaksi server atau anti-cheat kuat. Pengguna dapat memanipulasi penyimpanan/jam lokal. Chat adalah ruang publik, bukan DM: respons diperkirakan dari pesan berikutnya yang memenuhi syarat, bukan verifikasi hubungan balasan. Pesan berulang dan interval kurang dari 3 detik tidak dihitung; pasangan belum selesai kedaluwarsa 5 menit. Hitungan pasangan chat sementara berlaku selama satu kunjungan ruangan; hadiah yang sudah tercatat tetap tersimpan. Hadiah harian memakai tanggal lokal saat pencapaian dicatat. Panggilan perlu diakhiri secara normal untuk menjamin penyimpanan; menutup tab mendadak dapat kehilangan hadiah yang belum diselesaikan. Panggilan tersambung tidak membuktikan bahwa kedua peserta aktif berbicara. Audio Arab tetap menggunakan sistem generator V5.

## Pengujian
`npm test` menguji progres, katalog, render CPU, dan reward sosial. Sintaks JSX diperiksa menggunakan TypeScript transpileModule. Build Vite penuh, tampilan browser dan panggilan realtime antarperangkat belum diuji di lingkungan pembuatan ZIP. Setelah deploy, uji akun baru, saldo setelah popup ditutup, chat berbalas, panggilan 1/5 menit dan putus koneksi, misi sosial, dan pengulangan reward pada hari yang sama.
