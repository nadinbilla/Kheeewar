import { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';

// Static MP3 first: no Arabic voice installation is needed once assets are generated.
export default function ArabicPronunciation({ text, roomId, objectId, onSpeaking, onComplete }) {
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('');
  const session = useRef(null);
  function stop(update = true) {
    const current = session.current;
    session.current = null;
    if (current) {
      clearTimeout(current.timer);
      if (current.audio) {
        current.audio.onended = current.audio.onerror = current.audio.onplaying = null;
        current.audio.pause();
        current.audio.removeAttribute('src');
        current.audio.load();
      }
      if (current.utterance) {
        current.utterance.onstart = current.utterance.onend = current.utterance.onerror = null;
        window.speechSynthesis.cancel();
      }
    }
    if (update) setPlaying(false);
    onSpeaking(false);
  }
  useEffect(() => () => stop(false), [roomId, objectId, text, onSpeaking]);
  function play() {
    if (session.current) { stop(); setStatus('Bacaan dihentikan.'); return; }
    const current = { audio: new Audio(), utterance: null, timer: null, fallback: false };
    session.current = current;
    const valid = () => session.current === current;
    const finish = message => { if (valid()) { stop(); setStatus(message); } };
    const fail = () => {
      if (!valid() || current.fallback) return;
      current.fallback = true;
      current.audio.onended = current.audio.onerror = current.audio.onplaying = null;
      current.audio.pause();
      const synth = window.speechSynthesis;
      const voices = synth?.getVoices().filter(v => /^ar(?:[-_]|$)/i.test(v.lang)) || [];
      const voice = voices.find(v => /^ar[-_]SA$/i.test(v.lang)) || voices[0];
      if (!voice || !window.SpeechSynthesisUtterance) {
        finish('MP3 belum tersedia atau gagal dimuat. Coba lagi setelah audio project berhasil dibuat dan website di-deploy ulang.'); return;
      }
      const u = new window.SpeechSynthesisUtterance(text);
      current.utterance = u;
      u.voice = voice; u.lang = voice.lang; u.rate = .82;
      u.onstart = () => { if (valid()) setStatus('Memutar suara cadangan dari browser…'); };
      u.onend = () => { if(valid()) { onComplete?.(); finish('Selesai. Klik untuk mengulang.'); } };
      u.onerror = () => finish('Audio belum dapat diputar. Coba lagi.');
      try { synth.speak(u); } catch { finish('Audio belum dapat diputar. Coba lagi.'); }
    };
    const audio = current.audio;
    audio.preload = 'auto';
    audio.src = `${import.meta.env.BASE_URL}audio/arabic/${roomId}-${objectId}.mp3`;
    audio.onplaying = () => { if (valid()) setStatus('Sedang membacakan kalimat…'); };
    audio.onended = () => { if(valid()) { onComplete?.(); finish('Selesai. Klik untuk mengulang.'); } };
    audio.onerror = fail;
    setPlaying(true); onSpeaking(true); setStatus('Memuat audio bacaan…');
    current.timer = setTimeout(() => finish('Waktu pemuatan habis. Klik untuk mencoba lagi.'), 45000);
    try { audio.play().catch(fail); } catch { fail(); }
  }
  return <div className="arabic-pronunciation">
    <button type="button" className="pronunciation-button" onClick={play}>{playing ? <Square size={16} /> : <Volume2 size={18} />} {playing ? 'Hentikan bacaan' : 'Dengarkan bacaan'}</button>
    <small className="pronunciation-status" role="status">{status || 'Contoh pengucapan bahasa Arab · MP3'}</small>
  </div>;
}
