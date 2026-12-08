# Kheewar V4 — audio hotspot & Home

- Semua hotspot pink memakai popup kalimat Arab, terjemahan, tombol Dengarkan bacaan/Hentikan bacaan dan Gunakan kalimat.
- Suara menggunakan Web Speech API dengan pilihan voice berbahasa Arab, kecepatan 0,82. Tidak menggunakan mikrofon atau API key. Perangkat/browser harus mempunyai voice Arab; jika tidak, tampil petunjuk. Tidak ada file rekaman baru. Suara sintetis belum diuji pada perangkat pengguna.
- Musik mengecil saat membaca, pulih saat selesai, berhenti atau popup ditutup. Popup Study Hall menyediakan tombol tambahan untuk membuka editor papan/catatan.
- Strip eksterior kiri pada background Home immersive dipotong; aset peta, avatar, fitur realtime dan musik V3 tetap.
- Pengujian: parser JSX/CSS dan integritas ZIP; tidak ada pengujian build/runtime penuh.

Jalankan npm install dan npm run dev. Untuk deployment Vercel: npm run build.
