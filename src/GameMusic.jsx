import { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';

const key = 'kheewar-bgm-v1';
const tracks = [
  { id: 'ceria-pagi', name: 'Ceria Pagi', description: 'Lonceng lembut dan melodi manis', icon: '☀️' },
  { id: 'jalan-jalan', name: 'Jalan-jalan Kheewar', description: 'Petualangan ringan dan lincah', icon: '🌿' },
  { id: 'pesta-plaza', name: 'Pesta di Plaza', description: 'Nuansa festival yang hangat', icon: '🎉' },
];
const clamp = v => Math.max(0, Math.min(1, v));
function settings() {
  try {
    const old = JSON.parse(localStorage.getItem(key)) || {};
    return { enabled: old.enabled !== false, volume: typeof old.volume === 'number' && Number.isFinite(old.volume) ? clamp(old.volume) : .35, track: tracks.some(t => t.id === old.track) ? old.track : tracks[0].id };
  } catch { return { enabled: true, volume: .35, track: tracks[0].id }; }
}
const isActive = s => s === 'world' || s === 'room';
const selectedStyle = { display: 'grid', gridTemplateColumns: '24px 1fr 15px', textAlign: 'left', width: '100%', borderRadius: 10, padding: '8px 7px', gap: 6, alignItems: 'center', minHeight: 48 };

export default function GameMusic({ screen }) {
  const [config, setConfig] = useState(settings);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const audio = useRef(null), configRef = useRef(config), screenRef = useRef(screen), ducked = useRef(false), panel = useRef(null);
  configRef.current = config; screenRef.current = screen;
  const active = isActive(screen);
  function update(patch) {
    const next = { ...configRef.current, ...patch };
    configRef.current = next; setConfig(next);
  }
  function applyVolume() {
    if (audio.current) audio.current.volume = clamp(configRef.current.volume) * (ducked.current ? .20 : 1);
  }
  function attempt() {
    const el = audio.current, current = configRef.current;
    if (!el || !current.enabled || !isActive(screenRef.current) || document.hidden) return;
    const src = `${import.meta.env.BASE_URL}audio/${current.track}.mp3`;
    if (el.getAttribute('src') !== src) { el.src = src; el.load(); }
    else if (el.error) { el.load(); }
    applyVolume();
    if (el.paused) el.play().catch(() => { if (el.paused) setPlaying(false); });
  }
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const duck = e => { ducked.current = Boolean(e.detail); applyVolume(); };
    const visibility = () => { if (document.hidden) el.pause(); else attempt(); };
    const gesture = e => { if (!panel.current?.contains(e.target)) attempt(); };
    const outside = e => { if (!panel.current?.contains(e.target)) setOpen(false); };
    const escape = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('kheewar:music-duck', duck);
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('pointerdown', gesture);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', gesture);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('kheewar:music-duck', duck);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('pointerdown', gesture);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', gesture);
      document.removeEventListener('keydown', escape);
      el.pause();
    };
  }, []);
  useEffect(() => {
    if (!active) { audio.current?.pause(); setOpen(false); }
    else attempt();
  }, [active]);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(config)); } catch {}
    applyVolume();
    if (!config.enabled) audio.current?.pause();
    else if (active) attempt();
  }, [config, active]);
  function toggle() {
    if (!configRef.current.enabled || audio.current?.paused) { update({ enabled: true }); setError(false); attempt(); }
    else { update({ enabled: false }); audio.current?.pause(); }
  }
  function selectTrack(track) { update({ track, enabled: true }); setError(false); attempt(); }
  return <>
    <audio ref={audio} loop preload="none" playsInline onPause={() => setPlaying(false)} onPlaying={() => { setPlaying(true); setError(false); }} onError={() => { setPlaying(false); setError(true); }} />
    {active && <div ref={panel} className={`game-music-control music-${screen}`}>
      <button className="music-main" type="button" aria-label={playing ? 'Matikan musik' : 'Nyalakan musik'} title={playing ? 'Matikan musik' : 'Nyalakan musik'} onClick={toggle}>
        {playing ? <Music2 size={16} /> : <VolumeX size={16} />}<span>{playing ? 'Musik' : 'Musik off'}</span>
      </button>
      <button className="music-options" type="button" aria-label="Pilihan backsound dan volume" aria-expanded={open} onClick={() => setOpen(v => !v)}>⋯</button>
      {open && <div className="music-popover" style={{ width: 'min(278px, 76vw)', padding: 12, gap: 10, maxHeight: '65vh', overflowY: 'auto', boxSizing: 'border-box' }}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}><b>🎵 Backsound Kheewar</b><button type="button" aria-label="Tutup pilihan musik" onClick={() => setOpen(false)} style={{padding:'4px 7px'}}>✕</button></div>
        <small>Pilih suasana petualanganmu</small>
        <div role="group" aria-label="Pilihan musik" style={{display:'grid',gap:5}}>
          {tracks.map(t => <button key={t.id} type="button" aria-pressed={config.track === t.id} onClick={() => selectTrack(t.id)} style={{...selectedStyle, background:config.track === t.id ? '#e0eee2' : '#f7eddd', border:`1px solid ${config.track === t.id ? '#77a184' : '#e9d7bf'}`, color:'#4b5943'}}>
            <span aria-hidden="true" style={{fontSize:20}}>{t.icon}</span><span style={{display:'grid',gap:3,minWidth:0}}><b style={{fontSize:12}}>{t.name}</b><small style={{fontSize:10,fontWeight:400,lineHeight:1.3}}>{t.description}</small></span><span aria-hidden="true">{config.track === t.id ? '✓' : '›'}</span>
          </button>)}
        </div>
        <label style={{display:'grid',gridTemplateColumns:'auto minmax(0,1fr) auto',gap:8}}>Volume <input aria-label="Volume musik" type="range" min="0" max="1" step=".05" value={config.volume} style={{width:'100%',minWidth:0}} onChange={e => update({volume:Number(e.target.value)})} /><span>{Math.round(config.volume * 100)}%</span></label>
        <small role="status">{error ? 'Musik gagal dimuat. Pilih lagu untuk mencoba lagi.' : playing ? `Sedang diputar: ${tracks.find(t => t.id === config.track)?.name}` : 'Klik lagu atau nyalakan musik untuk memulai.'}</small>
      </div>}
    </div>}
  </>;
}
