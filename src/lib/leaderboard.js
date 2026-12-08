import { getSupabase } from './roomRealtime.js';
export async function publishRank(profile,xp){
 const client=getSupabase();if(!client)throw new Error('Supabase belum dikonfigurasi.');
 const {data,error}=await client.auth.getSession();if(error)throw error;
 let user=data?.session?.user;if(!user){const r=await client.auth.signInAnonymously();if(r.error)throw r.error;user=r.data.user;}
 if(!user)throw new Error('Sesi anonim belum tersedia.');
 const {error:write}=await client.from('kheewar_leaderboard_v6').upsert({owner_id:user.id,profile_id:String(profile.id||'local').slice(0,100),display_name:String(profile.name||'Petualang').slice(0,50),xp:Math.max(0,Math.floor(xp)),updated_at:new Date().toISOString()},{onConflict:'owner_id,profile_id'});if(write)throw write;
 const {data:rows,error:read}=await client.from('kheewar_leaderboard_v6').select('display_name,xp').order('xp',{ascending:false}).order('updated_at',{ascending:true}).limit(50);if(read)throw read;return rows;
}
