import { useEffect, useRef, useState, useId } from 'react';
import './study-teacher.css';

const LESSONS = [
  {id:'board',text:'اُكْتُبْ عَلَى السَّبُّورَةِ كَلِمَةَ هُدُوءٍ',meaning:'Tulislah kata tenang di papan tulis.'},
  {id:'teacherDesk',text:'هَذَا مَكْتَبُ الْمُعَلِّمِ',meaning:'Ini meja guru.'},
  {id:'studentDesk',text:'الطَّاوِلَاتُ وَالْكَرَاسِيُّ مُرَتَّبَةٌ فِي صُفُوفٍ',meaning:'Meja dan kursi tersusun rapi dalam barisan.'},
  {id:'books',text:'هَذِهِ كُتُبٌ سَمِيكَةٌ لِلدِّرَاسَةِ',meaning:'Ini buku-buku pelajaran yang tebal.'},
  {id:'stationery',text:'عِنْدِي قَلَمٌ وَمِسْطَرَةٌ عَلَى الْمَكْتَبِ',meaning:'Saya punya pena dan penggaris di atas meja.'},
  {id:'bookshelf',text:'تَوْجَدُ خِزَانَةُ الْكُتُبِ فِي جَانِبِ الْغُرْفَةِ',meaning:'Rak buku berada di sisi ruangan.'},
];

export function TeacherArt({mode='idle'}) {
  const uid=useId().replace(/:/g,'');
  const writing=mode==='writing';
  return <svg viewBox="0 0 180 192" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id={`${uid}skin`} x2="0" y2="1"><stop stopColor="#ffe1c2"/><stop offset="1" stopColor="#f0b18b"/></linearGradient>
      <linearGradient id={`${uid}coat`} x2="1" y2="1"><stop stopColor="#8b7168"/><stop offset="1" stopColor="#564138"/></linearGradient>
      <linearGradient id={`${uid}hijab`} x2="1" y2="1"><stop stopColor="#e5cbb2"/><stop offset="1" stopColor="#a9856d"/></linearGradient>
    </defs>
    <g stroke="#695344" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M54 121 Q90 110 126 121 Q139 130 140 148 L145 192 H35 L40 149 Q40 129 54 121Z" fill={`url(#${uid}coat)`}/>
      {writing ? <>
        <g className="kt-writing-arm"><path d="M49 134 Q39 145 28 129 L13 105 Q8 98 16 93 Q23 89 29 98 L44 115 L57 123" fill="#81685d" strokeWidth="2"/><path d="M10 96 Q4 85 11 79 Q17 76 22 86 L24 99Z" fill={`url(#${uid}skin)`}/><path d="M9 84 L2 72" stroke="#fff4d4" strokeWidth="4" strokeLinecap="round"/></g>
        <path d="M137 139 Q149 155 141 182" fill="none" stroke="#81685d" strokeWidth="14" strokeLinecap="round"/>
      </> : <>
        <path d="M76 130 L104 130 L105 192 H75Z" fill="#f6e7d8" stroke="#b39a86"/>
        <path d="M70 130 L52 143 L69 152 L63 159 L79 183 L78 137 M110 130 L129 143 L111 152 L117 159 L101 183 L103 137" fill="#a58a7c"/>
        <path d="M44 147 Q32 166 41 184 M137 147 Q149 166 140 184" fill="none" stroke="#81685d" strokeWidth="16" strokeLinecap="round"/>
        <ellipse cx="41" cy="184" rx="9" ry="7" fill={`url(#${uid}skin)`}/><ellipse cx="140" cy="184" rx="9" ry="7" fill={`url(#${uid}skin)`}/>
        <rect x="118" y="157" width="19" height="11" rx="2" fill="#e7c896" stroke="#a78358"/><path d="M122 162 H133" stroke="#735346" strokeWidth="1.4"/><circle cx="90" cy="183" r="2.5" fill="#ad8864"/>
      </>}
      <path d="M36 67 Q32 19 70 10 Q104 0 129 24 Q146 42 144 81 Q143 116 153 136 Q133 159 91 166 Q49 158 28 137 Q39 110 36 67Z" fill={`url(#${uid}hijab)`} stroke="#8b6b57"/>
      {writing ? <>
        <path d="M47 47 Q90 9 134 48 M45 68 Q44 126 90 149 Q128 142 143 117" fill="none" stroke="#a17d66" strokeWidth="2.2" strokeLinecap="round"/>
        <path d="M54 125 Q91 158 137 134" fill="none" stroke="#f3dfc9" opacity=".65" strokeWidth="2"/>
      </> : <>
        <path d="M45 60 Q56 27 91 26 Q123 28 136 60 L135 85 Q130 121 91 126 Q51 122 46 85Z" fill={`url(#${uid}skin)`} stroke="#b38b71"/>
        <path d="M43 63 Q50 25 91 22 Q127 22 137 59 Q121 43 94 43 Q65 42 43 63Z" fill="#f5e5d3" stroke="#a88973"/>
        <path d="M44 49 Q52 15 88 14 Q126 13 138 48" fill="none" stroke="#f5e3cd" strokeWidth="2.3" strokeLinecap="round"/>
        <path d="M62 71 Q71 66 79 71 M103 71 Q111 66 119 71" fill="none" stroke="#705041" strokeWidth="2" strokeLinecap="round"/>
        <g fill="#241f20" stroke="none"><ellipse cx="72" cy="86" rx="8.6" ry="10"/><ellipse cx="111" cy="86" rx="8.6" ry="10"/></g>
        <g fill="white" stroke="none"><circle cx="69" cy="82" r="3"/><circle cx="108" cy="82" r="3"/></g>
        <g fill="none" stroke="#6f5043" strokeWidth="2.3"><rect x="57" y="75" width="29" height="23" rx="10"/><rect x="97" y="75" width="29" height="23" rx="10"/><path d="M86 83 Q91 79 97 83 M57 81 L47 78 M126 81 L135 78"/></g>
        <ellipse cx="57" cy="102" rx="7" ry="3.5" fill="#ef9b91" opacity=".65" stroke="none"/><ellipse cx="124" cy="102" rx="7" ry="3.5" fill="#ef9b91" opacity=".65" stroke="none"/>
        <path d="M88 97 Q92 100 96 97" stroke="#c88b68" strokeWidth="2" fill="none" strokeLinecap="round"/>
        <path className="kt-mouth" d={mode==='reading'?'M83 108 Q91 104 99 108 Q99 118 91 119 Q83 118 83 108Z':'M83 109 Q91 117 99 109'} fill={mode==='reading'?'#78443d':'none'} stroke="#a95f4d" strokeWidth="2.1" strokeLinecap="round"/>
        <path d="M43 91 Q46 129 91 139 Q132 128 140 95 M39 119 Q52 147 91 155 Q123 150 144 129" fill="none" stroke="#a17d66" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="130" cy="128" r="4" fill="#d8b878" stroke="#94704c"/><circle cx="130" cy="128" r="1.5" fill="#fff2d1" stroke="none"/>
      </>}
    </g>
  </svg>;
}

export default function StudyTeacher({onSpeaking,boardText='',onOpen}) {
  const [index,setIndex]=useState(-1), [shown,setShown]=useState(''), [mode,setMode]=useState('idle'), [status,setStatus]=useState(''), [panel,setPanel]=useState(false);
  const active=useRef(null), generation=useRef(0), sound=useRef(null), writingTimer=useRef(null), failTimer=useRef(null), cb=useRef(onSpeaking);
  cb.current=onSpeaking;
  function stop(){
    generation.current++; clearInterval(writingTimer.current); clearTimeout(failTimer.current);
    const s=sound.current; sound.current=null;
    if(s?.audio){s.audio.onended=s.audio.onerror=null;s.audio.pause();}
    if(s?.utterance){s.utterance.onend=s.utterance.onerror=null;window.speechSynthesis?.cancel();}
    cb.current?.(false);
  }
  useEffect(()=>()=>stop(),[]);
  function read(lesson){
    stop(); const token=generation.current; setMode('reading'); setStatus('Ustazah sedang membacakan…'); cb.current?.(true);
    const valid=()=>generation.current===token;
    const finish=(msg)=>{if(!valid())return;stop();setMode('ready');setStatus(msg);};
    failTimer.current=setTimeout(()=>finish('Audio belum berhasil. Tekan Baca ulang.'),45000);
    let usedFallback=false;
    function fallback(){
      if(!valid()||usedFallback)return;usedFallback=true;
      if(sound.current?.audio){sound.current.audio.onended=sound.current.audio.onerror=null;sound.current.audio.pause();}
      const synth=window.speechSynthesis; const voice=synth?.getVoices().find(v=>/^ar(?:[-_]|$)/i.test(v.lang));
      if(!voice||!window.SpeechSynthesisUtterance){finish('Audio belum tersedia. Tekan Baca ulang atau periksa suara Arab perangkat.');return;}
      const u=new SpeechSynthesisUtterance(lesson.text);u.voice=voice;u.lang=voice.lang;u.rate=.82;u.onend=()=>finish('Selesai dibacakan.');u.onerror=()=>finish('Bacaan belum dapat diputar.');sound.current={utterance:u};try{synth.speak(u);}catch{finish('Bacaan belum dapat diputar.');}
    }
    if(!lesson.id){fallback();return;}
    const audio=new Audio(`${import.meta.env.BASE_URL}audio/arabic/study-${lesson.id}.mp3`);sound.current={audio};audio.onended=()=>finish('Selesai dibacakan.');audio.onerror=fallback;
    try{audio.play().catch(fallback);}catch{fallback();}
  }
  function start(next){
    stop();onOpen?.();setPanel(true);setIndex(next);const lesson=LESSONS[next];active.current=lesson;setShown('');setMode('writing');setStatus('Ustazah sedang menulis di papan…');
    const words=lesson.text.split(/\s+/);let n=0;const token=generation.current;
    writingTimer.current=setInterval(()=>{if(generation.current!==token)return;setShown(words.slice(0,++n).join(' '));if(n>=words.length){clearInterval(writingTimer.current);read(lesson);}},360);
  }
  function close(){stop();active.current=null;setPanel(false);setShown('');setMode('idle');setStatus('');}
  function readManual(){const text=boardText.trim();if(!text)return;onOpen?.();setPanel(true);setShown(text);const lesson=LESSONS.find(l=>l.text===text)||{id:null,text,meaning:''};active.current=lesson;read(lesson);}
  const current=active.current;
  return <>
    {panel&&<div className="kt-lesson-active" aria-live="polite"><div className="kt-chalk-text" lang="ar" dir="rtl">{shown}</div></div>}
    <div className={`kt-teacher kt-${mode}`}><TeacherArt mode={mode}/></div>
    <button type="button" className="kt-name" onClick={()=>panel?close():start(0)} aria-expanded={panel} title="Mulai belajar bersama guru">Ustazah Aisyah · Guru</button>
    {panel&&<section className="kt-controls" aria-label="Pelajaran guru">
      <div className="kt-control-heading"><b>Pelajaran bahasa Arab</b><button type="button" onClick={close} aria-label="Tutup pelajaran">×</button></div>
      {mode!=='writing'&&current?.meaning&&<div className="kt-translation">{current.meaning}</div>}
      <div className="kt-status" role="status">{status}</div>
      <div className="kt-actions"><button type="button" disabled={mode==='writing'} onClick={()=>current&&read(current)}>🔊 Baca ulang</button><button type="button" onClick={()=>start((index+1)%LESSONS.length)}>Berikutnya ›</button></div>
    </section>}
    {!panel&&boardText.trim()&&<button type="button" className="kt-manual" onClick={readManual}>🔊 Bacakan papan</button>}
  </>;
}
