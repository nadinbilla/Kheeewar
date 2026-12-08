import { useEffect, useRef, useState } from 'react';
import { createChibi } from './lib/chibiRenderer.js';
const directions={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
export default function RoomChibi({profile,position,fallback}) {
  const canvas=useRef(null),renderer=useRef(null),angle=useRef(0),latest=useRef(null),[failed,setFailed]=useState(false);
  latest.current={profile,position};
  useEffect(()=>{
    const el=canvas.current;let frame;let last=0;let lastDraw=0;let oldProfile,oldSeat,oldMoving,oldAngle;
    try{renderer.current=createChibi(el);if(!renderer.current){setFailed(true);return;}}catch{setFailed(true);return;}
    angle.current=directions[latest.current.position.facing]??0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(t){const {profile:p,position:pos}=latest.current;const target=directions[pos.facing]??0;let delta=Math.atan2(Math.sin(target-angle.current),Math.cos(target-angle.current));let animate=Math.abs(delta)>.008;
      angle.current=reduced||Math.abs(delta)<.008?target:angle.current+delta*Math.min(1,(t-last)/85);last=t;
      if(t-lastDraw>30&&(animate||pos.moving||oldProfile!==p||oldSeat!==pos.seatId||oldMoving!==pos.moving||oldAngle!==angle.current||lastDraw===0)){renderer.current.draw(p,angle.current,pos.moving&&!reduced?t/85:0,Boolean(pos.seatId));lastDraw=t;oldProfile=p;oldSeat=pos.seatId;oldMoving=pos.moving;oldAngle=angle.current;}
      frame=requestAnimationFrame(tick);
    }
    const lost=e=>{e.preventDefault();cancelAnimationFrame(frame);setFailed(true);};el.addEventListener('webglcontextlost',lost);frame=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(frame);el.removeEventListener('webglcontextlost',lost);renderer.current?.destroy();renderer.current=null;};
  },[]);
  return <div className="room-chibi" data-facing={position.facing||'front'}><span className="chibi-shadow"/><canvas ref={canvas} width="272" height="374" aria-label="Avatar chibi 3D" hidden={failed}/>{failed&&<div className="chibi-fallback">{fallback}</div>}</div>;
}
