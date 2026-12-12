'use strict';
/* ===== аварийный свет (v121) =====
   Красный аварийный щиток питается от аккумуляторов, а не от реактора и основных щитов.
   В каждом отсеке (кроме балластов) под потолком — аварийная лампа. Когда основной свет в отсеке погас,
   а аварийный щиток цел и в аккумуляторах есть заряд, лампа горит красным. Лампы и щиток — электроника:
   их бьют удары по корпусу рядом, вода и пожар; чинят отвёрткой, как щиты. Лампа — модель из сборки брата. */
const elampImg=new Image();let elampOff=null,elampRed=null;
// стекло лампы на картинке 305×139: x 40…265, y 52…112
function elampTint(col,a,glow){const c=document.createElement('canvas');c.width=elampImg.naturalWidth;c.height=elampImg.naturalHeight;const g=c.getContext('2d');g.drawImage(elampImg,0,0);
 g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(40,50,226,64);
 if(glow){g.globalAlpha=1;g.globalCompositeOperation='lighter';const q=g.createLinearGradient(0,50,0,114);q.addColorStop(0,'rgba(255,60,40,0)');q.addColorStop(.5,'rgba(255,90,60,.55)');q.addColorStop(1,'rgba(255,60,40,0)');g.fillStyle=q;g.fillRect(44,52,218,60)}
 return c}
elampImg.onload=()=>{elampOff=elampTint('#141a1e',.62);elampRed=elampTint('#e0180c',.78,1)};elampImg.src='assets/light/elamp.webp';
if(typeof TALL!=='undefined')TALL.ebox=2.4;
function eLampXY(r){return[r.R-20,Math.max(r.top+9,r.floor-76)]}
function eInit(){S.elamps=ROOMS.map((r,i)=>{if(r.bal)return null;const[px,py]=eLampXY(r);return{k:'elamp',i,r:i,px,py,cond:100,wet:false,tool:'e',n:'Аварийная лампа'}})}
function eBat(){let b=null;for(const d of S.dev)if(d.k==='bat'&&d.cond>0&&!subm(d)&&d.charge>0&&(!b||d.charge>b.charge))b=d;return b}
function eBoard(){return S.dev.find(d=>d.k==='ebox'&&d.cond>0&&d.on!==false&&!subm(d))||null}
// аварийная сеть жива: есть целый сухой щиток и заряд в аккумуляторах
function eLive(){return!!(S.elamps&&eBoard()&&eBat())}
// аварийная лампа отсека i горит
function eRoom(i){const L=S.elamps&&S.elamps[i];return!!L&&L.cond>0&&!L.wet&&!roomLit(i)&&eLive()}
function eStep(dt){if(!S.elamps||S.elamps.length!==ROOMS.length)eInit();let n=0;
 for(const L of S.elamps){if(!L)continue;const i=L.r;L.wet=surfAt(i,L.px)+waveAt(i,L.px)<L.py+4;
  if(L.wet&&L.cond>0)L.cond=Math.max(0,L.cond-8*dt);const f=S.rs[i]&&S.rs[i].fire;if(f>0&&L.cond>0)L.cond=Math.max(0,L.cond-f*4*dt);
  if(eRoom(i))n++}
 const B=n&&eBat();if(B)B.charge=Math.max(0,B.charge-n*.004*dt);
 for(const d of S.dev)if(d.k==='ebox'){const s=surfAt(d.r,d.px)+waveAt(d.r,d.px);if(s<d.py-46&&d.cond>0)d.cond=Math.max(0,d.cond-5*dt)}}
// удар по корпусу рядом с лампой или щитком
function eHit(h,a){if(!S.elamps||a<6)return;const x=(h.x+.5)*T,y=(h.y+.5)*T;
 for(const L of S.elamps)if(L&&L.cond>0&&hyp(x-L.px,y-L.py)<80){L.cond=Math.max(0,L.cond-a*2.2);if(L.cond<=0)S.pl.push({x:L.px,y:L.py,vx:rnd(-60,60),vy:rnd(-40,20),l:.3,c:'#ffd0a0',s:1.6,g:1})}
 for(const d of S.dev)if(d.k==='ebox'&&d.cond>0&&hyp(x-d.px,y-(d.py-44))<70)d.cond=Math.max(0,d.cond-a*1.6)}
// рисунок ламп (в отсеках, поверх стен)
function eDraw(t){if(!S.elamps)return;const live=eLive();
 for(const L of S.elamps){if(!L||typeof VIS!=='undefined'&&VIS&&!VIS[L.r])continue;const on=L.cond>0&&!L.wet&&live&&!roomLit(L.r),w=34,h=w*139/305;
  X.save();X.translate(L.px,L.py);
  const img=on?elampRed:elampOff;if(img)X.drawImage(img,-w/2,-h/2,w,h);else{X.fillStyle=on?'#c0241a':'#2a3034';rr(-w/2+3,-h/2+3,w-6,h-6,3);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke()}
  if(L.cond<=0){X.strokeStyle='rgba(230,240,240,.65)';X.lineWidth=.7;X.beginPath();X.moveTo(-8,-3);X.lineTo(-3,1);X.lineTo(-5,4);X.moveTo(2,-3);X.lineTo(6,0);X.lineTo(9,-2);X.stroke()}
  else if(L.cond<40&&live&&!roomLit(L.r)&&Math.random()<.04)S.pl.push({x:L.px+rnd(-8,8),y:L.py+3,vx:rnd(-40,40),vy:rnd(-30,10),l:.22,c:'#ffe066',s:1.3,g:1});
  X.restore()}}
// красный аварийный щиток (рисуется кодом, как наш щиток, только красный)
function eBoxDraw(d,t){const dead=d.cond<=0,live=!dead&&d.on!==false&&!!eBat();X.save();X.translate(0,-44);
 X.fillStyle=dead?'#1c1414':lg(-14,0,14,0,'#8a2a22','#4a1612');rr(-14,-18,28,34,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
 X.fillStyle=dead?'#2a1c1c':lg(-12,0,9,0,'#b8382c','#e0503c','#9a2c22');rr(-12,-15,21,24,2);X.fill();X.strokeStyle='#2a0c08';X.lineWidth=1;X.stroke();
 X.fillStyle='rgba(255,255,255,.2)';X.fillRect(-11,-14,19,1.2);X.fillStyle='#2a1a18';X.fillRect(-12.5,-12,1.5,3);X.fillRect(-12.5,2,1.5,3);X.fillRect(6,-6,1.6,6);
 X.fillStyle=dead?'#7a6a60':'#f4ece0';X.beginPath();X.moveTo(-1,-12);X.lineTo(5,-1);X.lineTo(-7,-1);X.closePath();X.fill();
 X.fillStyle='#c0241a';X.beginPath();X.moveTo(-.4,-9.5);X.lineTo(-3,-3.6);X.lineTo(-1.3,-3.6);X.lineTo(-2.2,-1.6);X.lineTo(1.4,-5.6);X.lineTo(-.4,-5.6);X.lineTo(.8,-9.5);X.closePath();X.fill();
 X.fillStyle=dead?'#7a6a60':'#f4ece0';X.font='700 5px Inter';X.textAlign='center';X.fillText('АВАР',-1.5,6.5);
 X.fillStyle='#222';X.fillRect(10,-10,4,14);X.fillStyle=d.on!==false?'#f0f0f0':'#555';X.save();X.translate(12,-3);X.rotate(d.on!==false?-.6:.6);X.fillRect(-1.5,-9,3,9);X.restore();
 X.fillStyle=live?(Math.sin(t*4)>-.6?'#7cff6a':'#2a5a2a'):'#3a1a1a';X.beginPath();X.arc(11.5,11,1.8,0,7);X.fill();
 if(d.cond>0&&d.cond<35&&Math.random()<.05)S.pl.push({x:d.px+rnd(-10,10),y:d.py-44+rnd(-10,10),vx:rnd(-50,50),vy:rnd(-40,10),l:.22,c:'#ffe066',s:1.3,g:1});
 X.restore()}
