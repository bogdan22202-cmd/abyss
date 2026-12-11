'use strict';
/* Щиток изнутри: крышка снимается отвёрткой. Сверху — шина питания с клеммами, снизу — клеммы линий (у каждого прибора своя),
   между ними провода. Верхний конец провода тащится пальцем: на клемму шины — линия под током, в сторону — отключена,
   на клемму корпуса ⏚ — короткое замыкание (искры, удар током, пожар, провод сгорает). Сгоревший провод меняется: провод в инвентаре + нажать его клемму. */
const wOk=w=>w.hp>0&&!w.off&&!w.g;
const wOn=w=>w.d<0?!w.off&&!w.g:!!(S.dev[w.d]&&S.dev[w.d].on)&&!w.g;
function wSet(w,on){if(w.d<0)w.off=!on;else if(S.dev[w.d]){S.dev[w.d].on=on;S.dev[w.d].offBot=null}}
function boxLiveNow(b){return boxLive(b)&&S.sub.out>1}
function boxRisk(c,b){if(!boxLiveNow(b))return false;if(Math.random()<shockP(c,b.wet)*.5){shockHit(c,'Щит под напряжением — выключи рубильник');return true}return false}
function boxShort(b,w){w.g=false;w.hp=0;if(w.d>=0&&S.dev[w.d])S.dev[w.d].on=false;b.cond=Math.max(0,b.cond-55);b.spark=1.5;b.heat=1;
 ignite(b.r,b.px,.45);const rs=S.rs[b.r];rs.smoke=Math.min(1,(rs.smoke||0)+.3);burst(S.pl,b.px,b.py-10,'#ffe08a',26,220);sfx('zap');
 toast(b.n+': короткое замыкание! Пожар у щита','sc'+b.i);for(const c of S.crew)if(!c.dead&&!c.out&&hyp(c.x-b.px,c.y-b.py)<46)shockHit(c,'Короткое замыкание')}
function boxShorts(){for(const b of S.boxes)if(boxLiveNow(b))for(const w of b.wires)if(w.g)boxShort(b,w)}
function boxClamps(b){return Math.max(6,b.wires.length+2)}

// ---- открытая крышка: рисунок и касания ----
let BXI=null;// {b, drag:{k,x,y}}
function boxInHTML(d){return`<div class="bxin"><canvas id="bxc"></canvas></div><p class="note" id="bxs"></p>
 <div class="row"><button data-a="lid">Закрыть крышку</button><button class="lever" data-a="main" id="bmain"><i></i><span id="bmaint"></span></button></div>
 <p class="note">Тяни верхний конец провода: на клемму шины — линия под током, в сторону — отключена. На ⏚ корпус — короткое замыкание: искры, удар током и пожар. Сгоревший провод (чёрный): провод в инвентаре, нажми его нижнюю клемму. Под напряжением может ударить током — безопаснее выключить рубильник.</p>`}
function bxGeo(b,W,H){const n=boxClamps(b),m=b.wires.length,cl=[],ln=[];for(let i=0;i<n;i++)cl.push([110+i*(W-150)/(n-1),62]);
 for(let k=0;k<m;k++)ln.push([110+k*(W-150)/Math.max(1,m-1),H-70]);return{cl,ln,gnd:[42,H-70],inp:[42,62]}}
function bxTop(b,w,k,G){if(w.g)return G.gnd;if(wOn(w)&&w.hp>0){const c=G.cl[w.cl!=null?w.cl:k]||G.cl[k];return c}const l=G.ln[k];return[l[0]+14,l[1]-58]}
function boxInDraw(b){const c=$('bxc');if(!c)return;const r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),W=600,H=300;
 if(c.width!==Math.round(r.width*k)){c.width=Math.round(r.width*k);c.height=Math.round(r.width*k*H/W)}const g=c.getContext('2d'),s=c.width/W;g.setTransform(s,0,0,s,0,0);
 const t=S.t,live=boxLiveNow(b),G=bxGeo(b,W,H),BC=['#d8503a','#e0b040','#4aa0e0','#5ac06a','#b070e0','#e08a3a','#40c8c0','#e06aa0'];
 // корпус щита
 g.fillStyle='#1b2428';g.fillRect(0,0,W,H);g.fillStyle='#232f34';g.fillRect(8,8,W-16,H-16);g.strokeStyle='#4a5a60';g.lineWidth=2;g.strokeRect(8,8,W-16,H-16);
 g.fillStyle='#5a6a70';for(const[x,y]of[[16,16],[W-16,16],[16,H-16],[W-16,H-16]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}
 // шина
 g.fillStyle=live?'#c88a3a':'#7a5a30';g.fillRect(G.inp[0],56,W-40-G.inp[0],12);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(G.inp[0],56,W-40-G.inp[0],2);
 g.font='700 11px Inter, sans-serif';g.fillStyle='#e8d8b0';g.textAlign='center';g.fillText('ВВОД',G.inp[0],38);g.fillText(live?'⚡ под током':b.main?'нет тока':'рубильник выкл.',W/2,38);
 g.fillStyle='#3a2a1a';g.beginPath();g.arc(G.inp[0],62,11,0,7);g.fill();g.strokeStyle='#e0b060';g.lineWidth=2;g.stroke();
 G.cl.forEach(([x,y],i)=>{const busy=b.wires.some((w,j)=>wOn(w)&&w.hp>0&&!w.g&&(w.cl!=null?w.cl:j)===i);g.fillStyle=busy?'#d0b070':'#8a7a5a';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.strokeStyle='#2a2010';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.stroke()});
 // корпус ⏚
 const[gx,gy]=G.gnd;g.fillStyle='#2a3238';g.beginPath();g.arc(gx,gy,13,0,7);g.fill();g.strokeStyle='#9aa8ae';g.lineWidth=2;g.stroke();g.strokeStyle='#cfd8dc';g.beginPath();g.moveTo(gx,gy-8);g.lineTo(gx,gy);g.moveTo(gx-8,gy);g.lineTo(gx+8,gy);g.moveTo(gx-5,gy+4);g.lineTo(gx+5,gy+4);g.moveTo(gx-2,gy+8);g.lineTo(gx+2,gy+8);g.stroke();
 g.fillStyle='#9aa8ae';g.font='700 10px Inter, sans-serif';g.fillText('КОРПУС',gx,gy+28);
 // линии и провода
 b.wires.forEach((w,k)=>{const[lx,ly]=G.ln[k],col=w.hp<=0?'#151515':BC[k%BC.length],dr=BXI&&BXI.drag&&BXI.drag.k===k;let[tx,ty]=dr?[BXI.drag.x,BXI.drag.y]:bxTop(b,w,k,G);
  const hot=w.hp>0&&w.hp<35;g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(lx,ly);g.bezierCurveTo(lx,ly-60,tx,ty+60,tx,ty);g.stroke();
  g.strokeStyle=hot&&Math.sin(t*10)>0?'#ff5a3a':col;g.lineWidth=5;g.stroke();if(w.hp>0){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.2;g.stroke()}
  g.fillStyle=w.hp<=0?'#333':'#c8b890';g.beginPath();g.arc(tx,ty,dr?7:5,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=1;g.stroke();
  // нижняя клемма и подпись
  g.fillStyle='#3a4448';g.fillRect(lx-12,ly-6,24,16);g.strokeStyle='#8a9aa0';g.strokeRect(lx-12,ly-6,24,16);g.fillStyle='#c0c8cc';g.beginPath();g.arc(lx,ly+2,4,0,7);g.fill();
  const on=wOn(w)&&w.hp>0&&live;g.fillStyle=on?'#6effb0':w.hp<=0?'#ff6b6b':'#55666c';g.beginPath();g.arc(lx,ly+22,4,0,7);g.fill();
  const x=w.d>=0?S.dev[w.d]:null,nm=x&&x.k==='turret'?'Пульт '+((x.ti|0)+1):WN(b,w);g.fillStyle=w.hp<=0?'#ff8a7a':'#d8e4e8';g.font='600 10px Inter, sans-serif';g.fillText(nm.length>13?nm.slice(0,12)+'…':nm,lx,ly+40);
  g.fillStyle='#7a8a90';g.font='500 9px Inter, sans-serif';g.fillText(w.hp<=0?'сгорел':x?(ROOMS[x.r]||{n:''}).n.slice(0,13):'свет',lx,ly+52)});
 g.textAlign='start';g.lineCap='butt';
 if(b.spark>0){g.fillStyle='rgba(255,230,140,'+Math.min(.5,b.spark*.4).toFixed(2)+')';g.fillRect(0,0,W,H)}}
function bxPt(e){const c=$('bxc'),r=c.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.width]}
function bxDown(e){const b=S.con;if(!b||S.lid!==b)return;const[x,y]=bxPt(e),G=bxGeo(b,600,300);let best=-1,bd=26;
 b.wires.forEach((w,k)=>{if(w.hp<=0)return;const[tx,ty]=bxTop(b,w,k,G),q=hyp(tx-x,ty-y);if(q<bd){bd=q;best=k}});
 if(best>=0){BXI={b,drag:{k:best,x,y}};$('bxc').setPointerCapture(e.pointerId);e.preventDefault();return}
 b.wires.forEach((w,k)=>{const[lx,ly]=G.ln[k];if(w.hp<=0&&Math.abs(lx-x)<18&&Math.abs(ly-y)<22){if(boxDist(S.P,b.px,b.py)>40){toast('Подойди к щиту');return}if(rewire(S.P,b,k)){w.cl=bxFree(b,k);wSet(w,false)}invDirty=1}})}
function bxMove(e){if(!BXI||!BXI.drag)return;const[x,y]=bxPt(e);BXI.drag.x=x;BXI.drag.y=y}
function bxFree(b,k){const n=boxClamps(b),used=new Set();b.wires.forEach((w,j)=>{if(j!==k&&wOn(w)&&!w.g)used.add(w.cl!=null?w.cl:j)});if(!used.has(k)&&k<n)return k;for(let i=0;i<n;i++)if(!used.has(i))return i;return k}
function bxUp(e){if(!BXI||!BXI.drag)return;const b=BXI.b,k=BXI.drag.k,w=b.wires[k],[x,y]=bxPt(e),G=bxGeo(b,600,300);BXI=null;if(!w||S.con!==b)return;
 if(boxDist(S.P,b.px,b.py)>40){toast('Подойди к щиту');return}
 let ci=-1,cd=22;G.cl.forEach(([cx,cy],i)=>{const q=hyp(cx-x,cy-y);if(q<cd){cd=q;ci=i}});
 const was=[wOn(w),w.cl,w.g];
 if(hyp(G.gnd[0]-x,G.gnd[1]-y)<26){if(boxRisk(S.P,b))return;w.g=true;wSet(w,false);sfx('switch');if(boxLiveNow(b))boxShort(b,w);else toast(b.n+': провод на корпусе — включится ток, будет замыкание!');return}
 if(ci>=0){const busy=b.wires.some((q,j)=>j!==k&&wOn(q)&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===ci);if(busy){toast('Клемма занята');return}
  if(boxRisk(S.P,b))return;w.g=false;w.cl=ci;wSet(w,true);sfx('switch');if(!was[0])toast(WN(b,w)+': подключено');return}
 if(was[0]||was[2]){if(boxRisk(S.P,b))return;w.g=false;wSet(w,false);sfx('switch');toast(WN(b,w)+': отключено')}}
function boxLidTap(d){if(S.lid===d){S.lid=null;openCon(d);return}const h=held(S.P);if(!h||h.k!=='screw'){toast('Возьми отвёртку в руку');return}if(boxDist(S.P,d.px,d.py)>40){toast('Подойди к щиту');return}if(d.cond<=0){toast('Корпус щита сгорел — сначала почини его');return}
 S.lid=d;openCon(d);sfx('switch')}
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='bxc')bxDown(e)});
document.addEventListener('pointermove',e=>{if(BXI)bxMove(e)});
document.addEventListener('pointerup',e=>{if(BXI)bxUp(e)});
document.addEventListener('pointercancel',()=>{BXI=null});
