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
    const girl=profile.avatar!=='ikhwan',skin='#ffd0af',hair='#241f29',hijab=profile.hijabColor||'#263b5b',shirt=profile.shirtColor||'#ed8fb4',pants=profile.pantsColor||'#617b9a',acc=profile.accessoryColor||'#e95d91';
    backend.begin(yaw);
    const model=profile.shirtModel||'classic', pm=profile.pantsModel||'classic';const legWidth=pm==='wide'?.175:pm==='slim'?.105:.135;
    let swing=Math.sin(phase)*.18, bob=seated?-.16:Math.abs(Math.sin(phase))*.025;
    const s=(x,y,z,sx,sy,sz,c,t=0,r=0)=>backend.shape(x,y+bob,z,sx,sy,sz,c,t,r);
    // Legs are separate meshes, not a compressed picture. Knees fold forward when seated.
    for(const side of [-1,1]){let x=side*.145,z=side*swing;
      if(seated){s(x,.48,.16,.135,.135,.26,pants);s(x,.26,.35,.12,.20,.12,pants);s(x,.13,.42,.145,.09,.21,'#252937');s(x,.085,.45,.14,.035,.20,'#e9e2db');}
      else{s(x,.30,z*.5,legWidth,.27,.14,pants,side*swing*1.5);if(pm==='cargo')s(x+side*.09,.34,z*.5,.08,.09,.12,pants);if(pm==='jogger')s(x,.13,z*.5,.115,.055,.13,pants);s(x,.095,z+.075,.155,.105,.22,'#262a38');s(x,.045,z+.08,.155,.04,.22,'#e9e2db');}
    }
    s(0,.69,0,.32,.35,.235,shirt);s(0,.49,0,.29,.095,.22,shirt);s(0,.66,.234,.012,.19,.013,'#d7e7ee');s(0,1.00,0,.115,.13,.115,skin);
    if(model==='hoodie'){s(0,.91,-.13,.28,.22,.22,shirt);s(0,.56,.22,.20,.09,.06,shirt);s(-.07,.78,.24,.012,.13,.015,'#fff7e7');s(.07,.78,.24,.012,.13,.015,'#fff7e7');}
    if(model==='cardigan'){for(let i=0;i<4;i++)s(0,.55+i*.10,.24,.027,.027,.022,'#f6d89d');}
    if(model==='tunic')s(0,.44,0,.35,.19,.25,shirt);
    if(model==='varsity'){s(0,.49,0,.30,.075,.24,'#e8d9c2');s(.14,.76,.21,.07,.07,.035,'#e8d9c2');}
    if(model==='sailor'){s(-.12,.85,.20,.12,.08,.07,'#e6ecf8',0,.2);s(.12,.85,.20,.12,.08,.07,'#e6ecf8',0,-.2);s(0,.76,.25,.06,.07,.04,'#e6ecf8');}
    if(model==='star'){for(let i=0;i<5;i++){let q=i*Math.PI*2/5;s(Math.cos(q)*.065,.72+Math.sin(q)*.065,.24,.042,.042,.02,'#ffe3a0');}s(0,.72,.25,.065,.065,.02,'#ffe3a0');}
    for(const side of [-1,1]){let z=seated?.22:-side*swing; s(side*.32,.76,z,.13,.23,.13,shirt,seated?-.70:side*swing);s(side*.35,seated?.62:.55,z+.035,.092,.105,.095,skin);}
    if(girl){s(0,1.43,-.035,.51,.59,.465,hijab);s(0,1.11,-.005,.465,.28,.41,hijab);s(0,1.02,.095,.39,.15,.32,hijab);s(0,1.46,.255,.405,.435,.265,skin);}
    else{s(0,1.47,0,.455,.48,.43,skin);s(-.43,1.41,0,.075,.105,.10,skin);s(.43,1.41,0,.075,.105,.10,skin);s(0,1.66,-.09,.47,.35,.43,hair);s(0,1.47,-.18,.44,.37,.29,hair);let curls=profile.hairStyle==='curly'?7:profile.hairStyle==='short'?4:3;for(let i=0;i<curls;i++){let x=(i-(curls-1)/2)*(.66/Math.max(1,curls-1));s(x,1.76+(profile.hairStyle==='side'?x*.15:0),.25,.15,.12,.17,hair,0,x);}}
    let faceZ=girl?.495:.40,ey=1.48;
    for(const side of [-1,1]){let x=side*.165;s(x,ey,faceZ-.008,.105,.084,.035,'#fffaf4');s(x,ey,faceZ+.018,.074,.079,.034,'#17151c');s(x-.022,ey+.026,faceZ+.047,.022,.022,.012,'#ffffff');s(side*.25,1.35,faceZ-.047,.059,.033,.019,'#efa998');}
    s(0,1.365,faceZ+.011,.038,.033,.034,'#f7bb99');
    for(let i=-5;i<=5;i++){let x=i*.012;let y=1.251+.028*(i/5)**2;let z=girl?.484:.366;s(x,y,z,.015,.010,.018,'#b77666');}

    if(profile.accessory==='bag'){s(0,.72,-.29,.26,.32,.14,acc);s(0,.58,-.39,.19,.14,.07,acc);}
    if(profile.accessory==='flower'){for(let i=0;i<5;i++){let q=i*Math.PI*2/5;s(.36+Math.cos(q)*.06,1.72+Math.sin(q)*.06,.355,.052,.052,.042,acc);}s(.36,1.72,.397,.034,.034,.03,'#f6d17e');}
    if(profile.accessory==='cap'){s(0,1.88,0,.49,.18,.42,acc);s(0,1.80,.38,.37,.045,.30,acc);}
    if(profile.accessory==='headphones'){s(-.47,1.46,0,.095,.18,.13,acc);s(.47,1.46,0,.095,.18,.13,acc);s(0,1.94,-.04,.43,.055,.16,acc);}
    if(profile.accessory==='glasses'){for(const x of [-.142,.142]){for(let i=0;i<14;i++){let q=i*Math.PI*2/14;s(x+Math.cos(q)*.112,ey+Math.sin(q)*.122,faceZ+.055,.022,.022,.016,acc);}}s(0,ey,faceZ+.055,.045,.018,.018,acc);}
    backend.end();
  }
  return {draw,destroy:()=>backend.destroy()};
}
