'use strict';
/* ===== Станция: собрана как корабль — сетка клеток, стальные переборки, двери, шахта с лестницей.
   Два яруса по пять отсеков, стены переборок совпадают по вертикали. Статика рисуется в буфер один раз. ===== */
const STW=[9,11,3,9,7];// ширины отсеков в клетках; третий — шахта с лестницей
const ST_ROWS={top:1,f1:5,f0:10,H:11};// ярусы: верхний — ряды 1–4, перекрытие — ряд 5, нижний — 6–9, днище — 10
const STHEME={med:['#c8d4d8','#9aa8ae'],ward:['#c8d4d8','#9aa8ae'],bar:['#5e463a','#3a2a22'],hall:['#3e4c5e','#2a3646'],dock:['#4a5a60','#33424a'],board:['#3c4a58','#28323e'],shop:['#5a5048','#3e3530'],
 crew:['#4a5444','#343c30'],shaft:['#3e484c','#2a3236'],yard:['#544c40','#3a342c'],sci:['#46606a','#2c424a'],mine:['#4e4a42','#36332d'],trade:['#5a4a3e','#40342a'],store:['#4e4a42','#36332d']};
let STBUF=null,STBUF_FOR=null;

function buildStation(){const n=curNode(),ty=n.type;
 const spec={yard:['yard','Верфь'],sci:['sci','Лаборатория'],mine:['mine','Склад руды'],trade:['trade','Торговые ряды'],hosp:['ward','Палаты']}[ty]||['store','Склад'];
 const up=[['board','Диспетчерская'],['shop','Лавка'],['shaft','Шахта'],['crew','Вербовщик'],spec];
 const lo=[['med',ty==='hosp'?'Госпиталь':'Медпункт'],['bar','Бар'],['shaft','Шахта'],['hall','Зал ожидания'],['dock','Стыковочный шлюз']];
 const dm=customHull()?'side':dockMode(n);if(dm==='bottom'){const q=lo[4];lo[4]=up[4];up[4]=q}
 const cols=[];let x=1;for(const w of STW){cols.push([x,x+w-1]);x+=w+1}const W=x;// x — правая стена корпуса
 const fl0=ST_ROWS.f0*T,fl1=ST_ROWS.f1*T;
 ST={n,ty,secs:[],floors:[fl0,fl1],floor:fl0,W,w:W*T,H:ST_ROWS.H*T,cols,p:mkNPC(SAVE.role==='gun'?'gun':SAVE.role,110,'Ты'),npcs:[],t:0};ST.p.bot=false;ST.p.f=0;
 [lo,up].forEach((deck,f)=>deck.forEach((s,i)=>{const[c0,c1]=cols[i],y0=(f?ST_ROWS.top:ST_ROWS.f1+1)*T;ST.secs.push({k:s[0],n:s[1],f,x0:c0*T,x1:(c1+1)*T,y0,fl:f?fl1:fl0})}));
 const sh=cols[2];ST.lift=(sh[0]+sh[1]+1)/2*T;
 const jobs={bar:['med','Бармен','bar'],board:['cap','Диспетчер','mis'],shop:['eng','Торговец','shop'],crew:['sec','Вербовщик','crew'],yard:['mech','Мастер верфи','yard'],med:['med','Доктор','heal'],sci:['eng','Учёный','sell'],mine:['mech','Кладовщик','shop'],trade:['eng','Скупщик','sell']};
 const npcX={bar:.62,board:.5,shop:.78,crew:.62,yard:.5,med:.62,sci:.7,mine:.5,trade:.5};
 for(const s of ST.secs){if(jobs[s.k]){const j=jobs[s.k],c=mkNPC(j[0],s.x0+(s.x1-s.x0)*(npcX[s.k]||.5),j[1],j[2]);c.face=-1;c.fixed=true;c.f=s.f;ST.npcs.push(c)}}
 {const bs=ST.secs.find(s=>s.k==='bar');const q=mkNPC('sec',bs.x0+44,'Незнакомец','quest');q.fixed=true;q.hair='#222';q.f=0;ST.npcs.push(q)}
 for(let k=0;k<5;k++){const f=k%2,c=mkNPC(pick(['eng','mech','med','gun','sec','cap']),rnd(T*2,ST.w-T*2),pick(['Житель','Шахтёр','Техник','Рабочий','Путник']),null);c.f=f;c.tx=c.x;ST.npcs.push(c)}
 const ds=ST.secs.find(s=>s.k==='dock');ST.dm=dm;ST.df=ds.f;ST.hatch=ds.x0+5*T+T/2;ST.dock={x:ds.x0+48};ST.p.x=ST.hatch;ST.p.f=ds.f;
 // где стоит станция относительно лодки: сбоку (кормовой шлюз), сверху (люк в потолке Коридора) или снизу (люк в полу Трюма)
 if(dm==='top'){ST.ox=LX-ST.hatch;ST.oy=-ST.H-150}else if(dm==='bottom'){ST.ox=LX-ST.hatch;ST.oy=GH*T+170}else{ST.ox=-(ST.w+152);ST.oy=5*T-fl0}
 STBUF=null;if(typeof outpostSetup==='function')outpostSetup()}
// тип причала у станции: задан в узле карты или выбирается по типу и номеру узла
function dockMode(n){if(n.dock)return n.dock;const h=Math.abs(Math.round((n.x||0)*7+(n.y||0)*13+(n.name||'').length*5));
 const m=n.type==='mine'?'bottom':n.type==='sci'?'top':['side','top','bottom'][h%3];n.dock=m;return m}
const DOCKN={side:'боковой шлюз',top:'верхний люк',bottom:'нижний люк'};

function stationTarget(){const p=ST.p;if(p.lad||p.tube)return null;{const o=typeof outpostTarget==='function'&&outpostTarget();if(o)return o}
 if(Math.abs(p.x-ST.lift)<26)return{lab:p.f?'Лестница ↓ вниз':'Лестница ↑ наверх',f:()=>stLadStart(p.f?1:-1)};
 let b=null,bd=60;for(const c of ST.npcs)if(c.job&&c.f===p.f){const d=Math.abs(c.x-p.x);if(d<bd){bd=d;b=c}}
 if(ST.dm==='side'&&p.f===0&&p.x>ST.w-6)return{lab:'⚓ На борт',f:()=>goSub()};
 if(ST.dm!=='side'&&p.f===ST.df&&Math.abs(p.x-ST.hatch)<24)return{lab:ST.dm==='top'?'⚓ На борт: люк ↓':'⚓ На борт: люк ↑',f:()=>goSub()};
 if(p.f===0&&Math.abs(p.x-ST.dock.x)<34&&(!b||Math.abs(p.x-ST.dock.x)<bd))return{lab:'🗺 Карта маршрутов',f:()=>openMap()};
 if(b)return{lab:b.name,f:()=>{say(b,pick(['Чем помочь?','Заходи, смотри.','Есть работа.','Слушаю.']));stationPanel(b.job)}};return null}

// переход по трубе: персонаж лезет по лестнице между лодкой и станцией (не телепорт)
// откачка воды из перехода после стыковки (идёт и когда игрок в лодке)
function stDrainTick(dt){if(!ST||!(ST.drain>0))return;ST.drain=Math.max(0,ST.drain-dt*.22);if(Math.random()<dt*3)sfx('empty',.3);if(ST.drain<=0){sfx('latch');toast('Переход осушен — люк открыт');if(S&&S.docked&&ST.dm==='side')S.doors[0].open=true}}
function goSub(){if(ST.drain>0){toast('Идёт откачка воды из перехода — подожди','drn');return}if(ST.dm==='side'){boardSub();return}startTube(ST.dm==='top'?'down':'up')}
function tubeY(where){return where==='sub'?(ST.dm==='top'?-ST.oy+T+46:13*T-ST.oy):ST.floors[ST.df]}
// переход: игрок сам лезет по лестнице джойстиком (вверх/вниз, можно остановиться и вернуться)
function startTube(dir){const p=ST.p,a=tubeY('st'),b=tubeY('sub');p.tube={dir,y:(dir==='up')===(ST.dm==='top')?b:a,st:a,sub:b,go:dir==='up'?-1:1};p.x=ST.hatch;p.climb=true;p.lad=false;sfx('latch')}
// лестница в шахте станции: тоже сама, джойстиком; кнопка только начинает подъём/спуск
function stLadStart(d){const p=ST.p;p.lad=true;p.ly=ST.floors[p.f];p.ldir=d;p.x=ST.lift;p.vx=0;p.climb=true;sfx('latch')}
function updateStation(dt){const p=ST.p;ST.t+=dt;if(typeof outpostTick==='function')outpostTick(dt);
 if(p.tube){const tb=p.tube,my=Math.abs(J.my)>.25?Math.sign(J.my):tb.go||0;if(Math.abs(J.my)>.25)tb.go=0;
  const lo=Math.min(tb.st,tb.sub),hi=Math.max(tb.st,tb.sub);p.vx=0;p.face=1;p.climb=true;
  if(my){tb.y=clamp(tb.y+my*95*dt,lo,hi);p.anim+=dt*7;p.vy=my*95}else p.vy=0;
  const end=my<0&&tb.y<=lo?lo:my>0&&tb.y>=hi?hi:null;
  if(end!==null){if(end===tb.sub){p.tube=null;p.climb=false;boardSub(true);return}
   p.tube=null;p.climb=false;p.f=ST.df;p.x=ST.hatch;p.vy=0}
  ST.pf=ST.floors[ST.df];return}
 if(p.lad){const my=Math.abs(J.my)>.25?Math.sign(J.my):p.ldir||0;if(Math.abs(J.my)>.25)p.ldir=0;
  const top=ST.floors[1],bot=ST.floors[0];p.vx=0;p.x=ST.lift;p.climb=true;
  if(my){p.ly=clamp(p.ly+my*90*dt,top,bot);p.anim+=dt*6;p.vy=my*90}else p.vy=0;
  if(my<0&&p.ly<=top){p.lad=false;p.f=1;p.climb=false;p.vy=0;p.ldir=0}else if(my>0&&p.ly>=bot){p.lad=false;p.f=0;p.climb=false;p.vy=0;p.ldir=0}
  ST.pf=p.lad?p.ly:ST.floors[p.f];if(p.lad)return}
 ST.pf=ST.floors[p.f];
 const mx=J.mx;p.vx+=(mx*130-p.vx)*Math.min(1,10*dt);const xmin=T+12,xmax=ST.dm==='side'&&p.f===0&&S&&S.docked?ST.w+130:ST.w-T-12;
 if(ST.dm!=='side'&&S&&S.docked&&p.f===ST.df&&Math.abs(p.x-ST.hatch)<20&&(ST.dm==='top'?J.my>.6:J.my<-.6)){goSub();return}
 p.x=clamp(p.x+p.vx*dt,xmin,xmax);if(p.f===0&&p.x>=ST.w+126&&mx>.3&&S&&S.docked){goSub();return}if(Math.abs(mx)>.2)p.face=Math.sign(mx);p.anim+=Math.abs(p.vx)*dt*.11;
 if(Math.abs(p.x-ST.lift)<26&&Math.abs(J.my)>.6&&!p.lad){const d=J.my<0?-1:1;if((d<0&&p.f===0)||(d>0&&p.f===1)){stLadStart(0);p.ly+=d}}
 for(const c of ST.npcs){c.sayT-=dt;if(c.fixed){if(c.f===p.f)c.face=Math.sign(p.x-c.x)||c.face;if(c.f===p.f&&Math.abs(p.x-c.x)<60&&c.sayT<-6&&Math.random()<dt)say(c,pick(['Привет, моряк!','Подходи!','Есть дело.']));continue}
  const lo=T*2,hi=ST.w-T*2;
  if(Math.abs(c.tx-c.x)<5){if(Math.random()<dt*.4)c.tx=rnd(lo,hi);c.vx=0}else{c.vx=Math.sign(c.tx-c.x)*45;c.face=Math.sign(c.vx)}c.x+=c.vx*dt;c.anim+=Math.abs(c.vx)*dt*.11;
  if(Math.random()<dt*.05&&c.sayT<-4)say(c,pick(NPCL))}}

/* ---------- статичный буфер ---------- */
const SB_PAD={l:70,t:120,r:70,b:30};
function stBlock(g,X0,Y0,hull){g.fillStyle=hull?G(g,0,Y0,0,Y0+T,'#56666e','#3a464c'):G(g,X0,0,X0+T,0,'#4a565c','#64727a','#3e484e');g.fillRect(X0,Y0,T,T);
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X0,Y0+T-1,T,1);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(X0,Y0,T,1);rivet(g,X0+5,Y0+6);rivet(g,X0+T-5,Y0+T-6)}
function stPort(g,x,y,r){g.fillStyle='#1a2226';g.beginPath();g.arc(x,y,r+3,0,7);g.fill();g.fillStyle=G(g,x-r,y-r,x+r,y+r,'#1d4a5c','#06141c');g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.strokeStyle='#c8a040';g.lineWidth=2.4;g.beginPath();g.arc(x,y,r+.5,0,7);g.stroke();for(let k=0;k<6;k++){const a=k*Math.PI/3;rivet(g,x+Math.cos(a)*(r+3.5),y+Math.sin(a)*(r+3.5),.8)}
 g.fillStyle='rgba(180,230,255,.25)';g.beginPath();g.arc(x-r*.35,y-r*.35,r*.3,0,7);g.fill()}
function stRoom(g,s){const x0=s.x0,y0=s.y0,w=s.x1-s.x0,h=s.fl-s.y0,fl=s.fl,th=STHEME[s.k]||STHEME.store;
 g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
 g.fillStyle=G(g,0,y0,0,fl,th[0],th[1]);g.fillRect(x0,y0,w,h);
 const pw=T*2;for(let x=x0,k=0;x<x0+w;x+=pw,k++){const px=x+1,pw2=Math.min(pw,x0+w-x)-2;g.fillStyle='rgba(255,255,255,.06)';g.fillRect(px,y0+16,pw2,1.2);g.fillRect(px,y0+16,1.2,h-26);g.fillStyle='rgba(0,0,0,.26)';g.fillRect(px+pw2-1.2,y0+16,1.2,h-26);
  g.fillStyle='rgba(0,0,0,.16)';g.fillRect(px,y0+16+(h-26)*.55,pw2,1.5);for(const[a,b]of[[px+3,y0+19],[px+pw2-3,y0+19],[px+3,fl-13],[px+pw2-3,fl-13]])rivet(g,a,b,1.1);
  if(sr(x0*.37+k)>.88){g.fillStyle=`rgba(90,50,20,${.1+sr(k)*.1})`;g.fillRect(px+sr(k*7+x0)*pw2,y0+20,2,h*.45)}}
 g.fillStyle=G(g,0,y0,0,y0+14,'#2a3236','#3e4a50');g.fillRect(x0,y0,w,14);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0,y0+13,w,1);for(let x=x0+10;x<x0+w;x+=T*3){g.fillStyle='#252c30';g.fillRect(x,y0+12,6,6)}
 if(s.k!=='shaft'&&s.k!=='hall')pipe(g,x0,y0+19,x0+w,y0+19,5,s.k==='bar'||s.k==='yard'?'#8a6a3a':'#5a7480');
 g.strokeStyle='rgba(20,20,20,.55)';g.lineWidth=2;g.beginPath();g.moveTo(x0,y0+31);for(let x=x0;x<=x0+w;x+=20)g.quadraticCurveTo(x+10,y0+34,x+20,y0+31);g.stroke();
 g.fillStyle='#2a2e30';g.fillRect(x0,fl-8,w,8);g.fillStyle=G(g,0,fl-8,0,fl-3,'#7a7466','#4a463e');g.fillRect(x0,fl-8,w,4);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.beginPath();for(let x=x0;x<x0+w;x+=5){g.moveTo(x,fl-8);g.lineTo(x+3,fl-4)}g.stroke();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x0,fl-14,w,6);
 // у дверей — разметка
 for(const sx of[x0,x0+w-10])for(let k=0;k<3;k++){g.fillStyle=k%2?'#1a1a1a':'#c9a227';g.beginPath();g.moveTo(sx+k*4,fl-8);g.lineTo(sx+k*4+4,fl-8);g.lineTo(sx+k*4+1,fl-4);g.lineTo(sx+k*4-3,fl-4);g.fill()}
 // светильник
 g.fillStyle='#22282b';g.fillRect(x0+w/2-16,y0+11,32,5);g.fillStyle='#ece4c8';g.fillRect(x0+w/2-13,y0+15,26,2.5);
 stProps(g,s,x0,y0,w,h,fl-8);
 if(s.k!=='shaft'){g.font='600 10px Oswald,Inter,sans-serif';g.fillStyle=s.k==='med'||s.k==='ward'?'rgba(120,80,30,.85)':'rgba(224,169,64,.85)';g.fillText(s.n,x0+8,y0+28)}
 g.restore()}
function stPanel(g,x,y,w,h,c1,c2){g.fillStyle=G(g,0,y,0,y+h,c1||'#56666e',c2||'#2c3a40');g.beginPath();g.roundRect(x,y,w,h,3);g.fill();g.strokeStyle='#121a1e';g.lineWidth=1.5;g.stroke();g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+2,y+1.5,w-4,1.2)}
function stChair(g,x,fl,col){g.fillStyle=col||'#3a3a3a';g.fillRect(x-7,fl-14,14,3);g.fillRect(x+5,fl-26,3,14);g.fillStyle='#222';g.fillRect(x-1,fl-11,2,11);g.fillRect(x-6,fl-1,12,1.5)}
function stProps(g,s,x0,y0,w,h,fl){const k=s.k;
 if(k==='med'||k==='ward'){
  const beds=k==='ward'?[x0+16,x0+120]:[x0+16];for(const bx of beds){g.fillStyle='#8a9aa0';g.fillRect(bx,fl-18,4,18);g.fillRect(bx+78,fl-14,3,14);g.fillRect(bx,fl-34,4,18);g.fillStyle='#e8eef0';g.fillRect(bx,fl-20,82,6);g.fillStyle='#fff';g.beginPath();g.roundRect(bx+5,fl-26,16,6,3);g.fill();g.fillStyle='#7a9ac0';g.fillRect(bx+22,fl-25,58,6);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(bx+22,fl-20,58,1.5)}
  if(k==='ward'){g.strokeStyle='#9aa8ae';g.lineWidth=1.5;g.beginPath();g.moveTo(x0+106,y0+20);g.lineTo(x0+106,fl-4);g.stroke();g.fillStyle='rgba(150,190,200,.5)';for(let i=0;i<5;i++)g.fillRect(x0+100+i*3,y0+22,2,fl-y0-30)}
  else{g.strokeStyle='#8a9aa0';g.lineWidth=2;g.beginPath();g.moveTo(x0+108,fl);g.lineTo(x0+108,fl-62);g.lineTo(x0+118,fl-62);g.stroke();g.fillStyle='rgba(200,40,40,.7)';g.beginPath();g.roundRect(x0+114,fl-62,9,13,3);g.fill();
   screenS(g,x0+124,y0+34,34,18,'#062a1a');g.strokeStyle='#6effb0';g.lineWidth=1;g.beginPath();g.moveTo(x0+126,y0+44);g.lineTo(x0+134,y0+44);g.lineTo(x0+137,y0+37);g.lineTo(x0+141,y0+50);g.lineTo(x0+144,y0+44);g.lineTo(x0+156,y0+44);g.stroke()}
  const cx=x0+w-30;g.fillStyle='#e8eef0';g.beginPath();g.roundRect(cx-15,fl-60,30,60,3);g.fill();g.strokeStyle='#5a6a70';g.lineWidth=1.2;g.stroke();g.fillStyle='rgba(150,200,220,.35)';g.fillRect(cx-12,fl-56,24,26);g.fillStyle='#9aa8ae';g.fillRect(cx-12,fl-44,24,1.5);
  for(let i=0;i<4;i++){g.fillStyle=['#e03a4a','#4a9cff','#f0e070','#7ad870'][i];g.fillRect(cx-10+i*6,fl-54,4,8)}g.fillStyle='#e03a4a';g.fillRect(cx-2,fl-24,4,12);g.fillRect(cx-6,fl-20,12,4);
  g.fillStyle='#2a8a4a';g.fillRect(x0+w-74,y0+30,6,18);g.fillRect(x0+w-80,y0+36,18,6);return}
 if(k==='bar'){
  g.fillStyle='#3a2a1e';g.fillRect(x0+118,y0+34,136,4);g.fillRect(x0+118,y0+54,136,4);for(let i=0;i<16;i++){const bx=x0+122+i*8;g.fillStyle=['#6a9a5a','#9a4a3a','#c8a040','#5a6a9a','#c0c8cc'][i%5];g.fillRect(bx,y0+22+(i%3),5,12-(i%3));g.fillRect(bx+1,y0+19+(i%3),3,3);if(i%2){g.fillStyle=['#c8a040','#8a3a2a','#5a8a6a'][i%3];g.fillRect(bx,y0+44,5,10)}}
  g.fillStyle=G(g,0,fl-38,0,fl,'#6a4430','#3a2418');g.fillRect(x0+124,fl-38,130,38);g.fillStyle='#8a5a3a';g.fillRect(x0+120,fl-42,138,6);g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<5;i++)g.fillRect(x0+132+i*26,fl-32,1.5,30);
  for(const sx of[x0+136,x0+170,x0+204,x0+238]){g.fillStyle='#2a2a2a';g.fillRect(sx-1,fl-22,2,22);g.fillStyle='#9a3a2a';g.beginPath();g.ellipse(sx,fl-23,7,2.5,0,0,7);g.fill()}
  for(const tx of[x0+36,x0+84]){g.fillStyle='#5a3a26';g.beginPath();g.ellipse(tx,fl-26,17,3,0,0,7);g.fill();g.fillStyle='#2a2a2a';g.fillRect(tx-1.5,fl-24,3,24);g.fillRect(tx-8,fl-1,16,1.5);stChair(g,tx-22,fl,'#4a2e1e');g.save();g.translate(tx+22,0);g.scale(-1,1);stChair(g,0,fl,'#4a2e1e');g.restore();g.fillStyle='#c8a040';g.fillRect(tx-4,fl-33,4,6);g.fillStyle='#e8e4d8';g.fillRect(tx+4,fl-31,3,4)}
  g.fillStyle='#14191c';g.beginPath();g.roundRect(x0+30,y0+30,64,24,4);g.fill();return}
 if(k==='hall'){
  const wx=x0+18,wy=y0+24,ww=w-36,wh=40;g.fillStyle='#1a2226';g.beginPath();g.roundRect(wx-5,wy-5,ww+10,wh+10,10);g.fill();g.fillStyle=G(g,0,wy,0,wy+wh,'#0d3a4c','#04121a');g.beginPath();g.roundRect(wx,wy,ww,wh,7);g.fill();
  g.strokeStyle='#c8a040';g.lineWidth=2;g.beginPath();g.roundRect(wx,wy,ww,wh,7);g.stroke();for(let x=wx+ww/3;x<wx+ww-4;x+=ww/3){g.fillStyle='#1a2226';g.fillRect(x-2,wy,4,wh)}for(let x=wx+6;x<wx+ww;x+=14)rivet(g,x,wy-2.5,.8);
  for(const bx of[x0+18,x0+118]){g.fillStyle='#5a4a3a';g.fillRect(bx,fl-16,70,5);g.fillStyle='#3a3026';g.fillRect(bx+4,fl-11,3,11);g.fillRect(bx+63,fl-11,3,11);g.fillStyle='#6a5a48';g.fillRect(bx,fl-30,70,4);g.fillRect(bx+2,fl-30,3,16);g.fillRect(bx+65,fl-30,3,16)}
  g.fillStyle='#5a4030';g.beginPath();g.moveTo(x0+98,fl);g.lineTo(x0+95,fl-14);g.lineTo(x0+111,fl-14);g.lineTo(x0+108,fl);g.fill();for(let i=0;i<7;i++){g.fillStyle=i%2?'#4a8a4a':'#3a6a3a';g.beginPath();g.ellipse(x0+103+Math.cos(i)*6,fl-22-i*2.5,3,9,Math.cos(i*1.7)*.8,0,7);g.fill()}return}
 if(k==='dock'){
  for(let i=0;i<w/12;i++){g.fillStyle=i%2?'#1a1a1a':'#c9a227';g.fillRect(x0+i*12,fl-14,12,4)}
  stPanel(g,x0+32,fl-52,34,52,'#56666e','#2c3a40');g.fillStyle='#14191c';g.fillRect(x0+36,fl-48,26,18);g.fillStyle='#0a3a2a';g.fillRect(x0+38,fl-46,22,14);g.strokeStyle='#6effb0';g.lineWidth=.8;g.beginPath();g.moveTo(x0+40,fl-36);g.lineTo(x0+46,fl-41);g.lineTo(x0+52,fl-38);g.lineTo(x0+58,fl-44);g.stroke();g.fillStyle='#c8a040';g.font='700 6px Inter';g.fillText('КАРТА',x0+40,fl-24);
  for(const sx of[x0+92,x0+116]){g.fillStyle='#3a3a3a';g.fillRect(sx-1,y0+30,2,6);g.fillStyle='#d07a2a';g.beginPath();g.roundRect(sx-8,y0+36,16,30,5);g.fill();g.fillStyle='#8a4a1a';g.fillRect(sx-8,y0+50,16,2);g.fillStyle='#1a2a30';g.beginPath();g.arc(sx,y0+32,6,0,7);g.fill();g.strokeStyle='#c8a040';g.lineWidth=1.2;g.stroke();g.fillStyle='#d07a2a';g.fillRect(sx-7,y0+66,5,14);g.fillRect(sx+2,y0+66,5,14)}
  g.strokeStyle='#2a2a2a';g.lineWidth=3;g.beginPath();g.arc(x0+144,y0+48,9,0,7);g.arc(x0+144,y0+48,5,0,7);g.stroke();
  stencil(g,ST.dm==='top'?'К ЛОДКЕ ↓':ST.dm==='bottom'?'К ЛОДКЕ ↑':'К ЛОДКЕ →',ST.dm==='side'?x0+w-52:x0+5*T+16,ST.dm==='top'?fl-20:s.y0+30,8,'rgba(110,255,176,.55)');return}
 if(k==='board'){
  const mx=x0+18,my=y0+24,mw=128,mh=44;g.fillStyle='#14191c';g.beginPath();g.roundRect(mx-4,my-4,mw+8,mh+8,4);g.fill();g.fillStyle='#062a2e';g.fillRect(mx,my,mw,mh);
  g.strokeStyle='rgba(110,220,200,.25)';g.lineWidth=.6;for(let x=mx;x<mx+mw;x+=12){g.beginPath();g.moveTo(x,my);g.lineTo(x,my+mh);g.stroke()}for(let y=my;y<my+mh;y+=11){g.beginPath();g.moveTo(mx,y);g.lineTo(mx+mw,y);g.stroke()}
  const P=[[10,30],[34,14],[38,34],[64,22],[70,38],[96,12],[100,30],[120,24]];g.strokeStyle='rgba(224,169,64,.7)';g.lineWidth=1;g.beginPath();[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[3,6],[4,6],[5,7],[6,7]].forEach(([a,b])=>{g.moveTo(mx+P[a][0],my+P[a][1]);g.lineTo(mx+P[b][0],my+P[b][1])});g.stroke();
  for(const[a,b]of P){g.fillStyle='#6effb0';g.beginPath();g.arc(mx+a,my+b,2,0,7);g.fill()}
  g.fillStyle='#3a3226';g.fillRect(x0+20,fl-28,120,5);g.fillStyle='#2a2420';g.fillRect(x0+24,fl-23,4,23);g.fillRect(x0+132,fl-23,4,23);for(const cx of[x0+40,x0+96]){stPanel(g,cx,fl-44,30,16,'#4a5a62','#26323a');g.fillStyle='#0a3a2a';g.fillRect(cx+3,fl-42,24,9)}stChair(g,x0+70,fl,'#2e3e46');
  g.fillStyle='#021c14';g.beginPath();g.arc(x0+w-36,y0+46,17,0,7);g.fill();g.strokeStyle='rgba(110,255,176,.5)';g.lineWidth=1;g.beginPath();g.arc(x0+w-36,y0+46,17,0,7);g.arc(x0+w-36,y0+46,10,0,7);g.stroke();return}
 if(k==='shop'){
  for(const sy of[y0+40,y0+62]){g.fillStyle='#4a3f30';g.fillRect(x0+14,sy,140,3)}g.fillStyle='#4a3f30';g.fillRect(x0+14,y0+28,3,fl-y0-28);g.fillRect(x0+151,y0+28,3,fl-y0-28);
  const L=['med','band','rod','wire','tank','fuel','ammo','mask','plasma','shells','ext','weld','splint','gel'];for(let i=0;i<12;i++){const ik=L[i%L.length];const ix=x0+20+(i%6)*22,iy=(i<6?y0+24:y0+46);try{g.drawImage(ICON[ik],ix,iy,16,16)}catch(e){}}
  crate(g,x0+20,fl,24,18,'#7a6a4a');crate(g,x0+46,fl,20,14,'#5a6a7a');barrel(g,x0+80,fl,'#6a8a4a');crate(g,x0+100,fl,26,22,'#6a5a3a');
  g.fillStyle=G(g,0,fl-36,0,fl,'#5a4a3a','#33281e');g.fillRect(x0+w-96,fl-36,80,36);g.fillStyle='#7a6a4a';g.fillRect(x0+w-100,fl-40,88,5);stPanel(g,x0+w-46,fl-54,22,14,'#5a5a4a','#2e2e24');g.fillStyle='#6effb0';g.fillRect(x0+w-43,fl-51,10,4);return}
 if(k==='crew'){
  const bx=x0+16,by=y0+24;g.fillStyle='#6a4a2a';g.fillRect(bx-3,by-3,96,48);g.fillStyle='#a07848';g.fillRect(bx,by,90,42);g.fillStyle='#e0d0a0';g.font='700 7px Oswald,Inter';g.fillStyle='#3a2414';g.fillText('НАБОР ЭКИПАЖА',bx+14,by+9);
  for(let i=0;i<6;i++){const px=bx+4+(i%3)*29,py=by+13+(i/3|0)*14;g.fillStyle=['#e8e0c8','#d8e0e8','#f0e0b0'][i%3];g.fillRect(px,py,24,12);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(px+3,py+3,12,1.2);g.fillRect(px+3,py+6,17,1.2);g.fillStyle='#c33';g.beginPath();g.arc(px+12,py+1,1.5,0,7);g.fill()}
  g.fillStyle='#4a3a2a';g.fillRect(x0+118,fl-28,70,5);g.fillRect(x0+122,fl-23,4,23);g.fillRect(x0+180,fl-23,4,23);g.fillStyle='#d8d0b0';g.fillRect(x0+130,fl-31,20,3);g.fillStyle='#e0c060';g.beginPath();g.arc(x0+172,fl-34,4,Math.PI,0);g.fill();g.fillStyle='#333';g.fillRect(x0+171,fl-34,2,6);stChair(g,x0+104,fl,'#3a4a3a');
  for(const lx of[x0+w-36,x0+w-14]){g.fillStyle=G(g,lx-10,0,lx+10,0,'#7a8a90','#4a565c');g.fillRect(lx-10,fl-50,20,50);g.strokeStyle='#121a1e';g.lineWidth=1;g.strokeRect(lx-10,fl-50,20,50);g.fillStyle='rgba(0,0,0,.4)';for(let i=0;i<3;i++)g.fillRect(lx-7,fl-46+i*4,14,2);g.fillStyle='#e0a940';g.fillRect(lx+5,fl-28,2,7)}return}
 if(k==='shaft'){pipe(g,x0+8,y0+14,x0+8,fl,5,'#5a7480');pipe(g,x0+w-8,y0+14,x0+w-8,fl,4,'#a04a3a');return}
 if(k==='yard'){
  g.fillStyle='#3a3a2a';g.fillRect(x0,y0+22,w,5);g.fillStyle='#c9a227';for(let x=x0;x<x0+w;x+=16)g.fillRect(x,y0+22,8,5);g.fillStyle='#5a6a72';g.fillRect(x0+90,y0+27,24,10);g.strokeStyle='#888';g.lineWidth=1.2;g.beginPath();g.moveTo(x0+102,y0+37);g.lineTo(x0+102,y0+56);g.stroke();g.strokeStyle='#c8a040';g.lineWidth=2;g.beginPath();g.arc(x0+102,y0+60,4,-.5,3.6);g.stroke();
  g.fillStyle=G(g,0,fl-40,0,fl-10,'#7a8a92','#3a464c');g.beginPath();g.moveTo(x0+40,fl-12);g.quadraticCurveTo(x0+86,fl-52,x0+132,fl-12);g.lineTo(x0+124,fl-12);g.quadraticCurveTo(x0+86,fl-42,x0+48,fl-12);g.fill();for(let x=x0+56;x<x0+120;x+=10)rivet(g,x,fl-28-Math.sin((x-x0-40)/92*Math.PI)*12,.8);
  g.fillStyle='#3a3026';g.fillRect(x0+44,fl-12,8,12);g.fillRect(x0+120,fl-12,8,12);g.fillStyle='#4a4038';g.fillRect(x0+w-50,fl-26,40,5);g.fillRect(x0+w-46,fl-21,3,21);g.fillRect(x0+w-16,fl-21,3,21);g.fillStyle='#9aa8ae';g.beginPath();g.arc(x0+w-30,fl-32,6,0,7);g.fill();g.fillStyle='#4a4038';g.beginPath();g.arc(x0+w-30,fl-32,2,0,7);g.fill();return}
 if(k==='sci'){
  for(let i=0;i<3;i++){const tx=x0+18+i*30;g.fillStyle='#3a464c';g.fillRect(tx,fl-8,24,8);g.fillRect(tx,y0+26,24,6);g.fillStyle='rgba(120,220,255,.22)';g.fillRect(tx+2,y0+32,20,fl-y0-48);g.strokeStyle='rgba(180,240,255,.5)';g.lineWidth=1;g.strokeRect(tx+2,y0+32,20,fl-y0-48);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(tx+4,y0+34,2,fl-y0-52)}
  g.fillStyle='#5a6a70';g.fillRect(x0+112,fl-30,w-126,5);g.fillRect(x0+116,fl-25,3,25);g.fillRect(x0+w-20,fl-25,3,25);g.fillStyle='#2a3236';g.fillRect(x0+124,fl-44,6,14);g.fillRect(x0+120,fl-34,14,4);g.fillRect(x0+126,fl-48,10,4);
  for(let i=0;i<3;i++){g.fillStyle=['rgba(120,255,160,.6)','rgba(255,160,90,.6)','rgba(140,180,255,.6)'][i];g.beginPath();g.moveTo(x0+144+i*10,fl-30);g.lineTo(x0+140+i*10,fl-38);g.lineTo(x0+148+i*10,fl-38);g.fill()}return}
 if(k==='mine'){
  for(const cx of[x0+20,x0+76]){g.fillStyle='#4a4a4a';g.fillRect(cx,fl-26,44,20);g.fillStyle='#2a2a2a';g.beginPath();g.arc(cx+10,fl-4,5,0,7);g.arc(cx+34,fl-4,5,0,7);g.fill();for(let i=0;i<7;i++){g.fillStyle=['#6a5a4a','#8a7a5a','#5a6a6a','#a08040'][i%4];g.beginPath();g.arc(cx+6+i*5.5,fl-27-(i%2)*3,4,0,7);g.fill()}}
  crate(g,x0+w-40,fl,30,22,'#6a5a3a');crate(g,x0+w-36,fl-22,22,16,'#7a6a4a');g.fillStyle='#c8a040';g.font='700 6px Inter';g.fillText('РУДА',x0+w-33,fl-8);
  for(let i=0;i<4;i++){g.fillStyle='#8a9aa0';g.fillRect(x0+132+i*10,y0+30,3,30);g.beginPath();g.moveTo(x0+130+i*10,y0+60);g.lineTo(x0+136+i*10,y0+60);g.lineTo(x0+133.5+i*10,y0+66);g.fill()}return}
 if(k==='trade'){
  for(let i=0;i<2;i++){const sx=x0+14+i*76;g.fillStyle='#4a3a2a';g.fillRect(sx,fl-30,66,30);for(let j=0;j<6;j++){g.fillStyle=j%2?'#c84a3a':'#e8e0c8';g.beginPath();g.moveTo(sx-4+j*12.3,y0+30);g.lineTo(sx+8.3+j*12.3,y0+30);g.lineTo(sx+8.3+j*12.3,y0+40);g.quadraticCurveTo(sx+2+j*12.3,y0+44,sx-4+j*12.3,y0+40);g.fill()}g.fillStyle='#3a2a1e';g.fillRect(sx,y0+40,3,fl-y0-70);g.fillRect(sx+63,y0+40,3,fl-y0-70);for(let j=0;j<4;j++){g.fillStyle=['#a08040','#6a9a5a','#9a4a3a','#5a6a9a'][(i+j)%4];g.beginPath();g.arc(sx+10+j*15,fl-34,5,0,7);g.fill()}}
  barrel(g,x0+w-12,fl,'#6a8a4a');return}
 // склад
 for(let i=0;i<3;i++){crate(g,x0+14+i*30,fl,26,22,['#7a6a4a','#5a6a7a','#6a5a3a'][i]);if(i<2)crate(g,x0+20+i*30,fl-22,20,16,'#7a6a4a')}barrel(g,x0+w-40,fl,'#4a6a9a');barrel(g,x0+w-22,fl,'#6a8a4a')}

function stBuildBuf(){const st=ST,Wp=st.w,Hp=st.H;const c=document.createElement('canvas');c.width=(Wp+SB_PAD.l+SB_PAD.r)*ASC;c.height=(Hp+SB_PAD.t+SB_PAD.b)*ASC;const g=c.getContext('2d');g.scale(ASC,ASC);g.translate(SB_PAD.l,SB_PAD.t);
 // надстройка: рубка станции, антенна, табличка
 const tx0=(st.cols[1][0]+2)*T,tx1=(st.cols[1][1]+1)*T+T*2;g.fillStyle=G(g,0,-64,0,0,'#7a8a92','#4a5a62');g.beginPath();g.moveTo(tx0,4);g.lineTo(tx0+14,-58);g.lineTo(tx1-14,-58);g.lineTo(tx1,4);g.closePath();g.fill();g.strokeStyle='#0b1215';g.lineWidth=2.5;g.stroke();
 for(let x=tx0+20;x<tx1-16;x+=12)rivet(g,x,-50,.9);for(let x=tx0+26;x<tx1-26;x+=26){g.fillStyle='#1a2226';g.beginPath();g.roundRect(x,-40,16,12,3);g.fill();g.fillStyle='rgba(255,220,140,.75)';g.fillRect(x+2,-38,12,8)}
 g.strokeStyle='#9aa8ae';g.lineWidth=1;g.beginPath();g.moveTo(tx0+14,-64);g.lineTo(tx1-14,-64);for(let x=tx0+14;x<=tx1-14;x+=10){g.moveTo(x,-64);g.lineTo(x,-58)}g.stroke();
 const ax=(st.cols[3][0]+3)*T;g.strokeStyle='#8a9aa0';g.lineWidth=3;g.beginPath();g.moveTo(ax,0);g.lineTo(ax,-96);g.moveTo(ax-16,-66);g.lineTo(ax+16,-66);g.moveTo(ax-10,-82);g.lineTo(ax+10,-82);g.stroke();g.lineWidth=1.2;g.beginPath();g.moveTo(ax,-30);g.lineTo(ax+26,0);g.moveTo(ax,-30);g.lineTo(ax-26,0);g.stroke();
 g.fillStyle='#2e3a40';g.beginPath();g.ellipse(ax+44,-14,16,8,-.4,0,7);g.fill();g.strokeStyle='#8a9aa0';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(ax+44,-10);g.lineTo(ax+40,0);g.stroke();
 // корпус
 const hx=-12,hy=-12,hw=Wp+24,hh=Hp+24;g.save();g.beginPath();g.roundRect(hx,hy,hw,hh,34);g.fillStyle=G(g,0,hy,0,hy+hh,'#6a7a82','#4a5a62','#2e3a40','#1c262a');g.fill();g.clip();
 for(let y=hy+18;y<hy+hh;y+=26){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(hx,y,hw,1.5);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(hx,y+1.5,hw,1)}
 for(let x=hx+30,k=0;x<hx+hw;x+=58,k++){const off=k%2?13:0;for(let y=hy+off;y<hy+hh;y+=26){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y,1.2,26)}}for(let y=hy+12;y<hy+hh;y+=26)for(let x=hx+8;x<hx+hw;x+=14)rivet(g,x,y,.9);
 for(let k=0;k<60;k++){const x=hx+sr(k*3.1)*hw,y=hy+sr(k*7.3)*hh,l=8+sr(k)*30;g.fillStyle=`rgba(120,60,20,${.06+sr(k*5)*.12})`;g.fillRect(x,y,1.5+sr(k*2)*2,l)}
 g.fillStyle='rgba(40,80,50,.28)';g.fillRect(hx,hy+hh-24,hw,24);for(let k=0;k<40;k++){g.fillStyle=`rgba(60,110,70,${.1+sr(k)*.2})`;g.beginPath();g.arc(hx+sr(k*9)*hw,hy+hh-sr(k*4)*18,3+sr(k*2)*6,0,7);g.fill()}g.restore();
 g.strokeStyle='#0b1215';g.lineWidth=3;g.beginPath();g.roundRect(hx,hy,hw,hh,34);g.stroke();
 // название на корпусе
 g.font='700 15px Oswald,Inter';g.fillStyle='rgba(230,230,220,.3)';g.fillText(st.n.name.toUpperCase(),T*2,Hp+4);
 // отсеки
 for(const s of st.secs)stRoom(g,s);
 // переборки, перекрытия, обшивка
 const door=(x,y)=>st.cols.some((c,i)=>i<st.cols.length-1&&x===c[1]+1)&&(y>=2&&y<=4||y>=7&&y<=9);
 const hatchC=Math.floor(st.lift/T);
 for(let y=0;y<ST_ROWS.H;y++)for(let x=0;x<st.W+1;x++){const inRoom=st.cols.some(c=>x>=c[0]&&x<=c[1])&&(y>=1&&y<=4||y>=6&&y<=9);if(inRoom)continue;if(door(x,y))continue;if(y===ST_ROWS.f1&&x===hatchC)continue;if(x===st.W&&y>=7&&y<=9&&st.dm==='side')continue;
  const hull=y===0||y===ST_ROWS.H-1||x===0||x===st.W;stBlock(g,x*T,y*T,hull)}
 // иллюминаторы в обшивке
 for(let x=3;x<st.W-1;x+=6){stPort(g,x*T+T/2,T/2,6.5);stPort(g,x*T+T/2,(ST_ROWS.H-1)*T+T/2,6.5)}stPort(g,T/2,3*T,6.5);stPort(g,T/2,8*T,6.5);stPort(g,st.W*T+T/2,3*T,6.5);
 // лестница в шахте
 drawLadder(g,st.lift,T+4,ST_ROWS.f0*T);
 if(st.dead&&typeof stDecay==='function')stDecay(g);
 STBUF=c;STBUF_FOR=st}

// открытый проём переборки: створка убрана вверх, видно продолжение пола
function stDoorway(x,y,hh){X.fillStyle=lg(0,y,0,y+hh,'#3e4a50','#262e32');X.fillRect(x,y,T,hh);X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x,y,T,6);
 X.fillStyle='#2a2e30';X.fillRect(x,y+hh-8,T,8);X.fillStyle=lg(0,y+hh-8,0,y+hh-3,'#7a7466','#4a463e');X.fillRect(x,y+hh-8,T,4);
 X.fillStyle=lg(x,0,x+T,0,'#8a7a50','#c8a850','#7a6a40');X.fillRect(x+3,y,T-6,9);X.fillStyle='#2a2a2a';X.fillRect(x+3,y+8,T-6,1.5);
 for(const sx of[x,x+T-4]){X.fillStyle='#1a2024';X.fillRect(sx,y,4,hh);for(let k=0;k<hh;k+=8){X.fillStyle=(k/8)%2?'#1a1a1a':'#c9a227';X.fillRect(sx+1,y+k,2,4)}}}
/* ---------- кадр ---------- */
// вертикальный переход к люку лодки
function stVTube(st,Hp){const x=st.hatch,y0=st.dm==='top'?Hp+8:13*T+T-st.oy,y1=st.dm==='top'?-st.oy+2:-8,a=Math.min(y0,y1),h=Math.abs(y1-y0);
 // герметичная шахта: стенки из тех же стальных блоков, что у корпуса, внутри — отсек с лестницей
 X.save();X.beginPath();X.rect(x-48,a,96,h);X.clip();
 X.fillStyle=lg(x-24,0,x+24,0,'#2c363a','#46525a','#2c363a');X.fillRect(x-24,a,48,h);
 for(let y=a;y<a+h;y+=T){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(x-24,y+T-2,48,2);X.fillStyle='rgba(255,255,255,.05)';X.fillRect(x-24,y,48,1)}
 for(let y=a;y<a+h;y+=T){stBlock(X,x-48,y,true);stBlock(X,x+24,y,true)}
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x-24,a,5,h);X.fillRect(x+19,a,5,h);X.restore();
 drawLadder(X,x,a,a+h);
 for(let y=a+30;y<a+h-10;y+=78){X.fillStyle='rgba(255,240,200,.9)';X.fillRect(x+16,y,4,10);const g=X.createRadialGradient(x+18,y+5,1,x+18,y+5,30);g.addColorStop(0,'rgba(255,240,200,.25)');g.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g;X.fillRect(x-24,y-24,48,58)}
 const w=st.drain||0;if(w>0){const wh=h*w,wy=st.dm==='top'?a+h-wh:a+h-wh;X.fillStyle='rgba(40,120,150,.6)';X.fillRect(x-24,wy,48,wh);X.fillStyle='rgba(180,240,255,.5)';X.fillRect(x-24,wy,48,2);
  for(let k=0;k<4;k++){const by=wy+((performance.now()/20+k*40)%Math.max(10,wh));X.fillStyle='rgba(200,240,255,.5)';X.beginPath();X.arc(x-10+k*7,a+h-(by-wy),2,0,7);X.fill()}}}
function stTruss(st){const xs=[st.cols[0][0]*T+60,st.w*.5,st.w-T*5],top=-760,y0=-8;
 X.save();for(const x of xs){X.fillStyle='#1e282c';X.fillRect(x-14,top,4,y0-top);X.fillRect(x+10,top,4,y0-top);X.strokeStyle='#2c383e';X.lineWidth=2.5;X.beginPath();for(let y=y0;y>top;y-=34){X.moveTo(x-12,y);X.lineTo(x+12,y-34);X.moveTo(x+12,y);X.lineTo(x-12,y-34);X.moveTo(x-14,y);X.lineTo(x+14,y)}X.stroke();
  X.fillStyle='#3a464c';X.fillRect(x-24,y0-10,48,12);X.fillStyle='#14191c';X.fillRect(x-20,y0-7,4,4);X.fillRect(x+16,y0-7,4,4)}
 X.fillStyle='#26323a';X.fillRect(xs[0]-14,-150,xs[2]-xs[0]+28,8);X.strokeStyle='#2c383e';X.lineWidth=2;X.beginPath();for(let i=0;i<xs.length-1;i++){X.moveTo(xs[i],-142);X.lineTo((xs[i]+xs[i+1])/2,-60);X.lineTo(xs[i+1],-142)}X.stroke();X.restore()}
function drawStationScene(t,showP,tube){const st=ST,p=st.p,fl0=st.floors[0],fl1=st.floors[1],pf=st.pf||fl0,Wp=st.w,Hp=st.H;
 if(!STBUF||STBUF_FOR!==st)stBuildBuf();
 for(let k=0;k<10;k++){const fx=((t*18+k*170)%(Wp+900))-300,fy=-180+k*37%300+(k%3)*130;X.fillStyle='rgba(120,200,210,.25)';X.beginPath();X.ellipse(fx,fy,7,2.5,0,0,7);X.moveTo(fx-7,fy);X.lineTo(fx-12,fy-3);X.lineTo(fx-12,fy+3);X.fill()}
 // опоры до дна (у висячей станции — тросы к своду)
 if(st.dm!=='bottom')stTruss(st);
 if(st.dm!=='top')for(const lx of[st.cols[0][0]*T+40,st.w-T*6]){X.fillStyle=lg(lx-12,0,lx+12,0,'#2a363c','#46545a','#1c262b');X.fillRect(lx-12,Hp+6,24,440);X.fillStyle='#14191c';for(let y=Hp+30;y<Hp+440;y+=48)X.fillRect(lx-14,y,28,5)}
 if(st.dm!=='top'){X.strokeStyle='#26323a';X.lineWidth=4;X.beginPath();for(let y=Hp+20;y<Hp+420;y+=60){const a=st.cols[0][0]*T+40,b=st.w-T*6;X.moveTo(a,y);X.lineTo(b,y+60);X.moveTo(b,y);X.lineTo(a,y+60)}X.stroke();
 X.strokeStyle='#4a5a62';X.lineWidth=6;X.beginPath();X.moveTo(st.w*.45,Hp+8);X.lineTo(st.w*.45,Hp+440);X.stroke();X.strokeStyle='#6a7a82';X.lineWidth=1.5;X.stroke();}
 // переход к лодке
 if(tube&&st.dm!=='side')stVTube(st,Hp);
 if(tube&&st.dm==='side'){const tx=Wp-4,tw=160;X.fillStyle=lg(0,fl0-90,0,fl0+8,'#7a8a92','#2e3a40');X.beginPath();X.roundRect(tx,fl0-88,tw,96,10);X.fill();X.strokeStyle='#0b1215';X.lineWidth=2.5;X.stroke();
  X.fillStyle=lg(0,fl0-78,0,fl0,'#3a464c','#232c30');X.fillRect(tx+4,fl0-78,tw-8,78);for(let x=tx+10;x<tx+tw-6;x+=14){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x,fl0-78,3,78);X.fillStyle='rgba(255,255,255,.06)';X.fillRect(x+3,fl0-78,1,78)}
  for(const rx of[tx+30,tx+tw-30]){X.fillStyle='#2a3236';X.fillRect(rx-4,fl0-92,8,104)}X.fillStyle='#5a5446';X.fillRect(tx+4,fl0-5,tw-8,5);X.fillStyle='rgba(255,240,200,.5)';X.fillRect(tx+50,fl0-76,24,2);X.fillRect(tx+96,fl0-76,24,2)}
 X.drawImage(STBUF,-SB_PAD.l,-SB_PAD.t,Wp+SB_PAD.l+SB_PAD.r,Hp+SB_PAD.t+SB_PAD.b);
 // двери переборок (открыты) и наружная дверь шлюза
 for(let i=0;i<st.cols.length-1;i++){const dx=(st.cols[i][1]+1)*T;for(const y of[2,7]){stDoorway(dx,y*T,3*T);drawDoorV({oa:1,i:20+i*2+y,hp:100},dx,y*T,3*T,t)}}
 if(st.dm==='side')drawDoorV({oa:tube&&!(st.drain>0)?1:0,i:9},st.W*T,7*T,3*T,t);
 if(st.dm!=='side'){const hy=st.dm==='top'?(ST_ROWS.H-1)*T:0,sx=Math.floor(st.hatch/T)*T;if(st.dm==='bottom'){X.strokeStyle='#8a9aa0';X.lineWidth=2;X.beginPath();X.moveTo(sx+3,hy+T);X.lineTo(sx+3,st.floors[1]);X.moveTo(sx+T-3,hy+T);X.lineTo(sx+T-3,st.floors[1]);for(let y=hy+T+6;y<st.floors[1];y+=9){X.moveTo(sx+3,y);X.lineTo(sx+T-3,y)}X.stroke()}drawHatch({oa:tube&&!(st.drain>0)?.95:0},sx,hy)}
 drawHatch({oa:.95},Math.floor(st.lift/T)*T,ST_ROWS.f1*T);
 // живое освещение
 if(!st.dead)for(const s of st.secs){const cx=(s.x0+s.x1)/2,g2=X.createRadialGradient(cx,s.y0+16,2,cx,s.y0+16,(s.x1-s.x0)*.75);g2.addColorStop(0,'rgba(255,240,200,.15)');g2.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g2;X.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0);
  if(s.k==='bar'){const a=.75+.25*Math.sin(t*7)*(Math.sin(t*1.3)>.8?1:0);X.save();X.shadowColor='#ff7ab0';X.shadowBlur=10;X.fillStyle=`rgba(255,140,190,${a})`;X.font='700 15px Oswald,Inter';X.fillText('БАР',s.x0+46,s.y0+48);X.restore();X.fillStyle=`rgba(255,170,90,${.08+.03*Math.sin(t*2)})`;X.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0)}
  if(s.k==='hall'){const wx=s.x0+18,wy=s.y0+24,ww=s.x1-s.x0-36;X.save();X.beginPath();X.roundRect(wx,wy,ww,40,7);X.clip();for(let i=0;i<4;i++){const fx=wx+((t*(14+i*5)+i*60)%(ww+40))-20,fy=wy+10+i*8+Math.sin(t+i)*3;X.fillStyle='rgba(150,220,220,.5)';X.beginPath();X.ellipse(fx,fy,6,2.2,0,0,7);X.moveTo(fx-6,fy);X.lineTo(fx-10,fy-3);X.lineTo(fx-10,fy+3);X.fill()}X.restore()}
  if(s.k==='sci')for(let i=0;i<3;i++){const tx=s.x0+30+i*30,q=X.createRadialGradient(tx,s.fl-40,1,tx,s.fl-40,18);q.addColorStop(0,`rgba(120,240,255,${.35+.15*Math.sin(t*2+i)})`);q.addColorStop(1,'rgba(120,240,255,0)');X.fillStyle=q;X.fillRect(tx-18,s.fl-70,36,60)}
  if(s.k==='dock'){X.fillStyle=S&&S.docked?'#6effb0':'#ff5040';X.beginPath();X.arc(s.x1-10,s.y0+40,3.5,0,7);X.fill()}
  if(s.k==='board'){X.fillStyle=`rgba(110,255,176,${.05+.04*Math.sin(t*3)})`;X.fillRect(s.x0+18,s.y0+24,128,44);const a=t*1.5,cx=s.x1-36,cy=s.y0+46;X.strokeStyle='rgba(110,255,176,.7)';X.lineWidth=1;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16);X.stroke()}
  if(s.k==='med'){const bx=s.x0+124+((t*30)%34);X.fillStyle='rgba(110,255,176,.8)';X.fillRect(bx,s.y0+43,2,2)}}
 {const ax=(st.cols[3][0]+3)*T;X.fillStyle=Math.sin(t*3)>0?'#ff4040':'#401010';X.beginPath();X.arc(ax,-98,3.5,0,7);X.fill()}
 if(typeof outpostDraw==='function')outpostDraw(t);
 // люди
 if(showP){p.y=p.tube?p.tube.y:pf;if(p.lad)p.x=st.lift}
 const all=showP?[...st.npcs,p]:st.npcs;for(const c of all){if(c!==p)c.y=st.floors[c.f];drawChar(c,t)}
 X.font='600 9px Inter';X.textAlign='center';for(const c of st.npcs){const fy=st.floors[c.f];X.fillStyle=c.job?'#ffd98a':'rgba(220,240,240,.7)';X.fillText(c.name,c.x,fy-58);if(c.sayT>0&&c.sayS){X.font='600 10px Inter';const w=X.measureText(c.sayS).width+12;X.fillStyle='rgba(255,255,255,.95)';rr(c.x-w/2,fy-92,w,18,8);X.fill();X.fillStyle='#10202a';X.fillText(c.sayS,c.x,fy-79);X.font='600 9px Inter'}}
 if(showP){X.fillStyle='#fff';X.fillText('▼',p.x,pf-56)}X.textAlign='start'}
