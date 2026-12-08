import {normalizeStyle,accessoryFamily} from './boutique.js';
// Procedural 3D chibi: real ellipsoid meshes, depth testing, articulated limbs.
// No external 3D library or network assets required.
function rgb(hex){ const s=/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#263b5b';return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255); }
// Orthographic CPU ray tracer. A real depth buffer and ellipsoid intersections
// keep the profile/back view volumetric even on browsers without WebGL.
function createSoftware(canvas){
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;
  const W=216,H=297;const scratch=document.createElement('canvas');scratch.width=W;scratch.height=H;const sc=scratch.getContext('2d');const img=sc.createImageData(W,H),pix=img.data,depth=new Float32Array(W*H);
  let yaw=0;const camera=-.10,cc=Math.cos(camera),cs=Math.sin(camera);
  const ry=(v,t)=>[v[0]*Math.cos(t)+v[2]*Math.sin(t),v[1],-v[0]*Math.sin(t)+v[2]*Math.cos(t)];
  const rx=(v,t)=>[v[0],v[1]*Math.cos(t)-v[2]*Math.sin(t),v[1]*Math.sin(t)+v[2]*Math.cos(t)];
  function begin(a){yaw=a;depth.fill(-Infinity);pix.fill(0);}
  function shape(x,y,z,sx,sy,sz,col,tilt=0,turn=0){
    const c=ry([x,y,z],yaw);c[1]-=1.04;const C=rx(c,camera);
    const axes=[[sx,0,0],[0,sy,0],[0,0,sz]].map(v=>rx(ry(rx(v,tilt),turn+yaw),camera));
    const xx=axes.map(v=>v[0]),yy=axes.map(v=>v[1]),zz=axes.map(v=>v[2]);
    const ex=Math.hypot(...xx),ey=Math.hypot(...yy);const X=(v)=>Math.round((v/.85+1)*W/2),Y=(v)=>Math.round((1-v/1.17)*H/2);
    const minX=Math.max(0,X(C[0]-ex)-1),maxX=Math.min(W-1,X(C[0]+ex)+1),minY=Math.max(0,Y(C[1]+ey)-1),maxY=Math.min(H-1,Y(C[1]-ey)+1);
    const inv=[1/(sx*sx),1/(sy*sy),1/(sz*sz)];let qxx=0,qxy=0,qxz=0,qyy=0,qyz=0,qzz=0;
    for(let i=0;i<3;i++){let k=inv[i]*inv[i];qxx+=xx[i]*xx[i]*k;qxy+=xx[i]*yy[i]*k;qxz+=xx[i]*zz[i]*k;qyy+=yy[i]*yy[i]*k;qyz+=yy[i]*zz[i]*k;qzz+=zz[i]*zz[i]*k;}
    const clr=rgb(col);for(let j=minY;j<=maxY;j++){let py=(1-(j+.5)*2/H)*1.17-C[1];for(let i=minX;i<=maxX;i++){let px=((i+.5)*2/W-1)*.85-C[0];let b=qxz*px+qyz*py;let d=b*b-qzz*(qxx*px*px+2*qxy*px*py+qyy*py*py-1);if(d<0)continue;let pz=(-b+Math.sqrt(d))/qzz;let iz=j*W+i,Z=pz+C[2];if(Z<=depth[iz])continue;depth[iz]=Z;
      let nx=qxx*px+qxy*py+qxz*pz,ny=qxy*px+qyy*py+qyz*pz,nz=qxz*px+qyz*py+qzz*pz;let l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;let diffuse=Math.max(0,(-.6*nx+.9*ny+nz)/1.4748),rim=(1-Math.abs(nz))**2,spec=Math.max(0,(-.29*nx+.43*ny+.85*nz))**30;
      let v=iz*4;pix[v]=255*(clr[0]*(.62+.43*diffuse)+.12*diffuse+.12*spec+.018*rim);pix[v+1]=255*(clr[1]*(.62+.43*diffuse)+.085*diffuse+.12*spec+.025*rim);pix[v+2]=255*(clr[2]*(.62+.43*diffuse)+.06*diffuse+.12*spec+.036*rim);pix[v+3]=255;
    }}
  }
  return {begin,shape,end(){sc.putImageData(img,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=true;ctx.drawImage(scratch,0,0,canvas.width,canvas.height);},destroy(){}};
}
export function createChibi(canvas){
  // The software backend avoids a WebGL context per remote participant and
  // produces consistent 3D silhouettes on older devices and mobile browsers.
  const backend=createSoftware(canvas);if(!backend)return null;
  function draw(profile,yaw=0,phase=0,seated=false){
    profile=normalizeStyle(profile);
    const shoe=profile.shoeColor, av=profile.accessory.split('-')[1]||'classic', family=accessoryFamily(profile.accessory);
    const girl=profile.avatar!=='ikhwan',skin='#ffd0af',hair='#241f29',hijab=profile.hijabColor||'#263b5b',shirt=profile.shirtColor||'#ed8fb4',pants=profile.pantsColor||'#617b9a',acc=profile.accessoryColor||'#e95d91';
    backend.begin(yaw);
    const model=profile.shirtModel||'classic', pm=profile.pantsModel||'classic';const legWidth=['wide','culotte'].includes(pm)?.175:pm==='slim'?.105:.135;
    let swing=Math.sin(phase)*.18, bob=seated?-.16:Math.abs(Math.sin(phase))*.025;
    const s=(x,y,z,sx,sy,sz,c,t=0,r=0)=>backend.shape(x,y+bob,z,sx,sy,sz,c,t,r);
    // Legs are separate meshes, not a compressed picture. Knees fold forward when seated.
    for(const side of [-1,1]){let x=side*.145,z=side*swing;
      if(seated){s(x,.48,.16,.135,.135,.26,pants);s(x,.26,.35,.12,.20,.12,pants);s(x,.13,.42,.145,.09,.21,shoe);s(x,.085,.45,.14,.035,.20,'#e9e2db');}
      else{s(x,.30,z*.5,legWidth,.27,.14,pants,side*swing*1.5);if(pm==='cargo')s(x+side*.09,.34,z*.5,.08,.09,.12,pants);if(['jogger','cuff'].includes(pm))s(x,.13,z*.5,.115,.055,.13,pants);if(['pleat','chino','stripe','culotte'].includes(pm))s(x+(pm==='stripe'?side*.105:0),.31,z*.5+.12,.018,.21,.025,pm==='stripe'?'#e9e4d8':pants);s(x,.095,z+.075,.155,.105,.22,shoe);s(x,.045,z+.08,.155,.04,.22,'#e9e2db');}
    }
    s(0,.69,0,.32,.35,.235,shirt);s(0,.49,0,.29,.095,.22,shirt);s(0,.66,.234,.012,.19,.013,'#d7e7ee');s(0,1.00,0,.115,.13,.115,skin);
    if(model==='hoodie'){s(0,.91,-.13,.28,.22,.22,shirt);s(0,.56,.22,.20,.09,.06,shirt);s(-.07,.78,.24,.012,.13,.015,'#fff7e7');s(.07,.78,.24,.012,.13,.015,'#fff7e7');}
    if(['cardigan','linen'].includes(model)){for(let i=0;i<4;i++)s(0,.55+i*.10,.24,.027,.027,.022,'#f6d89d');}
    if(model==='tunic')s(0,.44,0,.35,.19,.25,shirt);
    if(['varsity','midnight'].includes(model)){s(0,.49,0,.30,.075,.24,'#e8d9c2');s(.14,.76,.21,.07,.07,.035,'#e8d9c2');}
    if(model==='sailor'){s(-.12,.85,.20,.12,.08,.07,'#e6ecf8',0,.2);s(.12,.85,.20,.12,.08,.07,'#e6ecf8',0,-.2);s(0,.76,.25,.06,.07,.04,'#e6ecf8');}
    if(model==='star'){for(let i=0;i<5;i++){let q=i*Math.PI*2/5;s(Math.cos(q)*.065,.72+Math.sin(q)*.065,.24,.042,.042,.02,'#ffe3a0');}s(0,.72,.25,.065,.065,.02,'#ffe3a0');}
    if(model==='stripe'){for(let i=0;i<3;i++)s(0,.51+i*.12,.18,.29,.03,.066,'#e9e4d8');}
    if(['denim','utility'].includes(model)){for(const k of [-1,1]){s(k*.13,.72,.23,.09,.075,.035,shirt);s(k*.13,.77,.25,.085,.025,.028,'#e9d6b4');if(model==='utility')s(k*.17,.48,.19,.11,.08,.065,shirt);}}
    if(['polo','formal','sport'].includes(model)){s(-.10,.89,.20,.11,.075,.07,'#eee4d6',0,.25);s(.10,.89,.20,.11,.075,.07,'#eee4d6',0,-.25);if(model==='formal')s(0,.65,.25,.048,.17,.026,'#4e5a6e');if(model==='sport')s(0,.70,.24,.26,.045,.03,'#e9e4d8',0,.3);if(model==='polo')s(0,.79,.25,.033,.08,.025,'#eee4d6');}
    if(model==='peplum')s(0,.43,0,.36,.14,.25,shirt);
    if(model==='bow'){s(-.075,.68,.25,.083,.055,.035,'#f7d6d9',0,.4);s(.075,.68,.25,.083,.055,.035,'#f7d6d9',0,-.4);s(0,.68,.28,.035,.04,.025,'#f6d89d');}
    if(model==='floral')for(const [x,y] of [[-.14,.58],[.12,.72],[.05,.48]]){for(let j=0;j<5;j++){let q=j*Math.PI*2/5;s(x+Math.cos(q)*.035,y+Math.sin(q)*.035,.23,.025,.025,.018,'#fff0c8');}s(x,y,.25,.022,.022,.019,'#c99a50');}
    for(const side of [-1,1]){let z=seated?.22:-side*swing; s(side*.32,.76,z,.13,.23,.13,shirt,seated?-.70:side*swing);s(side*.35,seated?.62:.55,z+.035,.092,.105,.095,skin);}
    if(girl){s(0,1.43,-.035,.51,.59,.465,hijab);s(0,1.11,-.005,.465,.28,.41,hijab);s(0,1.02,.095,.39,.15,.32,hijab);s(0,1.46,.255,.405,.435,.265,skin);const hm=profile.hijabModel;if(hm!=='classic'){const long=hm==='khimar';s(0,long?.79:.99,0,long?.55:hm==='square'?.48:.43,long?.42:.25,long?.34:.29,hijab);if(hm==='pashmina'||hm==='layered')s(.24,.74,.17,.17,.34,.16,hijab,-.10,.2);if(hm==='layered')s(-.20,.92,.19,.22,.15,.14,hijab);if(hm==='pleated')for(let i=-2;i<=2;i++)s(i*.12,.91,.25,.038,.17,.05,hijab);if(hm==='instant')s(0,1.11,.19,.43,.13,.22,hijab);}}
    else{s(0,1.47,0,.455,.48,.43,skin);s(-.43,1.41,0,.075,.105,.10,skin);s(.43,1.41,0,.075,.105,.10,skin);s(0,1.66,-.09,.47,.35,.43,hair);s(0,1.47,-.18,.44,.37,.29,hair);let curls=profile.hairStyle==='curly'?7:profile.hairStyle==='short'?4:profile.hairStyle==='spiky'?6:3;for(let i=0;i<curls;i++){let x=(i-(curls-1)/2)*(.66/Math.max(1,curls-1));s(x,1.76+(profile.hairStyle==='side'?x*.15:profile.hairStyle==='quiff'?.12:profile.hairStyle==='spiky'?(i%2)*.08:profile.hairStyle==='wave'?Math.sin(i*2)*.07:0),.25,.15,profile.hairStyle==='spiky'?.20:.12,.17,hair,0,x);}if(profile.hairStyle==='middle'){s(-.24,1.70,.29,.20,.18,.15,hair,0,-.4);s(.24,1.70,.29,.20,.18,.15,hair,0,.4);}if(profile.hairStyle==='quiff')s(-.08,1.94,.10,.32,.18,.25,hair,0,.2);}
    let faceZ=girl?.495:.40,ey=1.48;
    for(const side of [-1,1]){let x=side*.165;s(x,ey,faceZ-.008,.105,.084,.035,'#fffaf4');s(x,ey,faceZ+.018,.074,.079,.034,'#17151c');s(x-.022,ey+.026,faceZ+.047,.022,.022,.012,'#ffffff');s(side*.25,1.35,faceZ-.047,.059,.033,.019,'#efa998');}
    s(0,1.365,faceZ+.011,.038,.033,.034,'#f7bb99');
    for(let i=-5;i<=5;i++){let x=i*.012;let y=1.251+.028*(i/5)**2;let z=girl?.484:.366;s(x,y,z,.015,.010,.018,'#b77666');}

    if(family==='bag'){if(['backpack','sport'].includes(av)){s(0,.72,-.29,.28,.34,.17,acc);s(0,.58,-.42,.21,.14,.08,acc);for(const k of [-1,1])s(k*.21,.76,.19,.045,.24,.07,acc);if(av==='sport')s(.19,.62,-.4,.06,.20,.07,'#eee4d6');}else{const x=.32; s(x,.54,.04,av==='tote'?.21:.17,av==='tote'?.22:.16,.15,acc);s(.16,.78,.19,.035,.30,.045,acc,0,.3);if(av==='heart'){s(x-.08,.60,.13,.11,.11,.08,acc);s(x+.08,.60,.13,.11,.11,.08,acc);}if(av==='bunny'){for(const k of [-1,1])s(x+k*.07,.75,.08,.045,.10,.055,acc);}if(av==='satchel')s(x,.60,.17,.17,.055,.035,'#d8bc93');}}
    if(family==='flower'&&girl){const n=['daisy','sun'].includes(av)?10:av==='rose'?8:av==='orchid'?4:5;for(const [xx,yy,scale] of av==='double'?[[.34,1.72,1],[.44,1.59,.65]]:[[.36,1.72,1]]){for(let i=0;i<n;i++){let q=i*Math.PI*2/n;s(xx+Math.cos(q)*.065*scale,yy+Math.sin(q)*.065*scale,.355,.052*scale,.052*scale,.042,acc);}s(xx,yy,.397,.034,.034,.03,av==='sun'?'#785133':'#f6d17e');}}
    if(family==='cap'){if(['bucket','sun'].includes(av)){s(0,1.87,0,.44,.19,.39,acc);s(0,1.77,.04,av==='sun'?.62:.53,.047,.48,acc);}else if(['beret','newsboy'].includes(av)){s(-.04,1.91,0,.50,.14,.43,acc,0,-.2);if(av==='newsboy')s(0,1.82,.38,.32,.04,.23,acc);}else if(['beanie','peci'].includes(av)){s(0,1.89,0,.46,.22,.42,acc);s(0,1.79,0,.47,.055,.43,acc);if(av==='beanie')s(0,2.07,0,.09,.085,.08,acc);}else{s(0,1.88,0,.49,.18,.42,acc);s(0,1.80,.38,.37,.045,.30,acc);if(av==='bow'){s(.26,1.91,.35,.11,.06,.04,'#fff4d9');s(.40,1.91,.31,.11,.06,.04,'#fff4d9');}}}
    if(family==='headphones'){let big=['studio','gaming'].includes(av),mini=av==='mini';for(const k of [-1,1])s(k*(mini?.43:.47),1.46,0,big?.13:.095,big?.21:mini?.12:.18,.13,acc);s(0,1.94,-.04,.43,big?.08:.055,.16,acc);if(av==='gaming')s(.40,1.29,.23,.035,.035,.20,acc);if(av==='cat')for(const k of [-1,1])s(k*.27,2.04,0,.105,.13,.08,acc,0,k*.3);if(av==='star')for(let i=0;i<5;i++){let q=i*Math.PI*2/5;s(.49+Math.cos(q)*.05,1.46+Math.sin(q)*.05,.11,.027,.027,.03,'#fff0b7');}}
    if(family==='glasses'){for(const x of [-.155,.155]){if(av==='sun')s(x,ey,faceZ+.055,.13,.105,.024,'#343b4a');for(let i=0;i<20;i++){let q=i*Math.PI*2/20,dx=Math.cos(q),dy=Math.sin(q);if(av==='square'||av==='classic'){const a=Math.max(Math.abs(dx),Math.abs(dy));dx/=a;dy/=a;}if(av==='heart'){dx=16*Math.sin(q)**3/16;dy=(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q))/17;}s(x+dx*.114,ey+dy*(av==='round'?.114:.089),faceZ+.06,.019,.019,.017,acc);}}s(0,ey,faceZ+.055,.045,.018,.018,acc);}
    backend.end();
  }
  return {draw,destroy:()=>backend.destroy()};
}
