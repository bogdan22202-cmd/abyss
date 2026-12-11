'use strict';
/* Щиток изнутри (v64). Крышка снимается отвёрткой. Сверху — шина с клеммами под гайку, снизу — клеммы линий (у каждого прибора своя),
   над ними слоты модулей (автомат / тумблер). Провод: w.cl — клемма шины, w.lz — гайка откручена (провод болтается, тока нет),
   w.off — снят и висит, w.g — лежит на корпусе ⏚, w.m — модуль линии {k:'brk'|'tgl', on, tr(выбит)}.
   Заземление щита b.npe — жёлто-зелёный провод откручен: замыкание на корпус уже не пожар, а корпус щита под током (b.hv) — бьёт всех рядом. */
const wOn=w=>!w.off&&!w.lz&&!w.g&&(!w.m||w.m.on);
const wOk=w=>w.hp>0&&wOn(w);
const wPh=w=>w.g&&w.hp>0&&(!w.m||w.m.on);// фаза на корпусе
function wSet(w,on){w.off=!on;w.lz=false;w.g=false}
function boxLiveNow(b){return boxLive(b)&&S.sub.out>1}
function boxRisk(c,b,k=.5){if(!boxLiveNow(b))return false;if(Math.random()<shockP(c,b.wet)*k){shockHit(c,'Щит под напряжением — выключи рубильник');return true}return false}
function wTrip(b,w,why){w.m.on=false;w.m.tr=1;b.spark=Math.max(b.spark,.5);sfx('switch');toast(b.n+': автомат выбило — '+WN(b,w)+(why?' ('+why+')':''),'tr'+b.i)}
function boxShort(b,w){if(w.m&&w.m.k==='brk'&&w.m.on){wTrip(b,w,'замыкание на корпус');return}
 w.g=false;w.off=true;w.hp=0;b.cond=Math.max(0,b.cond-55);b.spark=1.5;b.heat=1;
 ignite(b.r,b.px,.45);const rs=S.rs[b.r];rs.smoke=Math.min(1,(rs.smoke||0)+.3);burst(S.pl,b.px,b.py-10,'#ffe08a',26,220);sfx('zap');
 toast(b.n+': короткое замыкание! Пожар у щита','sc'+b.i);for(const c of S.crew)if(!c.dead&&!c.out&&hyp(c.x-b.px,c.y-b.py)<46)shockHit(c,'Короткое замыкание')}
function boxShorts(dt=.05){for(const b of S.boxes){const live=boxLiveNow(b),ph=live&&b.wires.some(wPh);
  if(ph&&!b.npe){for(const w of b.wires)if(wPh(w)&&boxLiveNow(b))boxShort(b,w);b.hv=false;continue}
  b.hv=live&&!!b.npe&&(ph||b.wet);
  if(b.hv)for(const c of S.crew)if(!c.dead&&!c.out&&!(c.stunT>0)&&hyp(c.x-b.px,c.y-b.py)<26&&Math.random()<dt*(b.wet?1.2:.5))shockHit(c,'Корпус щита под током — нет заземления')}}
function boxClamps(b){return Math.max(6,b.wires.length+2)}
function boxDefaults(b){b.wires.forEach((w,k)=>{if(w.cl==null)w.cl=k})}

// ---- открытая крышка: рисунок и касания ----
const BXW=600,BXH=340,BXY={bus:62,slot:196,slotB:246,ln:272,hang:132};
let BXI=null;// {b,k(провод)|-1,x0,y0,x,y,mv}
function boxInHTML(d){return`<div class="bxin"><canvas id="bxc"></canvas></div><p class="note" id="bxs"></p>
 <div class="row"><button data-a="lid">Закрыть крышку</button><button class="lever" data-a="main" id="bmain"><i></i><span id="bmaint"></span></button></div>
 <p class="note"><b>Гайка</b> — тапни отвёрткой: открутить / закрутить. Открученный провод тянется пальцем: на свободную клемму шины (потом закрути), в сторону — снят, на ⏚ корпус — замыкание. Под током откручивать опасно: искра и удар. <b>Слот</b> над линией — поставь автомат или тумблер из инвентаря: верх — рычажок, низ — снять. Автомат выбивает при перегрузе и замыкании. Внизу слева <b>заземление</b>: без него замыкание не горит, но корпус щита бьёт током всех рядом. Сгоревший провод (чёрный): провод в инвентаре + тап по нижней клемме.</p>`}
function bxGeo(b){const W=BXW,n=boxClamps(b),m=b.wires.length,cl=[],ln=[];for(let i=0;i<n;i++)cl.push([110+i*(W-150)/(n-1),BXY.bus]);
 for(let k=0;k<m;k++)ln.push([110+k*(W-150)/Math.max(1,m-1),BXY.ln]);return{cl,ln,gnd:[42,206],pe:[42,300],inp:[42,BXY.bus]}}
function bxTop(b,w,k,G){if(w.g)return[G.gnd[0]+12,G.gnd[1]-10];if(!w.off&&w.hp>0){const c=G.cl[w.cl!=null?w.cl:k]||G.cl[k];return w.lz?[c[0]+6,c[1]+16]:c}const l=G.ln[k];return[l[0]+16,BXY.hang]}
const bxBusy=(b,ci,k)=>b.wires.some((q,j)=>j!==k&&!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===ci);
function bxNut(g,x,y,loose,live){g.save();g.translate(x,y-(loose?5:0));g.fillStyle=loose?'#e8d8a0':'#c8a860';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(Math.cos(a)*10,Math.sin(a)*10)}g.closePath();g.fill();
 g.strokeStyle='#2a2010';g.lineWidth=1.5;g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(-8,-5);g.lineTo(0,-10);g.lineTo(8,-5);g.lineTo(0,-6);g.closePath();g.fill();
 g.fillStyle='#8a7040';g.beginPath();g.arc(0,0,4.5,0,7);g.fill();g.strokeStyle='#3a2a10';g.lineWidth=1.6;g.beginPath();g.rotate(loose?.9:0);g.moveTo(-3.5,0);g.lineTo(3.5,0);g.stroke();g.restore();
 if(live&&!loose){g.fillStyle='rgba(255,210,90,.25)';g.beginPath();g.arc(x,y,13,0,7);g.fill()}}
function bxMod(g,x,w,live,t){const y0=BXY.slot,y1=BXY.slotB,m=w.m;if(!m){g.setLineDash([3,3]);g.strokeStyle='rgba(160,180,186,.45)';g.lineWidth=1;g.strokeRect(x-15,y0,30,y1-y0);g.setLineDash([]);g.fillStyle='rgba(160,180,186,.6)';g.font='600 8px Inter, sans-serif';g.fillText('слот',x,y1-6);return}
 g.fillStyle=m.k==='brk'?'#e8ecee':'#3a3f44';g.beginPath();g.roundRect(x-15,y0,30,y1-y0,4);g.fill();g.strokeStyle='#111';g.lineWidth=1.2;g.stroke();
 g.fillStyle=m.k==='brk'?'#30383c':'#c0c8cc';g.font='700 7px Inter, sans-serif';g.fillText(m.k==='brk'?'АВТ':'ТУМБ',x,y1-6);
 if(m.k==='brk'){g.fillStyle='#22282c';g.fillRect(x-6,y0+6,12,22);g.fillStyle=m.on?'#3ac060':m.tr?'#e04030':'#e0e0e0';g.fillRect(x-5,m.on?y0+7:y0+18,10,9)}
 else{g.fillStyle='#22282c';g.beginPath();g.arc(x,y0+18,7,0,7);g.fill();g.strokeStyle='#d0d8dc';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x,y0+18);g.lineTo(x,y0+(m.on?6:30));g.stroke()}
 g.fillStyle=m.on&&live?'#6effb0':m.tr&&Math.sin(t*8)>0?'#ff5a3a':'#55666c';g.beginPath();g.arc(x+10,y0+5,2.5,0,7);g.fill()}
function boxInDraw(b){const c=$('bxc');if(!c)return;boxDefaults(b);const r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),W=BXW,H=BXH;
 if(c.width!==Math.round(r.width*k)){c.width=Math.round(r.width*k);c.height=Math.round(r.width*k*H/W)}const g=c.getContext('2d'),s=c.width/W;g.setTransform(s,0,0,s,0,0);
 const t=S.t,live=boxLiveNow(b),G=bxGeo(b),BC=['#d8503a','#e0b040','#4aa0e0','#5ac06a','#b070e0','#e08a3a','#40c8c0','#e06aa0'];
 // корпус щита
 g.fillStyle=b.hv&&Math.sin(t*12)>0?'#3a2a20':'#1b2428';g.fillRect(0,0,W,H);g.fillStyle='#232f34';g.fillRect(8,8,W-16,H-16);g.strokeStyle=b.hv?'#ff7a4a':'#4a5a60';g.lineWidth=2;g.strokeRect(8,8,W-16,H-16);
 g.fillStyle='#5a6a70';for(const[x,y]of[[16,16],[W-16,16],[16,H-16],[W-16,H-16]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}
 // DIN-рейка под слоты
 g.fillStyle='#3e4a50';g.fillRect(80,BXY.slot+14,W-110,10);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(80,BXY.slot+14,W-110,2);
 // шина
 g.fillStyle=live?'#c88a3a':'#7a5a30';g.fillRect(G.inp[0],BXY.bus-6,W-40-G.inp[0],12);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(G.inp[0],BXY.bus-6,W-40-G.inp[0],2);
 g.font='700 11px Inter, sans-serif';g.fillStyle='#e8d8b0';g.textAlign='center';g.fillText('ВВОД',G.inp[0],38);g.fillText('ШИНА · '+(live?'⚡ под током':b.main?'нет тока':'рубильник выкл.'),W/2,38);
 if(b.hv){g.fillStyle='#ff8a5a';g.fillText('⚠ КОРПУС ЩИТА ПОД ТОКОМ',W/2,24)}
 g.fillStyle='#3a2a1a';g.beginPath();g.arc(G.inp[0],BXY.bus,11,0,7);g.fill();g.strokeStyle='#e0b060';g.lineWidth=2;g.stroke();
 // заземление: ⏚ шинка корпуса щита → жёлто-зелёный провод → болт корпуса лодки
 const[gx,gy]=G.gnd,[px,py]=G.pe;g.lineCap='round';g.beginPath();
 if(!b.npe){g.moveTo(gx,gy+14);g.lineTo(px,py-6)}else{g.moveTo(px,py-6);g.quadraticCurveTo(px+26,py-30,px+20,py-48)}
 g.strokeStyle='#2a8a3a';g.lineWidth=6;g.stroke();g.setLineDash([6,6]);g.strokeStyle='#e8d040';g.stroke();g.setLineDash([]);
 g.fillStyle='#2a3238';g.beginPath();g.arc(gx,gy,13,0,7);g.fill();g.strokeStyle='#9aa8ae';g.lineWidth=2;g.stroke();g.strokeStyle='#cfd8dc';g.beginPath();g.moveTo(gx,gy-8);g.lineTo(gx,gy);g.moveTo(gx-8,gy);g.lineTo(gx+8,gy);g.moveTo(gx-5,gy+4);g.lineTo(gx+5,gy+4);g.moveTo(gx-2,gy+8);g.lineTo(gx+2,gy+8);g.stroke();
 g.fillStyle='#9aa8ae';g.font='700 9px Inter, sans-serif';g.fillText('КОРПУС',gx,gy-18);
 bxNut(g,px,py,!!b.npe,false);g.fillStyle=b.npe?'#ff8a6a':'#9ad0a0';g.font='700 8px Inter, sans-serif';g.fillText(b.npe?'НЕТ ЗЕМЛИ':'ЗЕМЛЯ',px,py+22);
 // клеммы шины
 G.cl.forEach(([x,y],i)=>{const w=b.wires.find((q,j)=>!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===i);bxNut(g,x,y,!w||w.lz,live&&w&&!w.lz)});
 // линии и провода
 g.textAlign='center';
 const sp=b.wires.length>1?G.ln[1][0]-G.ln[0][0]:200;
 b.wires.forEach((w,k)=>{const[lx,ly]=G.ln[k],col=w.hp<=0?'#151515':BC[k%BC.length],dr=BXI&&BXI.mv&&BXI.k===k;let[tx,ty]=dr?[BXI.x,BXI.y]:bxTop(b,w,k,G);
  const hot=w.hp>0&&w.hp<35,by=BXY.slot;
  g.lineCap='round';g.strokeStyle='#111';g.lineWidth=5;g.beginPath();g.moveTo(lx,w.m?BXY.slotB:BXY.slot);g.lineTo(lx,ly-6);g.stroke();g.strokeStyle=col;g.lineWidth=3;g.stroke();
  bxMod(g,lx,w,live,t);
  g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(lx,by);g.bezierCurveTo(lx,by-60,tx,ty+60,tx,ty);g.stroke();
  g.strokeStyle=hot&&Math.sin(t*10)>0?'#ff5a3a':col;g.lineWidth=5;g.stroke();if(w.hp>0){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.2;g.stroke()}
  if(w.off||w.g||w.lz||dr){g.fillStyle=w.hp<=0?'#333':'#d8c8a0';g.beginPath();g.arc(tx,ty,dr?7:5,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=1;g.stroke()}
  // нижняя клемма и подпись
  g.fillStyle='#3a4448';g.fillRect(lx-12,ly-6,24,16);g.strokeStyle='#8a9aa0';g.lineWidth=1;g.strokeRect(lx-12,ly-6,24,16);g.fillStyle='#c0c8cc';g.beginPath();g.arc(lx,ly+2,4,0,7);g.fill();
  const on=wOk(w)&&live;g.fillStyle=on?'#6effb0':w.hp<=0?'#ff6b6b':'#55666c';g.beginPath();g.arc(lx-18,ly+2,3.5,0,7);g.fill();
  const x=w.d>=0?S.dev[w.d]:null,nm=x&&x.k==='turret'?'Пульт '+((x.ti|0)+1):WN(b,w);g.fillStyle=w.hp<=0?'#ff8a7a':'#d8e4e8';g.font='600 10px Inter, sans-serif';g.fillText(bxFit(g,nm,sp-8),lx,ly+26);
  g.fillStyle=w.g||w.hp<=0||(w.m&&w.m.tr)?'#ff9a7a':'#7a8a90';g.font='500 9px Inter, sans-serif';g.fillText(wState(w),lx,ly+38)});
 g.textAlign='start';g.lineCap='butt';
 if(b.spark>0){g.fillStyle='rgba(255,230,140,'+Math.min(.5,b.spark*.4).toFixed(2)+')';g.fillRect(0,0,W,H)}}
function bxFit(g,s,w){if(g.measureText(s).width<=w)return s;while(s.length>2&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'}
function wState(w){return w.hp<=0?'сгорел':w.g?'на корпусе!':w.off?'снят':w.lz?'гайка откручена':w.m&&!w.m.on?(w.m.tr?'автомат выбит':'выключен'):'подключён'}
function bxPt(e){const c=$('bxc'),r=c.getBoundingClientRect();return[(e.clientX-r.left)*BXW/r.width,(e.clientY-r.top)*BXW/r.width]}
function bxDown(e){const b=S.con;if(!b||S.lid!==b)return;const[x,y]=bxPt(e),G=bxGeo(b);let best=-1,bd=22;
 b.wires.forEach((w,k)=>{if(w.hp<=0)return;const[tx,ty]=bxTop(b,w,k,G),q=hyp(tx-x,ty-y);if(q<bd){bd=q;best=k}});
 BXI={b,k:best,x0:x,y0:y,x,y,mv:false};$('bxc').setPointerCapture(e.pointerId);e.preventDefault()}
function bxMove(e){if(!BXI)return;const[x,y]=bxPt(e);BXI.x=x;BXI.y=y;if(!BXI.mv&&BXI.k>=0&&hyp(x-BXI.x0,y-BXI.y0)>9){const w=BXI.b.wires[BXI.k];
  if(w&&!w.off&&!w.g&&!w.lz){if(!BXI.warn)toast('Провод прижат гайкой — сначала открути её отвёрткой');BXI.warn=1;BXI.k=-1}else if(w)BXI.mv=true}}
function bxFree(b,k){const n=boxClamps(b);if(k<n&&!bxBusy(b,k,k))return k;for(let i=0;i<n;i++)if(!bxBusy(b,i,k))return i;return-1}
function bxNear(b){if(boxDist(S.P,b.px,b.py)>40){toast('Подойди к щиту');return false}const h=held(S.P);if(!h||h.k!=='screw'){toast('Возьми отвёртку в руку');return false}return true}
function bxUp(){if(!BXI)return;const I=BXI;BXI=null;const b=I.b;if(S.con!==b||S.lid!==b)return;if(I.warn&&!I.mv)return;if(!bxNear(b))return;
 if(I.mv)bxDrop(b,I.k,I.x,I.y);else bxTap(b,I.x0,I.y0);invDirty=1}
function bxDrop(b,k,x,y){const w=b.wires[k],G=bxGeo(b);if(!w)return;
 if(hyp(G.gnd[0]-x,G.gnd[1]-y)<26){w.off=false;w.lz=false;w.g=true;sfx('switch');if(!boxLiveNow(b))toast(b.n+': провод на корпусе — дашь ток, будет '+(b.npe?'ток на корпусе':'замыкание')+'!');return}
 let ci=-1,cd=22;G.cl.forEach(([cx,cy],i)=>{const q=hyp(cx-x,cy-y);if(q<cd){cd=q;ci=i}});
 if(ci>=0){if(bxBusy(b,ci,k)){toast('Клемма занята');return}w.off=false;w.g=false;w.lz=true;w.cl=ci;sfx('click');toast('Провод на клемме — закрути гайку');return}
 if(!w.off){w.off=true;w.lz=false;w.g=false;sfx('click');toast(WN(b,w)+': провод снят')}}
function bxTap(b,x,y){const G=bxGeo(b);
 // гайка клеммы шины
 let ci=-1,cd=15;G.cl.forEach(([cx,cy],i)=>{const q=hyp(cx-x,cy-y);if(q<cd){cd=q;ci=i}});
 if(ci>=0){const k=b.wires.findIndex((q,j)=>!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===ci);if(k<0){toast('Пустая клемма — на неё можно перекинуть провод');return}const w=b.wires[k];
  if(!w.lz){const load=boxLiveNow(b)&&wOk(w)&&(w.d<0?b.lights>0:S.dev[w.d].need>.3);if(load){b.spark=Math.max(b.spark,.8);burst(S.pl,b.px,b.py-10,'#ffe08a',10,140);sfx('zap')}
   if(boxRisk(S.P,b,load?1:.6))return;w.lz=true;sfx('click');toast(WN(b,w)+': гайка откручена'+(load?' — искра! Под нагрузкой опасно':''))}
  else{if(boxRisk(S.P,b))return;w.lz=false;sfx('switch');toast(WN(b,w)+': гайка закручена')}return}
 // заземление
 if(hyp(G.pe[0]-x,G.pe[1]-y)<16||hyp(G.gnd[0]-x,G.gnd[1]-y)<14){b.npe=!b.npe;sfx(b.npe?'click':'switch');toast(b.n+': заземление '+(b.npe?'откручено — корпус щита без защиты':'прикручено'));return}
 // слоты модулей
 for(let k=0;k<b.wires.length;k++){const lx=G.ln[k][0];if(Math.abs(lx-x)<17&&y>BXY.slot-8&&y<BXY.slotB+4){bxSlot(b,k,y<BXY.slot+34);return}}
 // нижняя клемма: замена сгоревшего провода
 b.wires.forEach((w,k)=>{const[lx,ly]=G.ln[k];if(w.hp<=0&&Math.abs(lx-x)<18&&Math.abs(ly-y)<22){if(rewire(S.P,b,k)){w.g=false;const f=bxFree(b,k);if(f<0)w.off=true;else{w.off=false;w.cl=f;w.lz=true;toast('Новый провод на клемме — закрути гайку')}}}})}
function bxSlot(b,k,lever){const w=b.wires[k],m=w.m;
 if(!m){const it=['brk','tgl'].find(q=>has(S.P,q));if(!it){toast('Нужен автомат или тумблер в инвентаре');return}if(boxRisk(S.P,b))return;takeOne(S.P,it);w.m={k:it,on:false,tr:0};sfx('click');toast(IT[it].s+' на линии «'+WN(b,w)+'» — включи рычажок');return}
 if(lever){m.on=!m.on;m.tr=0;sfx('switch');toast(WN(b,w)+': '+(m.on?'включено':'выключено'));return}
 if(m.on){toast('Сначала выключи '+(m.k==='brk'?'автомат':'тумблер'));return}if(boxRisk(S.P,b))return;if(!give(S.P,mk(m.k))){toast('Некуда положить');return}toast(IT[m.k].s+' снят');w.m=null;sfx('pick')}
function boxLidTap(d){if(S.lid===d){S.lid=null;openCon(d);return}const h=held(S.P);if(!h||h.k!=='screw'){toast('Возьми отвёртку в руку');return}if(boxDist(S.P,d.px,d.py)>40){toast('Подойди к щиту');return}if(d.cond<=0){toast('Корпус щита сгорел — сначала почини его');return}
 S.lid=d;openCon(d);sfx('switch')}
// ---- мини-руководство (кнопка «i» в шапке щитка) ----
let BGI=false;
function boxGuide(){return`<div class="bguide" id="bguide"${BGI?'':' hidden'}>
<h3>Что это</h3><p>Щиток раздаёт ток реактора по <b>линиям</b>: одна линия — свет отсеков, остальные — приборы (двигатель, насосы, пульты…). Ток приходит на <b>ввод</b> и идёт по медной <b>шине</b>, от неё провода — к линиям.</p>
<h3>Рубильник</h3><p>Выключает весь щит. Пока он включён, шина под током: любое касание проводов может ударить. Работай с выключенным — и не забудь включить обратно.</p>
<h3>Крышка</h3><p>Возьми <b>отвёртку</b> в руку → «Снять крышку». Без отвёртки внутрь не попасть.</p>
<h3>Гайки и провода</h3><p>Каждый провод прижат <b>гайкой</b> к клемме шины. Тап по гайке — открутить / закрутить. Открученный провод тяни пальцем: на свободную клемму (потом закрути гайку), в сторону — снять, на ⏚ — замыкание. Линия работает, только когда гайка закручена. Откручивать провод под нагрузкой — искра и риск удара.</p>
<h3>Слоты: автомат и тумблер</h3><p>Над каждой линией есть слот. Поставь в него предмет из инвентаря (магазин, фабрикатор, находки). <b>Тумблер</b> — просто включает и выключает линию. <b>Автомат</b> сам выбивает при перегрузе и замыкании, спасая провод от пожара. Верх модуля — рычажок, низ — снять (только выключенный). Выбитый автомат мигает красным — взведи рычажком. Инженеры-боты взводят сами.</p>
<h3>⏚ Корпус и заземление</h3><p>⏚ — металлический корпус щита. Жёлто-зелёный провод внизу соединяет его с корпусом лодки — это <b>заземление</b>. Если фазный провод коснётся ⏚: с заземлением — короткое замыкание, пожар, провод сгорает (с автоматом — только выбьет). Без заземления пожара нет, но сам щит под током и бьёт всех рядом, а в воде — сильнее.</p>
<h3>Перегруз</h3><p>Если приборы берут больше, чем выдерживает щит, провода греются: мигают красным, искрят и горят. Отключи лишнее или поставь автоматы.</p>
<h3>Сгоревший провод</h3><p>Чёрный провод не проводит ток. Нужен <b>провод</b> в инвентаре: тап по нижней клемме линии (или «Заменить» в обычном виде щита). Новый провод встаёт на клемму — закрути гайку.</p>
<h3>Удар током</h3><p>Инженер бьётся током редко, остальные — часто. Мокрый щит опаснее. Обесточь рубильником — и работай спокойно.</p><button data-a="binfo" class="bgx">Скрыть справку</button></div>`}
// перегрузка: автомат на нагруженной линии выбивает раньше, чем горит провод
function boxTripLoad(b){const L=b.wires.filter(w=>w.m&&w.m.k==='brk'&&w.m.on&&wOk(w));if(!L.length)return false;
 const ld=w=>w.d<0?b.lights:(S.dev[w.d].need||0);L.sort((a,c)=>ld(c)-ld(a));wTrip(b,L[0],'перегрузка');return true}
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='bxc')bxDown(e)});
document.addEventListener('pointermove',e=>{if(BXI)bxMove(e)});
document.addEventListener('pointerup',e=>{if(BXI)bxUp(e)});
document.addEventListener('pointercancel',()=>{BXI=null});
