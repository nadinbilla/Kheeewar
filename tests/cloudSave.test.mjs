import assert from 'node:assert/strict';
import fs from 'node:fs';
// Isolate the writer from the Vite-only browser client, with a mocked CAS database.
const code=fs.readFileSync(new URL('../src/lib/cloudSave.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const {makeCloudWriter}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
let row={revision:0},fail=false;
const client={from:()=>({update:payload=>({eq:()=>({eq:(_,expected)=>({select:()=>({maybeSingle:async()=>{await new Promise(r=>setTimeout(r,2));if(fail)return {error:new Error('network')};if(expected!==row.revision)return {data:null};row=payload;return {data:{revision:row.revision}};}})})})})})};
const statuses=[];const w=makeCloudWriter({client,userId:'one',revision:0,onStatus:s=>statuses.push(s)});
w.save({name:'A'},{xp:10,coins:5});w.save({name:'A'},{xp:30,coins:20});assert.equal(await w.flush(),true);assert.equal(row.progress.xp,30);assert.equal(row.revision,2);assert.equal(store.size,0);
fail=true;w.save({name:'A'},{xp:40});assert.equal(await w.flush(),false);assert.ok(store.get('kheewar-cloud-pending-v13:one'));fail=false;assert.equal(await w.flush(),true);assert.equal(row.progress.xp,40);
const old=makeCloudWriter({client,userId:'one',revision:0});old.save({name:'A'},{xp:0});assert.equal(await old.flush(),false);assert.equal(row.progress.xp,40);assert.ok(store.get('kheewar-cloud-pending-v13:one'));
console.log('PASS: serial saves, retries, local pending backup, revision conflict protection (mocked database)');
