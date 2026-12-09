import { useEffect, useRef, useState } from 'react';
import ArabicPronunciation from './ArabicPronunciation.jsx';
import './cafe-barista.css';

export const BARISTA_MENU = [
 {id:'coffee',icon:'☕',name:'Kopi',arabic:'قَهْوَةٌ',phrase:'أُرِيدُ فِنْجَانًا مِنَ الْقَهْوَةِ، مِنْ فَضْلِكِ.',meaning:'Saya ingin secangkir kopi, tolong.'},
 {id:'tea',icon:'🍵',name:'Teh',arabic:'شَايٌ',phrase:'أُرِيدُ كُوبًا مِنَ الشَّايِ، مِنْ فَضْلِكِ.',meaning:'Saya ingin segelas teh, tolong.'},
 {id:'juice',icon:'🧃',name:'Jus',arabic:'عَصِيرٌ',phrase:'أُرِيدُ كُوبًا مِنَ الْعَصِيرِ، مِنْ فَضْلِكِ.',meaning:'Saya ingin segelas jus, tolong.'},
 {id:'cake',icon:'🍰',name:'Kue',arabic:'كَعْكٌ',phrase:'أُرِيدُ قِطْعَةً مِنَ الْكَعْكِ، مِنْ فَضْلِكِ.',meaning:'Saya ingin sepotong kue, tolong.'},
 {id:'croissant',icon:'🥐',name:'Croissant',arabic:'كُرُوَاسَانٌ',phrase:'أُرِيدُ كُرُوَاسَانًا، مِنْ فَضْلِكِ.',meaning:'Saya ingin croissant, tolong.'},
 {id:'milk',icon:'🥛',name:'Susu',arabic:'حَلِيبٌ',phrase:'أُرِيدُ كُوبًا مِنَ الْحَلِيبِ، مِنْ فَضْلِكِ.',meaning:'Saya ingin segelas susu, tolong.'}
];
export const BARISTA_GREETING = 'أَهْلًا وَسَهْلًا! مَاذَا تُرِيدُ؟';
export const BARISTA_READY = 'تَفَضَّلْ، هَذَا طَلَبُكَ. بِالْهَنَاءِ وَالشِّفَاءِ!';
// Coordinates match the V14 Sofa Panjang cafe.webp (1600 x 900).
// Occlusion belongs to the counter, not to Mary's body. All floor steps are full body.
const HOME={x:48.5,y:62.8,facing:'front',behind:true};
const PREP={x:47.7,y:63,facing:'right',behind:true};
const COUNTER_EXIT={x:53.1,y:67,facing:'right',behind:true};
const EXIT_FLOOR={x:53.3,y:75,facing:'right',behind:false};
const AISLE={x:50.5,y:86,facing:'right',behind:false};
const FRONT_EDGE={x:51.5,y:97.5,facing:'right',behind:false};
const FRONT_TURN={x:74,y:97.5,facing:'right',behind:false};
const FRONT={x:74,y:94,facing:'front',behind:false};
const BACK_AISLE={x:57,y:69,facing:'right',behind:false};
const BACK={x:60.5,y:64.5,facing:'right',behind:false};
const TABLES={
 'cafe-seat-middle':{label:'Sofa kiri meja depan',x:73.5,y:78.5,route:[COUNTER_EXIT,EXIT_FLOOR,AISLE,FRONT_EDGE,FRONT_TURN,FRONT]},
 'cafe-seat-front':{label:'Sofa kanan meja depan',x:81,y:77,route:[COUNTER_EXIT,EXIT_FLOOR,AISLE,FRONT_EDGE,FRONT_TURN,FRONT]},
 'cafe-seat-back':{label:'Sofa meja belakang',x:71,y:60.5,route:[COUNTER_EXIT,EXIT_FLOOR,BACK_AISLE,BACK]},
};
function resolveTable(position){
 if(TABLES[position?.seatId])return position.seatId;
 // Standing guests get the nearest actual table, not a spot beside the plant.
 if((position?.y ?? 85)<68)return 'cafe-seat-back';
 return (position?.x ?? 50)>78?'cafe-seat-front':'cafe-seat-middle';
}

function MaryamAvatar(){return (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 270" className="maryam-art" aria-hidden="true" fill="none">
<defs><linearGradient id="hat" x2="0.3" y2="1"><stop stopColor="#b68462"/><stop offset="1" stopColor="#79513d"/></linearGradient><linearGradient id="scarf" x2=".8" y2="1"><stop stopColor="#e3c5a6"/><stop offset="1" stopColor="#b18a6b"/></linearGradient><linearGradient id="skin" x2=".5" y2="1"><stop stopColor="#ffe2c9"/><stop offset="1" stopColor="#f4b18c"/></linearGradient><linearGradient id="apron" x2=".7" y2="1"><stop stopColor="#a66a47"/><stop offset="1" stopColor="#71462f"/></linearGradient></defs>
<ellipse cx="90" cy="264" rx="43" ry="5" fill="#593a26" opacity=".18"/>
<g className="maryam-leg-left"><path d="M60 209Q71 206 88 211L86 250H60Z" fill="#52413c" stroke="#45322b" strokeWidth="1.5"/><path d="M60 245Q74 249 86 245L91 258Q90 263 82 263H56Q51 261 54 255Z" fill="#49362e" stroke="#3b2923" strokeWidth="2"/><path d="M56 259H87" stroke="#e9d3b7" strokeWidth="3" strokeLinecap="round"/></g>
<g className="maryam-leg-right"><path d="M91 211Q108 206 121 209L120 250H94Z" fill="#52413c" stroke="#45322b" strokeWidth="1.5"/><path d="M94 245Q109 250 120 245L126 257Q127 263 117 263H91Q87 261 89 256Z" fill="#49362e" stroke="#3b2923" strokeWidth="2"/><path d="M91 259H122" stroke="#e9d3b7" strokeWidth="3" strokeLinecap="round"/></g>
<path d="M62 132Q89 123 119 133L135 175L124 218Q91 228 56 218L47 174Z" fill="#fff2dd" stroke="#bd997b" strokeWidth="2"/>
<path d="M67 143L76 143L78 158H104L108 143H116L122 172L129 222Q91 231 51 222L58 174Z" fill="url(#apron)" stroke="#70452e" strokeWidth="2" strokeLinejoin="round"/>
<path d="M73 195Q91 201 109 195V211Q91 220 73 211Z" fill="#c28c63" stroke="#70452e" strokeWidth="1.5"/><path d="M73 200Q92 205 109 200" stroke="#e5b691" strokeWidth="1.2"/>
<circle cx="72" cy="154" r="3" fill="#f7dfab"/><circle cx="111" cy="154" r="3" fill="#f7dfab"/>
<g transform="translate(81 170)"><path d="M0 0H18V8Q18 15 9 15Q0 15 0 8Z" fill="#fff1d8"/><path d="M18 2Q27 1 24 8Q22 11 17 10" stroke="#fff1d8" strokeWidth="2"/><path d="M3 18H21" stroke="#fff1d8" strokeWidth="2" strokeLinecap="round"/><path d="M7 -4Q4 -8 8 -12M13 -4Q10 -8 14 -12" stroke="#fff1d8" strokeWidth="1.6" strokeLinecap="round"/></g>
<g className="maryam-arm-left"><path d="M59 135Q46 133 39 148Q32 167 36 188L51 191Q62 171 67 152Z" fill="#fff2dd" stroke="#bd997b" strokeWidth="2"/><path d="M36 184Q42 181 51 186L52 195Q50 205 41 204Q32 203 33 194Z" fill="url(#skin)" stroke="#d69c7d" strokeWidth="1.5"/></g>
<g className="maryam-arm-right"><path d="M121 135Q134 133 141 148Q148 167 144 188L129 191Q118 171 113 152Z" fill="#fff2dd" stroke="#bd997b" strokeWidth="2"/><path d="M129 186Q138 181 144 184L147 194Q148 203 139 204Q130 205 128 195Z" fill="url(#skin)" stroke="#d69c7d" strokeWidth="1.5"/></g>
<path d="M34 75Q27 34 57 19Q92 -1 126 21Q155 38 147 82L145 110Q146 128 157 145Q136 158 113 153Q92 162 69 154Q46 157 25 143Q36 121 34 75Z" fill="url(#scarf)" stroke="#9b745a" strokeWidth="2"/>
<path d="M47 67Q58 43 91 42Q122 43 135 67L137 91Q136 128 92 135Q48 128 45 91Z" fill="url(#skin)" stroke="#d6a080" strokeWidth="1.2"/>
<path d="M46 67Q53 38 92 37Q129 38 137 67" stroke="#a17a61" strokeWidth="2" strokeLinecap="round"/>
<path d="M37 104Q42 134 70 146Q98 157 131 139" stroke="#f6ddc1" strokeWidth="3" strokeLinecap="round" opacity=".75"/>
<path d="M142 105Q144 126 152 142Q131 154 112 148" stroke="#9c765d" strokeWidth="1.6" strokeLinecap="round"/>
<g fill="#fffaf2"><ellipse cx="71" cy="87" rx="11.5" ry="12"/><ellipse cx="112" cy="87" rx="11.5" ry="12"/></g>
<g className="maryam-eyes" fill="#202024"><ellipse cx="72" cy="88" rx="9" ry="10"/><ellipse cx="111" cy="88" rx="9" ry="10"/><circle cx="69" cy="84" r="3" fill="white"/><circle cx="108" cy="84" r="3" fill="white"/></g>
<path d="M62 72Q71 67 79 71M104 71Q113 67 121 72" stroke="#79513e" strokeWidth="2.3" strokeLinecap="round"/>
<ellipse cx="59" cy="102" rx="9" ry="4.5" fill="#ee9690" opacity=".48"/><ellipse cx="124" cy="102" rx="9" ry="4.5" fill="#ee9690" opacity=".48"/><ellipse cx="91" cy="99" rx="3.5" ry="2.5" fill="#e9a181"/><path d="M83 112Q91 120 100 112" stroke="#ae6e62" strokeWidth="2.4" strokeLinecap="round"/>
<path d="M34 47Q26 17 58 8Q99 -5 126 9Q150 19 147 46Q115 29 92 32Q61 31 34 47Z" fill="url(#hat)" stroke="#704b37" strokeWidth="2.3"/><path d="M33 44Q87 19 145 43L146 53Q92 36 36 54Z" fill="#865b44" stroke="#704b37" strokeWidth="1.8"/><path d="M48 23Q80 5 113 13" stroke="#e7b88f" opacity=".7" strokeWidth="3" strokeLinecap="round"/>
<path d="M120 18h13v7h-13z" fill="#f0d3a1" stroke="#976f4e" strokeWidth="1"/>
</svg>);}

export default function CafeBarista({playerPosition, onComplete, onSpeaking}) {
 const [open,setOpen]=useState(false),[item,setItem]=useState(null),[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),[phase,setPhase]=useState('idle'),[npc,setNpc]=useState(HOME),[served,setServed]=useState(null),[wave,setWave]=useState(false),[behind,setBehind]=useState(true);
 const timers=useRef([]),lock=useRef(false),player=useRef(playerPosition),complete=useRef(onComplete),dialog=useRef(null),trigger=useRef(null),wasNear=useRef(false);
 player.current=playerPosition;complete.current=onComplete;
 const busy=phase!=='idle';
 function later(ms,fn){timers.current.push(setTimeout(fn,ms));}
 useEffect(()=>()=>{timers.current.forEach(clearTimeout);timers.current=[];},[]);
 useEffect(()=>{const near=!playerPosition.seatId&&playerPosition.x>=10&&playerPosition.x<=54&&playerPosition.y>=72&&playerPosition.y<=93;if(near&&!wasNear.current&&!busy){setWave(true);later(1300,()=>setWave(false));}wasNear.current=near;},[playerPosition.x,playerPosition.y,playerPosition.seatId,busy]);
 useEffect(()=>{if(!open)return;dialog.current?.focus();const esc=e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus();}};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc);},[open]);
 function close(){setOpen(false);trigger.current?.focus();}
 function show(){setOpen(true);setWave(true);later(1200,()=>setWave(false));}
 function choose(next){setItem(next);setAnswer('');setFeedback('');}
 function order(){
   if(lock.current||busy||!item)return;
   if(answer!==item.id){setFeedback('Belum tepat. Pilih kalimat Arab yang sesuai dengan pesananmu.');return;}
   lock.current=true;setOpen(false);setServed(null);setBehind(true);setPhase('preparing');setNpc(PREP);
   const orderItem=item;
   later(1300,()=>setPhase('making'));
   later(3400,()=>{
     // Read the current seat at dispatch: a guest can sit while Maryam prepares.
     const destination=resolveTable(player.current);
     const table=TABLES[destination];
     setPhase('carrying');
     function walkRoute(route,index,done){
       if(index>=route.length){done();return;}
       const next=route[index];
       if(next.behind)setBehind(true);
       setNpc(next);
       later(1250,()=>{if(!next.behind)setBehind(false);walkRoute(route,index+1,done);});
     }
     walkRoute(table.route,0,()=>{
       setPhase('placing');
       setServed({item:orderItem,seat:destination,placing:true});
       later(850,()=>{
         setServed({item:orderItem,seat:destination,placing:false});
         setPhase('served');complete.current?.();
         later(1750,()=>{
           setPhase('returning');
           const reverse=table.route.slice(0,-1).reverse().map(point=>({...point,facing:'left'}));
           walkRoute([...reverse,HOME],0,()=>{
             setBehind(true);setPhase('idle');lock.current=false;setItem(null);setAnswer('');setFeedback('');
           });
         });
       });
     });
   });
 }

 // Same depth curve as standing players in RoomScreen.
 const npcScale=(0.65 + Math.max(0, Math.min(1, (npc.y - 34) / 58)) * 0.43).toFixed(3);
 const moving=['preparing','carrying','returning'].includes(phase), carrying=phase==='carrying'||phase==='placing';
 const status={idle:'Maryam · Barista',preparing:'Mengambil bahan…',making:'Menyiapkan pesanan…',carrying:'Mengantar pesanan…',placing:'Meletakkan pesanan…',served:'Pesanan siap!',returning:'Kembali ke kasir…'}[phase];
 const choices=item? [item,...BARISTA_MENU.filter(m=>m.id!==item.id).slice(0,2)].sort((a,b)=>a.id.localeCompare(b.id)):[];
 return <>
  <div className={`kcb-layer ${behind?'kcb-at-counter':'kcb-on-floor'}`} aria-hidden="true">
   <div className="kcb-register"><svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M8 71L72 65 113 74 113 83 12 87 5 80Z" fill="#513629" stroke="#6c4d39" strokeWidth="2"/><path d="M56 48L74 46 79 71 48 73Z" fill="#604234" stroke="#412b24" strokeWidth="2"/><path d="M12 14L96 7 88 50 9 56Z" fill="#785848" stroke="#4c332a" strokeWidth="3" strokeLinejoin="round"/><path d="M18 20L89 13 83 44 16 49Z" fill="#35454a"/><path d="M22 22L82 17" stroke="#a3c2b7" strokeWidth="2" opacity=".7"/><path d="M96 49L111 53 118 72 99 75 90 65Z" fill="#57473f" stroke="#493228" strokeWidth="2"/><path d="M97 54L109 57 112 64 100 63Z" fill="#b7ddd0"/><path d="M101 68L114 70" stroke="#e5c8a9" strokeWidth="2"/></svg></div>
   <div className={`kcb-npc-stage ${behind?'kcb-counter-mask':''}`}>
    <div className={`kcb-npc ${moving?'kcb-walk':''} ${phase==='making'?'kcb-making':''} ${wave?'kcb-wave':''} ${carrying?'kcb-carrying':''}`} style={{left:`${npc.x}%`,top:`${npc.y}%`,'--maryam-depth':npcScale}}>
     <div className={`kcb-avatar ${npc.facing==='left'?'kcb-face-left':''}`}><MaryamAvatar/>{(carrying||phase==='making')&&<span className="kcb-tray"><span>{item?.icon||'☕'}</span></span>}</div>
    </div>
   </div>
   {served&&<div className={`kcb-served ${served.placing?'kcb-placing':''}`} style={{left:`${TABLES[served.seat].x}%`,top:`${TABLES[served.seat].y}%`}}><span className="kcb-food">{served.item.icon}</span>{!served.placing&&<span className="kcb-food-check">✓</span>}</div>}
  </div>
  <button ref={trigger} className="kcb-trigger" style={{left:`${npc.x}%`,top:`max(12%, calc(${npc.y}% - var(--maryam-avatar-height) * ${npcScale} - 10px))`}} onClick={show} aria-label="Bicara dengan barista Maryam" title="Bicara dengan barista">{status}</button>
  <button className="kcb-order-button" onClick={show}>☕ {busy?'Status pesanan':'Pesan ke barista'}</button>
  {phase==='served'&&<div className="kcb-notice" role="status">{item?.icon} Pesanan siap! {served&&`Di ${TABLES[served.seat].label.toLowerCase()}. Selamat menikmati!`}</div>}
  {open&&<div className="kcb-dialog-backdrop" onClick={close}><section ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Pesanan Café Kheewar" className="kcb-dialog" onClick={e=>e.stopPropagation()}>
   <header><div><small>KHEEWAR CAFÉ · LATIHAN PERCAKAPAN</small><h2>☕ Pesan bersama Maryam</h2></div><button onClick={close} aria-label="Tutup menu">×</button></header>
   {busy?<div className="kcb-status"><strong>{status}</strong><p>{item?.icon} {item?.name}</p><p>{phase==='served'?BARISTA_READY:'Barista sedang melayani pesananmu.'}</p><button onClick={close}>Lihat barista</button></div>:<>
    <div className="kcb-greeting"><b dir="rtl" lang="ar">{BARISTA_GREETING}</b><p>Selamat datang! Apa yang ingin kamu pesan?</p>{!item&&<ArabicPronunciation text={BARISTA_GREETING} roomId="barista" objectId="greeting" onSpeaking={onSpeaking}/>}</div>
    <p className="kcb-muted">Pilih menu. Gratis untuk latihan bahasa Arab. Duduk sebelum memesan agar pesanan diantar ke kursimu. Jika masih berdiri, Maryam mengantar ke meja terdekat. Meja tujuan ditentukan saat Maryam mulai mengantar.</p>
    <div className="kcb-menu">{BARISTA_MENU.map(m=><button key={m.id} aria-pressed={item?.id===m.id} onClick={()=>choose(m)}><span>{m.icon}</span><b dir="rtl" lang="ar">{m.arabic}</b><small>{m.name}</small></button>)}</div>
    {item&&<div className="kcb-exercise"><h3>Pesan {item.name} dalam bahasa Arab</h3><p>Pilih kalimat yang benar.</p>{choices.map(m=><button key={m.id} aria-pressed={answer===m.id} onClick={()=>{setAnswer(m.id);setFeedback('');}} dir="rtl" lang="ar">{m.phrase}</button>)}<ArabicPronunciation key={item.id} text={item.phrase} roomId="barista" objectId={item.id} onSpeaking={onSpeaking}/><small>{item.meaning}</small>{feedback&&<p role="alert">{feedback}</p>}<button className="kcb-confirm" disabled={!answer} onClick={order}>Kirim pesanan →</button></div>}
   </>}
  </section></div>}
 </>;
}
