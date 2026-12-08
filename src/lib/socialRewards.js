// Local practice incentives, not server-verified competition scores.
export const CHAT_REWARDS = [
  {id:'chat', target:5, label:'5 percakapan berbalas', xp:15, coins:10, gems:0},
  {id:'arabic', target:3, label:'3 percakapan bahasa Arab', xp:20, coins:15, gems:0},
];
export const CALL_REWARDS = [
  {id:'call-1',target:60,label:'Voice call 1 menit',xp:10,coins:5,gems:0},
  {id:'call-5',target:300,label:'Voice call 5 menit',xp:30,coins:25,gems:0},
  {id:'call-10',target:600,label:'Voice call 10 menit',xp:50,coins:40,gems:1},
  {id:'call-30',target:1800,label:'Voice call 30 menit',xp:100,coins:75,gems:2},
];
export const socialKey=(day,id)=>`social:${day}:${id}`;
const normalize=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const arabic=t=>(t.match(/\p{Script=Arabic}/gu)||[]).length>=2;
export function newChatTracker(day){return {day,pending:null,seenOwn:new Set(),seenPeer:new Set(),seenIds:new Set(),peers:new Map(),lastAt:-Infinity};}
export function recordSent(t,text,now){const n=normalize(text);if(n.length<2||t.seenOwn.has(n)||now-t.lastAt<3000)return false;t.seenOwn.add(n);t.pending={text:n,at:now};return true;}
export function recordReply(t,message,now){const n=normalize(message.text),peer=message.userId;if(!peer||!message.id||t.seenIds.has(message.id)||!t.pending||n.length<2||now-t.pending.at>300000||now-t.pending.at<0||now-t.lastAt<3000)return [];
 const k=`${peer}:${n}`;if(t.seenPeer.has(k))return [];
 t.seenIds.add(message.id);t.seenPeer.add(k);const count=t.peers.get(peer)||{chat:0,arabic:0};count.chat++;if(arabic(t.pending.text)&&arabic(n))count.arabic++;t.peers.set(peer,count);t.pending=null;t.lastAt=now;
 return CHAT_REWARDS.filter(r=>count[r.id]===r.target);
}
export function newCallClock(){return {elapsed:0,since:null};}
export function updateCallClock(clock,connected,now){if(connected&&clock.since===null)clock.since=now;else if(!connected&&clock.since!==null){clock.elapsed+=Math.max(0,now-clock.since);clock.since=null;}return clock;}
export function connectedSeconds(clock,now){return Math.floor((clock.elapsed+(clock.since===null?0:Math.max(0,now-clock.since)))/1000);}
export function callRewards(seconds){return CALL_REWARDS.filter(r=>seconds>=r.target);}
