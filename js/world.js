'use strict';
/* ===== мир: биомы, пещеры, карта маршрутов, станции ===== */
const BIO={
 shelf:{amb:.7,n:'Шельф',d:'Светлее, водоросли и кораллы. Мелкие твари.',rock:['#1d3e46','#05141a'],edge:'#3f7a80',bg:['#06252c','#0a2e36'],sky:[18,60,70],mon:{spine:3,dart:2,jelly:1,crawl:1},dg:0,ic:'🌿'},
 ice:{amb:.76,n:'Ледяные каньоны',d:'Лёд и кристаллы. Вода обжигает холодом водолазов, много буравчиков.',rock:['#5a7888','#0f1e28'],edge:'#b8e0f0',bg:['#0e2834','#14323e'],sky:[30,60,80],mon:{spine:2,crawl:3,dart:1},dg:.15,ic:'❄'},
 vent:{amb:.84,n:'Вулканические жерла',d:'Горячие гейзеры толкают лодку и обжигают водолазов. Стаи иглорыбов.',rock:['#3a2420','#0c0604'],edge:'#c8502a',bg:['#1a0e0c','#24120e'],sky:[40,18,12],mon:{dart:3,crawl:2,spine:1},dg:.25,ic:'🌋'},
 glow:{amb:.84,n:'Светящийся лес',d:'Биолюминесценция и тучи медуз-разрядниц — береги электрощиты.',rock:['#2e1e44','#0a0614'],edge:'#9a6ad8',bg:['#140c22','#1c1030'],sky:[30,16,50],mon:{jelly:4,spine:1,dart:1},dg:.2,ic:'🍄'},
 abyss:{amb:.96,n:'Бездна',d:'Темнота и давление: корпус трещит сам. Крупные хищники.',rock:['#141a1e','#020304'],edge:'#2e3e44',bg:['#03070a','#060c10'],sky:[4,8,12],mon:{dart:2,spine:2,crawl:2,levi:.6},dg:.45,ic:'🕳'}};
const BKEYS=Object.keys(BIO);
const STYPE={outpost:{n:'Аванпост',ic:'⛺',d:'Маленькая станция: еда, патроны, кислород для резака.'},sos:{n:'Сигнал бедствия',ic:'🆘',d:'Объект подаёт SOS. Что там — узнаешь только на месте.'},trade:{n:'Торговая станция',ic:'🛒',d:'Полный магазин, скупка ценностей.'},yard:{n:'Верфь',ic:'⚙',d:'Улучшения лодки.'},hosp:{n:'Госпиталь',ic:'✚',d:'Дешёвые медикаменты и найм.'},mine:{n:'Шахтёрская станция',ic:'⛏',d:'Дешёвые стержни, провод, снаряды.'},sci:{n:'Научная станция',ic:'🔬',d:'Дорого покупает артефакты.'}};
// услуги станции: у каждой свой набор, не везде всё. Решается по узлу карты один раз
const SVC={shop:['🛒','Магазин'],yard:['⚙','Верфь'],sell:['💰','Скупка'],crew:['👥','Вербовщик'],heal:['✚','Доктор'],bar:['🍺','Бар'],quest:['❓','Незнакомец']};
function nodeSvc(n){if(n.svc)return n.svc;if(n.type==='sos')return n.svc=[];
 let h=Math.abs(((n.id|0)*2654435761)^((n.name||'').length*40503))>>>0;const r=()=>(h=(h*1103515245+12345)>>>0,(h>>>8)/16777216);
 const base={outpost:['shop'],trade:['shop','sell','bar'],yard:['yard','shop'],hosp:['heal','crew'],mine:['shop'],sci:['sell','heal']}[n.type]||['shop'];
 const pool=['shop','crew','heal','bar','quest'].filter(k=>!base.includes(k));for(let i=pool.length-1;i>0;i--){const j=r()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]]}
 const k=!n.id?pool.length:n.type==='outpost'?1+(r()*2|0):1+(r()*3|0),got=base.concat(pool.slice(0,k));// стартовая станция — со всем
 return n.svc=Object.keys(SVC).filter(q=>got.includes(q))}
function svcLine(n){const v=nodeSvc(n);return v.length?v.map(k=>SVC[k][0]+' '+SVC[k][1]).join(' · '):'ничего — станция молчит'}
let RUN=null;
const EVN={mines:'💣 минное поле',rockfall:'🪨 обвалы',current:'🌊 течение',distress:'🆘 сигнал бедствия',wreck:'⚓ обломки судов'};
const wpick=o=>{let s=0;for(const k in o)s+=o[k];let r=Math.random()*s;for(const k in o){r-=o[k];if(r<=0)return k}return Object.keys(o)[0]};
function biomeAt(x){if(!RUN||!S)return BIO.shelf;const L=S.L,b=RUN.b;return BIO[x<L*.5?b[0]:b[1]]}
function biomeKeyAt(x){if(!RUN||!S)return'shelf';return x<S.L*.5?RUN.b[0]:RUN.b[1]}
// На подходящих маршрутах у дна можно увидеть мирного краба.
function crabPassage(run,length,time){
 if(!run)return null;
 const habitat=run.b.findIndex(b=>b==='glow'||b==='abyss');
 if(habitat<0)return null;
 const phase=time*.13,anchor=length*(habitat===0?.29:.71);
 return{x:anchor+Math.sin(phase)*146,face:Math.cos(phase)<0?-1:1};
}
function spiderCrabPassage(run,length,time){
 if(!run)return null;
 const habitat=run.b.indexOf('abyss');
 if(habitat<0)return null;
 const phase=time*.091,anchor=length*(habitat===0?.41:.83);
 return{x:anchor+Math.sin(phase)*234,face:Math.cos(phase)<0?-1:1};
}
/* --- генерация пещеры кусками --- */
function genCave(L,run){const C=[],F=[],N=Math.ceil((L+5000)/100)+1;let c=0,h=420;const pts=[];let x=-2000;
 // v164: пещера уходит к глубине станции назначения (трасса base) и петляет вокруг неё крутыми спусками и подъёмами
 const lv=Math.min(8,(run&&run.lv)||(typeof lvl!=='undefined'&&lvl)||1),D=clamp(((run&&run.dyv)||0)*3600,-2400,2400),base=xx=>D*clamp((xx-600)/Math.max(1,L-1200),0,1),R=2300+lv*150;
 while(x<L+3500){const bk=run&&x>L*.5?run.b[1]:run?run.b[0]:'shelf',w={bend:.8+lv*.25,tunnel:3,hall:bk==='abyss'||bk==='glow'?3:1.5,narrow:bk==='ice'?3:1.2,shaft:bk==='vent'?2.5:1,drop:1.6+lv*.15,dip:1};const t=x<600||x>L-400?'tunnel':wpick(w);
  let len=t==='bend'?rnd(2700,3600):t==='hall'?rnd(1400,2400):t==='narrow'?rnd(900,1500):rnd(1200,2200);
  const b0=base(x),rel=c-b0,sgn=()=>{const toward=D?Math.sign(D):0,p=rel>R*.4?.15:rel<-R*.4?.85:toward>0?.65:toward<0?.35:.5;return Math.random()<p?1:-1};
  let tc,th;const amp=220+lv*20;
  if(t==='drop'){const dv=rnd(1100,1800+lv*60);tc=c+sgn()*dv;len=Math.abs(tc-c)/rnd(.25,.33)}
  else if(t==='dip'){const dv=rnd(800,1400),sg=sgn();th=rnd(560,640);pts.push({x,t,c:c+sg*dv,h:th,len:dv/.3});x+=dv/.3;tc=c+sg*rnd(0,dv*.4);len=dv/.3}
  else if(t==='shaft')tc=c+(Math.random()<.5?-1:1)*rnd(400,700);else if(t==='bend')tc=c+(Math.random()<.5?-1:1)*rnd(350,480+lv*25);else tc=c+(base(x+len)-c)*.3+rnd(-amp,amp);
  {const b1=base(x+len);if(t!=='tunnel'||x>600)tc=clamp(tc,b1-R,b1+R);if(x<600)tc=c}
  th=t==='drop'?rnd(560,660):t==='dip'?th:t==='bend'?rnd(650,770):t==='hall'?rnd(750,930):t==='narrow'?rnd(380,410):rnd(450,570);pts.push({x,t,c:tc,h:th,len});c=tc;h=th;x+=len}
 const at=xx=>{let i=0;while(i<pts.length-1&&pts[i+1].x<=xx)i++;const a=pts[i],b=pts[Math.min(i+1,pts.length-1)];const f=b===a?0:clamp((xx-a.x)/(b.x-a.x),0,1),s=(1-Math.cos(f*Math.PI))/2;return[a.c+(b.c-a.c)*s,a.h+(b.h-a.h)*s]};
 const p=[rnd(0,6),rnd(0,6),rnd(0,6)];
 for(let i=0;i<N;i++){const xx=i*100-2000,[cc,hh]=at(xx);const n=Math.sin(xx/530+p[0])*90+Math.sin(xx/233+p[1])*35,m=Math.sin(xx/410+p[2])*70;C.push(cc-hh+n);F.push(cc+hh+m)}
 for(let k=0;k<L/700;k++){const i=rnd(35,(L+2000)/100)|0,top=Math.random()<.5,a=rnd(90,240),w=rnd(1.5,4);for(let j=-8;j<=8;j++){const q=i+j;if(q<0||q>=C.length)continue;const e=a*Math.exp(-(j*j)/(w*w));if(top)C[q]+=e;else F[q]-=e}}
 for(let i=0;i<C.length;i++){if(F[i]-C[i]<760){const m=(F[i]+C[i])/2;C[i]=m-380;F[i]=m+380}}caveFit(C,F,GH*T+190,9);
 const ter={C,F,chunks:pts};return ter}
function worldFeatures(){S.vents=[];S.wrecks=[];const L=S.L;
 for(let x=2200;x<L-1500;x+=rnd(900,1800)){if(biomeKeyAt(x)==='vent')S.vents.push({x,y:tAt(S.ter.F,x)})}
 const EV=(RUN&&RUN.ev)||[];S.mines=[];S.rocks=[];S.falls=[];S.currents=[];S.pod=null;S.samples=[];
 const nw=(EV.includes('wreck')?2:0)+(Math.random()<.45?1:0);for(let k=0;k<nw;k++){const x=rnd(L*.2,L*.85);const loot=[mk('valu')];for(let q=0;q<2;q++)loot.push(mk(pick(['med','band','tank','fuel','wire','ammo','spear','rod','plasma','suture','mask'])));if(Math.random()<.5)loot.push(mk('valu'));S.wrecks.push({x,y:tAt(S.ter.F,x)-8,loot,taken:false,a:rnd(-.25,.25)})}
 if(EV.includes('mines'))mineField(rnd(L*.3,L*.65),9);
 if(EV.includes('rockfall')){const x=rnd(L*.25,L*.75);S.falls.push({x0:x,x1:x+700,t:0})}
 if(EV.includes('current')){const x=rnd(L*.2,L*.7);S.currents.push(newCurrent(x))}
 if(EV.includes('distress')){const x=rnd(L*.3,L*.8),c=tAt(S.ter.C,x),f=tAt(S.ter.F,x);S.pod={x,y:rnd(c+120,f-120),got:false}}
 if(RUN&&(RUN.b[0]==='ice'||RUN.b[1]==='ice')&&SAVE&&qStep()&&qStep().t==='samples'){for(let x=1500;x<L-500;x+=rnd(500,900))if(biomeKeyAt(x)==='ice')S.samples.push({x,y:tAt(S.ter.F,x)-10,got:false})}
 if(SAVE&&qStep()&&qStep().t==='bbox'){const x=rnd(L*.4,L*.85);S.wrecks.push({x,y:tAt(S.ter.F,x)-8,loot:[mk('bbox'),mk('valu')],taken:false,a:rnd(-.2,.2),quest:1})}
 if(Math.random()<.4){const x=rnd(L*.35,L*.75),loot=[mk('valu'),mk('valu'),mk('ore',3),mk(pick(['fuel','oxy','rod'])),mk(pick(['med','plasma','suture'])),mk(pick(['rounds','ammo','spear']))];if(Math.random()<.3)loot.push(mk('hullkit'));S.wrecks.push({x,y:tAt(S.ter.F,x)-8,loot,taken:false,a:rnd(-.3,.3),sos:1,msg:pick(['Говорит подлодка «Кит-3»… сели на дно… экипаж покинул…','…сигнал бедствия… мы на дне… кто-нибудь…','Автоматический маяк. Судно затонуло. Груз на борту.'])})}
 S.ores=[];for(let x=1800;x<L-800;x+=rnd(900,1700)){if(Math.random()<.55){const top=Math.random()<.3;S.ores.push({x,y:top?tAt(S.ter.C,x)+6:tAt(S.ter.F,x)-6,top,n:2+Math.floor(Math.random()*3),ph:rnd(0,6)})}}
 S.presT=25;S.crates=[];S.revT=rnd(110,180);S.anoms=[]}
/* старые мины: s=1 малая, 2 средняя, 3 большая донная. Большая чует металл — рвётся, если пройти ближе 70 */
const MINE={1:{r:8,hp:8,blast:120,dmg:14,n:3,prox:0,c:'малая'},2:{r:11,hp:15,blast:170,dmg:26,n:4,prox:0,c:'средняя'},3:{r:17,hp:40,blast:260,dmg:42,n:7,prox:70,c:'большая'}};
function addMine(x,y,s){const f=tAt(S.ter.F,x),c=tAt(S.ter.C,x);S.mines.push({x,y:clamp(y,c+40,f-40),fy:f,ph:rnd(0,6),s,hp:MINE[s].hp,rust:Math.random()})}
function mineField(mx,n,w=520){for(let k=0;k<n;k++){const x=mx+rnd(-w,w),c=tAt(S.ter.C,x),f=tAt(S.ter.F,x),r=Math.random(),s=r<.45?1:r<.85?2:3;addMine(x,s===3?f-rnd(50,140):rnd(c+60,f-60),s)}}
/* течения: h — вдоль курса (встречное/попутное), v — вниз/вверх (прижимает к дну или к потолку) */
function newCurrent(x,kind){kind=kind||(Math.random()<.5?'h':'v');return{x0:x,x1:x+rnd(1200,1900),kind,dir:Math.random()<.55?-1:1,pw:rnd(.8,1.3)}}
/* аномалия: зона, где приборы на секунды отказывают (сбой электроники), свет мигает, рация шипит */
function anomTick(dt,cx){let inA=null;for(const a of S.anoms||[])if(cx>a.x0-HB.hx&&cx<a.x1+HB.hx)inA=a;S.anomIn=!!inA;
 for(const d of S.dev)if(d.gl>0){d.gl-=dt;if(Math.random()<dt*4)burst(S.pl,d.px+rnd(-8,8),d.py-rnd(10,40),'#d8c8ff',4,70)}
 if(inA){if(!inA.warn){inA.warn=1;toast('⚡ Аномалия! Приборы сбоят — держитесь, пока не выйдем из зоны');radioRaw('Инженер','#c89a1a','Электроника сходит с ума! Это аномалия — приборы будут отключаться сами.',.6,null);shake=.3}
  inA.t=(inA.t||0)-dt;if(inA.t<=0){inA.t=rnd(1,2.6)/inA.pw;const cand=S.dev.filter(d=>d.box!==undefined&&!(d.gl>0)&&d.k!=='bat');if(cand.length){const d=pick(cand);d.gl=rnd(5,13);sfx('zap',.5);const[wx,wy]=L2W(d.px,d.py-20);burst(S.pl,d.px,d.py-20,'#c8a8ff',10,90)}}}}
function anomFX(t){if(!S||!S.anomIn)return;X.setTransform(dpr,0,0,dpr,0,0);const k=.5+.5*Math.sin(t*7)*Math.sin(t*2.3);X.fillStyle=`rgba(120,60,220,${.05+.06*k})`;X.fillRect(0,0,W,H);
 X.fillStyle='rgba(220,200,255,.06)';for(let i=0;i<6;i++){const y=(t*240+i*173)%H;X.fillRect(0,y,W,1+Math.random()*2)}if(Math.random()<.06){X.fillStyle='rgba(230,220,255,.12)';X.fillRect(0,0,W,H)}}
function worldTick(dt){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;routeEvents(dt,cx,cy);
 for(const w of S.wrecks||[])if(w.sos&&!w.taken){const d=Math.abs(cx-w.x);if(d<4200){w.rt=(w.rt||4)-dt;if(w.rt<=0){w.rt=rnd(20,30);radioRaw('SOS','#ff5a5a',w.msg,clamp((d-500)/3200,.05,.85),null);if(d<1600)toast('Обломки с маяком SOS рядом — выйди в скафандре за добычей','sosw')}}}
 for(const v of S.vents){const top=v.y-650;if(Math.abs(cx-v.x)<HB.hx*.8&&cy>top&&cy<v.y){sub.vy-=55*dt;if(Math.random()<dt*.5)toast('Горячий гейзер толкает лодку вверх!','vent')}
  if(Math.random()<dt*8)S.pw.push({x:v.x+rnd(-20,20),y:v.y-rnd(0,20),vx:rnd(-10,10),vy:-rnd(80,160),l:3,c:'rgba(255,200,150,.5)',s:rnd(2,4),bub:1});
  for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(Math.abs(wx-v.x)<70&&wy>v.y-650&&wy<v.y)hurt(c,6*dt,{burn:10*dt,all:1})}}
 for(const w of S.wrecks){if(w.taken)continue;for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-w.x,wy-w.y)<80){let n=0;w.loot=w.loot.filter(it=>{if(give(c,it)){n++;return false}return true});if(n){toast((c.bot?c.name:'Ты')+': добыча с обломков ('+n+')');if(SAVE&&!w.logd&&Math.random()<.65){w.logd=1;const fr=LOGS.map((_,i)=>i).filter(i=>!SAVE.logs.includes(i));if(fr.length){const li=pick(fr);SAVE.logs.push(li);store();toast('📖 Найден журнал: «'+LOGS[li][0]+'»')}}}if(!w.loot.length)w.taken=true;else toast('Инвентарь полон — часть добычи осталась','wrf');invDirty=1;break}}}
 for(const m of S.mines){if(m.dead)continue;m.ph+=dt;const M=MINE[m.s||2],[lx,ly]=W2L(m.x,m.y),sd=sdSub(lx,ly);let boom=m.boom||sd<M.r+5||(M.prox&&sd<M.prox);if(M.prox&&sd<M.prox*2.2&&!m.tick){m.tick=1;toast('⚠ Большая мина рядом — она чует металл, отходи!','mprox');sfx('tension')}
  for(const s of S.shots)if(s.l>0&&hyp(s.x-m.x,s.y-m.y)<M.r+5){s.l=0;m.hp-=s.dmg}if(m.hp<=0)boom=true;
  for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-m.x,wy-m.y)<M.r+10)boom=true}
  if(boom){m.dead=true;const B=M.blast;burst(S.pw,m.x,m.y,'#ffb050',30+m.s*20,180+m.s*60);burst(S.pw,m.x,m.y,'#fff',10+m.s*8,160);sfx('boom',.6+m.s*.2);shake=Math.max(shake,.4+m.s*.25);
   if(sd<B){const f=1-sd/B*.6,hs=S.hull.slice().sort((a,b)=>hyp(lx-(a.x+.5)*T,ly-(a.y+.5)*T)-hyp(lx-(b.x+.5)*T,ly-(b.y+.5)*T)).slice(0,M.n);hs.forEach(h=>dmgTile(h,M.dmg*f));toast(m.s===3?'Взрыв большой мины! Корпус сильно повреждён':'Взрыв мины у корпуса!')}
   for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20),q=hyp(wx-m.x,wy-m.y);if(q<B)hurt(c,M.dmg*1.6*(1-q/B),{all:1})}
   for(const mm of S.mons)if(hyp(mm.x-m.x,mm.y-m.y)<B*.7){mm.hp-=M.dmg*2;mm.flash=1}
   for(const o of S.mines)if(!o.dead&&o!==m&&hyp(o.x-m.x,o.y-m.y)<B*.55)o.boom=1}}
 for(const f of S.falls){if(cx>f.x0-200&&cx<f.x1+200){f.t-=dt;if(f.t<=0){f.t=rnd(.4,.9);const x=cx+rnd(-HB.hx,HB.hx)+sub.vx*.6;S.rocks.push({x,y:tAt(S.ter.C,x)+10,vx:0,vy:0,r:rnd(8,16),a:0});if(!f.warn){f.warn=1;toast('Обвал! Камни падают с потолка!');shake=.4;sfx('rock')}}}}
 for(const r of S.rocks){r.vy+=420*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=dt*3;const[lx,ly]=W2L(r.x,r.y);if(sdSub(lx,ly)<r.r){r.dead=1;const h=nearHullL(lx,ly);dmgTile(h,r.r*.9);burst(S.pw,r.x,r.y,'#8a8070',10,120)}else if(r.y>tAt(S.ter.F,r.x))r.dead=1}S.rocks=S.rocks.filter(r=>!r.dead);
 for(const c of S.currents)if(cx>c.x0&&cx<c.x1){const v=c.kind==='v',pw=c.pw||1;for(const q of S.crew)if(q.out&&!q.dead){if(v)q.y+=c.dir*45*pw*dt;else q.x+=c.dir*70*pw*dt;if(!q.bot)toast('Течение сносит! Держись за трос','dcur')}
  if(v)sub.vy+=c.dir*32*pw*dt;else{sub.vx+=c.dir*14*pw*dt;if(c.dir<0&&sub.auto)sub.thr=Math.max(sub.thr,.95)}
  if(!c.warn){c.warn=1;toast(v?(c.dir>0?'Нисходящее течение тянет лодку ко дну — продуй балласт!':'Восходящее течение несёт к потолку — прими балласт!'):c.dir<0?'Встречное течение — тяга нужна сильнее':'Попутное течение подгоняет лодку');shake=.25}
  if(Math.random()<dt*24){const x=cx+rnd(-700,700),y=cy+rnd(-420,420);S.pw.push({x,y,vx:v?rnd(-10,10):c.dir*rnd(150,260)*pw,vy:v?c.dir*rnd(140,240)*pw:0,l:1.2,c:'rgba(180,230,240,.35)',s:2})}}
 anomTick(dt,cx);
 if(S.pod&&!S.pod.got&&hyp(S.pod.x-cx,S.pod.y-cy)<HB.hx+120){S.pod.got=true;toast('Спасательная капсула подобрана! Выжившие на борту');sfx('pup')}
 for(const s of S.samples){if(s.got)continue;for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-s.x,wy-s.y)<60&&give(c,mk('sample'))){s.got=true;toast((c.bot?c.name:'Ты')+': образец кристалла собран');invDirty=1;break}}}
 const bk=biomeKeyAt(cx);if(bk==='ice')for(const c of S.crew)if(c.out&&!c.dead)c.aff.cold=Math.min(100,c.aff.cold+2.5*dt);
 if(bk==='abyss'){S.presT-=dt;if(S.presT<=0){S.presT=rnd(18,30);if(UP('hull')<2){const h=pick(S.hull);dmgTile(h,7);toast('Давление глубины давит на корпус','press')}}}}
function worldMarkers(){const L=[];for(const w of S.wrecks||[])if(!w.taken)L.push({x:w.x,y:w.y,c:w.sos?'#ff5a5a':w.quest?'#ff8a3a':'#e0a940',lab:w.sos?'SOS':w.quest?'чёрный ящик':'обломки'});if(S.pod&&!S.pod.got)L.push({x:S.pod.x,y:S.pod.y,c:'#ff4060',lab:'SOS'});for(const q of S.crates||[])if(!q.got)L.push({x:q.x,y:q.y,c:'#6ab0ff',lab:'груз'});for(const s of S.samples||[])if(!s.got)L.push({x:s.x,y:s.y,c:'#9ae0ff',lab:'образец'});return L}
function drawWorldFeat(t){
 for(const m of S.mines||[]){if(m.dead)continue;const M=MINE[m.s||2],R=M.r;X.strokeStyle='#3a3a30';X.lineWidth=1+m.s*.4;X.beginPath();X.moveTo(m.x,m.y+R);X.lineTo(m.x+Math.sin(m.ph)*4,m.fy);X.stroke();
  X.save();X.translate(m.x,m.y+Math.sin(m.ph*.7)*2);const mineArt=paintedWorldProp(X,'mine',0,R*1.45,R*2.9,{width:R*2.9});if(!mineArt){
  X.fillStyle=lg(-R,-R,R,R,'#6a6a58','#24241c');X.beginPath();X.arc(0,0,R,0,7);X.fill();X.strokeStyle='#0b1215';X.lineWidth=1.5;X.stroke();
  X.fillStyle='rgba(140,70,30,.55)';for(let k=0;k<3+m.s;k++){const a=k*2.1+m.rust*6,q=R*(.3+.5*((k*.37+m.rust)%1));X.beginPath();X.arc(Math.cos(a)*q,Math.sin(a)*q,R*.18,0,7);X.fill()}
  if(m.s>=2){X.strokeStyle='rgba(0,0,0,.4)';X.lineWidth=1;X.beginPath();X.moveTo(-R,0);X.lineTo(R,0);X.stroke()}
  X.strokeStyle='#4a4a3a';X.lineWidth=1.5+m.s*.5;const nk=m.s===1?6:m.s===2?8:12;for(let k=0;k<nk;k++){const a=k*6.283/nk;X.beginPath();X.moveTo(Math.cos(a)*R*.9,Math.sin(a)*R*.9);X.lineTo(Math.cos(a)*R*1.45,Math.sin(a)*R*1.45);X.stroke();X.fillStyle='#5a5a48';X.beginPath();X.arc(Math.cos(a)*R*1.45,Math.sin(a)*R*1.45,1+m.s*.4,0,7);X.fill()}
  }
  X.fillStyle=Math.sin(m.ph*(m.s===3?7:4))>0?'#ff3030':'#401010';X.beginPath();X.arc(mineArt?R*.42:0,mineArt?-R*.53:-R*.35,1.5+m.s*.5,0,7);X.fill();X.restore()}
 for(const r of S.rocks||[]){X.save();X.translate(r.x,r.y);X.rotate(r.a);if(!paintedWorldProp(X,'rock',0,r.r,r.r*2,{width:r.r*2.2})){X.fillStyle='#5a5246';X.beginPath();for(let k=0;k<6;k++){const a=k*1.05,q=r.r*(.7+srnd(k+r.r)*.4);k?X.lineTo(Math.cos(a)*q,Math.sin(a)*q):X.moveTo(Math.cos(a)*q,Math.sin(a)*q)}X.closePath();X.fill();X.strokeStyle='#2a2620';X.stroke();}X.restore()}
 if(S.pod&&!S.pod.got){const p=S.pod;X.save();X.translate(p.x,p.y+Math.sin(t)*4);const podArt=paintedWorldProp(X,'pod',0,14,28,{width:54});if(!podArt){X.fillStyle=lg(0,-14,0,14,'#e8e0c8','#9a8a6a');X.beginPath();X.ellipse(0,0,26,14,0,0,7);X.fill();X.strokeStyle='#0b1215';X.lineWidth=2;X.stroke();X.fillStyle='#14323c';X.beginPath();X.arc(10,-2,5,0,7);X.fill();}X.fillStyle=Math.sin(t*6)>0?'#ff4060':'#401018';X.shadowColor='#ff4060';X.shadowBlur=Math.sin(t*6)>0?16:0;X.beginPath();X.arc(podArt?-16:-6,-14,3.5,0,7);X.fill();X.shadowBlur=0;X.fillStyle='#c33';X.font='700 8px Inter';X.fillText('SOS',-14,4);X.restore()}
 for(const q of S.crates||[]){if(q.got)continue;X.save();X.translate(q.x,q.y);X.rotate(q.a);X.strokeStyle='#3a3a30';X.lineWidth=1.5;X.beginPath();X.moveTo(0,-16);X.lineTo(-14,-40);X.moveTo(0,-16);X.lineTo(14,-40);X.stroke();X.fillStyle='rgba(230,120,40,.85)';X.beginPath();X.ellipse(0,-46,18,9,0,Math.PI,0);X.fill();if(!interiorCase(X,'cargo',-20,-16,40,30)){X.fillStyle=lg(0,-16,0,16,'#5a7a8a','#2a3e48');X.fillRect(-20,-16,40,30);X.strokeStyle='#0b1215';X.lineWidth=2;X.strokeRect(-20,-16,40,30);X.fillStyle='#e0b840';X.fillRect(-20,-4,40,5);}X.fillStyle=Math.sin(t*4+q.x)>0?'#6ab0ff':'#14304a';X.beginPath();X.arc(14,-11,2.5,0,7);X.fill();X.restore()}
 for(const s of S.samples||[]){if(s.got)continue;X.save();X.translate(s.x,s.y);X.drawImage(ICON.sample,-12,-24,24,24);X.restore()}
 for(const c of S.currents||[]){if(Math.abs(cam.x-(c.x0+c.x1)/2)>2500)continue}for(const v of S.vents||[]){const g=X.createLinearGradient(0,v.y,0,v.y-500);g.addColorStop(0,'rgba(255,140,60,.25)');g.addColorStop(1,'rgba(255,140,60,0)');X.fillStyle=g;X.fillRect(v.x-60,v.y-500,120,500);
  if(!paintedWorldProp(X,'vent-chimney',v.x,v.y+6,88,{width:104})){
   X.fillStyle='#2a1410';X.beginPath();X.moveTo(v.x-40,v.y+6);X.lineTo(v.x-12,v.y-26);X.lineTo(v.x+12,v.y-26);X.lineTo(v.x+40,v.y+6);X.fill();
   X.fillStyle='#ff8a3a';X.fillRect(v.x-8,v.y-28,16,4);
  }
 }
 for(const w of S.wrecks||[]){X.save();X.translate(w.x,w.y);X.rotate(w.a);const wreckArt=paintedWorldProp(X,'wreck',0,0,67,{width:188});if(!wreckArt){
  X.fillStyle=lg(0,-40,0,0,'#4a4a3e','#1e1e18');X.beginPath();X.moveTo(-90,0);X.lineTo(-70,-36);X.lineTo(60,-36);X.lineTo(95,0);X.closePath();X.fill();X.strokeStyle='#0b1215';X.lineWidth=2;X.stroke();
  X.fillStyle='rgba(120,60,20,.5)';for(let k=0;k<8;k++)X.fillRect(-60+k*16,-34,3,30);X.fillStyle='#14191b';X.beginPath();X.arc(-20,-18,6,0,7);X.arc(10,-18,6,0,7);X.fill();X.fillStyle='#3a3a30';X.fillRect(20,-60,8,26);
  }
  if(w.sos&&!w.taken){const bl=Math.sin(t*5)>0;X.fillStyle=bl?'#ff3a3a':'#4a1010';X.shadowColor='#ff3a3a';X.shadowBlur=bl?16:0;X.beginPath();X.arc(wreckArt?47:24,-62,4,0,7);X.fill();X.shadowBlur=0}
  if(!w.taken){X.fillStyle='#a8803a';X.fillRect(36,-14,20,14);X.strokeStyle='#4a3010';X.strokeRect(36,-14,20,14);X.fillStyle=`rgba(255,220,120,${.5+.4*Math.sin(t*3)})`;X.beginPath();X.arc(46,-18,3,0,7);X.fill()}X.restore()}}
/* --- карта мира --- */
function nodeName(){const A=['Глубь','Риф','Колония','Шахта','Маяк','Купол','Застава','Кратер','Пост','Причал','Ковчег','Узел'],B=['Скорби','Ирида','Тихая','Хадаль','Вега','Мрак','Лиры','Предел','Сирена','Кобальт','Глас','Норд','Янтарь','Омега','Прилив','Кальдера'];return pick(A)+' '+pick(B)}
// Карта мира: по горизонтали — удаление от начала, по вертикали — глубина (выше — ближе к поверхности, ниже — глубже и опаснее).
// Рёбра двусторонние: можно вернуться назад и плавать между глубинами. У каждого ребра свой сид — пещера на маршруте всегда одна и та же.
const DEPTH=y=>Math.round(300+clamp(y,0,1)*2900);
// v204: глубина на приборах та же, что на карте: от станции отплытия к станции назначения плюс подъём и спуск самой лодки.
// S.sub.depth (от 2600 м) остаётся для давления и звука
function shownDepth(){const s=S.sub;if(typeof SAVE==='undefined'||!SAVE||!SAVE.map||SAVE.sbx)return s.depth;const c=curNode();if(!c)return s.depth;const A=DEPTH(c.y||0);if(S.docked||!RUN||!SAVE.map.nodes[RUN.dest])return A;
 const B=DEPTH(SAVE.map.nodes[RUN.dest].y||0),k=clamp((s.x+SCX-600)/Math.max(1,S.L-1200),0,1),D=clamp((RUN.dyv||0)*3600,-2400,2400);
 return Math.max(10,A+(B-A)*k+(s.y+SCY-D*(RUN.back?1-k:k))/16)}
function depthBiomes(y){return y<.3?['shelf','shelf','glow']:y<.62?['ice','glow','vent','shelf']:['abyss','abyss','vent','ice']}
function depthTypes(y){return y<.3?['trade','trade','hosp','yard','sci']:y<.62?['trade','yard','hosp','mine','sci']:['mine','mine','sci','yard','trade']}
function genMap(){const M={v:2,seed:(Math.random()*1e9)|0,nodes:[],edges:[],pos:0};M.nodes.push({id:0,layer:0,y:.14,type:'trade',name:'Глубь-1',biome:'shelf',ev:[]});extendMap(M,6);return M}
function extendMap(M,upto){if(!M.seed)M.seed=(Math.random()*1e9)|0;let maxL=Math.max(...M.nodes.map(n=>n.layer));while(maxL<upto){const prev=M.nodes.filter(n=>n.layer===maxL),L=maxL+1,cnt=3+(Math.random()<.45?1:0);
  const cur=[];for(let i=0;i<cnt;i++){const y=clamp((i+.5)/cnt+rnd(-.07,.07)+Math.min(.12,L*.012),.04,.97);const rr=Math.random();const ty=L>=1&&rr<.13?'sos':L>=1&&rr<.25?'outpost':pick(depthTypes(y));cur.push({id:M.nodes.length+i,layer:L,y,type:ty,name:nodeName(),biome:pick(depthBiomes(y)),len:rnd(.75,1.3),ev:['mines','rockfall','current','distress','wreck'].filter(()=>Math.random()<.3+y*.15),known:false})}
  for(const n of cur)if(n.type==='sos')n.sos=newSos(n.y);
  if(!cur.some(n=>n.type==='yard')&&L%2===0){const q=cur.find(n=>n.type!=='sos')||cur[0];q.type='yard';delete q.sos};if(!cur.some(n=>n.type==='trade'))cur[cur.length>2?1:0].type='trade';M.nodes.push(...cur);
  for(const p of prev){const s=cur.slice().sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));M.edges.push([p.id,s[0].id]);if(s[1]&&Math.random()<.6)M.edges.push([p.id,s[1].id])}
  for(const n of cur)if(!M.edges.some(e=>e[1]===n.id)){const p=prev.slice().sort((a,b)=>Math.abs(a.y-n.y)-Math.abs(b.y-n.y))[0];M.edges.push([p.id,n.id])}
  const bd=cur.slice().sort((a,b)=>a.y-b.y);for(let i=0;i<bd.length-1;i++)if(Math.random()<.5)M.edges.push([bd[i].id,bd[i+1].id]);// спуск/подъём внутри слоя
  maxL=L}}
const curNode=()=>SAVE&&SAVE.map?SAVE.map.nodes[SAVE.map.pos]:{name:'Глубь-1',type:'trade',biome:'shelf',layer:0,y:.14};
function nextNodes(){const M=SAVE.map,ids=new Set();for(const e of M.edges){if(e[0]===M.pos)ids.add(e[1]);else if(e[1]===M.pos)ids.add(e[0])}return[...ids].map(i=>M.nodes[i])}
function edgeSeed(a,b){const M=SAVE&&SAVE.map,lo=Math.min(a,b),hi=Math.max(a,b);let h=((M&&M.seed)||12345)^(lo*73856093)^(hi*19349663);h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return(h^(h>>>16))>>>0||1}
function routeOf(n){const c=curNode(),back=n.id<c.id,lo=back?n:c,hi=back?c:n,deep=clamp(Math.max(c.y||0,n.y||0)*.4+(n.y||0)*.6,0,1),dg=.9+n.layer*.05+deep*.65+BIO[n.biome].dg*.5;
 return{dyv:clamp((hi.y||0)-(lo.y||0),-1,1),b:[c.biome||'shelf',n.biome],len:Math.round((17000+Math.max(c.layer,n.layer)*1600)*(hi.len||1)/100)*100,dg,deep,dest:n.id,ev:n.ev||[],seed:edgeSeed(c.id,n.id),lv:1+Math.round(Math.max(c.layer,n.layer)*.7+Math.max(c.y||0,n.y||0)*2),back,cb:[lo.biome||'shelf',hi.biome],lay:n.layer}}
// пещера по сиду маршрута; при обратном пути — та же пещера, зеркально
function seeded(seed,fn){const R=Math.random;let s=seed>>>0||1;Math.random=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296};try{return fn()}finally{Math.random=R}}
function routeCave(L,run){if(!run||!run.seed)return clearStart(genCave(L,run));const ter=seeded(run.seed,()=>genCave(L,Object.assign({},run,{b:run.cb||run.b})));if(!run.back)return clearStart(ter);
 const m=A=>{const N=A.length,k=(L+4000)/100;return A.map((_,i)=>A[clamp(Math.round(k-i),0,N-1)])};ter.C=m(ter.C);ter.F=m(ter.F);return clearStart(ter)}
// у места отстыковки — ровный свободный тоннель на всю длину лодки, чтобы не было «Удар о скалу» в первые секунды
function clearStart(ter){const C=ter.C,F=ter.F,mid=(tAt(C,0)+tAt(F,0))/2,half=GH*T/2+150;
 for(let i=0;i<C.length;i++){const x=i*100-2000,ax=Math.abs(x);if(ax>1900)continue;const w=ax<1200?1:1-(ax-1200)/700,s=w*w*(3-2*w);
  C[i]=Math.min(C[i],C[i]+(mid-half-C[i])*s);F[i]=Math.max(F[i],F[i]+(mid+half-F[i])*s)}return ter}
let MSEL=null,MRC=null,MNOTE='';
function openMap(){$('station').hidden=true;$('wmap').hidden=false;MSEL=null;MRC=null;MNOTE='';MP.x=null;MP.tx=null;if(!MP.z)MP.z=1;$('mmoney').textContent=SAVE.money+' кр';mapInfo();drawMap()}
// карта маршрутов (v163): карта на весь экран, поверх — шапка, кнопки масштаба и карточка выбора.
// Мир больше экрана — двигается пальцем/мышью/колесом, масштаб — щипком, Ctrl+колесом и кнопками.
// Фон — глубина сверху вниз и размытые пятна цвета биома под каждой станцией
const MP={x:null,y:0,z:1,drag:null,raf:0,tx:null,ty:null,pts:new Map(),pin:null};
const DGC=['#6fe39b','#b9e36f','#e0c040','#ff9a3a','#ff5a4a'],DGN=['спокойно','терпимо','опасно','очень опасно','смертельно'];
function mapRoutes(){if(!MRC){MRC={};for(const n of nextNodes())MRC[n.id]=routeOf(n)}return MRC}
// v204: точки опасности по замерам рейсов: шельф 1, лес 2, жерла и лёд 3, Бездна 4–5 (раньше Бездна считалась «терпимо»)
const dgLv=r=>Math.max(1,Math.min(5,Math.round((r.dg-(r.lay||1)*.03)*4-3.2)));
function mapGeo(){const c=$('mapc'),w=c.clientWidth,h=c.clientHeight,M=SAVE.map,z=MP.z||1,maxL=Math.max(...M.nodes.map(n=>n.layer)),colW=clamp(w/4.3,128,190)*z,AX=44;let gap=1;for(const a of M.nodes)for(const b of M.nodes)if(a!==b&&a.layer===b.layer)gap=Math.min(gap,Math.abs(a.y-b.y));const Hw=Math.max(h*.9,470,96+76/Math.max(.06,gap))*z;
 return{w,h,colW,Hw,AX,X:l=>AX+70+l*colW,Y:y=>44+y*(Hw-96),Ww:AX+140+maxL*colW}}
// свободная от карточки и шапки часть карты (куда ставить выбранную станцию)
function mapView(G){const c=$('mapc').getBoundingClientRect(),k=$('mcard').getBoundingClientRect();let x0=0,x1=G.w,y0=58,y1=G.h;
 if(k.width&&k.height){if(k.width>c.width*.6)y1=Math.max(y0+120,k.top-c.top);else x1=Math.max(x0+160,k.left-c.left)}return{x0,x1,y0,y1}}
function mapClamp(G){MP.x=clamp(MP.x,-G.w*.45,Math.max(-G.w*.45,G.Ww-G.w*.55));MP.y=clamp(MP.y,-G.h*.15,Math.max(-G.h*.15,G.Hw-G.h*.6))}
function mapFocus(n,now){const G=mapGeo(),v=mapView(G);MP.tx=G.X(n.layer)-(v.x0+v.x1)/2;MP.ty=G.Y(n.y)-(v.y0+v.y1)/2;if(now){MP.x=MP.tx;MP.y=MP.ty;MP.tx=null;mapClamp(G)}}
function mapZoom(f,px,py){const G=mapGeo(),u=(px+MP.x-G.AX-70)/G.colW,v=(py+MP.y-44)/(G.Hw-96);MP.z=clamp((MP.z||1)*f,.55,1.9);const H=mapGeo();MP.x=H.AX+70+u*H.colW-px;MP.y=44+v*(H.Hw-96)-py;MP.tx=null;mapClamp(H)}
function mapLoop(){if($('wmap').hidden){MP.raf=0;return}if(MP.tx!==null){MP.x+=(MP.tx-MP.x)*.18;MP.y+=(MP.ty-MP.y)*.18;if(Math.abs(MP.tx-MP.x)+Math.abs(MP.ty-MP.y)<1)MP.tx=null}drawMap(true);MP.raf=requestAnimationFrame(mapLoop)}
// лодка-метка «вы здесь» (рисуется кодом)
function mapSub(g,x,y){g.save();g.translate(x,y);g.fillStyle='#ffd06a';g.strokeStyle='#2a1800';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,13,5.5,0,0,7);g.fill();g.stroke();g.beginPath();g.roundRect(-4,-10,8,6,2);g.fill();g.stroke();g.fillStyle='#2a1800';g.fillRect(-9,-1.5,2.5,2.5);g.fillRect(-4,-1.5,2.5,2.5);g.fillRect(1,-1.5,2.5,2.5);g.beginPath();g.moveTo(13,0);g.lineTo(17,-4);g.lineTo(17,4);g.closePath();g.fillStyle='#ffd06a';g.fill();g.stroke();g.restore()}
function drawMap(anim){const c=$('mapc'),M=SAVE.map,dpr2=Math.min(2,devicePixelRatio||1),G=mapGeo(),{w,h}=G;if(!w||!h)return;
 if(c.width!==Math.round(w*dpr2)||c.height!==Math.round(h*dpr2)){c.width=Math.round(w*dpr2);c.height=Math.round(h*dpr2)}const g=c.getContext('2d');g.setTransform(dpr2,0,0,dpr2,0,0);
 const cn=curNode();if(MP.x===null){const v=mapView(G);MP.x=G.X(cn.layer)-(v.x0+(v.x1-v.x0)*.3);MP.y=G.Y(cn.y)-(v.y0+v.y1)/2}mapClamp(G);
 const sx=l=>G.X(l)-MP.x,sy=y=>G.Y(y)-MP.y,cl=cn.layer,RC=mapRoutes(),nx=Object.keys(RC).map(Number),t=performance.now()/1000;
 // глубина: светлее у поверхности, темнее внизу
 {const q=g.createLinearGradient(0,sy(0)-80,0,sy(1)+80);q.addColorStop(0,'#0d3a48');q.addColorStop(.45,'#06202a');q.addColorStop(1,'#010508');g.fillStyle=q;g.fillRect(0,0,w,h)}
 // пятна биомов
 for(const n of M.nodes){const x=sx(n.layer),y=sy(n.y),R=G.colW*1.05;if(x<-R||x>w+R||y<-R||y>h+R)continue;const e=BIO[n.biome].edge;
  const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,e+'70');gr.addColorStop(.55,e+'28');gr.addColorStop(1,e+'00');g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)}
 // глубина: тонкие линии
 g.strokeStyle='rgba(160,210,220,.07)';g.lineWidth=1;for(const y of[0,.25,.5,.75,1]){const yy=sy(y);g.beginPath();g.moveTo(G.AX,yy);g.lineTo(w,yy);g.stroke()}
 // волна сонара от лодки
 {const x=sx(cl),y=sy(cn.y);for(let k=0;k<2;k++){const ph=(t*.32+k*.5)%1;g.strokeStyle=`rgba(110,255,176,${(1-ph)*.28})`;g.lineWidth=2;g.beginPath();g.arc(x,y,24+ph*G.colW*1.6,0,7);g.stroke()}}
 // связи: доступные — цветом опасности, выбранная — бегущим пунктиром
 const other=(a,b)=>a===M.pos&&nx.includes(b)?b:b===M.pos&&nx.includes(a)?a:-1;
 for(const[a,b]of M.edges){const A=M.nodes[a],B=M.nodes[b],o=other(a,b),ax=sx(A.layer),bx=sx(B.layer);if(Math.max(ax,bx)<-40||Math.min(ax,bx)>w+40)continue;g.beginPath();g.moveTo(ax,sy(A.y));g.lineTo(bx,sy(B.y));
  if(o<0){g.strokeStyle='rgba(170,200,210,.2)';g.lineWidth=1.5;g.setLineDash([5,7]);g.stroke();g.setLineDash([]);continue}
  const col=DGC[dgLv(RC[o])-1],sel=MSEL===o;g.strokeStyle=col;g.globalAlpha=sel?1:MSEL===null?.8:.35;g.lineWidth=sel?6:3;if(sel){g.shadowColor=col;g.shadowBlur=14}g.stroke();g.shadowBlur=0;
  if(sel){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.setLineDash([10,14]);g.lineDashOffset=-t*40*(o===b?1:-1);g.stroke();g.setLineDash([]);g.lineDashOffset=0}g.globalAlpha=1}
 g.font='700 11px Inter';g.textAlign='center';for(const[a,b]of M.edges){const o=other(a,b);if(o<0)continue;const A=M.nodes[a],B=M.nodes[b],r=RC[o],sel=MSEL===o,col=DGC[dgLv(r)-1];
  const mx=(sx(A.layer)+sx(B.layer))/2,my=(sy(A.y)+sy(B.y))/2,txt=Math.round(r.len/16)+' м',tw=g.measureText(txt).width+22;
  g.fillStyle=sel?col:'rgba(3,16,20,.92)';g.strokeStyle=col;g.lineWidth=1.5;g.beginPath();g.roundRect(mx-tw/2,my-9,tw,18,9);g.fill();g.stroke();
  g.fillStyle=sel?'#06141a':col;g.beginPath();g.arc(mx-tw/2+8,my,3.5,0,7);g.fill();g.fillStyle=sel?'#06141a':'#e8f4f2';g.fillText(txt,mx+5,my+4)}
 // узлы и подписи (подпись под узлом; если налезает на уже поставленную — над ним)
 const rects=[];for(const n of M.nodes){const x=sx(n.layer),y=sy(n.y);if(x<-60||x>w+60||y<-60||y>h+60)continue;const B=BIO[n.biome],cur=n.id===M.pos,can=nx.includes(n.id),sel=MSEL===n.id,past=n.layer<cl&&!can&&!cur;
  const r=sel?28:can?25+(anim?Math.sin(t*3)*2:0):cur?24:20;g.globalAlpha=past?.5:(MSEL!==null&&can&&!sel)?.75:1;
  if(can||cur||sel){g.fillStyle=cur?'rgba(110,255,176,.2)':sel?'rgba(255,255,255,.18)':'rgba(224,169,64,.16)';g.beginPath();g.arc(x,y,r+9,0,7);g.fill()}
  g.fillStyle=`rgb(${B.sky.map(v=>Math.round(v*.7+40)).join(',')})`;g.strokeStyle=cur?'#6effb0':sel?'#fff':can?'#e0a940':'rgba(255,255,255,.3)';g.lineWidth=cur||sel?4:can?3:1.5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
  mapIcon(g,n.type,x,y);if(sosNode(n)){g.strokeStyle=`rgba(255,80,80,${.4+.4*Math.sin(t*4)})`;g.lineWidth=2;g.beginPath();g.arc(x,y,r+6+(anim?Math.sin(t*4)*2:0),0,7);g.stroke()}
  g.font=(can||cur||sel?'700 ':'600 ')+'12px Inter';const tw=g.measureText(n.name).width+10;let ly=y+r+16;const hit=yy=>rects.some(q=>Math.abs(q.x-x)<(q.w+tw)/2&&Math.abs(q.y-yy)<15);if(hit(ly))ly=y-r-9;rects.push({x,y:ly,w:tw});
  g.fillStyle='rgba(2,12,16,.75)';g.beginPath();g.roundRect(x-tw/2,ly-12,tw,16,6);g.fill();g.fillStyle=can||cur||sel?'#f2fbf8':'rgba(220,236,232,.8)';g.textAlign='center';g.fillText(n.name,x,ly);
  g.font='13px Inter';g.fillText(B.ic,x+r-1,y-r+5);
  if((can||cur||sel)&&n.type!=='sos'){const v=nodeSvc(n),s=15,gp=2,bw=v.length*(s+gp)-gp+8,by=ly>y?ly+7:y+r+6;// значки услуг — плашкой под названием
   g.fillStyle='rgba(2,12,16,.85)';g.beginPath();g.roundRect(x-bw/2,by,bw,s+6,7);g.fill();g.strokeStyle=sel?'rgba(255,255,255,.5)':'rgba(224,169,64,.45)';g.lineWidth=1;g.stroke();
   g.font='12px Inter';g.textAlign='center';g.fillStyle='#ff7a7a';v.forEach((k,i)=>g.fillText(SVC[k][0],x-bw/2+4+i*(s+gp)+s/2,by+s-1));rects.push({x,y:by+10,w:bw})}
  if(cur){const bob=anim?Math.sin(t*2)*2:0,ty=y-r-30+bob;g.font='700 10px Inter';const tt='ВЫ ЗДЕСЬ',ttw=g.measureText(tt).width+46;g.fillStyle='rgba(4,30,22,.92)';g.strokeStyle='#6effb0';g.lineWidth=1.5;g.beginPath();g.roundRect(x-ttw/2,ty-10,ttw,20,10);g.fill();g.stroke();
   g.beginPath();g.moveTo(x-5,ty+10);g.lineTo(x,ty+16);g.lineTo(x+5,ty+10);g.fillStyle='#6effb0';g.fill();mapSub(g,x-ttw/2+16,ty+1);g.fillStyle='#bfffe0';g.textAlign='left';g.fillText(tt,x-ttw/2+38,ty+4)}
  g.globalAlpha=1}
 // края растворяются
 const fade=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'rgba(2,12,16,.95)');q.addColorStop(1,'rgba(2,12,16,0)');g.fillStyle=q;g.fillRect(rx,ry,rw,rh)};
 fade(0,0,0,64,0,0,w,64);fade(0,h,0,h-26,0,h-26,w,26);
 // шкала глубины слева (прилипает к краю)
 {const q=g.createLinearGradient(0,0,G.AX+30,0);q.addColorStop(0,'rgba(2,12,16,.9)');q.addColorStop(.6,'rgba(2,12,16,.6)');q.addColorStop(1,'rgba(2,12,16,0)');g.fillStyle=q;g.fillRect(0,0,G.AX+30,h)}
 g.font='600 10px Inter';g.textAlign='left';for(const y of[0,.25,.5,.75,1]){const yy=sy(y);if(yy<64||yy>h-24)continue;g.fillStyle='rgba(170,215,225,.7)';g.fillText(DEPTH(y)+' м',6,yy+3)}
 g.fillStyle='rgba(170,215,225,.55)';g.fillText('↓ глубже',6,h-6);
 if(!MP.raf&&!$('wmap').hidden)MP.raf=requestAnimationFrame(mapLoop)}
function mapPick(px,py){const M=SAVE.map,G=mapGeo(),nx=nextNodes().map(n=>n.id);for(const n of M.nodes){if(hyp(px-(G.X(n.layer)-MP.x),py-(G.Y(n.y)-MP.y))<34){
 if(nx.includes(n.id)){MSEL=n.id;MNOTE='';mapInfo();mapFocus(n)}else if(n.id===M.pos){MSEL=null;MNOTE='Ты здесь: '+n.name;mapInfo()}else{MNOTE='«'+n.name+'» — не напрямую. Сначала доплыви до станции, связанной с ней.';mapInfo()}return}}
 if(MSEL!==null){MSEL=null;MNOTE='';mapInfo()}}
{const c=$('mapc');c.style.touchAction='none';
 const pd=()=>{const[a,b]=[...MP.pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 c.addEventListener('pointerdown',e=>{MP.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{c.setPointerCapture(e.pointerId)}catch(_){}
  if(MP.pts.size===2){MP.drag=null;MP.pin={d:Math.max(30,pd())};return}if(MP.pts.size===1)MP.drag={id:e.pointerId,x:e.clientX,y:e.clientY,mx:MP.x,my:MP.y,moved:false}});
 c.addEventListener('pointermove',e=>{const q=MP.pts.get(e.pointerId);if(q){q.x=e.clientX;q.y=e.clientY}
  if(MP.pin&&MP.pts.size>=2){const d=pd(),R=c.getBoundingClientRect(),[a,b]=[...MP.pts.values()];mapZoom(d/MP.pin.d,(a.x+b.x)/2-R.left,(a.y+b.y)/2-R.top);MP.pin.d=d;return}
  const d=MP.drag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>7)d.moved=true;if(d.moved){MP.tx=null;MP.x=d.mx-dx;MP.y=d.my-dy;mapClamp(mapGeo())}});
 const up=e=>{MP.pts.delete(e.pointerId);if(MP.pin){if(MP.pts.size<2)MP.pin=null;MP.drag=null;return}const d=MP.drag;if(!d||d.id!==e.pointerId)return;MP.drag=null;if(!d.moved){const R=c.getBoundingClientRect();mapPick(e.clientX-R.left,e.clientY-R.top)}};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>{MP.pts.delete(e.pointerId);MP.drag=null;if(MP.pts.size<2)MP.pin=null});
 c.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){const R=c.getBoundingClientRect();mapZoom(e.deltaY<0?1.12:1/1.12,e.clientX-R.left,e.clientY-R.top);return}MP.tx=null;MP.x+=e.deltaX||e.deltaY;MP.y+=e.shiftKey?e.deltaY:0;mapClamp(mapGeo())},{passive:false});
 const zc=f=>{const G=mapGeo(),v=mapView(G);mapZoom(f,(v.x0+v.x1)/2,(v.y0+v.y1)/2)};
 $('mzin').addEventListener('click',()=>zc(1.2));$('mzout').addEventListener('click',()=>zc(1/1.2));$('mcen').addEventListener('click',()=>mapFocus(MSEL!==null?SAVE.map.nodes[MSEL]:curNode()));
 $('minfo').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;const id=+b.dataset.n;MNOTE='';if(id<0){MSEL=null;mapInfo();mapFocus(curNode());return}MSEL=id;mapInfo();mapFocus(SAVE.map.nodes[id])})}
// значки станций на карте — рисуются кодом (эмодзи вроде ⛏ есть не на всех телефонах)
function mapIcon(g,ty,x,y){g.save();g.translate(x,y);g.strokeStyle='#e8f4f2';g.fillStyle='#e8f4f2';g.lineWidth=2;g.lineCap='round';g.lineJoin='round';g.beginPath();
 if(ty==='trade'){g.moveTo(-9,-6);g.lineTo(-6,-6);g.lineTo(-3,4);g.lineTo(7,4);g.lineTo(9,-3);g.lineTo(-5,-3);g.stroke();g.beginPath();g.arc(-2,8,1.8,0,7);g.arc(6,8,1.8,0,7);g.fill()}
 else if(ty==='yard'){for(let k=0;k<8;k++){const a=k*Math.PI/4;g.moveTo(Math.cos(a)*5,Math.sin(a)*5);g.lineTo(Math.cos(a)*9,Math.sin(a)*9)}g.stroke();g.beginPath();g.arc(0,0,5.5,0,7);g.stroke();g.beginPath();g.arc(0,0,2,0,7);g.fill()}
 else if(ty==='hosp'){g.fillStyle='#ff6b7a';g.fillRect(-3,-9,6,18);g.fillRect(-9,-3,18,6)}
 else if(ty==='mine'){g.moveTo(-7,8);g.lineTo(5,-4);g.stroke();g.beginPath();g.moveTo(-6,-6);g.quadraticCurveTo(3,-11,10,-1);g.lineWidth=3;g.stroke()}
 else if(ty==='outpost'){g.moveTo(-9,6);g.quadraticCurveTo(0,-12,9,6);g.closePath();g.stroke();g.beginPath();g.moveTo(-3,6);g.lineTo(-3,1);g.lineTo(3,1);g.lineTo(3,6);g.stroke()}
 else if(ty==='sos'){g.font='700 9px Inter';g.textAlign='center';g.fillStyle='#ff6b6b';g.fillText('SOS',0,3)}
 else if(ty==='sci'){g.moveTo(-3,-9);g.lineTo(3,-9);g.moveTo(-2,-9);g.lineTo(-2,-3);g.lineTo(-8,8);g.lineTo(8,8);g.lineTo(2,-3);g.lineTo(2,-9);g.stroke();g.fillStyle='rgba(120,240,255,.8)';g.beginPath();g.moveTo(-5,3);g.lineTo(5,3);g.lineTo(7,7);g.lineTo(-7,7);g.fill()}
 else{g.arc(0,0,4,0,7);g.fill()}g.restore()}
function mapInfo(msg){if(msg)MNOTE=msg;const el=$('minfo'),go=$('mgo'),RC=mapRoutes(),cn=curNode(),note=MNOTE?`<p class="mnote">${esc(MNOTE)}</p>`:'';
 const dots=r=>{const l=dgLv(r);return`<span class="mdg" style="--c:${DGC[l-1]}">${'●'.repeat(l)}<s>${'●'.repeat(5-l)}</s></span>`};
 if(MSEL===null){const L=nextNodes().sort((a,b)=>a.y-b.y);go.disabled=true;go.innerHTML='Выбери, куда плыть';
  el.innerHTML=`<div class="mhd"><small>Ты в «${esc(cn.name)}»</small><b>Куда плывём?</b></div>${note}<div class="mlist">${L.map(n=>{const r=RC[n.id],T=STYPE[n.type];return`<button data-n="${n.id}"><i>${T.ic}</i><span><b>${esc(n.name)}</b><small>${r.back?'↩ назад · ':''}${T.n} · ${DEPTH(n.y)} м${sosNode(n)?' · 📻 SOS':''}</small></span><em>~${Math.round(r.len/16)} м${dots(r)}</em></button>`}).join('')}</div><p class="mhint">Выше на карте — мельче, ниже — глубже: там опаснее и больше крупных хищников. Путь между станциями всегда один и тот же.</p>`;return}
 const n=SAVE.map.nodes[MSEL],r=RC[MSEL]||routeOf(n),B=BIO[n.biome],T=STYPE[n.type],l=dgLv(r),v=nodeSvc(n);go.disabled=false;go.innerHTML=`Плыть в «${esc(n.name)}»<small>~${Math.round(r.len/16)} м · ${DGN[l-1]}</small>`;
 const tile=(ic,val,lab,c)=>`<div class="mtl"${c?` style="--c:${c}"`:''}><i>${ic}</i><b>${val}</b><small>${lab}</small></div>`;
 el.innerHTML=`<div class="mhd sel"><button class="mbk" data-n="-1" aria-label="Все маршруты">‹</button><i>${T.ic}</i><div><b>${esc(n.name)}</b><small>${T.n}${r.back?' · обратный путь':''}</small></div></div>${note}
  ${sosNode(n)?`<p class="msos">📻 Перехват: «${esc(garble(n.sos.msg,.45))}»</p>`:''}
  <div class="mtls">${tile('🧭','~'+Math.round(r.len/16)+' м','путь')}${tile('⚠',DGN[l-1],'опасность',DGC[l-1])}${tile('⬇',DEPTH(n.y)+' м','глубина')}${tile(B.ic,B.n,'биом')}</div>
  <p class="mdesc">${esc(T.d)} ${esc(B.d)}</p>
  ${n.type!=='sos'?`<div class="msvc">${v.length?v.map(k=>`<span>${SVC[k][0]} ${SVC[k][1]}</span>`).join(''):'<span class="off">станция молчит</span>'}</div>`:n.type==='sos'&&!sosNode(n)?'<p class="mdesc">Сигнал затих — здесь уже побывали.</p>':''}
  <div class="mrow2"><span>${n.known?(n.ev.length?n.ev.map(e=>EVN[e]).join(' · '):'🌙 в пути спокойно'):'❔ что в пути — неизвестно, спроси в баре'}</span><span>⚓ причал: ${DOCKN[dockMode(n)]}</span>${SAVE.missions.length?`<span>📋 задания засчитаются по прибытии: ${SAVE.missions.length}</span>`:''}</div>`}
/* --- станция, по которой можно ходить --- */
let ST=null;
const NPCL=['Слышал, в Бездне пропал ещё один бот…','Цены на стержни опять выросли.','Говорят, у жерл видели огромную тень.','Береги щиты в светящемся лесу.','Моему брату буравчик прогрыз каюту.','Хорошая у вас лодка!','Нужен экипаж — заходи к вербовщику.','Обломки на дне — лёгкие деньги, если не боишься.'];
function mkNPC(role,x,name,job){return{id:1000+Math.random()*1000|0,role,x,y:0,vx:0,vy:0,face:Math.random()<.5?1:-1,anim:0,hp:100,ox:100,belt:[null,null,null,null],bag:[],hand:0,suit:null,lb:newBody(),aff:newAff(),skin:pick(['#e8c39e','#c99a6e','#f1d2b4','#8d5a3b','#e0b48c']),hair:pick(['#2a1a10','#6a3a1a','#d8b060','#111','#8a2a1a']),sayT:0,sayS:'',name,job,station:true,tx:x,bot:true,st:''}}
// Станция (постройка, движение, отрисовка) — в js/station.js
function evLights(g){for(const m of S.mines||[])if(!m.dead&&Math.sin(m.ph*4)>0)lamp(g,m.x,m.y,40,.5);if(S.pod&&!S.pod.got)lamp(g,S.pod.x,S.pod.y,120,.7);for(const s of S.samples||[])if(!s.got)lamp(g,s.x,s.y-12,60,.6)}

// события прямо в пути: раз в 2–4 минуты — дрейфующий груз, спасательная капсула с SOS или обломки с маяком впереди по курсу
function routeEvents(dt,cx,cy){if(S.revT===undefined){S.revT=rnd(110,180);S.crates=[]}
 S.revT-=dt;if(S.revT<=0&&cx>1200&&cx<S.L-2500){S.revT=rnd(130,240);const ax=cx+rnd(1600,2600),c=tAt(S.ter.C,ax),f=tAt(S.ter.F,ax),k=pick(['crate','crate','pod','wreck','mines','current','anom','anom']);
  if(k==='crate'){const loot=[mk('water',4),mk(pick(['ration','can']),3),mk(pick(['filter','fuel','band','wire','tank']))];if(Math.random()<.4)loot.push(mk(pick(['ammo','rounds','med','filter'])));S.crates.push({x:ax,y:c+40,vy:0,a:rnd(-.2,.2),loot,got:false});
   radioRaw('Сонарист','#6ab0ff','Сонар: впереди что-то тонет — похоже на грузовой контейнер с парашютом. Подойдём вплотную — подберём.',.1,null)}
  else if(k==='mines'){mineField(ax+400,rnd(5,9),420);radioRaw('Сонарист','#6ab0ff','Сонар: впереди металл… много мелких целей. Похоже на старое минное поле! Пингуй и идём аккуратно.',.1,null);toast('⚠ Впереди старые мины — пинг сонара их покажет','mf')}
  else if(k==='current'){const q=newCurrent(ax);S.currents.push(q);radioRaw('Капитан','#2f5fb8',q.kind==='v'?(q.dir>0?'Впереди сильное нисходящее течение — потянет ко дну, готовьте балласт.':'Впереди восходящее течение — понесёт к потолку пещеры.'):(q.dir<0?'Впереди сильное встречное течение.':'Впереди попутное течение.'),.05,null)}
  else if(k==='anom'){S.anoms.push({x0:ax,x1:ax+rnd(700,1200),pw:rnd(.8,1.4)});radioRaw('Сонарист','#6ab0ff','Сонар рябит… впереди какая-то аномалия, приборы её чуют. Лучше пройти быстро.',.35,null)}
  else if(k==='pod'&&(!S.pod||S.pod.got)){S.pod={x:ax,y:rnd(c+120,f-120),got:false};radioRaw('SOS','#ff5a5a',pick(['…капсула «Медуза-2»… нас трое… воздуха мало… подберите…','Говорит спасательная капсула. Двигатель мёртв. Мы прямо по вашему курсу.']),.3,null)}
  else{const loot=[mk('valu'),mk(pick(['water','ration'])),mk(pick(['med','plasma','suture'])),mk(pick(['fuel','oxy','rod','filter']))];S.wrecks.push({x:ax,y:f-8,loot,taken:false,a:rnd(-.3,.3),sos:1,msg:pick(['Маяк обломков: «Сельдь-7» затонула, груз на борту.','…мы легли на дно… если слышите — заберите хоть груз…'])})}}
 for(const q of S.crates){if(q.got)continue;const f=tAt(S.ter.F,q.x)-18;if(q.y<f){q.vy=Math.min(28,q.vy+6*dt);q.y+=q.vy*dt;q.x+=Math.sin(S.t*.3+q.a*9)*6*dt}else q.y=f;
  let who=null;if(hyp(q.x-cx,q.y-cy)<HB.hx+60)who='sub';else for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-q.x,wy-q.y)<70){who=c;break}}
  if(who){q.got=true;let n=0;for(const it of q.loot){if(who!=='sub'&&give(who,it)){n++;continue}const fr=S.dev.find(d=>d.k==='fridge'),L0=S.dev.find(d=>d.k==='locker'&&d.r===0)||S.D.lockerA;const dst=FOOD[it.k]||DRINK[it.k]?fr:L0;if(dst&&dst.cont.items.length<dst.cont.n&&(!dst.cont.acc||dst.cont.acc.includes(it.k)))dst.cont.items.push(it);else{const R=ROOMS[0];S.items.push({it,x:R.cx+rnd(-20,20),y:R.floor-6,vx:0,vy:0})}n++}
   toast('Груз подобран: '+q.loot.map(it=>IT[it.k].s+(it.n>1?' ×'+it.n:'')).join(', ')+(who==='sub'?' — еда и вода в холодильнике, остальное в шлюзе':''));sfx('pup');invDirty=1}}
 S.crates=S.crates.filter(q=>!q.got||S.t<0)}

/* ===== вода вокруг: муть, взвесь, снос течением; аномалия видна по взвеси и на сонаре ===== */
// течение в точке x: скорость сноса взвеси (у краёв зоны плавно затухает)
function curAt(x){let vx=0,vy=0;for(const c of S.currents||[]){const f=clamp(Math.min(x-c.x0+300,c.x1+300-x)/300,0,1);if(f<=0)continue;const pw=(c.pw||1)*f;if(c.kind==='v')vy+=c.dir*150*pw;else vx+=c.dir*190*pw}return[vx,vy]}
// близость аномалии: 1 внутри, плавно растёт за ~900 до неё
function anomNear(x){let k=0;for(const a of S.anoms||[]){const d=x<a.x0?a.x0-x:x>a.x1?x-a.x1:0;k=Math.max(k,clamp(1-d/900,0,1)*(a.pw||1))}return Math.min(1,k)}
const WSN=[0,1,2].map(L=>Array.from({length:[110,60,55][L]},()=>({x:Math.random(),y:Math.random(),s:rnd(.6,1.2),ph:rnd(0,6)})));
let WDR=[[0,0],[0,0],[0,0]],WT=0,MURK=null,MURKG=null,MURKX=null;
let MURKP=null,MURKB=null;
function murkTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 for(let i=0;i<70;i++){const x=Math.random()*512,y=Math.random()*512,r=rnd(40,130),a=rnd(.05,.16);for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,`rgba(150,215,225,${a})`);gr.addColorStop(1,'rgba(150,215,225,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}
 return c}
// дальняя часть: медленная муть и мелкая взвесь (экранные координаты, до мира)
function waterBack(t,Z){if(!MURK)MURK=murkTex();const dt=Math.min(.1,Math.max(0,t-(WT||t)));WT=t;
 const[cvx,cvy]=curAt(cam.x),an=anomNear(cam.x);
 for(let L=0;L<3;L++){const k=[.35,.6,1][L];WDR[L][0]+=(cvx*k+Math.sin(t*.13+L)*3+(S&&S.docked?16*k:0))*dt;WDR[L][1]+=(cvy*k+[5,8,11][L])*dt}
 // v197: видеочип заливает узором сразу весь экран, буфер не нужен
 if(GLX&&X===GLX){if(MURKG!==MURK||!MURKX){MURKG=MURK;MURKX=X.createPattern(MURK,'repeat')}X.save();for(const[f,a]of[[.15,1],[.32,.7]]){const ox=-(cam.x*f*1.5)+WDR[0][0]*f*2+Math.sin(t*.07)*40*a,oy=-(cam.y*f*1.5)+WDR[0][1]*f*2,mx=((ox%512)+512)%512,my=((oy%512)+512)%512;X.globalAlpha=.5*a;X.save();X.translate(mx,my);X.fillStyle=MURKX;X.fillRect(-mx,-my,W,H);X.restore()}X.restore()}else{
 // v189: муть размыта сама по себе — слои рисуем в буфер в 1/4 размера и растягиваем одним drawImage.
 // Раньше было два полноэкранных заполнения узором за кадр: на телефоне без ускорения холста это самая дорогая часть кадра
 const bw=Math.max(1,Math.ceil(W/4)),bh=Math.max(1,Math.ceil(H/4));if(!MURKB)MURKB=document.createElement('canvas');if(MURKB.width!==bw||MURKB.height!==bh){MURKB.width=bw;MURKB.height=bh;MURKP=null}
 const mg=dynCtx(MURKB);if(!MURKP)MURKP=mg.createPattern(MURK,'repeat');mg.setTransform(1,0,0,1,0,0);mg.globalAlpha=1;mg.clearRect(0,0,bw,bh);mg.setTransform(bw/W,0,0,bh/H,0,0);
 for(const[f,a]of(qCap()<=1?[[.15,1]]:[[.15,1],[.32,.7]])){const ox=-(cam.x*f*1.5)+WDR[0][0]*f*2+Math.sin(t*.07)*40*a,oy=-(cam.y*f*1.5)+WDR[0][1]*f*2,mx=((ox%512)+512)%512,my=((oy%512)+512)%512;mg.globalAlpha=.5*a;mg.save();mg.translate(mx,my);mg.fillStyle=MURKP;mg.fillRect(-mx,-my,W,H);mg.restore()}
 X.save();X.globalAlpha=1;X.imageSmoothingEnabled=true;X.drawImage(MURKB,0,0,W,H);X.restore()}
 backDone();
 const vio=an>0?`rgba(200,140,255,`:`rgba(180,230,235,`;
 for(let L=0;L<2;L++){const ps=[.25,.45][L],al=[.22,.32][L];X.fillStyle=vio+al+')';
  // v195: на низкой чёткости рисуем каждую вторую частицу
  const st=qCap()<=1?2:1;for(let i=0;i<WSN[L].length;i+=st){const s=WSN[L][i];const px=((s.x*W-cam.x*1.5*ps+WDR[L][0]*1.5*ps)%W+W)%W,py=((s.y*H-cam.y*1.5*ps+WDR[L][1]*1.5*ps)%H+H)%H,r=s.s*(1+L*.6);
   if(an>.3&&Math.sin(t*9+s.ph*7)>.93){X.fillStyle=`rgba(230,190,255,${.5*an})`;X.fillRect(px-r,py-r,r*2.4,r*2.4);X.fillStyle=vio+al+')'}else X.fillRect(px,py,r,r)}}}
// ближняя взвесь — в мире, перед тьмой (видна только в свете прожектора и ламп), не внутри лодки
function waterNear(t,Z,sx,sy){const[cvx,cvy]=curAt(cam.x),sp=hyp(cvx,cvy),an=anomNear(cam.x);
 X.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-cam.x*Z+sx),dpr*(H/2-cam.y*Z+sy));const gx=GLX&&X===GLX;X.save();if(!gx)clipOutSub();/* v198: видеочипу обрезка на весь экран дорога — пылинки внутри лодки просто пропускаем */
 const ins=(x,y)=>{const[a,b]=W2L(x,y);return a>-8&&a<NOSE+6&&b>-4&&b<GH*T+4};
 const vw=W/Z,vh=H/Z,x0=cam.x-vw/2,y0=cam.y-vh/2;X.strokeStyle=an>0?'rgba(215,170,255,.55)':'rgba(200,240,245,.5)';X.fillStyle=X.strokeStyle;X.lineWidth=1.2/Math.max(.6,Z*.6);
 for(let i=0,st=qCap()<=1?2:1;i<WSN[2].length;i+=st){const s=WSN[2][i];const px=x0+((s.x*vw+WDR[2][0])%vw+vw)%vw,py=y0+((s.y*vh+WDR[2][1])%vh+vh)%vh;if(py<tAt(S.ter.C,px)||py>tAt(S.ter.F,px)||gx&&(ins(px,py)||sp>30&&ins(px-cvx*(.1+sp/2500),py-cvy*(.1+sp/2500))))continue;
  if(sp>30){const k=.1+sp/2500;X.beginPath();X.moveTo(px,py);X.lineTo(px-cvx*k,py-cvy*k);X.stroke()}else{const r=s.s*1.6;X.fillRect(px,py+Math.sin(t+s.ph)*2,r,r)}}
 X.restore();X.setTransform(dpr,0,0,dpr,0,0)}
// аномалия на сонаре: рябь помех, ложные отметки и «призраки», чем ближе — тем сильнее
function anomSonar(g,R,cx,cy,sc){const an=anomNear(cx);if(an<=0)return;const t=S.t;
 for(let i=0;i<Math.round(60*an);i++){g.fillStyle=`rgba(${Math.random()<.5?'200,150,255':'110,255,176'},${Math.random()*.5*an})`;g.fillRect(Math.random()*R*2,Math.random()*R*2,2,2)}
 for(const a of S.anoms||[]){const mx=(a.x0+a.x1)/2;for(let i=0;i<5;i++){const s=Math.sin(t*1.3+i*2.1),gx=mx+Math.sin(i*7.3+Math.floor(t*.7+i))*(a.x1-a.x0)*.5,gy=cy+Math.cos(i*3.7+Math.floor(t*.5+i*1.3))*300;
  const px=R+(gx-cx)*sc,py=R+(gy-cy)*sc,al=Math.max(0,s)*.8*an;if(al<.05)continue;g.fillStyle=`rgba(200,140,255,${al})`;g.beginPath();g.arc(px,py,4+((i*5)%9),0,7);g.fill();
  g.strokeStyle=`rgba(200,140,255,${al*.6})`;g.lineWidth=1;g.beginPath();g.arc(px,py,10+((t*20+i*9)%20),0,7);g.stroke()}}
 if(S.anomIn&&Math.random()<.3){g.fillStyle='rgba(200,150,255,.18)';const y=Math.random()*R*2;g.fillRect(0,y,R*2,3+Math.random()*8)}
 if(an>.6){g.fillStyle=`rgba(220,180,255,${.6+.3*Math.sin(t*6)})`;g.font='700 18px Inter';g.textAlign='center';g.fillText('ПОМЕХИ',R,R*1.75)}}
// мины на сонаре: мина — твёрдый предмет, пинг её находит; отметка остаётся, пока мина цела, и тускнеет после пинга
function mineSonar(g,R,ox,oy,sc,fs){for(const m of S.mines||[]){if(m.dead||!m.known)continue;const px=R+(m.x-ox)*sc,py=R+(m.y-oy)*sc;if(hyp(px-R,py-R)>R-4)continue;
 const M=MINE[m.s||2],al=.45+.55*Math.max(0,1-(S.t-(m.kt||0))/6),rr=Math.max(3.5,(2+m.s*1.6)*fs),bl=m.s===3&&Math.sin(S.t*6)>0;
 g.strokeStyle=`rgba(255,${bl?150:225},${bl?60:90},${al})`;g.fillStyle=`rgba(255,${bl?150:225},${bl?60:90},${al*.8})`;g.lineWidth=1.5;
 g.beginPath();g.arc(px,py,rr,0,7);g.fill();for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.moveTo(px+Math.cos(a)*rr,py+Math.sin(a)*rr);g.lineTo(px+Math.cos(a)*(rr+3*fs),py+Math.sin(a)*(rr+3*fs));g.stroke()}
 if(M.prox){g.setLineDash([4,4]);g.beginPath();g.arc(px,py,Math.max(rr+6,(M.prox+M.r)*sc),0,7);g.stroke();g.setLineDash([])}
 if(m.s===3){g.font=`700 ${Math.round(13*fs)}px Inter`;g.textAlign='center';g.fillText('МИНА',px,py-rr-6*fs)}}}

// вода спереди (как толща воды перед камерой): блики-каустика и крупная размытая взвесь, вне лодки, поверх тьмы — очень слабо
let CAUS=null,CAUSP=null,FMOTE=null;
function causTex(){const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n),k=Math.PI*2/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*k,v=y*k,a=Math.sin(3*u+2*Math.sin(2*v))+Math.sin(2*v+2*Math.sin(3*u+v))+.6*Math.sin(5*u-4*v+Math.sin(u)),r=Math.pow(Math.max(0,1-Math.abs(a)*.5),4),i=(y*n+x)*4;
  im.data[i]=170;im.data[i+1]=235;im.data[i+2]=245;im.data[i+3]=r*255}
 g.putImageData(im,0,0);return c}
function waterFront(t,Z,sx,sy){if(S.onSt)return;if(!CAUS){CAUS=causTex();CAUSP=X.createPattern(CAUS,'repeat')}
 if(!FMOTE)FMOTE=Array.from({length:14},()=>({x:Math.random(),y:Math.random(),r:rnd(5,13),ph:rnd(0,7),a:rnd(.05,.12)}));
 const[cvx,cvy]=curAt(cam.x);
 X.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-cam.x*Z+sx),dpr*(H/2-cam.y*Z+sy));X.save();clipOutSub();X.setTransform(dpr,0,0,dpr,0,0);
 X.globalCompositeOperation='screen';
 // два слоя каустики плывут навстречу — «колыхание» толщи воды
 for(const[s,vx,vy,al]of[[1.6,9,5,.03],[2.3,-6,8,.022]]){const ox=-cam.x*1.8+t*vx+WDR[2][0]*.6,oy=-cam.y*1.8+t*vy;X.save();X.globalAlpha=al;X.translate(((ox%(256*s))+256*s)%(256*s)-256*s,((oy%(256*s))+256*s)%(256*s)-256*s);X.scale(s,s);X.fillStyle=CAUSP;X.fillRect(0,0,W/s+512,H/s+512);X.restore()}
 // крупная размытая взвесь у самой камеры (параллакс больше единицы)
 for(const m of FMOTE){const px=((m.x*W-cam.x*2.6+WDR[2][0]*2+cvx*t*.5)%(W+60)+W+60)%(W+60)-30,py=((m.y*H-cam.y*2.6+WDR[2][1]*2+Math.sin(t*.4+m.ph)*12)%(H+60)+H+60)%(H+60)-30,r=m.r;
  const g=X.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(190,235,240,${m.a})`);g.addColorStop(1,'rgba(190,235,240,0)');X.fillStyle=g;X.fillRect(px-r,py-r,r*2,r*2)}
 X.restore();X.setTransform(dpr,0,0,dpr,0,0)}
