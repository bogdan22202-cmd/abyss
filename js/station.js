'use strict';
/* ===== Станция-цитадель: ярусы разной ширины уступами, на каждом — ряд отсеков с проходами,
   ярусы связаны несколькими лестницами в коридорах (в разных местах, не одной шахтой).
   Сетка клеток как у лодки: стальные переборки, перекрытия, обшивка. Статика рисуется в буфер один раз. ===== */
const STHEME={med:['#c8d4d8','#9aa8ae'],ward:['#c8d4d8','#9aa8ae'],bar:['#5e463a','#3a2a22'],hall:['#3e4c5e','#2a3646'],dock:['#4a5a60','#33424a'],board:['#3c4a58','#28323e'],shop:['#5a5048','#3e3530'],
 crew:['#4a5444','#343c30'],shaft:['#3e484c','#2a3236'],yard:['#544c40','#3a342c'],sci:['#46606a','#2c424a'],mine:['#4e4a42','#36332d'],trade:['#5a4a3e','#40342a'],store:['#4e4a42','#36332d'],
 corr:['#3a4448','#262e32'],food:['#55503e','#3a3628'],parts:['#4a4e52','#30353a'],arms:['#4a4440','#302a26'],fuel:['#4e4836','#332e22'],gen:['#3e4640','#262c28'],
 quarters:['#4e4a52','#34303a'],hydro:['#3e5040','#26382a'],lab:['#4a5e66','#2e3e46']};
// отсек: [название, наименьшая ширина в клетках]
const STK={dock:['Стыковочный шлюз',8],board:['Диспетчерская',8],shop:['Лавка',8],bar:['Бар',11],crew:['Вербовщик',9],med:['Медотсек',9],ward:['Палаты',10],hall:['Зал ожидания',9],
 corr:['Коридор',4],food:['Склад продовольствия',7],parts:['Склад запчастей',7],arms:['Оружейный склад',7],fuel:['Топливный склад',6],gen:['Генераторная',7],quarters:['Жилой отсек',8],
 hydro:['Гидропонная ферма',8],lab:['Биолаборатория',8],yard:['Верфь',9],sci:['Лаборатория',9],mine:['Склад руды',8],trade:['Торговые ряды',9],store:['Склад',7]};
const ST_DH=5;// ярус: 4 ряда отсека + перекрытие
let STBUF=null,STBUF_FOR=null;
function stRnd(seed){let s=Math.abs(seed|0)%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647}
// состав отсеков по услугам станции и её типу; dock ставится отдельно
function stRooms(ty,R,svc){const sh=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const rs=['board'];const has=k=>svc.includes(k);
 if(has('shop'))rs.push('shop');if(has('crew'))rs.push('crew');if(has('heal'))rs.push(ty==='hosp'?'ward':'med');if(has('bar'))rs.push('bar');if(has('yard'))rs.push('yard');if(has('sell'))rs.push(ty==='sci'?'sci':'trade');
 if(ty==='mine')rs.push('mine');if(ty==='sci')rs.push('lab');if(ty==='hosp')rs.push('hydro');
 const small=ty==='outpost'||ty==='sos';rs.push('quarters','gen','food');if(!small)rs.push('hall');
 const pool=sh(['parts','store','hydro','fuel','arms','lab','quarters','food'].filter(k=>!rs.includes(k)));const add=small?1+(R()*2|0):3+(R()*2|0);rs.push(...pool.slice(0,add));
 if(ty==='sos'&&!rs.includes('med'))rs.push('med');
 return sh(rs)}
function buildStation(){const n=curNode(),ty=n.type,R=stRnd([...(n.name||'st')].reduce((a,c)=>a*31+c.charCodeAt(0),7)+ty.length+(n.id||0)*101);
 const dm=customHull()?freeDockMode():dockMode(n),svc=nodeSvc(n),SD=typeof shipD==='function'&&shipD(),olq=SD&&SD.shape&&SD.ol&&SD.ol[0],mir=dm==='side'&&!!olq&&olq[1]>0;
 for(let tries=0;tries<60;tries++){if(stLayout(n,ty,R,dm,svc,tries>30,mir))break}
 const N=ST.decks.length;
 const jobs={bar:['med','Бармен','bar'],board:['cap','Диспетчер','mis'],shop:['eng','Торговец','shop'],crew:['sec','Вербовщик','crew'],yard:['mech','Мастер верфи','yard'],med:['med','Доктор','heal'],ward:['med','Врач','heal'],sci:['eng','Учёный','sell'],mine:['mech','Кладовщик','shop'],trade:['eng','Скупщик','sell']};
 const npcX={bar:.62,board:.5,shop:.78,crew:.62,yard:.5,med:.62,ward:.5,sci:.7,mine:.5,trade:.5};
 const lx=(s,fr)=>{let x=s.x0+(s.x1-s.x0)*fr;for(const l of ST.lads)if((l.a===s.f||l.b===s.f)&&Math.abs(l.x-x)<30)x=l.x+(x<l.x?-34:34);return clamp(x,s.x0+14,s.x1-14)};
 for(const s of ST.secs){const j=jobs[s.k];if(j&&(j[2]==='mis'||svc.includes(j[2]))&&!ST.npcs.some(c=>c.job===j[2])){const c=mkNPC(j[0],lx(s,npcX[s.k]||.5),j[1],j[2]);c.face=-1;c.fixed=true;c.f=s.f;ST.npcs.push(c)}}
 if(svc.includes('quest')||(SAVE&&SAVE.quest)){const bs=ST.secs.find(s=>s.k==='bar')||ST.secs.find(s=>s.k==='hall')||ST.secs.find(s=>s.k==='quarters');if(bs){const q=mkNPC('sec',lx(bs,.15),'Незнакомец','quest');q.fixed=true;q.hair='#222';q.f=bs.f;ST.npcs.push(q)}}
 const nw=N+(R()*3|0);for(let k=0;k<nw;k++){const f=k%N,d=ST.decks[f],c=mkNPC(pick(['eng','mech','med','gun','sec','cap']),rnd(d.x0+T,d.x1-T),pick(['Житель','Шахтёр','Техник','Рабочий','Путник']),null);c.f=f;c.tx=c.x;ST.npcs.push(c)}
 const ds=ST.secs.find(s=>s.k==='dock');ST.dm=dm;ST.df=ds.f;ST.hatch=ds.x0+5*T+T/2;ST.dock={x:ds.x0+48};ST.p.x=ST.hatch;ST.p.f=ds.f;ST.pf=ST.floors[ds.f];
 // где стоит станция относительно лодки: сбоку (кормовой шлюз), сверху (люк в потолке Коридора) или снизу (люк в полу Трюма)
 if(dm!=='side'){const h=dockH(dm,SD&&SD.shape?shipRooms(SD):undefined);ST.hx=h.x;ST.hy=h.y;ST.ox=h.x-ST.hatch;ST.oy=dm==='top'?h.y-ST.H-150:h.y+T+170}else{ST.ox=-(ST.w+152);ST.oy=5*T-ST.floors[0];if(olq){const R=shipRooms(SD)[olq[0]];if(R){ST.oy=(R.y1+1)*T-ST.floors[0];ST.ox=mir?(R.x1+2)*T+2+156:(R.x0-1)*T-2-(ST.w+156)}}}
 STBUF=null;if(typeof outpostSetup==='function')outpostSetup()}
/* раскладка: ярусы-ряды отсеков; между соседними ярусами — либо общее перекрытие, либо высокая шахта с лестницей,
   после которой ярусы снова расходятся вбок. Ярус может быть длинным коридором-переходом. false — не нашлось места под лестницу */
function stLayout(n,ty,R,dm,svc,tight,mir){const small=ty==='outpost'||ty==='sos';const rooms=stRooms(ty,R,svc);
 const N=Math.min(rooms.length,small?3+(R()*2|0):4+(R()*3|0));
 // раздать отсеки по ярусам (снизу вверх), в каждый ярус — коридор(ы)
 const lists=[];for(let f=0;f<N;f++)lists.push([]);rooms.forEach((k,i)=>lists[i<N?i:R()*N|0].push(k));
 const dockF=dm==='bottom'?N-1:0;
 for(const L of lists){const nc=L.length>2&&R()<.5?2:1;for(let i=0;i<nc;i++)L.splice(R()*(L.length+1)|0,0,'corr')}
 // одна галерея — ярус из длинного коридора и пары отсеков на концах
 if(N>=4){const g=1+(R()*(N-2)|0);if(g!==dockF){const L=lists[g],moved=L.filter(k=>k!=='corr');moved.forEach((k,i)=>lists[(g+1+i)%N===g?(g+2)%N:(g+1+i)%N].push(k));L.length=0;const used=new Set(lists.flat()),fr=a=>{const b=a.filter(k=>!used.has(k));const k=pick2(R,b.length?b:['store']);used.add(k);return k};L.push(fr(['store','parts','hydro','fuel','arms','lab']),'corr',fr(['store','parts','hydro','fuel','arms','lab']))}}
 // шлюз — с краю: справа при боковом причале, иначе где угодно, но не у самой стены лестницы
 if(dm==='side'){if(mir)lists[dockF].unshift('dock');else lists[dockF].push('dock')}else lists[dockF].splice(R()*(lists[dockF].length+1)|0,0,'dock');
 const decks=lists.map((L,f)=>{let w=0;const rs=L.map(k=>{let q=STK[k][1]+(R()*3|0);if(k==='corr')q=!tight&&R()<.4?10+(R()*10|0):4+(R()*4|0);w+=q+1;return[k,q]});return{rs,w:w-1}});
 // промежутки между ярусами: 0 — общее перекрытие, иначе высота шахты в клетках; хотя бы одна шахта
 const gap=[];for(let f=0;f<N-1;f++)gap.push(R()<.5?0:3+(R()*(tight?3:6)|0));if(N>2&&!gap.some(g=>g>0))gap[R()*(N-1)|0]=3+(R()*5|0);
 // по горизонтали: от яруса со шлюзом наружу, каждый следующий перекрывает предыдущий не меньше чем на 6 клеток
 const order=[];if(dockF===0)for(let f=0;f<N;f++)order.push(f);else for(let f=N-1;f>=0;f--)order.push(f);
 const dk=decks[dockF];dk.c0=0;dk.c1=dk.w-1;
 for(let i=1;i<N;i++){const d=decks[order[i]],pv=decks[order[i-1]];const sep=gap[Math.min(order[i],order[i-1])]>0;
  let lo=pv.c0-d.w+6,hi=pv.c1-5;if(!sep){lo=Math.max(lo,pv.c0-Math.round(d.w*.5));hi=Math.min(hi,pv.c1-Math.round(d.w*.5))}// стык без шахты — уступами, не далеко вбок
  if(dm==='side'&&!mir)hi=Math.min(hi,dk.c1-d.w+1);if(dm==='side'&&mir)lo=Math.max(lo,dk.c0);if(hi<lo)hi=lo;d.c0=lo+Math.round(R()*(hi-lo));if(dm==='side'&&!mir&&d.c0+d.w-1>dk.c1)d.c0=dk.c1-d.w+1;if(dm==='side'&&mir&&d.c0<dk.c0)d.c0=dk.c0;d.c1=d.c0+d.w-1}
 const minC=Math.min(...decks.map(d=>d.c0));for(const d of decks){d.c0+=1-minC;d.c1+=1-minC}
 const Wmax=Math.max(...decks.map(d=>d.c1));const W=Wmax+1;
 // буфер станции не должен быть огромным (телефоны не тянут гигантские холсты)
 const rows=[];rows[N-1]=1;for(let f=N-2;f>=0;f--)rows[f]=rows[f+1]+ST_DH+gap[f];
 if((W*T+T+140)*((rows[0]+5)*T+150)>3.2e6)return false;
 ST={n,ty,svc,secs:[],floors:[],decks:[],W,w:W*T,H:(rows[0]+5)*T,lads:[],mir:!!mir,p:mkNPC(SAVE.role==='gun'?'gun':SAVE.role,110,'Ты'),npcs:[],t:0};ST.p.bot=false;
 for(let f=0;f<N;f++){const d=decks[f],row=rows[f];ST.decks.push({f,row,c0:d.c0,c1:d.c1,x0:d.c0*T,x1:(d.c1+1)*T,y0:row*T,fl:(row+4)*T,gap:f<N-1?gap[f]:0});ST.floors.push((row+4)*T);
  let cx=d.c0;for(const[k,q]of d.rs){ST.secs.push({k,n:STK[k][0],f,c0:cx,c1:cx+q-1,x0:cx*T,x1:(cx+q)*T,y0:row*T,fl:(row+4)*T});cx+=q+1}}
 ST.floor=ST.floors[0];
 // лестницы: в коридорах, иначе в любом общем отсеке; 1–2 на пролёт, подальше от лестниц соседнего пролёта (путь зигзагом)
 const inRoom=(f,c)=>ST.secs.find(s=>s.f===f&&c>=s.c0&&c<=s.c1);
 const ok=(f,c,m)=>{const a=inRoom(f,c),b=inRoom(f+1,c);return a&&b&&a.k!=='dock'&&b.k!=='dock'&&c>a.c0+m&&c<a.c1-m&&c>b.c0+m&&c<b.c1-m};
 for(let f=0;f<N-1;f++){const lo=Math.max(ST.decks[f].c0,ST.decks[f+1].c0),hi=Math.min(ST.decks[f].c1,ST.decks[f+1].c1);let cand=[];
  for(let c=lo;c<=hi;c++)if(ok(f,c,0)&&(inRoom(f,c).k==='corr'||inRoom(f+1,c).k==='corr'))cand.push(c);
  if(!cand.length)for(let c=lo;c<=hi;c++)if(ok(f,c,1))cand.push(c);
  if(!cand.length)return false;
  const prev=ST.lads.filter(l=>l.b===f).map(l=>l.c),score=c=>(prev.length?Math.min(...prev.map(q=>Math.abs(q-c))):0)+R()*6;
  const cs=cand.map(c=>[c,score(c)]).sort((x,y)=>y[1]-x[1]).map(q=>q[0]),got=[];for(const c of cs){if(got.every(g=>Math.abs(g-c)>=8))got.push(c);if(got.length>=(gap[f]>0?1:2))break}
  for(const c of got)ST.lads.push({c,x:c*T+T/2,a:f,b:f+1})}
 ST.lift=ST.lads[0].x;return true}
function pick2(R,a){return a[R()*a.length|0]}
// границы хождения по ярусу
function stSpan(f){const d=ST.decks[f]||ST.decks[0];return[d.x0+12,d.x1-12]}
// лестница рядом: вверх с этого яруса (a===f) или вниз (b===f)
function stLadNear(p,dir){let best=null,bd=26;for(const l of ST.lads){if(dir<0&&l.a!==p.f)continue;if(dir>0&&l.b!==p.f)continue;if(!dir&&l.a!==p.f&&l.b!==p.f)continue;const d=Math.abs(l.x-p.x);if(d<bd){bd=d;best=l}}return best}
// люди станции тоже лезут по лестницам, а не перескакивают с яруса на ярус
function stNpcClimb(c,L){c.cl={L,y:ST.floors[c.f],to:L.a===c.f?L.b:L.a};c.x=L.x;c.vx=0;c.climb=true}
function stNpcClimbTick(c,dt,sp){const k=c.cl,ty=ST.floors[k.to],d=ty-k.y;k.y+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);c.anim+=sp*dt*.11;c.x=k.L.x;
 if(Math.abs(ty-k.y)<.5){c.f=k.to;c.cl=null;c.climb=false;c.tx=c.x+(Math.random()<.5?-40:40)}}
function stNpcY(c){return c.cl?c.cl.y:ST.floors[c.f]}
// тип причала у станции: задан в узле карты или выбирается по типу и номеру узла
function dockMode(n){if(n.dock)return n.dock;const h=Math.abs(Math.round((n.x||0)*7+(n.y||0)*13+(n.name||'').length*5));
 const m=n.type==='mine'?'bottom':n.type==='sci'?'top':['side','top','bottom'][h%3];n.dock=m;return m}
const DOCKN={side:'боковой шлюз',top:'верхний люк',bottom:'нижний люк'};

function stationTarget(){const p=ST.p;if(p.lad||p.tube)return null;{const o=typeof outpostTarget==='function'&&outpostTarget();if(o)return o}
 {const up=stLadNear(p,-1),dn=stLadNear(p,1);if(up||dn)return{lab:up?'Лестница ↑ наверх':'Лестница ↓ вниз',f:()=>stLadStart(up||dn,up?-1:1)}}
 let b=null,bd=60;for(const c of ST.npcs)if(c.job&&c.f===p.f){const d=Math.abs(c.x-p.x);if(d<bd){bd=d;b=c}}
 if(ST.dm==='side'&&p.f===ST.df&&(ST.mir?p.x<ST.decks[ST.df].x0+6:p.x>ST.w-6))return{lab:'⚓ На борт',f:()=>goSub()};
 if(ST.dm!=='side'&&p.f===ST.df&&Math.abs(p.x-ST.hatch)<24)return{lab:ST.dm==='top'?'⚓ На борт: люк ↓':'⚓ На борт: люк ↑',f:()=>goSub()};
 if(p.f===ST.df&&Math.abs(p.x-ST.dock.x)<34&&(!b||Math.abs(p.x-ST.dock.x)<bd))return{lab:'🗺 Карта маршрутов',f:()=>openMap()};
 if(b)return{lab:b.name,f:()=>{say(b,pick(['Чем помочь?','Заходи, смотри.','Есть работа.','Слушаю.']));stationPanel(b.job)}};return null}

// переход по трубе: персонаж лезет по лестнице между лодкой и станцией (не телепорт)
// откачка воды из перехода после стыковки (идёт и когда игрок в лодке)
function stDrainTick(dt){if(!ST||!(ST.drain>0))return;ST.drain=Math.max(0,ST.drain-dt*.22);if(Math.random()<dt*3)sfx('empty',.3);if(ST.drain<=0){sfx('latch');toast('Переход осушен — люк открыт');if(S&&S.docked&&ST.dm==='side')S.doors[0].open=true}}
function goSub(){if(ST.drain>0){toast('Идёт откачка воды из перехода — подожди','drn');return}if(ST.dm==='side'){boardSub();return}startTube(ST.dm==='top'?'down':'up')}
function tubeY(where){const hy=ST.hy??(ST.dm==='top'?0:13*T);return where==='sub'?(ST.dm==='top'?hy-ST.oy+T+46:hy-ST.oy):ST.floors[ST.df]}
// переход: игрок сам лезет по лестнице джойстиком (вверх/вниз, можно остановиться и вернуться)
function startTube(dir){const p=ST.p,a=tubeY('st'),b=tubeY('sub');p.tube={dir,y:(dir==='up')===(ST.dm==='top')?b:a,st:a,sub:b,go:dir==='up'?-1:1};p.x=ST.hatch;p.climb=true;p.lad=null;sfx('latch')}
// лестница между ярусами: сама, джойстиком; кнопка только начинает подъём/спуск
function stLadStart(L,d){const p=ST.p;p.lad=L;p.ly=ST.floors[p.f]+(d<0?-1:1);p.ldir=d;p.x=L.x;p.vx=0;p.climb=true;sfx('latch')}
function updateStation(dt){const p=ST.p,x0=p.x;try{updateStation0(dt)}finally{if(typeof motionStep==='function'&&S&&S.onSt)motionStep(p,p.x-x0,dt,p.tube?p.tube.y:p.lad?p.ly:null)}}
function updateStation0(dt){const p=ST.p;ST.t+=dt;if(typeof outpostTick==='function')outpostTick(dt);
 if(p.tube){const tb=p.tube,my=Math.abs(J.my)>.25?Math.sign(J.my):tb.go||0;if(Math.abs(J.my)>.25)tb.go=0;
  const lo=Math.min(tb.st,tb.sub),hi=Math.max(tb.st,tb.sub);p.vx=0;p.face=1;p.climb=true;
  if(my){tb.y=clamp(tb.y+my*95*dt,lo,hi);p.anim+=dt*7;p.vy=my*95}else p.vy=0;
  const end=my<0&&tb.y<=lo?lo:my>0&&tb.y>=hi?hi:null;
  if(end!==null){if(end===tb.sub){p.tube=null;p.climb=false;boardSub(true);return}
   p.tube=null;p.climb=false;p.f=ST.df;p.x=ST.hatch;p.vy=0}
  ST.pf=ST.floors[ST.df];return}
 if(p.lad){const L=p.lad,my=Math.abs(J.my)>.25?Math.sign(J.my):p.ldir||0;if(Math.abs(J.my)>.25)p.ldir=0;
  const top=ST.floors[L.b],bot=ST.floors[L.a];p.vx=0;p.x=L.x;p.climb=true;
  if(my){p.ly=clamp(p.ly+my*90*dt,top,bot);p.anim+=dt*6;p.vy=my*90}else p.vy=0;
  if(my<0&&p.ly<=top){p.lad=null;p.f=L.b;p.climb=false;p.vy=0;p.ldir=0}else if(my>0&&p.ly>=bot){p.lad=null;p.f=L.a;p.climb=false;p.vy=0;p.ldir=0}
  ST.pf=p.lad?p.ly:ST.floors[p.f];if(p.lad)return}
 ST.pf=ST.floors[p.f];
 p.crouch=!!(keys.KeyC||J.my>.6&&!stLadNear(p,1)&&!(ST.dm!=='side'&&S&&S.docked&&p.f===ST.df&&Math.abs(p.x-ST.hatch)<20));p.crouchK=(p.crouchK||0)+((p.crouch?1:0)-(p.crouchK||0))*Math.min(1,10*dt);
 const mx=J.mx;p.vx+=(mx*(p.crouch?50:130)-p.vx)*Math.min(1,10*dt);const[xmin,xm]=stSpan(p.f),xmax=ST.dm==='side'&&!ST.mir&&p.f===ST.df&&S&&S.docked?ST.w+130:xm,xmn=ST.dm==='side'&&ST.mir&&p.f===ST.df&&S&&S.docked?-130:xmin;
 if(ST.dm!=='side'&&S&&S.docked&&p.f===ST.df&&Math.abs(p.x-ST.hatch)<20&&(ST.dm==='top'?J.my>.6:J.my<-.6)){goSub();return}
 p.x=clamp(p.x+p.vx*dt,xmn,xmax);if(ST.dm==='side'&&p.f===ST.df&&S&&S.docked&&(ST.mir?p.x<=-126&&mx<-.3:p.x>=ST.w+126&&mx>.3)){goSub();return}if(Math.abs(mx)>.2)p.face=Math.sign(mx);p.anim+=Math.abs(p.vx)*dt*.11;
 if(Math.abs(J.my)>.6&&!p.lad){const d=J.my<0?-1:1,L=stLadNear(p,d);if(L)stLadStart(L,d)}
 for(const c of ST.npcs){c.sayT-=dt;if(c.fixed){if(c.f===p.f)c.face=Math.sign(p.x-c.x)||c.face;if(c.f===p.f&&Math.abs(p.x-c.x)<60&&c.sayT<-6&&Math.random()<dt)say(c,pick(['Привет, моряк!','Подходи!','Есть дело.']));continue}
  if(c.cl){stNpcClimbTick(c,dt,60);continue}
  const[lo,hi]=stSpan(c.f);
  if(Math.abs(c.tx-c.x)<5){if(Math.random()<dt*.4){c.tx=rnd(lo,hi);// иногда жители переходят на другой ярус по лестнице
    const L=ST.lads.find(l=>(l.a===c.f||l.b===c.f)&&Math.abs(l.x-c.x)<8);if(L&&Math.random()<.5)stNpcClimb(c,L)
    else if(Math.random()<.3){const Ls=ST.lads.filter(l=>l.a===c.f||l.b===c.f);if(Ls.length)c.tx=pick(Ls).x}}c.vx=0}
  else{c.vx=Math.sign(c.tx-c.x)*45;c.face=Math.sign(c.vx)}{const ox=c.x;c.x=clamp(c.x+c.vx*dt,lo,hi);if(typeof motionStep==='function')motionStep(c,c.x-ox,dt,null)}c.anim+=Math.abs(c.vx)*dt*.11;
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
 if(typeof broStRoom==='function'&&broStRoom(g,s,x0,y0,w,h,fl)){
  const k=['dock','yard','mine','gen'].includes(s.k)?'lampStrip':['ward','med','quarters'].includes(s.k)?'lampDome':'lampCage';
  const offset=({board:.45,shop:.66,med:.68,bar:.74,crew:.56,hall:.5,dock:.39})[s.k]||.5;
  if(s.k!=='shaft'&&w>=LAMP_ART[k].w)lampFixture(g,k,x0+w*offset,y0,true,zone13[s.k]||brass13);
  g.restore();return
 }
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
  stencil(g,ST.dm==='top'?'К ЛОДКЕ ↓':ST.dm==='bottom'?'К ЛОДКЕ ↑':(ST.mir?'← К ЛОДКЕ':'К ЛОДКЕ →'),ST.dm==='side'?(ST.mir?x0+8:x0+w-52):x0+5*T+16,ST.dm==='top'?fl-20:s.y0+30,8,'rgba(110,255,176,.55)');return}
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
 if(k==='corr'){// коридор: трубы под потолком, указатели, щиток
  pipe(g,x0,y0+14,x0+w,y0+14,5,'#5a7480');pipe(g,x0,y0+22,x0+w,y0+22,3,'#a04a3a');
  for(let x=x0+14;x<x0+w-10;x+=34){g.fillStyle='#2a3236';g.fillRect(x,y0+11,3,14)}
  g.fillStyle='rgba(201,162,39,.5)';for(let x=x0+4;x<x0+w-8;x+=14)g.fillRect(x,fl-3,8,2);
  stPanel(g,x0+w/2-10,fl-56,20,24,'#4a5a62','#26323a');g.fillStyle='#e0a940';g.beginPath();g.moveTo(x0+w/2-3,fl-50);g.lineTo(x0+w/2+3,fl-46);g.lineTo(x0+w/2-1,fl-44);g.lineTo(x0+w/2+2,fl-38);g.lineTo(x0+w/2-4,fl-44);g.lineTo(x0+w/2,fl-46);g.fill();
  stencil(g,'◄  ►',x0+w/2-14,y0+40,9,'rgba(224,169,64,.35)');
  if(w>T*9){// длинный переход: рёбра жёсткости, вентиляция, скамьи, огнетушители, номера секций
   for(let x=x0+T*3,i=1;x<x0+w-T*2;x+=T*3,i++){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-3,y0+4,6,fl-y0-4);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x-3,y0+4,1.5,fl-y0-4);
    if(Math.abs(x-(x0+w/2))<T*2)continue;
    if(i%3===0){g.fillStyle='#5a4a3a';g.fillRect(x+10,fl-16,36,4);g.fillStyle='#3a3026';g.fillRect(x+13,fl-12,3,12);g.fillRect(x+40,fl-12,3,12)}
    else if(i%3===1){g.fillStyle='#b8302a';g.beginPath();g.roundRect(x+12,fl-34,9,20,3);g.fill();g.fillStyle='#2a2a2a';g.fillRect(x+14,fl-38,5,4);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+14,fl-31,2,14)}
    else{g.fillStyle='#1a2226';g.fillRect(x+12,y0+30,22,12);g.fillStyle='#3a464c';for(let k=0;k<4;k++)g.fillRect(x+14,y0+32+k*2.5,18,1.2)}
    stencil(g,String(s.f+1)+'-'+i,x+8,y0+58,8,'rgba(255,255,255,.12)')}}
  return}
 if(k==='food'){// продовольствие: стеллажи с мешками и банками, холодильник
  for(const sy of[y0+44,fl-24]){g.fillStyle='#4a3f30';g.fillRect(x0+12,sy,112,3)}g.fillStyle='#3a3026';g.fillRect(x0+12,y0+28,3,fl-y0-28);g.fillRect(x0+121,y0+28,3,fl-y0-28);
  for(let i=0;i<5;i++){g.fillStyle=['#c8b080','#b09a6a','#d0c090'][i%3];g.beginPath();g.roundRect(x0+18+i*20,y0+28,16,16,5);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x0+22+i*20,y0+34,8,1.5)}
  for(let i=0;i<9;i++){g.fillStyle=['#9a4a3a','#6a9a5a','#c8a040'][i%3];g.fillRect(x0+18+i*11,fl-36,8,12);g.fillStyle='#c0c8cc';g.fillRect(x0+18+i*11,fl-36,8,2)}
  crate(g,x0+20,fl,26,20,'#7a6a4a');crate(g,x0+52,fl,22,16,'#6a5a3a');
  const fx=x0+w-36;g.fillStyle='#d8e0e4';g.beginPath();g.roundRect(fx-16,fl-66,32,66,3);g.fill();g.strokeStyle='#5a6a70';g.lineWidth=1.2;g.stroke();g.fillStyle='#9aa8ae';g.fillRect(fx-16,fl-40,32,1.5);g.fillRect(fx+10,fl-60,2,14);g.fillRect(fx+10,fl-34,2,14);g.fillStyle='#4a9cff';g.fillRect(fx-10,fl-62,6,3);return}
 if(k==='parts'){// запчасти: стеллаж с ящиками-ячейками, катушки, верстак
  g.fillStyle='#3a4246';g.fillRect(x0+12,y0+26,96,fl-y0-26);for(let r=0;r<4;r++)for(let c=0;c<6;c++){g.fillStyle=['#5a6a7a','#7a6a4a','#6a7a5a','#8a5a3a'][(r+c)%4];g.fillRect(x0+15+c*15.5,y0+29+r*16,13,13);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x0+18+c*15.5,y0+34+r*16,7,2)}
  for(const cx of[x0+128,x0+150]){g.fillStyle='#3a3026';g.beginPath();g.arc(cx,fl-11,11,0,7);g.fill();g.fillStyle='#c87a3a';g.beginPath();g.arc(cx,fl-11,8,0,7);g.fill();g.fillStyle='#3a3026';g.beginPath();g.arc(cx,fl-11,3,0,7);g.fill()}
  g.fillStyle='#4a4038';g.fillRect(x0+w-70,fl-28,58,5);g.fillRect(x0+w-66,fl-23,3,23);g.fillRect(x0+w-18,fl-23,3,23);g.fillStyle='#8a9aa0';g.fillRect(x0+w-60,fl-34,14,6);g.fillRect(x0+w-40,fl-32,18,4);return}
 if(k==='arms'){// оружейная: стойка с гарпунами, ящики боеприпасов
  g.fillStyle='#2a2624';g.fillRect(x0+12,y0+26,90,fl-y0-40);g.strokeStyle='#121a1e';g.lineWidth=1.5;g.strokeRect(x0+12,y0+26,90,fl-y0-40);
  for(let i=0;i<5;i++){const gx=x0+22+i*17;g.fillStyle='#6a7a80';g.fillRect(gx,y0+30,3,fl-y0-52);g.fillStyle='#c0c8cc';g.beginPath();g.moveTo(gx-2,y0+32);g.lineTo(gx+1.5,y0+24);g.lineTo(gx+5,y0+32);g.fill();g.fillStyle='#5a3a26';g.fillRect(gx-1,fl-34,5,10)}
  for(let i=0;i<3;i++){crate(g,x0+112+i*28,fl,24,16,'#4a5a3a');g.fillStyle='#e0c060';g.font='700 5px Inter';g.fillText('БОЕ',x0+117+i*28,fl-6)}
  g.fillStyle='#c9a227';g.fillRect(x0+w-30,y0+30,18,18);g.fillStyle='#1a1a1a';g.font='700 13px Inter';g.fillText('!',x0+w-24,y0+44);return}
 if(k==='fuel'){// топливо: баки с манометрами, бочки
  for(let i=0;i<2;i++){const tx=x0+16+i*52;g.fillStyle=G(g,tx,0,tx+44,0,'#6a6040','#9a8a5a','#5a5034');g.beginPath();g.roundRect(tx,y0+30,44,fl-y0-30,10);g.fill();g.strokeStyle='#121a1e';g.lineWidth=1.5;g.stroke();g.fillStyle='rgba(0,0,0,.3)';g.fillRect(tx,y0+48,44,2);g.fillRect(tx,fl-18,44,2);g.fillStyle='#e8e4d8';g.beginPath();g.arc(tx+22,y0+60,6,0,7);g.fill();g.strokeStyle='#c33';g.lineWidth=1;g.beginPath();g.moveTo(tx+22,y0+60);g.lineTo(tx+26,y0+57);g.stroke()}
  pipe(g,x0+38,y0+30,x0+38,y0+14,4,'#8a7a4a');pipe(g,x0+90,y0+30,x0+90,y0+14,4,'#8a7a4a');pipe(g,x0+38,y0+14,x0+w,y0+14,4,'#8a7a4a');
  for(let i=0;i<3;i++)barrel(g,x0+w-60+i*18,fl,i%2?'#9a4a3a':'#c8a040');stencil(g,'ОГНЕОПАСНО',x0+w-72,y0+44,8,'rgba(224,90,60,.6)');return}
 if(k==='gen'){// генераторная: агрегат с маховиком, шкаф, кабели
  const gx=x0+16;g.fillStyle=G(g,0,fl-50,0,fl,'#5a6a5a','#2e3a30');g.beginPath();g.roundRect(gx,fl-50,96,50,5);g.fill();g.strokeStyle='#121a1e';g.lineWidth=1.5;g.stroke();for(let i=0;i<6;i++){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(gx+8+i*8,fl-42,4,30)}
  g.fillStyle='#3a3a3a';g.beginPath();g.arc(gx+80,fl-26,16,0,7);g.fill();g.strokeStyle='#8a9aa0';g.lineWidth=2;g.beginPath();g.arc(gx+80,fl-26,12,0,7);g.stroke();g.fillStyle='#c9a227';g.beginPath();g.arc(gx+80,fl-26,3,0,7);g.fill();
  stPanel(g,x0+w-48,y0+28,32,fl-y0-28,'#4a5a62','#26323a');for(let i=0;i<4;i++){g.fillStyle=i===1?'#e03a4a':'#6effb0';g.beginPath();g.arc(x0+w-40+(i%2)*14,y0+40+(i>>1)*10,2.5,0,7);g.fill()}
  pipe(g,gx+40,fl-50,gx+40,y0+14,5,'#3a3a3a');pipe(g,gx+40,y0+14,x0+w,y0+14,5,'#3a3a3a');return}
 if(k==='quarters'){// жилой: двухъярусные койки, тумбочка, лампа
  for(const bx of[x0+12,x0+104]){g.fillStyle='#5a6a70';g.fillRect(bx,y0+28,4,fl-y0-28);g.fillRect(bx+80,y0+28,4,fl-y0-28);for(const by of[y0+46,fl-14]){g.fillStyle='#5a6a70';g.fillRect(bx,by,84,4);g.fillStyle='#7a8a6a';g.fillRect(bx+4,by-6,76,6);g.fillStyle='#e8e4d8';g.beginPath();g.roundRect(bx+5,by-10,16,5,2);g.fill()}}
  if(w>220){g.fillStyle='#4a3a2a';g.fillRect(x0+w-30,fl-22,20,22);g.fillStyle='#e0c060';g.beginPath();g.arc(x0+w-20,fl-28,5,Math.PI,0);g.fill();g.fillStyle='#333';g.fillRect(x0+w-21,fl-28,2,6)}return}
 if(k==='hydro'){// гидропоника: лотки с зеленью под фитолампами
  for(const ty of[y0+48,fl-16]){g.fillStyle='#3a4a3e';g.fillRect(x0+12,ty,w-60,6);g.fillStyle='rgba(220,120,255,.35)';g.fillRect(x0+12,ty-28,w-60,2);
   for(let x=x0+16;x<x0+w-52;x+=9){g.fillStyle=(x/9|0)%2?'#4a9a4a':'#3a7a3a';g.beginPath();g.ellipse(x,ty-5,3,6,Math.sin(x)*.5,0,7);g.fill()}}
  g.fillStyle='rgba(200,110,255,.08)';g.fillRect(x0+10,y0+18,w-56,fl-y0-18);
  g.fillStyle=G(g,0,fl-50,0,fl,'#4a7a8a','#2a4a56');g.beginPath();g.roundRect(x0+w-38,fl-50,26,50,6);g.fill();g.fillStyle='rgba(120,220,255,.35)';g.fillRect(x0+w-34,fl-40,18,30);return}
 if(k==='lab'){// биолаборатория: колба с образцом, стол с микроскопом, холодильник проб
  const tx=x0+20;g.fillStyle='#3a464c';g.fillRect(tx,fl-8,40,8);g.fillRect(tx,y0+24,40,6);g.fillStyle='rgba(110,255,176,.18)';g.fillRect(tx+3,y0+30,34,fl-y0-38);g.strokeStyle='rgba(180,255,220,.5)';g.lineWidth=1;g.strokeRect(tx+3,y0+30,34,fl-y0-38);
  g.fillStyle='rgba(40,90,70,.8)';g.beginPath();g.ellipse(tx+20,y0+58,9,14,.2,0,7);g.fill();g.fillStyle='rgba(110,255,176,.5)';for(let i=0;i<5;i++){g.beginPath();g.arc(tx+10+i*5,y0+40+((i*13)%30),1.5,0,7);g.fill()}
  g.fillStyle='#d8e0e4';g.fillRect(x0+76,fl-30,90,5);g.fillStyle='#8a9aa0';g.fillRect(x0+80,fl-25,3,25);g.fillRect(x0+158,fl-25,3,25);
  g.fillStyle='#2a3236';g.fillRect(x0+92,fl-46,6,16);g.fillRect(x0+88,fl-34,14,4);g.fillRect(x0+94,fl-50,10,4);
  for(let i=0;i<4;i++){g.fillStyle=['rgba(120,255,160,.7)','rgba(255,160,90,.7)','rgba(140,180,255,.7)','rgba(255,90,140,.7)'][i];g.fillRect(x0+116+i*10,fl-40,5,10)}
  screenS(g,x0+w-60,y0+30,40,22,'#062a1a');return}
 // склад
 for(let i=0;i<3;i++){crate(g,x0+14+i*30,fl,26,22,['#7a6a4a','#5a6a7a','#6a5a3a'][i]);if(i<2)crate(g,x0+20+i*30,fl-22,20,16,'#7a6a4a')}barrel(g,x0+w-40,fl,'#4a6a9a');barrel(g,x0+w-22,fl,'#6a8a4a')}

function stCellIn(st,x,y){for(const d of st.decks)if(x>=d.c0-1&&x<=d.c1+1&&y>=d.row-1&&y<=d.row+4)return true;
 for(const l of st.lads)if(x>=l.c-1&&x<=l.c+1&&y>=st.decks[l.b].row+4&&y<=st.decks[l.a].row-1)return true;return false}
// высокая шахта между разошедшимися ярусами: стенки — блоки корпуса, внутри тёмный ствол с лампами
function stShaft(g,st,l){const x=l.c*T,y0=(st.decks[l.b].row+5)*T,y1=st.decks[l.a].row*T;if(y1<=y0)return;
 g.fillStyle=G(g,x,0,x+T,0,'#262e32','#3a464c','#262e32');g.fillRect(x,y0,T,y1-y0);
 for(let y=y0;y<y1;y+=T){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,y+T-2,T,2)}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y0,3,y1-y0);g.fillRect(x+T-3,y0,3,y1-y0);
 for(let y=y0+20;y<y1-8;y+=72){g.fillStyle='rgba(255,236,190,.85)';g.fillRect(x+T-6,y,3,8);const r=g.createRadialGradient(x+T-4,y+4,1,x+T-4,y+4,22);r.addColorStop(0,'rgba(255,236,190,.22)');r.addColorStop(1,'rgba(255,236,190,0)');g.fillStyle=r;g.fillRect(x-4,y-18,T+8,44)}}
function stBuildBuf(){const st=ST,Wp=st.w,Hp=st.H,ASC=artScale(Math.max(Wp+T+SB_PAD.l+SB_PAD.r,Hp+SB_PAD.t+SB_PAD.b));const c=document.createElement('canvas');c.width=(Wp+T+SB_PAD.l+SB_PAD.r)*ASC;c.height=(Hp+SB_PAD.t+SB_PAD.b)*ASC;const g=c.getContext('2d');g.scale(ASC,ASC);g.translate(SB_PAD.l,SB_PAD.t);
 const top=st.decks[st.decks.length-1],bot=st.decks[0];
 // надстройка на верхнем ярусе: рубка с окнами и антенна
 {const tx0=top.x0+T*2,tx1=Math.min(top.x1-T*2,tx0+T*9),ty=top.y0-T;g.fillStyle=G(g,0,ty-64,0,ty,'#7a8a92','#4a5a62');g.beginPath();g.moveTo(tx0,ty+4);g.lineTo(tx0+14,ty-58);g.lineTo(tx1-14,ty-58);g.lineTo(tx1,ty+4);g.closePath();g.fill();g.strokeStyle='#0b1215';g.lineWidth=2.5;g.stroke();
  for(let x=tx0+20;x<tx1-16;x+=12)rivet(g,x,ty-50,.9);for(let x=tx0+26;x<tx1-26;x+=26){g.fillStyle='#1a2226';g.beginPath();g.roundRect(x,ty-40,16,12,3);g.fill();g.fillStyle='rgba(255,220,140,.75)';g.fillRect(x+2,ty-38,12,8)}
  const ax=top.x1-T*3;st.ant={x:ax,y:ty-96};g.strokeStyle='#8a9aa0';g.lineWidth=3;g.beginPath();g.moveTo(ax,ty);g.lineTo(ax,ty-96);g.moveTo(ax-16,ty-66);g.lineTo(ax+16,ty-66);g.moveTo(ax-10,ty-82);g.lineTo(ax+10,ty-82);g.stroke();g.lineWidth=1.2;g.beginPath();g.moveTo(ax,ty-30);g.lineTo(ax+26,ty);g.moveTo(ax,ty-30);g.lineTo(ax-26,ty);g.stroke();
  g.fillStyle='#2e3a40';g.beginPath();g.ellipse(ax-40,ty-14,16,8,.4,0,7);g.fill();g.strokeStyle='#8a9aa0';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(ax-40,ty-10);g.lineTo(ax-36,ty);g.stroke()}
 // террасы нижних ярусов: прожекторы, вентиляция, баллоны на крыше уступа
 for(const d of st.decks){if(d===top)continue;const ry=d.y0-T,runs=[];let a0=null;
  for(let x=d.c0-1;x<=d.c1+2;x++){const open=x<=d.c1+1&&!stCellIn(st,x,d.row-2)&&!stCellIn(st,x-1,d.row-2)&&!stCellIn(st,x+1,d.row-2);if(open&&a0===null)a0=x;if(!open&&a0!==null){runs.push([a0,x-1]);a0=null}}
  for(const [a,b] of runs){if(b-a<2)continue;const x0=a*T+T,x1=b*T;const mid=(x0+x1)/2;
   g.fillStyle='#2a3438';g.fillRect(mid-10,ry-14,20,14);g.fillStyle='#3e4a50';g.fillRect(mid-12,ry-16,24,4);for(let k=0;k<3;k++){g.fillStyle='#14191c';g.fillRect(mid-8+k*6,ry-11,3,9)}
   if(x1-x0>T*3){g.fillStyle='#4a565c';g.fillRect(x0+6,ry-24,4,24);g.fillStyle='#ffe9a8';g.beginPath();g.arc(x0+8,ry-26,4,0,7);g.fill()}}}
 // обшивка: блоки по контуру ярусов, внутри — отсеки
 for(const s of st.secs)stRoom(g,s);
 const W1=st.W+2,H1=Math.round(Hp/T);
 const holeAt=new Set();for(const l of st.lads){for(let y=st.decks[l.b].row+4;y<=st.decks[l.a].row-1;y++)holeAt.add(l.c+','+y);stShaft(g,st,l)}// люк в перекрытии и ствол шахты
 const sideDoor=(x,y)=>st.dm==='side'&&x===(st.mir?bot.c0-1:st.W)&&y>=bot.row+1&&y<=bot.row+3;
 const isRoom=(x,y)=>st.secs.some(s=>x>=s.c0&&x<=s.c1&&y>=s.y0/T&&y<=s.y0/T+3);
 const doorCell=(x,y)=>st.secs.some(s=>x===s.c1+1&&st.secs.some(q=>q.f===s.f&&q.c0===x+1)&&y>=s.y0/T+1&&y<=s.y0/T+3);
 for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){if(!stCellIn(st,x,y)||isRoom(x,y)||doorCell(x,y)||holeAt.has(x+','+y)||sideDoor(x,y))continue;
  const out=(a,b)=>!stCellIn(st,a,b),hull=out(x-1,y)||out(x+1,y)||out(x,y-1)||out(x,y+1);stBlock(g,x*T,y*T,hull)}
 // тёмная кромка по внешнему контуру и иллюминаторы
 g.strokeStyle='#0b1215';g.lineWidth=2.5;g.beginPath();
 for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){if(!stCellIn(st,x,y))continue;const X0=x*T,Y0=y*T;
  if(!stCellIn(st,x-1,y)){g.moveTo(X0,Y0);g.lineTo(X0,Y0+T)}if(!stCellIn(st,x+1,y)){g.moveTo(X0+T,Y0);g.lineTo(X0+T,Y0+T)}
  if(!stCellIn(st,x,y-1)){g.moveTo(X0,Y0);g.lineTo(X0+T,Y0)}if(!stCellIn(st,x,y+1)){g.moveTo(X0,Y0+T);g.lineTo(X0+T,Y0+T)}}
 g.stroke();
 for(const d of st.decks){const py=d.y0+T*2;if(!stCellIn(st,d.c0-2,d.row+1)&&!(st.dm==='side'&&st.mir&&d===bot))stPort(g,(d.c0-1)*T+T/2,py,6.5);if(!stCellIn(st,d.c1+2,d.row+1)&&!(st.dm==='side'&&!st.mir&&d===bot))stPort(g,(d.c1+1)*T+T/2,py,6.5)}
 for(let x=top.c0+2;x<top.c1;x+=6)stPort(g,x*T+T/2,top.y0-T/2,6.5);
 g.font='700 15px Oswald,Inter';const nmW=g.measureText(st.n.name.toUpperCase()).width+bot.x0+T+16;
 for(let x=bot.c0+2;x<bot.c1;x+=6)if(Math.abs(x*T+T/2-st.hatch)>T*2&&x*T>nmW)stPort(g,x*T+T/2,bot.fl+T/2,6.5);
 // ржавые потёки и обрастание по низу
 for(let k=0;k<50;k++){const x=sr(k*3.1)*Wp,y=sr(k*7.3)*Hp,cx=Math.floor(x/T),cy=Math.floor(y/T);if(!stCellIn(st,cx,cy)||isRoom(cx,cy))continue;g.fillStyle=`rgba(120,60,20,${.08+sr(k*5)*.12})`;g.fillRect(x,y,1.5+sr(k*2)*2,6+sr(k)*16)}
 for(let k=0;k<30;k++){const x=bot.x0-T+sr(k*9)*(bot.x1-bot.x0+2*T);g.fillStyle=`rgba(60,110,70,${.12+sr(k)*.2})`;g.beginPath();g.arc(x,bot.fl+T-sr(k*4)*10,3+sr(k*2)*5,0,7);g.fill()}
 // название на корпусе
 g.font='700 15px Oswald,Inter';g.fillStyle='rgba(230,230,220,.32)';g.fillText(st.n.name.toUpperCase(),bot.x0+T,bot.fl+T-6);
 // лестницы между ярусами
 for(const l of st.lads)drawLadder(g,l.x,st.floors[l.b]-62,st.floors[l.a]);
 if(st.dead&&typeof stDecay==='function')stDecay(g);
 c._once=true;STBUF=c;STBUF_FOR=st}

// открытый проём переборки: створка убрана вверх, видно продолжение пола
function stDoorway(x,y,hh){still('w|'+hh,x-1,y-1,T+2,hh+2,()=>stDoorwayArt(x,y,hh))}
function stDoorwayArt(x,y,hh){X.fillStyle=lg(0,y,0,y+hh,'#3e4a50','#262e32');X.fillRect(x,y,T,hh);X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x,y,T,6);
 X.fillStyle='#2a2e30';X.fillRect(x,y+hh-8,T,8);X.fillStyle=lg(0,y+hh-8,0,y+hh-3,'#7a7466','#4a463e');X.fillRect(x,y+hh-8,T,4);
 X.fillStyle=lg(x,0,x+T,0,'#8a7a50','#c8a850','#7a6a40');X.fillRect(x+3,y,T-6,9);X.fillStyle='#2a2a2a';X.fillRect(x+3,y+8,T-6,1.5);
 for(const sx of[x,x+T-4]){X.fillStyle='#1a2024';X.fillRect(sx,y,4,hh);for(let k=0;k<hh;k+=8){X.fillStyle=(k/8)%2?'#1a1a1a':'#c9a227';X.fillRect(sx+1,y+k,2,4)}}}
/* ---------- кадр ---------- */
// вертикальный переход к люку лодки
function stVTube(st,Hp){const hy=st.hy??(st.dm==='top'?0:13*T),x=st.hatch,y0=st.dm==='top'?Hp-3:hy+T-st.oy,y1=st.dm==='top'?hy-st.oy+2:-8,a=Math.min(y0,y1),h=Math.abs(y1-y0);
 // герметичная шахта: стенки из тех же стальных блоков, что у корпуса, внутри — отсек с лестницей
 still('t|'+h,x-48,a,96,h,()=>{X.save();X.beginPath();X.rect(x-48,a,96,h);X.clip();
 X.fillStyle=lg(x-24,0,x+24,0,'#2c363a','#46525a','#2c363a');X.fillRect(x-24,a,48,h);
 for(let y=a;y<a+h;y+=T){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(x-24,y+T-2,48,2);X.fillStyle='rgba(255,255,255,.05)';X.fillRect(x-24,y,48,1)}
 for(let y=a;y<a+h;y+=T){stBlock(X,x-48,y,true);stBlock(X,x+24,y,true)}
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x-24,a,5,h);X.fillRect(x+19,a,5,h);X.restore()});
 drawLadder(X,x,a,a+h);
 for(let y=a+30;y<a+h-10;y+=78){X.fillStyle='rgba(255,240,200,.9)';X.fillRect(x+16,y,4,10);const g=X.createRadialGradient(x+18,y+5,1,x+18,y+5,30);g.addColorStop(0,'rgba(255,240,200,.25)');g.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g;X.fillRect(x-24,y-24,48,58)}
 const w=st.drain||0;if(w>0){const wh=h*w,wy=st.dm==='top'?a+h-wh:a+h-wh;X.fillStyle='rgba(40,120,150,.6)';X.fillRect(x-24,wy,48,wh);X.fillStyle='rgba(180,240,255,.5)';X.fillRect(x-24,wy,48,2);
  for(let k=0;k<4;k++){const by=wy+((performance.now()/20+k*40)%Math.max(10,wh));X.fillStyle='rgba(200,240,255,.5)';X.beginPath();X.arc(x-10+k*7,a+h-(by-wy),2,0,7);X.fill()}}}
// v202: ферма не меняется — её линии (209 штук) считаются один раз
function stTrussPath(x,y0,top){const X=new Path2D();for(let y=y0;y>top;y-=34){X.moveTo(x-12,y);X.lineTo(x+12,y-34);X.moveTo(x+12,y);X.lineTo(x-12,y-34);X.moveTo(x-14,y);X.lineTo(x+14,y)}return X}
function stTruss(st){const d=st.decks[st.decks.length-1],xs=[d.x0+60,(d.x0+d.x1)/2,d.x1-T*4],top=-760,y0=-8;
 X.save();for(const x of xs){X.fillStyle='#1e282c';X.fillRect(x-14,top,4,y0-top);X.fillRect(x+10,top,4,y0-top);X.strokeStyle='#2c383e';X.lineWidth=2.5;const P=(st._tr||(st._tr={}))[x]||(st._tr[x]=stTrussPath(x,y0,top));X.stroke(P);
  X.fillStyle='#3a464c';X.fillRect(x-24,y0-10,48,12);X.fillStyle='#14191c';X.fillRect(x-20,y0-7,4,4);X.fillRect(x+16,y0-7,4,4)}
 X.fillStyle='#26323a';X.fillRect(xs[0]-14,-150,xs[2]-xs[0]+28,8);X.strokeStyle='#2c383e';X.lineWidth=2;X.beginPath();for(let i=0;i<xs.length-1;i++){X.moveTo(xs[i],-142);X.lineTo((xs[i]+xs[i+1])/2,-60);X.lineTo(xs[i+1],-142)}X.stroke();X.restore()}
function drawStationScene(t,showP,tube){const st=ST,p=st.p,fl0=st.floors[0],fl1=st.floors[1],pf=st.pf||fl0,Wp=st.w,Hp=st.H;
 if(!STBUF||STBUF_FOR!==st)stBuildBuf();
 // v189: видимая часть станции в её координатах — двери, люки, свет отсеков и люди за краем экрана не рисуются
 let SV=null;try{const m=X.getTransform().inverse(),p0=m.transformPoint({x:0,y:0}),p1=m.transformPoint({x:cv.width,y:cv.height});SV=[Math.min(p0.x,p1.x)-140,Math.max(p0.x,p1.x)+140,Math.min(p0.y,p1.y)-160,Math.max(p0.y,p1.y)+160]}catch(e){}
 const sIn=(x0,x1,y0,y1)=>!SV||(x1>SV[0]&&x0<SV[1]&&y1>SV[2]&&y0<SV[3]);
 for(let k=0;k<10;k++){const fx=((t*18+k*170)%(Wp+900))-300,fy=-180+k*37%300+(k%3)*130;X.fillStyle='rgba(120,200,210,.25)';X.beginPath();X.ellipse(fx,fy,7,2.5,0,0,7);X.moveTo(fx-7,fy);X.lineTo(fx-12,fy-3);X.lineTo(fx-12,fy+3);X.fill()}
 // опоры до дна (у висячей станции — тросы к своду)
 if(st.dm!=='bottom')stTruss(st);
 if(st.dm!=='top')for(const lx of[st.decks[0].x0+40,st.decks[0].x1-T*5]){X.fillStyle=lg(lx-12,0,lx+12,0,'#2a363c','#46545a','#1c262b');X.fillRect(lx-12,Hp+6,24,440);X.fillStyle='#14191c';for(let y=Hp+30;y<Hp+440;y+=48)X.fillRect(lx-14,y,28,5)}
 if(st.dm!=='top'){X.strokeStyle='#26323a';X.lineWidth=4;X.beginPath();for(let y=Hp+20;y<Hp+420;y+=60){const a=st.decks[0].x0+40,b=st.decks[0].x1-T*5;X.moveTo(a,y);X.lineTo(b,y+60);X.moveTo(b,y);X.lineTo(a,y+60)}X.stroke();
 X.strokeStyle='#4a5a62';X.lineWidth=6;X.beginPath();X.moveTo((st.decks[0].x0+st.decks[0].x1)/2,Hp+8);X.lineTo((st.decks[0].x0+st.decks[0].x1)/2,Hp+440);X.stroke();X.strokeStyle='#6a7a82';X.lineWidth=1.5;X.stroke();}
 // переход к лодке
 if(tube&&st.dm!=='side')stVTube(st,Hp);
 if(tube&&st.dm==='side'){const tw=160,tx=st.mir?st.decks[0].x0-T-tw+4:Wp-4;X.fillStyle=lg(0,fl0-90,0,fl0+8,'#7a8a92','#2e3a40');X.beginPath();X.roundRect(tx,fl0-88,tw,96,10);X.fill();X.strokeStyle='#0b1215';X.lineWidth=2.5;X.stroke();
  X.fillStyle=lg(0,fl0-78,0,fl0,'#3a464c','#232c30');X.fillRect(tx+4,fl0-78,tw-8,78);for(let x=tx+10;x<tx+tw-6;x+=14){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x,fl0-78,3,78);X.fillStyle='rgba(255,255,255,.06)';X.fillRect(x+3,fl0-78,1,78)}
  for(const rx of[tx+30,tx+tw-30]){X.fillStyle='#2a3236';X.fillRect(rx-4,fl0-92,8,104)}X.fillStyle='#5a5446';X.fillRect(tx+4,fl0-5,tw-8,5);X.fillStyle='rgba(255,240,200,.5)';X.fillRect(tx+50,fl0-76,24,2);X.fillRect(tx+96,fl0-76,24,2)}
 X.drawImage(STBUF,-SB_PAD.l,-SB_PAD.t,Wp+T+SB_PAD.l+SB_PAD.r,Hp+SB_PAD.t+SB_PAD.b);
 if(typeof stCones13==='function')stCones13(st,t,sIn);
 // двери переборок (открыты) и наружная дверь шлюза
 for(const s of st.secs){if(!st.secs.some(q=>q.f===s.f&&q.c0===s.c1+2))continue;const dx=(s.c1+1)*T,y=s.y0+T;if(!sIn(dx-T,dx+2*T,y,y+3*T))continue;stDoorway(dx,y,3*T);drawDoorV({oa:1,i:20+s.c1+s.f*7,hp:100},dx,y,3*T,t)}
 if(st.dm==='side')drawDoorV({oa:tube&&!(st.drain>0)?1:0,i:9},st.mir?st.decks[0].x0-T:st.W*T,st.decks[0].y0+T,3*T,t);
 if(st.dm!=='side'){const hy=st.dm==='top'?Hp-T:0,sx=Math.floor(st.hatch/T)*T;if(st.dm==='bottom'){X.strokeStyle='#8a9aa0';X.lineWidth=2;X.beginPath();X.moveTo(sx+3,hy+T);X.lineTo(sx+3,st.floors[st.df]);X.moveTo(sx+T-3,hy+T);X.lineTo(sx+T-3,st.floors[st.df]);for(let y=hy+T+6;y<st.floors[st.df];y+=9){X.moveTo(sx+3,y);X.lineTo(sx+T-3,y)}X.stroke()}drawHatch({oa:tube&&!(st.drain>0)?.95:0},sx,hy)}
 for(const l of st.lads){const hx=l.c*T,hy=st.floors[l.b];if(sIn(hx-T,hx+2*T,hy-2*T,hy+2*T))drawHatch({oa:.95},hx,hy)}
 // живое освещение
 if(!st.dead)for(const s of st.secs){if(!sIn(s.x0,s.x1,s.y0,s.fl))continue;const cx=(s.x0+s.x1)/2,g2=X.createRadialGradient(cx,s.y0+16,2,cx,s.y0+16,(s.x1-s.x0)*.75);g2.addColorStop(0,'rgba(255,240,200,.15)');g2.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g2;X.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0);
  if(s.k==='bar'){const a=.75+.25*Math.sin(t*7)*(Math.sin(t*1.3)>.8?1:0);X.save();X.shadowColor='#ff7ab0';X.shadowBlur=10;X.fillStyle=`rgba(255,140,190,${a})`;X.font='700 15px Oswald,Inter';X.fillText('БАР',s.x0+46,s.y0+48);X.restore();X.fillStyle=`rgba(255,170,90,${.08+.03*Math.sin(t*2)})`;X.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0)}
  if(s.k==='hall'){const wx=s.x0+18,wy=s.y0+24,ww=s.x1-s.x0-36;X.save();X.beginPath();X.roundRect(wx,wy,ww,40,7);X.clip();for(let i=0;i<4;i++){const fx=wx+((t*(14+i*5)+i*60)%(ww+40))-20,fy=wy+10+i*8+Math.sin(t+i)*3;X.fillStyle='rgba(150,220,220,.5)';X.beginPath();X.ellipse(fx,fy,6,2.2,0,0,7);X.moveTo(fx-6,fy);X.lineTo(fx-10,fy-3);X.lineTo(fx-10,fy+3);X.fill()}X.restore()}
  if(s.k==='sci')for(let i=0;i<3;i++){const tx=s.x0+30+i*30,q=X.createRadialGradient(tx,s.fl-40,1,tx,s.fl-40,18);q.addColorStop(0,`rgba(120,240,255,${.35+.15*Math.sin(t*2+i)})`);q.addColorStop(1,'rgba(120,240,255,0)');X.fillStyle=q;X.fillRect(tx-18,s.fl-70,36,60)}
  if(s.k==='dock'){X.fillStyle=S&&S.docked?'#6effb0':'#ff5040';X.beginPath();X.arc(s.x1-10,s.y0+40,3.5,0,7);X.fill()}
  if(s.k==='board'){X.fillStyle=`rgba(110,255,176,${.05+.04*Math.sin(t*3)})`;X.fillRect(s.x0+18,s.y0+24,128,44);const a=t*1.5,cx=s.x1-36,cy=s.y0+46;X.strokeStyle='rgba(110,255,176,.7)';X.lineWidth=1;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16);X.stroke()}
  if(s.k==='med'){const bx=s.x0+124+((t*30)%34);X.fillStyle='rgba(110,255,176,.8)';X.fillRect(bx,s.y0+43,2,2)}}
 if(st.ant){X.fillStyle=Math.sin(t*3)>0?'#ff4040':'#401010';X.beginPath();X.arc(st.ant.x,st.ant.y-2,3.5,0,7);X.fill()}
 if(typeof outpostDraw==='function')outpostDraw(t);
 // люди
 if(showP){p.y=p.tube?p.tube.y:pf;if(p.lad)p.x=p.lad.x}
 const all=showP?[...st.npcs,p]:st.npcs;for(const c of all){if(c!==p)c.y=stNpcY(c);if(c===p||sIn(c.x-40,c.x+40,c.y-110,c.y+20))drawChar(c,t)}
 X.font='600 9px Inter';X.textAlign='center';for(const c of st.npcs){const fy=stNpcY(c);if(!sIn(c.x-80,c.x+80,fy-110,fy))continue;X.fillStyle=c.job?'#ffd98a':'rgba(220,240,240,.7)';X.fillText(c.name,c.x,fy-58);if(c.sayT>0&&c.sayS){X.font='600 10px Inter';const w=X.measureText(c.sayS).width+12;X.fillStyle='rgba(255,255,255,.95)';rr(c.x-w/2,fy-92,w,18,8);X.fill();X.fillStyle='#10202a';X.fillText(c.sayS,c.x,fy-79);X.font='600 9px Inter'}}
 if(showP){X.fillStyle='#fff';X.fillText('▼',p.x,pf-56)}X.textAlign='start'}
