'use strict';
/* ===== сирена тревоги (v141) =====
   В каждом отсеке (кроме балластов) под потолком — сирена из сборки брата (assets/metal/alarm.webp).
   Горит, крутит красный луч и воет, когда в отсеке беда: пробоина, вода, пожар, тварь внутри или мало воздуха.
   Без тревоги колпак тёмный (затемняется кодом). Питание — от щита отсека или от аварийной сети.
   Рукой можно заглушить вой сирены в своём отсеке — до конца этой тревоги (свет мигает дальше).
   Место: правее середины потолка, мимо светильников Codex (r.fixtures), решётки вентиляции и аварийной лампы. */
const alarmImg=new Image();let alarmOff=null;
// колпак на картинке 174×277: примерно x 22…152, y 40…205
alarmImg.onload=()=>{const c=document.createElement('canvas');c.width=alarmImg.naturalWidth;c.height=alarmImg.naturalHeight;const g=c.getContext('2d');g.drawImage(alarmImg,0,0);
 g.globalCompositeOperation='source-atop';g.globalAlpha=.78;g.fillStyle='#1a0d0c';g.beginPath();g.ellipse(87,125,64,82,0,0,7);g.fill();alarmOff=c};
alarmImg.src='assets/metal/alarm.webp';
const ALW=11,ALH=ALW*277/174;
function alarmXY(r){const y=r.top+3,busy=[];
 for(const f of r.fixtures||[])if(typeof LAMP_ART!=='undefined'&&LAMP_ART[f.k])busy.push([f.x,LAMP_ART[f.k].w/2+ALW/2+3]);
 if(typeof ventXY==='function'){const[vx,vy]=ventXY(r);if(vy<r.top+30)busy.push([vx,12+ALW/2+3])}
 if(typeof eLampXY==='function'){const[ex,ey]=eLampXY(r);if(ey<r.top+34)busy.push([ex,17+ALW/2+3])}
 const lo=r.L+90,hi=r.R-ALW;const free=x=>busy.every(([cx,d])=>Math.abs(x-cx)>=d);
 for(let k=0;k<60;k++){for(const s of[1,-1]){const x=r.cx+r.wd*T*.18+s*k*6;if(x>=Math.min(lo,r.cx)&&x<=hi&&free(x))return[x,y]}}
 return[clamp(r.cx+r.wd*T*.18,r.L+ALW,hi),y]}
function alarmInit(){S.alarms=ROOMS.map((r,i)=>{if(r.bal)return null;const[px,py]=alarmXY(r);return{i,r:i,px,py,on:false,mute:false,why:''}})}
// почему тревога в отсеке i ('' — всё спокойно)
function alarmWhy(i){const rs=S.rs[i],R=ROOMS[i];if(!rs||R.bal)return'';
 if(rs.fire>.05)return'пожар';
 if(S.inside.some(m=>m.room===i&&m.hp>0&&!m.rm))return'тварь';
 if(S.hull.some(h=>h.room===i&&!h.rear&&h.hp<70))return'пробоина';
 if(rs.w>R.vol*.08)return'вода';
 if(rs.o2<35)return'воздух';
 return''}
function alarmPower(i){return roomLit(i)||(typeof eLive==='function'&&eLive())}
let alarmBeep=0;
function alarmStep(dt){if(!S.alarms||S.alarms.length!==ROOMS.length)alarmInit();if(S.docked)return;
 let near=0,far=0;const P=S.P;
 for(const A of S.alarms){if(!A)continue;const w=alarmWhy(A.r),on=!!w&&alarmPower(A.r);if(!on)A.mute=false;A.on=on;A.why=w;
  if(on&&!A.mute){if(P&&!P.out&&P.room===A.r)near=1;else far++}}
 alarmBeep-=dt;if((near||far)&&alarmBeep<=0&&typeof tone==='function'){alarmBeep=1.1;const v=near?.09:Math.min(.05,.02+far*.01);
  tone('sawtooth',620,880,.45,v);tone('sawtooth',880,620,.45,v,.5)}}
function alarmOne(A,t){const on=A.on,img=on?alarmImg:alarmOff;X.save();X.translate(A.px,A.py);
 if(img&&(img.complete===undefined||img.naturalWidth||img.width))X.drawImage(img,-ALW/2,0,ALW,ALH);else{X.fillStyle=on?'#c0241a':'#2a1a18';rr(-ALW/2,0,ALW,ALH,2);X.fill()}
 if(on){const a=t*6+A.r,cy=ALH*.45;X.globalCompositeOperation='lighter';
  // вращающийся луч и вспышка
  const s=.5+.5*Math.sin(a*2);X.fillStyle=`rgba(255,40,20,${.25+.35*s})`;X.beginPath();X.arc(0,cy,ALW*.45,0,7);X.fill();
  X.save();X.translate(0,cy);X.scale(1,.35);X.rotate(a);const g=X.createLinearGradient(0,0,46,0);g.addColorStop(0,'rgba(255,60,30,.55)');g.addColorStop(1,'rgba(255,60,30,0)');X.fillStyle=g;
  X.beginPath();X.moveTo(0,0);X.lineTo(46,-9);X.lineTo(46,9);X.fill();X.rotate(Math.PI);X.beginPath();X.moveTo(0,0);X.lineTo(46,-9);X.lineTo(46,9);X.fill();X.restore()}
 if(A.mute&&on){X.globalCompositeOperation='source-over';X.fillStyle='#ffd36b';X.font='700 5px Inter';X.textAlign='center';X.fillText('без звука',0,ALH+6);X.textAlign='start'}
 X.restore()}
// рисунок сирен и красный отсвет по отсеку
function alarmDraw(t){if(!S.alarms||S.docked)return;
 for(const A of S.alarms){if(!A||typeof VIS!=='undefined'&&VIS&&!VIS[A.r])continue;const R0=ROOMS[A.r];if(!onScr(R0.L,R0.top,R0.wd*T,R0.ht*T))continue;alarmOne(A,t);
  if(A.on){const r=ROOMS[A.r],p=.5+.5*Math.sin(t*6+A.r);X.save();X.beginPath();X.rect(r.L,r.top,r.wd*T,r.ht*T);X.clip();X.globalCompositeOperation='lighter';
   const g=X.createRadialGradient(A.px,A.py+8,4,A.px,A.py+8,r.wd*T*.7);g.addColorStop(0,`rgba(255,30,20,${.18*p})`);g.addColorStop(1,'rgba(255,30,20,0)');X.fillStyle=g;X.fillRect(r.L,r.top,r.wd*T,r.ht*T);X.restore()}}}
// в карте света: мигающий красный свет немного разгоняет темноту
function alarmLight(g,i,t){const A=S.alarms&&S.alarms[i];if(!A||!A.on)return;const p=.5+.5*Math.sin(t*6+i);lamp(g,A.px,A.py+10,ROOMS[i].wd*T*.45,.12+.2*p)}
// рукой — заглушить или включить звук сирены своего отсека
function alarmTargets(p,L){if(!S.alarms||p.out)return;const A=S.alarms[p.room];if(!A||!A.on)return;const dx=Math.abs(p.x-A.px);if(dx>24)return;
 const o=[A.px-ALW/2-2,A.py,ALW+4,ALH],hv=hovIn(o);L.push({d:hv?dx-300:dx+16,o,dr:()=>alarmOne(A,S.t),lab:A.mute?'Включить звук сирены':'Заглушить сирену',f:()=>{A.mute=!A.mute;sfx('click')}})}
