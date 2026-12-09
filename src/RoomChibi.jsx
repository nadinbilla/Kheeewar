import { cloneElement, useId } from 'react';
import { normalizeStyle, accessoryFamily } from './lib/boutique.js';
import AvatarAccessories from './AvatarAccessories.jsx';

const tint=(hex,a)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-Math.abs(a))+(a>0?255:0)*Math.abs(a)).toString(16).padStart(2,'0')).join('');

// Dedicated drawn views, not an edge-on rotation of a flat portrait.
function TurnedAvatar({profile, facing, seated}) {
 const p=normalizeStyle(profile), back=facing==='back', girl=p.avatar==='akhwat', left=facing==='left';
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const fill=n=>`url(#${id}-${n})`;
 const c=p.shirtColor, trousers=p.pantsColor, h=p.hijabColor, ac=p.accessoryColor, shoes=p.shoeColor;
 const family=accessoryFamily(p.accessory), variant=p.accessory.split('-')[1]||'classic', long=p.shirtModel==='tunic'||p.shirtModel==='peplum';
 const wide=['wide','culotte'].includes(p.pantsModel), thin=p.pantsModel==='slim';
 const hem=long?306:291;
 const headBack='M50 118Q39 55 76 30Q130 -4 183 26Q223 53 211 125Q217 171 205 190Q172 210 130 205Q86 210 54 181Z';
 const headSide='M62 112Q48 61 79 31Q112 9 156 25Q198 40 204 91L204 109Q218 123 216 129L207 135Q213 154 198 171Q178 195 147 200Q98 205 74 173Z';
 return <svg className="v11-direction-art" viewBox={`0 0 260 ${seated?326:360}`} role="img" aria-label={`Avatar ${back?'belakang':left?'kiri':'kanan'}`}>
  <defs>{[['shirt',c],['pants',trousers],['hijab',h],['accessory',ac]].map(([n,col])=><linearGradient key={n} id={`${id}-${n}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={tint(col,.43)}/><stop offset="55%" stopColor={col}/><stop offset="100%" stopColor={tint(col,-.3)}/></linearGradient>)}<linearGradient id={`${id}-skin`} x2=".9" y2="1"><stop stopColor="#ffd9bd"/><stop offset="100%" stopColor="#f3a987"/></linearGradient><linearGradient id={`${id}-hair`} x2="1" y2="1"><stop stopColor="#333039"/><stop offset="100%" stopColor="#09090d"/></linearGradient></defs>
  <g transform={left?'translate(260 0) scale(-1 1)':undefined}>
   {back?<g transform={seated?'translate(0 124.2) scale(1 .55)':undefined}>
    {[0,1].map(i=><g key={i} className={`v11-leg v11-leg-${i}`}><path d={i?`M132 276H171L${wide?188:thin?169:176} 337Q155 345 132 333Z`:`M91 276H132L130 333Q107 345 ${wide?74:thin?90:84} 337L82 302Z`} fill={fill('pants')} stroke={tint(trousers,-.3)} strokeWidth="2"/><path d={i?'M132 334Q155 342 177 334L183 349Q180 359 135 357Q128 353 132 334Z':'M82 334Q106 342 130 334L132 349Q129 359 81 357Q75 353 82 334Z'} fill={shoes}/><path d={i?'M139 350h37':'M85 350h38'} stroke="#d9e3ee" strokeWidth="3" strokeLinecap="round"/>{p.pantsModel==='cargo'&&<rect x={i?157:84} y="300" width="18" height="22" rx="3" fill={tint(trousers,.2)}/>}</g>)}
    <path d="M132 280v48" stroke={tint(trousers,-.3)} strokeWidth="2"/>
   </g>:<g>{[0,1].map(i=><g key={i} className={`v11-leg v11-leg-${i}`} transform={`translate(${i?0:15} ${i?0:-3})`}><path d={seated?'M105 269Q132 265 169 280L184 291 177 310 151 309 150 294 104 294Z':`M${i?100:134} 270L${i?147:170} 270L${i?wide?155:145:177} 335Q${i?122:151} 345 ${i?wide?91:thin?110:103:135} 335Z`} fill={i?fill('pants'):tint(trousers,-.22)} stroke={tint(trousers,-.3)} strokeWidth="2"/><path d={seated?'M154 303L179 303Q184 308 194 311Q204 325 176 325L153 323Z':i?'M101 334L145 333Q147 340 162 343Q170 357 144 358L105 356Q96 353 101 334Z':'M134 334L174 334Q177 342 190 344Q197 357 174 357L136 355Z'} fill={shoes}/><path d={seated?'M159 319h35':i?'M105 351h49':'M140 351h46'} stroke="#d9e3ee" strokeWidth="3" strokeLinecap="round"/>{i===1&&p.pantsModel==='cargo'&&<rect x="112" y={seated?277:296} width="22" height="23" rx="4" fill={tint(trousers,.25)} stroke={tint(trousers,-.2)}/>}</g>)}</g>}
   {/* Coat silhouette and sleeve use the same soft gradients as the front. */}
   <path d={back?`M88 193Q130 180 173 193L${long?186:181} ${hem}Q130 ${hem+16} ${long?78:101} ${hem}Z`:`M105 193Q137 182 165 196Q178 220 172 250L${long?186:174} ${hem}Q135 ${hem+10} 91 ${hem}L96 224Z`} fill={fill('shirt')} stroke={tint(c,-.3)} strokeWidth="2"/>
   {back?<><path d="M88 199Q68 207 64 238L69 282Q77 295 89 284L102 238Z M173 199Q195 207 198 238L192 282Q185 295 173 284L160 238Z" fill={fill('shirt')} stroke={tint(c,-.3)} strokeWidth="2"/><path d="M70 275Q79 286 90 280L93 290Q80 299 72 289Z M177 280Q190 286 195 275L198 288Q188 299 175 290Z" fill={fill('skin')}/></>:<g className="v11-arm"><path d={seated?'M111 204Q95 214 103 242L121 266Q134 278 159 266L171 257 162 245 134 252 125 219Z':'M111 201Q94 211 92 234L98 278Q107 293 121 281L137 235Q137 212 125 202Z'} fill={fill('shirt')} stroke={tint(c,-.3)} strokeWidth="2"/><path d={seated?'M159 246Q174 239 181 251Q182 263 164 268L156 259Z':'M98 273Q110 283 121 276L123 288Q112 299 101 290Z'} fill={fill('skin')}/></g>}
   {['varsity','midnight'].includes(p.shirtModel)&&<path d={back?'M100 271H176V285H100Z M66 239L94 241 89 278 70 278Z M166 241L195 239 191 278 174 278Z':'M96 241L130 244 121 276 99 276Z M124 272H172V286H124Z'} fill={tint(c,.43)}/>}
   {p.shirtModel==='stripe'&&<path d={back?'M98 245h73m-74 20h75m-73 20h73':'M135 244h36m-40 20h41m-44 20h46'} stroke={tint(c,.43)} strokeWidth="7"/>}
   {p.shirtModel==='hoodie'&&<path d={back?'M96 196Q130 235 164 196Q130 185 96 196Z':'M101 196Q96 221 127 228L147 201Z'} fill={tint(c,-.26)} stroke={tint(c,-.33)} strokeWidth="2"/>}
   {!back&&['denim','utility','cardigan','linen','polo','formal','sailor','sport'].includes(p.shirtModel)&&<g fill={tint(c,.43)} stroke={tint(c,-.25)} strokeWidth="2"><path d="M145 198l23 4-9 20-17-8Z"/>{['denim','utility'].includes(p.shirtModel)?<rect x="144" y="239" width="22" height="19" rx="3"/>:<path d="M165 226v45" fill="none"/>}</g>}
   {p.shirtModel==='floral'&&<g fill="#fff0c8">{[[114,240],[151,263],[133,282]].map(([x,y])=><g key={x}>{[0,72,144,216,288].map(a=><ellipse key={a} cx={x} cy={y-5} rx="3" ry="5" transform={`rotate(${a} ${x} ${y})`}/>)}<circle cx={x} cy={y} r="3" fill={tint(c,-.3)}/></g>)}</g>}
   {family==='bag'&&<g fill={fill('accessory')} stroke={tint(ac,-.35)} strokeWidth="2"><path d={back?'M91 210Q80 197 76 224M169 210Q180 197 184 224':'M100 202Q79 209 80 242'} fill="none" stroke={ac} strokeWidth="8"/><rect x={back?83:57} y={variant==='tote'?236:220} width={back?94:49} height={variant==='tote'?56:66} rx={variant==='satchel'?5:16}/><rect x={back?94:63} y="253" width={back?72:34} height="23" rx="7"/><path d={back?'M103 261h53':'M70 261h20'} stroke="#fff" opacity=".6"/>{variant==='bunny'&&<><ellipse cx={back?110:70} cy="216" rx="7" ry="17"/><ellipse cx={back?151:94} cy="216" rx="7" ry="17"/></>}{variant==='heart'&&<path d={back?'M130 255Q95 235 112 225Q124 219 130 230Q148 215 153 230Q159 242 130 255Z':'M82 256Q58 241 68 230Q78 224 82 235Q94 223 101 233Q109 244 82 256Z'} fill={tint(ac,.25)}/>}</g>}
   {/* A full-width rounded skull, same facial proportions and ink as Avatar Studio. */}
   {girl?<>{back?<path d="M53 126Q38 53 91 23Q130 -2 177 22Q224 50 211 126Q203 164 225 219Q212 241 181 231L77 232Q48 209 47 166Z" fill={fill('hijab')} stroke={tint(h,-.3)} strokeWidth="2"/>:<><path d="M62 129Q47 68 78 35Q109 9 153 24Q195 39 204 94Q199 136 211 163L225 219Q214 243 171 240L82 232Q49 207 51 165Z" fill={fill('hijab')} stroke={tint(h,-.3)} strokeWidth="2"/><path d="M151 66Q180 65 196 89Q203 102 202 111L211 126Q214 133 205 137Q204 161 190 179Q174 194 151 185Q131 169 131 125Q130 90 151 66Z" fill={fill('skin')}/></>}
   <path d={back?'M62 105Q73 40 123 30M59 178Q97 235 179 221':'M70 91Q76 47 119 35M63 173Q100 223 174 218'} fill="none" stroke="#fff" strokeWidth="4" opacity=".12" strokeLinecap="round"/>
   {p.hijabModel!=='classic'&&<g fill={fill('hijab')} stroke={tint(h,-.3)} strokeWidth="2"><path d={back?`M56 161Q130 225 207 161L${p.hijabModel==='khimar'?235:221} ${p.hijabModel==='khimar'?287:p.hijabModel==='pashmina'?285:259}Q130 284 39 255Z`:`M57 161Q109 220 164 204L${p.hijabModel==='khimar'?232:211} ${p.hijabModel==='khimar'?287:p.hijabModel==='pashmina'?292:255}Q146 285 65 242Z`}/><path d="M74 218Q134 257 198 235" stroke={tint(h,.22)} fill="none" strokeWidth="3"/>{p.hijabModel==='pleated'&&[80,100,120,140,160,180].map(x=><path key={x} d={`M${x} 225l5 28`} stroke={tint(h,.22)} fill="none"/>)}</g>}
   </>:<>{!back&&<path d={headSide} fill={fill('skin')}/>}<path d={back?(p.hairStyle==='spiky'?'M49 117L38 66 62 68 62 28 87 43 113 8 130 35 154 13 170 43 197 25 196 56 222 62 211 139Q191 187 130 199Q66 188 49 117Z':headBack):(p.hairStyle==='spiky'?'M62 139L49 68 71 68 70 33 101 46 115 11 142 35 165 17 175 44 198 30 194 63 217 69 202 106Q184 100 171 89Q150 113 132 99L114 155Q83 176 62 139Z':p.hairStyle==='quiff'?'M60 144Q43 67 79 36Q112 -1 161 8Q221 10 211 64L201 99Q179 99 166 88Q144 109 126 99L113 151Q80 170 60 144Z':'M60 144Q43 70 78 36Q102 14 127 24Q147 12 169 26Q208 31 207 84L201 109Q188 105 178 95Q164 107 152 96Q140 108 125 96L114 152Q80 170 60 144Z')} fill={fill('hair')} stroke="#17151a" strokeWidth="2"/>
   {p.hairStyle==='curly'&&[0,1,2,3,4].map(i=><ellipse key={i} cx={75+i*26} cy={44+Math.abs(2-i)*7} rx="23" ry="24" fill={fill('hair')}/>)}<path d={back?'M69 65Q102 31 153 36':'M73 66Q102 32 145 36'} stroke="#777078" opacity=".17" strokeWidth="5" strokeLinecap="round" fill="none"/>{!back&&<ellipse cx="116" cy="131" rx="15" ry="22" fill={fill('skin')}/>}{back&&<><ellipse cx="52" cy="123" rx="9" ry="19" fill={fill('skin')}/><ellipse cx="208" cy="123" rx="9" ry="19" fill={fill('skin')}/></>}</>}
   {!back&&<><ellipse cx="180" cy="119" rx="17" ry="12" fill="#fffaf4"/><ellipse cx="184" cy="120" rx="12" ry="13" fill="#111116"/><circle cx="179" cy="115" r="3.5" fill="#fff"/><ellipse cx="174" cy="143" rx="12" ry="7" fill="#ee8f91" opacity=".18"/><ellipse cx="201" cy="139" rx="4" ry="3" fill="#e99b83" opacity=".7"/><path d="M188 158Q195 166 202 157" fill="none" stroke="#bd7774" strokeWidth="2.8" strokeLinecap="round"/></>}
   {family==='cap'&&<g transform={back?undefined:'translate(9 0)'}><AvatarAccessories accessory={p.accessory} color={ac} type={p.avatar}/></g>}
   {family==='headphones'&&<g fill={ac} stroke={tint(ac,-.3)} strokeWidth="2"><path d={back?'M48 109Q38 6 130 9Q222 6 212 109':'M103 114Q68 10 152 15Q192 18 201 65'} stroke={ac} strokeWidth={['studio','gaming'].includes(variant)?12:8} fill="none"/>{(back?[49,211]:[110]).map(x=><rect key={x} x={x-10} y="94" width="20" height="38" rx="8"/>)}{variant==='gaming'&&!back&&<path d="M116 128Q143 151 187 151" stroke={ac} strokeWidth="5" fill="none"/>}{variant==='cat'&&<path d="M87 40L91 4 119 26M155 25L185 4 189 44Z"/>}{variant==='star'&&<path d="M110 101l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#fff0b7" stroke="none"/>}</g>}
   {family==='glasses'&&!back&&<g fill={variant==='sun'?'#323a4bd9':'none'} stroke={ac} strokeWidth="4.5" strokeLinejoin="round"><path d="M120 113L159 115"/>{variant==='round'?<circle cx="182" cy="120" r="23"/>:variant==='heart'?<path d="M182 143Q146 121 164 105Q177 97 182 111Q195 95 206 108Q218 122 182 143Z"/>:<rect x="159" y="104" width="47" height="32" rx={variant==='square'?3:12}/>}</g>}
   {family==='flower'&&girl&&<g transform={back?'translate(-100 0)':'translate(-38 9)'}><AvatarAccessories accessory={p.accessory} color={ac} type={p.avatar}/></g>}
  </g>
 </svg>;
}

// Plaza-only poses: bent knees, feet below the seat and a three-quarter head.
const plazaSeatIds = ['plaza-bench-left','plaza-bench-back','plaza-bench-right'];
const cafeSeatIds = ['cafe-seat-middle','cafe-seat-front','cafe-seat-back'];
const cozySeatIds = ['home-sofa-left', 'home-sofa-right', 'library-reading-left', 'library-reading-chair', 'garden-bench-left', 'garden-bench-right'];
function PlazaSeatedAvatar({profile, seatId}) {
 const p=normalizeStyle(profile), girl=p.avatar==='akhwat', mirror=seatId==='plaza-bench-right'||seatId==='cafe-seat-front'||seatId==='library-reading-chair'||seatId.startsWith('garden-bench-');
 const cafe=cafeSeatIds.includes(seatId);
 const cozy=cozySeatIds.includes(seatId);
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const f=n=>`url(#${id}-${n})`, c=p.shirtColor, h=p.hijabColor, t=p.pantsColor, s=p.shoeColor;
 const family=accessoryFamily(p.accessory), long=['tunic','peplum'].includes(p.shirtModel), wide=['wide','culotte'].includes(p.pantsModel);
 const outline=tint(h,-.40), seam=tint(c,-.28), pantLine=tint(t,-.30);
 return <svg className="v11-direction-art plaza-sitting-art" viewBox={cafe?"0 -65 260 375":cozy?"0 0 260 340":"0 0 260 310"} role="img" aria-label="Avatar duduk serong">
  <defs>{[['shirt',c],['hijab',h],['pants',t],['shoe',s]].map(([n,col])=><linearGradient key={n} id={`${id}-${n}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={tint(col,.23)}/><stop offset=".6" stopColor={col}/><stop offset="1" stopColor={tint(col,-.25)}/></linearGradient>)}<linearGradient id={`${id}-skin`} x2=".85" y2="1"><stop stopColor="#ffd9bd"/><stop offset="1" stopColor="#f3a987"/></linearGradient></defs>
  <g transform={mirror?'translate(260 0) scale(-1 1)':undefined} strokeLinejoin="round" strokeLinecap="round">
   {/* Far leg first, with the thigh extending forward and the shin dropping down. */}
   <g transform={cozy?"translate(0 -66) scale(1 1.3)":undefined}>
   <path d="M104 215Q130 210 157 221L190 237Q197 243 198 258L204 282Q194 291 178 285L166 256L118 247Z" fill={tint(t,-.19)} stroke={pantLine} strokeWidth="2"/>
   <path d="M178 279Q190 284 204 279L216 290Q220 299 208 302L182 301Q176 298 178 279Z" fill={f('shoe')} stroke={tint(s,-.25)} strokeWidth="2"/><path d="M181 297Q195 302 213 296" stroke="#eee9e7" strokeWidth="3" fill="none"/>
   <path d={`M85 220Q112 215 137 226L176 243Q184 249 184 263L${wide?195:188} 291Q171 301 155 290L145 267Q123 263 100 254Q83 249 85 220Z`} fill={f('pants')} stroke={pantLine} strokeWidth="2"/>
   <path d="M155 287Q173 293 188 287L204 299Q210 307 194 309L158 308Q151 305 155 287Z" fill={f('shoe')} stroke={tint(s,-.25)} strokeWidth="2"/><path d="M158 304Q179 310 201 304" fill="none" stroke="#eee9e7" strokeWidth="3"/>
   {p.pantsModel==='cargo'&&<path d="M117 239l24 8-4 16-24-7Z" fill={tint(t,.17)} stroke={pantLine} strokeWidth="1.5"/>}
   </g>
   <g transform={cafe?"translate(0 -175) scale(1 1.74)":undefined}>
   <path d={`M84 158Q112 150 145 161Q164 179 158 200L${long?174:150} 235Q137 252 99 243Q80 237 77 220L75 190Z`} fill={f('shirt')} stroke={seam} strokeWidth="2.2"/>
   {['stripe','sport','varsity','midnight'].includes(p.shirtModel)&&<path d="M89 197l58 9m-58 9 60 9" stroke={tint(c,.42)} strokeWidth="6"/>}
   {['cardigan','linen','denim','utility','formal','polo','sailor'].includes(p.shirtModel)&&<g fill={tint(c,.38)} stroke={seam} strokeWidth="1.5"><path d="M121 162l18 1-9 19-12-9Z"/><path d="M141 182l-3 48" fill="none"/>{[192,205,218].map(y=><circle key={y} cx="139" cy={y} r="2.4"/>)}</g>}
   {p.shirtModel==='star'&&<path d="M131 180l4 10 11 1-8 7 3 10-10-5-9 5 2-10-8-7 11-1Z" fill="#fff1b0"/>}
   {p.shirtModel==='bow'&&<path d="M126 185l-16-8v20l16-7 17 7v-20Z" fill={tint(c,.35)} stroke={seam}/>}
   {p.shirtModel==='hoodie'&&<path d="M88 160Q109 187 140 163" fill="none" stroke={seam} strokeWidth="6"/>}
   {p.shirtModel==='floral'&&<g fill="#fff0c8">{[[100,186],[133,202],[115,224],[147,232]].map(([x,y])=><g key={x}>{[0,72,144,216,288].map(a=><ellipse key={a} cx={x} cy={y-4} rx="2.8" ry="4.5" transform={`rotate(${a} ${x} ${y})`}/>)}<circle cx={x} cy={y} r="2.5" fill={seam}/></g>)}</g>}
   {family==='bag'&&<g transform="translate(-12 -34) scale(.87)"><AvatarAccessories accessory={p.accessory} color={p.accessoryColor} type={p.avatar}/></g>}
   </g>
   {/* Sleeves and hands rest on the lap, rather than hanging like a standing sprite. */}
   <g transform={cafe?"translate(0 -58)":undefined}>
   <path d="M142 170Q154 166 161 181L170 208 156 218 145 198Z" fill={tint(c,-.15)} stroke={seam} strokeWidth="2"/>
   <path d="M154 209Q165 204 174 211L179 218Q173 226 159 224L151 217Z" fill={f('skin')} stroke="#d19a7c" strokeWidth="1.2"/>
   <path d="M87 168Q73 173 77 191L92 220Q101 231 123 231L153 225 151 211 118 216 103 185Q99 170 87 168Z" fill={f('shirt')} stroke={seam} strokeWidth="2"/>
   <path d="M148 212Q158 208 165 212L174 219Q177 225 166 230L150 229Q145 224 148 212Z" fill={f('skin')} stroke="#d19a7c" strokeWidth="1.2"/><path d="M160 216l9 5m-11-1 8 5" stroke="#d19a7c" strokeWidth="1" fill="none"/>
   </g>
   {seatId.startsWith('library-reading-') && <g transform="translate(125 197) rotate(8)"><path d="M0 0Q17 -8 30 0Q43 -8 59 -2L56 26Q42 21 30 29Q15 21 0 24Z" fill="#77528d" stroke="#5b3a69" strokeWidth="2"/><path d="M3 0Q17 -5 30 3Q43 -5 56 -2L54 21Q42 17 30 25Q17 18 3 22Z" fill="#fff5df" stroke="#c7aa88" strokeWidth="1.1"/><path d="M30 3v22M8 5l15 3m-15 3 15 3m-15 3 15 3m12-11 15-4m-15 10 15-4m-15 10 15-4" fill="none" stroke="#b6a58d" strokeWidth="1.1" strokeLinecap="round"/></g>}
   {/* Rounded head, two visible eyes, off-centre face opening for a three-quarter view. */}
   <g transform={cafe?"translate(0 -65)":undefined}>
   {girl?<>
    <path d="M43 97Q30 47 69 20Q113 -5 156 14Q194 27 200 75Q207 118 195 141L211 179Q182 206 133 199L61 193Q37 173 43 133Z" fill={f('hijab')} stroke={outline} strokeWidth="2"/>
    <path d="M92 58Q126 35 163 56Q193 70 194 105Q195 139 171 157Q151 174 119 158Q88 145 80 113Q73 84 92 58Z" fill={f('skin')}/>
    <path d="M77 91Q71 45 111 30Q153 15 182 52Q194 65 195 91Q176 49 147 48Q112 45 90 67Z" fill={h} stroke={outline} strokeWidth="1.6"/>
    <path d={`M79 120Q91 158 124 168Q164 185 195 146L${p.hijabModel==='khimar'?218:205} ${p.hijabModel==='khimar'?218:184}Q150 ${p.hijabModel==='square'?215:204} 79 189Q51 179 52 147Z`} fill={f('hijab')} stroke={outline} strokeWidth="1.8"/>
    <path d="M62 71Q66 35 104 23M70 162Q110 199 172 187" stroke={tint(h,-.18)} strokeWidth="1.5" fill="none" opacity=".75"/>
    {p.hijabModel==='pleated'&&[81,97,113,129].map(x=><path key={x} d={`M${x} 169l7 19`} fill="none" stroke={tint(h,-.22)}/>)}
   </>:<>
    <ellipse cx="64" cy="104" rx="14" ry="19" fill={f('skin')}/><path d="M63 55Q93 19 143 27Q196 32 203 84Q211 132 174 160Q137 179 96 155Q57 138 56 97Z" fill={f('skin')}/>
    <path d={p.hairStyle==='spiky'?'M54 92L43 52 65 55 66 24 90 33 112 7 132 29 155 12 171 31 190 22 205 65 200 87 179 70 158 81 140 69 116 83 93 71 74 96Z':p.hairStyle==='middle'?'M54 98Q40 42 78 22Q110 3 132 32Q164 6 188 32Q210 49 200 88Q168 87 132 51Q103 92 54 98Z':'M54 99Q38 49 74 22Q100 3 123 17Q147 4 172 19Q211 31 201 88Q185 82 178 68Q163 82 145 69Q129 82 114 70Q100 83 83 76L70 101Z'} fill="#25232a" stroke="#18161a" strokeWidth="2"/>
    {p.hairStyle==='curly'&&[0,1,2,3,4].map(i=><circle key={i} cx={73+i*26} cy={37+Math.abs(2-i)*5} r="20" fill="#25232a"/>)}<path d="M70 43Q107 17 151 30" fill="none" stroke="#67616b" opacity=".25" strokeWidth="4"/>
   </>}
   <ellipse cx="115" cy="103" rx="15" ry="10" fill="#fffaf4"/><ellipse cx="118" cy="103" rx="11" ry="11.8" fill="#111116"/><circle cx="114" cy="99" r="3.2" fill="white"/>
   <ellipse cx="174" cy="100" rx="12" ry="9" fill="#fffaf4"/><ellipse cx="177" cy="100" rx="9" ry="10.3" fill="#111116"/><circle cx="174" cy="96" r="2.8" fill="white"/>
   <ellipse cx="108" cy="125" rx="11" ry="6" fill="#ee8f91" opacity=".22"/><ellipse cx="180" cy="120" rx="8" ry="5" fill="#ee8f91" opacity=".22"/><ellipse cx="152" cy="123" rx="5" ry="3.4" fill="#e99b83" opacity=".7"/><path d="M141 137Q152 147 163 135" fill="none" stroke="#bd7774" strokeWidth="2.6"/>
   {family!=='bag'&&<g transform="translate(23 1) scale(.83 .87)"><AvatarAccessories accessory={p.accessory} color={p.accessoryColor} type={p.avatar}/></g>}
   </g>
  </g>
 </svg>;
}

const roomStyle=`
.room-chibi.v11-chibi{aspect-ratio:260/360;position:relative;display:block;width:100%;isolation:isolate}
.room-chibi.v11-chibi[data-seated="true"]{aspect-ratio:260/326;margin-top:0!important}
.v11-chibi .v11-avatar-motion{position:absolute;inset:0;z-index:2;transform-origin:50% 97%;filter:drop-shadow(0 2px 2px #402a1729)}
.v11-chibi .v11-shared-avatar,.v11-chibi .v11-shared-avatar .avatar-art{width:100%!important;height:100%!important;max-width:none!important;aspect-ratio:auto!important;transform:none!important;animation:none!important;overflow:visible!important}
.v11-chibi .v11-shared-avatar .avatar-svg,.v11-chibi .v11-direction-art{display:block;width:100%;height:100%;overflow:visible;filter:none!important}
.v11-chibi .v11-shared-avatar .avatar-trouser-left,.v11-chibi .v11-shared-avatar .avatar-trouser-right,.v11-chibi .v11-shared-avatar .avatar-shoe-left,.v11-chibi .v11-shared-avatar .avatar-shoe-right{opacity:1!important;transform:none!important}
.v11-chibi .chibi-shadow{bottom:0!important;width:45%;left:27.5%;opacity:.7}
.v11-chibi[data-moving="true"] .v11-avatar-motion{animation:v11-walk .32s ease-in-out infinite alternate}
.v11-chibi[data-moving="true"] .v11-leg{transform-box:fill-box;transform-origin:50% 0;animation:v11-step .32s ease-in-out infinite alternate}
.v11-chibi[data-moving="true"] .v11-leg-1{animation-direction:alternate-reverse}
@keyframes v11-walk{from{translate:0 0;rotate:-1.3deg}to{translate:0 -3%;rotate:1.3deg}}
@keyframes v11-step{from{rotate:-8deg}to{rotate:8deg}}
@media(prefers-reduced-motion:reduce){.v11-chibi *{animation:none!important}}
/* Only Plaza's seated characters use these anchors. No map/HUD selector changes. */
.room-page .scene-plaza .study-person:has(.plaza-seat-pose){transform:translate(-50%,-100%)!important;transition:none!important;min-width:0!important;max-width:none!important;}
.room-page .scene-plaza .study-person:has([data-plaza-seat="plaza-bench-left"]){left:22.1%!important;top:88.3%!important;width:15.2%!important;}
.room-page .scene-plaza .study-person:has([data-plaza-seat="plaza-bench-back"]){left:28.2%!important;top:57.7%!important;width:7.8%!important;}
.room-page .scene-plaza .study-person:has([data-plaza-seat="plaza-bench-right"]){left:72.4%!important;top:58.2%!important;width:7.8%!important;}
.room-page .scene-plaza .room-chibi.plaza-seat-pose{aspect-ratio:260/310!important;margin:0!important;}
.room-page .scene-plaza .plaza-seat-pose .chibi-shadow{display:none!important;}
.room-page .scene-plaza .plaza-seat-pose .v11-avatar-motion{filter:drop-shadow(0 1px 1px #492b2135);}
.room-page .scene-plaza .classroom-seat-hotspot[aria-label*="Bangku kiri"]{left:14.8%!important;top:73.2%!important;}
.room-page .scene-plaza .classroom-seat-hotspot[aria-label*="Bangku dekat gerbang"]{left:24.1%!important;top:53.5%!important;}
.room-page .scene-plaza .classroom-seat-hotspot[aria-label*="Bangku kanan"]{left:76.4%!important;top:54.8%!important;}
.room-page .scene-plaza .classroom-seat-hotspot.selected{opacity:.75;}

/* Cafe only: same drawn sitting pose as Plaza, mirrored across the table. */
.room-page .scene-cafe .study-person:has(.cafe-seat-pose){transform:translate(-50%,-100%)!important;transition:none!important;min-width:0!important;max-width:none!important;}
.room-page .scene-cafe .study-person:has([data-cafe-seat="cafe-seat-middle"]){width:14.3%!important;z-index:920!important;}
.room-page .scene-cafe .study-person:has([data-cafe-seat="cafe-seat-front"]){width:14.3%!important;z-index:920!important;}
.room-page .scene-cafe .study-person:has([data-cafe-seat="cafe-seat-back"]){width:9.5%!important;z-index:600!important;}
.room-page .scene-cafe .room-chibi.cafe-seat-pose{aspect-ratio:260/375!important;margin:0!important;}
.room-page .scene-cafe .cafe-seat-pose .v11-avatar-motion{filter:drop-shadow(0 1px 1px #492b2135);}
.room-page .scene-cafe .cafe-back-mask{z-index:650!important;clip-path:polygon(63.8% 58.2%,80.3% 58.2%,82.6% 61%,82.6% 62.6%,93% 62.6%,99% 70%,99% 100%,53% 100%,53% 70%,59% 63%,64.7% 62.6%,64.7% 60.6%);}
.room-page .scene-cafe .cafe-front-mask{z-index:1000!important;clip-path:polygon(67% 72.8%,82.5% 72.8%,85% 80.7%,85% 82.8%,83.3% 82.8%,83.2% 89.1%,67.6% 89.1%,67.6% 82.8%,65.8% 82.8%,65.8% 80.8%);}
.room-page .scene-cafe .study-move-pad,.room-page .chat-visible .scene-cafe .study-move-pad{right:43%!important;}
.room-page .scene-cafe .classroom-seat-hotspot.selected{opacity:.75;}


/* Home, library, garden: a true seated drawing with chair-specific scale. */
.room-page .destination-immersive-stage .study-person:has(.cozy-seat-pose){transform:translate(-50%,-100%)!important;transition:none!important;min-width:0!important;max-width:none!important;}
.room-page .room-chibi.cozy-seat-pose{aspect-ratio:260/340!important;margin:0!important;}
.room-page .cozy-seat-pose .chibi-shadow{display:none!important;}
.room-page .cozy-seat-pose .v11-avatar-motion{filter:drop-shadow(0 1px 1px #492b2135);}
.room-page .scene-home .study-person:has([data-cozy-seat="home-sofa-left"]){width:14.5%!important;}
.room-page .scene-home .study-person:has([data-cozy-seat="home-sofa-right"]){width:14.0%!important;}
.room-page .scene-home .classroom-seat-hotspot.selected{opacity:0!important;pointer-events:none;}
.room-page .scene-library .study-person:has([data-cozy-seat="library-reading-left"]){width:14.5%!important;}
.room-page .scene-library .study-person:has([data-cozy-seat="library-reading-chair"]){width:14.5%!important;}
.room-page .scene-library .classroom-seat-hotspot.selected{opacity:0!important;pointer-events:none;}
.room-page .scene-garden .study-person:has([data-cozy-seat="garden-bench-left"]){width:12.0%!important;}
.room-page .scene-garden .study-person:has([data-cozy-seat="garden-bench-right"]){width:12.0%!important;}
.room-page .scene-garden .classroom-seat-hotspot.selected{opacity:0!important;pointer-events:none;}
.room-page .scene-home .classroom-tools-bar{left:40%!important;bottom:7%!important;max-width:38%!important;}
.room-page .scene-garden .study-move-pad,.room-page .chat-visible .scene-garden .study-move-pad{right:3%!important;bottom:7%!important;}
.room-page .scene-library .classroom-tools-bar{left:2%!important;bottom:7%!important;}

`;
export default function RoomChibi({profile,position={},fallback}) {
 const facing=['front','left','right','back'].includes(position.facing)?position.facing:'front', seated=Boolean(position.seatId);
 const cafePose=seated&&cafeSeatIds.includes(position.seatId);
 if(cafePose) return <div className="room-chibi v11-chibi cafe-seat-pose" data-cafe-seat={position.seatId} data-seated="true" data-moving="false"><style>{roomStyle}</style><div className="v11-avatar-motion"><PlazaSeatedAvatar profile={profile} seatId={position.seatId}/></div></div>;
 const cozyPose=seated&&cozySeatIds.includes(position.seatId);
 if(cozyPose) return <div className="room-chibi v11-chibi cozy-seat-pose" data-cozy-seat={position.seatId} data-seated="true" data-moving="false"><style>{roomStyle}</style><div className="v11-avatar-motion"><PlazaSeatedAvatar profile={profile} seatId={position.seatId}/></div></div>;
 const plazaPose=seated&&plazaSeatIds.includes(position.seatId);
 if(plazaPose) return <div className="room-chibi v11-chibi plaza-seat-pose" data-plaza-seat={position.seatId} data-seated="true" data-moving="false"><style>{roomStyle}</style><div className="v11-avatar-motion"><PlazaSeatedAvatar profile={profile} seatId={position.seatId}/></div></div>;
 return <div className="room-chibi v11-chibi" data-facing={facing} data-seated={seated} data-moving={Boolean(position.moving&&!seated)}><style>{roomStyle}</style><span className="chibi-shadow"/><div className="v11-avatar-motion">{facing==='front'?cloneElement(fallback,{size:'v11-room-avatar',className:'v11-shared-avatar',seated}):<TurnedAvatar profile={profile} facing={facing} seated={seated}/>}</div></div>;
}
