import { getSupabase } from './roomRealtime.js';
import { fresh, findAccount, loadProgress } from './progression.js';
import { allowedStyle, migrateWardrobe } from './boutique.js';
const TABLE='kheewar_saves_v13';
export const cloudClient=()=>{const c=getSupabase();if(!c)throw new Error('Supabase belum terhubung. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Vercel.');return c;};
export async function verifiedUser(){const {data,error}=await cloudClient().auth.getUser();if(error)throw error;const u=data.user;if(!u?.email||u.is_anonymous||!u.email_confirmed_at)throw new Error('Masuk dengan akun email yang sudah dikonfirmasi.');return u;}
const key=id=>`kheewar-cloud-pending-v13:${id}`;
function pending(id){try{return JSON.parse(localStorage.getItem(key(id))||'null');}catch{return null;}}
function retain(id,v){try{localStorage.setItem(key(id),JSON.stringify(v));}catch{/* browser storage unavailable */}}
function clear(id){try{localStorage.removeItem(key(id));}catch{}}
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
function archive(id,draft){try{localStorage.setItem(`kheewar-cloud-conflict-v13:${id}`,JSON.stringify(draft));return true;}catch{return false;}}
export async function openCloudAccount(user){
 const client=cloudClient();const email=user.email.toLowerCase();const id=user.id;
 async function read(){const {data,error}=await client.from(TABLE).select('profile,progress,revision').eq('user_id',id).maybeSingle();if(error)throw error;return data;}
 let row=await read();let first=false;
 if(!row){
  const old=findAccount(email);const oldProgress=loadProgress({email});
  const hasOld=!!old||oldProgress.xp>0||oldProgress.owned.length>0||Object.keys(oldProgress.events).length>0;
  const migrate=hasOld&&window.confirm('Progres Kheewar lama ditemukan pada browser ini. Impor level, saldo, inventori, dan avatar lama ke akun online ini?');
  const base={name:user.user_metadata?.name||email.split('@')[0],avatar:'akhwat',outfit:'rose',wardrobeV7:true};
  const profile={...base,...(migrate?old||{}:{}),id,email};
  const progress=migrateWardrobe(profile,migrate?oldProgress:fresh());
  const record={user_id:id,profile:allowedStyle(profile,progress),progress,revision:0};
  const {error}=await client.from(TABLE).insert(record);
  if(error&&error.code!=='23505')throw error;
  row=await read();if(!row)throw new Error('Simpanan akun belum berhasil dibuat.');first=!error&&!migrate;
 }
 const draft=pending(id);let conflict=false;
 if(draft){
  if(draft.revision===row.revision){
   const {data,error}=await client.from(TABLE).update({profile:draft.profile,progress:draft.progress,revision:row.revision+1,updated_at:new Date().toISOString()}).eq('user_id',id).eq('revision',row.revision).select('profile,progress,revision').maybeSingle();
   if(error)throw error;if(!data)throw new Error('Simpanan berubah di perangkat lain. Muat ulang halaman.');row=data;clear(id);
  }else if(equal(row.profile,draft.profile)&&equal(row.progress,draft.progress)){clear(id);}
  else{if(!archive(id,draft))throw new Error('Konflik simpanan: cadangan lokal tidak bisa dipindahkan. Jangan hapus data browser.');clear(id);conflict=true;}
 }
 const profile={...row.profile,id,email};const progress=migrateWardrobe(profile,{...fresh(),...row.progress});
 return {profile:allowedStyle(profile,progress),progress,revision:row.revision,first,conflict};
}
// Serialized CAS writes. Each pending snapshot remains local until acknowledged.
export function makeCloudWriter({client,userId,revision,onStatus=()=>{}}){
 let rev=revision,latest=null,running=null,blocked=false;
 async function drain(){
  while(latest){
   const snapshot=latest;retain(userId,{...snapshot,revision:rev});onStatus('Menyimpan…');
   try{
    const {data,error}=await client.from(TABLE).update({...snapshot,revision:rev+1,updated_at:new Date().toISOString()}).eq('user_id',userId).eq('revision',rev).select('revision').maybeSingle();
    if(error)throw error;
    if(!data){blocked=true;throw new Error('Progres berubah di perangkat lain. Cadangan lokal disimpan. Muat ulang sebelum melanjutkan.');}
    rev=data.revision;
    if(latest===snapshot)latest=null;
    if(latest)retain(userId,{...latest,revision:rev});else clear(userId);
   }catch(e){onStatus(`Belum tersimpan: ${e.message||'koneksi gagal'}`);return false;}
  }
  onStatus('Tersimpan online');return true;
 }
 function flush(){if(blocked)return Promise.resolve(false);if(running)return running;if(!latest)return Promise.resolve(true);running=drain().finally(()=>{running=null;});return running;}
 return {save(profile,progress){if(blocked){retain(userId,{profile,progress,revision:rev});onStatus('Konflik perangkat. Muat ulang untuk memulihkan simpanan online.');return;}latest={profile,progress};retain(userId,{...latest,revision:rev});void flush();},flush};
}
