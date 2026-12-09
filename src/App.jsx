import { cloudClient, verifiedUser, openCloudAccount, makeCloudWriter } from './lib/cloudSave.js';
import { quizPool, MODES } from './lib/quizBank.js';
import { applyQuiz } from './lib/quizRewards.js';
import { newChatTracker, recordSent, recordReply, newCallClock, updateCallClock, connectedSeconds, callRewards, socialKey } from './lib/socialRewards.js';
import { catalog, palette, normalizeStyle, allowedStyle, migrateWardrobe, fits, owned, findModel, equipModel } from './lib/boutique.js';
import AvatarAccessories from './AvatarAccessories.jsx';
import AdventurePanel, { LevelRewards } from './AdventurePanel.jsx';
import { levelInfo, loadProgress, persistProgress, reward, stamp, purchase, dailyMissions, dayKey, findAccount, saveAccount } from './lib/progression.js';
import { useEffect, useMemo, useRef, useState, useCallback, useId } from 'react';
import { joinDestinationRoom } from './lib/roomRealtime.js';
import RoomChibi from './RoomChibi.jsx';
import CafeBarista from './CafeBarista.jsx';
import StudyTeacher from './StudyTeacher.jsx';
import ArabicPronunciation from './ArabicPronunciation.jsx';
import GameMusic from './GameMusic.jsx';
import {
  ArrowLeft, ArrowRight, BookOpen, Castle, Check, ChevronDown, Coffee,
  Compass, DoorOpen, Glasses, Globe2, Heart, LockKeyhole, LogOut, Mail,
  Map, MapPin, MessageCircle, Mic, Pencil, Send, ShieldCheck, Shirt, Sparkles,
  Store, UserRound, Users, Waves, X,
} from 'lucide-react';

const PROFILE_KEY = 'kheewar-demo-profile-v1';

const places = [
  { id: 'home', name: 'Home', subtitle: 'Salam, keluarga & perkenalan', type: 'Beginner friendly', count: 8, x: 19, y: 16, icon: '🏡', color: 'rose', level: 'A1–A2', detail: 'Mulai dari rumah: berkenalan, menyebut anggota keluarga, dan bercerita tentang kegiatan sehari-hari.' },
  { id: 'library', name: 'Perpustakaan', subtitle: 'Buku, cerita & pengetahuan', type: 'Quiet conversation', count: 8, x: 76, y: 16, icon: '📚', color: 'blue', level: 'A1–B2', detail: 'Bicarakan buku favorit, kegiatan membaca, pelajaran, dan pengetahuan baru.' },
  { id: 'cafe', name: 'Café', subtitle: 'Pesan makanan & minuman', type: 'Daily conversation', count: 8, x: 19, y: 39, icon: '☕', color: 'peach', level: 'A1–B1', detail: 'Latihan memesan minuman, membaca menu, dan mengobrol santai dengan teman.' },
  { id: 'lounge', name: 'Lounge', subtitle: 'Santai & bertukar cerita', type: 'Social hangout', count: 8, x: 78, y: 39, icon: '🛋️', color: 'purple', level: 'A2–B2', detail: 'Duduk santai, bertukar cerita, membahas hobi, dan mengenal teman baru.' },
  { id: 'plaza', name: 'Plaza', subtitle: 'Bertemu komunitas', type: 'Open conversation', count: 9, x: 50, y: 51, icon: '⛲', color: 'mint', level: 'A1–B2', detail: 'Tempat berkumpul untuk menyapa banyak orang dan mengikuti obrolan komunitas.' },
  { id: 'souq', name: 'Souq / Market', subtitle: 'Belanja & tawar-menawar', type: 'Roleplay room', count: 8, x: 17, y: 63, icon: '🛍️', color: 'gold', level: 'A2–B2', detail: 'Simulasikan percakapan di pasar: bertanya harga, memilih barang, dan menawar.' },
  { id: 'garden', name: 'Garden', subtitle: 'Alam, tanaman & suasana', type: 'Relaxed conversation', count: 8, x: 78, y: 64, icon: '🌳', color: 'green', level: 'A1–B1', detail: 'Ngobrol santai tentang alam, cuaca, tanaman, dan aktivitas di luar ruangan.' },
  { id: 'study', name: 'Study Hall', subtitle: 'Belajar & diskusi kelompok', type: 'Learning room', count: 3, x: 70, y: 82, icon: '🎓', color: 'indigo', level: 'B1–B2', detail: 'Latihan diskusi, bertanya, menjelaskan ide, dan menyampaikan pendapat.' },
];

const destinationWalkPositions = {
  home:    { x: 23, y: 39, scale: 0.76 },
  library: { x: 42, y: 38, scale: 0.76 },
  cafe:    { x: 65, y: 40, scale: 0.76 },
  lounge:  { x: 85, y: 40, scale: 0.76 },
  plaza:   { x: 51, y: 55, scale: 0.86 },
  souq:    { x: 19, y: 66, scale: 0.91 },
  garden:  { x: 35, y: 70, scale: 0.93 },
  study:   { x: 82, y: 68, scale: 0.91 },
};

const destinationRoutes = {
  home: {
    points: [{ x: 53.8, y: 87.5 }, { x: 49, y: 82 }, { x: 44, y: 75 }, { x: 38, y: 67 }, { x: 32, y: 58 }, { x: 27, y: 49 }, { x: 23, y: 39 }],
    steps: ['Mulai dari plaza dan ambil jalur kiri.', 'Ikuti jalan setapak melewati taman kecil.', 'Belok ke arah rumah beratap merah.'],
  },
  library: {
    points: [{ x: 53.8, y: 87.5 }, { x: 52, y: 81 }, { x: 50, y: 73 }, { x: 48, y: 64 }, { x: 46, y: 55 }, { x: 44, y: 46 }, { x: 42, y: 38 }],
    steps: ['Berjalan ke jalur tengah dari plaza.', 'Ikuti jalan menuju bangunan berkubah biru.', 'Naiki jalan depan dan tiba di perpustakaan.'],
  },
  cafe: {
    points: [{ x: 53.8, y: 87.5 }, { x: 56, y: 81 }, { x: 58, y: 74 }, { x: 60, y: 66 }, { x: 62, y: 58 }, { x: 64, y: 49 }, { x: 65, y: 40 }],
    steps: ['Ambil jalan setapak ke sisi kanan plaza.', 'Ikuti jalur di tepi sungai menuju café.', 'Belok ke depan kedai bercat merah.'],
  },
  lounge: {
    points: [{ x: 53.8, y: 87.5 }, { x: 59, y: 82 }, { x: 65, y: 76 }, { x: 71, y: 69 }, { x: 76, y: 61 }, { x: 81, y: 51 }, { x: 85, y: 40 }],
    steps: ['Berjalan ke arah jembatan kayu.', 'Seberangi jalur di sisi air terjun.', 'Ikuti jalan naik menuju lounge.'],
  },
  plaza: {
    points: [{ x: 53.8, y: 87.5 }, { x: 53, y: 80 }, { x: 52, y: 72 }, { x: 52, y: 64 }, { x: 51, y: 55 }],
    steps: ['Ikuti jalan utama dari titik awal.', 'Lurus melewati bangku dan bendera.', 'Tiba di plaza dan air mancur.'],
  },
  souq: {
    points: [{ x: 53.8, y: 87.5 }, { x: 48, y: 84 }, { x: 42, y: 81 }, { x: 36, y: 77 }, { x: 30, y: 73 }, { x: 24, y: 69 }, { x: 19, y: 66 }],
    steps: ['Ambil jalur kiri bawah dari plaza.', 'Ikuti jalan melewati taman bunga.', 'Belok ke area kios dan tiba di souq.'],
  },
  garden: {
    points: [{ x: 53.8, y: 87.5 }, { x: 50, y: 84 }, { x: 46, y: 81 }, { x: 42, y: 78 }, { x: 39, y: 74 }, { x: 35, y: 70 }],
    steps: ['Berjalan ke sisi kiri jalur utama.', 'Ikuti jalan kecil menuju gerbang bunga.', 'Masuk ke taman dan tiba di gazebo.'],
  },
  study: {
    points: [{ x: 53.8, y: 87.5 }, { x: 59, y: 84 }, { x: 65, y: 81 }, { x: 70, y: 78 }, { x: 75, y: 75 }, { x: 79, y: 71 }, { x: 82, y: 68 }],
    steps: ['Ambil jalur kanan menuju jembatan.', 'Ikuti jalan di tepi sungai.', 'Naik ke bangunan ruang belajar.'],
  },
};

const roomThemes = {
  home:    { sky: '#f9d9c8', horizon: '#f4c5a5', floor: '#9eaa78', roof: '#b66b4e', accent: '#f2c37b', title: 'Rumah hangat' },
  library: { sky: '#b9d5ed', horizon: '#d6e6ed', floor: '#a8a18c', roof: '#47698d', accent: '#e7c47b', title: 'Perpustakaan klasik' },
  cafe:    { sky: '#f8d7c4', horizon: '#f2bca1', floor: '#bd9676', roof: '#c76e59', accent: '#f5d18a', title: 'Café taman' },
  lounge:  { sky: '#d9c9ed', horizon: '#e9d9ef', floor: '#9d8b9f', roof: '#75618c', accent: '#f2c1d2', title: 'Lounge nyaman' },
  plaza:   { sky: '#b9dfd1', horizon: '#d7e9c9', floor: '#c9b78e', roof: '#7b9c84', accent: '#83cfc0', title: 'Plaza komunitas' },
  souq:    { sky: '#f3d39b', horizon: '#f6e0b7', floor: '#c49b65', roof: '#b86a43', accent: '#e6ad54', title: 'Pasar tradisional' },
  garden:  { sky: '#bfe3c7', horizon: '#d9ecc8', floor: '#91b27c', roof: '#54876a', accent: '#f0b2c9', title: 'Taman bunga' },
  study:   { sky: '#c6d9eb', horizon: '#e5e8d8', floor: '#b8a98c', roof: '#657e9c', accent: '#e8c77f', title: 'Ruang belajar' },
};

const destinationBackgrounds = Object.fromEntries(['home','library','cafe','lounge','plaza','souq','garden','study'].map(id => [id, `${import.meta.env.BASE_URL}images/immersive/${id}.webp`]));

const roomObjects = {
  home: [
    { id: 'door', label: 'Pintu rumah', icon: '🚪', x: 82.3, y: 56, arabic: 'هَذَا بَابُ الْبَيْتِ', meaning: 'Ini pintu rumah.' },
    { id: 'sofa', label: 'Ruang keluarga', icon: '🛋️', x: 8, y: 66, arabic: 'هَذِهِ غُرْفَةُ الْجُلُوسِ', meaning: 'Ini ruang keluarga.' },
    { id: 'plant', label: 'Tanaman', icon: '🪴', x: 92.4, y: 65, arabic: 'هَذِهِ نَبَاتَةٌ جَمِيلَةٌ', meaning: 'Ini tanaman yang indah.' },
    { id: 'television', label: 'Televisi', icon: '📺', x: 55.4, y: 46, arabic: 'أُشَاهِدُ التِّلْفَازَ فِي الْمَسَاءِ', meaning: 'Saya menonton televisi pada sore hari.' },
    { id: 'window', label: 'Jendela', icon: '🪟', x: 15.8, y: 36, arabic: 'أَفْتَحُ النَّافِذَةَ لِيَدْخُلَ الْهَوَاءُ', meaning: 'Saya membuka jendela agar udara masuk.' },
    { id: 'clock', label: 'Jam dinding', icon: '🕒', x: 82.3, y: 13, arabic: 'السَّاعَةُ عَلَى الْحَائِطِ', meaning: 'Jam itu ada di dinding.' },
    { id: 'bookshelf', label: 'Rak buku', icon: '📚', x: 50.8, y: 18, arabic: 'فَوْقَ الرَّفِّ كُتُبٌ مُفِيدَةٌ', meaning: 'Di rak itu ada buku-buku yang bermanfaat.' },
    { id: 'table', label: 'Meja', icon: '🪵', x: 48, y: 83, arabic: 'هَذِهِ طَاوِلَةٌ فِي وَسَطِ الْغُرْفَةِ', meaning: 'Ini meja di tengah ruangan.' },
  ],
  library: [
    { id: 'books', label: 'Rak buku', icon: '📚', x: 8, y: 40, arabic: 'هَذِهِ مَكْتَبَةٌ', meaning: 'Ini rak buku.' },
    { id: 'table', label: 'Meja baca', icon: '📖', x: 50, y: 78, arabic: 'أَقْرَأُ الْكِتَابَ عَلَى الْمَكْتَبِ', meaning: 'Saya membaca buku di meja.' },
    { id: 'globe', label: 'Buku geografi', icon: '📚', x: 50, y: 40, arabic: 'أُحِبُّ الْجُغْرَافِيَا', meaning: 'Saya suka geografi.' },
    { id: 'right-shelf', label: 'Rak kanan', icon: '📚', x: 88, y: 36, arabic: 'هُنَاكَ كُتُبٌ كَثِيرَةٌ عَلَى الرَّفِّ الْأَيْمَنِ', meaning: 'Ada banyak buku di rak sebelah kanan.' },
    { id: 'chair', label: 'Kursi baca', icon: '🪑', x: 19, y: 57, arabic: 'هَذَا كُرْسِيٌّ مُرِيحٌ لِلْقِرَاءَةِ', meaning: 'Ini kursi yang nyaman untuk membaca.' },
    { id: 'window', label: 'Jendela besar', icon: '🪟', x: 50, y: 17, arabic: 'تَدْخُلُ أَشِعَّةُ الشَّمْسِ مِنَ النَّافِذَةِ', meaning: 'Sinar matahari masuk dari jendela.' },
    { id: 'lamp', label: 'Lampu dinding', icon: '💡', x: 19, y: 32, arabic: 'الْمِصْبَاحُ يُنِيرُ الْمَكَانَ', meaning: 'Lampu itu menerangi tempat ini.' },
    { id: 'plant', label: 'Tanaman pojok', icon: '🪴', x: 94, y: 57, arabic: 'فِي الزَّاوِيَةِ نَبَاتَةٌ خَضْرَاءُ', meaning: 'Di sudut ada tanaman hijau.' },
  ],
  cafe: [
    { id: 'menu', label: 'Menu café', icon: '📋', x: 20, y: 22, arabic: 'مِنْ فَضْلِكَ، أُرِيدُ قَائِمَةَ الطَّعَامِ', meaning: 'Tolong, saya ingin daftar menu.' },
    { id: 'coffee', label: 'Kopi', icon: '☕', x: 75.5, y: 74, arabic: 'أُرِيدُ فِنْجَانًا مِنَ الْقَهْوَةِ', meaning: 'Saya ingin secangkir kopi.' },
    { id: 'cake', label: 'Kue', icon: '🍰', x: 30, y: 45, arabic: 'هَلْ عِنْدَكُمْ كَعْكٌ؟', meaning: 'Apakah kalian punya kue?' },
    { id: 'bread-shelf', label: 'Roti', icon: '🥖', x: 10, y: 49, arabic: 'هَذِهِ أَرْغِفَةُ خُبْزٍ طَازَجَةٌ', meaning: 'Ini roti-roti yang masih segar.' },
    { id: 'drinks', label: 'Minuman botol', icon: '🧃', x: 18, y: 48, arabic: 'هُنَاكَ مَشْرُوبَاتٌ بَارِدَةٌ عَلَى الرَّفِّ', meaning: 'Ada minuman dingin di rak.' },
    { id: 'lamp', label: 'Lampu gantung', icon: '💡', x: 50, y: 14, arabic: 'الْمِصْبَاحُ مُضِيءٌ فَوْقَ الطَّاوِلَةِ', meaning: 'Lampu itu menyala di atas meja.' },
    { id: 'poster', label: 'Lukisan minuman', icon: '🖼️', x: 55, y: 30, arabic: 'أُحِبُّ هَذِهِ الصُّورَةَ عَلَى الْحَائِطِ', meaning: 'Saya suka gambar ini di dinding.' },
    { id: 'pastry', label: 'Roti manis', icon: '🧁', x: 58, y: 56, arabic: 'تِلْكَ الْمُعَجَّنَاتُ شَهِيَّةٌ جِدًّا', meaning: 'Kue-kue kecil itu sangat lezat.' },
  ],
  lounge: [
    { id: 'sofa', audioId: 'sofa-v14', label: 'Sofa', icon: '🛋️', x: 16, y: 65, arabic: 'هَذِهِ أَرِيكَةٌ مُرِيحَةٌ', meaning: 'Ini sofa yang nyaman.' },
    { id: 'lamp', label: 'Lampu', icon: '💡', x: 42, y: 31, arabic: 'الْمَصْبَاحُ جَمِيلٌ', meaning: 'Lampunya indah.' },
    { id: 'tea', label: 'Teh hangat', icon: '🫖', x: 50, y: 70, arabic: 'هَلْ تُرِيدُ شَايًا؟', meaning: 'Apakah kamu ingin teh?' },
    { id: 'bookshelf', label: 'Rak buku', icon: '📚', x: 26, y: 45, arabic: 'عَلَى الرَّفِّ كُتُبٌ وَزِينَةٌ', meaning: 'Di rak ada buku dan hiasan.' },
    { id: 'window', label: 'Jendela', icon: '🪟', x: 52, y: 45, arabic: 'مِنَ النَّافِذَةِ أَرَى السَّمَاءَ', meaning: 'Dari jendela saya melihat langit.' },
    { id: 'center-sofa', label: 'Sofa tengah', icon: '🛋️', x: 48, y: 54, arabic: 'نَجْلِسُ فِي وَسَطِ الْغُرْفَةِ', meaning: 'Kami duduk di tengah ruangan.' },
    { id: 'tv', label: 'Televisi', icon: '📺', x: 68, y: 58, arabic: 'التِّلْفَازُ فِي الزَّاوِيَةِ', meaning: 'Televisi berada di sudut ruangan.' },
    { id: 'plant', label: 'Tanaman besar', icon: '🪴', x: 77, y: 42, arabic: 'هَذِهِ نَبَاتَةٌ كَبِيرَةٌ بِجَانِبِ التِّلْفَازِ', meaning: 'Ini tanaman besar di samping televisi.' },
  ],
  plaza: [
    { id: 'fountain', label: 'Air mancur', icon: '⛲', x: 50, y: 46, arabic: 'النَّافُورَةُ فِي وَسَطِ السَّاحَةِ', meaning: 'Air mancur berada di tengah plaza.' },
    { id: 'bench', label: 'Bangku taman', icon: '🪑', x: 23, y: 69, arabic: 'هَيَّا نَجْلِسُ هُنَا', meaning: 'Ayo kita duduk di sini.' },
    { id: 'flag', label: 'Bendera komunitas', icon: '🚩', x: 10, y: 37, arabic: 'مِنْ أَيْنَ أَنْتَ؟', meaning: 'Kamu berasal dari mana?' },
    { id: 'arch', label: 'Gerbang lengkung', icon: '🏛️', x: 30, y: 26, arabic: 'هَذَا مَدْخَلُ الْمَبْنَى', meaning: 'Ini pintu masuk gedung.' },
    { id: 'lantern', label: 'Lentera', icon: '🏮', x: 91, y: 79, arabic: 'الْمِصْبَاحُ يُضِيءُ الطَّرِيقَ', meaning: 'Lampu menerangi jalan.' },
    { id: 'blooms', label: 'Taman bunga', icon: '🌸', x: 79, y: 67, arabic: 'الْأَزْهَارُ مُلَوَّنَةٌ', meaning: 'Bunga-bunganya berwarna-warni.' },
    { id: 'kiosk', label: 'Kios buku', icon: '📚', x: 85, y: 40, arabic: 'تُبَاعُ الْكُتُبُ فِي هَذَا الْمَتْجَرِ', meaning: 'Buku-buku dijual di toko ini.' },
    { id: 'umbrella', label: 'Payung café', icon: '⛱️', x: 71, y: 36, arabic: 'نَجْلِسُ تَحْتَ الْمِظَلَّةِ', meaning: 'Kami duduk di bawah payung.' },
  ],
  souq: [
    { id: 'fruit', label: 'Buah-buahan', icon: '🍎', x: 25, y: 57, arabic: 'بِكَمْ هَذِهِ التُّفَّاحَةُ؟', meaning: 'Berapa harga apel ini?' },
    { id: 'basket', label: 'Keranjang', icon: '🧺', x: 44, y: 75, arabic: 'أُرِيدُ سَلَّةً مِنَ الْفَوَاكِهِ', meaning: 'Saya ingin sekeranjang buah.' },
    { id: 'spices', label: 'Rempah-rempah', icon: '🫙', x: 65, y: 54, arabic: 'هَلْ يُمْكِنُ أَنْ تُخَفِّضَ السِّعْرَ؟', meaning: 'Bisakah harganya dikurangi?' },
    { id: 'bread', label: 'Tumpukan roti', icon: '🥖', x: 6, y: 44, arabic: 'هَذَا خُبْزٌ طَازَجٌ', meaning: 'Ini roti yang segar.' },
    { id: 'lantern', label: 'Lampion', icon: '🏮', x: 18, y: 18, arabic: 'تُعَلَّقُ الْفَوَانِيسُ فَوْقَ السُّوقِ', meaning: 'Lampion-lampion digantung di atas pasar.' },
    { id: 'sign', label: 'Papan toko', icon: '🏷️', x: 62, y: 13, arabic: 'أَقْرَأُ لَافِتَةَ الْمَحَلِّ', meaning: 'Saya membaca papan nama toko.' },
    { id: 'oranges', label: 'Jeruk', icon: '🍊', x: 92, y: 71, arabic: 'هَذِهِ الْبُرْتُقَالَاتُ حُلْوَةٌ', meaning: 'Jeruk-jeruk ini manis.' },
    { id: 'seller-table', label: 'Meja penjual', icon: '🧺', x: 78, y: 45, arabic: 'يَقِفُ الْبَائِعُ خَلْفَ الطَّاوِلَةِ', meaning: 'Penjual berdiri di belakang meja.' },
  ],
  garden: [
    { id: 'flowers', label: 'Bunga', icon: '🌷', x: 23, y: 67, arabic: 'هَذِهِ الْأَزْهَارُ جَمِيلَةٌ', meaning: 'Bunga-bunga ini indah.' },
    { id: 'tree', label: 'Pohon', icon: '🌳', x: 88, y: 19, arabic: 'هَذِهِ شَجَرَةٌ كَبِيرَةٌ', meaning: 'Ini pohon yang besar.' },
    { id: 'bench', label: 'Bangku', icon: '🪑', x: 97, y: 46, arabic: 'الْجَوُّ لَطِيفٌ الْيَوْمَ', meaning: 'Cuacanya menyenangkan hari ini.' },
    { id: 'fountain', label: 'Air mancur', icon: '⛲', x: 26, y: 45, arabic: 'فِي الْحَدِيقَةِ نَافُورَةٌ جَمِيلَةٌ', meaning: 'Di taman ada air mancur yang indah.' },
    { id: 'arch', label: 'Gerbang tanaman', icon: '🌿', x: 44, y: 24, arabic: 'تَحْتَ الْقَوْسِ مَمَرٌّ أَخْضَرُ', meaning: 'Di bawah lengkungan ada jalan hijau.' },
    { id: 'lamp', label: 'Lampu taman', icon: '🏮', x: 59, y: 19, arabic: 'الْمِصْبَاحُ يَقِفُ قُرْبَ الْمَمَرِّ', meaning: 'Lampu itu berdiri di dekat jalan.' },
    { id: 'hedge', label: 'Pagar semak', icon: '🌳', x: 65, y: 31, arabic: 'السِّيَاجُ الْأَخْضَرُ مُرَتَّبٌ جِدًّا', meaning: 'Pagar hijau itu sangat rapi.' },
    { id: 'path', label: 'Jalan setapak', icon: '🛤️', x: 59, y: 80, arabic: 'أَمْشِي فِي الْمَمَرِّ بِهُدُوءٍ', meaning: 'Saya berjalan di jalan setapak dengan tenang.' },
  ],
  study: [
    { id: 'board', label: 'Papan tulis', icon: '🧑‍🏫', x: 27.8, y: 30.5, arabic: 'اُكْتُبْ عَلَى السَّبُّورَةِ كَلِمَةَ هُدُوءٍ', meaning: 'Tulislah kata tenang di papan tulis.' },
    { id: 'clock', label: 'Jam dinding', icon: '🕒', x: 0, y: 0, arabic: 'السَّاعَةُ فَوْقَ السَّبُّورَةِ وَصَوْتُهَا وَاضِحٌ', meaning: 'Jam berada di atas papan dan bunyi detaknya terdengar jelas.' },
    { id: 'teacherDesk', label: 'Meja guru', icon: '👩‍🏫', x: 50, y: 46, arabic: 'هَذَا مَكْتَبُ الْمُعَلِّمِ', meaning: 'Ini meja guru.' },
    { id: 'studentDesk', label: 'Meja dan kursi', icon: '🪑', x: 14, y: 62, arabic: 'الطَّاوِلَاتُ وَالْكَرَاسِيُّ مُرَتَّبَةٌ فِي صُفُوفٍ', meaning: 'Meja dan kursi tersusun rapi dalam barisan.' },
    { id: 'books', label: 'Tumpukan buku', icon: '📚', x: 73, y: 69, arabic: 'هَذِهِ كُتُبٌ سَمِيكَةٌ لِلدِّرَاسَةِ', meaning: 'Ini tumpukan buku pelajaran yang tebal.' },
    { id: 'notes', label: 'Kertas catatan', icon: '📝', x: 29, y: 75, arabic: 'هَذِهِ وُرَيْقَةٌ صَغِيرَةٌ لِلْمُلَاحَظَاتِ', meaning: 'Ini catatan kecil untuk menulis poin penting.' },
    { id: 'paperPlane', label: 'Pesawat kertas', icon: '🛩️', x: 0, y: 0, arabic: 'لَا تَرْمِ الطَّائِرَةَ الْوَرَقِيَّةَ فِي الْفَصْلِ', meaning: 'Jangan melempar pesawat kertas di kelas.' },
    { id: 'stationery', label: 'Pensil & penggaris', icon: '✏️', x: 57, y: 40, arabic: 'عِنْدِي قَلَمٌ وَمِسْطَرَةٌ عَلَى الْمَكْتَبِ', meaning: 'Saya punya pensil dan penggaris di atas meja.' },
    { id: 'bag', label: 'Tas ransel', icon: '🎒', x: 0, y: 0, arabic: 'الْحَقِيبَةُ تَحْتَ الْكُرْسِيِّ', meaning: 'Tas ransel berada di bawah kursi.' },
    { id: 'bookshelf', label: 'Rak buku', icon: '🗃️', x: 97, y: 45, arabic: 'تَوْجَدُ خِزَانَةُ الْكُتُبِ فِي جَانِبِ الْغُرْفَةِ', meaning: 'Rak buku berada di sisi ruangan.' },
    { id: 'window', label: 'Jendela besar', icon: '🪟', x: 9, y: 32, arabic: 'أَنْظُرُ إِلَى خَارِجِ النَّافِذَةِ وَأَشْرُدُ قَلِيلًا', meaning: 'Aku melihat ke luar jendela dan sedikit melamun.' },
  ],
};


const makeScenarioSamples = (rows) => rows.map(([speaker, arabic, meaning]) => ({ speaker, arabic, meaning }));

const practiceScenarios = {
  home: {
    title: 'Percakapan di Rumah',
    samples: makeScenarioSamples([
      ['أَحْمَد', 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ الْيَوْمَ؟', 'Assalamualaikum, bagaimana kabarmu hari ini?'],
      ['عَلِيّ', 'وَعَلَيْكُمُ السَّلَامُ، أَنَا بِخَيْرٍ، الْحَمْدُ لِلَّهِ.', 'Waalaikumsalam, saya baik, alhamdulillah.'],
      ['أَحْمَد', 'مَنْ يَسْكُنُ مَعَكَ فِي هَذَا الْبَيْتِ؟', 'Siapa yang tinggal bersamamu di rumah ini?'],
      ['عَلِيّ', 'أَسْكُنُ مَعَ أَبِي وَأُمِّي وَأُخْتِي.', 'Saya tinggal bersama ayah, ibu, dan saudara perempuan saya.'],
      ['أَحْمَد', 'مَاذَا تَفْعَلُ فِي الصَّبَاحِ؟', 'Apa yang kamu lakukan pada pagi hari?'],
      ['عَلِيّ', 'أَسْتَيْقِظُ مُبَكِّرًا وَأُسَاعِدُ أُمِّي.', 'Saya bangun pagi dan membantu ibu.'],
      ['أَحْمَد', 'هَلْ تُسَاعِدُ أَبَاكَ أَيْضًا؟', 'Apakah kamu juga membantu ayahmu?'],
      ['عَلِيّ', 'نَعَمْ، أُسَاعِدُهُ فِي تَنْظِيفِ الْبَيْتِ.', 'Ya, saya membantunya membersihkan rumah.'],
      ['أَحْمَد', 'مَا أَجْمَلَ أَنْ نُسَاعِدَ أُسْرَتَنَا!', 'Alangkah baiknya membantu keluarga kita!'],
      ['عَلِيّ', 'صَحِيحٌ، فَالْأُسْرَةُ مِنْ أَهَمِّ الْأَشْيَاءِ فِي حَيَاتِنَا.', 'Benar, keluarga adalah salah satu hal terpenting dalam hidup kita.']
    ]),
    prompts: ['مَنْ يَسْكُنُ مَعَكَ فِي الْبَيْتِ؟', 'مَاذَا تَفْعَلُ فِي الصَّبَاحِ؟', 'هَلْ تُحِبُّ مُسَاعَدَةَ أُسْرَتِكَ؟']
  },
  library: {
    title: 'Percakapan di Perpustakaan',
    samples: makeScenarioSamples([
      ['سَارَة', 'السَّلَامُ عَلَيْكِ، هَلْ تَبْحَثِينَ عَنْ كِتَابٍ؟', 'Assalamualaikum, apakah kamu sedang mencari buku?'],
      ['فَاطِمَة', 'وَعَلَيْكِ السَّلَامُ، نَعَمْ، أَبْحَثُ عَنْ كِتَابٍ فِي التَّارِيخِ.', 'Waalaikumsalam, ya, saya mencari buku tentang sejarah.'],
      ['سَارَة', 'هَلْ تُحِبِّينَ قِرَاءَةَ الْكُتُبِ؟', 'Apakah kamu suka membaca buku?'],
      ['فَاطِمَة', 'نَعَمْ، أُحِبُّ الْقِرَاءَةَ كَثِيرًا.', 'Ya, saya sangat suka membaca.'],
      ['سَارَة', 'مَا نَوْعُ الْكُتُبِ الَّتِي تُفَضِّلِينَ؟', 'Jenis buku apa yang kamu sukai?'],
      ['فَاطِمَة', 'أُفَضِّلُ كُتُبَ الْقِصَصِ وَالثَّقَافَةِ.', 'Saya menyukai buku cerita dan kebudayaan.'],
      ['سَارَة', 'هَلْ يُمْكِنُنِي اسْتِعَارَةُ هَذَا الْكِتَابِ؟', 'Apakah saya boleh meminjam buku ini?'],
      ['فَاطِمَة', 'نَعَمْ، يُمْكِنُكِ ذَلِكَ مِنْ مَكْتَبِ الِاسْتِعَارَةِ.', 'Ya, kamu bisa meminjamnya melalui meja peminjaman.'],
      ['سَارَة', 'شُكْرًا لَكِ عَلَى الْمُسَاعَدَةِ.', 'Terima kasih atas bantuanmu.'],
      ['فَاطِمَة', 'عَفْوًا، قِرَاءَةٌ مُفِيدَةٌ!', 'Sama-sama, selamat membaca!']
    ]),
    prompts: ['أَيْنَ أَجِدُ كِتَابَ التَّارِيخِ؟', 'مَا نَوْعُ الْكُتُبِ الَّتِي تُحِبِّينَهَا؟', 'هَلْ يُمْكِنُنِي اسْتِعَارَةُ هَذَا الْكِتَابِ؟']
  },
  cafe: {
    title: 'Percakapan di Café',
    samples: makeScenarioSamples([
      ['النَّادِل', 'أَهْلًا وَسَهْلًا، مَاذَا تُرِيدُ أَنْ تَطْلُبَ؟', 'Selamat datang, apa yang ingin kamu pesan?'],
      ['الزَّبُون', 'أُرِيدُ كُوبًا مِنَ الْقَهْوَةِ، مِنْ فَضْلِكَ.', 'Saya ingin secangkir kopi, tolong.'],
      ['النَّادِل', 'هَلْ تُرِيدُ مَعَهَا شَيْئًا مِنَ الطَّعَامِ؟', 'Apakah kamu ingin makanan juga?'],
      ['الزَّبُون', 'نَعَمْ، أُرِيدُ قِطْعَةً مِنَ الْكَعْكِ.', 'Ya, saya ingin sepotong kue.'],
      ['النَّادِل', 'هَلْ تُرِيدُ الْقَهْوَةَ بِالْحَلِيبِ؟', 'Apakah kamu ingin kopi dengan susu?'],
      ['الزَّبُون', 'نَعَمْ، وَلَكِنْ بِقَلِيلٍ مِنَ السُّكَّرِ.', 'Ya, tetapi dengan sedikit gula.'],
      ['النَّادِل', 'حَسَنًا، هَلْ سَتَجْلِسُ هُنَا؟', 'Baik, apakah kamu akan duduk di sini?'],
      ['الزَّبُون', 'نَعَمْ، أُفَضِّلُ الْجُلُوسَ بِجَانِبِ النَّافِذَةِ.', 'Ya, saya lebih suka duduk di dekat jendela.'],
      ['النَّادِل', 'تَفَضَّلْ، سَأُحْضِرُ طَلَبَكَ قَرِيبًا.', 'Silakan, saya akan segera membawa pesananmu.'],
      ['الزَّبُون', 'شُكْرًا جَزِيلًا، هَذَا مَكَانٌ جَمِيلٌ.', 'Terima kasih banyak, tempat ini indah.']
    ]),
    prompts: ['مَاذَا تُرِيدُ أَنْ تَطْلُبَ؟', 'هَلْ تُرِيدُ الْقَهْوَةَ أَمِ الشَّايَ؟', 'أَيْنَ تُفَضِّلُ الْجُلُوسَ؟']
  },
  lounge: {
    title: 'Percakapan di Lounge',
    samples: makeScenarioSamples([
      ['عُمَر', 'مَرْحَبًا، هَلْ هَذَا الْمَكَانُ مُتَاحٌ لِلْجُلُوسِ؟', 'Halo, apakah tempat ini tersedia untuk duduk?'],
      ['خَالِد', 'نَعَمْ، تَفَضَّلْ وَاجْلِسْ هُنَا.', 'Ya, silakan duduk di sini.'],
      ['عُمَر', 'كَيْفَ تَقْضِي وَقْتَ فَرَاغِكَ؟', 'Bagaimana kamu menghabiskan waktu luangmu?'],
      ['خَالِد', 'أُحِبُّ قِرَاءَةَ الْكُتُبِ وَمُشَاهَدَةَ الْأَفْلَامِ.', 'Saya suka membaca buku dan menonton film.'],
      ['عُمَر', 'هَلْ تُحِبُّ مُشَاهَدَةَ الرِّيَاضَةِ أَيْضًا؟', 'Apakah kamu juga suka menonton olahraga?'],
      ['خَالِد', 'نَعَمْ، أُشَجِّعُ فَرِيقَ كُرَةِ الْقَدَمِ.', 'Ya, saya mendukung tim sepak bola.'],
      ['عُمَر', 'مَا هِوَايَتُكَ الْمُفَضَّلَةُ؟', 'Apa hobi favoritmu?'],
      ['خَالِد', 'هِوَايَتِي الْمُفَضَّلَةُ هِيَ الرَّسْمُ.', 'Hobi favorit saya adalah menggambar.'],
      ['عُمَر', 'رَائِعٌ! يَجِبُ أَنْ تُرِيَنِي رُسُومَكَ يَوْمًا مَا.', 'Hebat! Kamu harus menunjukkan gambarmu suatu hari nanti.'],
      ['خَالِد', 'بِكُلِّ سُرُورٍ، سَأَكُونُ سَعِيدًا بِذَلِكَ.', 'Dengan senang hati, saya akan senang melakukannya.']
    ]),
    prompts: ['كَيْفَ تَقْضِي وَقْتَ فَرَاغِكَ؟', 'مَا هِوَايَتُكَ الْمُفَضَّلَةُ؟', 'هَلْ تُحِبُّ مُشَاهَدَةَ الْأَفْلَامِ؟']
  },
  plaza: {
    title: 'Percakapan di Plaza',
    samples: makeScenarioSamples([
      ['مُحَمَّد', 'السَّلَامُ عَلَيْكُمْ، هَلْ هَذِهِ أَوَّلُ زِيَارَةٍ لَكَ إِلَى هُنَا؟', 'Assalamualaikum, apakah ini kunjungan pertamamu ke sini?'],
      ['يُوسُف', 'وَعَلَيْكُمُ السَّلَامُ، نَعَمْ، هَذِهِ أَوَّلُ مَرَّةٍ.', 'Waalaikumsalam, ya, ini pertama kalinya.'],
      ['مُحَمَّد', 'مِنْ أَيْنَ أَنْتَ؟', 'Dari mana asalmu?'],
      ['يُوسُف', 'أَنَا مِنْ إِنْدُونِيسِيَا، وَأَنْتَ؟', 'Saya dari Indonesia, bagaimana denganmu?'],
      ['مُحَمَّد', 'أَنَا مِنْ مَالِيزِيَا، تَشَرَّفْنَا.', 'Saya dari Malaysia, senang berkenalan denganmu.'],
      ['يُوسُف', 'مَا الْأَنْشِطَةُ الَّتِي تُقَامُ فِي هَذِهِ السَّاحَةِ؟', 'Kegiatan apa saja yang diadakan di plaza ini?'],
      ['مُحَمَّد', 'تُقَامُ هُنَا أَنْشِطَةٌ ثَقَافِيَّةٌ وَاجْتِمَاعِيَّةٌ.', 'Di sini diadakan kegiatan budaya dan sosial.'],
      ['يُوسُف', 'هَلْ يُمْكِنُنِي الْمُشَارَكَةُ فِي هَذِهِ الْأَنْشِطَةِ؟', 'Apakah saya bisa ikut berpartisipasi dalam kegiatan tersebut?'],
      ['مُحَمَّد', 'بِالطَّبْعِ، نَحْنُ نُرَحِّبُ بِجَمِيعِ الْأَصْدِقَاءِ.', 'Tentu, kami menyambut semua teman.'],
      ['يُوسُف', 'شُكْرًا، أَتَطَلَّعُ إِلَى لِقَاءِ أَصْدِقَاءَ جُدُدٍ.', 'Terima kasih, saya menantikan bertemu teman-teman baru.']
    ]),
    prompts: ['مِنْ أَيْنَ أَنْتَ؟', 'مَا الْأَنْشِطَةُ فِي هَذِهِ السَّاحَةِ؟', 'هَلْ تُحِبُّ التَّعَرُّفَ عَلَى أَصْدِقَاءَ جُدُدٍ؟']
  },
  souq: {
    title: 'Percakapan di Pasar',
    samples: makeScenarioSamples([
      ['الْبَائِع', 'مَرْحَبًا، تَفَضَّلْ، مَاذَا تَبْحَثُ عَنْهُ؟', 'Halo, silakan. Apa yang sedang kamu cari?'],
      ['الْمُشْتَرِي', 'أَبْحَثُ عَنْ قَمِيصٍ جَدِيدٍ.', 'Saya sedang mencari kemeja baru.'],
      ['الْبَائِع', 'مَا اللَّوْنُ الَّذِي تُفَضِّلُهُ؟', 'Warna apa yang kamu sukai?'],
      ['الْمُشْتَرِي', 'أُفَضِّلُ اللَّوْنَ الْأَزْرَقَ.', 'Saya lebih suka warna biru.'],
      ['الْبَائِع', 'هَذَا الْقَمِيصُ جَمِيلٌ، وَسِعْرُهُ مِئَةُ أَلْفِ رُوبِيَّةٍ.', 'Kemeja ini bagus, harganya seratus ribu rupiah.'],
      ['الْمُشْتَرِي', 'هَلْ يُمْكِنُكَ أَنْ تُخَفِّضَ السِّعْرَ؟', 'Bisakah kamu menurunkan harganya?'],
      ['الْبَائِع', 'يُمْكِنُنِي أَنْ أَبِيعَهُ بِثَمَانِينَ أَلْفَ رُوبِيَّةٍ.', 'Saya bisa menjualnya seharga delapan puluh ribu rupiah.'],
      ['الْمُشْتَرِي', 'هَلْ يُمْكِنُ أَنْ يَكُونَ بِسَبْعِينَ أَلْفًا؟', 'Bisakah harganya menjadi tujuh puluh ribu?'],
      ['الْبَائِع', 'حَسَنًا، سَأَقْبَلُ هَذَا السِّعْرَ.', 'Baiklah, saya menerima harga tersebut.'],
      ['الْمُشْتَرِي', 'شُكْرًا، سَأَشْتَرِي هَذَا الْقَمِيصَ.', 'Terima kasih, saya akan membeli kemeja ini.']
    ]),
    prompts: ['بِكَمْ هَذَا الْقَمِيصُ؟', 'هَلْ يُمْكِنُكَ أَنْ تُخَفِّضَ السِّعْرَ؟', 'هَلْ عِنْدَكَ لَوْنٌ آخَرُ؟']
  },
  garden: {
    title: 'Percakapan di Taman',
    samples: makeScenarioSamples([
      ['لَيْلَى', 'مَا أَجْمَلَ هَذِهِ الْحَدِيقَةَ!', 'Betapa indahnya taman ini!'],
      ['نُور', 'نَعَمْ، الْجَوُّ هُنَا جَمِيلٌ وَمُنْعِشٌ.', 'Ya, suasana di sini indah dan menyegarkan.'],
      ['لَيْلَى', 'هَلْ تُحِبِّينَ الْجُلُوسَ فِي الْحَدِيقَةِ؟', 'Apakah kamu suka duduk di taman?'],
      ['نُور', 'نَعَمْ، أُحِبُّ الْجُلُوسَ بَيْنَ الْأَشْجَارِ.', 'Ya, saya suka duduk di antara pepohonan.'],
      ['لَيْلَى', 'مَا هَذِهِ الْأَزْهَارُ الْجَمِيلَةُ؟', 'Bunga-bunga indah apakah ini?'],
      ['نُور', 'هَذِهِ أَزْهَارُ الْوَرْدِ وَالْيَاسَمِينِ.', 'Ini adalah bunga mawar dan melati.'],
      ['لَيْلَى', 'هَلْ تَزْرَعِينَ النَّبَاتَاتِ فِي بَيْتِكِ؟', 'Apakah kamu menanam tumbuhan di rumahmu?'],
      ['نُور', 'نَعَمْ، أَزْرَعُ الْوُرُودَ وَأَسْقِيهَا كُلَّ يَوْمٍ.', 'Ya, saya menanam bunga dan menyiraminya setiap hari.'],
      ['لَيْلَى', 'يَجِبُ عَلَيْنَا أَنْ نُحَافِظَ عَلَى نَظَافَةِ الْحَدِيقَةِ.', 'Kita harus menjaga kebersihan taman.'],
      ['نُور', 'صَحِيحٌ، فَالطَّبِيعَةُ نِعْمَةٌ مِنَ اللَّهِ.', 'Benar, alam adalah nikmat dari Allah.']
    ]),
    prompts: ['مَا أَجْمَلُ شَيْءٍ فِي هَذِهِ الْحَدِيقَةِ؟', 'هَلْ تُحِبُّ زِرَاعَةَ الْأَزْهَارِ؟', 'كَيْفَ نُحَافِظُ عَلَى نَظَافَةِ الْحَدِيقَةِ؟']
  },
  study: {
    title: 'Percakapan di Study Hall',
    samples: makeScenarioSamples([
      ['أَحْمَد', 'السَّلَامُ عَلَيْكُمْ، هَلْ نَدْرُسُ مَعًا الْيَوْمَ؟', 'Assalamualaikum, apakah kita belajar bersama hari ini?'],
      ['عَلِيّ', 'وَعَلَيْكُمُ السَّلَامُ، بِكُلِّ سُرُورٍ.', 'Waalaikumsalam, dengan senang hati.'],
      ['أَحْمَد', 'مَا الْمَوْضُوعُ الَّذِي سَنَدْرُسُهُ؟', 'Topik apa yang akan kita pelajari?'],
      ['عَلِيّ', 'سَنَدْرُسُ قَوَاعِدَ اللُّغَةِ الْعَرَبِيَّةِ.', 'Kita akan mempelajari kaidah bahasa Arab.'],
      ['أَحْمَد', 'هَلْ فَهِمْتَ الدَّرْسَ السَّابِقَ؟', 'Apakah kamu memahami pelajaran sebelumnya?'],
      ['عَلِيّ', 'فَهِمْتُ بَعْضَهُ، وَلَكِنْ لَدَيَّ بَعْضُ الْأَسْئِلَةِ.', 'Saya memahami sebagian, tetapi masih memiliki beberapa pertanyaan.'],
      ['أَحْمَد', 'مَا الْجُزْءُ الَّذِي لَمْ تَفْهَمْهُ؟', 'Bagian mana yang belum kamu pahami?'],
      ['عَلِيّ', 'لَا أَفْهَمُ كَيْفَ نَسْتَخْدِمُ الْفِعْلَ فِي الْجُمْلَةِ.', 'Saya belum memahami bagaimana menggunakan kata kerja dalam kalimat.'],
      ['أَحْمَد', 'لَا بَأْسَ، سَأَشْرَحُ لَكَ مَعَ بَعْضِ الْأَمْثِلَةِ.', 'Tidak apa-apa, saya akan menjelaskannya dengan beberapa contoh.'],
      ['عَلِيّ', 'شُكْرًا لَكَ، التَّعَلُّمُ مَعًا أَسْهَلُ وَأَفْضَلُ.', 'Terima kasih, belajar bersama lebih mudah dan baik.']
    ]),
    prompts: ['مَا الْمَوْضُوعُ الَّذِي سَنَدْرُسُهُ؟', 'هَلْ يُمْكِنُكَ أَنْ تُسَاعِدَنِي؟', 'مَا رَأْيُكَ فِي هَذَا الدَّرْسِ؟']
  }
};


const activeObjects=id=>(roomObjects[id]||[]).filter(o=>o.x!==0||o.y!==0);
const avatarStyle=normalizeStyle;
const tint=(hex,amount)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-Math.abs(amount))+(amount>0?255:0)*Math.abs(amount)).toString(16).padStart(2,'0')).join('');

function getInitialProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function Avatar({
  type = 'akhwat',
  outfit = 'rose',
  accessory = 'none',
  accessoryColor = '#e95d91',
  hijabColor = '#263b5b',
  pantsColor = '#617b9a',
  hairStyle = 'classic',
  shirtColor, shirtModel, pantsModel, hijabModel = 'classic', shoeColor = '#272832',
  size = 'normal',
  showName = false,
  name = '',
  className = '',
  seated = false,
}) {
  const style=normalizeStyle({avatar:type,outfit,shirtColor,shirtModel,pantsColor,pantsModel,hijabColor,hijabModel,hairStyle,accessory,accessoryColor,shoeColor});
  const colored=(color,model)=>({id:model,model,color,light:tint(color,.43),dark:tint(color,-.3)});
  const selectedOutfit=colored(style.shirtColor,style.shirtModel);
  const selectedPants=colored(style.pantsColor,style.pantsModel);
  hijabColor=style.hijabColor; hijabModel=style.hijabModel; hairStyle=style.hairStyle; accessory=style.accessory; accessoryColor=style.accessoryColor; shoeColor=style.shoeColor;
  const compact = size === 'tiny' || size === 'map-avatar';
  const profileCrop = size === 'profile-avatar';
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shirtGradient = `shirt-${uid}-${type}-${selectedOutfit.id}`;
  const skinGradient = `skin-${uid}-${type}`;
  const hairGradient = `hair-${uid}-${type}`;
  const pantsGradient = `pants-${uid}-${type}-${selectedPants.id}`;
  const shirtFill = `url(#${shirtGradient})`;
  const skinFill = `url(#${skinGradient})`;
  const hairFill = `url(#${hairGradient})`;
  const pantsFill = `url(#${pantsGradient})`;

  return (
    <div className={`avatar-wrap ${size} ${className}`.trim()}>
      <div className={`avatar-art ${type}`} style={{ '--avatar-hijab-color': hijabColor, '--avatar-shirt-color': selectedOutfit.dark }}>
        <svg
          className="avatar-svg"
          viewBox={profileCrop ? "34 0 192 220" : compact ? "34 0 192 184" : seated ? "0 0 260 326" : "0 0 260 360"}
          role="img"
          aria-label={type === 'ikhwan' ? 'Avatar chibi laki-laki' : 'Avatar chibi perempuan berhijab'}
        >
          <defs>
            <linearGradient id={shirtGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={selectedOutfit.light} />
              <stop offset="55%" stopColor={selectedOutfit.color} />
              <stop offset="100%" stopColor={selectedOutfit.dark} />
            </linearGradient>
            <linearGradient id={skinGradient} x1="0" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#ffd9bd" />
              <stop offset="100%" stopColor="#f3a987" />
            </linearGradient>
            <linearGradient id={hairGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#333039" />
              <stop offset="100%" stopColor="#09090d" />
            </linearGradient>
            <linearGradient id={pantsGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={selectedPants.light} />
              <stop offset="55%" stopColor={selectedPants.color} />
              <stop offset="100%" stopColor={selectedPants.dark} />
            </linearGradient>
          </defs>

          {/* Shoes and trousers */}
          <g transform={seated ? "translate(0 124.2) scale(1 .55)" : undefined}>
          <path className="avatar-trouser-left" d={['wide','culotte'].includes(selectedPants.model)?'M91 276 L132 276 L130 338 Q103 347 74 337 L79 302Z':selectedPants.model==='slim'?'M96 276 L132 276 L127 333 Q112 341 91 334 L90 302Z':'M91 276 L132 276 L130 333 Q112 344 84 337 L82 302Z'} fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          <path className="avatar-trouser-right" d={['wide','culotte'].includes(selectedPants.model)?'M132 276 L171 276 L183 302 L188 337 Q157 347 132 338Z':selectedPants.model==='slim'?'M132 276 L166 276 L170 302 L169 334 Q150 341 136 333Z':'M132 276 L171 276 L179 302 L176 337 Q151 344 132 333Z'} fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          {selectedPants.model==='cargo'&&<g fill={selectedPants.light} stroke={selectedPants.dark} strokeWidth="2"><rect x="83" y="295" width="23" height="24" rx="4"/><rect x="155" y="295" width="23" height="24" rx="4"/></g>}
          {selectedPants.model==='jogger'&&<g stroke={selectedPants.light} strokeWidth="4"><path d="M91 321L126 321M139 321L172 321"/></g>}
          <path d="M83 330 Q105 339 130 331 L131 342 Q111 352 82 344Z" fill={tint(shoeColor,-.22)} />
          <path d="M133 331 Q153 339 177 330 L180 344 Q153 352 132 342Z" fill={tint(shoeColor,-.22)} />
          <path className="avatar-shoe-left" d="M79 342 Q103 350 131 342 Q136 354 120 358 L83 357 Q72 354 79 342Z" fill={shoeColor} />
          <path className="avatar-shoe-right" d="M132 342 Q156 350 181 342 Q187 354 170 358 L139 357 Q127 354 132 342Z" fill={shoeColor} />
          <path d="M87 345 L119 349 M140 349 L172 345" stroke="#d9e3ee" strokeWidth="3" strokeLinecap="round" />

          {['cuff','chino','pleat','stripe','culotte'].includes(selectedPants.model)&&<g fill="none" stroke={selectedPants.light} strokeWidth={selectedPants.model==='stripe'?5:3}>{selectedPants.model==='cuff'?<path d="M84 326h45m5 0h43"/>:selectedPants.model==='stripe'?<path d="M85 284l-3 48m94-48 3 48"/>:<path d="M112 288l-4 42m40-42 4 42"/>}</g>}
          </g>
          {type === 'ikhwan' ? (
            <>
              {/* Arms, shirt and jacket */}
              <path d="M87 198 Q68 207 64 238 L69 282 Q74 296 87 286 L101 239Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M174 198 Q194 207 198 238 L192 282 Q187 296 174 286 L160 239Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M88 193 Q130 180 173 193 L181 286 Q158 302 101 286Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M111 196 Q130 190 149 196 L151 282 L109 282Z" fill="#fff8f0" />
              <path d="M91 197 L117 188 L130 207 L111 225 L96 216Z" fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="1.5" />
              <path d="M169 197 L144 188 L130 207 L149 225 L164 216Z" fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="1.5" />
              <path d="M75 276 Q81 286 91 280 L94 290 Q82 299 72 288Z" fill={skinFill} />
              <path d="M180 280 Q190 286 195 276 L198 288 Q188 300 177 290Z" fill={skinFill} />
              <path d="M129 211 L129 278" stroke={selectedOutfit.dark} strokeWidth="1.5" opacity=".35" />
            </>
          ) : (
            <>
              {/* Modest blouse with long sleeves */}
              <path d="M89 198 Q69 206 64 238 L70 285 Q76 296 88 284 L105 236Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M171 198 Q192 206 197 238 L190 285 Q184 296 172 284 L155 236Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M88 192 Q130 181 172 192 L180 291 Q153 303 101 291Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M108 194 Q130 203 152 194 L148 218 Q130 230 112 218Z" fill={selectedOutfit.light} opacity=".9" />
              <path d="M130 218 L130 287" stroke="#fff7f4" strokeWidth="3" opacity=".75" />
              <path d="M114 228 L114 283 M146 228 L146 283" stroke={selectedOutfit.dark} strokeWidth="1" opacity=".3" />
              <path d="M70 275 Q78 287 91 279 L94 290 Q82 300 72 289Z" fill={skinFill} />
              <path d="M177 279 Q190 287 192 275 L195 289 Q184 300 174 290Z" fill={skinFill} />
              <path d="M105 199 Q130 211 155 199" fill="none" stroke="#fff8f5" strokeWidth="4" opacity=".8" />
            </>
          )}

          {selectedOutfit.model==='hoodie'&&<g><path d="M101 199Q130 220 159 199L150 235 110 235Z" fill={selectedOutfit.dark}/><path d="M106 260H154L165 280H95Z" fill={selectedOutfit.light}/><path d="M120 218v24m20-24v24" stroke="#fff" strokeWidth="3"/></g>}
          {['cardigan','linen'].includes(selectedOutfit.model)&&<g>{[235,250,265,280].map(y=><circle key={y} cx="130" cy={y} r="4" fill={selectedOutfit.dark}/>)}<path d="M99 258h18m26 0h18" stroke={selectedOutfit.light} strokeWidth="5"/></g>}
          {selectedOutfit.model==='tunic'&&<path d="M91 247H172L184 306Q131 319 83 306Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2"/>}
          {['varsity','midnight'].includes(selectedOutfit.model)&&<g fill={selectedOutfit.light}><path d="M66 238L94 241 89 278 70 278Z M166 241L195 238 191 278 174 278Z"/><path d="M101 271H175V286H101Z"/><circle cx="154" cy="239" r="9"/></g>}
          {selectedOutfit.model==='sailor'&&<g fill={selectedOutfit.light}><path d="M95 205L130 239 167 205 157 229 130 249 104 229Z"/><path d="M130 239L118 254H142Z" fill={selectedOutfit.dark}/></g>}
          {selectedOutfit.model==='star'&&<path d="M130 233l7 15 17 2-12 11 3 16-15-8-15 8 3-16-12-11 17-2Z" fill="#fff1b0"/>}
          {selectedOutfit.model==='stripe'&&<g stroke={selectedOutfit.light} strokeWidth="9"><path d="M95 245h74m-75 20h78m-72 20h70"/></g>}
          {['denim','utility'].includes(selectedOutfit.model)&&<g fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="2"><rect x="99" y="240" width="23" height="21" rx="3"/><rect x="139" y="240" width="23" height="21" rx="3"/>{selectedOutfit.model==='utility'&&<><rect x="94" y="270" width="29" height="16" rx="2"/><rect x="139" y="270" width="29" height="16" rx="2"/></>}</g>}
          {['polo','formal','sport'].includes(selectedOutfit.model)&&<g fill={selectedOutfit.light}><path d="M98 202l32 23 32-23-10 34-22-9-22 9Z"/>{selectedOutfit.model==='formal'?<path d="M130 226l-8 11 8 43 8-43Z" fill={selectedOutfit.dark}/>:selectedOutfit.model==='sport'?<path d="M93 243l73 29-3 13-69-29Z"/>:<path d="M124 235h12v24h-12Z"/>}</g>}
          {selectedOutfit.model==='peplum'&&<path d="M95 270H166L186 302Q130 316 79 302Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2"/>}
          {selectedOutfit.model==='bow'&&<path d="M130 250l-28-16v32l28-11 28 11v-32Z" fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="2"/>}
          {selectedOutfit.model==='floral'&&<g fill="#fff0c8">{[[106,249],[151,264],[120,282]].map(([x,y])=><g key={x}>{[0,72,144,216,288].map(a=><ellipse key={a} cx={x} cy={y-5} rx="3" ry="5" transform={`rotate(${a} ${x} ${y})`}/>)}<circle cx={x} cy={y} r="3" fill={selectedOutfit.dark}/></g>)}</g>}
          {type === 'ikhwan' ? (
            <>
              {/* Ears and face */}
              <ellipse cx="58" cy="119" rx="15" ry="23" fill={skinFill} />
              <ellipse cx="202" cy="119" rx="15" ry="23" fill={skinFill} />
              <ellipse cx="130" cy="111" rx="82" ry="91" fill={skinFill} />
              <ellipse cx="94" cy="142" rx="13" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="166" cy="142" rx="13" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="97" cy="119" rx="18" ry="12" fill="#fffaf4" />
              <ellipse cx="163" cy="119" rx="18" ry="12" fill="#fffaf4" />
              <ellipse cx="101" cy="120" rx="12" ry="13" fill="#111116" />
              <ellipse cx="159" cy="120" rx="12" ry="13" fill="#111116" />
              <circle cx="96" cy="115" r="3.5" fill="#fff" />
              <circle cx="154" cy="115" r="3.5" fill="#fff" />
              <ellipse cx="130" cy="145" rx="6" ry="4" fill="#e99b83" opacity=".7" />
              <path d="M119 160 Q130 173 141 160" fill="none" stroke="#bd7774" strokeWidth="2.8" strokeLinecap="round" />
              {/* Hair sits above the eyes so the character's expression stays visible. */}
              {['middle','quiff','spiky','wave'].includes(hairStyle) ? (<g fill={hairFill} stroke="#17151a" strokeWidth="2"><path d={hairStyle==='middle'?'M48 113Q34 62 65 35Q101 4 130 31Q159 4 195 35Q226 62 212 113Q164 113 130 56Q98 112 48 113Z':hairStyle==='quiff'?'M49 113Q34 62 68 39Q82 2 142 7Q207 3 214 49Q223 83 211 110L183 87Q132 103 93 78L58 113Z':hairStyle==='spiky'?'M48 111L39 65 62 70 63 31 87 46 113 8 130 38 154 13 168 45 197 25 195 57 223 60 212 111 183 91 160 104 135 87 110 103 83 91Z':'M49 112Q35 63 68 38Q100 2 137 28Q164 5 193 38Q224 70 211 111Q188 86 161 106Q133 123 110 91Q80 110 49 112Z'}/><path d="M72 66Q103 32 146 37" fill="none" stroke="#fff" opacity=".12" strokeWidth="5"/></g>) : hairStyle === 'side' ? (
                <>
                  <path d="M49 111 Q40 67 67 39 Q88 17 116 23 Q132 9 151 23 Q180 15 196 42 Q217 68 211 111 Q198 105 187 96 Q174 106 160 96 Q146 107 132 96 Q117 107 101 96 Q82 107 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M69 67 Q104 31 153 43 Q126 49 105 82 Q94 94 82 96" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".16" />
                </>
              ) : hairStyle === 'curly' ? (
                <path d="M49 111 Q37 98 44 80 Q34 61 52 49 Q47 29 71 31 Q82 12 105 24 Q119 8 137 22 Q154 9 170 25 Q194 19 202 42 Q220 54 214 78 Q219 96 211 111 Q198 104 188 96 Q176 108 163 96 Q150 108 137 96 Q124 108 111 96 Q96 108 82 96 Q67 108 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
              ) : hairStyle === 'short' ? (
                <>
                  <path d="M49 111 Q44 70 71 43 Q96 20 130 23 Q165 18 190 43 Q214 66 211 111 Q198 104 185 97 Q170 105 155 96 Q141 105 127 96 Q111 105 96 96 Q78 105 58 104Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M71 57 Q105 26 148 34" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".13" />
                </>
              ) : (
                <>
                  <path d="M49 111 Q39 68 66 39 Q84 17 112 23 Q127 10 144 22 Q166 11 184 30 Q219 55 211 111 Q199 104 189 95 Q178 106 165 96 Q151 107 138 96 Q125 107 111 95 Q96 107 82 95 Q67 107 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M68 66 Q93 35 124 35 M143 34 Q173 31 194 65" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".12" />
                </>
              )}
            </>
          ) : (
            <>
              {/* Hijab back, face opening and draped front */}
              <path d="M53 126 Q38 53 91 23 Q130 -2 177 22 Q224 50 211 126 Q203 164 225 219 Q212 241 181 231 L77 232 Q48 209 47 166Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <ellipse cx="130" cy="116" rx="69" ry="79" fill={skinFill} />
              <ellipse cx="97" cy="139" rx="12" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="163" cy="139" rx="12" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="99" cy="115" rx="17" ry="11" fill="#fffaf4" />
              <ellipse cx="161" cy="115" rx="17" ry="11" fill="#fffaf4" />
              <ellipse cx="103" cy="116" rx="12" ry="12" fill="#111116" />
              <ellipse cx="157" cy="116" rx="12" ry="12" fill="#111116" />
              <circle cx="98" cy="111" r="3.5" fill="#fff" />
              <circle cx="152" cy="111" r="3.5" fill="#fff" />
              <ellipse cx="130" cy="141" rx="6" ry="4" fill="#e99b83" opacity=".7" />
              <path d="M118 158 Q130 171 142 158" fill="none" stroke="#bd7774" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M61 112 Q60 37 130 25 Q201 35 202 113 Q193 83 178 76 Q154 61 130 63 Q103 61 82 78 Q68 88 61 112Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <path d="M58 130 Q59 179 84 206 Q112 233 167 226 Q204 222 221 202 Q210 236 177 245 Q112 258 74 225 Q48 198 58 130Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <path d="M73 84 Q83 53 111 43" fill="none" stroke="#ffffff" strokeWidth="5" opacity=".1" strokeLinecap="round" />
            </>
          )}

          {type==='akhwat'&&hijabModel!=='classic'&&<g fill={hijabColor} stroke={tint(hijabColor,-.25)} strokeWidth="2"><path d={hijabModel==='pashmina'?'M56 157Q72 224 145 218L188 193 213 292Q169 306 143 258L72 240Z':hijabModel==='square'?'M57 154Q80 224 130 225Q182 222 206 156L218 232 131 285 42 232Z':hijabModel==='khimar'?'M55 149Q70 220 130 223Q190 220 207 149L238 287Q130 332 23 287Z':hijabModel==='instant'?'M54 147Q65 220 131 222Q199 218 206 147L221 241Q130 271 43 241Z':hijabModel==='layered'?'M52 153Q85 222 130 218L206 177 220 252 173 274 72 248Z':'M55 151Q80 222 130 221Q180 222 205 151L226 259Q130 283 36 259Z'}/>{hijabModel==='pleated'?<g fill="none" stroke={tint(hijabColor,.2)}>{[65,85,105,125,145,165,185].map(x=><path key={x} d={`M${x} 225l${(x-130)*.35} 37`}/>)}</g>:<path d="M70 219Q130 255 195 226" fill="none" stroke={tint(hijabColor,.23)} strokeWidth="3"/>}{hijabModel==='layered'&&<path d="M64 221Q133 265 204 207L213 228Q130 287 66 244Z" fill={tint(hijabColor,.13)}/>}</g>}
          <AvatarAccessories accessory={accessory} color={accessoryColor} type={type}/>
        </svg>
      </div>
      {showName && <span className="avatar-name">{name || 'Pengunjung'}</span>}
    </div>
  );
}

function WorldAvatar({ profile, size = 'world-avatar', className = '', seated = false }) {
  const selected = profile || {};
  return (
    <Avatar
      type={selected.avatar || 'akhwat'}
      outfit={selected.outfit || 'rose'}
      accessory={selected.accessory || 'none'}
      accessoryColor={selected.accessoryColor || '#e95d91'}
      hijabColor={selected.hijabColor || '#263b5b'}
      pantsColor={selected.pantsColor || '#617b9a'}
      hairStyle={selected.hairStyle || 'classic'}
      shirtColor={selected.shirtColor} shirtModel={selected.shirtModel} pantsModel={selected.pantsModel} hijabModel={selected.hijabModel} shoeColor={selected.shoeColor}
      size={size}
      seated={seated}
      className={className}
    />
  );
}

function Brand({ onClick }) {
  return (
    <button className="brand-lockup" onClick={onClick} aria-label="Kembali ke beranda">
      <img className="brand-logo-3d" src="/images/kheewar-logo-3d.svg" alt="Kheewar" />
    </button>
  );
}

function WelcomeScreen({ onContinue }) {
  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info,setInfo]=useState(''),[busy,setBusy]=useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@gmail\.com$/i.test(normalizedEmail)) {
      setError('Gunakan alamat Gmail yang valid (contoh: nama@gmail.com).');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if(busy)return;
    setInfo('');
    if(mode==='signup'&&(!name.trim()||password!==confirm)){setError('Isi nama dan pastikan konfirmasi kata sandi sama.');return;}
    setBusy(true);
    try{
      const c=cloudClient();
      if(mode==='signup'){
        const {data,error}=await c.auth.signUp({email:normalizedEmail,password,options:{data:{name:name.trim()}}});
        if(error)throw error;
        if(!data.session){setInfo('Cek email untuk konfirmasi akun, lalu masuk kembali dengan email dan kata sandi yang baru.');setMode('login');return;}
      }else{
        const {error}=await c.auth.signInWithPassword({email:normalizedEmail,password});if(error)throw error;
      }
      await onContinue();
    }catch(e){setError(e.message||'Tidak dapat masuk. Coba lagi.');}finally{setBusy(false);}

  }

  return (
    <main className="welcome-page">
      <div className="welcome-nav">
        <Brand onClick={() => setMode('signup')} />
        <div className="nav-caption"><span className="nav-world-icon" aria-hidden="true">🌍</span><span className="status-dot" /> Dunia percakapan bahasa Arab</div>
      </div>
      <section className="welcome-hero">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR WORLD. YOUR AVATAR. YOUR CONVERSATION.</div>
          <h1>Bahasa Arab jadi lebih seru saat <em>bertemu teman baru.</em></h1>
          <p>Jelajahi dunia virtual, temukan teman dari berbagai negara, dan latih percakapan bahasa Arab tanpa perlu menampilkan wajah asli.</p>
          <div className="welcome-benefits">
            <div className="welcome-benefit"><span className="benefit-icon benefit-shield" aria-hidden="true">🛡️</span><span>Identitas lewat avatar</span></div>
            <div className="welcome-benefit"><span className="benefit-icon benefit-globe" aria-hidden="true">🌍</span><span>Teman lintas negara</span></div>
            <div className="welcome-benefit"><span className="benefit-icon benefit-chat" aria-hidden="true">💬</span><span>Praktik percakapan nyata</span></div>
          </div>
          <div className="welcome-art-note"><span className="note-stars">✦ ✧</span><span>اِفْتَحْ عَالَمَكَ وَتَحَدَّثْ بِالْعَرَبِيَّةِ</span></div>
        </div>
        <div className="auth-card">
          <div className="auth-card-top">
            <div className="auth-icon"><span className="auth-icon-3d" aria-hidden="true">🌐</span><i aria-hidden="true" /></div>
            <div><h2>{mode === 'signup' ? 'Mulai petualanganmu' : 'Selamat datang kembali'}</h2><p>{mode === 'signup' ? 'Buat akun Kheewar untuk masuk ke dunia virtual.' : 'Masuk ke akun Kheewar milikmu.'}</p></div>
          </div>
          <div className="auth-tabs"><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }}>Daftar</button><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Masuk</button></div>
          <form onSubmit={submit} className="auth-form">
            {mode === 'signup' && <label><span>Nama panggilan</span><div className="input-wrap"><span className="input-icon-3d"><UserRound size={15} /></span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Aisyah" autoComplete="name" /></div></label>}
            <label><span>Alamat Gmail</span><div className="input-wrap"><span className="input-icon-3d"><Mail size={15} /></span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@gmail.com" autoComplete="email" /></div></label>
            <label><span>Kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div></label>
            {mode === 'signup' && <label><span>Ulangi kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Masukkan ulang kata sandi" autoComplete="new-password" /></div></label>}
            {error && <div className="form-error">{error}</div>}
            {info&&<p role="status" className="v13-auth-info">{info}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy?'Menghubungkan…':mode === 'signup' ? 'Buat akun & pilih avatar' : 'Masuk ke Kheewar'} <ArrowRight size={17} /></button>
          </form>
          <div className="privacy-note"><span className="privacy-icon-3d"><ShieldCheck size={14} /></span><span>Akun dilindungi Supabase Auth. Progres disimpan online agar dapat dilanjutkan pada perangkat lain.</span></div>
        </div>
      </section>
      <div className="welcome-bottom"><span>© 2026 Kheewar Virtual World</span><span>تعَلَّمْ · تَحَدَّثْ · تَعَارَفْ</span></div>
    </main>
  );
}

function AvatarSetup({ profile, progress, onSave, onBack }) {
 const [draft,setDraft]=useState(()=>allowedStyle(profile,progress));
 const patch=(key,value)=>setDraft(d=>key==='accessory'?equipModel(d,progress,findModel('accessory',value)):key==='accessoryColor'?{...d,accessoryColor:value,accessoryColorsByModel:{...d.accessoryColorsByModel,[d.accessory]:value}}:{...d,[key]:value});
 const switchType=avatar=>setDraft(d=>allowedStyle({...d,avatar},progress));
 const colorRow=(field,title)=><div className="v7-color-section"><b>{title}</b><div className="v7-swatches">{palette.map(c=><button type="button" key={c.color} className={draft[field]===c.color?'selected':''} aria-label={`${title}: ${c.name}`} title={c.name} aria-pressed={draft[field]===c.color} onClick={()=>patch(field,c.color)} style={{background:c.color}}>{draft[field]===c.color?'✓':''}</button>)}</div><label className="v7-custom-color">Warna lainnya <input type="color" value={draft[field]} onChange={e=>patch(field,e.target.value)}/></label></div>;
 const modelRow=(field,title)=><div className="v7-model-section"><b>{title}</b><div className="v7-model-grid">{catalog.filter(i=>i.field===field&&fits(i,draft.avatar)&&owned(progress,i)).map(i=><button type="button" className={draft[field]===i.value?'selected':''} key={i.id} onClick={()=>patch(field,i.value)} aria-pressed={draft[field]===i.value}><WorldAvatar profile={{...draft,[field]:i.value}} size="room-avatar"/><span>{i.name}</span></button>)}</div></div>;
 return <main className="setup-page v7-studio"><header className="simple-header"><Brand onClick={onBack}/><button className="text-back" onClick={onBack}><ArrowLeft size={16}/> Kembali</button></header><div className="setup-heading"><div className="eyebrow"><Sparkles size={14}/> AVATAR STUDIO</div><h1>Gaya kamu, dunia kamu!</h1><p>Semua warna gratis. Koleksi model baru bisa dibuka lewat Toko.</p></div><section className="avatar-studio"><div className="avatar-preview-panel v7-preview"><div className="preview-label"><span>LIVE PREVIEW</span><span className="preview-live"><i/> {draft.avatar==='ikhwan'?'IKHWAN':'AKHWAT'}</span></div><div className="avatar-preview-stage"><div className="preview-orbit orbit-a"/><div className="preview-orbit orbit-b"/><WorldAvatar profile={draft} size="hero-avatar"/><div className="preview-spark spark-a">✦</div></div><div className="preview-user"><div><b>{profile.name}</b><span>Gaya pilihanmu</span></div><span className="ready-pill">✓ Siap menjelajah</span></div></div><div className="customize-panel"><div className="v7-section-title">01 · Pilih karakter</div><div className="character-choices">{['akhwat','ikhwan'].map(t=><button key={t} className={`character-choice ${draft.avatar===t?'selected':''}`} onClick={()=>switchType(t)}><WorldAvatar profile={{...draft,avatar:t}} size="choice-avatar"/><span><b>{t==='akhwat'?'Akhwat':'Ikhwan'}</b><small>Pilih karakter</small></span>{draft.avatar===t&&<Check size={16}/>}</button>)}</div><div className="v7-section-title">02 · Warna gratis</div>{colorRow('shirtColor','Warna baju')}{colorRow('pantsColor','Warna celana')}{colorRow('shoeColor','Warna sepatu')}{draft.avatar==='akhwat'&&colorRow('hijabColor','Warna kerudung')}<div className="v7-section-title">03 · Koleksi model yang dimiliki</div><p className="v7-studio-note">Pilih model yang sudah dibeli di Toko, atau gunakan model dasar tanpa biaya.</p>{modelRow('shirtModel','Model baju')}{modelRow('pantsModel','Model celana')}{draft.avatar==='akhwat'?modelRow('hijabModel','Model kerudung'):modelRow('hairStyle','Model rambut')}{modelRow('accessory','Aksesori')}{draft.accessory!=='none'&&colorRow('accessoryColor','Warna aksesori (gratis setelah dibeli)')}<button className="primary-button save-avatar-button" onClick={()=>onSave(allowedStyle(draft,progress))}>Simpan avatar & masuk dunia <ArrowRight size={17}/></button></div></section></main>;
}

function MapScreen({ profile, progress, onOpenRoom, onCustomize, onLogout, onClaim, onBuy, onEquip, onQuiz, onMarkPanelRead }) {
  const [showDestinations, setShowDestinations] = useState(false);
  const [activePanel, setActivePanel] = useState(null);
  const [toast, setToast] = useState('');
  const [walkingTo, setWalkingTo] = useState(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 53.8, y: 87.5, scale: 0.92 });
  const [routeProgress, setRouteProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [journeyArrived, setJourneyArrived] = useState(false);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const walkToDestination = (place) => {
    if (!place || walkingTo) return;
    setShowDestinations(false);
    setActivePanel(null);
    setPlayerPosition({ x: 53.8, y: 87.5, scale: 0.92 });
    setRouteProgress(0);
    setCurrentStep(0);
    setJourneyArrived(false);
    setWalkingTo(place);
    showToast(`Rute menuju ${place.name} sudah disiapkan.`);
  };

  useEffect(() => {
    if (!walkingTo) return undefined;
    const route = destinationRoutes[walkingTo.id] || destinationRoutes.plaza;
    const destination = walkingTo;
    const target = destinationWalkPositions[destination.id] || destinationWalkPositions.plaza;
    const duration = 4800;
    const startedAt = Date.now();
    let finishTimer;
    const timer = window.setInterval(() => {
      const progress = Math.min((Date.now() - startedAt) / duration, 1);
      const segmentCount = route.points.length - 1;
      const segmentPosition = progress * segmentCount;
      const segmentIndex = Math.min(Math.floor(segmentPosition), segmentCount - 1);
      const localProgress = progress >= 1 ? 1 : segmentPosition - segmentIndex;
      const eased = localProgress * localProgress * (3 - 2 * localProgress);
      const from = route.points[segmentIndex];
      const to = route.points[Math.min(segmentIndex + 1, route.points.length - 1)];
      const x = from.x + (to.x - from.x) * eased;
      const y = from.y + (to.y - from.y) * eased;
      const scale = 0.92 + ((target.scale || 0.82) - 0.92) * progress;

      setPlayerPosition({ x: progress >= 1 ? target.x : x, y: progress >= 1 ? target.y : y, scale });
      setRouteProgress(progress);
      setCurrentStep(Math.min(route.steps.length - 1, Math.floor(progress * route.steps.length)));

      if (progress >= 1) {
        window.clearInterval(timer);
        setJourneyArrived(true);
        finishTimer = window.setTimeout(() => {
          setWalkingTo(null);
          onOpenRoom(destination);
        }, 950);
      }
    }, 40);

    return () => {
      window.clearInterval(timer);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, [walkingTo, onOpenRoom]);

  const menuItems = [
    { id: 'home', label: 'Beranda', emoji: '🏠' },
    { id: 'missions', label: 'Misi', emoji: '📘' },
    { id: 'store', label: 'Toko', emoji: '🏪' },
    { id: 'ranking', label: 'Peringkat', emoji: '🏆' },
    { id: 'inventory', label: 'Inventori', emoji: '🎒' },
  ];

  const level = levelInfo(progress.xp);

  const claimableMissions = (() => {
    const daily = dailyMissions(progress);
    const keys = daily.filter(item => item.done >= item.target && !progress.events[item.key]).map(item => item.key);
    const baseDailyDone = daily.filter(item => !item.optional).every(item => progress.events[item.key]);
    if (baseDailyDone && !progress.events[`daily-bonus:${dayKey()}`]) keys.push('daily-bonus');
    places.forEach(place => {
      const objects = (roomObjects[place.id] || []).filter(obj => obj.arabic && obj.meaning);
      if (objects.length && objects.every(obj => progress.events[`object:${place.id}:${obj.id}`]) && !progress.events[`mission:${place.id}`]) {
        keys.push(`mission:${place.id}`);
      }
    });
    return keys;
  })();

  const missionsReadKey = claimableMissions.length ? `ui-read:missions:${claimableMissions.join('|')}` : '';
  const hasMissionBadge = Boolean(missionsReadKey) && !progress.events[missionsReadKey];
  const latestHistoryKey = progress.history[0]?.date ? `ui-read:notifications:${progress.history[0].date}` : '';
  const hasNotificationsBadge = Boolean(latestHistoryKey) && !progress.events[latestHistoryKey];

  const openPanel = (id) => {
    if (!id) {
      setActivePanel(null);
      return;
    }
    setActivePanel(id);
    if (id === 'missions' && missionsReadKey) onMarkPanelRead?.(missionsReadKey);
    if (id === 'notifications' && latestHistoryKey) onMarkPanelRead?.(latestHistoryKey);
  };

  const handleMenu = (id) => {
    if (id === 'home') {
      openPanel(null);
      setShowDestinations(false);
      showToast('Kamu sedang berada di Beranda Kheewar.');
      return;
    }
    openPanel(id);
  };

  const selectedWorldOutfit = {color:normalizeStyle(profile).shirtColor};
  const worldThemeStyle = {
    '--avatar-world-color': selectedWorldOutfit.color,
    '--avatar-world-secondary': profile.avatar === 'akhwat'
      ? (profile.hijabColor || '#263b5b')
      : (profile.pantsColor || '#617b9a'),
  };
  const activeRoute = walkingTo ? (destinationRoutes[walkingTo.id] || destinationRoutes.plaza) : null;
  const routeMarkerPoints = activeRoute
    ? activeRoute.steps.map((step, index) => activeRoute.points[Math.min(
        activeRoute.points.length - 1,
        Math.ceil(((index + 1) / activeRoute.steps.length) * (activeRoute.points.length - 1)),
      )])
    : [];

  return (
    <main className="immersive-world">
      <div className="immersive-scene" style={worldThemeStyle}>
        <img
          className="immersive-map-art"
          src="/images/kheewar-magical-learning-hub.webp"
          alt="Peta dunia Kheewar bergaya game 3D dengan home, perpustakaan, café, lounge, plaza, souq, taman, dan ruang belajar"
        />
        <div className="immersive-map-shade" />
        <div className="immersive-avatar-atmosphere" aria-hidden="true" />

        {activeRoute && (
          <svg className="journey-route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label={`Jalur perjalanan menuju ${walkingTo.name}`}>
            <polyline
              className="journey-route-line"
              points={activeRoute.points.map((point) => `${point.x},${point.y}`).join(' ')}
            />
            {routeMarkerPoints.map((point, index) => (
              <g
                key={`${walkingTo.id}-step-${index}`}
                className={`journey-route-marker ${journeyArrived || index <= currentStep ? 'is-reached' : ''}`}
                transform={`translate(${point.x} ${point.y})`}
              >
                <circle r="2.35" />
                <text y=".15">{index + 1}</text>
              </g>
            ))}
          </svg>
        )}

        {/* One live avatar uses the exact appearance selected in Avatar Studio. */}
        <div
          className={`world-avatar-runner ${walkingTo ? 'is-walking' : ''}`}
          style={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%`, '--runner-scale': playerPosition.scale }}
          aria-label={`${profile.name} sedang ${walkingTo ? `berjalan ke ${walkingTo.name}` : 'berada di dunia Kheewar'}`}
        >
          <span className="world-avatar-ground-shadow" />
          <WorldAvatar profile={profile} size="world-avatar" className="world-avatar-sprite" />
        </div>

        {walkingTo && activeRoute && (
          <section className={`journey-guide ${journeyArrived ? 'is-arrived' : ''}`} aria-live="polite" aria-label={`Panduan perjalanan menuju ${walkingTo.name}`}>
            <div className="journey-guide-heading">
              <span className="journey-guide-compass">🧭</span>
              <div className="journey-guide-title">
                <b>{journeyArrived ? `Tiba di ${walkingTo.name}` : `Menuju ${walkingTo.name}`}</b>
                <small>{journeyArrived ? 'Perjalanan selesai' : `Langkah ${currentStep + 1} dari ${activeRoute.steps.length}`}</small>
              </div>
              <strong>{Math.round(routeProgress * 100)}%</strong>
            </div>
            <div className="journey-guide-progress"><i style={{ width: `${routeProgress * 100}%` }} /></div>
            <ol className="journey-step-list">
              {activeRoute.steps.map((step, index) => (
                <li key={`${walkingTo.id}-instruction-${index}`} className={journeyArrived || index < currentStep ? 'is-complete' : index === currentStep ? 'is-current' : ''}>
                  <span className="journey-step-number">{journeyArrived || index < currentStep ? '✓' : index + 1}</span>
                  <span className="journey-step-copy"><b>Langkah {index + 1}</b><small>{step}</small></span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className={`world-walking-status ${walkingTo ? 'is-active' : 'is-idle'}`} role="status" aria-live="polite">
          <span className="walking-status-icon">{walkingTo ? '✦' : '⌖'}</span>
          {walkingTo ? (journeyArrived ? `Tiba di ${walkingTo.name}` : `Menuju ${walkingTo.name}...`) : 'Pilih bangunan untuk mulai menjelajah'}
        </div>

        {/* Native profile card replaces the fixed sample profile baked into the map artwork. */}
        <section className="game-profile-card" aria-label={`Profil ${profile.name}`}>
          <button className="game-profile-avatar" onClick={onCustomize} aria-label="Ubah avatar">
            <WorldAvatar profile={profile} size="profile-avatar" className="profile-world-avatar" />
          </button>
          <div className="game-profile-copy">
            <b>{profile.name}</b>
            <div className="game-profile-level"><span>Level {level.level}</span><small>{progress.xp.toLocaleString('id-ID')} XP</small></div>
            <div className="game-profile-xp" role="progressbar" aria-label="Progress pengalaman" aria-valuenow={Math.round(level.percent)} aria-valuemin={0} aria-valuemax={100} title={`${level.next-progress.xp} XP lagi`}><i style={{width:`${level.percent}%`}} /></div>
          </div>
          <button className="game-profile-edit" onClick={onCustomize} aria-label="Edit profil dan avatar" title="Edit avatar"><Pencil size={17} strokeWidth={2.8} /></button>
        </section>

        {/* The destination plaques are part of the map artwork; these transparent hit areas make each one interactive. */}
        <div className="destination-hotspots" aria-label="Destinasi dunia Kheewar">
          <button className="immersive-hotspot hotspot-home" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'home'))} aria-label="Masuk ke Home" title="Home" />
          <button className="immersive-hotspot hotspot-library" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'library'))} aria-label="Masuk ke Perpustakaan" title="Perpustakaan" />
          <button className="immersive-hotspot hotspot-cafe" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'cafe'))} aria-label="Masuk ke Café" title="Café" />
          <button className="immersive-hotspot hotspot-lounge" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'lounge'))} aria-label="Masuk ke Lounge" title="Lounge" />
          <button type="button" className="immersive-hotspot hotspot-plaza" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'plaza'))} aria-label="Masuk ke Plaza" title="Plaza">
            <span className="plaza-destination-plaque">
              <span className="plaza-destination-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 4v10M16 5C10 5 8 8 8 12M16 5c6 0 8 3 8 7M16 8c-3 0-4 2-4 4m4-4c3 0 4 2 4 4" stroke="#fff8ef" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M8 14h16c-.6 3.6-3.4 5-8 5s-7.4-1.4-8-5ZM14 19h4l1 6h-6l1-6ZM4 25h24c-1 3-5.2 4.5-12 4.5S5 28 4 25Z" fill="#fff4e6" stroke="#fffdf8" strokeWidth="1" strokeLinejoin="round"/>
                </svg>
              </span>
              <strong>Plaza</strong>
            </span>
          </button>
          <button className="immersive-hotspot hotspot-souq" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'souq'))} aria-label="Masuk ke Souq" title="Souq" />
          <button className="immersive-hotspot hotspot-garden" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'garden'))} aria-label="Masuk ke Taman" title="Taman" />
          <button className="immersive-hotspot hotspot-study" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'study'))} aria-label="Masuk ke Ruang Belajar" title="Ruang Belajar" />
        </div>

        <nav className="immersive-sidebar" aria-label="Menu utama">
          {menuItems.map(item => {
            const showBadge = (item.id === 'missions' && hasMissionBadge) || (item.id === 'notifications' && hasNotificationsBadge);
            return (
              <button key={item.id} className={`immersive-hotspot side-${item.id}`} onClick={() => handleMenu(item.id)} aria-label={item.label} title={item.label}>
                {showBadge && <span className="hotspot-alert-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        <span className="v6-hud-balance coins" aria-label={`${progress.coins} koin`}>{progress.coins.toLocaleString('id-ID')}</span>
        <span className="v6-hud-balance gems" aria-label={`${progress.gems} permata`}>{progress.gems.toLocaleString('id-ID')}</span>
        <button className="immersive-hotspot coins-hotspot" onClick={() => openPanel('store')} aria-label="Toko koin" title="Toko koin" />
        <button className="immersive-hotspot gems-hotspot" onClick={() => openPanel('store')} aria-label="Toko permata" title="Toko permata" />
        <button className="immersive-hotspot notifications-hotspot" onClick={() => openPanel('notifications')} aria-label="Notifikasi" title="Notifikasi">
          {hasNotificationsBadge && <span className="hotspot-alert-dot hotspot-alert-dot-bell" aria-hidden="true" />}
        </button>
        <button className="immersive-hotspot settings-hotspot" onClick={() => setActivePanel('settings')} aria-label="Pengaturan" title="Pengaturan" />
        <button className="immersive-hotspot choose-destination-hotspot" disabled={Boolean(walkingTo)} onClick={() => setShowDestinations(true)} aria-label="Pilih destinasi" title="Pilih Destinasi" />

        {!walkingTo && <div className="immersive-accessibility-hint">Pilih bangunan untuk masuk · Semua destinasi bisa diklik</div>}
      </div>

      {showDestinations && (
        <div className="game-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowDestinations(false); }}>
          <section className="game-dialog destination-dialog" role="dialog" aria-modal="true" aria-labelledby="destination-dialog-title">
            <button className="game-dialog-close" onClick={() => setShowDestinations(false)} aria-label="Tutup"><X size={19} /></button>
            <span className="game-dialog-eyebrow">WORLD 01 · KHEEWAR</span>
            <h2 id="destination-dialog-title">Mau pergi ke mana?</h2>
            <p>Pilih tempat untuk memulai percakapan bahasa Arab.</p>
            <div className="destination-dialog-grid">
              {places.map(place => (
                <button key={place.id} className="destination-dialog-place" onClick={() => walkToDestination(place)}>
                  <span>{place.icon}</span><b>{place.name}</b><small>{place.subtitle}</small><em>{place.level}</em><ArrowRight size={15} />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activePanel && <AdventurePanel key={activePanel} panel={activePanel} close={()=>openPanel(null)} profile={profile} progress={progress} catalog={catalog} places={places} roomObjects={roomObjects} onClaim={onClaim} onBuy={onBuy} onEquip={onEquip} onQuiz={onQuiz} onVisit={walkToDestination} onCustomize={onCustomize} onLogout={onLogout} AvatarView={WorldAvatar} onPanel={openPanel} />}
      {toast && <div className="immersive-toast">✦ {toast}</div>}
    </main>
  );
}


const studyGuestSlots = [
  { x: 31, y: 73 },
  { x: 67, y: 71 },
  { x: 80, y: 63 },
];

const classroomSeats = [
  { id: 'front-left', label: 'Kursi kiri depan', x: 24, y: 83, sitX: 24, sitY: 84, hitW: 7, hitH: 9, facing: 'back' },
  { id: 'front-mid-left', label: 'Kursi kiri belakang', x: 34, y: 65, sitX: 34, sitY: 66, hitW: 7, hitH: 9, facing: 'back' },
  { id: 'front-mid-right', label: 'Kursi kanan belakang', x: 68, y: 65, sitX: 68, sitY: 66, hitW: 7, hitH: 9, facing: 'back' },
  { id: 'front-right', label: 'Kursi kanan depan', x: 76, y: 85, sitX: 76, sitY: 86, hitW: 7, hitH: 9, facing: 'back' },
  { id: 'middle-left', label: 'Kursi sisi kiri', x: 12, y: 66, sitX: 12, sitY: 67, hitW: 7, hitH: 9, facing: 'back' },
  { id: 'middle-right', label: 'Kursi sisi kanan', x: 92, y: 66, sitX: 92, sitY: 67, hitW: 7, hitH: 9, facing: 'back' }
];
const destinationSeats = {
  home: [
    { id: 'home-sofa-left', label: 'Sofa kiri', x: 20, y: 77, sitX: 22.5, sitY: 86.8, hitW: 6, hitH: 7, facing: 'right', exitX: 47, exitY: 91 },
    { id: 'home-sofa-right', label: 'Sofa kanan', x: 35, y: 72, sitX: 35.8, sitY: 82.8, hitW: 6, hitH: 7, facing: 'right', exitX: 52, exitY: 89 }
  ],
  library: [
    { id: 'library-reading-left', label: 'Kursi baca kiri', x: 25.5, y: 75.5, sitX: 26.8, sitY: 85.6, hitW: 6, hitH: 7, facing: 'right', exitX: 38, exitY: 91 },
    { id: 'library-reading-chair', label: 'Kursi baca kanan', x: 74, y: 75.5, sitX: 72.8, sitY: 85.6, hitW: 6, hitH: 7, facing: 'left', exitX: 62, exitY: 91 }
  ],
  cafe: [
    { id: 'cafe-seat-middle', label: 'Sofa kiri meja depan', x: 60.4, y: 83.5, sitX: 63.2, sitY: 91.8, hitW: 6, hitH: 7, facing: 'right' },
    { id: 'cafe-seat-front', label: 'Sofa kanan meja depan', x: 94.1, y: 83.5, sitX: 90.1, sitY: 91.8, hitW: 6, hitH: 7, facing: 'left' },
    { id: 'cafe-seat-back', label: 'Sofa meja belakang', x: 68.5, y: 54.8, sitX: 69.7, sitY: 65.5, hitW: 6, hitH: 7, facing: 'right' }
  ],
  lounge: [
    { id: 'lounge-left', label: 'Sofa kiri', x: 17, y: 68, sitX: 17, sitY: 74, hitW: 8, hitH: 10, facing: 'right' },
    { id: 'lounge-center', label: 'Sofa tengah', x: 50, y: 60, sitX: 50, sitY: 66, hitW: 8, hitH: 10, facing: 'front' },
    { id: 'lounge-right', label: 'Sofa kanan', x: 84, y: 69, sitX: 84, sitY: 75, hitW: 8, hitH: 10, facing: 'left' }
  ],
  plaza: [
    { id: 'plaza-bench-left', label: 'Bangku kiri depan', x: 17, y: 81, sitX: 18, sitY: 86, hitW: 8, hitH: 10, facing: 'right' },
    { id: 'plaza-bench-back', label: 'Bangku dekat gerbang', x: 31, y: 55, sitX: 31, sitY: 60, hitW: 8, hitH: 10, facing: 'front' },
    { id: 'plaza-bench-right', label: 'Bangku kanan', x: 73, y: 58, sitX: 73, sitY: 63, hitW: 8, hitH: 10, facing: 'front' },
  ],
  souq: [],
  garden: [
    { id: 'garden-bench-left', label: 'Bangku taman kiri', x: 69.5, y: 54.5, sitX: 69.3, sitY: 63.5, hitW: 6, hitH: 7, facing: 'left', exitX: 65, exitY: 73 },
    { id: 'garden-bench-right', label: 'Bangku taman kanan', x: 87.0, y: 56.5, sitX: 87.0, sitY: 65.5, hitW: 6, hitH: 7, facing: 'left', exitX: 84, exitY: 74 }
  ],
};

function RoomScreen({ profile, place, progress, onBack, onCustomize, onLearn, onListen, onSocial, onCafeOrder }) {
  const scenario = practiceScenarios[place.id] || practiceScenarios.study;
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Kheewar Guide', text: `أَهْلًا وَسَهْلًا! Selamat datang di ${place.name}. Pilih objek untuk mempelajari kosakata, lalu ajak teman yang sedang berada di ruangan ini untuk bercakap-cakap.`, system: true },
  ]);
  const [draft, setDraft] = useState('');
  const [activeObject, setActiveObject] = useState(null);
  const [isPronouncing, setIsPronouncing] = useState(false);
  const [members, setMembers] = useState([]);
  const [roomUserId, setRoomUserId] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [connectionMessage, setConnectionMessage] = useState('Menghubungkan ke ruang bersama...');
  const [voiceState, setVoiceState] = useState('idle');
  const [voicePeerName, setVoicePeerName] = useState('');
  const [incomingCall, setIncomingCall] = useState(null);
  const [muted, setMuted] = useState(false);
  const [remoteStream, setRemoteStream] = useState(null);
  const [micHint, setMicHint] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState('');
  const theme = roomThemes[place.id] || roomThemes.plaza;
  const baseObjects = roomObjects[place.id] || roomObjects.plaza;
  const recognitionRef = useRef(null);
  const roomConnectionRef = useRef(null);
  const signalHandlerRef = useRef(null);
  const roomUserIdRef = useRef('');
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const voiceCallRef = useRef(null);
  const socialRef = useRef(onSocial); socialRef.current = onSocial;
  const chatRef = useRef(newChatTracker(dayKey()));
  const membersRef = useRef([]);
  const [callSeconds,setCallSeconds] = useState(0);
  function chatTracker(){if(chatRef.current.day!==dayKey())chatRef.current=newChatTracker(dayKey());return chatRef.current;}
  useEffect(()=>{if(voiceState==='idle')return;const tick=()=>{const c=voiceCallRef.current;setCallSeconds(c?.clock?connectedSeconds(c.clock,performance.now()):0);};tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);},[voiceState]);
  const pendingIceRef = useRef([]);
  const isStudyHall = place.id === 'study';
  const objects = baseObjects.filter((object) => !(isStudyHall && ['clock', 'paperPlane', 'bag'].includes(object.id)));
  const seats = isStudyHall ? classroomSeats : (destinationSeats[place.id] || destinationSeats.plaza);
  const hasSeatOptions = seats.length > 0;
  const [playerPosition, setPlayerPosition] = useState({ x: 50, y: 84, facing: 'front', seatId: null, moving: false });
  const playerPositionRef = useRef(playerPosition);
  const moveTimeoutRef = useRef(null);
  const lastPresenceSentAtRef = useRef(0);
  const [classroomBoardText, setClassroomBoardText] = useState('');
  const classroomBoardTextRef = useRef(classroomBoardText);
  classroomBoardTextRef.current = classroomBoardText;
  const [boardDraft, setBoardDraft] = useState('');
  const [paperText, setPaperText] = useState('');
  const [paperDraft, setPaperDraft] = useState('');
  const [classroomModal, setClassroomModal] = useState(null);
  const [playerAction, setPlayerAction] = useState('');
  const [showChat, setShowChat] = useState(false);
  useEffect(() => { if (incomingCall || voiceState !== 'idle') setShowChat(true); }, [incomingCall, voiceState]);
  useEffect(() => { window.dispatchEvent(new CustomEvent('kheewar:music-duck', {detail: voiceState !== 'idle' || isListening || isPronouncing})); return () => window.dispatchEvent(new CustomEvent('kheewar:music-duck', {detail: false})); }, [voiceState, isListening, isPronouncing]);

  roomUserIdRef.current = roomUserId;
  playerPositionRef.current = playerPosition;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return undefined;
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) setDraft((old) => old ? `${old} ${transcript}` : transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => {
      try { recognition.stop(); } catch {}
    };
  }, []);

  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.play?.().catch(() => {});
    }
  }, [remoteStream]);

  useEffect(() => {
    if (moveTimeoutRef.current) window.clearTimeout(moveTimeoutRef.current);
    const initialPosition = { x: 50, y: 84, facing: 'front', seatId: null, moving: false };
    playerPositionRef.current = initialPosition;
    setPlayerPosition(initialPosition);
    setClassroomModal(null);
    setPlayerAction('');
    setActiveObject(null);
  }, [place.id]);

  const paperStorageKey = `kheewar-destination-paper:${place.id}:${profile.id || profile.name || 'guest'}`;
  const boardStorageKey = `kheewar-classroom-board:${place.id}`;

  useEffect(() => {
    if (isStudyHall) {
      try { setClassroomBoardText(localStorage.getItem(boardStorageKey) || ''); }
      catch { setClassroomBoardText(''); }
    }
    try { setPaperText(localStorage.getItem(paperStorageKey) || ''); }
    catch { setPaperText(''); }
  }, [isStudyHall, boardStorageKey, paperStorageKey]);

  useEffect(() => {
    if (!isStudyHall) return;
    try { localStorage.setItem(boardStorageKey, classroomBoardText); } catch {}
  }, [isStudyHall, boardStorageKey, classroomBoardText]);

  useEffect(() => {
    try { localStorage.setItem(paperStorageKey, paperText); } catch {}
  }, [paperStorageKey, paperText]);

  useEffect(() => () => {
    if (moveTimeoutRef.current) window.clearTimeout(moveTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!isStudyHall || !roomConnectionRef.current?.connected) return;
    roomConnectionRef.current.updatePresence({ boardText: classroomBoardText }).catch(() => {});
  }, [isStudyHall, classroomBoardText]);

  function syncPlayerPosition(nextPosition, force = false) {
    playerPositionRef.current = nextPosition;
    setPlayerPosition(nextPosition);
    const now = Date.now();
    const shouldPublish = force || !nextPosition.moving || now - lastPresenceSentAtRef.current >= 100;
    if (roomConnectionRef.current?.connected && shouldPublish) {
      lastPresenceSentAtRef.current = now;
      roomConnectionRef.current.updatePresence({ classroomPosition: nextPosition }).catch(() => {});
    }
  }

  function movePlayer(direction) {
    const current = playerPositionRef.current;
    const stepX = 3.0;
    const stepY = 2.7;
    let nextX = current.x;
    let nextY = current.y;
    let facing = current.facing;
    if (place.id === 'cafe' && current.seatId) { nextX = 50; nextY = current.seatId === 'cafe-seat-back' ? 73 : 88; }
    const exitSeat = seats.find(seat => seat.id === current.seatId && seat.exitX != null);
    if (exitSeat) { nextX = exitSeat.exitX; nextY = exitSeat.exitY; }
    if (direction === 'left') { nextX -= stepX; facing = 'left'; }
    if (direction === 'right') { nextX += stepX; facing = 'right'; }
    if (direction === 'up') { nextY -= stepY; facing = 'back'; }
    if (direction === 'down') { nextY += stepY; facing = 'front'; }
    const bounds = { minX: 9, maxX: 91, minY: ({study:55,home:68,library:67,cafe:59,lounge:65,plaza:30,souq:62,garden:53})[place.id] || 55, maxY: 92 };
    syncPlayerPosition({
      x: Math.min(bounds.maxX, Math.max(bounds.minX, nextX)),
      y: Math.min(bounds.maxY, Math.max(bounds.minY, nextY)),
      facing,
      seatId: null,
      moving: true,
    });
    if (moveTimeoutRef.current) window.clearTimeout(moveTimeoutRef.current);
    moveTimeoutRef.current = window.setTimeout(() => {
      const latest = playerPositionRef.current;
      syncPlayerPosition({ ...latest, moving: false });
    }, 220);
  }

  function sitAtSeat(seat) {
    if (!seat) return;
    const occupiedByOther = members.some((member) => member.userId !== roomUserId && member.classroomPosition?.seatId === seat.id);
    if (occupiedByOther) {
      setToast('Kursi ini sedang ditempati teman. Pilih kursi lain, ya.');
      window.setTimeout(() => setToast(''), 2200);
      return;
    }
    if (moveTimeoutRef.current) window.clearTimeout(moveTimeoutRef.current);
    const next = { x: seat.sitX ?? seat.x, y: seat.sitY ?? seat.y, facing: seat.facing || (isStudyHall ? 'back' : 'front'), seatId: seat.id, moving: false };
    syncPlayerPosition(next);
    setToast(`Kamu duduk di ${seat.label}.`);
    window.setTimeout(() => setToast(''), 2400);
  }

  function standUp() {
    const current = playerPositionRef.current;
    const exit = place.id === 'cafe' && current.seatId ? { x: 50, y: current.seatId === 'cafe-seat-back' ? 73 : 88, facing: 'front' } : { y: Math.min(92, current.y + 2.5) };
    const exitSeat = seats.find(seat => seat.id === current.seatId && seat.exitX != null);
    syncPlayerPosition({ ...current, ...exit, ...(exitSeat ? { x: exitSeat.exitX, y: exitSeat.exitY, facing: 'front' } : {}), seatId: null, moving: false });
    setToast('Kamu berdiri dari kursi.');
    window.setTimeout(() => setToast(''), 2000);
  }

  function openBoardEditor() {
    if (!isStudyHall) return;
    syncPlayerPosition({ x: 50, y: 47, facing: 'back', seatId: null });
    setBoardDraft(classroomBoardText);
    setClassroomModal('board');
  }

  function saveBoardText() {
    const nextText = boardDraft.trim().slice(0, 240);
    setClassroomBoardText(nextText);
    setPlayerAction('writing');
    window.setTimeout(() => setPlayerAction(''), 1500);
    setClassroomModal(null);
    if (roomConnectionRef.current?.connected) {
      roomConnectionRef.current.updatePresence({ boardText: nextText }).catch(() => {});
      roomConnectionRef.current.sendRoomActivity({ action: 'board-update', text: nextText, name: profile.name }).catch(() => {});
    }
    setToast('Tulisan berhasil ditampilkan di papan kelas.');
    window.setTimeout(() => setToast(''), 2400);
  }

  function eraseBoard() {
    setBoardDraft('');
    setClassroomBoardText('');
    setPlayerAction('erasing');
    window.setTimeout(() => setPlayerAction(''), 1300);
    setClassroomModal(null);
    if (roomConnectionRef.current?.connected) {
      roomConnectionRef.current.updatePresence({ boardText: '' }).catch(() => {});
      roomConnectionRef.current.sendRoomActivity({ action: 'board-update', text: '', name: profile.name }).catch(() => {});
    }
    setToast('Papan tulis sudah dihapus.');
    window.setTimeout(() => setToast(''), 2400);
  }

  function openPaperEditor(seat) {
    if (seat) sitAtSeat(seat);
    setPaperDraft(paperText);
    setClassroomModal('paper');
  }

  function savePaperText() {
    setPaperText(paperDraft.slice(0, 1200));
    setPlayerAction('writing');
    window.setTimeout(() => setPlayerAction(''), 1500);
    setClassroomModal(null);
    setToast('Catatan tersimpan di buku tulismu pada perangkat ini.');
    window.setTimeout(() => setToast(''), 2500);
  }

  useEffect(() => {
    const handler = (event) => {
      if (document.querySelector('.v6-reward-overlay, .kcb-dialog')) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = event.key.toLowerCase();
      const map = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
      const direction = map[key];
      if (!direction) return;
      event.preventDefault();
      movePlayer(direction);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [place.id]);

  function sendVoiceSignal(payload) {
    const connection = roomConnectionRef.current;
    if (!connection?.connected) return Promise.resolve(false);
    return connection.sendSignal({
      ...payload,
      from: roomUserIdRef.current,
      roomId: place.id,
    });
  }

  function closeVoiceCall(notifyPeer = false) {
    const currentCall = voiceCallRef.current;
    voiceCallRef.current = null; // settle only once, including cleanup/peer hangup
    if(currentCall?.clock){updateCallClock(currentCall.clock,false,performance.now());const seconds=connectedSeconds(currentCall.clock,performance.now());for(const r of callRewards(seconds))socialRef.current?.(r);}
    setCallSeconds(0);
    if (notifyPeer && currentCall) {
      sendVoiceSignal({ type: 'call-end', to: currentCall.peerId, callId: currentCall.callId }).catch(() => {});
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    setRemoteStream(null);
    setIncomingCall(null);
    setVoiceState('idle');
    setVoicePeerName('');
    setMuted(false);
    voiceCallRef.current = null;
    pendingIceRef.current = [];
  }

  async function createPeerConnection(peerId, callId) {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser ini belum mendukung akses mikrofon. Gunakan Chrome atau Edge melalui HTTPS.');
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    });
    if(voiceCallRef.current?.callId!==callId){stream.getTracks().forEach(t=>t.stop());throw new Error('Panggilan sudah berakhir.');}
    localStreamRef.current = stream;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    peerConnectionRef.current = pc;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.onicecandidate = (event) => {
      if (!event.candidate || voiceCallRef.current?.callId !== callId) return;
      sendVoiceSignal({
        type: 'ice',
        to: peerId,
        callId,
        candidate: event.candidate.toJSON(),
      }).catch(() => {});
    };
    pc.ontrack = (event) => {
      const streamFromPeer = event.streams?.[0];
      if (streamFromPeer) {
        setRemoteStream(streamFromPeer);
      }
    };
    pc.onconnectionstatechange = () => {
      const call=voiceCallRef.current;
      if(call?.callId!==callId||peerConnectionRef.current!==pc)return;
      updateCallClock(call.clock,pc.connectionState==='connected',performance.now());
      if (pc.connectionState === 'connected') setVoiceState('active');
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'connecting') setVoiceState('connecting');
      if (pc.connectionState === 'failed') {
        setToast('Koneksi suara gagal. Coba panggil ulang.');
        closeVoiceCall(false);
      }
    };
    return pc;
  }

  async function flushPendingIce(pc) {
    if (!pc?.remoteDescription) return;
    const pending = [...pendingIceRef.current];
    pendingIceRef.current = [];
    for (const candidate of pending) {
      try { await pc.addIceCandidate(candidate); } catch {}
    }
  }

  async function handleVoiceSignal(payload) {
    if (!payload || payload.to !== roomUserIdRef.current) return;
    try {
      if (payload.type === 'call-invite') {
        if (voiceCallRef.current || incomingCall) {
          sendVoiceSignal({ type: 'call-reject', to: payload.from, callId: payload.callId, reason: 'busy' }).catch(() => {});
          return;
        }
        setIncomingCall(payload);
        return;
      }

      if (payload.type === 'call-accept') {
        if (voiceCallRef.current?.callId !== payload.callId || voiceCallRef.current.role !== 'caller') return;
        setVoiceState('connecting');
        const pc = await createPeerConnection(payload.from, payload.callId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await sendVoiceSignal({ type: 'offer', to: payload.from, callId: payload.callId, sdp: pc.localDescription });
        return;
      }

      if (payload.type === 'offer') {
        if (voiceCallRef.current?.callId !== payload.callId || voiceCallRef.current.role !== 'callee') return;
        const pc = peerConnectionRef.current;
        if (!pc) return;
        await pc.setRemoteDescription(payload.sdp);
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await sendVoiceSignal({ type: 'answer', to: payload.from, callId: payload.callId, sdp: pc.localDescription });
        return;
      }

      if (payload.type === 'answer') {
        if (voiceCallRef.current?.callId !== payload.callId) return;
        const pc = peerConnectionRef.current;
        if (!pc) return;
        await pc.setRemoteDescription(payload.sdp);
        await flushPendingIce(pc);
        return;
      }

      if (payload.type === 'ice') {
        if (voiceCallRef.current?.callId !== payload.callId) return;
        const pc = peerConnectionRef.current;
        if (!pc || !payload.candidate) return;
        if (pc.remoteDescription) await pc.addIceCandidate(payload.candidate);
        else pendingIceRef.current.push(payload.candidate);
        return;
      }

      if (payload.type === 'call-reject') {
        if(voiceCallRef.current?.callId!==payload.callId||voiceCallRef.current?.peerId!==payload.from)return;
        setToast('Panggilan ditolak atau pengguna sedang sibuk.');
        closeVoiceCall(false);
        return;
      }

      if (payload.type === 'call-end') {
        if(voiceCallRef.current?.callId!==payload.callId||voiceCallRef.current?.peerId!==payload.from)return;
        setToast('Panggilan telah berakhir.');
        closeVoiceCall(false);
      }
    } catch (error) {
      setToast(error?.message || 'Terjadi masalah saat menghubungkan panggilan.');
      closeVoiceCall(false);
    }
  }

  signalHandlerRef.current = handleVoiceSignal;

  useEffect(() => {
    let active = true;
    setConnectionStatus('connecting');
    setConnectionMessage('Menghubungkan ke ruang bersama...');
    setMembers([]);
    membersRef.current=[];chatRef.current=newChatTracker(dayKey());
    setRoomUserId('');
    setMessages([{ id: 1, sender: 'Kheewar Guide', text: `أَهْلًا وَسَهْلًا! Selamat datang di ${place.name}. Percakapan di sini hanya ditujukan kepada anggota yang sedang berada di destinasi ini.`, system: true }]);

    joinDestinationRoom({
      placeId: place.id,
      profile,
      onMembers: (nextMembers, selfId) => {
        if (!active) return;
        membersRef.current=nextMembers;
        setMembers(nextMembers);
        if (place.id === 'study') {
          const sharedBoard = nextMembers.find((member) => member.userId !== selfId && typeof member.boardText === 'string' && member.boardText !== '');
          if (sharedBoard) setClassroomBoardText(sharedBoard.boardText);
        }
      },
      onMessage: (payload) => {
        if (!active || !payload) return;
        if(payload.userId!==roomUserIdRef.current&&membersRef.current.some(m=>m.userId===payload.userId)){
          for(const r of recordReply(chatTracker(),payload,performance.now()))socialRef.current?.(r);
        }
        setMessages((old) => [...old, {
          id: payload.id || `${payload.userId}-${Date.now()}`,
          sender: payload.sender || 'Pengguna Kheewar',
          text: payload.text || '',
          own: false,
        }]);
      },
      onSignal: (payload) => signalHandlerRef.current?.(payload),
      onActivity: (payload) => {
        if (!active || place.id !== 'study') return;
        if (payload?.action === 'board-update' && typeof payload.text === 'string') {
          setClassroomBoardText(payload.text.slice(0, 240));
          setToast(payload.text ? `${payload.name || 'Teman'} menulis di papan.` : `${payload.name || 'Teman'} menghapus papan.`);
          window.setTimeout(() => setToast(''), 2200);
        }
      },
    }).then((connection) => {
      if (!active) { connection.leave(); return; }
      roomConnectionRef.current = connection;
      setRoomUserId(connection.userId);
      if (connection.initialPosition) {
        playerPositionRef.current = connection.initialPosition;
        setPlayerPosition(connection.initialPosition);
      }
      if (connection.connected) {
        connection.updatePresence({ classroomPosition: connection.initialPosition || playerPositionRef.current }).catch(() => {});
      }
      if (connection.connected) {
        setConnectionStatus('connected');
        setConnectionMessage('Kamu terhubung dengan anggota di destinasi ini.');
      } else {
        setConnectionStatus('offline');
        setConnectionMessage('Mode pratinjau. Hubungkan Supabase untuk melihat pengguna lain secara langsung.');
      }
    }).catch((error) => {
      if (!active) return;
      setConnectionStatus('error');
      setConnectionMessage(error?.message || 'Koneksi ruang belum berhasil. Periksa konfigurasi Supabase.');
    });

    return () => {
      active = false;
      closeVoiceCall(true);
      if (roomConnectionRef.current) {
        roomConnectionRef.current.leave();
        roomConnectionRef.current = null;
      }
    };
  }, [place.id]);

  useEffect(() => {
    if (!activeObject) return;
    setMessages((old) => {
      if (old.some((item) => item.objectId === activeObject.id)) return old;
      return [...old, {
        id: `${activeObject.id}-${Date.now()}`,
        sender: 'Kheewar Guide',
        text: `${activeObject.arabic}\n${activeObject.meaning}`,
        system: true,
        objectId: activeObject.id,
      }];
    });
  }, [activeObject]);

  async function send() {
    const text = draft.trim();
    if (!text) return;
    const message = {
      id: `${roomUserId || 'local'}-${Date.now()}`,
      userId: roomUserId,
      sender: profile.name,
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((old) => [...old, { ...message, own: true }]);
    setDraft('');
    if (roomConnectionRef.current?.connected) {
      try { const connection=roomConnectionRef.current;const sent=await connection.sendMessage(message);if(sent&&roomConnectionRef.current===connection&&membersRef.current.some(m=>m.userId!==roomUserIdRef.current))recordSent(chatTracker(),text,performance.now()); }
      catch { setToast('Pesan belum terkirim. Periksa koneksi internet.'); }
    } else {
      setToast('Pesan tersimpan di pratinjau perangkat ini. Hubungkan Supabase untuk chat bersama.');
    }
  }

  function toggleMic() {
    if (!recognitionRef.current) {
      setMicHint(true);
      setToast('Browser belum mendukung pengenalan suara Arab.');
      return;
    }
    if (isListening) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
      return;
    }
    setMicHint(true);
    setIsListening(true);
    try { recognitionRef.current.start(); }
    catch { setIsListening(false); }
  }

  async function callMember(member) {
    if (!roomConnectionRef.current?.connected) {
      setToast('Hubungkan Supabase terlebih dahulu untuk menelepon anggota ruangan.');
      return;
    }
    if (voiceCallRef.current || incomingCall) {
      setToast('Selesaikan panggilan yang sedang berlangsung terlebih dahulu.');
      return;
    }
    const callId = `${roomUserIdRef.current}-${Date.now()}`;
    voiceCallRef.current = { callId, peerId: member.userId, role: 'caller', clock:newCallClock() };
    setVoicePeerName(member.name || 'Teman Kheewar');
    setVoiceState('calling');
    try {
      await sendVoiceSignal({ type: 'call-invite', to: member.userId, callId, fromName: profile.name });
    } catch {
      closeVoiceCall(false);
      setToast('Undangan panggilan gagal dikirim.');
    }
  }

  async function acceptCall() {
    if (!incomingCall) return;
    const invite = incomingCall;
    voiceCallRef.current = { callId: invite.callId, peerId: invite.from, role: 'callee', clock:newCallClock() };
    setVoicePeerName(invite.fromName || 'Teman Kheewar');
    setVoiceState('connecting');
    setIncomingCall(null);
    try {
      await createPeerConnection(invite.from, invite.callId);
      await sendVoiceSignal({ type: 'call-accept', to: invite.from, callId: invite.callId });
    } catch (error) {
      sendVoiceSignal({ type: 'call-reject', to: invite.from, callId: invite.callId, reason: 'microphone-unavailable' }).catch(() => {});
      closeVoiceCall(false);
      setToast(error?.message || 'Mikrofon tidak dapat diakses.');
    }
  }

  function rejectCall() {
    if (!incomingCall) return;
    sendVoiceSignal({ type: 'call-reject', to: incomingCall.from, callId: incomingCall.callId }).catch(() => {});
    setIncomingCall(null);
  }

  function hangUp() {
    closeVoiceCall(true);
  }

  function toggleMute() {
    const nextMuted = !muted;
    localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted; });
    setMuted(nextMuted);
  }

  const otherMembers = members.filter((member) => member.userId && member.userId !== roomUserId);
  const seatedIds = new Set([playerPosition.seatId, ...otherMembers.map(m => m.classroomPosition?.seatId)].filter(Boolean));
  const studyChairMasks = {
    'front-left': 'polygon(16% 78%, 30% 77%, 32% 85%, 31% 100%, 16% 100%, 15% 85%)',
    'front-right': 'polygon(69% 79%, 82% 79%, 84% 88%, 83% 100%, 68% 100%, 67% 87%)',
    'front-mid-left': 'polygon(30% 62%, 38% 61%, 40% 67%, 39% 73%, 29% 73%)',
    'front-mid-right': 'polygon(64% 62%, 72% 62%, 74% 67%, 73% 73%, 63% 73%)',
    'middle-left': 'polygon(8% 62%, 16% 61%, 17% 69%, 7% 69%)',
    'middle-right': 'polygon(87% 62%, 96% 61%, 98% 69%, 86% 69%)'
  };
  const isSeatOccupied = (seat) => otherMembers.some((member) => member.classroomPosition?.seatId === seat.id);
  const availableSeat = seats.find((seat) => !isSeatOccupied(seat) || playerPosition.seatId === seat.id) || null;
  const roomStatusLabel = connectionStatus === 'connected' ? 'LIVE' : connectionStatus === 'connecting' ? 'MENGHUBUNGKAN' : connectionStatus === 'error' ? 'KONEKSI GAGAL' : 'PRATINJAU';
  const depthScale = y => (0.65 + Math.max(0, Math.min(1, (y - 34) / 58)) * 0.43).toFixed(3);
  const playerScale = depthScale(playerPosition.y);

  return (
    <main className="room-page">
      <header className="room-header">
        <button className="back-map-button" onClick={onBack}><ArrowLeft size={17} /> Kembali ke peta</button>
        <div className="room-heading-center"><span>{place.icon}</span><div><b>{place.name}</b><small><i /> Dunia interaktif · {place.level}</small></div></div>
        <button className="room-profile" onClick={onCustomize}><WorldAvatar profile={profile} size="tiny" className="room-profile-world-avatar" /><span>{profile.name} · Lv {levelInfo(progress.xp).level}</span></button>
      </header>

      <section className={`room-layout game-room-layout multiplayer-room-layout ${showChat ? 'chat-visible' : ''}`}>
        <div className={`room-world-stage game-room-stage scene-${place.id} study-hall-stage destination-immersive-stage`} style={{ '--scene-sky': theme.sky, '--scene-horizon': theme.horizon, '--scene-floor': theme.floor, '--scene-roof': theme.roof, '--scene-accent': theme.accent }}>
          <img
            className={`destination-3d-backdrop ${isStudyHall ? 'study-hall-backdrop classroom-3d-backdrop' : ''}`}
            src={destinationBackgrounds[place.id] || destinationBackgrounds.plaza}
            alt={`Lingkungan 3D ${place.name} Kheewar`}
            draggable="false"
          />

          <div className="scene-scene-title study-scene-title"><span className="scene-live-dot" /> DESTINASI 3D <b>{place.name}</b><em className={`room-live-pill ${connectionStatus}`}>{roomStatusLabel}</em></div>
          <button type="button" className="scene-chat-toggle" onClick={() => setShowChat(v => !v)} aria-expanded={showChat}><Users size={16}/> {showChat ? 'Tutup chat' : 'Teman & chat'} <span>{members.length || 1}</span></button>
          <div className="scene-objects-hint study-scene-hint">{isStudyHall ? '✦ Klik bulatan pink untuk belajar dan dengarkan bacaan Arab' : '✦ Klik bulatan pink untuk belajar dan dengarkan bacaan Arab'}</div>


          {isStudyHall && <div className="classroom-board-writing" aria-live="polite" dir="auto">{classroomBoardText}</div>}

          {objects.map((object) => (
            <button
              key={object.id}
              className={`study-hotspot ${activeObject?.id === object.id ? 'active' : ''} ${isStudyHall && object.id === 'board' ? 'classroom-board-hotspot' : ''}`}
              style={{ left: `${object.x}%`, top: `${object.y}%` }}
              onClick={() => {
                setActiveObject(object);
                onLearn(place.id, object.id);
                if (isStudyHall && object.id === 'studentDesk') setToast('Pilih salah satu kursi yang ditandai di dalam kelas.');
              }}
              aria-label={`Interaksi ${object.label}`}
              title={object.label}
            >
              <span className="object-label">{object.label}</span>
            </button>
          ))}

          {seats.map((seat) => (
            <button
              key={seat.id}
              className={`classroom-seat-hotspot ${playerPosition.seatId === seat.id ? 'selected' : ''} ${isSeatOccupied(seat) && playerPosition.seatId !== seat.id ? 'occupied' : ''}`}
              style={{ left: `${seat.x}%`, top: `${seat.y}%`, '--seat-hit-w': `${seat.hitW || 16}%`, '--seat-hit-h': `${seat.hitH || 20}%` }}
              onClick={() => sitAtSeat(seat)}
              disabled={isSeatOccupied(seat) && playerPosition.seatId !== seat.id}
              title={isSeatOccupied(seat) && playerPosition.seatId !== seat.id ? `${seat.label} sedang ditempati` : `Duduk di ${seat.label}`}
              aria-label={isSeatOccupied(seat) && playerPosition.seatId !== seat.id ? `${seat.label} sedang ditempati` : `Duduk di ${seat.label}`}
            ></button>
          ))}

          {paperText.trim() && <div className="classroom-paper-preview" aria-label="Pratinjau catatan pribadi"><span>✎</span>{paperText.trim().split(/\s+/).slice(0, 10).join(' ')}</div>}

          <div className="study-players-layer">
            <div
              className={`study-person current-person facing-${playerPosition.facing} ${playerPosition.seatId ? 'is-seated' : ''} ${playerPosition.moving ? 'is-walking' : ''} ${playerAction ? `is-${playerAction}` : ''}`}
              style={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%`, '--player-scale': playerScale, zIndex: Math.round(playerPosition.y * 10) }}
            >
              <div className="study-person-meta"><b>{profile.name}</b><small><i /> {connectionStatus === 'connected' ? 'Online' : 'Kamu'}</small></div>
              <RoomChibi profile={avatarStyle(profile)} position={playerPosition} fallback={<WorldAvatar profile={profile} size="room-avatar" className="room-world-avatar" />} />
            </div>
            {otherMembers.slice(0, 3).map((member, index) => {
              const slot = studyGuestSlots[index] || studyGuestSlots[studyGuestSlots.length - 1];
              const remotePosition = member.classroomPosition || slot;
              const guestScale = depthScale(remotePosition.y);
              return (
                <div className={`study-person guest-person guest-${index + 1} facing-${remotePosition.facing || 'front'} ${remotePosition.seatId ? 'is-seated' : ''} ${remotePosition.moving ? 'is-walking' : ''}`} key={member.userId} style={{ left: `${remotePosition.x}%`, top: `${remotePosition.y}%`, '--player-scale': guestScale, zIndex: Math.round(remotePosition.y * 10) }}>
                  <div className="study-person-meta"><b>{member.name || 'Teman Kheewar'}</b><small><i /> Online</small></div>
                  <RoomChibi profile={avatarStyle(member)} position={remotePosition} fallback={<WorldAvatar profile={member} size="room-avatar" className="room-world-avatar" />} />
                </div>
              );
            })}
            {isStudyHall && [...seatedIds].filter(id => studyChairMasks[id]).map(id => <img key={id} src={destinationBackgrounds.study} className="study-seat-foreground" alt="" aria-hidden="true" style={{clipPath:studyChairMasks[id]}} />)}
            {place.id === 'cafe' && seatedIds.has('cafe-seat-back') && <img src={destinationBackgrounds.cafe} className="study-seat-foreground cafe-back-mask" alt="" aria-hidden="true" />}
            {place.id === 'cafe' && (seatedIds.has('cafe-seat-middle') || seatedIds.has('cafe-seat-front')) && <img src={destinationBackgrounds.cafe} className="study-seat-foreground cafe-front-mask" alt="" aria-hidden="true" />}

          </div>
          {isStudyHall && <StudyTeacher boardText={classroomBoardText} onSpeaking={setIsPronouncing} onOpen={() => setActiveObject(null)} />}
          {place.id === 'cafe' && <CafeBarista playerPosition={playerPosition} onComplete={onCafeOrder} onSpeaking={setIsPronouncing} renderAvatar={npc => <WorldAvatar profile={npc} size="room-avatar" className="room-world-avatar" />} />}
          <div className="study-move-pad" aria-label="Kontrol gerak avatar">
            <button onClick={() => movePlayer('up')} aria-label="Maju">↑</button>
            <div>
              <button onClick={() => movePlayer('left')} aria-label="Kiri">←</button>
              <button onClick={() => movePlayer('down')} aria-label="Mundur">↓</button>
              <button onClick={() => movePlayer('right')} aria-label="Kanan">→</button>
            </div>

          </div>

          <div className="classroom-tools-bar">
            {isStudyHall && <button onClick={openBoardEditor}>✎ Papan tulis</button>}
            <button onClick={() => openPaperEditor(availableSeat)}>📄 Kertas catatan</button>
            {hasSeatOptions && !playerPosition.seatId && <button disabled={!availableSeat} onClick={() => sitAtSeat(availableSeat)}>🪑 Duduk</button>}
            {hasSeatOptions && playerPosition.seatId && <button onClick={standUp}>Berdiri</button>}
          </div>

          {activeObject && <div className="scene-object-detail study-object-detail pronunciation-popup" key={activeObject.id}>
            <button type="button" className="object-detail-close" onClick={() => setActiveObject(null)} aria-label="Tutup"><X size={14} /></button>
            <div className="pronunciation-heading"><span aria-hidden="true">{activeObject.icon}</span><b>{activeObject.label}</b></div>
            <strong lang="ar" dir="rtl">{activeObject.arabic}</strong><small>{activeObject.meaning}</small>
            <ArabicPronunciation key={`${place.id}-${activeObject.id}`} text={activeObject.arabic} roomId={roomObjects[place.id] ? place.id : 'plaza'} objectId={activeObject.audioId || activeObject.id} onSpeaking={setIsPronouncing} onComplete={()=>onListen(place.id, activeObject.id)} />
            <div className="pronunciation-actions"><button type="button" className="object-use-button" onClick={() => { setDraft(activeObject.arabic); setShowChat(true); }}>Gunakan kalimat</button>
              {isStudyHall && activeObject.id === 'board' && <button type="button" className="object-use-button" onClick={() => { setActiveObject(null); openBoardEditor(); }}>Tulis di papan</button>}
              {isStudyHall && activeObject.id === 'notes' && <button type="button" className="object-use-button" onClick={() => { setActiveObject(null); openPaperEditor(classroomSeats[0]); }}>Buka catatan</button>}
            </div>
          </div>}

          {classroomModal && <div className="classroom-modal-backdrop" role="presentation" onClick={(event) => event.target === event.currentTarget && setClassroomModal(null)}>
            <section className={`classroom-editor-card ${classroomModal === 'board' ? 'board-editor-card' : 'paper-editor-card'}`} role="dialog" aria-modal="true" aria-labelledby="classroom-editor-title">
              <button className="classroom-editor-close" onClick={() => setClassroomModal(null)} aria-label="Tutup"><X size={17} /></button>
              <span className="classroom-editor-kicker">KHEEWAR · {place.name.toUpperCase()}</span>
              <h3 id="classroom-editor-title">{classroomModal === 'board' ? 'Papan tulis kelas' : 'Buku catatan pribadi'}</h3>
              <p>{classroomModal === 'board' ? 'Tulis materi atau kalimat Arab. Semua anggota Study Hall yang sedang online akan melihat perubahan papan.' : `Tulis catatanmu selama berada di ${place.name}. Catatan disimpan di browser dan profil yang sedang kamu gunakan.`}</p>
              <textarea
                value={classroomModal === 'board' ? boardDraft : paperDraft}
                onChange={(event) => classroomModal === 'board' ? setBoardDraft(event.target.value) : setPaperDraft(event.target.value)}
                maxLength={classroomModal === 'board' ? 240 : 1200}
                dir="auto"
                placeholder={classroomModal === 'board' ? 'Contoh: الْعِلْمُ نُورٌ' : 'Tulis rangkuman pelajaranmu di sini...'}
                autoFocus
              />
              <div className="classroom-editor-footer"><small>{(classroomModal === 'board' ? boardDraft : paperDraft).length}/{classroomModal === 'board' ? 240 : 1200} karakter</small><div>
                <button className="classroom-secondary-action" onClick={() => setClassroomModal(null)}>Batal</button>
                {classroomModal === 'board' ? <><button className="classroom-erase-action" onClick={eraseBoard}>Hapus papan</button><button className="classroom-primary-action" onClick={saveBoardText}>Tulis di papan</button></> : <button className="classroom-primary-action" onClick={savePaperText}>Simpan catatan</button>}
              </div></div>
            </section>
          </div>}

          <div className="room-stage-bottom study-stage-bottom"><span><Users size={15} /> {members.length || 1} orang di ruangan</span><span><ShieldCheck size={15} /> Ruang {place.name}</span><span>✦ Interaksi bahasa Arab</span></div>
        </div>

        <aside className="room-chat-panel multiplayer-chat-panel" aria-hidden={!showChat}>
          <div className="room-chat-head"><div><span className="panel-kicker">DESTINASI · {place.name.toUpperCase()}</span><h2>Teman satu ruangan</h2></div><span className={`room-count ${connectionStatus}`}><i /> {members.length || 1} orang</span></div>
          <div className="room-safety-note"><ShieldCheck size={15} /><span>Chat dan panggilan hanya dikirim melalui kanal destinasi {place.name}. Saat keluar, koneksi ruangan terputus.</span></div>

          <section className="room-members-card">
            <div className="room-members-heading"><b><Users size={14} /> Anggota sedang online</b><span>{members.length || 1}/8</span></div>
            <div className="room-member-row self-member"><WorldAvatar profile={profile} size="tiny" /><div className="room-member-copy"><b>{profile.name} <small>• Kamu</small></b><span>Sedang berada di {place.name}</span></div><span className="member-online-dot" /></div>
            {otherMembers.map((member) => (
              <div className="room-member-row" key={member.userId}>
                <WorldAvatar profile={member} size="tiny" />
                <div className="room-member-copy"><b>{member.name || 'Teman Kheewar'}</b><span>Anggota {place.name}</span></div>
                <button className="member-call-button" onClick={() => callMember(member)} disabled={voiceState !== 'idle' || connectionStatus !== 'connected'} title={`Panggil ${member.name}`}> <Mic size={13} /> Panggil</button>
              </div>
            ))}
            {otherMembers.length === 0 && <p className="room-empty-members">Belum ada teman lain di sini. Saat pengguna lain masuk ke {place.name}, namanya akan muncul otomatis.</p>}
            {connectionStatus !== 'connected' && <p className="room-connection-note">{connectionMessage}</p>}
          </section>

          {incomingCall && <div className="incoming-call-card"><span>📞 Panggilan masuk</span><b>{incomingCall.fromName || 'Teman Kheewar'} ingin berbicara</b><div><button onClick={acceptCall}>Terima</button><button onClick={rejectCall}>Tolak</button></div></div>}
          {voiceState !== 'idle' && <div className="active-call-card"><div><span className="call-wave">●</span><b>{voiceState === 'calling' ? 'Memanggil' : voiceState === 'connecting' ? 'Menghubungkan suara' : 'Sedang berbicara'}</b><small>{voicePeerName} · {Math.floor(callSeconds/60)}:{String(callSeconds%60).padStart(2,'0')}</small><small>Hadiah dihitung saat panggilan selesai.</small></div><div className="active-call-actions"><button onClick={toggleMute} className={muted ? 'muted' : ''}>{muted ? 'Buka mic' : 'Mute'}</button><button onClick={hangUp} className="hangup-button">Akhiri</button></div></div>}
          <audio ref={remoteAudioRef} autoPlay playsInline className="remote-audio-element" />

          <div className="scenario-card multiplayer-scenario-card">
            <span>CONTOH PERCAKAPAN · LATIHAN PEMBUKA</span>
            <div className="scenario-samples">
              {scenario.samples.map((item, index) => (
                <button key={`${item.arabic}-${index}`} className="scenario-chip" onClick={() => setDraft(item.arabic)}><span className="scenario-speaker">{item.speaker}</span><b dir="rtl">{item.arabic}</b><small>{item.meaning}</small></button>
              ))}
            </div>
          </div>

          <div className="room-messages">
            {messages.map((message) => <div key={message.id} className={message.own ? 'room-message own' : message.system ? 'room-message system' : 'room-message'}>{!message.own && <span className="message-avatar">{message.system ? '✦' : '👤'}</span>}<div><b>{message.sender}</b><p dir="auto">{message.text}</p><small>{message.system ? 'Panduan ruang' : message.own ? 'Kamu' : 'Anggota ruangan'}</small></div></div>)}
          </div>
          {activeObject && <div className="room-object-prompt"><span>OBJEK DIPILIH · {activeObject.label}</span><b dir="rtl">{activeObject.arabic}</b><small>{activeObject.meaning}</small></div>}
          <div className="room-prompt"><span>IDE KALIMAT</span>{scenario.prompts.slice(0, 3).map((prompt) => <button key={prompt} onClick={() => setDraft(prompt)}>{prompt}</button>)}</div>
          <div className="room-composer"><button className={isListening ? 'room-mic active' : 'room-mic'} onClick={toggleMic} title="Dikte bahasa Arab"><Mic size={18} /></button><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Tulis pesan untuk teman di ruangan ini..." /><button className="room-send" onClick={send} disabled={!draft.trim()}><Send size={17} /></button></div>
          {micHint && <div className="mic-placeholder-note">Gunakan mikrofon untuk mendikte kalimat bahasa Arab. Panggilan suara langsung tersedia melalui tombol Panggil pada anggota ruangan.</div>}
          <div className="room-prototype-warning">{connectionStatus === 'connected' ? `Kamu terhubung ke kanal ${place.id}. Pesan dan sinyal panggilan hanya diteruskan ke anggota kanal ini.` : 'Mode pratinjau lokal. Tambahkan konfigurasi Supabase untuk mengaktifkan anggota online, chat realtime, dan panggilan suara antarpengguna.'}</div>
        </aside>
      </section>
      {toast && <div className="toast"><Check size={16} />{toast}<button onClick={() => setToast('')} aria-label="Tutup notifikasi"><X size={13} /></button></div>}
    </main>
  );
}

export default function App() {
  const [profile,setProfile]=useState(null);
  const [screen,setScreen]=useState('loading');
  const [activePlace,setActivePlace]=useState(places[0]);
  const [progress,setProgress]=useState(()=>loadProgress(null));
  const [cloudStatus,setCloudStatus]=useState(''),[bootError,setBootError]=useState('');
  const writer=useRef(null),boot=useRef(null);
  const [notice,setNotice]=useState('');
  const [celebration,setCelebration]=useState([]);
  const profileRef=useRef(profile),progressRef=useRef(progress),timer=useRef(null);
  // refs are updated synchronously by storeProfile/commit/load.
  function flash(message){setNotice(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setNotice(''),3000);}
  function storeProfile(p){profileRef.current=p;setProfile(p);saveAccount(p);try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p));}catch{}writer.current?.save(p,progressRef.current);}
  function commit(next){if(!profileRef.current||next===progressRef.current)return;progressRef.current=next;setProgress(next);persistProgress(profileRef.current,next);writer.current?.save(profileRef.current,next);}
  function grant(key,label,xp,coins,gems=0,popup=true){
    const r=reward(progressRef.current,key,label,xp,coins,gems);
    if(!r.notice)return;
    commit(r.progress);
    if(popup){
      setCelebration(q=>[...q,{...r.notice,totalXP:r.progress.xp,totalCoins:r.progress.coins,totalGems:r.progress.gems,key}]);
    } else {
      flash(`${label} · +${r.notice.xp} XP · 🪙 ${r.notice.coins}${r.notice.gems?` · 💎 ${r.notice.gems}`:''}`);
    }
  }
  function social(r){if(!profileRef.current)return;grant(socialKey(dayKey(),r.id),r.label,r.xp,r.coins,r.gems,true);}
  function event(kind,room,id,label,xp,coins,popup=true){const suffix=`${room}${id?':'+id:''}`;commit(stamp(progressRef.current,`daily-${kind}:${dayKey()}:${suffix}`));grant(`${kind}:${suffix}`,label,xp,coins,0,popup);}
  const openRoom=useCallback(place=>{setActivePlace(place);setScreen('room');event('visit',place.id,null,`Tiba di ${place.name}`,20,15,true);},[]);
  function learn(room,id){if(activeObjects(room).some(o=>o.id===id))event('object',room,id,'Kalimat baru ditemukan',5,5,false);}
  function listen(room,id){if(activeObjects(room).some(o=>o.id===id))grant(`listen:${room}:${id}`,'Bacaan selesai didengar',10,5,0,true);}
  function quiz(room,id,variant,correct){
    const q=quizPool(places,roomObjects,progressRef.current).available.find(o=>o.room===room&&o.id===id);
    if(!q||!MODES[variant]||!(q.practice?['meaning','arabic','cloze','order']:['meaning','arabic','object','room']).includes(variant))return;
    const r=applyQuiz(progressRef.current,{room,id,variant},correct===true);commit(r.progress);
    if(r.notices.length)setCelebration(queue=>[...queue,...r.notices]);
  }
  function claim(key){const p=progressRef.current,daily=dailyMissions(p);const d=daily.find(x=>x.key===key);if(d&&d.done>=d.target){grant(key,d.name,d.xp,d.coins,d.gems||0,true);return;}if(key==='daily-bonus'&&daily.filter(x=>!x.optional).every(x=>p.events[x.key])){grant(`daily-bonus:${dayKey()}`,'Semua misi harian',100,100,3,true);return;}if(key.startsWith('mission:')){const id=key.split(':')[1],objs=activeObjects(id);if(objs.length&&objs.every(o=>p.events[`object:${id}:${o.id}`]))grant(key,`Misi ${places.find(x=>x.id===id).name} selesai`,50,60,1,true);}}
  function buy(id){const item=catalog.find(i=>i.id===id);if(!fits(item,profileRef.current?.avatar))return;const next=purchase(progressRef.current,item);if(next===progressRef.current){flash('Saldo tidak cukup atau barang sudah dimiliki.');return;}commit(next);flash(`${item.name} masuk inventori!`);}
  function equip(id,color){const item=catalog.find(i=>i.id===id);if(fits(item,profileRef.current?.avatar)&&owned(progressRef.current,item)){storeProfile(equipModel(profileRef.current,progressRef.current,item,color));flash(`${item.name} dipakai!`);}}
  async function continueFromAuth(){
    const user=await verifiedUser();const data=await openCloudAccount(user);
    writer.current=makeCloudWriter({client:cloudClient(),userId:user.id,revision:data.revision,onStatus:setCloudStatus});
    profileRef.current=data.profile;progressRef.current=data.progress;setProfile(data.profile);setProgress(data.progress);
    saveAccount(data.profile);persistProgress(data.profile,data.progress);
    try{localStorage.setItem(PROFILE_KEY,JSON.stringify(data.profile));}catch{}
    setCloudStatus(data.conflict?'Ada cadangan lokal berbeda dari cloud; versi cloud digunakan.':'Tersimpan online');
    setScreen(data.first?'customize':'world');
  }
  useEffect(()=>{
    if(!boot.current){boot.current=(async()=>{try{const c=cloudClient();const {data,error}=await c.auth.getSession();if(error)throw error;if(!data.session||data.session.user.is_anonymous){setScreen('welcome');return;}await continueFromAuth();}catch(e){setBootError(e.message||'Gagal membaca simpanan.');setScreen('load-error');}})();}
    let subscription;try{subscription=cloudClient().auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){writer.current=null;profileRef.current=null;setProfile(null);setCelebration([]);setScreen('welcome');}}).data.subscription;}catch{}
    return ()=>subscription?.unsubscribe();
  },[]);
  function saveAvatar(nextProfile){storeProfile(allowedStyle(nextProfile,progressRef.current));setScreen('world');flash('Avatar berhasil disimpan.');}
  async function logout(){
    if(writer.current&&!await writer.current.flush()){flash('Progres belum tersimpan. Coba simpan lagi sebelum keluar.');return;}
    try{const {error}=await cloudClient().auth.signOut({scope:'local'});if(error)throw error;writer.current=null;localStorage.removeItem(PROFILE_KEY);profileRef.current=null;setProfile(null);setScreen('welcome');setCelebration([]);setNotice('');}catch(e){flash(e.message||'Gagal keluar.');}
  }
  return <>
    {screen==='loading'&&<main className="v13-loading"><h2>Memuat petualanganmu…</h2><p>Menghubungkan simpanan akun.</p></main>}
    {screen==='load-error'&&<main className="v13-loading"><h2>Simpanan belum dapat dimuat</h2><p>{bootError}</p><button className="primary-button" onClick={()=>window.location.reload()}>Coba lagi</button><button className="v6-link" onClick={async()=>{try{await cloudClient().auth.signOut({scope:'local'});}catch{}setScreen('welcome');}}>Kembali ke login</button></main>}
    {screen==='welcome'&&<WelcomeScreen onContinue={continueFromAuth}/>}
    {screen==='customize'&&profile&&<AvatarSetup profile={profile} progress={progress} onSave={saveAvatar} onBack={()=>setScreen('world')}/>}
    {screen==='world'&&profile&&<MapScreen profile={profile} progress={progress} onOpenRoom={openRoom} onCustomize={()=>setScreen('customize')} onLogout={logout} onClaim={claim} onBuy={buy} onEquip={equip} onQuiz={quiz} onMarkPanelRead={(key)=>commit(stamp(progressRef.current,key))}/>}
    {screen==='room'&&profile&&<RoomScreen profile={profile} progress={progress} place={activePlace} onBack={()=>setScreen('world')} onCustomize={()=>setScreen('customize')} onLearn={learn} onListen={listen} onSocial={social} onCafeOrder={()=>grant('cafe:barista:first-order','Pesanan bahasa Arab berhasil!',10,5,0,true)}/>}
    {profile&&<div className="v13-cloud-status" role="status">☁ {cloudStatus}{cloudStatus.startsWith('Belum tersimpan')&&<button onClick={()=>writer.current?.flush()}>Coba simpan lagi</button>}</div>}
    <GameMusic screen={screen}/>
    {notice&&<div className="v6-toast" role="status"><Check size={16}/>{notice}</div>}
    <LevelRewards key={celebration[0]?.key||'empty'} notice={celebration[0]} remaining={celebration.length} onClose={()=>setCelebration(q=>q.slice(1))}/>
  </>;
}
