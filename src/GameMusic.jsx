import { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';
const key='kheewar-bgm-v1';
function settings(){try{return JSON.parse(localStorage.getItem(key))||{enabled:true,volume:.35};}catch{return {enabled:true,volume:.35};}}
export default function GameMusic({screen}){
 const [config,setConfig]=useState(settings),[playing,setPlaying]=useState(false),[open,setOpen]=useState(false);const audio=useRef(null),configRef=useRef(config),screenRef=useRef(screen),ducked=useRef(false);
 configRef.current=config;screenRef.current=screen;
 const active=screen==='world'||screen==='room';
 function attempt(){const el=audio.current;if(!el||!configRef.current.enabled||!['world','room'].includes(screenRef.current)||document.hidden)return;el.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));}
 useEffect(()=>{const el=audio.current;if(!el)return; const volume=()=>{el.volume=Math.max(0,Math.min(1,Number(configRef.current.volume)||0))*(ducked.current ? .20 : 1);};volume();const duck=e=>{ducked.current=Boolean(e.detail);volume();};window.addEventListener('kheewar:music-duck',duck);
  const visibility=()=>{if(document.hidden){el.pause();setPlaying(false);}else attempt();};document.addEventListener('visibilitychange',visibility);document.addEventListener('pointerdown',attempt);document.addEventListener('keydown',attempt);
  return()=>{window.removeEventListener('kheewar:music-duck',duck);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('pointerdown',attempt);document.removeEventListener('keydown',attempt);el.pause();};},[]);
 useEffect(()=>{const el=audio.current;if(!el)return;if(!active){el.pause();setPlaying(false);setOpen(false);return;} const src=`${import.meta.env.BASE_URL}audio/${screen==='room'?'room':'world'}.mp3`;if(el.getAttribute('src')!==src){el.src=src;el.load();}if(configRef.current.enabled)attempt();},[screen,active]);
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(config));}catch{}const el=audio.current;if(!el)return;el.volume=Math.max(0,Math.min(1,Number(config.volume)||0))*(ducked.current ? .20 : 1);if(!config.enabled){el.pause();setPlaying(false);}else if(active)attempt();},[config,active]);
 function toggle(){if(!config.enabled){setConfig(c=>({...c,enabled:true}));configRef.current={...config,enabled:true};attempt();}else if(!playing)attempt();else setConfig(c=>({...c,enabled:false}));}
 return <><audio ref={audio} loop preload="none" playsInline onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)}/>{active&&<div className={`game-music-control music-${screen}`}><button className="music-main" type="button" aria-label={playing?'Matikan musik':'Nyalakan musik'} title={playing?'Matikan musik':'Nyalakan musik'} onClick={toggle}>{playing?<Music2 size={16}/>:<VolumeX size={16}/>}<span>{playing?'Musik':'Musik off'}</span></button><button className="music-options" aria-label="Pengaturan volume musik" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>⋯</button>{open&&<div className="music-popover"><b>Backsound Kheewar</b><label>Volume <input aria-label="Volume musik" type="range" min="0" max="1" step=".05" value={config.volume} onChange={e=>setConfig(c=>({...c,volume:Number(e.target.value)}))}/></label><small>{playing?'Sedang diputar':'Klik nyalakan untuk memulai.'}</small></div>}</div>}</>;
}
