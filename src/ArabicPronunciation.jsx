import { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';

// Native Arabic speech synthesis: no microphone, API key or paid service needed.
export default function ArabicPronunciation({ text, onSpeaking }) {
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('');
  const utteranceRef = useRef(null);
  const timerRef = useRef(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function clearSpeech(cancel = false) {
    clearTimeout(timerRef.current);
    const current = utteranceRef.current;
    utteranceRef.current = null;
    if (current) {
      current.onstart = current.onend = current.onerror = null;
      if (cancel && supported) window.speechSynthesis.cancel();
    }
    setPlaying(false);
    onSpeaking(false);
  }
  useEffect(() => {
    if (supported) window.speechSynthesis.getVoices();
    return () => {
      clearTimeout(timerRef.current);
      const current = utteranceRef.current;
      utteranceRef.current = null;
      if (current) {
        current.onstart = current.onend = current.onerror = null;
        window.speechSynthesis.cancel();
      }
      onSpeaking(false);
    };
  }, [text, supported, onSpeaking]);
  function play() {
    if (playing) { clearSpeech(true); setStatus('Bacaan dihentikan.'); return; }
    if (!supported) { setStatus('Browser ini belum mendukung pembacaan suara. Coba Chrome atau Edge.'); return; }
    const synth = window.speechSynthesis;
    const arabicVoices = synth.getVoices().filter(v => /^ar(?:[-_]|$)/i.test(v.lang));
    const voice = arabicVoices.find(v => /^ar[-_]SA$/i.test(v.lang)) || arabicVoices[0];
    if (!voice) {
      setStatus('Suara Arab belum tersedia. Tambahkan suara bahasa Arab di pengaturan perangkat, lalu coba lagi.');
      return;
    }
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = 0.82;
    utterance.pitch = 1;
    utterance.volume = 1;
    utteranceRef.current = utterance;
    setPlaying(true); onSpeaking(true); setStatus('Menyiapkan bacaan…');
    utterance.onstart = () => { if (utteranceRef.current === utterance) setStatus('Sedang membacakan kalimat…'); };
    utterance.onend = () => { if (utteranceRef.current === utterance) { clearSpeech(); setStatus('Selesai. Klik untuk mengulang.'); } };
    utterance.onerror = () => { if (utteranceRef.current === utterance) { clearSpeech(); setStatus('Suara tidak dapat diputar. Coba lagi atau periksa suara Arab perangkat.'); } };
    timerRef.current = setTimeout(() => { if (utteranceRef.current === utterance) { clearSpeech(true); setStatus('Pemutaran berhenti. Klik untuk mencoba lagi.'); } }, 45000);
    try { synth.speak(utterance); } catch { clearSpeech(true); setStatus('Suara tidak dapat diputar pada perangkat ini.'); }
  }
  return <div className="arabic-pronunciation">
    <button type="button" className="pronunciation-button" onClick={play}>{playing ? <Square size={16} /> : <Volume2 size={18} />} {playing ? 'Hentikan bacaan' : 'Dengarkan bacaan'}</button>
    <small className="pronunciation-status" role="status">{status || 'Contoh pengucapan bahasa Arab · suara otomatis'}</small>
  </div>;
}
