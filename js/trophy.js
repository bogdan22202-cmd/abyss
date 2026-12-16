'use strict';
/* ===== трофеи тварей (v145) =====
   У каждой твари свои части. Выпадают:
   • снаружи — из обломков разорванной твари (подбираются, как раньше) и при обыске целого трупа (подплыть вплотную);
   • внутри лодки — «Обыскать тело» у убитой твари.
   Продаются в Скупке, у каждой части своя цена. Позже — сырьё для крафта и изучения.
   Значки рисуются кодом; заказ рисунков — в docs/GENERATE.md («Трофеи тварей»). */
const TROPHY={
 spine:{n:'Хребет хребтовика',s:'Хребет',c:'#d8ccb0',p:30,d:'Позвонки с костяными шипами. Лёгкие и прочные.'},
 dart:{n:'Игла иглорыба',s:'Игла',c:'#b8d8e0',p:26,d:'Полая игла с ядовитым желобком.'},
 jelly:{n:'Разрядная железа',s:'Железа',c:'#8ae0ff',p:48,d:'Орган, копивший заряд разрядницы. Ещё слабо светится.'},
 levi:{n:'Клык пастыря',s:'Клык',c:'#f0e6d0',p:160,d:'Огромный клык. За него хорошо платят.'},
 crawl:{n:'Хитин буравчика',s:'Хитин',c:'#7a6a4a',p:32,d:'Пластина панциря, которой буравчик точит корпус.'},
 mite:{n:'Зубы малька',s:'Зубы',c:'#e0d8c8',p:8,d:'Горсть мелких острых зубов.'},
 lurk:{n:'Глаз засадника',s:'Глаз',c:'#e0c040',p:70,d:'Огромный глаз, видящий в темноте. Учёные его ценят.'},
 grab:{n:'Присоска хватателя',s:'Присоска',c:'#b06a8a',p:90,d:'Присоска с щупальца, держит даже на гладком металле.'},
 pry:{n:'Клюв взломщика',s:'Клюв',c:'#4a4050',p:110,d:'Твёрдый клюв, которым взломщик вскрывает окна.'}};
const trKey=t=>TROPHY[t]?'tr_'+t:'trophy';
function trIcon(g,t,s){
 g.save();g.scale(s/48,s/48);g.lineJoin='round';g.lineCap='round';
 const ol=(w=2)=>{g.strokeStyle='#0a1418';g.lineWidth=w;g.stroke()};
 const gr=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 switch(t){
  case'spine':for(let i=0;i<4;i++){const x=10+i*8,y=30-i*4;g.fillStyle=gr(y-8,y+8,'#efe4c8','#9a8a64');g.beginPath();g.roundRect(x-4,y-5,8,10,3);g.fill();ol(1.6);g.beginPath();g.moveTo(x,y-5);g.lineTo(x+2,y-14);g.lineTo(x+3,y-5);g.fill();ol(1.2)}break;
  case'dart':g.fillStyle=gr(8,40,'#e0f4f8','#6a98a8');g.beginPath();g.moveTo(8,40);g.lineTo(40,8);g.lineTo(43,11);g.lineTo(13,42);g.closePath();g.fill();ol();g.strokeStyle='#2a4a58';g.lineWidth=1.2;g.beginPath();g.moveTo(14,37);g.lineTo(38,13);g.stroke();break;
  case'jelly':{const q=g.createRadialGradient(24,24,2,24,24,18);q.addColorStop(0,'#e8fbff');q.addColorStop(.5,'#6ad0f0');q.addColorStop(1,'#1a5a7a');g.fillStyle=q;g.beginPath();g.ellipse(24,25,16,13,0,0,7);g.fill();ol();g.strokeStyle='rgba(220,250,255,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(16,22);g.lineTo(21,27);g.lineTo(25,21);g.lineTo(31,28);g.stroke();break}
  case'levi':g.fillStyle=gr(4,44,'#fffaf0','#b8a888');g.beginPath();g.moveTo(14,8);g.quadraticCurveTo(34,10,36,44);g.quadraticCurveTo(26,30,12,20);g.closePath();g.fill();ol();g.fillStyle='#8a3a3a';g.beginPath();g.ellipse(15,13,5,4,.5,0,7);g.fill();break;
  case'crawl':g.fillStyle=gr(8,40,'#9a8a62','#4a3e26');g.beginPath();g.moveTo(6,34);g.quadraticCurveTo(24,0,42,34);g.quadraticCurveTo(24,26,6,34);g.closePath();g.fill();ol();g.strokeStyle='#2a2214';g.lineWidth=1.3;for(const x of[16,24,32]){g.beginPath();g.moveTo(x,14+Math.abs(x-24)*.6);g.lineTo(x,29);g.stroke()}break;
  case'mite':g.fillStyle='#f0e8d8';for(let i=0;i<6;i++){const x=10+(i%3)*11,y=16+Math.floor(i/3)*14;g.beginPath();g.moveTo(x,y+10);g.lineTo(x+4,y);g.lineTo(x+8,y+10);g.closePath();g.fill();ol(1.4)}break;
  case'lurk':{g.fillStyle=gr(10,40,'#f8f0d0','#a89a70');g.beginPath();g.ellipse(24,25,17,14,0,0,7);g.fill();ol();const q=g.createRadialGradient(24,25,1,24,25,9);q.addColorStop(0,'#fff6a0');q.addColorStop(1,'#c08a10');g.fillStyle=q;g.beginPath();g.arc(24,25,9,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.ellipse(24,25,2.4,8,0,0,7);g.fill();break}
  case'grab':g.fillStyle=gr(10,40,'#d890b0','#6a2a4a');g.beginPath();g.arc(24,25,15,0,7);g.fill();ol();g.fillStyle='#4a1a30';g.beginPath();g.arc(24,25,8,0,7);g.fill();g.strokeStyle='#f0b8d0';g.lineWidth=1.2;g.beginPath();g.arc(24,25,11.5,0,7);g.stroke();break;
  case'pry':g.fillStyle=gr(8,42,'#7a7088','#24202a');g.beginPath();g.moveTo(8,14);g.quadraticCurveTo(36,6,42,36);g.quadraticCurveTo(30,24,10,26);g.closePath();g.fill();ol();g.fillStyle='#e0d0a0';g.beginPath();g.arc(15,19,2,0,7);g.fill();break}
 g.restore()}
for(const t in TROPHY){const q=TROPHY[t],k='tr_'+t;
 IT[k]={n:q.n,s:q.s,d:q.d+' Достаётся из твари «'+MN[t]+'». Продаётся в Скупке.',c:q.c,st:8};
 const c=document.createElement('canvas');c.width=c.height=96;trIcon(c.getContext('2d'),t,96);ICON[k]=c;ICONURL[k]=c.toDataURL()}
if(typeof SELLP!=='undefined')for(const t in TROPHY)SELLP['tr_'+t]=TROPHY[t].p;
// снаружи: обыск целого трупа водолазом (один раз)
function trophyDive(c){if(!S.corpses||c.bot&&Math.random()>.5)return;const[wx,wy]=L2W(c.x,c.y-20);
 for(const q of S.corpses){if(q.looted||!TROPHY[q.t])continue;const r=(MT[q.t]?MT[q.t].r:14)+40;if(hyp(q.x-wx,q.y-wy)>r)continue;
  if(give(c,mk(trKey(q.t),q.big?3:1))){q.looted=1;sfx('pick');if(!c.bot)toast('Обыскал тело: '+IT[trKey(q.t)].n);invDirty=1}return}}
// внутри: «Обыскать тело» у убитой твари
function trophyTargets(p,L){if(!S.inC||p.out)return;for(const b of S.inC){if(b.looted||b.room!==p.room||!TROPHY[b.t])continue;const dx=Math.abs(p.x-b.x);if(dx>30)continue;
 const o=[b.x-16,b.y-14,32,16],hv=hovIn(o);L.push({d:hv?dx-300:dx+12,o,lab:'Обыскать тело ('+MN[b.t]+')',f:()=>{if(give(p,mk(trKey(b.t),1))){b.looted=1;sfx('pick');toast('Добыто: '+IT[trKey(b.t)].n);invDirty=1}else toast('Нет места')}})}}
