import AdventurePanel, { LevelRewards } from './AdventurePanel.jsx';
import { levelInfo, loadProgress, persistProgress, reward, stamp, purchase, has, dailyMissions, dayKey, findAccount, saveAccount } from './lib/progression.js';
import { useEffect, useMemo, useRef, useState, useCallback, useId } from 'react';
import { joinDestinationRoom } from './lib/roomRealtime.js';
import RoomChibi from './RoomChibi.jsx';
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
  { id: 'library', name: 'Perpustakaan', subtitle: 'Buku, cerita & pengetahuan', type: 'Quiet conversation', count: 6, x: 76, y: 16, icon: '📚', color: 'blue', level: 'A1–B2', detail: 'Bicarakan buku favorit, kegiatan membaca, pelajaran, dan pengetahuan baru.' },
  { id: 'cafe', name: 'Café', subtitle: 'Pesan makanan & minuman', type: 'Daily conversation', count: 7, x: 19, y: 39, icon: '☕', color: 'peach', level: 'A1–B1', detail: 'Latihan memesan minuman, membaca menu, dan mengobrol santai dengan teman.' },
  { id: 'lounge', name: 'Lounge', subtitle: 'Santai & bertukar cerita', type: 'Social hangout', count: 5, x: 78, y: 39, icon: '🛋️', color: 'purple', level: 'A2–B2', detail: 'Duduk santai, bertukar cerita, membahas hobi, dan mengenal teman baru.' },
  { id: 'plaza', name: 'Plaza', subtitle: 'Bertemu komunitas', type: 'Open conversation', count: 9, x: 50, y: 51, icon: '⛲', color: 'mint', level: 'A1–B2', detail: 'Tempat berkumpul untuk menyapa banyak orang dan mengikuti obrolan komunitas.' },
  { id: 'souq', name: 'Souq / Market', subtitle: 'Belanja & tawar-menawar', type: 'Roleplay room', count: 4, x: 17, y: 63, icon: '🛍️', color: 'gold', level: 'A2–B2', detail: 'Simulasikan percakapan di pasar: bertanya harga, memilih barang, dan menawar.' },
  { id: 'garden', name: 'Garden', subtitle: 'Alam, tanaman & suasana', type: 'Relaxed conversation', count: 6, x: 78, y: 64, icon: '🌳', color: 'green', level: 'A1–B1', detail: 'Ngobrol santai tentang alam, cuaca, tanaman, dan aktivitas di luar ruangan.' },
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
    { id: 'door', label: 'Pintu rumah', icon: '🚪', x: 79, y: 56, arabic: 'هَذَا بَابُ الْبَيْتِ', meaning: 'Ini pintu rumah.' },
    { id: 'sofa', label: 'Ruang keluarga', icon: '🛋️', x: 22, y: 67, arabic: 'هَذِهِ غُرْفَةُ الْجُلُوسِ', meaning: 'Ini ruang keluarga.' },
    { id: 'plant', label: 'Tanaman', icon: '🪴', x: 91, y: 65, arabic: 'هَذِهِ نَبَاتَةٌ جَمِيلَةٌ', meaning: 'Ini tanaman yang indah.' },
  ],
  library: [
    { id: 'books', label: 'Rak buku', icon: '📚', x: 12, y: 44, arabic: 'هَذِهِ مَكْتَبَةٌ', meaning: 'Ini rak buku.' },
    { id: 'table', label: 'Meja baca', icon: '📖', x: 77, y: 77, arabic: 'أَقْرَأُ الْكِتَابَ عَلَى الْمَكْتَبِ', meaning: 'Saya membaca buku di meja.' },
    { id: 'globe', label: 'Globe', icon: '🌍', x: 50, y: 49, arabic: 'أُحِبُّ الْجُغْرَافِيَا', meaning: 'Saya suka geografi.' },
  ],
  cafe: [
    { id: 'menu', label: 'Menu café', icon: '📋', x: 20, y: 22, arabic: 'مِنْ فَضْلِكَ، أُرِيدُ قَائِمَةَ الطَّعَامِ', meaning: 'Tolong, saya ingin daftar menu.' },
    { id: 'coffee', label: 'Kopi', icon: '☕', x: 93, y: 69, arabic: 'أُرِيدُ فِنْجَانًا مِنَ الْقَهْوَةِ', meaning: 'Saya ingin secangkir kopi.' },
    { id: 'cake', label: 'Kue', icon: '🍰', x: 30, y: 45, arabic: 'هَلْ عِنْدَكُمْ كَعْكٌ؟', meaning: 'Apakah kalian punya kue?' },
  ],
  lounge: [
    { id: 'sofa', label: 'Sofa', icon: '🛋️', x: 16, y: 65, arabic: 'هَذَا أَرِيْكَةٌ مُرِيحَةٌ', meaning: 'Ini sofa yang nyaman.' },
    { id: 'lamp', label: 'Lampu', icon: '💡', x: 42, y: 31, arabic: 'الْمَصْبَاحُ جَمِيلٌ', meaning: 'Lampunya indah.' },
    { id: 'tea', label: 'Teh hangat', icon: '🫖', x: 50, y: 70, arabic: 'هَلْ تُرِيدُ شَايًا؟', meaning: 'Apakah kamu ingin teh?' },
  ],
  plaza: [
    { id: 'fountain', label: 'Air mancur', icon: '⛲', x: 51, y: 17, arabic: 'الْبِرْكَةُ فِي وَسَطِ السَّاحَةِ', meaning: 'Air mancur berada di tengah plaza.' },
    { id: 'bench', label: 'Bangku taman', icon: '🪑', x: 63, y: 56, arabic: 'هَيَّا نَجْلِسُ هُنَا', meaning: 'Ayo kita duduk di sini.' },
    { id: 'flag', label: 'Bendera', icon: '🚩', x: 26, y: 39, arabic: 'مِنْ أَيْنَ أَنْتَ؟', meaning: 'Kamu berasal dari mana?' },
  ],
  souq: [
    { id: 'fruit', label: 'Buah-buahan', icon: '🍎', x: 25, y: 57, arabic: 'بِكَمْ هَذِهِ التُّفَّاحَةُ؟', meaning: 'Berapa harga apel ini?' },
    { id: 'basket', label: 'Keranjang', icon: '🧺', x: 44, y: 75, arabic: 'أُرِيدُ سَلَّةً مِنَ الْفَوَاكِهِ', meaning: 'Saya ingin sekeranjang buah.' },
    { id: 'spices', label: 'Rempah-rempah', icon: '🫙', x: 65, y: 54, arabic: 'هَلْ يُمْكِنُ أَنْ تُخَفِّضَ السِّعْرَ؟', meaning: 'Bisakah harganya dikurangi?' },
  ],
  garden: [
    { id: 'flowers', label: 'Bunga', icon: '🌷', x: 27, y: 61, arabic: 'هَذِهِ الْأَزْهَارُ جَمِيلَةٌ', meaning: 'Bunga-bunga ini indah.' },
    { id: 'tree', label: 'Pohon', icon: '🌳', x: 91, y: 18, arabic: 'هَذِهِ شَجَرَةٌ كَبِيرَةٌ', meaning: 'Ini pohon yang besar.' },
    { id: 'bench', label: 'Bangku', icon: '🪑', x: 76, y: 54, arabic: 'الْجَوُّ لَطِيفٌ الْيَوْمَ', meaning: 'Cuacanya menyenangkan hari ini.' },
  ],
  study: [
    { id: 'board', label: 'Papan tulis', icon: '🧑‍🏫', x: 50, y: 21, arabic: 'اُكْتُبْ عَلَى السَّبُّورَةِ كَلِمَةَ هُدُوءٍ', meaning: 'Tulislah kata tenang di papan tulis.' },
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


const outfits = [
  { id: 'rose', name: 'Rose pink', desc: 'Lembut & ceria', color: '#ed8fb4', light: '#ffd0e1', dark: '#bd5d86', swatch: '#ed8fb4' },
  { id: 'sand', name: 'Butter cream', desc: 'Hangat & natural', color: '#d7b47c', light: '#f3ddb4', dark: '#a67e4d', swatch: '#d7b47c' },
  { id: 'mint', name: 'Mint green', desc: 'Segar & tenang', color: '#83bca5', light: '#c4e8d7', dark: '#4f8f79', swatch: '#83bca5' },
  { id: 'ocean', name: 'Ocean blue', desc: 'Sejuk & berani', color: '#79a8d6', light: '#c5def5', dark: '#4e77a8', swatch: '#79a8d6' },
  { id: 'lavender', name: 'Lavender day', desc: 'Lembut & manis', color: '#ad94d2', light: '#ded0f4', dark: '#8066a9', swatch: '#ad94d2' },
  { id: 'peach', name: 'Peach cream', desc: 'Hangat & ceria', color: '#e9a17f', light: '#ffd7c2', dark: '#b96d51', swatch: '#e9a17f' },
  { id: 'sage', name: 'Sage garden', desc: 'Natural & kalem', color: '#9aa982', light: '#d7e0c5', dark: '#687b59', swatch: '#9aa982' },
  { id: 'berry', name: 'Berry red', desc: 'Manis & ekspresif', color: '#c96d91', light: '#f0b9ce', dark: '#95425f', swatch: '#c96d91' },
];

outfits.push({id:'hoodie',name:'Hoodie cloud',desc:'Model hoodie',color:'#8eabc6',light:'#cddfee',dark:'#54708d',swatch:'#8eabc6',model:'hoodie'},{id:'cardigan',name:'Cardigan honey',desc:'Model cardigan',color:'#d3a65e',light:'#f5dfb1',dark:'#936b32',swatch:'#d3a65e',model:'cardigan'},{id:'tunic',name:'Tunik jade',desc:'Model tunic',color:'#559d86',light:'#b3e0cd',dark:'#34705e',swatch:'#559d86',model:'tunic'},{id:'varsity',name:'Jaket varsity',desc:'Model varsity',color:'#a37fb8',light:'#e3c9ee',dark:'#6b4885',swatch:'#a37fb8',model:'varsity'},{id:'sailor',name:'Blus sailor',desc:'Model sailor',color:'#5b7cbb',light:'#bdd5f4',dark:'#34548d',swatch:'#5b7cbb',model:'sailor'},{id:'star',name:'Sweater bintang',desc:'Model star',color:'#d889a9',light:'#ffcee0',dark:'#9e4e76',swatch:'#d889a9',model:'star'},{id:'linen',name:'Kemeja linen',desc:'Model cardigan',color:'#d5c3a3',light:'#f9ecd8',dark:'#9d8969',swatch:'#d5c3a3',model:'cardigan'},{id:'midnight',name:'Jaket midnight',desc:'Model varsity',color:'#374d73',light:'#91a8cb',dark:'#24324f',swatch:'#374d73',model:'varsity'});

const hijabColors = [
  { id: 'navy', name: 'Navy', color: '#263b5b' },
  { id: 'rose', name: 'Rose', color: '#c87998' },
  { id: 'lilac', name: 'Lilac', color: '#9d8bbd' },
  { id: 'sage', name: 'Sage', color: '#809b87' },
  { id: 'sand', name: 'Sand', color: '#b69a75' },
  { id: 'charcoal', name: 'Charcoal', color: '#44424c' },
];

const pantsColors = [
  { id: 'denim', name: 'Denim blue', color: '#617b9a', light: '#91a8c2', dark: '#354b68' },
  { id: 'charcoal', name: 'Charcoal', color: '#5b5964', light: '#8b8793', dark: '#393741' },
  { id: 'sand', name: 'Sand beige', color: '#b99d78', light: '#dfc9a8', dark: '#8c704f' },
  { id: 'sage', name: 'Sage green', color: '#7f9d8b', light: '#b8d0bd', dark: '#526e60' },
  { id: 'plum', name: 'Soft plum', color: '#887493', light: '#b9a4c4', dark: '#5c4a68' },
  { id: 'rose', name: 'Dusty rose', color: '#bd8198', light: '#e3b8c8', dark: '#8c5369' },
];

pantsColors.push({id:'cargo',name:'Cargo olive',color:'#65784b',light:'#a6b28c',dark:'#435337',model:'cargo'},{id:'wide',name:'Wide leg mocha',color:'#906b57',light:'#c6ab98',dark:'#664637',model:'wide'},{id:'jogger',name:'Jogger sky',color:'#7ca7bd',light:'#bddcea',dark:'#4c758c',model:'jogger'},{id:'pleat',name:'Celana lipit ivory',color:'#cbbd9b',light:'#f1e5c8',dark:'#9e8b67',model:'wide'},{id:'slim',name:'Slim navy',color:'#34476a',light:'#8094b1',dark:'#25334b',model:'slim'},{id:'cargo2',name:'Cargo lilac',color:'#a79ac5',light:'#d9cdec',dark:'#796c9b',model:'cargo'});

const hairStyles = [
  { id: 'classic', name: 'Poni lembut', desc: 'Rambut depan natural', icon: '〰️' },
  { id: 'side', name: 'Belah samping', desc: 'Samping rapi', icon: '↗️' },
  { id: 'curly', name: 'Keriting', desc: 'Ikal natural', icon: '🌀' },
  { id: 'short', name: 'Short crop', desc: 'Pendek modern', icon: '✂️' },
];

const accessoryColors = [
  { id: 'pink', name: 'Pink', color: '#e95d91' },
  { id: 'blue', name: 'Biru', color: '#6d9fcf' },
  { id: 'lilac', name: 'Lilac', color: '#a58acb' },
  { id: 'gold', name: 'Emas', color: '#c99a50' },
  { id: 'mint', name: 'Mint', color: '#65a990' },
];

const accessories = [
  { id: 'none', name: 'Tanpa aksesori', icon: '—' },
  { id: 'glasses', name: 'Kacamata', icon: '👓' },
  { id: 'cap', name: 'Topi', icon: '🧢' },
  { id: 'bag', name: 'Tas kecil', icon: '🎒' },
  { id: 'flower', name: 'Bunga', icon: '🌸' },
  { id: 'headphones', name: 'Headphone', icon: '🎧' },
];

const catalog = [
 ...outfits.map((o,i)=>({id:`outfit-${o.id}`,field:'outfit',value:o.id,name:o.name,desc:o.model?`Model ${o.model}`:o.desc,color:o.color,price:i===0?0:i>=13?5+(i-13)*2:35+i*12,currency:i>=13?'gems':'coins'})),
 ...pantsColors.map((o,i)=>({id:`pants-${o.id}`,field:'pantsColor',value:o.color,name:o.name,desc:o.model?`Model ${o.model}`:'Celana klasik',color:o.color,price:i===0?0:i>=10?4+(i-10)*2:25+i*9,currency:i>=10?'gems':'coins'})),
 ...hijabColors.map((o,i)=>({id:`hijab-${o.id}`,field:'hijabColor',value:o.color,name:`Hijab ${o.name}`,desc:'Hijab chibi',color:o.color,price:i===0?0:25+i*10,currency:'coins'})),
 ...accessories.map((o,i)=>({id:`accessory-${o.id}`,field:'accessory',value:o.id,name:o.name,desc:'Aksesori karakter',price:i===0?0:i===5?5:40+i*15,currency:i===5?'gems':'coins'})),
];
const canWear=(progress,field,value)=>has(progress,catalog.find(i=>i.field===field&&i.value===value));
const activeObjects=id=>(roomObjects[id]||[]).filter(o=>o.x!==0||o.y!==0);
const avatarStyle=p=>({shirtModel:outfits.find(o=>o.id===p.outfit)?.model||'classic',pantsModel:pantsColors.find(o=>o.color===p.pantsColor)?.model||'classic'});

function getInitialProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const validOutfit = outfits.some((item) => item.id === saved.outfit);
    const validPantsColor = pantsColors.some((item) => item.color === saved.pantsColor);
    const validHairStyle = hairStyles.some((item) => item.id === saved.hairStyle);
    return {
      ...saved,
      outfit: validOutfit ? saved.outfit : 'rose',
      pantsColor: validPantsColor ? saved.pantsColor : pantsColors[0].color,
      hairStyle: validHairStyle ? saved.hairStyle : 'classic',
      accessoryColor: saved.accessoryColor || '#e95d91',
      hijabColor: saved.hijabColor || '#263b5b',
    };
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
  size = 'normal',
  showName = false,
  name = '',
  className = '',
}) {
  const selectedOutfit = outfits.find((item) => item.id === outfit) || outfits[0];
  const selectedPants = pantsColors.find((item) => item.color === pantsColor) || pantsColors[0];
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
          viewBox={profileCrop ? "34 0 192 220" : compact ? "34 0 192 184" : "0 0 260 360"}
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
          <path className="avatar-trouser-left" d={selectedPants.model==='wide'?'M91 276 L132 276 L130 338 Q103 347 74 337 L79 302Z':selectedPants.model==='slim'?'M96 276 L132 276 L127 333 Q112 341 91 334 L90 302Z':'M91 276 L132 276 L130 333 Q112 344 84 337 L82 302Z'} fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          <path className="avatar-trouser-right" d={selectedPants.model==='wide'?'M132 276 L171 276 L183 302 L188 337 Q157 347 132 338Z':selectedPants.model==='slim'?'M132 276 L166 276 L170 302 L169 334 Q150 341 136 333Z':'M132 276 L171 276 L179 302 L176 337 Q151 344 132 333Z'} fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          {selectedPants.model==='cargo'&&<g fill={selectedPants.light} stroke={selectedPants.dark} strokeWidth="2"><rect x="83" y="295" width="23" height="24" rx="4"/><rect x="155" y="295" width="23" height="24" rx="4"/></g>}
          {selectedPants.model==='jogger'&&<g stroke={selectedPants.light} strokeWidth="4"><path d="M91 321L126 321M139 321L172 321"/></g>}
          <path d="M83 330 Q105 339 130 331 L131 342 Q111 352 82 344Z" fill="#202b3c" />
          <path d="M133 331 Q153 339 177 330 L180 344 Q153 352 132 342Z" fill="#202b3c" />
          <path className="avatar-shoe-left" d="M79 342 Q103 350 131 342 Q136 354 120 358 L83 357 Q72 354 79 342Z" fill="#272832" />
          <path className="avatar-shoe-right" d="M132 342 Q156 350 181 342 Q187 354 170 358 L139 357 Q127 354 132 342Z" fill="#272832" />
          <path d="M87 345 L119 349 M140 349 L172 345" stroke="#d9e3ee" strokeWidth="3" strokeLinecap="round" />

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
          {selectedOutfit.model==='cardigan'&&<g>{[235,250,265,280].map(y=><circle key={y} cx="130" cy={y} r="4" fill={selectedOutfit.dark}/>)}<path d="M99 258h18m26 0h18" stroke={selectedOutfit.light} strokeWidth="5"/></g>}
          {selectedOutfit.model==='tunic'&&<path d="M91 247H172L184 306Q131 319 83 306Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2"/>}
          {selectedOutfit.model==='varsity'&&<g fill={selectedOutfit.light}><path d="M66 238L94 241 89 278 70 278Z M166 241L195 238 191 278 174 278Z"/><path d="M101 271H175V286H101Z"/><circle cx="154" cy="239" r="9"/></g>}
          {selectedOutfit.model==='sailor'&&<g fill={selectedOutfit.light}><path d="M95 205L130 239 167 205 157 229 130 249 104 229Z"/><path d="M130 239L118 254H142Z" fill={selectedOutfit.dark}/></g>}
          {selectedOutfit.model==='star'&&<path d="M130 233l7 15 17 2-12 11 3 16-15-8-15 8 3-16-12-11 17-2Z" fill="#fff1b0"/>}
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
              {hairStyle === 'side' ? (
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

          {/* Accessory overlays are drawn as real avatar details, not floating stickers */}
          {accessory === 'glasses' && (
            <g fill="none" stroke={accessoryColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              {/* The Ikhwan frames sit slightly lower; the Akhwat position is kept unchanged. */}
              <rect x="77" y={type === 'ikhwan' ? 109 : 102} width="43" height="28" rx="10" />
              <rect x="140" y={type === 'ikhwan' ? 109 : 102} width="43" height="28" rx="10" />
              <path d={type === 'ikhwan' ? 'M120 120 Q130 115 140 120' : 'M120 113 Q130 108 140 113'} />
              <path d={type === 'ikhwan' ? 'M77 118 L68 113 M183 118 L192 113' : 'M77 111 L68 106 M183 111 L192 106'} strokeWidth="3" />
            </g>
          )}
          {accessory === 'cap' && (
            <g>
              {/* A wider cap crown and brim are scaled to fit both head silhouettes. */}
              <path d="M42 69 Q49 10 130 8 Q211 10 218 69 Q130 51 42 69Z" fill={accessoryColor} stroke="#7f4c69" strokeWidth="2.5" />
              <path d="M37 69 Q130 49 223 72 Q211 90 130 88 Q49 86 37 69Z" fill={selectedOutfit.light} stroke={accessoryColor} strokeWidth="2.5" />
              <path d="M130 14 L130 49" stroke="#fff" strokeWidth="3.5" opacity=".5" />
            </g>
          )}
          {accessory === 'bag' && (
            <g>
              <path d="M178 203 Q199 225 195 280" fill="none" stroke="#684c40" strokeWidth="6" strokeLinecap="round" />
              <path d="M178 254 Q193 247 205 258 L208 293 Q195 303 178 293Z" fill={accessoryColor} stroke="#805a62" strokeWidth="2" />
              <path d="M184 259 Q193 254 201 260" fill="none" stroke="#fff" strokeWidth="2" opacity=".6" />
            </g>
          )}
          {accessory === 'flower' && (
            <g transform="translate(190 70)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-10" rx="6" ry="10" fill={accessoryColor} transform={`rotate(${angle})`} />
              ))}
              <circle r="6" fill="#f7d27d" />
            </g>
          )}
          {accessory === 'headphones' && (
            <g fill="none" stroke={accessoryColor} strokeWidth="7" strokeLinecap="round">
              {type === 'ikhwan' ? (
                <>
                  {/* Larger band and ear cups follow the wider Ikhwan head. */}
                  <path d="M47 113 Q37 9 130 8 Q223 9 213 113" />
                  <path d="M47 93 L47 134 M213 93 L213 134" strokeWidth="14" />
                </>
              ) : (
                <>
                  {/* Keep the Akhwat headphone size and placement as in the approved version. */}
                  <path d="M65 111 Q57 32 130 29 Q203 32 195 111" />
                  <path d="M64 99 L64 131 M196 99 L196 131" strokeWidth="12" />
                </>
              )}
            </g>
          )}
        </svg>
      </div>
      {showName && <span className="avatar-name">{name || 'Pengunjung'}</span>}
    </div>
  );
}

function WorldAvatar({ profile, size = 'world-avatar', className = '' }) {
  const selected = profile || {};
  return (
    <Avatar
      type={selected.avatar || 'akhwat'}
      outfit={selected.outfit || 'rose'}
      accessory={selected.accessory || 'none'}
      accessoryColor={selected.accessoryColor || '#e95d91'}
      hijabColor={selected.hijabColor || '#263b5b'}
      pantsColor={selected.pantsColor || pantsColors[0].color}
      hairStyle={selected.hairStyle || 'classic'}
      size={size}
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

  function submit(event) {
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
    if (mode === 'signup') {
      if (findAccount(normalizedEmail) || getInitialProfile()?.email === normalizedEmail) { setError('Profil sudah ada di perangkat ini. Gunakan menu Masuk.'); return; }
      if (!name.trim()) { setError('Nama panggilan harus diisi.'); return; }
      if (password !== confirm) { setError('Konfirmasi kata sandi belum sama.'); return; }
      onContinue({ name: name.trim(), email: normalizedEmail, avatar: 'akhwat', outfit: 'rose', pantsColor: pantsColors[0].color, hairStyle: 'classic', accessory: 'none', accessoryColor: '#e95d91', hijabColor: '#263b5b' });
      return;
    }
    const existing = findAccount(normalizedEmail) || getInitialProfile();
    if (!existing || existing.email !== normalizedEmail) {
      setError('Profil lokal belum ditemukan di perangkat ini. Silakan buat akun terlebih dahulu.');
      return;
    }
    onContinue(existing);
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
            <div><h2>{mode === 'signup' ? 'Mulai petualanganmu' : 'Selamat datang kembali'}</h2><p>{mode === 'signup' ? 'Buat akun Kheewar untuk masuk ke dunia virtual.' : 'Masuk ke akun demo Kheewar milikmu.'}</p></div>
          </div>
          <div className="auth-tabs"><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }}>Daftar</button><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Masuk</button></div>
          <form onSubmit={submit} className="auth-form">
            {mode === 'signup' && <label><span>Nama panggilan</span><div className="input-wrap"><span className="input-icon-3d"><UserRound size={15} /></span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Aisyah" autoComplete="name" /></div></label>}
            <label><span>Alamat Gmail</span><div className="input-wrap"><span className="input-icon-3d"><Mail size={15} /></span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@gmail.com" autoComplete="email" /></div></label>
            <label><span>Kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div></label>
            {mode === 'signup' && <label><span>Ulangi kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Masukkan ulang kata sandi" autoComplete="new-password" /></div></label>}
            {error && <div className="form-error">{error}</div>}
            <button className="primary-button auth-submit" type="submit">{mode === 'signup' ? 'Buat akun & pilih avatar' : 'Masuk ke Kheewar'} <ArrowRight size={17} /></button>
          </form>
          <div className="privacy-note"><span className="privacy-icon-3d"><ShieldCheck size={14} /></span><span>Prototype: profil disimpan di browser ini. Kata sandi tidak disimpan atau dikirim. Autentikasi akun sungguhan akan dihubungkan ke backend pada tahap berikutnya.</span></div>
        </div>
      </section>
      <div className="welcome-bottom"><span>© 2026 Kheewar Virtual World</span><span>تعَلَّمْ · تَحَدَّثْ · تَعَارَفْ</span></div>
    </main>
  );
}

function AvatarSetup({ profile, progress, onSave, onBack }) {
  const [type, setType] = useState(profile.avatar || 'akhwat');
  const [outfit, setOutfit] = useState(outfits.some((item) => item.id === profile.outfit) ? profile.outfit : 'rose');
  const [accessory, setAccessory] = useState(profile.accessory || 'none');
  const [hijabColor, setHijabColor] = useState(profile.hijabColor || '#263b5b');
  const [pantsColor, setPantsColor] = useState(profile.pantsColor || pantsColors[0].color);
  const [hairStyle, setHairStyle] = useState(profile.hairStyle || 'classic');
  const [accessoryColor, setAccessoryColor] = useState(profile.accessoryColor || '#e95d91');
  const chosenOutfit = outfits.find((item) => item.id === outfit);
  const chosenHijab = hijabColors.find((item) => item.color === hijabColor) || hijabColors[0];
  const chosenPants = pantsColors.find((item) => item.color === pantsColor) || pantsColors[0];
  const chosenHair = hairStyles.find((item) => item.id === hairStyle) || hairStyles[0];
  const chosenAccessoryColor = accessoryColors.find((item) => item.color === accessoryColor) || accessoryColors[0];
  return (
    <main className="setup-page">
      <header className="simple-header"><Brand onClick={onBack} /><button className="text-back" onClick={onBack}><ArrowLeft size={16} /> Kembali</button></header>
      <div className="setup-heading"><div className="eyebrow"><Sparkles size={14} /> AVATAR STUDIO</div><h1>Kenalan dulu dengan avatarmu!</h1><p>Pilih karakter, pakaian, dan aksesori yang mewakili dirimu di dunia Kheewar.</p></div>
      <section className="avatar-studio">
        <div className="avatar-preview-panel">
          <div className="preview-label"><span>PREVIEW AVATAR</span><span className="preview-live"><i /> LIVE PREVIEW</span></div>
          <div className="avatar-preview-stage">
            <div className="preview-orbit orbit-a" /><div className="preview-orbit orbit-b" />
            <Avatar type={type} outfit={outfit} accessory={accessory} accessoryColor={accessoryColor} hijabColor={hijabColor} pantsColor={pantsColor} hairStyle={hairStyle} size="hero-avatar" />
            <div className="preview-spark spark-a">✦</div><div className="preview-spark spark-b">✧</div>
          </div>
          <div className="preview-user"><div><b>{profile.name}</b><span>{profile.email}</span></div><span className="ready-pill"><Check size={13} /> Siap menjelajah</span></div>
          <p className="preview-footnote">Kamu akan tampil sebagai avatar, bukan menggunakan foto wajah asli.</p>
        </div>
        <div className="customize-panel">
          <div className="customize-section"><div className="section-title"><span>01</span><div><b>Pilih karakter</b><small>Pilih avatar yang ingin kamu gunakan</small></div></div>
            <div className="character-choices">
              <button className={type === 'ikhwan' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('ikhwan')}><Avatar type="ikhwan" outfit={outfit} pantsColor={pantsColor} hairStyle={hairStyle} size="choice-avatar" /><span><b>Ikhwan</b><small>Karakter laki-laki</small></span>{type === 'ikhwan' && <Check size={17} />}</button>
              <button className={type === 'akhwat' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('akhwat')}><Avatar type="akhwat" outfit={outfit} hijabColor={hijabColor} pantsColor={pantsColor} hairStyle={hairStyle} size="choice-avatar" /><span><b>Akhwat</b><small>Karakter perempuan</small></span>{type === 'akhwat' && <Check size={17} />}</button>
            </div>
          </div>
          <div className="customize-section"><div className="section-title"><span>02</span><div><b>Pilih pakaian</b><small>Pilih koleksi milikmu · Koleksi lain tersedia di Toko</small></div></div>
            <div className="outfit-choices">{outfits.filter(item => canWear(progress,'outfit',item.id) || profile.outfit === item.id).map((item) => <button key={item.id} className={outfit === item.id ? 'outfit-choice selected' : 'outfit-choice'} onClick={() => setOutfit(item.id)}><i style={{ background: item.swatch }} /><span><b>{item.name}</b><small>{item.desc}</small></span>{outfit === item.id && <Check size={15} />}</button>)}</div>
            <div className="outfit-selected-note"><span className="color-dot" style={{ background: chosenOutfit?.color }} /> Warna pilihan: <b>{chosenOutfit?.name}</b></div>
          </div>
          <div className="customize-section"><div className="section-title"><span>03</span><div><b>Warna celana</b><small>Pilih warna celana avatarmu</small></div></div>
            <div className="color-swatch-row">{pantsColors.filter(item => canWear(progress,'pantsColor',item.color) || profile.pantsColor === item.color).map((item) => <button key={item.id} className={pantsColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setPantsColor(item.color)} title={item.name} aria-label={`Warna celana ${item.name}`}><i style={{ background: item.color }} />{pantsColor === item.color && <Check size={12} />}</button>)}</div>
            <div className="outfit-selected-note"><span className="color-dot" style={{ background: chosenPants.color }} /> Warna celana: <b>{chosenPants.name}</b></div>
          </div>
          {type === 'akhwat' ? (
            <div className="customize-section"><div className="section-title"><span>04</span><div><b>Warna kerudung</b><small>Pilih warna hijab yang kamu suka</small></div></div>
              <div className="color-swatch-row">{hijabColors.filter(item => canWear(progress,'hijabColor',item.color) || profile.hijabColor === item.color).map((item) => <button key={item.id} className={hijabColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setHijabColor(item.color)} title={item.name} aria-label={`Warna kerudung ${item.name}`}><i style={{ background: item.color }} />{hijabColor === item.color && <Check size={12} />}</button>)}</div>
              <div className="outfit-selected-note"><span className="color-dot" style={{ background: hijabColor }} /> Warna kerudung: <b>{chosenHijab.name}</b></div>
            </div>
          ) : (
            <div className="customize-section"><div className="section-title"><span>04</span><div><b>Style rambut</b><small>Pilih model rambut karakter laki-laki</small></div></div>
              <div className="hair-style-choices">{hairStyles.map((item) => <button key={item.id} className={hairStyle === item.id ? 'hair-style-choice selected' : 'hair-style-choice'} onClick={() => setHairStyle(item.id)}><span>{item.icon}</span><b>{item.name}</b><small>{item.desc}</small>{hairStyle === item.id && <Check size={13} />}</button>)}</div>
              <div className="outfit-selected-note"><span className="color-dot" style={{ background: '#29262d' }} /> Model rambut: <b>{chosenHair.name}</b></div>
            </div>
          )}
          <div className="customize-section"><div className="section-title"><span>05</span><div><b>Pilih aksesori</b><small>Tambahkan detail pada avatarmu</small></div></div>
            <div className="accessory-choices">{accessories.filter(item => canWear(progress,'accessory',item.id) || profile.accessory === item.id).map((item) => <button key={item.id} className={accessory === item.id ? 'accessory-choice selected' : 'accessory-choice'} onClick={() => setAccessory(item.id)}><span>{item.icon}</span><small>{item.name}</small></button>)}</div>
            {accessory !== 'none' && <><div className="accessory-color-title">Warna aksesori</div><div className="color-swatch-row">{accessoryColors.map((item) => <button key={item.id} className={accessoryColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setAccessoryColor(item.color)} title={item.name} aria-label={`Warna aksesori ${item.name}`}><i style={{ background: item.color }} />{accessoryColor === item.color && <Check size={12} />}</button>)}</div><div className="outfit-selected-note"><span className="color-dot" style={{ background: accessoryColor }} /> Warna aksesori: <b>{chosenAccessoryColor.name}</b></div></>}
          </div>
          <button className="primary-button save-avatar-button" onClick={() => onSave({ ...profile, avatar: type, outfit, pantsColor, hairStyle, accessory, accessoryColor, hijabColor })}>Simpan avatar & masuk dunia <ArrowRight size={17} /></button>
        </div>
      </section>
    </main>
  );
}

function MapScreen({ profile, progress, onOpenRoom, onCustomize, onLogout, onClaim, onBuy, onEquip, onQuiz }) {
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
  const handleMenu = (id) => {
    if (id === 'home') {
      setActivePanel(null);
      setShowDestinations(false);
      showToast('Kamu sedang berada di Beranda Kheewar.');
      return;
    }
    setActivePanel(id);
  };

  const selectedWorldOutfit = outfits.find((item) => item.id === profile.outfit) || outfits[0];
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
          <button className="immersive-hotspot hotspot-plaza" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'plaza'))} aria-label="Masuk ke Plaza" title="Plaza" />
          <button className="immersive-hotspot hotspot-souq" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'souq'))} aria-label="Masuk ke Souq" title="Souq" />
          <button className="immersive-hotspot hotspot-garden" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'garden'))} aria-label="Masuk ke Taman" title="Taman" />
          <button className="immersive-hotspot hotspot-study" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'study'))} aria-label="Masuk ke Ruang Belajar" title="Ruang Belajar" />
        </div>

        <nav className="immersive-sidebar" aria-label="Menu utama">
          {menuItems.map(item => (
            <button key={item.id} className={`immersive-hotspot side-${item.id}`} onClick={() => handleMenu(item.id)} aria-label={item.label} title={item.label} />
          ))}
        </nav>

        <span className="v6-hud-balance coins" aria-label={`${progress.coins} koin`}>{progress.coins.toLocaleString('id-ID')}</span>
        <span className="v6-hud-balance gems" aria-label={`${progress.gems} permata`}>{progress.gems.toLocaleString('id-ID')}</span>
        <button className="immersive-hotspot coins-hotspot" onClick={() => setActivePanel('store')} aria-label="Toko koin" title="Toko koin" />
        <button className="immersive-hotspot gems-hotspot" onClick={() => setActivePanel('store')} aria-label="Toko permata" title="Toko permata" />
        <button className="immersive-hotspot notifications-hotspot" onClick={() => setActivePanel('notifications')} aria-label="Notifikasi" title="Notifikasi" />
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

      {activePanel && <AdventurePanel key={activePanel} panel={activePanel} close={()=>setActivePanel(null)} profile={profile} progress={progress} catalog={catalog} places={places} roomObjects={roomObjects} onClaim={onClaim} onBuy={onBuy} onEquip={onEquip} onQuiz={onQuiz} onVisit={walkToDestination} onCustomize={onCustomize} onLogout={onLogout} AvatarView={WorldAvatar} onPanel={setActivePanel} />}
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
    { id: 'home-sofa-left', label: 'Sofa kiri', x: 15, y: 73, sitX: 15, sitY: 77, hitW: 7, hitH: 9, facing: 'front' },
    { id: 'home-sofa-right', label: 'Sofa kanan', x: 29, y: 73, sitX: 29, sitY: 77, hitW: 7, hitH: 9, facing: 'front' }
  ],
  library: [
    { id: 'library-reading-chair', label: 'Kursi baca', x: 66, y: 79, sitX: 66, sitY: 83, hitW: 7, hitH: 9, facing: 'right' },
    { id: 'library-reading-table', label: 'Bangku baca', x: 49, y: 91, sitX: 49, sitY: 92, hitW: 7, hitH: 9, facing: 'front' }
  ],
  cafe: [
    { id: 'cafe-seat-left', label: 'Booth café belakang', x: 78, y: 58, sitX: 78, sitY: 65, hitW: 7, hitH: 9, facing: 'right' },
    { id: 'cafe-seat-right', label: 'Booth café depan', x: 85, y: 82, sitX: 85, sitY: 86, hitW: 7, hitH: 9, facing: 'left' },
    { id: 'cafe-counter-seat', label: 'Booth dekat jendela', x: 94, y: 69, sitX: 94, sitY: 74, hitW: 7, hitH: 9, facing: 'left' }
  ],
  lounge: [
    { id: 'lounge-left', label: 'Sofa kiri', x: 18, y: 67, sitX: 18, sitY: 73, hitW: 7, hitH: 9, facing: 'right' },
    { id: 'lounge-right', label: 'Sofa kanan', x: 84, y: 68, sitX: 84, sitY: 74, hitW: 7, hitH: 9, facing: 'left' },
    { id: 'lounge-center', label: 'Sofa tengah', x: 50, y: 59, sitX: 50, sitY: 64, hitW: 7, hitH: 9, facing: 'front' }
  ],
  plaza: [
    { id: 'plaza-bench-left', label: 'Bangku taman', x: 62, y: 55, sitX: 62, sitY: 57, hitW: 7, hitH: 9, facing: 'front' },
    { id: 'plaza-bench-right', label: 'Bangku dekat gazebo', x: 70, y: 59, sitX: 70, sitY: 61, hitW: 7, hitH: 9, facing: 'front' }
  ],
  souq: [
    { id: 'souq-rest', label: 'Tempat istirahat', x: 62, y: 82, sitX: 62, sitY: 86, hitW: 7, hitH: 9, facing: 'front' }
  ],
  garden: [
    { id: 'garden-bench', label: 'Bangku taman', x: 76, y: 55, sitX: 76, sitY: 62, hitW: 7, hitH: 9, facing: 'front' }
  ],
};

function RoomScreen({ profile, place, progress, onBack, onCustomize, onLearn, onListen }) {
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
  const pendingIceRef = useRef([]);
  const isStudyHall = place.id === 'study';
  const objects = baseObjects.filter((object) => !(isStudyHall && ['clock', 'paperPlane', 'bag'].includes(object.id)));
  const seats = isStudyHall ? classroomSeats : (destinationSeats[place.id] || destinationSeats.plaza);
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
    syncPlayerPosition({ ...playerPositionRef.current, y: Math.min(92, playerPositionRef.current.y + 2.5), seatId: null, moving: false });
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
    if (notifyPeer && currentCall) {
      sendVoiceSignal({ type: 'call-end', to: currentCall.peerId, callId: currentCall.callId }).catch(() => {});
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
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
        setVoiceState('active');
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setVoiceState('active');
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
        setVoiceState('active');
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
        setToast('Panggilan ditolak atau pengguna sedang sibuk.');
        closeVoiceCall(false);
        return;
      }

      if (payload.type === 'call-end') {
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
    setRoomUserId('');
    setMessages([{ id: 1, sender: 'Kheewar Guide', text: `أَهْلًا وَسَهْلًا! Selamat datang di ${place.name}. Percakapan di sini hanya ditujukan kepada anggota yang sedang berada di destinasi ini.`, system: true }]);

    joinDestinationRoom({
      placeId: place.id,
      profile,
      onMembers: (nextMembers, selfId) => {
        if (!active) return;
        setMembers(nextMembers);
        if (place.id === 'study') {
          const sharedBoard = nextMembers.find((member) => member.userId !== selfId && typeof member.boardText === 'string' && member.boardText !== '');
          if (sharedBoard) setClassroomBoardText(sharedBoard.boardText);
        }
      },
      onMessage: (payload) => {
        if (!active) return;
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
      try { await roomConnectionRef.current.sendMessage(message); }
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
    voiceCallRef.current = { callId, peerId: member.userId, role: 'caller' };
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
    voiceCallRef.current = { callId: invite.callId, peerId: invite.from, role: 'callee' };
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
              <RoomChibi profile={{...profile,...avatarStyle(profile),shirtColor:(outfits.find(o => o.id === profile.outfit)||outfits[0]).color}} position={playerPosition} fallback={<WorldAvatar profile={profile} size="room-avatar" className="room-world-avatar" />} />
            </div>
            {otherMembers.slice(0, 3).map((member, index) => {
              const slot = studyGuestSlots[index] || studyGuestSlots[studyGuestSlots.length - 1];
              const remotePosition = member.classroomPosition || slot;
              const guestScale = depthScale(remotePosition.y);
              return (
                <div className={`study-person guest-person guest-${index + 1} facing-${remotePosition.facing || 'front'} ${remotePosition.seatId ? 'is-seated' : ''} ${remotePosition.moving ? 'is-walking' : ''}`} key={member.userId} style={{ left: `${remotePosition.x}%`, top: `${remotePosition.y}%`, '--player-scale': guestScale, zIndex: Math.round(remotePosition.y * 10) }}>
                  <div className="study-person-meta"><b>{member.name || 'Teman Kheewar'}</b><small><i /> Online</small></div>
                  <RoomChibi profile={{...member,...avatarStyle(member),shirtColor:(outfits.find(o => o.id === member.outfit)||outfits[0]).color}} position={remotePosition} fallback={<WorldAvatar profile={member} size="room-avatar" className="room-world-avatar" />} />
                </div>
              );
            })}
            {isStudyHall && [...seatedIds].filter(id => studyChairMasks[id]).map(id => <img key={id} src={destinationBackgrounds.study} className="study-seat-foreground" alt="" aria-hidden="true" style={{clipPath:studyChairMasks[id]}} />)}
          </div>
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
            {!playerPosition.seatId && <button disabled={!availableSeat} onClick={() => sitAtSeat(availableSeat)}>🪑 Duduk</button>}
            {playerPosition.seatId && <button onClick={standUp}>Berdiri</button>}
          </div>

          {activeObject && <div className="scene-object-detail study-object-detail pronunciation-popup" key={activeObject.id}>
            <button type="button" className="object-detail-close" onClick={() => setActiveObject(null)} aria-label="Tutup"><X size={14} /></button>
            <div className="pronunciation-heading"><span aria-hidden="true">{activeObject.icon}</span><b>{activeObject.label}</b></div>
            <strong lang="ar" dir="rtl">{activeObject.arabic}</strong><small>{activeObject.meaning}</small>
            <ArabicPronunciation key={`${place.id}-${activeObject.id}`} text={activeObject.arabic} roomId={roomObjects[place.id] ? place.id : 'plaza'} objectId={activeObject.id} onSpeaking={setIsPronouncing} onComplete={()=>onListen(place.id, activeObject.id)} />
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
          {voiceState !== 'idle' && <div className="active-call-card"><div><span className="call-wave">●</span><b>{voiceState === 'calling' ? 'Memanggil' : voiceState === 'connecting' ? 'Menghubungkan suara' : 'Sedang berbicara'}</b><small>{voicePeerName}</small></div><div className="active-call-actions"><button onClick={toggleMute} className={muted ? 'muted' : ''}>{muted ? 'Buka mic' : 'Mute'}</button><button onClick={hangUp} className="hangup-button">Akhiri</button></div></div>}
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
  const [profile,setProfile]=useState(()=>getInitialProfile());
  const [screen,setScreen]=useState(()=>getInitialProfile()?'world':'welcome');
  const [activePlace,setActivePlace]=useState(places[0]);
  const [progress,setProgress]=useState(()=>{const p=getInitialProfile(),g=loadProgress(p);if(p){for(const i of catalog)if(i.price&&p[i.field]===i.value&&!g.owned.includes(i.id))g.owned.push(i.id);}return g;});
  const [notice,setNotice]=useState('');
  const [celebration,setCelebration]=useState(null);
  const profileRef=useRef(profile),progressRef=useRef(progress),timer=useRef(null);
  profileRef.current=profile;progressRef.current=progress;
  function flash(message){setNotice(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setNotice(''),3000);}
  function storeProfile(p){profileRef.current=p;setProfile(p);saveAccount(p);try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p));}catch{}}
  function commit(next){if(!profileRef.current)return;progressRef.current=next;setProgress(next);persistProgress(profileRef.current,next);}
  function grant(key,label,xp,coins,gems=0,popup=false){const r=reward(progressRef.current,key,label,xp,coins,gems);if(!r.notice)return;commit(r.progress);if(r.notice.level||popup)setCelebration({...r.notice,totalXP:r.progress.xp});else flash(`✨ +${xp} XP · 🪙 +${coins} · ${label}`);}
  function event(kind,room,id,label,xp,coins){const suffix=`${room}${id?':'+id:''}`;commit(stamp(progressRef.current,`daily-${kind}:${dayKey()}:${suffix}`));grant(`${kind}:${suffix}`,label,xp,coins);}
  const openRoom=useCallback(place=>{setActivePlace(place);setScreen('room');event('visit',place.id,null,`Tiba di ${place.name}`,20,15);},[]);
  function learn(room,id){if(activeObjects(room).some(o=>o.id===id))event('object',room,id,'Kalimat baru ditemukan',5,5);}
  function listen(room,id){if(activeObjects(room).some(o=>o.id===id))grant(`listen:${room}:${id}`,'Bacaan selesai didengar',10,5);}
  function quiz(room,id){if(progressRef.current.events[`object:${room}:${id}`])event('quiz',room,id,'Jawaban benar',10,5);}
  function claim(key){const p=progressRef.current,daily=dailyMissions(p);const d=daily.find(x=>x.key===key);if(d&&d.done>=d.target){grant(key,d.name,d.xp,d.coins,0,true);return;}if(key==='daily-bonus'&&daily.every(x=>p.events[x.key])){grant(`daily-bonus:${dayKey()}`,'Semua misi harian',100,100,3,true);return;}if(key.startsWith('mission:')){const id=key.split(':')[1],objs=activeObjects(id);if(objs.length&&objs.every(o=>p.events[`object:${id}:${o.id}`]))grant(key,`Misi ${places.find(x=>x.id===id).name} selesai`,50,60,1,true);}}
  function buy(id){const item=catalog.find(i=>i.id===id),next=purchase(progressRef.current,item);if(next===progressRef.current){flash('Saldo tidak cukup atau barang sudah dimiliki.');return;}commit(next);flash(`${item.name} masuk inventori!`);}
  function equip(id){const item=catalog.find(i=>i.id===id);if(item&&has(progressRef.current,item)){storeProfile({...profileRef.current,[item.field]:item.value});flash(`${item.name} dipakai!`);}}
  useEffect(()=>{if(profile){saveAccount(profile);persistProgress(profile,progressRef.current);}},[profile]);
  function continueFromAuth(nextProfile){const identity=nextProfile.id||(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():`kh-${Date.now()}-${Math.random().toString(36).slice(2)}`);const p={...nextProfile,id:identity};storeProfile(p);const next=loadProgress(p);for(const i of catalog)if(i.price&&p[i.field]===i.value&&!next.owned.includes(i.id))next.owned.push(i.id);commit(next);setScreen('customize');}
  function saveAvatar(nextProfile){storeProfile(nextProfile);setScreen('world');flash('Avatar berhasil disimpan.');}
  function logout(){if(profileRef.current)saveAccount(profileRef.current);localStorage.removeItem(PROFILE_KEY);profileRef.current=null;setProfile(null);setScreen('welcome');setCelebration(null);setNotice('');}
  return <>
    {screen==='welcome'&&<WelcomeScreen onContinue={continueFromAuth}/>}
    {screen==='customize'&&profile&&<AvatarSetup profile={profile} progress={progress} onSave={saveAvatar} onBack={()=>setScreen('world')}/>}
    {screen==='world'&&profile&&<MapScreen profile={profile} progress={progress} onOpenRoom={openRoom} onCustomize={()=>setScreen('customize')} onLogout={logout} onClaim={claim} onBuy={buy} onEquip={equip} onQuiz={quiz}/>}
    {screen==='room'&&profile&&<RoomScreen profile={profile} progress={progress} place={activePlace} onBack={()=>setScreen('world')} onCustomize={()=>setScreen('customize')} onLearn={learn} onListen={listen}/>}
    <GameMusic screen={screen}/>
    {notice&&<div className="v6-toast" role="status"><Check size={16}/>{notice}</div>}
    <LevelRewards notice={celebration} onClose={()=>setCelebration(null)}/>
  </>;
}
