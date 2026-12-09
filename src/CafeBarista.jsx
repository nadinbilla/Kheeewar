import { useEffect, useRef, useState } from 'react';
import RoomChibi from './RoomChibi.jsx';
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
const uniform = {name:'Maryam',avatar:'akhwat',shirtColor:'#87563d',shirtModel:'utility',pantsColor:'#44342e',hijabColor:'#bd9472',hijabModel:'classic',shoeColor:'#493b30',accessory:'none',accessoryColor:'#bd9472'};
const HOME={x:19,y:64,facing:'front',behind:true};
const PREP={x:27,y:63,facing:'right',behind:true};
const EXIT={x:53,y:57,facing:'right',behind:true};
const AISLE={x:54,y:80,facing:'front',behind:false};
const FRONT={x:54,y:91,facing:'right',behind:false};
const BACK={x:58,y:66,facing:'right',behind:false};
const PICKUP={x:49,y:63,facing:'front',behind:true};

export default function CafeBarista({playerPosition, onComplete, onSpeaking, renderAvatar}) {
 const [open,setOpen]=useState(false),[item,setItem]=useState(null),[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),[phase,setPhase]=useState('idle'),[npc,setNpc]=useState(HOME),[served,setServed]=useState(null),[wave,setWave]=useState(false);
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
   lock.current=true;setOpen(false);setServed(null);setPhase('preparing');setNpc(PREP);
   const orderItem=item;
   let destination='counter';
   later(1300,()=>{setPhase('making');});
   later(3400,()=>{destination=player.current.seatId||'counter';setPhase('carrying');setNpc(destination==='counter'?PICKUP:EXIT);});
   later(4600,()=>{if(destination!=='counter')setNpc(AISLE);});
   later(5700,()=>{if(destination!=='counter')setNpc(destination==='cafe-seat-back'?BACK:FRONT);});
   later(7000,()=>{setServed({item:orderItem,seat:destination});setPhase('served');complete.current?.();});
   later(8700,()=>{setPhase('returning');if(destination!=='counter')setNpc(AISLE);});
   later(9800,()=>{if(destination!=='counter')setNpc(EXIT);});
   later(11000,()=>setNpc(HOME));
   later(12200,()=>{setPhase('idle');lock.current=false;setItem(null);setAnswer('');setFeedback('');});
 }
 const moving=['preparing','carrying','returning'].includes(phase), carrying=phase==='carrying';
 const status={idle:'Maryam · Barista',preparing:'Mengambil bahan…',making:'Menyiapkan pesanan…',carrying:'Mengantar pesanan…',served:'Pesanan siap!',returning:'Kembali ke kasir…'}[phase];
 const choices=item? [item,...BARISTA_MENU.filter(m=>m.id!==item.id).slice(0,2)].sort((a,b)=>a.id.localeCompare(b.id)):[];
 return <>
  <div className="kcb-layer" aria-hidden="true">
   <div className={`kcb-npc ${npc.behind?'kcb-behind':''} ${moving?'kcb-walk':''} ${phase==='making'?'kcb-making':''} ${wave?'kcb-wave':''}`} style={{left:`${npc.x}%`,top:`${npc.y}%`}}>
    <span className="kcb-name">{status}</span>
    <div className="kcb-avatar"><RoomChibi profile={uniform} position={{facing:npc.facing,moving}} fallback={renderAvatar(uniform)}/><span className="kcb-apron">☕</span>{wave&&<span className="kcb-hand">✋</span>}{(carrying||phase==='making')&&<span className="kcb-tray"><span>{item?.icon||'☕'}</span></span>}</div>
   </div>
   {served&&<div className={`kcb-served ${served.seat==='cafe-seat-back'?'kcb-served-back':served.seat==='counter'?'kcb-served-counter':''}`}>{served.item.icon}<span>✓</span></div>}
  </div>
  <button ref={trigger} className="kcb-trigger" style={{left:`${npc.x}%`,top:`${npc.y-(npc.behind?19:23)}%`}} onClick={show} aria-label="Bicara dengan barista Maryam" title="Bicara dengan barista">☕</button>
  <button className="kcb-order-button" onClick={show}>☕ {busy?'Status pesanan':'Pesan ke barista'}</button>
  {phase==='served'&&<div className="kcb-notice" role="status">{item?.icon} Pesanan siap! {served?.seat==='counter'?'Silakan ambil di kasir.':'Selamat menikmati di meja.'}</div>}
  {open&&<div className="kcb-dialog-backdrop" onClick={close}><section ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Pesanan Café Kheewar" className="kcb-dialog" onClick={e=>e.stopPropagation()}>
   <header><div><small>KHEEWAR CAFÉ · LATIHAN PERCAKAPAN</small><h2>☕ Pesan bersama Maryam</h2></div><button onClick={close} aria-label="Tutup menu">×</button></header>
   {busy?<div className="kcb-status"><strong>{status}</strong><p>{item?.icon} {item?.name}</p><p>{phase==='served'?BARISTA_READY:'Barista sedang melayani pesananmu.'}</p><button onClick={close}>Lihat barista</button></div>:<>
    <div className="kcb-greeting"><b dir="rtl" lang="ar">{BARISTA_GREETING}</b><p>Selamat datang! Apa yang ingin kamu pesan?</p>{!item&&<ArabicPronunciation text={BARISTA_GREETING} roomId="barista" objectId="greeting" onSpeaking={onSpeaking}/>}</div>
    <p className="kcb-muted">Pilih menu. Gratis untuk latihan bahasa Arab. Duduk sebelum memesan agar pesanan diantar ke meja; jika berdiri, ambil di kasir.</p>
    <div className="kcb-menu">{BARISTA_MENU.map(m=><button key={m.id} aria-pressed={item?.id===m.id} onClick={()=>choose(m)}><span>{m.icon}</span><b dir="rtl" lang="ar">{m.arabic}</b><small>{m.name}</small></button>)}</div>
    {item&&<div className="kcb-exercise"><h3>Pesan {item.name} dalam bahasa Arab</h3><p>Pilih kalimat yang benar.</p>{choices.map(m=><button key={m.id} aria-pressed={answer===m.id} onClick={()=>{setAnswer(m.id);setFeedback('');}} dir="rtl" lang="ar">{m.phrase}</button>)}<ArabicPronunciation key={item.id} text={item.phrase} roomId="barista" objectId={item.id} onSpeaking={onSpeaking}/><small>{item.meaning}</small>{feedback&&<p role="alert">{feedback}</p>}<button className="kcb-confirm" disabled={!answer} onClick={order}>Kirim pesanan →</button></div>}
   </>}
  </section></div>}
 </>;
}
