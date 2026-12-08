import assert from 'node:assert/strict';
import {catalog,fits,owned,findModel,normalizeStyle,migrateWardrobe,allowedStyle,equipModel,previewItem,palette} from '../src/lib/boutique.js';
import {fresh,purchase} from '../src/lib/progression.js';
import {createChibi} from '../src/lib/chibiRenderer.js';
assert.equal(new Set(catalog.map(i=>i.id)).size,catalog.length);
assert.equal(catalog.length,79);assert.equal(palette.length,20);
assert.equal(catalog.filter(i=>fits(i,'akhwat')).length,64);assert.equal(catalog.filter(i=>fits(i,'ikhwan')).length,54);
assert.ok(!catalog.filter(i=>fits(i,'ikhwan')).some(i=>i.value.startsWith('flower')||i.field==='hijabModel'));
assert.ok(!catalog.filter(i=>fits(i,'akhwat')).some(i=>i.field==='hairStyle'));
let g=fresh(), p=allowedStyle({avatar:'akhwat',shirtColor:'#abcdef',pantsColor:'#345678',shoeColor:'#ffeedd',hijabColor:'#123456'},g);
assert.deepEqual([p.shirtColor,p.pantsColor,p.shoeColor,p.hijabColor],['#abcdef','#345678','#ffeedd','#123456']);assert.equal(g.coins,0);
const hoodie=findModel('shirtModel','hoodie');assert.equal(equipModel(p,g,hoodie),p);g={...g,coins:400};g=purchase(g,hoodie);assert.equal(g.coins,310);p=equipModel(p,g,hoodie);assert.equal(p.shirtModel,'hoodie');assert.equal(p.shirtColor,'#abcdef');assert.equal(purchase(g,hoodie),g);
const flower=findModel('accessory','flower-daisy'), bag=findModel('accessory','bag');g=purchase(g,flower);g=purchase(g,bag);p=equipModel(p,g,flower,'#123456');p=equipModel(p,g,bag,'#654321');p=equipModel(p,g,flower);assert.equal(p.accessoryColor,'#123456');assert.equal(p.accessoryColorsByModel.bag,'#654321');assert.equal(allowedStyle({...p,avatar:'ikhwan'},g).accessory,'none');assert.ok(owned(g,flower));
const old={avatar:'ikhwan',outfit:'linen',pantsColor:'#65784b',hairStyle:'side',accessory:'cap'};const legacy={...fresh(),xp:500,coins:777,gems:8,owned:['outfit-hoodie','pants-wide','accessory-headphones']};const migrated=migrateWardrobe(old,legacy);assert.equal(migrated.coins,777);assert.equal(migrated.xp,500);assert.equal(migrated.gems,8);for(const [field,value] of [['shirtModel','linen'],['shirtModel','hoodie'],['pantsModel','cargo'],['pantsModel','wide'],['hairStyle','side'],['accessory','cap'],['accessory','headphones']])assert.ok(owned(migrated,findModel(field,value)));assert.deepEqual(migrateWardrobe(old,migrated).owned,migrated.owned);assert.equal(allowedStyle(old,migrated).shirtModel,'linen');
// Exercise CPU renderer for every model in front, side, back and seated poses.
let pixels;const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>{pixels=i.data;},clearRect(){},drawImage(){}};const canvas={width:432,height:594,getContext:()=>ctx};globalThis.document={createElement:()=>({...canvas})};const renderer=createChibi(canvas);let draws=0;for(const i of catalog){const profile=previewItem(normalizeStyle({avatar:i.gender==='ikhwan'?'ikhwan':'akhwat'}),i);for(const [angle,seated] of [[0,false],[Math.PI/2,false],[Math.PI,true]]){renderer.draw(profile,angle,0,seated);assert.ok(pixels.some((x,j)=>j%4===3&&x===255),i.id);draws++;}}
console.log(`PASS: ${catalog.length} model, filter gender, warna bebas, pembelian, warna tersimpan, migrasi V6, ${draws} render CPU.`);
