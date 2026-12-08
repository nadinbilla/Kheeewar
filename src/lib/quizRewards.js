import {dayKey,reward,stamp} from './progression.js';
import {quizKey,rewarded,MODES} from './quizBank.js';
const prevDay=day=>{const d=new Date(`${day}T12:00:00Z`);d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);};
export const COMBO_BONUSES={3:[15,10,0],5:[25,20,0],10:[50,40,1]};
export const STREAK_BONUSES={3:[30,25,1],7:[100,75,3],14:[150,100,5],30:[250,200,10]};
export function quizStats(p,day=dayKey()){
 const s=p.quizStats||{};return {combo:s.comboDay===day?s.combo||0:0,streak:s.lastStudy===day||s.lastStudy===prevDay(day)?s.streak||0:0,lastStudy:s.lastStudy||'',comboDay:day};
}
export function applyQuiz(p,q,correct,day=dayKey()){
 let next=p;const notices=[];const s=quizStats(p,day);
 function add(key,label,xp,coins,gems=0){const r=reward(next,key,label,xp,coins,gems);next=r.progress;if(r.notice)notices.push({...r.notice,key,totalXP:next.xp,totalCoins:next.coins,totalGems:next.gems});}
 const key=quizKey(q.room,q.id,q.variant);const daily=`daily-quiz:${day}:${q.room}:${q.id}:${q.variant}`;
 if(!correct){return {progress:{...p,quizStats:{...s,combo:0}},notices};}
 if(!MODES[q.variant]||p.events[daily])return {progress:p,notices};
 next=stamp(next,daily);
 if(!rewarded(p,q))add(key,`Kuis · ${MODES[q.variant]}`,10,5);
 s.combo++;
 if(s.lastStudy!==day){s.streak=s.lastStudy===prevDay(day)?s.streak+1:1;s.lastStudy=day;}
 next={...next,quizStats:s};
 if(COMBO_BONUSES[s.combo])add(`combo:${day}:${s.combo}`,`Combo ${s.combo} jawaban benar!`,...COMBO_BONUSES[s.combo]);
 if(STREAK_BONUSES[s.streak])add(`streak:${day}:${s.streak}`,`Streak belajar ${s.streak} hari!`,...STREAK_BONUSES[s.streak]);
 return {progress:next,notices};
}
