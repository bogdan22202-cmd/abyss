'use strict';
/* ===== вентиляция и воздух в отсеках (v137) =====
   Генератор O₂ даёт воздух только через вентиляционные решётки — по одной в каждом отсеке (кроме балластов).
   Решётку можно перекрыть рукой (отрезать горящий отсек от воздуха), её ломают вода, огонь и удары по корпусу,
   чинят ключом. Без решётки отсек получает воздух только через открытые двери.
   Вода вытесняет воздух: люди дышат тем, что осталось над водой, — маленький воздушный карман кончается быстро.
   В шлюзе решётка герметичная: вода её не портит, но пока она под водой, воздух не идёт.
   Модель — решётка с вентилятором из сборки брата (assets/metal/vent.webp). */
const ventImg=new Image();ventImg.src='assets/metal/vent.webp';
// на картинке 292×246: вентилятор с центром (145,128), радиус ~96; горизонтальные прутья решётки
const VENT_C=[145,128,96];
// под потолком, правее названия отсека; в высоких отсеках — не выше, чем дотянется рука
function ventXY(r){return[Math.min(r.R-30,r.L+Math.max(100,r.wd*T*.28)),Math.max(r.top+12,r.floor-80)]}
function ventInit(){S.airv=ROOMS.map((r,i)=>{if(r.bal)return null;const[px,py]=ventXY(r);return{k:'vent',i,r:i,px,py,cond:100,open:true,wet:false,tool:'m',n:'Вентиляция',seal:(S.locks||[]).some(L=>L.r===i)}})}
// доля подачи воздуха в отсек i (1 — полная). Нет системы (станция, старые лодки) — как раньше, везде 1
function ventK(i){if(!S.airv)return 1;const V=S.airv[i];if(!V)return 0;if(!V.open||V.cond<=0||V.wet)return 0;return V.cond<30?.5:1}
// сколько воздуха в отсеке (в клетках): объём минус вода
function airVol(i){const r=ROOMS[i],w=S.rs[i]?S.rs[i].w:0;return Math.max(r.vol*.04,r.vol-w)}
function ventSpin(V){const D=S.D&&S.D.o2;return!!D&&eff(D)>0&&ventK(V.r)>0}
function ventStep(dt){if(!S.airv||S.airv.length!==ROOMS.length)ventInit();
 for(const V of S.airv){if(!V)continue;const i=V.r;V.wet=surfAt(i,V.px)+waveAt(i,V.px)<V.py+6;
  if(V.wet&&!V.seal&&V.cond>0)V.cond=Math.max(0,V.cond-6*dt);const f=S.rs[i]&&S.rs[i].fire;if(f>0&&V.cond>0)V.cond=Math.max(0,V.cond-f*3*dt)}
 // предупреждения: в отсеке с людьми кончается воздух
 for(let i=0;i<ROOMS.length;i++){const rs=S.rs[i];if(ROOMS[i].bal||!rs||rs.o2>=35)continue;const who=S.crew.find(c=>!c.dead&&!c.out&&c.room===i);if(!who)continue;
  const V=S.airv[i],why=!V?'':V.wet?' — решётка под водой':V.cond<=0?' — вентиляция сломана':!V.open?' — вентиляция перекрыта':'';
  const bot=S.crew.find(c=>c.bot&&!c.dead&&!c.uncon&&c.room===i);radio(bot||null,ROOMS[i].n+': мало воздуха ('+Math.round(rs.o2)+'%)'+why,'air'+i,45)}}
// удар по корпусу рядом
function ventHit(h,a){if(!S.airv||a<6)return;const x=(h.x+.5)*T,y=(h.y+.5)*T;
 for(const V of S.airv)if(V&&V.cond>0&&hyp(x-V.px,y-V.py)<75){V.cond=Math.max(0,V.cond-a*1.8);if(V.cond<=0)for(let k=0;k<5;k++)S.pl.push({x:V.px,y:V.py,vx:rnd(-60,60),vy:rnd(-40,20),l:.35,c:'#ffd36b',s:1.5,g:1})}}
function ventOne(V,t){const w=24,h=w*246/292,s=w/292,on=ventSpin(V);X.save();X.translate(V.px,V.py);
 if(ventImg.complete&&ventImg.naturalWidth){X.drawImage(ventImg,-w/2,-h/2,w,h);
  if(on){const[cx,cy,R]=VENT_C,x0=-w/2+cx*s,y0=-h/2+cy*s,r=R*s;X.save();X.beginPath();X.arc(x0,y0,r,0,7);X.clip();X.fillStyle='#14191b';X.fill();
   X.translate(x0,y0);X.rotate(t*(V.cond<30?7:14));for(let k=0;k<5;k++){X.rotate(1.2566);X.fillStyle='rgba(150,160,160,.85)';X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(r*.5,-r*.35,r*.95,-r*.12);X.lineTo(r*.9,r*.2);X.quadraticCurveTo(r*.45,r*.15,0,0);X.fill()}
   X.fillStyle='#5a6264';X.beginPath();X.arc(0,0,r*.22,0,7);X.fill();X.restore();
   // прутья решётки поверх вращения
   X.fillStyle='#4a5254';for(let k=0;k<7;k++){const yy=-h/2+(40+k*26.2)*s;X.fillRect(-w/2+20*s,yy-.6,(250)*s,1.2)}X.fillStyle='rgba(220,230,230,.25)';for(let k=0;k<7;k++)X.fillRect(-w/2+20*s,-h/2+(40+k*26.2)*s-.6,250*s,.4)}}
 else{X.fillStyle='#3a4448';rr(-w/2,-h/2,w,h,2);X.fill()}
 // перекрыта — заслонка из пластин
 if(!V.open){X.fillStyle='rgba(30,36,38,.92)';X.fillRect(-w/2+2,-h/2+2,w-4,h-4);X.fillStyle='#6a7478';for(let k=0;k<5;k++)X.fillRect(-w/2+3,-h/2+3+k*3.4,w-6,1.6);X.fillStyle='#d9a630';X.fillRect(-1.5,-h/2+1,3,2)}
 if(V.cond<=0){X.strokeStyle='rgba(230,240,240,.7)';X.lineWidth=.7;X.beginPath();X.moveTo(-8,-5);X.lineTo(-2,0);X.lineTo(-5,4);X.moveTo(3,-4);X.lineTo(7,1);X.stroke();if(Math.random()<.03)S.pl.push({x:V.px+rnd(-8,8),y:V.py+4,vx:rnd(-40,40),vy:rnd(-30,10),l:.22,c:'#ffe066',s:1.3,g:1})}
 // запас воздуха в отсеке — полоска под решёткой
 const o=S.rs[V.r]?S.rs[V.r].o2:100,col=o<30?'#ff5040':o<60?'#ffb84a':'#6effb0';X.fillStyle='rgba(0,0,0,.6)';X.fillRect(-w/2,h/2+1.5,w,3);X.fillStyle=col;X.fillRect(-w/2+.5,h/2+2,(w-1)*o/100,2);
 if(o<60){X.fillStyle=col;X.font='700 5px Inter';X.textAlign='center';X.fillText('O₂ '+Math.round(o)+'%',0,h/2+10);X.textAlign='start'}
 X.restore()}
function ventDraw(t){if(!S.airv)return;for(const V of S.airv){if(!V||typeof VIS!=='undefined'&&VIS&&!VIS[V.r]||!onScr(V.px-14,V.py-12,28,36))continue;ventOne(V,t)}}
// рукой — перекрыть или открыть решётку
function ventTargets(p,L){if(!S.airv||p.out)return;const V=S.airv[p.room];if(!V)return;const dx=Math.abs(p.x-V.px);if(dx>20)return;
 const o=[V.px-12,V.py-10,24,20];L.push({d:hovIn(o)?dx-300:dx+14,o,dr:()=>ventOne(V,S.t),lab:V.open?'Перекрыть вентиляцию':'Открыть вентиляцию',f:()=>{V.open=!V.open;sfx('click');toast(ROOMS[V.r].n+': вентиляция '+(V.open?'открыта':'перекрыта'),'vt')}})}
