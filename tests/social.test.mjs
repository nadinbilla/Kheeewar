import assert from 'node:assert/strict';
import { newChatTracker, recordSent, recordReply, newCallClock, updateCallClock, connectedSeconds, callRewards, socialKey } from '../src/lib/socialRewards.js';
import { fresh, reward, dailyMissions, dayKey } from '../src/lib/progression.js';
const t=newChatTracker(dayKey());let earned=[];
assert.deepEqual(recordReply(t,{userId:'b',id:'0',text:'hello'},0),[]);
for(let i=0;i<5;i++){
 const at=i*5000;assert.equal(recordSent(t,`مرحبا كيف حالك ${i}`,at),true);
 earned.push(...recordReply(t,{userId:'b',id:`r${i}`,text:`أنا بخير ${i}`},at+1000));
 assert.deepEqual(recordReply(t,{userId:'b',id:`r${i}`,text:`أنا بخير ${i}`},at+1100),[]);
}
assert.deepEqual(earned.map(r=>r.id),['arabic','chat']);assert.equal(recordSent(t,'مرحبا كيف حالك 0',30000),false);
const c=newCallClock();assert.equal(connectedSeconds(c,60000),0);updateCallClock(c,true,60000);updateCallClock(c,false,120000);assert.equal(connectedSeconds(c,240000),60);updateCallClock(c,true,240000);updateCallClock(c,false,480000);assert.equal(connectedSeconds(c,600000),300);assert.deepEqual(callRewards(300).map(r=>r.id),['call-1','call-5']);assert.equal(callRewards(59).length,0);assert.equal(callRewards(1800).length,4);
let p=fresh();for(const r of [...earned,...callRewards(300)])p=reward(p,socialKey(dayKey(),r.id),r.label,r.xp,r.coins,r.gems).progress;
assert.equal(p.xp,75);assert.equal(p.coins,55);assert.equal(dailyMissions(p).find(x=>x.id==='social').done,2);assert.equal(reward(p,socialKey(dayKey(),'chat'),'again',15,10).progress,p);
console.log('PASS: social exchanges, Arabic chat, duplicate rejection, connected call duration, daily caps and social mission.');
