import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fresh,stamp,dailyMissions} from '../src/lib/progression.js';
import {PRACTICE_LINES,quizPool,questionDeck,rewarded,normalizeArabic} from '../src/lib/quizBank.js';
import {applyQuiz,quizStats} from '../src/lib/quizRewards.js';
const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const extract=(start,end)=>vm.runInNewContext('('+app.slice(app.indexOf(start)+start.length,app.indexOf(end,app.indexOf(start))).trim().replace(/;$/,'')+')');
const places=extract('const places = ','const destinationWalkPositions');
const objects=extract('const roomObjects = ','const makeScenarioSamples');
assert.equal(PRACTICE_LINES.length,48);assert.equal(objects.plaza.length,8);
let p=fresh();let pool=quizPool(places,objects,p);assert.equal(pool.available.length,48);
const d=questionDeck(pool);assert.equal(d.length,192);
for(const place of places)assert.equal(questionDeck(pool,place.id).length,24);
for(const q of pool.all.filter(o=>!o.practice))p=stamp(p,`object:${q.room}:${q.id}`);
pool=quizPool(places,objects,p);const all=questionDeck(pool);assert.equal(pool.available.length,112);assert.equal(all.length,448);
for(let i=0;i<15;i++)for(const q of questionDeck(pool)){assert.equal(q.options.length,4);assert.equal(q.options.filter(o=>o===q.correct).length,1);assert.equal(new Set(q.options.map(o=>q.optionDir?normalizeArabic(o):o)).size,4);}
let progress=fresh(),r;const day='2026-12-08';
for(let i=0;i<10;i++){r=applyQuiz(progress,d[i],true,day);progress=r.progress;assert.ok(r.notices.some(n=>n.key.startsWith('quiz:')));if([2,4,9].includes(i))assert.ok(r.notices.some(n=>n.key.startsWith('combo:')));}
assert.equal(progress.xp,190);assert.equal(progress.coins,120);assert.equal(progress.gems,1);assert.equal(quizStats(progress,day).combo,10);assert.equal(quizStats(progress,day).streak,1);
r=applyQuiz(progress,d[0],true,day);assert.equal(r.progress,progress);assert.equal(r.notices.length,0);
progress=applyQuiz(progress,d[11],false,day).progress;assert.equal(quizStats(progress,day).combo,0);
for(let i=10;i<13;i++){r=applyQuiz(progress,d[i],true,day);progress=r.progress;assert.ok(!r.notices.some(n=>n.key.startsWith('combo:')));}
for(let i=1;i<=6;i++){const date=`2026-12-${String(8+i).padStart(2,'0')}`;r=applyQuiz(progress,d[0],true,date);progress=r.progress;assert.equal(quizStats(progress,date).streak,i+1);assert.ok(!r.notices.some(n=>n.key.startsWith('quiz:')));if([2,6].includes(i))assert.ok(r.notices.some(n=>n.key.startsWith('streak:')));}
assert.equal(quizStats(progress,'2026-12-16').streak,0);r=applyQuiz(progress,d[0],true,'2026-12-16');assert.equal(quizStats(r.progress,'2026-12-16').streak,1);
const legacy=stamp(fresh(),'quiz:home:door');assert.ok(rewarded(legacy,{room:'home',id:'door',variant:'meaning'}));assert.equal(applyQuiz(legacy,{room:'home',id:'door',variant:'meaning'},true,day).progress.xp,0);
const manifest=JSON.parse(fs.readFileSync(new URL('../scripts/arabic-lines.json',import.meta.url),'utf8'));assert.equal(manifest.length,67);for(const id of ['home','library','cafe','lounge','souq','garden'])assert.equal(objects[id].length,8);for(const [room,items] of Object.entries(objects))for(const o of items){const row=manifest.find(m=>m.room===room&&m.file===`${room}-${o.audioId||o.id}.mp3`);assert.equal(row?.text,o.arabic);}for(const o of objects.plaza){const row=manifest.find(m=>m.room==='plaza'&&m.id===o.id);assert.equal(row?.text,o.arabic);}
console.log('PASS: 48 kalimat baru, 192 soal terbuka, 448 soal maksimal, 4 opsi unik, combo harian, streak 3/7 hari, reset, migrasi reward lama, manifest Plaza.');
