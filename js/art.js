'use strict';
/* ===== статичная графика лодки (рисуется один раз в буфер) ===== */
let INT=null,EXT=null;const EXM=80;
// v195: заготовки лодки и станции рисуются в той чёткости, которую покажет экран (раньше всегда 2×: 4168 точек в ширину).
// Холст шире 4096 многие телефоны не держат в видеопамяти и заново передают в каждом кадре
let ASC_MADE=0;
function artNeed(){return Math.max(1,Math.min(2,Math.ceil(dpr*Math.max(.8,Math.min(2,Math.min(W,H*1.25)/(13*T)))*1.15*4)/4))}
function artScale(w){const n=artNeed();ASC_MADE=ASC_MADE?Math.min(ASC_MADE,n):n;return Math.min(n,4096/w)}
// догрузилась картинка: заготовки обновляются один раз, когда всё пришло, а до тех пор показываются прежние
let artT=0;
function artDirty(){clearTimeout(artT);artT=setTimeout(()=>{if(typeof STILL!=='undefined'){STILL.clear();STLAST.clear()}INT=null;EXT=null;if(typeof STBUF!=='undefined')STBUF=null;ASC_MADE=0;if(typeof S!=='undefined'&&S)S.wires=null},250)}

function sr(n){const v=Math.sin(n*91.73+17.1)*43758.5453;return v-Math.floor(v)}
function G(g,x0,y0,x1,y1,...c){const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q}
function rivet(g,x,y,r){r=r||1.3;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x+.6,y+.6,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x-.2,y-.2,r*.8,0,7);g.fill()}
function pipe(g,x0,y0,x1,y1,w,col){g.lineCap='butt';g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=w+2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
 const hz=y0===y1;g.strokeStyle=hz?G(g,0,y0-w/2,0,y0+w/2,shadeA(col,1.4),col,shadeA(col,.6)):G(g,x0-w/2,0,x0+w/2,0,shadeA(col,1.4),col,shadeA(col,.6));g.lineWidth=w;g.stroke();
 const L=hyp(x1-x0,y1-y0);for(let s=18;s<L-6;s+=46){const fx=x0+(x1-x0)*s/L,fy=y0+(y1-y0)*s/L;g.fillStyle=shadeA(col,.7);if(hz)g.fillRect(fx-2,fy-w/2-1.5,4,w+3);else g.fillRect(fx-w/2-1.5,fy-2,w+3,4)}}
function shadeA(c,k){const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(v*k),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
const THEME=r=>({0:['#4a5a60','#33424a'],1:['#5a5048','#433a34'],2:['#4c5a60','#36444a'],3:['#4a5444','#363e32'],4:['#3e4c5e','#2c3848'],5:['#4e5048','#383a34'],6:['#485248','#323a32'],7:['#3e484c','#2c3438'],8:['#465a5c','#324244'],9:['#c8d4d8','#9aa8ae'],11:['#4c4a44','#36342f'],13:['#46525a','#323c42'],14:['#46525a','#323c42'],15:['#544c40','#3c362e'],16:['#4e4a42','#38352f'],17:['#4e4a42','#38352f'],18:['#3e4450','#2c3039'],19:['#5a4a3e','#42362c'],20:['#4a4a3c','#33332a'],21:['#3e4450','#2a2e36'],22:['#5a5450','#3a3632']}[r]||['#4a5a60','#33424a']);
function stencil(g,txt,x,y,sz,col){g.save();g.font=`700 ${sz}px Oswald,Inter,sans-serif`;g.fillStyle=col||'rgba(255,255,255,.07)';g.fillText(txt,x,y);g.restore()}
function paintRoom(g,i,r){g.save();g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();PROPI=i;paintRoom0(g,typeof roomSi==='function'?roomSi(i):i,r);g.restore()}
let PROPI=-1;
// фоновый декор, который игрок ставит сам (D.dc [ключ, отсек, x]). Боковая проекция; x — середина, fl — пол
function pipeDecor(name,icon,file,height=36){
 return {n:name,i:icon,w:36,f(g,x,fl){
  if(!shipFixture(g,file,x-18,fl-18-height/2,36,height)){
   pipe(g,x-18,fl-18,x+18,fl-18,7,'#4a6a8a');
  }
 }};
}
function wallDecor(n,i,sprite,w,height){
 return {n,i,sprite,w,height,f(g,x,fl,wy){
  g.fillStyle='#263940';g.fillRect(x-w/2,wy,w,height);
  g.textAlign='center';g.textBaseline='middle';g.font='18px sans-serif';
  g.fillStyle='#eac888';g.fillText(i,x,wy+height/2)
 }}
}
// Позиции относятся к текущей раскладке. Перестраиваются вместе с интерьером.
const LAMP_ART={
 lampCage:{n:'Фонарь в сетке',i:'☀',w:16,height:28,file:'lamp-cage',cy:.62},
 lampDome:{n:'Потолочный плафон',i:'◉',w:30,height:18,file:'lamp-dome',cy:.5},
 lampStrip:{n:'Промышленный светильник',i:'▤',w:38,height:19,file:'lamp-strip',cy:.57}
};
function lampFixture(g,k,x,top,on,color='#ffe7ad'){
 const a=LAMP_ART[k],w=a.w,h=a.height,y=top+(k==='lampCage'?5:1),cy=y+h*a.cy;
 g.save();
 if(!shipFixture(g,a.file,x-w/2,y,w,h)){
  g.fillStyle='#202d31';g.fillRect(x-w/2,y,w,h)
 }
 const rx=w*(k==='lampCage'?.25:.37),ry=h*(k==='lampStrip'?.18:.26);
 if(on){
  const glow=g.createRadialGradient(x,cy,0,x,cy,w+20);
  glow.addColorStop(0,color+'55');glow.addColorStop(1,color+'00');
  g.globalCompositeOperation='lighter';g.fillStyle=glow;
  g.fillRect(x-w-20,cy-w-20,w*2+40,w*2+40)
 }
 if(on)g.globalCompositeOperation='screen';
 g.fillStyle=on?color+'66':'#081322aa';
 g.beginPath();g.roundRect(x-rx,cy-ry,2*rx,2*ry,Math.min(rx,ry)*.7);g.fill();
 g.restore()
}
// Сдвигаем светильник к ближайшему свободному месту на потолке.
function lampSlot(r,k,x,others=[]){
 const a=LAMP_ART[k],half=a.w/2,lo=r.L+half,hi=r.R-half;
 const stops=others.map(q=>[q.x,LAMP_ART[q.k].w/2+half+2]);
 if(typeof ventXY==='function'){
  const [vx,vy]=ventXY(r);
  if(vy-11<r.top+a.height+(k==='lampCage'?5:1))stops.push([vx,half+14])
 }
 const points=[clamp(x,lo,hi),...stops.flatMap(([cx,d])=>[cx-d,cx+d])];
 return points.filter(p=>p>=lo&&p<=hi&&stops.every(([cx,d])=>Math.abs(p-cx)>=d-.001))
  .sort((p,q)=>Math.abs(p-x)-Math.abs(q-x))[0]
}
function roomLamps(r,i,D){
 const list=[];
 for(const [k,ri,x] of D?.dc||[])if(ri===i&&Object.hasOwn(LAMP_ART,k))list.push({k,x});
 if(!list.length&&!r.bal&&!D?.np?.includes(i)&&!D?.blank){
  for(const k of [r.n==='Машинное'?'lampStrip':'lampDome','lampCage']){
   const x=lampSlot(r,k,r.cx);
   if(x!==undefined){list.push({k,x});break}
  }
 }
 return list
}
function drawRoomLamps(g,r,lit){
 if(!r.fixtures?.length)return;
 g.save();g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();
 for(const a of r.fixtures)lampFixture(g,a.k,a.x,r.top,lit,zone13[CMP_ZONE[r.n]]||brass13);
 g.restore()
}
const DECO={
 ...LAMP_ART,
 cableLoop:{n:'Провода под корпусом',i:'∪',w:24,height:22,sprite:'cable-loop'},
 intercom:wallDecor('Переговорный аппарат','☎','intercom',26,33),
 hoseReel:wallDecor('Катушка со шлангом','🌀','hose-reel',32,34),
 firstAid:wallDecor('Аптечка (декор)','✚','first-aid',26,28),
 pipeStraight:pipeDecor('Прямая труба','━','straight-pipe',13),
 pipeCross:pipeDecor('Крестовина','╋','pipe-cross'),
 pipeElbow:pipeDecor('Угол','┓','pipe-elbow-left-down'),
 pipeTee:pipeDecor('Тройник','┳','pipe-tee-left-right-down'),
 bunk:{n:'Койка',i:'🛏',w:48,f:(g,x,fl,wy)=>bunk(g,x-24,fl,48,'#5a6a8a')},
 medcot:{n:'Медицинская койка',i:'✚',w:70,f:(g,x,fl)=>{if(shipFixture(g,'medical-cot',x-35,fl-57,70,57))return;g.fillStyle='#e8eef0';g.fillRect(x-32,fl-20,64,6);g.fillStyle='#8a9aa0';g.fillRect(x-30,fl-14,3,14);g.fillRect(x+27,fl-14,3,14);g.fillStyle='#c8d8e0';g.fillRect(x-32,fl-26,16,6)}},
 crates:{n:'Ящики',i:'📦',w:26,f:(g,x,fl)=>{crate(g,x-12,fl,24,20,'#7a6a4a');crate(g,x-9,fl-20,18,14,'#6a5a3a')}},
 barrel:{n:'Бочка',i:'🛢',w:16,f:(g,x,fl)=>barrel(g,x,fl,'#4a6a9a')},
 table:{n:'Стол',i:'🪑',w:44,f:(g,x,fl)=>{g.fillStyle='#4a3a2c';g.fillRect(x-22,fl-20,44,4);g.fillStyle='#2e241a';g.fillRect(x-19,fl-16,3,16);g.fillRect(x+16,fl-16,3,16);g.fillStyle='#e8e0c8';g.fillRect(x-14,fl-24,14,4);g.fillStyle='#7a8a90';g.fillRect(x+6,fl-27,4,7)}},
 shelf:{sprite:'bookshelf',height:36,n:'Полка с книгами',i:'📚',w:40,f:(g,x,fl,wy)=>{g.fillStyle='#3a2a1e';g.fillRect(x-20,wy,40,28);for(let k=0;k<2;k++)for(let s=0;s<7;s++){g.fillStyle=['#8a3a2a','#2a4a6a','#4a6a3a','#6a5a2a'][(k+s)%4];g.fillRect(x-18+s*5.5,wy+3+k*13,4,10)}}},
 tanks:{n:'Баллоны',i:'🧯',w:44,f:(g,x,fl)=>{for(let k=0;k<3;k++){const sx=x-16+k*16;if(shipFixture(g,'cylinder',sx-7,fl-49,14,49))continue;g.fillStyle=G(g,sx-6,0,sx+6,0,'#3a6a9a','#6aa0d0','#2a5a8a');g.beginPath();g.roundRect(sx-6,fl-44,12,44,5);g.fill();g.fillStyle='#ddd';g.fillRect(sx-3,fl-49,6,5)}}},
 pipes:{n:'Трубы',i:'〰',w:30,f:(g,x,fl,wy,top)=>{pipe(g,x-10,top+2,x-10,fl,8,'#7a6a4a');pipe(g,x+10,top+2,x+10,fl,6,'#5a7480')}},
 gauges:{n:'Манометры',i:'⏲',w:52,f:(g,x,fl,wy)=>{for(let k=0;k<3;k++){const cx=x-18+k*18,cy=wy+12;g.fillStyle='#ddd';g.beginPath();g.arc(cx,cy,6,0,7);g.fill();g.strokeStyle='#333';g.lineWidth=1;g.stroke();g.strokeStyle='#c33';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+4*Math.cos(k*1.3-2),cy+4*Math.sin(k*1.3-2));g.stroke()}}},
 board:{sprite:'schematic',height:28,n:'Доска со схемой',i:'🗒',w:32,f:(g,x,fl,wy)=>{g.fillStyle='#1e2a24';g.fillRect(x-15,wy,30,22);g.strokeStyle='#6a5a3a';g.lineWidth=2;g.strokeRect(x-15,wy,30,22);g.strokeStyle='rgba(230,230,210,.6)';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-11,wy+5+k*4.5);g.lineTo(x-3+(k*7)%12,wy+5+k*4.5);g.stroke()}}},
 vent:{sprite:'air-vent',height:23,n:'Вентиляция',i:'▤',w:30,f:(g,x,fl,wy)=>{g.fillStyle='#2a3034';g.fillRect(x-14,wy,28,16);g.strokeStyle='#6a767c';g.lineWidth=1.5;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-11,wy+3+k*3.5);g.lineTo(x+11,wy+3+k*3.5);g.stroke()}}},
 sign:{n:'Знак «Опасно»',i:'⚠',w:56,f:(g,x,fl,wy)=>{stencil(g,'⚠ ОПАСНО',x-28,wy+10,9,'rgba(255,200,60,.55)');g.fillStyle='#c9a227';for(let k=0;k<4;k++)g.fillRect(x-28+k*14,wy+14,7,3)}},
 lamp:{n:'Лампа',i:'💡',w:22,f:(g,x,fl,wy,top)=>{g.strokeStyle='#3a4448';g.lineWidth=1.5;g.beginPath();g.moveTo(x,top);g.lineTo(x,top+14);g.stroke();g.fillStyle='#4a5a60';g.beginPath();g.moveTo(x-10,top+22);g.lineTo(x-4,top+14);g.lineTo(x+4,top+14);g.lineTo(x+10,top+22);g.closePath();g.fill();g.fillStyle='rgba(255,236,180,.9)';g.fillRect(x-6,top+21,12,2)}}};
function decoDraw(g,k,x,r){const q=DECO[k];if(!q)return;const fl=r.floor-8,wy=Math.max(r.top+6,Math.min(r.top+30,fl-40));g.save();g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();try{
 if(Object.hasOwn(LAMP_ART,k))lampFixture(g,k,x,r.top,true);
 else if(!q.sprite||!shipFixture(g,q.sprite,x-q.w/2,wy,q.w,q.height))q.f(g,x,fl,wy,r.top)
}finally{g.restore()}}
function decoPaint(g){
 for(const p of S.pfs||[])pfDraw(g,p.L,p.R,p.y,0);
 for(const q of shipDecor(shipD())){
  const [k,i,x,,h]=q,r=ROOMS[i];
  if(!r||r.bal)continue;
  if(isTray(k)){drawCableTray(g,q,r);continue}
  if(k!=='cableLoop'&&DECO[k]&&!Object.hasOwn(LAMP_ART,k))decoDraw(g,k,x,h&&pfAt(S.pfs,i,x,h)?{...r,floor:pfFloor(r,h)}:r)
 }
}
function paintRoom0(g,i,r){const x0=r.L,y0=r.top,w=r.wd*T,h=r.ht*T,th=({5:['#7c8078','#5e655e'],6:['#a0aa9a','#71836e'],8:['#9aa8a3','#687f79'],13:['#8b9790','#61746d'],14:['#8b9790','#61746d'],15:['#a19986','#78715f'],21:['#919785','#687461']}[i]||THEME(i)),fl=r.floor;
 if(r.bal){g.fillStyle=G(g,0,y0,0,fl,'#1a2a2e','#0e171a');g.fillRect(x0,y0,w,h);for(let x=x0+12;x<x0+w;x+=T*1.5){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y0,5,h);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x,y0,1.5,h)}
  for(let k=0;k<w/14;k++){const x=x0+sr(i*50+k)*w;g.fillStyle=`rgba(120,70,30,${.08+sr(k+i)*.15})`;g.fillRect(x,y0+sr(k*3+i)*h*.6,2,10+sr(k)*h*.4)}stencil(g,'БАЛЛАСТ',x0+8,fl-8,16,'rgba(255,200,80,.12)');return}
 // стена-панели
 g.fillStyle=G(g,0,y0,0,fl,th[0],th[1]);g.fillRect(x0,y0,w,h);
 if(typeof paintedWall==='function')paintedWall(g,r,i);
 const pw=T*2;for(let x=x0,k=0;x<x0+w;x+=pw,k++){const px=x+1,pw2=Math.min(pw,x0+w-x)-2;g.fillStyle='rgba(255,255,255,.06)';g.fillRect(px,y0+16,pw2,1.2);g.fillRect(px,y0+16,1.2,h-26);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(px+pw2-1.2,y0+16,1.2,h-26);g.fillRect(px,fl-10,pw2,1.2);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(px,y0+16+(h-26)*.55,pw2,1.5);
  for(const[a,b]of[[px+3,y0+19],[px+pw2-3,y0+19],[px+3,fl-13],[px+pw2-3,fl-13]])rivet(g,a,b,1.1);
  const v=sr(i*31+k);if(v<.2&&i!==9){g.fillStyle='rgba(0,0,0,.4)';for(let s=0;s<4;s++)g.fillRect(px+8,y0+30+s*4,pw2-16,2)}
  if(v>.85){g.fillStyle=`rgba(90,50,20,${.12+sr(k)*.1})`;g.fillRect(px+sr(k*7)*pw2,y0+20,2,h*.5)}}
 // потолок и балка
 g.fillStyle=G(g,0,y0,0,y0+14,'#2a3236','#3e4a50');g.fillRect(x0,y0,w,14);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0,y0+13,w,1);
 for(let x=x0+10;x<x0+w;x+=T*3){g.fillStyle='#252c30';g.fillRect(x,y0+12,6,6)}
 // трубы
 if(i!==9&&i!==19)pipe(g,x0,y0+19,x0+w,y0+19,5,i===6||i===5?'#8a6a3a':'#5a7480');
 if([5,6,8,13,14].includes(i))pipe(g,x0,y0+27,x0+w,y0+27,4,'#a04a3a');
 if([5,8,13,14,11].includes(i)){pipe(g,x0+w-30,y0+20,x0+w-30,fl-6,5,'#5a7480');g.fillStyle='#b8402a';g.beginPath();g.arc(x0+w-30,y0+h*.55,6,0,7);g.fill();g.strokeStyle='#5a1a10';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(x0+w-36,y0+h*.55);g.lineTo(x0+w-24,y0+h*.55);g.moveTo(x0+w-30,y0+h*.55-6);g.lineTo(x0+w-30,y0+h*.55+6);g.stroke()}
 // кабель-канал
 g.strokeStyle='rgba(20,20,20,.6)';g.lineWidth=2;g.beginPath();g.moveTo(x0,y0+33);for(let x=x0;x<=x0+w;x+=20)g.quadraticCurveTo(x+10,y0+36,x+20,y0+33);g.stroke();
 // пол: решётка + плинтус
 g.fillStyle='#2a2e30';g.fillRect(x0,fl-8,w,8);g.fillStyle=G(g,0,fl-8,0,fl-3,'#7a7466','#4a463e');g.fillRect(x0,fl-8,w,4);
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.beginPath();for(let x=x0;x<x0+w;x+=5){g.moveTo(x,fl-8);g.lineTo(x+3,fl-4)}g.stroke();
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0,fl-14,w,6);
 for(const d of S.doors){if(!d.v||d.outer)continue;const dx=d.x*T;if(d.a!==i&&d.b!==i)continue;const sx=dx<r.cx?x0:x0+w-10;for(let s=0;s<3;s++){g.fillStyle=s%2?'#1a1a1a':'#c9a227';g.beginPath();g.moveTo(sx+s*4,fl-8);g.lineTo(sx+s*4+4,fl-8);g.lineTo(sx+s*4+1,fl-4);g.lineTo(sx+s*4-3,fl-4);g.fill()}}
 if(!(typeof propsOff==='function'&&propsOff(PROPI))){g.save();g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();props(g,i,r);g.restore()}}
function bunk(g,x,y,w,col){if(shipFixture(g,'bunk',x,y-52,w,52))return;g.fillStyle='#3a3430';g.fillRect(x,y,3,-50);g.fillRect(x+w-3,y,3,-50);g.fillStyle='#5a4a3a';g.fillRect(x,y-20,w,4);g.fillRect(x,y-46,w,4);
 for(const yy of[y-20,y-46]){g.fillStyle=col;g.beginPath();g.roundRect(x+3,yy-6,w-6,6,2);g.fill();g.fillStyle='rgba(0,0,0,.2)';for(let s=0;s<3;s++)g.fillRect(x+12+s*12,yy-6,1,6);g.fillStyle='#e8e4d8';g.beginPath();g.roundRect(x+4,yy-9,12,5,2);g.fill()}}
function crate(g,x,y,w,h,col,kind){
 if(kind==='ammo'&&typeof interiorCase==='function'&&interiorCase(g,'ammo',x,y-h,w,h))return;
 const top=y-h;
 g.fillStyle='#171e21';g.beginPath();g.roundRect(x,top,w,h,2);g.fill();
 g.fillStyle=G(g,0,top,0,y,shadeA(col,1.28),col,shadeA(col,.60));
 g.fillRect(x+1,top+1,w-2,h-2);
 g.fillStyle='rgba(22,25,22,.4)';g.fillRect(x+3,top+3,w-6,h-6);
 g.fillStyle=col;for(let row=0;row<3;row++)g.fillRect(x+3,top+3+row*(h-6)/3,w-6,(h-6)/3-.55);
 g.fillStyle='#555b54';
 for(const side of [x+1,x+w-4]){
  g.fillRect(side,top+1,3,h-2);
  rivet(g,side+1.4,top+3,.65);rivet(g,side+1.4,y-3,.65);
 }
 g.fillStyle='rgba(235,229,196,.32)';g.fillRect(x+2,top+1,w-4,1);
 g.fillStyle='#c2ac7e';g.fillRect(x+w*.43,top+h*.35,w*.24,Math.max(2,h*.16));
}
function drawLadder(g,x,top,bottom){
 if(typeof broLadder==='function'&&broLadder(g,x,top,bottom))return;
 const h=bottom-top;
 g.save();
 g.fillStyle='rgba(8,14,17,.42)';g.fillRect(x-13,top,26,h);
 for(let y=top+5;y<bottom-2;y+=31){
  for(const dx of [-8,8]){
   g.fillStyle='#313f43';g.fillRect(x+dx-4,y-1,8,5);
   rivet(g,x+dx+(dx<0?-2:2),y+1,.75);
  }
 }
 for(const dx of [-8,8]){
  const xx=x+dx;
  g.fillStyle=G(g,xx-2,0,xx+2,0,'#202d32','#a8b5b2','#687d80','#27383e');
  g.fillRect(xx-2,top,4,h);
 }
 for(let y=top+6,i=0;y<bottom-2;y+=10,i++){
  g.fillStyle='#172328';g.fillRect(x-9,y,18,4);
  g.fillStyle=i%4===0?'#c7a661':'#879a99';g.fillRect(x-8,y,16,2);
  g.fillStyle='#c6d1c8';g.fillRect(x-7,y,14,.7);
  g.fillStyle='rgba(18,30,34,.55)';
  for(let k=0;k<5;k++)g.fillRect(x-4+k*2,y+1,.7,1.4);
 }
 g.restore();
}
function barrel(g,x,y,col){if(shipFixture(g,'drum',x-8,y-22,16,22))return;g.fillStyle=G(g,x-7,0,x+7,0,shadeA(col,.7),shadeA(col,1.3),shadeA(col,.6));g.beginPath();g.roundRect(x-7,y-22,14,22,3);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-7,y-17,14,2);g.fillRect(x-7,y-7,14,2)}
function screenS(g,x,y,w,h,col){g.fillStyle='#14191c';g.beginPath();g.roundRect(x-2,y-2,w+4,h+4,3);g.fill();g.fillStyle=col;g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=.6;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+2,y+3+k*h/4);g.lineTo(x+2+sr(k+x)*(w-4),y+3+k*h/4);g.stroke()}}
function props(g,i,r){const x0=r.L,fl=r.floor-8,y0=r.top,w=r.wd*T;
 switch(i){
  case 0:stencil(g,'⚠ ДАВЛЕНИЕ',x0+10,y0+44,9,'rgba(255,200,60,.5)');g.fillStyle='#c9a227';for(let k=0;k<8;k++)g.fillRect(x0+4+k*14,y0+48,7,3);break;
  case 1:bunk(g,x0+3*T,fl,2*T,'#5a6a8a');bunk(g,x0+5.3*T,fl,2*T,'#6a5a7a');g.fillStyle='#ddd';g.fillRect(x0+5.5*T,y0+40,10,8);g.fillStyle='#8ab';g.fillRect(x0+5.5*T+1,y0+41,8,6);break;
  case 2:stencil(g,'НОС →',x0+w-50,y0+32,9,'rgba(255,220,120,.35)');stencil(g,'← КОРМА',x0+8,y0+32,9,'rgba(255,220,120,.3)');break;
  case 3:for(let k=0;k<6;k++){const sx=x0+2*T+k*9;g.fillStyle=G(g,sx,0,sx+6,0,'#c8a040','#8a6a20');g.beginPath();g.roundRect(sx,fl-30,6,20,[3,3,0,0]);g.fill();g.fillStyle='#555';g.fillRect(sx,fl-12,6,4)}g.fillStyle='#3a3a2a';g.fillRect(x0+2*T-3,fl-10,62,4);break;
  case 4:break; // В рубке видны только рабочие пульты и проводка.
  case 5:break; // В машинном верхние трубы оставляют спуск к палубе свободным.
  case 6:for(const sx of[x0+18,x0+w-40]){g.fillStyle='#e0c020';g.beginPath();g.arc(sx,y0+48,10,0,7);g.fill();g.fillStyle='#1a1a1a';for(let k=0;k<3;k++){g.beginPath();g.moveTo(sx,y0+48);g.arc(sx,y0+48,9,k*2.09-.5,k*2.09+.5);g.fill()}g.fillStyle='#e0c020';g.beginPath();g.arc(sx,y0+48,2.5,0,7);g.fill()}
   for(let k=0;k<w/12;k++){g.fillStyle=k%2?'#1a1a1a':'#c9a227';g.fillRect(x0+k*12,fl-14,12,4)}break;
  case 7:g.fillStyle='rgba(0,0,0,.35)';g.fillRect(LX-18,y0,36,r.ht*T);break;
  case 8:for(let k=0;k<3;k++){const sx=x0+w-60+k*16;if(shipFixture(g,'cylinder',sx-7,fl-49,14,49))continue;g.fillStyle=G(g,sx-6,0,sx+6,0,'#3a6a9a','#6aa0d0','#2a5a8a');g.beginPath();g.roundRect(sx-6,fl-44,12,44,5);g.fill();g.fillStyle='#ddd';g.fillRect(sx-3,fl-49,6,5)}
   g.fillStyle='#2a3438';g.fillRect(x0+50,y0+36,40,22);g.strokeStyle='#5a6a70';g.lineWidth=2;g.beginPath();g.arc(x0+70,y0+47,8,0,7);g.stroke();break;
  case 9:if(!shipFixture(g,'medical-cot',x0+6,fl-57,2.95*T,57)){g.fillStyle='#e8eef0';g.fillRect(x0+6,fl-20,2.4*T,6);g.fillStyle='#8a9aa0';g.fillRect(x0+8,fl-14,3,14);g.fillRect(x0+2.3*T,fl-14,3,14);g.fillStyle='#fff';g.beginPath();g.roundRect(x0+8,fl-25,16,6,3);g.fill();g.fillStyle='#9ad';g.fillRect(x0+24,fl-24,2*T-20,5);
   g.strokeStyle='#8a9aa0';g.lineWidth=2;g.beginPath();g.moveTo(x0+2.7*T,fl);g.lineTo(x0+2.7*T,fl-56);g.lineTo(x0+2.7*T+10,fl-56);g.stroke();g.fillStyle='rgba(200,40,40,.7)';g.beginPath();g.roundRect(x0+2.7*T+6,fl-56,8,12,3);g.fill();}screenS(g,x0+30,y0+38,24,14,'#0a2a1a');
   g.fillStyle='#e03a4a';g.fillRect(x0+w*.6,y0+38,6,18);g.fillRect(x0+w*.6-6,y0+44,18,6);break;
  case 11:g.strokeStyle='rgba(140,120,80,.5)';g.lineWidth=1;for(let k=0;k<6;k++){g.beginPath();g.moveTo(x0+4+k*8,y0+16);g.lineTo(x0+4+k*8,fl);g.stroke();g.beginPath();g.moveTo(x0,y0+16+k*6);g.lineTo(x0+44,y0+16+k*6);g.stroke()}break;
  case 13:case 14:
   if(paintedReady('ship_straight-pipe')){
    const end=bilgeValvePos(i,r)[0]-10,length=end-x0;
    const count=Math.max(1,Math.round(length/45)),section=length/count;
    for(let k=0;k<count;k++)shipFixture(g,'straight-pipe',x0+k*section,fl-24,section+1,12);
   }else pipe(g,x0,fl-18,x0+w,fl-18,6,'#4a6a8a');
   for(const ax of i===13?[x0+8]:[x0+w-22]){g.fillStyle='rgba(224,169,64,.55)';g.beginPath();if(i===13){g.moveTo(ax,fl-18);g.lineTo(ax+8,fl-23);g.lineTo(ax+8,fl-13)}else{g.moveTo(ax+8,fl-18);g.lineTo(ax,fl-23);g.lineTo(ax,fl-13)}g.fill()}break;
  case 15:{
   if(!shipFixture(g,'workbench',x0+57,fl-44,64,44)){
    g.fillStyle='#5a4a3a';g.fillRect(x0+60,fl-26,60,5);
    g.fillStyle='#3a3026';g.fillRect(x0+64,fl-21,4,21);g.fillRect(x0+112,fl-21,4,21);
   }
   const bx=x0+57,by=y0+30;
   g.fillStyle=G(g,0,by,0,by+24,'#425154','#202b30');g.beginPath();g.roundRect(bx,by,64,24,2);g.fill();
   g.fillStyle='rgba(207,220,208,.20)';g.fillRect(bx+3,by+2,58,1);
   for(const [j,k] of ['wrench','screw','weld','cutter'].entries()){
    const x=bx+3+j*15;
    g.fillStyle='#20292b';g.fillRect(x+3,by+3,8,1.4);g.drawImage(ICON[k],x,by+5,14,14);
   }
   break}
  case 16:{// столовая: стол со скамьями, лампа над столом, полка с посудой, доска меню, бак с кипятком
   const tx=x0+70,tw=68;
   if(!shipFixture(g,'mess-table',tx-8,fl-47,tw+16,47)){
   g.fillStyle='#2a2420';g.fillRect(tx-14,fl-13,12,3);g.fillRect(tx+tw+2,fl-13,12,3);g.fillStyle='#4a3a2c';g.fillRect(tx-13,fl-10,2,10);g.fillRect(tx-5,fl-10,2,10);g.fillRect(tx+tw+4,fl-10,2,10);g.fillRect(tx+tw+12,fl-10,2,10);
   g.fillStyle=G(g,0,fl-26,0,fl-20,'#8a6a48','#5a4430');g.fillRect(tx,fl-26,tw,6);g.strokeStyle='#2a1e14';g.lineWidth=1;g.strokeRect(tx,fl-26,tw,6);g.fillStyle='#3a2c20';g.fillRect(tx+6,fl-20,4,20);g.fillRect(tx+tw-10,fl-20,4,20);g.fillRect(tx+6,fl-8,tw-12,2);
   for(const px of[tx+10,tx+30,tx+50]){g.fillStyle='#d8dcd8';g.beginPath();g.ellipse(px+4,fl-27,6,1.8,0,0,7);g.fill();g.fillStyle='#b88a4a';g.beginPath();g.ellipse(px+4,fl-28,3,1.2,0,0,7);g.fill()}
   g.fillStyle='#7a8a90';g.fillRect(tx+22,fl-31,4,5);g.fillRect(tx+44,fl-31,4,5);g.fillStyle='#c84a2a';g.fillRect(tx+60,fl-33,4,7);
   }
   g.strokeStyle='#3a4448';g.lineWidth=1.5;g.beginPath();g.moveTo(tx+tw/2,y0);g.lineTo(tx+tw/2,y0+22);g.stroke();g.fillStyle='#4a5a60';g.beginPath();g.moveTo(tx+tw/2-10,y0+30);g.lineTo(tx+tw/2-4,y0+22);g.lineTo(tx+tw/2+4,y0+22);g.lineTo(tx+tw/2+10,y0+30);g.closePath();g.fill();
   g.fillStyle='#4a3f30';g.fillRect(x0+40,y0+20,26,3);g.fillStyle='#e8e4dc';for(let k=0;k<3;k++){g.beginPath();g.arc(x0+44+k*8,y0+16,3.4,0,7);g.fill()}g.fillStyle='#8a9aa0';g.fillRect(x0+42,y0+24,8,8);g.fillRect(x0+54,y0+25,9,7);
   g.fillStyle='#1e2a24';g.fillRect(tx+8,y0+36,30,22);g.strokeStyle='#6a5a3a';g.lineWidth=2;g.strokeRect(tx+8,y0+36,30,22);g.strokeStyle='rgba(230,230,210,.6)';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(tx+12,y0+41+k*4.5);g.lineTo(tx+20+((k*7)%12),y0+41+k*4.5);g.stroke();g.beginPath();g.moveTo(tx+28,y0+41+k*4.5);g.lineTo(tx+34,y0+41+k*4.5);g.stroke()}
   break}
  case 17:crate(g,x0+58,fl,24,20,'#7a6a4a');crate(g,x0+61,fl-20,18,14,'#6a5a3a');barrel(g,x0+9,fl,'#4a6a9a');break;
  case 18:bunk(g,x0+w-2.2*T,fl,2*T,'#4a5068');
   if(!shipFixture(g,'tool-rack',x0+60,y0+30,46,25)){
    g.fillStyle='#2a2e36';g.fillRect(x0+60,y0+30,40,30);for(let k=0;k<3;k++){g.strokeStyle='#9aa8ae';g.lineWidth=2.5;g.beginPath();g.moveTo(x0+66+k*12,y0+34);g.lineTo(x0+66+k*12,y0+56);g.stroke();g.fillStyle='#ddd';g.beginPath();g.moveTo(x0+63+k*12,y0+34);g.lineTo(x0+66+k*12,y0+28);g.lineTo(x0+69+k*12,y0+34);g.fill()}
   }
   g.fillStyle='#5a4a3a';g.fillRect(x0+60,fl-20,36,4);g.fillRect(x0+64,fl-16,3,16);g.fillRect(x0+90,fl-16,3,16);break;
  case 20:for(let x=x0+40;x<x0+w-40;x+=34){crate(g,x,fl,26,20,'#5a6a3a','ammo');crate(g,x+4,fl-20,20,16,'#6a5a2a','ammo')}stencil(g,'⚠ БОЕПРИПАСЫ',x0+10,y0+44,10,'rgba(255,200,60,.5)');for(let k=0;k<w/12;k++){g.fillStyle=k%2?'#1a1a1a':'#c9a227';g.fillRect(x0+k*12,fl-14,12,4)}break;
  case 21:
   if(!shipFixture(g,'tool-rack',x0+69,y0+31,52,28)){
    g.fillStyle='#2a2e36';g.fillRect(x0+70,y0+30,50,34);for(let k=0;k<4;k++){g.strokeStyle='#9aa8ae';g.lineWidth=2.5;g.beginPath();g.moveTo(x0+76+k*12,y0+34);g.lineTo(x0+76+k*12,y0+60);g.stroke()}
   }
   break;
  case 22:{// тюрьма: камера с решёткой слева, нары и ведро, стол охраны справа, лампа в сетке
   const cw=78;g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0,y0,cw,fl-y0);
   g.fillStyle='#3a3632';g.fillRect(x0+6,fl-12,52,4);g.fillStyle='#6a6458';g.fillRect(x0+8,fl-16,48,4);g.fillStyle='#8a8a7a';g.fillRect(x0+10,fl-19,12,3);g.fillStyle='#2a2826';g.fillRect(x0+8,fl-8,3,8);g.fillRect(x0+53,fl-8,3,8);
   g.fillStyle=G(g,x0+62,0,x0+72,0,'#7a7a72','#4a4a44');g.beginPath();g.roundRect(x0+62,fl-10,10,10,2);g.fill();g.strokeStyle='#2a2a26';g.lineWidth=1;g.stroke();
   g.strokeStyle='#5a5a52';g.lineWidth=1.5;g.beginPath();g.moveTo(x0+30,y0+8);for(let k=0;k<4;k++)g.arc(x0+30,y0+11+k*4,2,-1.5,1.5);g.stroke();
   g.fillStyle='#22262a';g.fillRect(x0+cw,y0+4,4,fl-y0-4);g.fillRect(x0+cw-60,y0+4,62,3);g.fillRect(x0+cw-60,fl-14,62,3);
   for(let x=x0+cw-58;x<x0+cw;x+=8){g.fillStyle=G(g,x,0,x+3,0,'#8a949a','#3e464c');g.fillRect(x,y0+4,3,fl-y0-4)}
   g.fillStyle='#c8a040';g.fillRect(x0+cw-4,y0+20,6,8);g.fillStyle='#e8e0c0';g.font='700 6px Inter';g.fillText('№1',x0+cw-56,y0+16);
   const dx=x0+w-70;g.fillStyle='#4a3a2c';g.fillRect(dx,fl-20,30,4);g.fillStyle='#2e241a';g.fillRect(dx+2,fl-16,3,16);g.fillRect(dx+25,fl-16,3,16);g.fillStyle='#e8e0c8';g.fillRect(dx+5,fl-24,14,4);g.fillStyle='#8a2a2a';g.fillRect(dx+5,fl-24,2,4);
   g.fillStyle='#5a5a52';g.fillRect(x0+w/2+40,y0+4,14,9);g.strokeStyle='#2a2a26';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x0+w/2+41+k*4,y0+4);g.lineTo(x0+w/2+41+k*4,y0+13);g.stroke()}
   break}
  case 19:g.fillStyle='#6a3a2a';g.fillRect(x0+6,fl-2,w*.5,2);g.fillStyle='#4a3020';g.fillRect(x0+10,fl-24,40,4);g.fillRect(x0+14,fl-20,3,20);g.fillRect(x0+44,fl-20,3,20);g.fillStyle='#d8c8a0';g.fillRect(x0+14,fl-27,18,3);g.fillStyle='#e0c060';g.beginPath();g.arc(x0+42,fl-30,4,Math.PI,0);g.fill();
   g.fillStyle='#3a2a1e';g.fillRect(x0+10,y0+26,40,28);for(let k=0;k<2;k++)for(let s=0;s<7;s++){g.fillStyle=['#8a3a2a','#2a4a6a','#4a6a3a','#6a5a2a'][(k+s)%4];g.fillRect(x0+12+s*5.5,y0+29+k*13,4,10)}break}}
function interiorPanel(g,x,y,vertical){
 if(typeof CMP!=='undefined'&&CMP.walls==='bro'){
  rib13(g,x,y,'deck',(x/T+3*y/T)%6,vertical);return true
 }
 return shipFixture(g,vertical?'bulkhead':'deck-plate',x,y,T,T)
}
function paintWalls(g){for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++){const q=S.grid[y][x];if(q!==2||S.da[y][x]>=0)continue;const X0=x*T,Y0=y*T;
  const vertical=S.grid[y][x-1]===3||S.grid[y][x+1]===3;
  if(interiorPanel(g,X0,Y0,vertical))continue;
  g.fillStyle=G(g,X0,0,X0+T,0,'#4a565c','#64727a','#3e484e');g.fillRect(X0,Y0,T,T);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X0,Y0+T-1,T,1);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(X0,Y0,T,1);
  if(S.grid[y][x-1]===3||S.grid[y][x+1]===3){rivet(g,X0+5,Y0+6);rivet(g,X0+T-5,Y0+T-6)}else{rivet(g,X0+6,Y0+12)}
  if(S.grid[y-1]&&S.grid[y-1][x]===3){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(X0,Y0,T,2)}}
 // лестница
 for(const l of S.lads||[{x:LX,y0:T,y1:(GH-1)*T},{x:LX2,y0:T,y1:(GH-1)*T}])drawLadder(g,l.x,l.y0,l.y1);}
function buildInt(){const ASC=artScale(NOSE+EXM*2);INT=document.createElement('canvas');INT._once=true;INT.width=NOSE*ASC;INT.height=GH*T*ASC;const g=INT.getContext('2d');g.scale(ASC,ASC);
 ROOMS.forEach((r,i)=>paintRoom(g,i,r));if(typeof cmpRooms==='function')cmpRooms(g);
 const panes=panoramaGroups(shipD(),ROOMS);
 paintPanoramas(g,panes,'inner');
 S.cableLoops=(shipD()?.dc||[]).filter(([k,i,x])=>k==='cableLoop'&&ROOMS[i]&&cableAnchor(ROOMS[i],x,S.shape?S.grid:null));
 ROOMS.forEach((r,i)=>{r.fixtures=roomLamps(r,i,shipD())});
 decoPaint(g);paintWalls(g)}
function buildExt(){const ASC=artScale(NOSE+EXM*2),panes=panoramaGroups(shipD(),ROOMS);EXT=document.createElement('canvas');EXT._once=true;EXT.width=(NOSE+EXM*2)*ASC;EXT.height=(GH*T+EXM*2)*ASC;const e=EXT.getContext('2d');e.scale(ASC,ASC);e.translate(EXM,EXM);paintHull(e);paintPanoramas(e,panes,'outer')}
function paintHull(g){if(S.shape){g.fillStyle="#243b46";g.beginPath();skinPath(g);g.fill();return}const x0=HB.cx-HB.hx,y0=HB.cy-HB.hy,w=HB.hx*2,h=HB.hy*2;
 // плавники и рули
 g.fillStyle=G(g,-30,PRY-42,0,PRY+42,'#727367','#454b43','#272f2c');for(const s of[-1,1]){g.beginPath();g.moveTo(5,PRY+s*12);g.quadraticCurveTo(-4,PRY+s*23,-20,PRY+s*38);g.lineTo(-30,PRY+s*36);g.quadraticCurveTo(-21,PRY+s*16,-13,PRY+s*9);g.closePath();g.fill();g.strokeStyle='#171f1d';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(189,179,143,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(-17,PRY+s*16);g.lineTo(-25,PRY+s*33);g.stroke()}
 g.fillStyle='#3a464c';g.beginPath();g.moveTo(NOSE-3*T,SCY+60);g.lineTo(NOSE-.5*T,SCY+96);g.lineTo(NOSE-5*T,SCY+70);g.closePath();g.fill();g.stroke();
 // корпус
 g.save();g.beginPath();g.roundRect(x0,y0,w,h,HB.r);g.fillStyle=G(g,0,y0,0,y0+h,'#6a7a82','#4a5a62','#2e3a40','#1c262a');g.fill();g.clip();
 for(let y=y0+18;y<y0+h;y+=26){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0,y,w,1.5);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x0,y+1.5,w,1)}
 for(let x=x0+30,k=0;x<x0+w;x+=58,k++){const off=k%2?13:0;for(let y=y0+off;y<y0+h;y+=26){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y,1.2,26)}}
 for(let y=y0+12;y<y0+h;y+=26)for(let x=x0+8;x<x0+w;x+=14)rivet(g,x,y,.9);
 for(let k=0;k<70;k++){const x=x0+sr(k*3.1)*w,y=y0+sr(k*7.3)*h,l=8+sr(k)*30;g.fillStyle=`rgba(120,60,20,${.06+sr(k*5)*.12})`;g.fillRect(x,y,1.5+sr(k*2)*2,l)}
 g.fillStyle='rgba(40,80,50,.25)';g.fillRect(x0,y0+h-26,w,26);for(let k=0;k<40;k++){g.fillStyle=`rgba(60,110,70,${.1+sr(k)*.2})`;g.beginPath();g.arc(x0+sr(k*9)*w,y0+h-sr(k*4)*20,3+sr(k*2)*6,0,7);g.fill()}
 g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0,y0+3,w,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x0,y0+h/2-2,w,3);
 for(const bx of[ROOMS[RI.bal[0]].L,ROOMS[RI.bal[1]].L]){for(let k=0;k<6;k++){g.fillStyle='#14191b';g.fillRect(bx+20+k*16,y0+h-10,10,4)}}
 g.restore();g.strokeStyle='#0b1215';g.lineWidth=3;g.beginPath();g.roundRect(x0,y0,w,h,HB.r);g.stroke();
 // гидролокатор
 if(!hullPart(g,"sonar-dome",NOSE-16,SCY-4,33,68)){
 g.fillStyle=G(g,NOSE-60,0,NOSE+16,0,'#3a4a52','#6a7a82');g.beginPath();g.ellipse(NOSE-14,SCY+30,30,34,0,-1.2,1.7);g.fill();g.stroke();
 }
 // рубка
 if(!hullPart(g,"tower",17.6*T,-73,6*T,63)){
 g.fillStyle=G(g,0,-40,0,0,'#7a8a92','#4a5a62');g.beginPath();g.moveTo(17.6*T,2);g.lineTo(18.2*T,-34);g.lineTo(22.6*T,-34);g.quadraticCurveTo(23.6*T,-30,23.6*T,2);g.closePath();g.fill();g.strokeStyle='#0b1215';g.lineWidth=2;g.stroke();
 for(let x=18.6*T;x<22.6*T;x+=12)rivet(g,x,-28,.9);g.fillStyle='#22292c';for(let k=0;k<3;k++){g.beginPath();g.arc(18.9*T+k*28,-17,5,0,7);g.fill()}
 g.strokeStyle='#8a9aa0';g.lineWidth=2;g.beginPath();g.moveTo(22*T,-34);g.lineTo(22*T,-62);g.moveTo(21.4*T,-48);g.lineTo(22.6*T,-48);g.moveTo(19*T,-34);g.lineTo(19*T,-50);g.lineTo(19.6*T,-50);g.stroke();
 g.strokeStyle='#9aa8ae';g.lineWidth=1;g.beginPath();g.moveTo(18.2*T,-40);g.lineTo(22.6*T,-40);for(let x=18.2*T;x<=22.6*T;x+=10){g.moveTo(x,-40);g.lineTo(x,-34)}g.stroke();
 }
 g.font='700 16px Oswald,Inter';g.fillStyle='rgba(230,230,220,.28)';g.fillText('БЕЗДНА-7',5*T,y0+h-34);g.font='700 12px Oswald,Inter';g.fillStyle='rgba(250,240,216,.78)';g.fillText('07',18.63*T,-17);
}
function buildArt(){buildInt();buildExt()}
function drawExt(){if(!EXT){if(!INT)buildInt();buildExt()}X.drawImage(EXT,-EXM,-EXM,NOSE+EXM*2,GH*T+EXM*2)}
function drawInt(){if(!INT)buildInt();X.drawImage(INT,0,0,NOSE,GH*T)}
