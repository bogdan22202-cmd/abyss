'use strict';
/* Щиток изнутри (v64). Крышка снимается отвёрткой. Сверху — шина с клеммами под гайку, снизу — клеммы линий (у каждого прибора своя),
   над ними слоты модулей (автомат / тумблер). Провод: w.cl — клемма шины, w.lz — гайка откручена (провод болтается, тока нет),
   w.off — снят и висит, w.g — лежит на корпусе ⏚, w.m — модуль линии {k:'brk'|'tgl', on, tr(выбит)}.
   Заземление щита b.npe — жёлто-зелёный провод откручен: замыкание на корпус уже не пожар, а корпус щита под током (b.hv) — бьёт всех рядом. */
const wOn=w=>!w.off&&!w.lz&&!w.g&&(!w.m||w.m.on&&(w.m.k!=='rel'||!!w.m.c));
const wOk=w=>!!w&&w.hp>0&&wOn(w);
const wPh=w=>w.g&&w.hp>0&&(!w.m||w.m.on);// фаза на корпусе
function wSet(w,on){w.off=!on;w.lz=false;w.g=false}
function boxLiveNow(b){return boxLive(b)&&S.sub.out>1}
function boxRisk(c,b,k=.5){if(!boxLiveNow(b))return false;if(Math.random()<shockP(c,b.wet)*k){shockHit(c,'Щит под напряжением — выключи рубильник');return true}return false}
function wTrip(b,w,why){w.m.on=false;w.m.tr=1;b.spark=Math.max(b.spark,.5);sfx('switch');toast(b.n+': автомат выбило — '+WN(b,w)+(why?' ('+why+')':''),'tr'+b.i)}
function boxShort(b,w){if(w.m&&w.m.k==='brk'&&w.m.on){wTrip(b,w,'замыкание на корпус');return}
 w.g=false;w.off=true;w.hp=0;b.cond=Math.max(0,b.cond-55);b.spark=1.5;b.heat=1;
 ignite(b.r,b.px,.45);const rs=S.rs[b.r];rs.smoke=Math.min(1,(rs.smoke||0)+.3);burst(S.pl,b.px,b.py-10,'#ffe08a',26,220);sfx('zap');
 toast(b.n+': короткое замыкание! Пожар у щита','sc'+b.i);for(const c of S.crew)if(!c.dead&&!c.out&&hyp(c.x-b.px,c.y-b.py)<46)shockHit(c,'Короткое замыкание')}
// реле: модуль линии {k:'rel', on — рычажок, md — датчик, c — контакт замкнут}. Датчик смотрит в отсек прибора (насос — в свои отсеки)
const RELM=[['w','ВОДА','есть вода'],['o','O₂','мало кислорода'],['p','ТОК','лишний ток'],['c','ЛЮДИ','люди в отсеке'],['f','ПОЖАР','нет пожара']];
function relRooms(b,w){const d=w.d>=0&&S.dev[w.d];return d?(d.k==='pump'&&d.serve?d.serve:[d.r]):[b.r]}

function relaySignal(md,R,was){
 switch(md){
 case 'w':{const f=Math.max(...R.map(i=>S.rs[i].w/ROOMS[i].vol));return f>.08||f>=.02&&was}
 case 'o':{const o=Math.min(...R.map(i=>S.rs[i].o2));return o<70||o<=90&&was}
 case 'p':return S.sub.pw>=.999&&!S.sub.shed;
 case 'c':return S.crew.some(q=>!q.dead&&!q.out&&R.includes(q.room));
 case 'f':return !R.some(i=>S.rs[i].fire>.05);
 default:return false
 }
}
// Датчики с гистерезисом помнят свои состояния независимо от выхода реле.
function relayContact(m,R){
 m.a=relaySignal(m.md||'w',R,m.a==null?!!m.c:m.a);
 if(!m.second)return m.a;
 m.b=relaySignal(m.second,R,!!m.b);
 return m.or?m.a||m.b:m.a&&m.b
}
function relayPreset(m,d,lighting){
 const r=d&&d.relay;
 m.md=r?r[0]:lighting?'c':d&&d.k==='pump'?'w':d&&d.k==='o2'?'o':'p';
 if(r&&r[1]){m.second=r[1];m.or=!!r[2]}
}
function relTick(){for(const b of S.boxes)for(const w of b.wires){const m=w.m;if(!m||m.k!=='rel')continue;const was=!!m.c,c=relayContact(m,relRooms(b,w));
 m.c=c;if(c!==was&&m.on&&boxLiveNow(b)&&S.lid===b)sfx('click')}}
function boxShorts(dt=.05){relTick();for(const b of S.boxes){const live=boxLiveNow(b),ph=live&&b.wires.some(wPh);
  if(ph&&!b.npe){for(const w of b.wires)if(wPh(w)&&boxLiveNow(b))boxShort(b,w);b.hv=false;continue}
  b.hv=live&&!!b.npe&&(ph||b.wet);
  if(b.hv)for(const c of S.crew)if(!c.dead&&!c.out&&!(c.stunT>0)&&hyp(c.x-b.px,c.y-b.py)<26&&Math.random()<dt*(b.wet?1.2:.5)*gloveK(c,b.wet))shockHit(c,'Корпус щита под током — нет заземления')}}
function boxClamps(b){return Math.max(6,b.wires.length+2)}
function boxDefaults(b){b.wires.forEach((w,k)=>{if(w.cl==null)w.cl=k})}

// ---- открытая крышка: рисунок и касания ----
// Схема живёт в координатах (a — вдоль шины, d — от шины к линиям). Горизонтальный экран: x=a, y=d.
// Вертикальный: шина идёт сверху вниз слева, линии уходят вправо (x=d, y=a+20). Текст и значки всегда рисуются прямо.
const BXA=600,BXY={bus:62,slot:196,slotB:246,ln:272,hang:132};
let BXI=null,BXP=false;// {b,k(провод)|-1,x0,y0,x,y,mv}; BXP — вертикальная раскладка
const bxDim=()=>BXP?[420,650]:[600,340];
const bxS=(a,d)=>BXP?[d,a+50]:[a,d];// схема → экран
function boxInHTML(d){return`<div class="bxin"><canvas id="bxc"></canvas></div><p class="note" id="bxs"></p>
 <div class="row"><button data-a="lid">Закрыть крышку</button><button class="lever" data-a="main" id="bmain"><i></i><span id="bmaint"></span></button></div>
 <p class="note">Подробно — кнопка «i» вверху. Коротко: гайку откручивает отвёртка, открученный провод тянется пальцем, автомат в слоте защищает линию, заземление внизу слева.</p>`}
function bxGeo(b){const n=boxClamps(b),m=b.wires.length,cl=[],ln=[],a0=130,a1=BXA-40;for(let i=0;i<n;i++)cl.push([a0+i*(a1-a0)/(n-1),BXY.bus]);
 for(let k=0;k<m;k++)ln.push([a0+k*(a1-a0)/Math.max(1,m-1),BXY.ln]);return{cl,ln,gnd:[42,206],pe:[42,300],inp:[42,BXY.bus],sw:[90,BXY.bus]}}
function bxTop(b,w,k,G){if(w.g)return[G.gnd[0]+14,G.gnd[1]-12];if(!w.off&&w.hp>0){const c=G.cl[w.cl!=null?w.cl:k]||G.cl[k];return w.lz?[c[0]+5,c[1]+12]:c}const l=G.ln[k];return[l[0]+16,BXY.hang]}
const bxBusy=(b,ci,k)=>b.wires.some((q,j)=>j!==k&&!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===ci);
function bxNut(g,x,y,loose){g.save();g.translate(x,y);if(loose){g.translate(2,-2);g.rotate(.5)}
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(1.5,2,10,0,7);g.fill();
 g.fillStyle=loose?'#e2cf92':'#c8a860';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(Math.cos(a)*9,Math.sin(a)*9)}g.closePath();g.fill();
 g.strokeStyle='#2a2010';g.lineWidth=1.4;g.stroke();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(-7.8,-4.5);g.lineTo(0,-9);g.lineTo(7.8,-4.5);g.lineTo(0,-5);g.closePath();g.fill();
 g.fillStyle='#9a9a8a';g.beginPath();g.arc(0,0,3.8,0,7);g.fill();g.strokeStyle='#4a4a3a';g.lineWidth=1;g.stroke();g.strokeStyle='#3a3a2a';g.lineWidth=1.4;g.beginPath();g.moveTo(-2.6,0);g.lineTo(2.6,0);g.stroke();g.restore()}
function bxLug(g,x,y,col){g.fillStyle='#1a1a1a';g.beginPath();g.arc(x,y,12.5,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,11,0,7);g.fill();g.fillStyle='#b8b0a0';g.beginPath();g.arc(x,y,6,0,7);g.fill()}
function bxMod(g,x,w,live,t){const y0=BXY.slot,y1=BXY.slotB,m=w.m;
 if(!m){g.setLineDash([3,3]);g.strokeStyle='rgba(160,180,186,.45)';g.lineWidth=1;g.strokeRect(x-18,y0,36,y1-y0);g.setLineDash([]);return}
 if(!shipFixture(g,MODULE_PLATES[m.k],x-18,y0,36,y1-y0)){
  g.fillStyle=m.k==='rel'?'#2f5446':m.k==='brk'?'#e8ecee':'#3a3f44';
  g.beginPath();g.roundRect(x-18,y0,36,y1-y0,4);g.fill();g.strokeStyle='#111';g.lineWidth=1.2;g.stroke()
 }
 if(m.k==='rel'){g.fillStyle='#22282c';g.fillRect(x-6,y0+5,12,22);g.fillStyle=m.on?'#3ac060':'#e0e0e0';g.fillRect(x-5,m.on?y0+6:y0+17,10,9);
  g.fillStyle='#0e1612';g.fillRect(x-16,y0+31,32,13);g.fillStyle=m.on?(m.c?'#6effb0':'#e0b040'):'#6a7a72';g.font='700 8px Inter, sans-serif';g.textAlign='center';g.fillText((RELM.find(q=>q[0]===(m.md||'w'))||RELM[0])[1],x,y0+41);g.textAlign='start';
  g.fillStyle=m.on&&m.c&&live?'#6effb0':m.on?'#e0b040':'#55666c';g.beginPath();g.arc(x+12,y0+5,2.5,0,7);g.fill();return}
 if(m.k==='brk'){g.fillStyle='#22282c';g.fillRect(x-6,y0+5,12,22);g.fillStyle=m.on?'#3ac060':m.tr?'#e04030':'#e0e0e0';g.fillRect(x-5,m.on?y0+6:y0+17,10,9)}
 else{g.fillStyle='#22282c';g.beginPath();g.arc(x,y0+17,7,0,7);g.fill();g.strokeStyle='#d0d8dc';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x,y0+17);g.lineTo(x,y0+(m.on?5:29));g.stroke()}
 g.fillStyle=m.on&&live?'#6effb0':m.tr&&Math.sin(t*8)>0?'#ff5a3a':'#55666c';g.beginPath();g.arc(x+12,y0+5,2.5,0,7);g.fill()}
function bxMain(g,b,live){const[a,d]=bxGeo(b).sw;// рубильник на вводе: два контакта на шине и нож с ручкой
 g.fillStyle='#2a3236';g.beginPath();g.roundRect(a-18,d-30,36,60,5);g.fill();g.strokeStyle='#6a7a80';g.lineWidth=1.5;g.stroke();
 g.fillStyle='#8a7040';g.fillRect(a-14,d-4,8,8);g.fillRect(a+6,d-4,8,8);
 g.save();g.translate(a-10,d);g.rotate(b.main?0:-1.05);g.fillStyle=b.main?'#e0b060':'#8a8a80';g.fillRect(0,-3,24,6);g.fillStyle='#d04030';g.beginPath();g.roundRect(18,-6,12,12,3);g.fill();g.restore()}
function boxInDraw(b){const c=$('bxc');if(!c)return;boxDefaults(b);const port=innerHeight>innerWidth;if(port!==BXP){BXP=port;c.width=0}
 const[W,H]=bxDim(),r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);
 if(c.width!==Math.round(r.width*k)){c.width=Math.round(r.width*k);c.height=Math.round(r.width*k*H/W)}const g=c.getContext('2d'),s=c.width/W;
 const t=S.t,live=boxLiveNow(b),G=bxGeo(b),BC=['#d8503a','#e0b040','#4aa0e0','#5ac06a','#b070e0','#e08a3a','#40c8c0','#e06aa0'];
 const scr=()=>g.setTransform(s,0,0,s,0,0),sch=()=>BXP?g.setTransform(0,s,s,0,0,50*s):scr();
 const TX=(txt,a,d,ox,oy,font,col,al)=>{const[X,Y]=bxS(a,d);scr();g.font=font;g.fillStyle=col;g.textAlign=al||'center';g.fillText(txt,X+ox,Y+oy);sch()};
 // корпус щита (экран)
 scr();g.fillStyle=b.hv&&Math.sin(t*12)>0?'#3a2a20':'#1b2428';g.fillRect(0,0,W,H);g.fillStyle='#232f34';g.fillRect(8,8,W-16,H-16);g.strokeStyle=b.hv?'#ff7a4a':'#4a5a60';g.lineWidth=2;g.strokeRect(8,8,W-16,H-16);
 g.fillStyle='#5a6a70';for(const[x,y]of[[16,16],[W-16,16],[16,H-16],[W-16,H-16]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}
 sch();
 // DIN-рейка под слоты
 g.fillStyle='#3e4a50';g.fillRect(110,BXY.slot+14,BXA-130,10);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(110,BXY.slot+14,BXA-130,2);
 // ввод → рубильник → шина
 g.fillStyle='#7a5a30';g.fillRect(G.inp[0],BXY.bus-7,G.sw[0]-G.inp[0],14);
 g.fillStyle=live?'#c88a3a':'#7a5a30';g.fillRect(G.sw[0],BXY.bus-7,BXA-40-G.sw[0],14);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(G.sw[0],BXY.bus-7,BXA-40-G.sw[0],2);
 g.fillStyle='#3a2a1a';g.beginPath();g.arc(G.inp[0],BXY.bus,11,0,7);g.fill();g.strokeStyle='#e0b060';g.lineWidth=2;g.stroke();
 bxMain(g,b,live);
 // заземление: ⏚ корпус щита → жёлто-зелёный провод → болт корпуса лодки
 const[ga,gd]=G.gnd,[pa,pd]=G.pe;g.lineCap='round';g.beginPath();
 if(!b.npe){g.moveTo(ga,gd+14);g.lineTo(pa,pd-6)}else{g.moveTo(pa,pd-6);g.quadraticCurveTo(pa+26,pd-30,pa+20,pd-48)}
 g.strokeStyle='#2a8a3a';g.lineWidth=6;g.stroke();g.setLineDash([6,6]);g.strokeStyle='#e8d040';g.stroke();g.setLineDash([]);
 g.fillStyle='#2a3238';g.beginPath();g.arc(ga,gd,14,0,7);g.fill();g.strokeStyle='#9aa8ae';g.lineWidth=2;g.stroke();
 {const[X,Y]=bxS(ga,gd);scr();g.strokeStyle='#cfd8dc';g.lineWidth=2;g.beginPath();g.moveTo(X,Y-8);g.lineTo(X,Y);g.moveTo(X-8,Y);g.lineTo(X+8,Y);g.moveTo(X-5,Y+4);g.lineTo(X+5,Y+4);g.moveTo(X-2,Y+8);g.lineTo(X+2,Y+8);g.stroke();sch()}
 // провода: толстые от шины до слота, тонкие после автомата/тумблера
 const sp=b.wires.length>1?G.ln[1][0]-G.ln[0][0]:200;
 b.wires.forEach((w,k)=>{const[la,ld]=G.ln[k],col=w.hp<=0?'#151515':BC[k%BC.length],dr=BXI&&BXI.mv&&BXI.k===k;const[ta,td]=dr?[BXI.x,BXI.y]:bxTop(b,w,k,G);
  const hot=w.hp>0&&w.hp<35,by=BXY.slot,thin=!!w.m;g.lineCap='round';
  g.strokeStyle='#111';g.lineWidth=thin?4:8;g.beginPath();g.moveTo(la,thin?BXY.slotB:by);g.lineTo(la,ld-6);g.stroke();g.strokeStyle=col;g.lineWidth=thin?2.4:6;g.stroke();
  g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=8;g.beginPath();g.moveTo(la,by);g.bezierCurveTo(la,by-60,ta,td+60,ta,td);g.stroke();
  g.strokeStyle=hot&&Math.sin(t*10)>0?'#ff5a3a':col;g.lineWidth=6;g.stroke();if(w.hp>0){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.4;g.stroke()}
  const onClamp=!w.off&&!w.g&&w.hp>0&&!dr;if(onClamp)bxLug(g,ta,td,col);else{g.fillStyle=w.hp<=0?'#333':'#d8c8a0';g.beginPath();g.arc(ta,td,dr?7:5,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=1;g.stroke()}
  bxMod(g,la,w,live,t);
  // нижняя клемма
  g.fillStyle='#3a4448';g.fillRect(la-12,ld-6,24,16);g.strokeStyle='#8a9aa0';g.lineWidth=1;g.strokeRect(la-12,ld-6,24,16);g.fillStyle='#c0c8cc';g.beginPath();g.arc(la,ld+2,4,0,7);g.fill();
  g.fillStyle=wOk(w)&&live?'#6effb0':w.hp<=0?'#ff6b6b':'#55666c';g.beginPath();g.arc(la-18,ld+2,3.5,0,7);g.fill()});
 // гайки на клеммах шины — поверх наконечников проводов
 G.cl.forEach(([a,d],i)=>{const w=b.wires.find((q,j)=>!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===i);bxNut(g,a,d,!!(w&&w.lz))});
 bxNut(g,pa,pd,!!b.npe);
 // надписи
 const F=(n,w=700)=>w+' '+n+'px Inter, sans-serif';
 if(BXP){TX('ВВОД',42,BXY.bus,0,-16,F(10),'#e8d8b0');scr();g.font=F(11);g.textAlign='center';g.fillStyle='#e8d8b0';g.fillText('ШИНА · '+(live?'⚡ под током':b.main?'нет тока':'рубильник выкл.'),W/2,28);if(b.hv){g.fillStyle='#ff8a5a';g.fillText('⚠ КОРПУС ЩИТА ПОД ТОКОМ',W/2,44)}sch();TX('РУБИЛЬНИК',G.sw[0],G.sw[1],40,4,F(8),b.main?'#e0b060':'#8a9aa0','left')}
 else{TX('ВВОД',42,BXY.bus,0,-20,F(11),'#e8d8b0');TX('ШИНА · '+(live?'⚡ под током':b.main?'нет тока':'рубильник выкл.'),BXA/2+40,38,0,0,F(11),'#e8d8b0');
  if(b.hv)TX('⚠ КОРПУС ЩИТА ПОД ТОКОМ',BXA/2+40,22,0,0,F(11),'#ff8a5a');TX('РУБИЛЬНИК',G.sw[0],G.sw[1],0,42,F(8),b.main?'#e0b060':'#8a9aa0')}
 TX('КОРПУС',ga,gd,0,BXP?-20:-20,F(9),'#9aa8ae');TX(b.npe?'НЕТ ЗЕМЛИ':'ЗЕМЛЯ',pa,pd,0,22,F(8),b.npe?'#ff8a6a':'#9ad0a0');
 b.wires.forEach((w,k)=>{const[la,ld]=G.ln[k],m=w.m,y0=BXY.slot,y1=BXY.slotB,mid=(y0+y1)/2;
  if(m){if(m.k!=='rel'){if(BXP)TX(m.k==='brk'?'АВТОМАТ':'ТУМБЛЕР',la,mid,0,-20,F(7),'#c8d4d8');else TX(m.k==='brk'?'АВТОМАТ':'ТУМБЛЕР',la,y1,0,-4,F(6.5),m.k==='brk'?'#30383c':'#c0c8cc')}}
  else{const[X,Y]=bxS(la,BXP?y0+12:mid);scr();g.fillStyle='rgba(20,28,32,.92)';g.beginPath();g.roundRect(X-22,Y-7,44,13,4);g.fill();g.font=F(6.5,600);g.textAlign='center';g.fillStyle='#ffaa80';g.fillText('нет защиты',X,Y+3);sch()}
  const x=w.d>=0?S.dev[w.d]:null,nm=x&&x.k==='turret'?'Пульт '+((x.ti|0)+1):WN(b,w),bad=w.g||w.hp<=0||(m&&m.tr);
  scr();g.font=F(10,600);const fw=BXP?W-(ld+24)-14:sp-8,nm2=bxFit(g,nm,fw);sch();
  if(BXP){TX(nm2,la,ld,22,-1,F(10,600),w.hp<=0?'#ff8a7a':'#d8e4e8','left');TX(wState(w),la,ld,22,11,F(9,500),bad?'#ff9a7a':'#7a8a90','left')}
  else{TX(nm2,la,ld,0,26,F(10,600),w.hp<=0?'#ff8a7a':'#d8e4e8');TX(wState(w),la,ld,0,38,F(9,500),bad?'#ff9a7a':'#7a8a90')}});
 scr();g.textAlign='start';g.lineCap='butt';
 if(b.spark>0){g.fillStyle='rgba(255,230,140,'+Math.min(.5,b.spark*.4).toFixed(2)+')';g.fillRect(0,0,W,H)}}
function bxFit(g,s,w){if(g.measureText(s).width<=w)return s;while(s.length>2&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'}
function relayLabel(m){
 const name=k=>(RELM.find(q=>q[0]===k)||RELM[0])[1];
 return name(m.md)+(m.second?(m.or?' ∨ ':' ∧ ')+name(m.second):'')
}
function wState(w){return w.hp<=0?'сгорел':w.g?'на корпусе!':w.off?(w.d>=0?'снят · тап по концу — в руку':'снят'):w.lz?'гайка откручена':w.m&&w.m.k==='rel'&&w.m.on?(w.m.c?'✓ ':'… ')+relayLabel(w.m):w.m&&!w.m.on?(w.m.tr?'автомат выбит':'выключен'):'подключён'}
function bxPt(e){const c=$('bxc'),r=c.getBoundingClientRect(),W=bxDim()[0],X=(e.clientX-r.left)*W/r.width,Y=(e.clientY-r.top)*W/r.width;return BXP?[Y-50,X]:[X,Y]}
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
 // рубильник на схеме
 if(Math.abs(G.sw[0]-x)<22&&Math.abs(G.sw[1]-y)<32){b.main=!b.main;b.offBot=null;sfx('switch');toast(b.n+': рубильник '+(b.main?'включён':'выключен'));return}
 // висящий провод прибора — в руку
 {const k=b.wires.findIndex((w,j)=>w.off&&w.hp>0&&w.d>=0&&hyp(bxTop(b,w,j,G)[0]-x,bxTop(b,w,j,G)[1]-y)<18);if(k>=0){cabTake(b,k);return}}
 // гайка клеммы шины
 let ci=-1,cd=15;G.cl.forEach(([cx,cy],i)=>{const q=hyp(cx-x,cy-y);if(q<cd){cd=q;ci=i}});
 if(ci>=0){const k=b.wires.findIndex((q,j)=>!q.off&&!q.g&&q.hp>0&&(q.cl!=null?q.cl:j)===ci);if(k<0){if(S.P.cab){cabPut(b,ci);return}toast('Пустая клемма — на неё можно перекинуть провод');return}const w=b.wires[k];
  if(!w.lz){const load=boxLiveNow(b)&&wOk(w)&&(w.d<0?b.lights>0:S.dev[w.d].need>.3);if(load){b.spark=Math.max(b.spark,.8);burst(S.pl,b.px,b.py-10,'#ffe08a',10,140);sfx('zap')}
   if(boxRisk(S.P,b,load?1:.6))return;w.lz=true;sfx('click');toast(WN(b,w)+': гайка откручена'+(load?' — искра! Под нагрузкой опасно':''))}
  else{if(boxRisk(S.P,b))return;w.lz=false;sfx('switch');toast(WN(b,w)+': гайка закручена')}return}
 // заземление
 if(hyp(G.pe[0]-x,G.pe[1]-y)<16||hyp(G.gnd[0]-x,G.gnd[1]-y)<14){b.npe=!b.npe;sfx(b.npe?'click':'switch');toast(b.n+': заземление '+(b.npe?'откручено — корпус щита без защиты':'прикручено'));return}
 // слоты модулей
 for(let k=0;k<b.wires.length;k++){const lx=G.ln[k][0];if(Math.abs(lx-x)<20&&y>BXY.slot-8&&y<BXY.slotB+4){bxSlot(b,k,y<BXY.slot+34);return}}
 // нижняя клемма: замена сгоревшего провода
 b.wires.forEach((w,k)=>{const[lx,ly]=G.ln[k];if(w.hp<=0&&Math.abs(lx-x)<18&&Math.abs(ly-y)<22){if(rewire(S.P,b,k)){w.g=false;const f=bxFree(b,k);if(f<0)w.off=true;else{w.off=false;w.cl=f;w.lz=true;toast('Новый провод на клемме — закрути гайку')}}}})}
function bxSlot(b,k,lever){const w=b.wires[k],m=w.m;
 if(!m){const it=['brk','tgl','rel'].find(q=>has(S.P,q));if(!it){toast('Нужен автомат, тумблер или реле в инвентаре');return}if(boxRisk(S.P,b))return;takeOne(S.P,it);w.m={k:it,on:false,tr:0};if(it==='rel'){relayPreset(w.m,S.dev[w.d],w.d<0);relTick()}sfx('click');toast(IT[it].s+' на линии «'+WN(b,w)+'» — включи рычажок');return}
 if(lever){m.on=!m.on;m.tr=0;sfx('switch');toast(WN(b,w)+': '+(m.on?'включено':'выключено'));return}
 if(m.k==='rel'&&m.on){const i=RELM.findIndex(q=>q[0]===(m.md||'w')),n=RELM[(i+1)%RELM.length];m.md=n[0];m.second=null;m.a=false;relTick();sfx('click');toast(WN(b,w)+': реле по датчику «'+n[2]+'»');return}
 if(m.on){toast('Сначала выключи '+(m.k==='brk'?'автомат':'тумблер'));return}if(boxRisk(S.P,b))return;if(!give(S.P,mk(m.k))){toast('Некуда положить');return}toast(IT[m.k].s+' снят');w.m=null;sfx('pick')}
function boxLidTap(d){if(S.lid===d){S.lid=null;openCon(d);return}const h=held(S.P);if(!h||h.k!=='screw'){toast('Возьми отвёртку в руку');return}if(boxDist(S.P,d.px,d.py)>40){toast('Подойди к щиту');return}if(d.cond<=0){toast('Корпус щита сгорел — сначала почини его');return}
 S.lid=d;openCon(d);sfx('switch')}
// ---- провод в руке (v67): снятый провод прибора уносится к другому щиту ----
const CABMAX=56*T;
function boxReidx(b){b.cap=0;b.wires.forEach((w,k)=>{if(w.d>=0)S.dev[w.d].wi=k})}
function bxWL(b){const q=S.P&&S.P.cab;return q&&q.from===b.i?b.wires.concat([{d:q.d,hp:q.hp,cl:null,off:true}]):b.wires}// для сохранения: провод в руке — висит в прежнем щите
function cabName(k){const x=S.dev[k];return x.k==='turret'?'Пульт '+((x.ti|0)+1):DN[x.k]}
function cabTake(b,k){const w=b.wires[k],c=S.P;if(c.cab){toast('В руке уже провод — сначала подключи его');return}
 if(w.m){toast('Сначала сними '+(w.m.k==='brk'?'автомат':'тумблер')+' с этой линии');return}
 b.wires.splice(k,1);S.dev[w.d].wi=-1;boxReidx(b);c.cab={d:w.d,from:b.i,hp:w.hp,warn:0};S.wires=null;sfx('pick');
 toast(cabName(w.d)+': провод в руке. Неси к другому щиту и прикрути на свободную клемму')}
function cabPut(b,ci){const c=S.P,q=c.cab;if(!q)return;if(b.wires.length>=9){toast('В этом щите нет свободной линии');return}if(boxRisk(c,b))return;
 const d=S.dev[q.d],old=S.boxes[q.from];b.wires.push({d:q.d,hp:q.hp,cl:ci,lz:true,off:false,g:false,m:null});d.box=b.i;boxReidx(b);if(old)old.cap=0;
 c.cab=null;S.wires=null;sfx('click');toast(cabName(q.d)+' теперь от '+b.n+' — закрути гайку')}
function cabDrop(why){const c=S.P,q=c&&c.cab;if(!q)return;const b=S.boxes[q.from];b.wires.push({d:q.d,hp:q.hp,cl:null,off:true});boxReidx(b);
 c.cab=null;c.cabP=null;S.wires=null;sfx('click');toast(cabName(q.d)+': '+(why||'провод брошен')+' — висит в '+b.n)}
function cabPath(c){const q=c.cab,d=S.dev[q.d];if(c.room==null||c.room<0||!ROOMS[c.room])return c.cabP;const[tx,ty]=wireTerminal(d),hx=c.x+(c.face||1)*7,hy=c.y-27;
 const sh=Math.abs(hx-LX)<Math.abs(hx-LX2)?LX:LX2;return wirePath(tx,ty,d.r,hx,hy,c.room,22,()=>sh+10)}
function cabLen(p){let L=0;for(let i=1;i<p.length;i++)L+=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function cabStep(){const c=S.P,el=$('cabb');if(!c||!c.cab){if(el&&!el.hidden)el.hidden=true;return}
 if(c.dead||c.uncon||c.out){cabDrop('провод выпал из рук');return}
 c.cabP=cabPath(c);const L=c.cabP?cabLen(c.cabP):0;if(L>CABMAX){cabDrop('провод не достаёт');return}
 if(L>CABMAX*.85&&!c.cab.warn){c.cab.warn=1;toast('Провод натянут — дальше не достанет')}else if(L<CABMAX*.7)c.cab.warn=0;
 if(el){el.hidden=false;const s='🔌 '+cabName(c.cab.d)+' '+Math.round(L/CABMAX*100)+'% ✕';if(el.textContent!==s)el.textContent=s}}
function cabDraw(t){const c=S.P;if(!c||!c.cab||!c.cabP)return;const p=c.cabP,col=BOXC[c.cab.from]||'#c8b080';X.lineJoin='round';X.lineCap='round';
 const path=()=>{X.beginPath();p.forEach((q,i)=>i?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1]))};
 path();X.strokeStyle='#1e1c17';X.lineWidth=4.2;X.stroke();X.strokeStyle=col;X.lineWidth=2.6;X.stroke();
 X.setLineDash([3,14]);X.lineDashOffset=-t*30;X.strokeStyle='rgba(255,240,190,.75)';X.lineWidth=1.2;path();X.stroke();X.setLineDash([]);
 const e=p[p.length-1];X.fillStyle='#d8c8a0';X.beginPath();X.arc(e[0],e[1],2.6,0,7);X.fill();X.strokeStyle='#1a1a1a';X.lineWidth=.8;X.stroke()}
// ---- прозвонка (v68): клипса на линии, писк у трассы провода под током ----
let TSB=0;
function tstClip(b,k){const w=b.wires[k],c=S.P;if(!w||w.d<0)return;if(!has(c,'tst')){toast('Нужна прозвонка (магазин, фабрикатор, у инженера в поясе)');return}
 if(c.clip&&c.clip.d===w.d){c.clip=null;toast('Клипса снята');sfx('click');return}c.clip={d:w.d};sfx('click');
 toast('Клипса на линии «'+cabName(w.d)+'». Возьми прозвонку в руку и веди рукой вдоль кабеля — пищит у провода под током')}
function tstPt(c){const f=c.face||1,a=c.look;if(a==null)return[c.x+f*12,c.y-25];return[c.x-2*f+f*Math.abs(Math.cos(a))*16,c.y-32+Math.sin(a)*16]}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,u=L?clamp(((px-ax)*dx+(py-ay)*dy)/L,0,1):0;return hyp(px-ax-u*dx,py-ay-u*dy)}
function tstStep(dt){const c=S.P,el=$('tstb');if(!c||!c.clip||c.out||c.dead){if(el&&!el.hidden)el.hidden=true;if(c)c.tsig=0;return}
 const d=S.dev[c.clip.d],hold=!!inHands(c,'tst');let sig=0,why='';
 if(!hold)why=' — возьми в руку';else if(!d||d.wi<0)why=' — провод снят';else if(!powered(d))why=' — нет тока';
 else{const W=wires().find(w=>w.d===d);if(W){const[px,py]=tstPt(c);let m=1e9;for(let i=1;i<W.p.length;i++)m=Math.min(m,segD(px,py,W.p[i-1][0],W.p[i-1][1],W.p[i][0],W.p[i][1]));sig=clamp(1-(m-4)/56,0,1)}}
 c.tsig=sig;if(sig>0){TSB-=dt;if(TSB<=0){TSB=.95-.82*sig;sfx('tst');c.tbl=.08}}else TSB=0;c.tbl=Math.max(0,(c.tbl||0)-dt);
 if(el){el.hidden=false;const n=Math.round(sig*5),h='📟 '+esc(cabName(c.clip.d))+(why?why:' '+[0,1,2,3,4].map(i=>'<b'+(i<n?' class="on"':'')+'></b>').join(''))+' ✕';if(el.innerHTML!==h)el.innerHTML=h}}
function tstDraw(t){const c=S.P;if(!c||!c.clip||!inHands(c,'tst')||c.out)return;const[x,y]=tstPt(c),s=c.tsig||0;
 X.fillStyle='rgba(110,255,176,'+(c.tbl>0?.9:.18+.3*s).toFixed(2)+')';X.beginPath();X.arc(x,y,c.tbl>0?3.2:2,0,7);X.fill();
 if(s>0){X.strokeStyle='rgba(110,255,176,'+(.12+.3*s).toFixed(2)+')';X.lineWidth=1;X.beginPath();X.arc(x,y,6+10*(1-s),0,7);X.stroke()}}
// ---- мини-руководство (кнопка «i» в шапке щитка) ----
let BGI=false;
function boxGuide(){return`<div class="bguide" id="bguide"${BGI?'':' hidden'}>
<h3>Что это</h3><p>Щиток раздаёт ток реактора по <b>линиям</b>: одна линия — свет отсеков, остальные — приборы (двигатель, насосы, пульты…). Ток приходит на <b>ввод</b> и идёт по медной <b>шине</b>, от неё провода — к линиям.</p>
<h3>Рубильник</h3><p>Нарисован сразу после <b>ввода</b> (его можно щёлкнуть прямо на схеме) и продублирован большой кнопкой. Выключает весь щит. Пока он включён, шина под током: любое касание проводов может ударить. Работай с выключенным — и не забудь включить обратно.</p>
<h3>Крышка</h3><p>Возьми <b>отвёртку</b> в руку → «Снять крышку». Без отвёртки внутрь не попасть.</p>
<h3>Гайки и провода</h3><p>Каждый провод прижат <b>гайкой</b> к клемме шины. Тап по гайке — открутить / закрутить. Открученный провод тяни пальцем: на свободную клемму (потом закрути гайку), в сторону — снять, на ⏚ — замыкание. Линия работает, только когда гайка закручена. Откручивать провод под нагрузкой — искра и риск удара.</p>
<h3>Перенести прибор на другой щит</h3><p>Открути гайку и стяни провод в сторону — он повиснет. Тап по висящему концу — провод <b>в руке</b> (без автомата в слоте). Иди к другому щиту, сними крышку, тап по <b>свободной клемме</b> шины — провод встанет туда, закрути гайку. Провод тянется по потолку и имеет длину: слишком далеко — выпадет и повиснет обратно. Кнопка вверху экрана «🔌 … бросить» — вернуть провод висеть в прежний щит. Так можно спасти важный прибор, если его щит сгорел или затоплен.</p>
<h3>Прозвонка</h3><p>В обычном виде щита у каждой линии прибора есть кнопка <b>📎</b> — повесить клипсу прозвонки. Возьми прозвонку в руку (лучше в левую — в правой отвёртка) и веди рукой: на телефоне тяни кнопку действия, на ПК — мышью. Чем ближе рука к кабелю этой линии, тем чаще писк и больше полосок вверху справа. Пищит только провод <b>под током</b>. Так видно, где идёт кабель и от какого он прибора. ✕ на табличке — снять клипсу.</p>
<h3>Слоты: автомат и тумблер</h3><p>Над каждой линией есть слот. Пустой слот подписан «нет защиты»: провод идёт напрямую, и при перегрузе он греется и горит. До слота провод толстый, после автомата — тонкий: это уже защищённая линия к прибору. Поставь в него предмет из инвентаря (магазин, фабрикатор, находки). <b>Тумблер</b> — просто включает и выключает линию. <b>Автомат</b> сам выбивает при перегрузе и замыкании, спасая провод от пожара. Верх модуля — рычажок, низ — снять (только выключенный). Выбитый автомат мигает красным — взведи рычажком. Инженеры-боты взводят сами.</p>
<h3>Реле с датчиком</h3><p>Ставится в слот, как автомат. Рычажок сверху — включить реле. Внизу табло датчика: тап — сменить датчик (только при включённом реле; выключенное реле тапом снимается). Линия получает ток, только пока датчик сработал: <b>ВОДА</b> — в отсеке прибора вода (насос смотрит в свои отсеки), <b>O₂</b> — мало кислорода, <b>ТОК</b> — реактор даёт с запасом, <b>ЛЮДИ</b> — в отсеке кто-то есть, <b>ПОЖАР</b> — ток есть, пока нет огня. Зелёный огонёк — замкнуто, жёлтый — ждёт.</p>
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
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#cabb,#tstb');if(!t)return;if(t.id==='cabb')cabDrop();else if(S&&S.P){S.P.clip=null;toast('Клипса снята');sfx('click')}});
