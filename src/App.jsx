import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Castle, Check, ChevronDown, Coffee,
  Compass, DoorOpen, Glasses, Globe2, Heart, LockKeyhole, LogOut, Mail,
  Map, MapPin, MessageCircle, Mic, Send, ShieldCheck, Shirt, Sparkles,
  Store, UserRound, Users, Waves, X,
} from 'lucide-react';

const PROFILE_KEY = 'kheewar-demo-profile-v1';

const places = [
  { id: 'village', name: 'Al-Madinah Village', subtitle: 'Perkenalan & obrolan ringan', type: 'Beginner friendly', count: 8, x: 52, y: 12, icon: '🏘️', color: 'rose', level: 'A1–A2', detail: 'Mulai berkenalan, menyapa, dan bercerita tentang diri sendiri.' },
  { id: 'bridge', name: 'Friendship Bridge', subtitle: 'Temui teman baru', type: 'Open conversation', count: 5, x: 24, y: 34, icon: '🌉', color: 'blue', level: 'A1–B1', detail: 'Latihan menyapa dan bertanya kepada teman dari negara lain.' },
  { id: 'cafe', name: 'Waterfall Café', subtitle: 'Pesan makanan & minuman', type: 'Daily conversation', count: 6, x: 69, y: 39, icon: '☕', color: 'peach', level: 'A1–B1', detail: 'Berlatih memesan makanan, bertanya menu, dan berbasa-basi.' },
  { id: 'market', name: 'Souq Al-Lughah', subtitle: 'Belanja & tawar-menawar', type: 'Roleplay room', count: 4, x: 68, y: 59, icon: '🛍️', color: 'gold', level: 'A2–B2', detail: 'Simulasikan percakapan di pasar, menyebut harga, dan menawar.' },
  { id: 'castle', name: 'Qasr Al-Hiwar', subtitle: 'Diskusi & cerita', type: 'Advanced room', count: 3, x: 49, y: 84, icon: '🏰', color: 'purple', level: 'B1–B2', detail: 'Ruang untuk berdiskusi, bertukar pendapat, dan bercerita lebih panjang.' },
];

const outfits = [
  { id: 'pastel', name: 'Pastel casual', desc: 'Santai & ceria', color: '#f4a9c5', swatch: '#f4a9c5' },
  { id: 'explorer', name: 'Little explorer', desc: 'Siap menjelajah', color: '#c9a779', swatch: '#c9a779' },
  { id: 'ocean', name: 'Ocean blue', desc: 'Nuansa laut', color: '#8caed5', swatch: '#8caed5' },
  { id: 'lavender', name: 'Lavender day', desc: 'Lembut & manis', color: '#b7a0d8', swatch: '#b7a0d8' },
];

const accessories = [
  { id: 'none', name: 'Tanpa aksesori', icon: '—' },
  { id: 'glasses', name: 'Kacamata', icon: '👓' },
  { id: 'cap', name: 'Topi', icon: '🧢' },
  { id: 'bag', name: 'Tas kecil', icon: '🎒' },
  { id: 'flower', name: 'Bunga', icon: '🌸' },
  { id: 'headphones', name: 'Headphone', icon: '🎧' },
];

function getInitialProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Avatar({ type = 'akhwat', outfit = 'pastel', accessory = 'none', size = 'normal', showName = false, name = '' }) {
  const src = type === 'ikhwan' ? '/images/avatar-ikhwan.webp' : '/images/avatar-akhwat.webp';
  const selectedOutfit = outfits.find((item) => item.id === outfit) || outfits[0];
  const selectedAccessory = accessories.find((item) => item.id === accessory);
  return (
    <div className={`avatar-wrap ${size}`}>
      <div className={`avatar-art ${type}`}>
        <img src={src} alt={type === 'ikhwan' ? 'Avatar ikhwan' : 'Avatar akhwat'} />
        <span className="avatar-tint" style={{ backgroundColor: selectedOutfit.color }} />
        {selectedAccessory && selectedAccessory.id !== 'none' && <span className={`avatar-sticker sticker-${accessory}`}>{selectedAccessory.icon}</span>}
      </div>
      {showName && <span className="avatar-name">{name || 'Pengunjung'}</span>}
    </div>
  );
}

function Brand({ onClick }) {
  return (
    <button className="brand-lockup" onClick={onClick} aria-label="Kembali ke beranda">
      <span className="brand-symbol"><MessageCircle size={21} strokeWidth={2.5} /></span>
      <span className="brand-wordmark"><b>Kheewar</b><small>عَالَمُ الْحِوَارِ</small></span>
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
      if (!name.trim()) { setError('Nama panggilan harus diisi.'); return; }
      if (password !== confirm) { setError('Konfirmasi kata sandi belum sama.'); return; }
      onContinue({ name: name.trim(), email: normalizedEmail, avatar: 'akhwat', outfit: 'pastel', accessory: 'none' });
      return;
    }
    const existing = getInitialProfile();
    if (!existing || existing.email !== normalizedEmail) {
      setError('Akun demo belum ditemukan di perangkat ini. Silakan buat akun terlebih dahulu.');
      return;
    }
    onContinue(existing);
  }

  return (
    <main className="welcome-page">
      <div className="welcome-nav">
        <Brand onClick={() => setMode('signup')} />
        <div className="nav-caption"><span className="status-dot" /> Dunia percakapan bahasa Arab</div>
      </div>
      <section className="welcome-hero">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR WORLD. YOUR AVATAR. YOUR CONVERSATION.</div>
          <h1>Bahasa Arab jadi lebih seru saat <em>bertemu teman baru.</em></h1>
          <p>Jelajahi dunia virtual, temukan teman dari berbagai negara, dan latih percakapan bahasa Arab tanpa perlu menampilkan wajah asli.</p>
          <div className="welcome-benefits">
            <span><ShieldCheck size={16} /> Identitas lewat avatar</span>
            <span><Globe2 size={16} /> Teman lintas negara</span>
            <span><MessageCircle size={16} /> Praktik percakapan nyata</span>
          </div>
          <div className="welcome-art-note"><span className="note-stars">✦ ✧</span><span>اِفْتَحْ عَالَمَكَ وَتَحَدَّثْ بِالْعَرَبِيَّةِ</span></div>
        </div>
        <div className="auth-card">
          <div className="auth-card-top">
            <div className="auth-icon"><Globe2 size={23} /></div>
            <div><h2>{mode === 'signup' ? 'Mulai petualanganmu' : 'Selamat datang kembali'}</h2><p>{mode === 'signup' ? 'Buat akun Kheewar untuk masuk ke dunia virtual.' : 'Masuk ke akun demo Kheewar milikmu.'}</p></div>
          </div>
          <div className="auth-tabs"><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }}>Daftar</button><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Masuk</button></div>
          <form onSubmit={submit} className="auth-form">
            {mode === 'signup' && <label><span>Nama panggilan</span><div className="input-wrap"><UserRound size={17} /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Aisyah" autoComplete="name" /></div></label>}
            <label><span>Alamat Gmail</span><div className="input-wrap"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@gmail.com" autoComplete="email" /></div></label>
            <label><span>Kata sandi</span><div className="input-wrap"><LockKeyhole size={17} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div></label>
            {mode === 'signup' && <label><span>Ulangi kata sandi</span><div className="input-wrap"><LockKeyhole size={17} /><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Masukkan ulang kata sandi" autoComplete="new-password" /></div></label>}
            {error && <div className="form-error">{error}</div>}
            <button className="primary-button auth-submit" type="submit">{mode === 'signup' ? 'Buat akun & pilih avatar' : 'Masuk ke Kheewar'} <ArrowRight size={17} /></button>
          </form>
          <div className="privacy-note"><ShieldCheck size={15} /><span>Prototype: profil disimpan di browser ini. Kata sandi tidak disimpan atau dikirim. Autentikasi akun sungguhan akan dihubungkan ke backend pada tahap berikutnya.</span></div>
        </div>
      </section>
      <div className="welcome-bottom"><span>© 2026 Kheewar Virtual World</span><span>تعَلَّمْ · تَحَدَّثْ · تَعَارَفْ</span></div>
    </main>
  );
}

function AvatarSetup({ profile, onSave, onBack }) {
  const [type, setType] = useState(profile.avatar || 'akhwat');
  const [outfit, setOutfit] = useState(profile.outfit || 'pastel');
  const [accessory, setAccessory] = useState(profile.accessory || 'none');
  const chosenOutfit = outfits.find((item) => item.id === outfit);
  return (
    <main className="setup-page">
      <header className="simple-header"><Brand onClick={onBack} /><button className="text-back" onClick={onBack}><ArrowLeft size={16} /> Kembali</button></header>
      <div className="setup-heading"><div className="eyebrow"><Sparkles size={14} /> AVATAR STUDIO</div><h1>Kenalan dulu dengan avatarmu!</h1><p>Pilih karakter, pakaian, dan aksesori yang mewakili dirimu di dunia Kheewar.</p></div>
      <section className="avatar-studio">
        <div className="avatar-preview-panel">
          <div className="preview-label"><span>PREVIEW AVATAR</span><span className="preview-live"><i /> LIVE PREVIEW</span></div>
          <div className="avatar-preview-stage">
            <div className="preview-orbit orbit-a" /><div className="preview-orbit orbit-b" />
            <Avatar type={type} outfit={outfit} accessory={accessory} size="hero-avatar" />
            <div className="preview-spark spark-a">✦</div><div className="preview-spark spark-b">✧</div>
          </div>
          <div className="preview-user"><div><b>{profile.name}</b><span>{profile.email}</span></div><span className="ready-pill"><Check size={13} /> Siap menjelajah</span></div>
          <p className="preview-footnote">Kamu akan tampil sebagai avatar, bukan menggunakan foto wajah asli.</p>
        </div>
        <div className="customize-panel">
          <div className="customize-section"><div className="section-title"><span>01</span><div><b>Pilih karakter</b><small>Pilih avatar yang ingin kamu gunakan</small></div></div>
            <div className="character-choices">
              <button className={type === 'ikhwan' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('ikhwan')}><img src="/images/avatar-ikhwan.webp" alt="Avatar ikhwan" /><span><b>Ikhwan</b><small>Karakter laki-laki</small></span>{type === 'ikhwan' && <Check size={17} />}</button>
              <button className={type === 'akhwat' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('akhwat')}><img src="/images/avatar-akhwat.webp" alt="Avatar akhwat" /><span><b>Akhwat</b><small>Karakter perempuan</small></span>{type === 'akhwat' && <Check size={17} />}</button>
            </div>
          </div>
          <div className="customize-section"><div className="section-title"><span>02</span><div><b>Pilih pakaian</b><small>Gaya yang cocok untuk petualanganmu</small></div></div>
            <div className="outfit-choices">{outfits.map((item) => <button key={item.id} className={outfit === item.id ? 'outfit-choice selected' : 'outfit-choice'} onClick={() => setOutfit(item.id)}><i style={{ background: item.swatch }} /><span><b>{item.name}</b><small>{item.desc}</small></span>{outfit === item.id && <Check size={15} />}</button>)}</div>
            <div className="outfit-selected-note"><span className="color-dot" style={{ background: chosenOutfit?.color }} /> Warna pilihan: <b>{chosenOutfit?.name}</b></div>
          </div>
          <div className="customize-section"><div className="section-title"><span>03</span><div><b>Tambahkan aksesori</b><small>Bikin avatarmu makin khas</small></div></div>
            <div className="accessory-choices">{accessories.map((item) => <button key={item.id} className={accessory === item.id ? 'accessory-choice selected' : 'accessory-choice'} onClick={() => setAccessory(item.id)}><span>{item.icon}</span><small>{item.name}</small></button>)}</div>
          </div>
          <button className="primary-button save-avatar-button" onClick={() => onSave({ ...profile, avatar: type, outfit, accessory })}>Simpan avatar & masuk dunia <ArrowRight size={17} /></button>
        </div>
      </section>
    </main>
  );
}

function MapScreen({ profile, onOpenRoom, onCustomize, onLogout }) {
  const [selected, setSelected] = useState(places[0]);
  return (
    <main className="world-page">
      <header className="world-header"><Brand onClick={() => setSelected(places[0])} /><div className="world-breadcrumb"><Map size={15} /> <span>Dunia Kheewar</span><ChevronDown size={13} /></div><div className="world-user"><span className="world-online"><i /> Online</span><button className="profile-chip" onClick={onCustomize}><Avatar type={profile.avatar} outfit={profile.outfit} accessory={profile.accessory} size="tiny" /><span><b>{profile.name}</b><small>Edit avatar</small></span><ChevronDown size={14} /></button><button className="logout-button" onClick={onLogout} title="Keluar"><LogOut size={17} /></button></div></header>
      <section className="world-heading"><div><div className="eyebrow"><Compass size={14} /> EXPLORE THE WORLD</div><h1>Ke mana kita ngobrol hari ini?</h1><p>Pilih tempat di peta, masuk ke ruang percakapan, dan temukan teman latihan bahasa Arab.</p></div><div className="world-stats"><span><Globe2 size={16} /><b>5</b> lokasi</span><span><Users size={16} /><b>26</b> pengunjung demo</span></div></section>
      <section className="world-layout">
        <div className="map-column"><div className="map-topline"><span><MapPin size={15} /> PETA DUNIA KHEEWAR</span><span className="map-legend"><i /> Lokasi latihan</span></div>
          <div className="map-canvas"><img className="world-map-image" src="/images/kheewar-world-map.webp" alt="Peta dunia virtual Kheewar dengan desa, jembatan, air terjun, dan kastil" />
            <div className="map-overlay-vignette" />
            {places.map((place) => <button key={place.id} className={`map-pin pin-${place.color} ${selected.id === place.id ? 'active' : ''}`} style={{ left: `${place.x}%`, top: `${place.y}%` }} onClick={() => setSelected(place)} aria-label={`Pilih ${place.name}`}><span className="pin-icon">{place.icon}</span><span className="pin-label">{place.name}</span><span className="pin-count"><Users size={10} /> {place.count}</span></button>)}
            <div className="map-you"><Avatar type={profile.avatar} outfit={profile.outfit} accessory={profile.accessory} size="map-avatar" /><span>Kamu di sini</span></div>
            <div className="map-compass">N<br /><span>✦</span></div>
          </div>
          <div className="map-caption"><span>✦ Peta ilustrasi dunia Kheewar</span><span>Geser dan pilih lokasi untuk melihat ruang</span></div>
        </div>
        <aside className="destination-panel"><div className="destination-panel-head"><div><span className="panel-kicker">DESTINATION</span><h2>Tempat latihan</h2></div><span className="world-tag">WORLD 01</span></div>
          <div className="place-list">{places.map((place) => <button key={place.id} className={selected.id === place.id ? 'place-row selected' : 'place-row'} onClick={() => setSelected(place)}><span className={`place-icon place-${place.color}`}>{place.icon}</span><span className="place-copy"><b>{place.name}</b><small>{place.subtitle}</small><em>{place.level}</em></span><span className="place-online"><i />{place.count}</span></button>)}</div>
          <div className="selected-place-card"><div className="selected-place-banner"><span>{selected.icon}</span><span className="selected-place-type">{selected.type}</span></div><div className="selected-place-info"><span className="panel-kicker">RUANG TERPILIH</span><h3>{selected.name}</h3><p>{selected.detail}</p><div className="room-meta"><span><Users size={14} /> {selected.count} pengunjung demo</span><span><BookOpen size={14} /> {selected.level}</span></div><button className="primary-button enter-room-button" onClick={() => onOpenRoom(selected)}>Masuk ruang percakapan <ArrowRight size={16} /></button></div></div>
          <div className="community-note"><Heart size={15} /><span>Jadilah teman bicara yang ramah. Hormati setiap pengguna dari negara dan latar belakang berbeda.</span></div>
        </aside>
      </section>
      <footer className="world-footer"><span>© 2026 Kheewar Virtual World</span><span>تعَلَّمْ · تَحَدَّثْ · تَعَارَفْ</span><span>Versi prototipe — ruang belum tersambung real-time</span></footer>
    </main>
  );
}

function RoomScreen({ profile, place, onBack, onCustomize }) {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Kheewar Guide', text: 'أَهْلًا وَسَهْلًا! Selamat datang di ruang latihan. Coba mulai dengan salam dalam bahasa Arab.', system: true },
  ]);
  const [draft, setDraft] = useState('');
  const [micHint, setMicHint] = useState(false);
  function send() {
    const text = draft.trim();
    if (!text) return;
    setMessages((old) => [...old, { id: Date.now(), sender: profile.name, text, own: true }]);
    setDraft('');
  }
  return (
    <main className="room-page"><header className="room-header"><button className="back-map-button" onClick={onBack}><ArrowLeft size={17} /> Kembali ke peta</button><div className="room-heading-center"><span>{place.icon}</span><div><b>{place.name}</b><small><i /> Ruang latihan · {place.level}</small></div></div><button className="room-profile" onClick={onCustomize}><Avatar type={profile.avatar} outfit={profile.outfit} accessory={profile.accessory} size="tiny" /><span>{profile.name}</span></button></header>
      <section className="room-layout"><div className="room-world-stage"><img src="/images/kheewar-world-map.webp" alt="Latar dunia Kheewar" /><div className="room-stage-shade" /><div className="room-scene-label"><span className="scene-live-dot" /> VIRTUAL MEETING PLACE</div><div className="room-stage-content"><div className="room-place-emblem">{place.icon}</div><h1>{place.name}</h1><p>{place.subtitle}</p><div className="room-character-stage"><div className="room-character-card"><Avatar type={profile.avatar} outfit={profile.outfit} accessory={profile.accessory} size="room-avatar" /><b>{profile.name}</b><small>Kamu · siap berbicara</small></div><div className="room-character-placeholder"><div className="placeholder-people"><span>👤</span><span>👤</span><span>👤</span></div><b>Teman bicara akan muncul di sini</b><small>Ruang ini menunggu pengguna lain bergabung</small></div></div></div><div className="room-stage-bottom"><span><Users size={15} /> Ruang maksimal 8 orang</span><span><ShieldCheck size={15} /> Identitas avatar</span></div></div>
        <aside className="room-chat-panel"><div className="room-chat-head"><div><span className="panel-kicker">LIVE CONVERSATION</span><h2>Ruang percakapan</h2></div><span className="room-count"><i /> 1 / 8</span></div><div className="room-safety-note"><ShieldCheck size={15} /><span>Gunakan bahasa yang sopan. Jangan membagikan kata sandi atau informasi pribadi.</span></div><div className="room-messages">{messages.map((message) => <div key={message.id} className={message.own ? 'room-message own' : message.system ? 'room-message system' : 'room-message'}>{!message.own && <span className="message-avatar">{message.system ? '✦' : '👤'}</span>}<div><b>{message.sender}</b><p dir="auto">{message.text}</p><small>{message.system ? 'Panduan ruang' : 'Baru saja'}</small></div></div>)}</div><div className="room-prompt"><span>IDE KALIMAT</span><button onClick={() => setDraft('السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟')}>السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟</button><button onClick={() => setDraft('مِنْ أَيْنَ أَنْتَ؟')}>مِنْ أَيْنَ أَنْتَ؟</button></div><div className="room-composer"><button className={micHint ? 'room-mic active' : 'room-mic'} onClick={() => setMicHint((v) => !v)} title="Fitur suara akan dikonfigurasi"><Mic size={18} /></button><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Tulis pesan dalam bahasa Arab..." /><button className="room-send" onClick={send} disabled={!draft.trim()}><Send size={17} /></button></div>{micHint && <div className="mic-placeholder-note">Fitur mikrofon dan audio akan dihubungkan pada tahap konfigurasi berikutnya.</div>}<div className="room-prototype-warning">Mode pratinjau: pesan hanya tampil di browser ini, belum terkirim ke pengguna lain.</div></aside></section>
    </main>
  );
}

export default function App() {
  const [profile, setProfile] = useState(() => getInitialProfile());
  const [screen, setScreen] = useState(() => getInitialProfile() ? 'world' : 'welcome');
  const [activePlace, setActivePlace] = useState(places[0]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  function continueFromAuth(nextProfile) {
    setProfile(nextProfile);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    setScreen('customize');
  }

  function saveAvatar(nextProfile) {
    setProfile(nextProfile);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    setScreen('world');
    setNotice('Avatar berhasil disimpan. Selamat menjelajahi Kheewar!');
    window.setTimeout(() => setNotice(''), 3200);
  }

  function logout() {
    localStorage.removeItem(PROFILE_KEY);
    setProfile(null);
    setScreen('welcome');
  }

  return <>
    {screen === 'welcome' && <WelcomeScreen onContinue={continueFromAuth} />}
    {screen === 'customize' && profile && <AvatarSetup profile={profile} onSave={saveAvatar} onBack={() => setScreen('welcome')} />}
    {screen === 'world' && profile && <MapScreen profile={profile} onOpenRoom={(place) => { setActivePlace(place); setScreen('room'); }} onCustomize={() => setScreen('customize')} onLogout={logout} />}
    {screen === 'room' && profile && <RoomScreen profile={profile} place={activePlace} onBack={() => setScreen('world')} onCustomize={() => setScreen('customize')} />}
    {notice && <div className="toast"><Check size={16} />{notice}</div>}
  </>;
}
