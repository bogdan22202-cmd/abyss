'use strict';
/* ===== корпус, переборки и свет ламп из сборки брата (для сравнения в меню N) =====
   rib13 — плитка рамы давления (обшивка, переборки, иллюминатор); volume13 — конус света лампы с частицами.
   Код перенесён из его pressure13.js / volume13.js / lighting12.js почти без изменений. */
// Pressure frame, drawn once per profile. Keep the collision grid independent.
const ribs13=new Map()
function rib13(g,x,y,profile,n=0,vertical=false){
 const key=profile+':'+n
 let tile=ribs13.get(key)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=tile.height=120
  const c=tile.getContext('2d');c.scale(5,5)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const strip=(x,y,w,h,...colors)=>rect(x,y,w,h,G(c,0,y,0,y+h,...colors))
  const steel=['#0a1016','#728185','#434e51','#252d33','#10151a','#06090c']
  const rim=['#76858a','#36454a','#1e262c','#111a22','#0a0e12']
  const bolt=(x,y)=>{rect(x-.66,y-.66,1.32,1.46,'#030608');rect(x-.44,y-.54,.88,.88,'#65716e');rect(x-.3,y-.12,.6,.4,'#24282b')}
  strip(0,0,24,24,...steel)
  const inner=profile==='deck'
  strip(0,inner?2:1,24,inner?11:12,...rim)
  rect(.1,1,.5,12,'#080f13');rect(.65,1,.25,11,'#90938c66')
  strip(1.6,3,20.8,7.8,'#0a0e12','#202b31','#141d24','#485157')
  strip(2,3.5,20,6.9,'#38454b','#232d33','#151f25')
  if(n===2||n===5){
   for(let k=0;k<4;k++)strip(5,4.4+k*1.3,14,1.05,'#080c0f','#060b10','#5d6668')
  }else if(n===3){
   rect(4,5,10,.6,'#9ba49b66');rect(4,6.3,6,.42,'#9ba49b55')
   for(let a=0;a<3;a++)rect(15+a*1.6,5,1,3,'#ad7d3a')
  }
  for(const a of [2.8,21.3])for(const b of [4.6,9.3])bolt(a,b)
  strip(0,11.6,24,2.1,...steel)
  rect(0,13.7,24,8.7,'#030608')
  strip(0,14.3,24,2.4,'#291218','#bd4938','#672120','#1b0b11')
  strip(0,17,24,2.1,'#26333a','#64a5b7','#244659','#0d1e29')
  strip(0,19.35,24,1.9,...steel)
  for(const a of [1,12]){
   rect(a,13.2,1.8,8.8,'#080d10')
   rect(a+.25,13.2,.95,8.6,G(c,a,0,a+1.4,0,'#161b1d','#748083','#222728'))
  }
  strip(0,21.4,24,2.6,...steel)
  if(profile==='armor')strip(0,12,24,9,'#4e5a5e','#2b343a','#1e252c','#090d13')
  if(n===4||profile==='armor'){
   strip(4,11,16,10,...rim);strip(5,12,14,8,...steel)
   for(const a of [6.3,17.7])bolt(a,15.8)
  }
  if(profile==='view'){
   function cut(w,h,r,fill){
    c.fillStyle=fill;c.beginPath()
    const a=12-w/2,b=12-h/2
    c.moveTo(a+r,b);for(const [sx,sy] of [[a+w-r,b],[a+w,b+r],[a+w,b+h-r],[a+w-r,b+h],[a+r,b+h],[a,b+h-r],[a,b+r]])c.lineTo(sx,sy)
    c.closePath();c.fill()
   }
   cut(24,24,3,'#040709')
   cut(23,23,3,G(c,0,1,0,23,'#a2acaa','#434c50','#252d33','#10191e','#515b5d'))
   cut(20,20,2,'#0a0e10')
   cut(18,18,1.8,G(c,0,3,0,21,'#03060a','#12252f','#62777b'))
   cut(16,16,1.5,G(c,6,4,16,20,'#040c14','#123748','#0e222d','#070e16'))
   c.save();c.clip()
   for(let j=0;j<3;j++){
    c.fillStyle=['#92ecff20','#acecff0c','#cefaff12'][j]
    c.beginPath();c.moveTo(7+j*5,6);c.lineTo(10+j*5,6);c.lineTo(3+j*5,18);c.lineTo(j*5,18);c.fill()
   }
   rect(4,4.5,16,1.6,'#03080c99');rect(5,19,14,.36,'#7edadcc9')
   c.restore()
   for(const a of [3,8,16,21])for(const b of [2.5,21.5])bolt(a,b)
   for(const a of [1.4,22.6])bolt(a,12)
  }
  let seed=100+n
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<80;j++)rect(rand()*24,rand()*24,.2+rand()*1.8,.16,rand()>.5?'#d4dfcd21':'#00000044')
  const im=c.getImageData(0,0,120,120),d=im.data
  for(let i=0;i<d.length;i+=4){
   const v=(rand()-.5)*Math.min(24,d[i+1]*.44);for(let k=0;k<3;k++)d[i+k]+=v
  }
  c.putImageData(im,0,0);ribs13.set(key,tile)
 }
 g.save();g.translate(x+T/2,y+T/2);if(vertical)g.rotate(Math.PI/2)
 g.drawImage(tile,-T/2,-T/2,T,T);g.restore()
}
const lampTextures=new Map()
function radiance12(x,y,rx,ry,color,strength){
 if(strength<=0)return
 let tex=lampTextures.get(color)
 if(!tex){
  tex=document.createElement('canvas');tex.width=tex.height=192
  const c=tex.getContext('2d'),q=c.createRadialGradient(96,96,0,96,96,96)
  for(const [r,a] of [[0,'ff'],[.15,'c8'],[.4,'65'],[.72,'18'],[1,'00']])q.addColorStop(r,color+a)
  c.fillStyle=q;c.fillRect(0,0,192,192);lampTextures.set(color,tex)
 }
 X.globalAlpha=Math.min(1,strength)
 X.drawImage(tex,x-rx,y-ry,2*rx,2*ry)
}
function ceilingPower(i,t,pw){
 return Math.min(1,pw*1.16)*(.96+.025*Math.sin(t*5.3+i*23)-Math.max(0,.75-pw)*Math.pow(Math.max(0,Math.cos(i*13+t*4)),10))
}
const beams13=new Map()
function beamAll13(){return[...new Set([brass13,med13,hazard13,...Object.values(zone13)])]}
function beam13(rgb){
 if(beams13.has(rgb))return beams13.get(rgb)
 const c=document.createElement('canvas');c.width=160;c.height=144
 const g=c.getContext('2d'),img=g.createImageData(c.width,c.height)
 const color=[1,3,5].map(i=>parseInt(rgb.slice(i,i+2),16))
 // v202: конус симметричен — считается половина, а затухание по глубине общее для всей строки. Картинка та же, втрое быстрее
 const Zq=[],Zt=[]
 for(let y=0;y<c.height;y++){
  const h=(y+.5)/c.height,r=.115+h*.84,rr2=r*r,hh=.15+h*h,fade=23*(1-h**4)
  for(let j=0;j<16;j++){const z=(j+.5)/8-1;Zq[j]=z*z;Zt[j]=Math.exp(-.65*(z+1)-1.1*h)}
  for(let x=0;x<80;x++){
   const u=(x+.5)/80-1,uu=u*u
   let sum=0
   for(let j=0;j<16;j++){const d=(uu+Zq[j])/rr2;if(d<1)sum+=Zt[j]*(1-d)**1.65/(hh+Zq[j]+uu)}
   const a=Math.min(252,sum*fade*(.935+.065*Math.cos(32*u/r)))
   for(const xx of [x,159-x]){const idx=4*(xx+y*c.width);for(let i=0;i<3;i++)img.data[idx+i]=color[i];img.data[idx+3]=a}
  }
 }
 g.putImageData(img,0,0);beams13.set(rgb,c);return c
}
const med13='#97eaff',brass13='#ffbc72',hazard13='#ff3824',green13='#83ffbf'
const zone13={med:med13,clinic:med13,ward:med13,board:'#8be9ca',sci:green13,air:green13,atomic:green13,
 hall:med13,watch:med13,bridge:med13,control:med13,lock:med13,repair:'#ff8844',motor:'#ff703e',
 shaft:'#83b5ee',brig:med13,security:hazard13,dock:'#ff7040',trunk:med13}
function shadow13(g,x,y,px,py,feet,w,a){
 const dx=px-x,dy=py-y
 if(dy<6||Math.abs(dx)>dy*1.25+16)return
 const project=(feet-y)/dy,delta=dx*(project-1)
 g.save();g.globalCompositeOperation='source-over'
 g.globalAlpha=Math.min(.48,a*.47)
 g.translate(px,py);g.transform(1,0,delta/(feet-py),1,0,0)
 const shade=g.createLinearGradient(-w,0,w,0)
 ;['#02050a00','#02050a99','#02050a','#02050a99','#02050a00'].forEach((v,i)=>shade.addColorStop(i*.25,v))
 g.fillStyle=shade;g.beginPath();g.moveTo(-w*.34,0);g.quadraticCurveTo(0,-6,w*.34,0)
 g.lineTo(w,feet-py);g.lineTo(-w,feet-py);g.fill();g.restore()
}
// точки света: центр стекла светильников Codex (LAMP_ART в art.js, r.fixtures строит buildArt) — v140
function fixPt13(k,x,top){const a=LAMP_ART[k];return[x,top+(k==='lampCage'?5:1)+a.height*a.cy]}
function lampPts13(i){const r=ROOMS[i];if(!r||!r.fixtures||typeof LAMP_ART==='undefined')return null;return r.fixtures.filter(f=>LAMP_ART[f.k]).map(f=>fixPt13(f.k,f.x,r.top))}
// станция: та же лампа, что ставит stRoom в station.js (вид и доля ширины оттуда же)
function stLamp13(s){if(typeof LAMP_ART==='undefined'||s.k==='shaft')return null;const w=s.x1-s.x0;
 const k=['dock','yard','mine','gen'].includes(s.k)?'lampStrip':['ward','med','quarters'].includes(s.k)?'lampDome':'lampCage';if(w<LAMP_ART[k].w)return null;
 const off=({board:.45,shop:.66,med:.68,bar:.74,crew:.56,hall:.5,dock:.39})[s.k]||.5;return fixPt13(k,s.x0+w*off,s.y0)}
// конусы под лампами помещений станции (рисуется поверх буфера станции)
function stCones13(st,t,sIn){if(typeof CMP!=='undefined'&&CMP.st!=='bro')return;
 for(const s of st.secs){const q=stLamp13(s);if(!q)continue;const h=s.fl-s.y0;if(h<=64||sIn&&!sIn(s.x0,s.x1,s.y0,s.fl))continue;
  // как на лодке: помещение в полутени, под лампой вырезан светлый конус (тень строится один раз)
  const w=s.x1-s.x0;if(!s._sh||s._sh.w!==w){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);const g=c.getContext('2d');
   g.fillStyle='rgba(2,5,10,.5)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';const mx=q[0]-s.x0,ly=q[1]-s.y0,fl=h-3,sp=(fl-ly)*.79;
   const gr=g.createLinearGradient(0,ly,0,fl);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.beginPath();g.moveTo(mx-9,ly);g.lineTo(mx+9,ly);g.lineTo(mx+sp,fl);g.lineTo(mx-sp,fl);g.closePath();g.fill();
   const pool=g.createRadialGradient(mx,fl,0,mx,fl,sp*.9);pool.addColorStop(0,'rgba(0,0,0,.5)');pool.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=pool;g.fillRect(0,0,w,h);s._sh=c;c.w=w}
  X.drawImage(s._sh,s.x0,s.y0,w,h);
  volume13({x:s.x0,y:s.y0,w,h,id:s.k,visible:true,lights:[],fix:[q]},t,[],st.dead?0:1,0)}}
// заготовки света: полутень комнаты и лампы при полной яркости. Поля LPX/LPY — отсвет на балках за краем комнаты
const LPX=38,LPY=16,dims13=new Map(),bakes13=new Map()
function onCanvas13(cw,ch,f){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(cw));c.height=Math.max(1,Math.ceil(ch));const keep=X;X=c.getContext('2d');X.scale(c.width/cw,c.height/ch);try{f()}finally{X=keep}return c}
function bakeDim13(w,h,fl){const k=w+'|'+h+'|'+fl;let c=dims13.get(k);if(c)return c
 if(dims13.size>80)dims13.clear()
 c=onCanvas13(w,h,()=>{
  const ao=X.createLinearGradient(0,0,w,0)
  for(const [v,c] of [[0,'#020711bb'],[.1,'#04091444'],[.28,'#03071308'],[.73,'#03071308'],[.91,'#04091455'],[1,'#020711ce']])ao.addColorStop(v,c)
  X.fillStyle=ao;X.fillRect(0,0,w,h)
  const top=X.createLinearGradient(0,0,0,fl)
  top.addColorStop(0,'#00030bd9');top.addColorStop(.21,'#04062008');top.addColorStop(.73,'#00010900');top.addColorStop(1,'#03060c82')
  X.fillStyle=top;X.fillRect(0,0,w,h)})
 dims13.set(k,c);return c}
function bakeLight13(x,y,w,h,floor,low,smoke,L){
 const k=w+'|'+h+'|'+low+'|'+smoke+'|'+(floor-y)+L.map(l=>'|'+(l[0]-x).toFixed(1)+','+(l[1]-y).toFixed(1)+','+l[2]+','+(l[4]||0)+','+(l[5]?1:0)).join('')
 let c=bakes13.get(k);if(c)return c
 if(bakes13.size>120)bakes13.clear()
 c=onCanvas13(w+2*LPX,h+2*LPY,()=>{
  X.translate(LPX-x,LPY-y);X.globalCompositeOperation='screen'
  X.save();X.beginPath();X.rect(x,y,w,h);X.clip()
  for(const [lx,ly,col,,tilt,bar] of L){
   const depth=floor-ly,span=depth*(bar?.98:.79)
   X.save();X.translate(lx,ly);X.transform(1,0,tilt||0,1,0,0)
   X.globalAlpha=Math.min(1,.58+smoke*.65)
   X.drawImage(beam13(col),-span,0,2*span,depth)
   radiance12(0,depth*.63,span*.84,depth*.68,col,.13)
   radiance12(0,depth-1,span*.58,4,col,.32)
   radiance12(0,depth-1,span*.47,.78,col,.62)
   X.restore()
   radiance12(lx,ly,bar?37:19,bar?13:12,col,.61)
   radiance12(lx,ly,bar?51:22,1.8,col,.46)
  }
  X.restore()
  // отсвет на балках и кабельных лотках
  for(const [lx,ly,col] of L){radiance12(lx,y+1,34,8,col,.17);radiance12(lx,floor+5,31,9,col,.14)}})
 bakes13.set(k,c);return c}
function volume13(p,t,people,power,smoke=0){
 if(!p.visible||!p.lights)return
 const {x,y,w,h,id}=p,base=zone13[id]||brass13
 const ship=p.room!=null,low=h<60,alarm=!power,mid=x+w*.5
 const floor=y+h-3
 const lights=[]
 if(alarm){
  if(!ship||low)return
  lights.push([x+w-14,y+14,hazard13,.18+.72*(.5+.5*Math.sin(t*3+p.room)),.15])
 }else{
  // конус из каждого светильника отсека; нет светильника — нет конуса (v140)
  const pts=p.fix||(ship?lampPts13(p.room):null)||(ship?[[mid,y+16]]:[])
  if(ship&&!low)for(const [fx,fy] of pts)lights.push([fx,fy,base,ceilingPower(p.room,t,power)*(pts.length>1?.85:1),0])
  if(!ship&&h>64)for(const [fx,fy] of pts)lights.push([fx,fy,base,.92+.04*Math.sin(t*2+fx),0])
  for(const L of p.lights){
   if(!['d','c','w','r'].includes(L.k))continue
   const color=L.k==='r'?hazard13:L.k==='c'?med13:L.k==='d'?brass13:base
   lights.push([L.x,L.y,color,brightness12(t,L,power)*(L.k==='w'?.52:.76),L.k==='d'?-.22:0])
  }
 }
 // v195: свет собирается один раз в картинку (bakeLight13), в кадре — одно рисование на группу ламп с общей яркостью.
 // Яркость входит множителем, поэтому мерцание сохраняется. С дымом конус гуще — своя картинка на каждую ступень дыма
 X.drawImage(bakeDim13(w,h,floor-y),x,y,w,h)
 const sm=Math.round(smoke*8)/8,groups=new Map()
 for(const L of lights){if(floor-L[1]<6)continue;const k=L[3].toFixed(3);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(L)}
 for(const G of groups.values()){
  X.globalCompositeOperation='screen';X.globalAlpha=Math.max(0,Math.min(1,G[0][3]))
  X.drawImage(bakeLight13(x,y,w,h,floor,low,sm,G),x-LPX,y-LPY,w+2*LPX,h+2*LPY)
 }
 X.globalAlpha=1;X.globalCompositeOperation='source-over'
 // пылинки мельче точки экрана не рисуем
 if(!low&&cam.z>.8&&dpr*cam.z>1.4){
  X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.globalCompositeOperation='screen'
  for(const [lx,ly,col,a,tilt,bar] of lights){
   const depth=floor-ly
   if(depth<6)continue
   const span=depth*(bar?.98:.79)
   X.save();X.translate(lx,ly);X.transform(1,0,tilt,1,0,0);X.fillStyle=col
   for(let j=0;j<14;j++){
    const seed=lx*.73+ly+31*j,dy=((seed*.131+t*(.026+.011*Math.sin(seed)))%1+1)%1
    const dx=.49*Math.sin(seed*9.7+Math.sin(t*.45+j)*.25)
    X.globalAlpha=a*(.28+.24*Math.sin(t*1.8+seed))*Math.sin(dy*Math.PI)
    X.fillRect(dx*span*(dy+.1),dy*depth,.44,.62)
   }
   X.restore()
  }
  X.restore()
 }
 if(!low&&people.length)for(const [lx,ly,,a] of lights)if(a>.55&&floor-ly>=6)for(const c of people){
  if(c.out||c.dead||c.x<x||c.x>x+w||Math.abs(c.y-floor)>7)continue
  X.save();X.beginPath();X.rect(x,y,w,h);X.clip();shadow13(X,lx,ly,c.x,c.y-44,floor,15,a);X.restore()
 }
 p.front13=lights
}
function mist13(p,t){
 if(!p.visible||!p.front13)return
 X.save();X.beginPath();X.rect(p.x,p.y,p.w,p.h);X.clip()
 X.globalCompositeOperation='screen'
 for(const [lx,ly,col,a,tilt] of p.front13){
  const h=p.y+p.h-ly
  if(h<8)continue
  radiance12(lx+h*tilt*.35,ly+h*.37,h*.42,h*.61,col,a*(.058+.013*Math.cos(t*2+lx)))
 }
 X.restore()
}
