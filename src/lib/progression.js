export const LEVELS = [0,200,400,700,1100,1600,2300];
const names=['Pemula','Penjelajah','Pelajar','Petualang','Penuntut ilmu','Ahli bahasa','Bintang Kheewar'];
const arabic=['مُبْتَدِئٌ','مُسْتَكْشِفٌ','مُتَعَلِّمٌ','مُغَامِرٌ','طَالِبُ الْعِلْمِ','خَبِيرُ اللُّغَةِ','نَجْمٌ'];
export function levelInfo(xp=0){let level=1;while(xp>=threshold(level+1))level++;const start=threshold(level),next=threshold(level+1);return {level,start,next,name:names[Math.min(level-1,6)],arabic:arabic[Math.min(level-1,6)],percent:100*(xp-start)/(next-start)};}
function threshold(l){return l<=7?LEVELS[l-1]:2300+1000*(l-7)+100*(l-7)*(l-8);}
export const dayKey=()=>new Date().toLocaleDateString('sv-SE');
export function fresh(){return {xp:0,coins:0,gems:0,owned:[],events:{},history:[]};}
const STORE='kheewar-progress-v6';
function records(){try{return JSON.parse(localStorage.getItem(STORE)||'{}')||{};}catch{return {};}}
export const accountKey=p=>String(p?.email||p?.id||'').toLowerCase();
export function loadProgress(p){return {...fresh(),...(records()[accountKey(p)]?.progress||{})};}
export function persistProgress(p,progress){const all=records();all[accountKey(p)]={name:p.name,progress};try{localStorage.setItem(STORE,JSON.stringify(all));}catch{};}
export function localRanks(){return Object.entries(records()).map(([key,r])=>({key,name:r.name,xp:r.progress.xp})).sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name));}
export function countEvents(p,prefix){return Object.keys(p.events).filter(k=>k.startsWith(prefix)).length;}
export function reward(p,key,label,xp,coins,gems=0){if(p.events[key])return {progress:p};const next={...p,events:{...p.events,[key]:true},xp:p.xp+xp,coins:p.coins+coins,gems:p.gems+gems};const before=levelInfo(p.xp).level,after=levelInfo(next.xp).level;let bonus=after-before;next.coins+=bonus*100;next.gems+=bonus*5;const notice={label,xp,coins:coins+bonus*100,gems:gems+bonus*5,level:bonus?after:null};next.history=[{...notice,date:new Date().toISOString()},...p.history].slice(0,60);return {progress:next,notice};}
export function purchase(p,item){if(!item||p.owned.includes(item.id)||p[item.currency]<item.price)return p;return {...p,[item.currency]:p[item.currency]-item.price,owned:[...p.owned,item.id]};}
export function has(p,item){return !item||item.price===0||p.owned.includes(item.id);}
export function dailyMissions(p){const day=dayKey();const defs=[{id:'login',name:'Check-in harian',icon:'☀️',detail:'Ambil hadiah kehadiran hari ini.',done:1,target:1,xp:10,coins:10},{id:'explore',name:'Jelajahi dunia',icon:'🧭',detail:'Masuk ke 2 destinasi berbeda hari ini.',done:countEvents(p,`daily-visit:${day}:`),target:2,xp:30,coins:30},{id:'learn',name:'Buru kalimat',icon:'📖',detail:'Buka 3 objek berbeda hari ini.',done:countEvents(p,`daily-object:${day}:`),target:3,xp:30,coins:30},{id:'quiz',name:'Tantangan cerdas',icon:'✏️',detail:'Jawab 2 soal berbeda dengan benar hari ini.',done:countEvents(p,`daily-quiz:${day}:`),target:2,xp:30,coins:30},{id:'social',name:'Teman belajar',icon:'🤝',detail:'Selesaikan 5 chat berbalas dan satu voice call minimal 5 menit hari ini.',done:Number(!!p.events[`social:${day}:chat`])+Number(!!p.events[`social:${day}:call-5`]),target:2,xp:50,coins:50,gems:1,optional:true}];return defs.map(d=>({...d,key:`claim:${day}:${d.id}`}));}
export function stamp(p,key){return p.events[key]?p:{...p,events:{...p.events,[key]:true}};}
// The account registry is local to this browser; it is not server authentication.
const ACCOUNTS='kheewar-local-accounts-v6';
function accounts(){try{return JSON.parse(localStorage.getItem(ACCOUNTS)||'{}')||{};}catch{return {};}}
export function findAccount(email){return accounts()[String(email).trim().toLowerCase()]||null;}
export function saveAccount(p){const all=accounts(),key=accountKey(p);all[key]={...all[key],...p};try{localStorage.setItem(ACCOUNTS,JSON.stringify(all));}catch{};}
