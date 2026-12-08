// Original practice material: Modern Standard Arabic, grouped by destination.
const lines = {
 home: [
 ['أَسْكُنُ فِي بَيْتٍ صَغِيرٍ','Saya tinggal di rumah kecil.'],
 ['أُمِّي فِي الْمَطْبَخِ','Ibu saya berada di dapur.'],
 ['أَفْتَحُ النَّافِذَةَ كُلَّ صَبَاحٍ','Saya membuka jendela setiap pagi.'],
 ['أَغْسِلُ يَدَيَّ قَبْلَ الطَّعَامِ','Saya mencuci kedua tangan sebelum makan.'],
 ['نَتَنَاوَلُ الْعَشَاءَ مَعًا','Kami makan malam bersama.'],
 ['أُرَتِّبُ غُرْفَتِي بَعْدَ النَّوْمِ','Saya merapikan kamar setelah tidur.']],
 library: [
 ['أَبْحَثُ عَنْ كِتَابٍ جَدِيدٍ','Saya mencari buku baru.'],
 ['الْمَكْتَبَةُ هَادِئَةٌ جِدًّا','Perpustakaan sangat tenang.'],
 ['أَسْتَعِيرُ كِتَابًا مِنَ الْمَكْتَبَةِ','Saya meminjam buku dari perpustakaan.'],
 ['أَيْنَ كُتُبُ التَّارِيخِ؟','Di mana buku-buku sejarah?'],
 ['أَقْرَأُ قِصَّةً كُلَّ يَوْمٍ','Saya membaca sebuah cerita setiap hari.'],
 ['نُعِيدُ الْكُتُبَ إِلَى الرَّفِّ','Kami mengembalikan buku-buku ke rak.']],
 cafe: [
 ['أُرِيدُ كُوبًا مِنَ الشَّايِ','Saya ingin segelas teh.'],
 ['الْقَهْوَةُ سَاخِنَةٌ جِدًّا','Kopinya sangat panas.'],
 ['هَلْ عِنْدَكُمْ عَصِيرُ الْبُرْتُقَالِ؟','Apakah kalian punya jus jeruk?'],
 ['مِنْ فَضْلِكَ، أَحْضِرِ الْحِسَابَ','Tolong bawakan tagihannya.'],
 ['أُفَضِّلُ الْحَلِيبَ بِدُونِ سُكَّرٍ','Saya lebih suka susu tanpa gula.'],
 ['نَجْلِسُ بِجَانِبِ النَّافِذَةِ','Kami duduk di samping jendela.']],
 lounge: [
 ['أُحِبُّ سَمَاعَ الْقِصَصِ','Saya suka mendengarkan cerita.'],
 ['مَا هِوَايَتُكَ الْمُفَضَّلَةُ؟','Apa hobi favoritmu?'],
 ['أَرْسُمُ فِي وَقْتِ فَرَاغِي','Saya menggambar pada waktu luang.'],
 ['هَذَا الْمَكَانُ مُرِيحٌ جِدًّا','Tempat ini sangat nyaman.'],
 ['نَتَحَدَّثُ عَنْ رِحْلَتِنَا','Kami berbicara tentang perjalanan kami.'],
 ['أَلْتَقِي بِأَصْدِقَائِي يَوْمَ السَّبْتِ','Saya bertemu teman-teman saya pada hari Sabtu.']],
 plaza: [
 ['أَتَعَرَّفُ عَلَى أَصْدِقَاءَ جُدُدٍ','Saya berkenalan dengan teman-teman baru.'],
 ['نَلْتَقِي فِي وَسَطِ السَّاحَةِ','Kami bertemu di tengah plaza.'],
 ['أَيْنَ مَدْخَلُ الْمَبْنَى؟','Di mana pintu masuk gedung?'],
 ['السَّاحَةُ وَاسِعَةٌ وَجَمِيلَةٌ','Plaza ini luas dan indah.'],
 ['أَمْشِي مَعَ صَدِيقِي فِي السَّاحَةِ','Saya berjalan bersama teman saya di plaza.'],
 ['نَحْضُرُ نَشَاطًا ثَقَافِيًّا','Kami menghadiri kegiatan budaya.']],
 souq: [
 ['أُرِيدُ كِيلُوغْرَامًا مِنَ التَّمْرِ','Saya ingin satu kilogram kurma.'],
 ['كَمْ سِعْرُ هَذَا الْقَمِيصِ؟','Berapa harga kemeja ini?'],
 ['هَلْ عِنْدَكَ لَوْنٌ آخَرُ؟','Apakah kamu punya warna lain?'],
 ['هَذَا السِّعْرُ مُنَاسِبٌ لِي','Harga ini sesuai bagi saya.'],
 ['أَشْتَرِي الْخُضْرَوَاتِ مِنَ السُّوقِ','Saya membeli sayur-sayuran dari pasar.'],
 ['أَدْفَعُ ثَمَنَ الْفَوَاكِهِ','Saya membayar harga buah-buahan.']],
 garden: [
 ['أَسْقِي النَّبَاتَاتِ فِي الصَّبَاحِ','Saya menyiram tanaman pada pagi hari.'],
 ['الطُّيُورُ تُغَرِّدُ فَوْقَ الشَّجَرَةِ','Burung-burung berkicau di atas pohon.'],
 ['أُحِبُّ رَائِحَةَ الْيَاسَمِينِ','Saya menyukai aroma melati.'],
 ['نَحْنُ نَجْلِسُ تَحْتَ الشَّجَرَةِ','Kami duduk di bawah pohon.'],
 ['الشَّمْسُ مُشْرِقَةٌ الْيَوْمَ','Matahari bersinar hari ini.'],
 ['نُحَافِظُ عَلَى نَظَافَةِ الْحَدِيقَةِ','Kami menjaga kebersihan taman.']],
 study: [
 ['أَكْتُبُ الْوَاجِبَ فِي الدَّفْتَرِ','Saya menulis tugas di buku tulis.'],
 ['أَفْهَمُ هَذَا الدَّرْسَ جَيِّدًا','Saya memahami pelajaran ini dengan baik.'],
 ['هَلْ يُمْكِنُكَ شَرْحُ الْقَاعِدَةِ؟','Bisakah kamu menjelaskan kaidahnya?'],
 ['نَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ مَعًا','Kami belajar bahasa Arab bersama.'],
 ['أَسْأَلُ الْمُعَلِّمَ عَنِ الدَّرْسِ','Saya bertanya kepada guru tentang pelajaran.'],
 ['أُرَاجِعُ الدُّرُوسَ قَبْلَ الِامْتِحَانِ','Saya mengulang pelajaran sebelum ujian.']]
};
export const PRACTICE_LINES=Object.entries(lines).flatMap(([room,rows])=>rows.map(([arabic,meaning],i)=>({room,id:`practice-${i+1}`,arabic,meaning,practice:true})));
export const MODES={meaning:'Arti kalimat',arabic:'Pilih kalimat Arab',object:'Ingat objek hotspot',room:'Ingat destinasi',cloze:'Lengkapi kalimat',order:'Susun kalimat'};
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export const normalizeArabic=s=>s.normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[؟?!،,.]/g,'').trim();
const words=s=>s.replace(/[؟?!،,.]/g,'').trim().split(/\s+/);
const unique=(a,key=x=>x)=>[...new Map(a.map(x=>[key(x),x])).values()];
export function quizPool(places,roomObjects,progress){
 const allObjects=places.flatMap(p=>(roomObjects[p.id]||[]).filter(o=>o.x||o.y).map(o=>({...o,room:p.id,roomName:p.name,practice:false})));
 const all=[...PRACTICE_LINES.map(o=>({...o,roomName:places.find(p=>p.id===o.room)?.name||o.room})),...allObjects];
 const available=all.filter(o=>o.practice||progress.events[`object:${o.room}:${o.id}`]);
 return {all,available};
}
export const quizKey=(room,id,variant)=>`quiz:${room}:${id}:${variant}`;
export function rewarded(p,q){return !!(p.events[quizKey(q.room,q.id,q.variant)]||(q.variant==='meaning'&&p.events[`quiz:${q.room}:${q.id}`]));}
export function buildQuestion(q,variant,all,random=Math.random){
 const base={...q,variant,variantTitle:MODES[variant]};let prompt,helper,correct,distractors,promptDir,optionDir;
 const others=all.filter(o=>o.room!==q.room||o.id!==q.id);
 if(variant==='meaning'){prompt=q.arabic;promptDir='rtl';helper='Pilih terjemahan Indonesia yang tepat.';correct=q.meaning;distractors=others.map(o=>o.meaning);}
 else if(variant==='arabic'){prompt=q.meaning;helper='Pilih kalimat bahasa Arab yang sesuai.';correct=q.arabic;optionDir='rtl';distractors=others.filter(o=>o.meaning!==q.meaning).map(o=>o.arabic);}
 else if(variant==='object'&&!q.practice){prompt=q.arabic;promptDir='rtl';helper=`Ingat hotspot yang menampilkan kalimat ini di ${q.roomName}.`;correct=q.label;distractors=others.filter(o=>!o.practice&&o.arabic!==q.arabic).map(o=>o.label);}
 else if(variant==='room'&&!q.practice){prompt=q.arabic;promptDir='rtl';helper='Ingat destinasi tempat kamu menemukan kalimat ini.';correct=q.roomName;distractors=others.filter(o=>!o.practice&&o.arabic!==q.arabic).map(o=>o.roomName);}
 else if(variant==='cloze'){
  const w=words(q.arabic),eligible=w.map((v,i)=>({v,i})).filter(({v})=>normalizeArabic(v).length>=3);if(!eligible.length)return null;
  const {v,i}=shuffle(eligible,random)[0];correct=v;prompt=w.map((v,j)=>j===i?'______':v).join(' ');promptDir='rtl';optionDir='rtl';helper=`Lengkapi kalimat sesuai arti: ${q.meaning}`;
  distractors=others.flatMap(o=>words(o.arabic)).filter(v=>normalizeArabic(v).length>=3&&!w.some(x=>normalizeArabic(x)===normalizeArabic(v)));
 }else if(variant==='order'){
  const w=words(q.arabic);if(w.length<3||new Set(w).size<3)return null;correct=w.join(' ');prompt=q.meaning;helper='Pilih urutan kata yang sama dengan kalimat baku latihan ini.';optionDir='rtl';
  // Prefer one swapped pair; the task is recall of the supplied model, not a grammar judgement.
  distractors=[];for(let i=0;i<w.length;i++)for(let j=i+1;j<w.length;j++){const a=[...w];[a[i],a[j]]=[a[j],a[i]];distractors.push(a.join(' '));}
 }else return null;
 const key=optionDir?normalizeArabic:x=>x;const alternatives=shuffle(unique(distractors.filter(x=>x&&key(x)!==key(correct)),key),random).slice(0,3);
 if(alternatives.length!==3)return null;
 return {...base,prompt,helper,correct,options:shuffle([correct,...alternatives],random),promptDir,optionDir};
}
export function questionDeck(pool,room='all',mode='all',random=Math.random){return shuffle(pool.available.filter(o=>room==='all'||o.room===room).flatMap(o=>(o.practice?['meaning','arabic','cloze','order']:['meaning','arabic','object','room']).filter(v=>mode==='all'||mode===v).map(v=>buildQuestion(o,v,pool.all,random)).filter(Boolean)),random);}
