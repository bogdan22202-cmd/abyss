'use strict';
/* ===== интерфейс и управление ===== */
let state='menu',paused=false;
const J={mx:0,my:0},keys={},jo={id:null,x:0,y:0,mx:0,my:0};
const P=()=>S.P;

/* ----- джойстик и клавиатура ----- */
const joy=$('joy'),knob=$('knob');
// плавающий стик (настройка): круг встаёт туда, куда коснулся палец в левой зоне; отпустил — вернулся на место
joy.addEventListener('pointerdown',e=>{jo.id=e.pointerId;const bs=joy.querySelector('.base');if(SET.stick==='dyn'){const jr=joy.getBoundingClientRect(),w=bs.offsetWidth;bs.style.left=clamp(e.clientX-jr.left-w/2,0,jr.width-w)+'px';bs.style.top=clamp(e.clientY-jr.top-w/2,0,jr.height-w)+'px';bs.style.bottom='auto'}const b=bs.getBoundingClientRect();jo.x=b.left+b.width/2;jo.y=b.top+b.height/2;joy.setPointerCapture(e.pointerId);jmove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jo.id)jmove(e)});
const jend=e=>{if(e.pointerId!==jo.id)return;jo.id=null;jo.mx=jo.my=0;knob.style.transform='';const bs=joy.querySelector('.base');bs.style.left=bs.style.top=bs.style.bottom=''};
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
function jmove(e){let dx=e.clientX-jo.x,dy=e.clientY-jo.y;const d=hyp(dx,dy),m=48;if(d>m){dx*=m/d;dy*=m/d}knob.style.transform=`translate(${dx}px,${dy}px)`;
 jo.mx=Math.abs(dx/m)<.18?0:dx/m;jo.my=Math.abs(dy/m)<.25?0:dy/m}
addEventListener('keydown',e=>{if(state==='play'&&S?.helm&&helmKeys(e)){e.preventDefault();return}keys[e.code]=1;if(state!=='play')return;
 if(e.code==='KeyE'&&!e.repeat)useBtn();if(e.code==='Space'){S.P.act=true;e.preventDefault()}if(e.code==='Escape'){if(!$('pause').hidden)resumeGame();else if(!['sheet','info','ord'].some(i=>!$(i).hidden)&&!(S&&(S.con||S.gun))&&$('station').hidden)openPause();else closeAll()}if(paused)return;if(e.code==='KeyR'&&!e.repeat&&!S.con&&!S.gun)reloadHeld(S.P);if(e.code==='Tab'){e.preventDefault();if($('sheet').hidden)openInv();else closeAll()}if(e.code==='KeyO')togView();
 if(/^Digit[1-4]$/.test(e.code)&&!e.repeat){const h=+e.code[5]-1;S.P.hand=S.P.hand===h?-1:h;invDirty=1}// повторное нажатие — убрать в карман, руки свободны
if(e.code==='Backquote'){S.P.hand=-1;invDirty=1}if(e.code==='KeyQ'){swapHands();invDirty=1}if(e.code==='KeyF'&&S.gun)S.turs[S.gi].trig=true});
addEventListener('keyup',e=>{keys[e.code]=0;if(state!=='play')return;if(e.code==='Space')S.P.act=false;if(e.code==='KeyF'&&S.gun)S.turs[S.gi].trig=false});
function readInput(){let mx=jo.mx,my=jo.my;if(keys.KeyA||keys.ArrowLeft)mx=-1;if(keys.KeyD||keys.ArrowRight)mx=1;if(keys.KeyW||keys.ArrowUp)my=-1;if(keys.KeyS||keys.ArrowDown)my=1;
 if(S.gun||!$('sheet').hidden&&jo.id===null){mx=jo.mx;my=jo.my}
 if(S.helm){mx=my=0}
 if(S.view){const v=S.vpan||(S.vpan={x:0,y:0}),k=11/Math.max(.3,cam.z);v.x=clamp(v.x+mx*k,-1700,1700);v.y=clamp(v.y+my*k,-1000,1000);mx=0;my=0}
 J.mx=mx;J.my=my;lookTick()}

/* ----- кнопки ----- */
const actB=$('act'),useB=$('use');
// Кнопка действия — это ещё и джойстик взгляда/прицела: тянешь — персонаж смотрит туда (голова, фонарь, налобник, поле зрения),
// инструмент работает в ту сторону. С оружием в руке джойстик только целится, стреляет кнопка «Огонь» над ним (тап по джойстику — выстрел вперёд).
const isGun=it=>!!it&&(FA[it.k]||it.k==='shotgun'||it.k==='harp');
const ast={id:null,x:0,y:0,drag:false,gun:false};
function lookSet(dx,dy){const p=S.P,a=Math.atan2(dy,dx)-(S.sub.p||0);p.look=a}
actB.addEventListener('pointerdown',e=>{e.preventDefault();if(!S||state!=='play')return;try{actB.setPointerCapture(e.pointerId)}catch(_){}ast.id=e.pointerId;ast.x=e.clientX;ast.y=e.clientY;ast.drag=false;ast.gun=isGun(held(S.P));if(!ast.gun)S.P.act=true;actB.classList.add('hold')});
actB.addEventListener('pointermove',e=>{if(e.pointerId!==ast.id||!S)return;let dx=e.clientX-ast.x,dy=e.clientY-ast.y;const d=hyp(dx,dy);if(d>12){ast.drag=true;lookSet(dx,dy)}const m=24;if(d>m){dx*=m/d;dy*=m/d}actB.style.transform=`translate(${dx}px,${dy}px)`});
const actUp=e=>{if(e&&e.pointerId!==undefined&&e.pointerId!==ast.id)return;if(S){const p=S.P;if(ast.gun&&!ast.drag&&ast.id!==null){p.act=true;setTimeout(()=>{if(!fire2.classList.contains('hold'))p.act=false},140)}else if(!fire2.classList.contains('hold'))p.act=false;p.look=null;if(!aimPid){p.aim=null;p.aimHold=false}}ast.id=null;actB.style.transform='';actB.classList.remove('hold')};
actB.addEventListener('pointerup',actUp);actB.addEventListener('pointercancel',actUp);
const fire2=$('fire2');
fire2.addEventListener('pointerdown',e=>{e.preventDefault();if(S&&state==='play'){S.P.act=true;fire2.classList.add('hold')}});
const f2up=()=>{if(S)S.P.act=false;fire2.classList.remove('hold')};fire2.addEventListener('pointerup',f2up);fire2.addEventListener('pointercancel',f2up);fire2.addEventListener('pointerleave',f2up);
// ПК: мышь над игрой — персонаж смотрит на курсор
let mouseLook=null;cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!S||state!=='play')return;mouseLook=[e.clientX,e.clientY]});cv.addEventListener('pointerleave',()=>{mouseLook=null});
// каждый кадр: из взгляда — точка прицела
function lookTick(){const p=S.P;if(!p||p.dead||p.uncon||S.gun||S.helm||S.view){if(p&&ast.id===null)p.look=null;return}
 if(ast.id===null&&mouseLook&&!aimPid){const[wx,wy]=s2w(mouseLook[0],mouseLook[1]),[ex,ey]=L2W(p.x,p.y-30);p.look=Math.atan2(wy-ey,wx-ex)-(S.sub.p||0)}
 else if(ast.id===null&&!aimPid&&!mouseLook)p.look=null;
 if(aimPid&&p.aim)p.look=Math.atan2(p.aim[1]-(p.y-24),p.aim[0]-p.x);
 if(ast.id!==null&&ast.drag&&p.look!=null){const it=held(p),R=isGun(it)?260:it&&['weld','ext','cutter','hose'].includes(it.k)?44:40;p.aim=[p.x+Math.cos(p.look)*R,p.y-24+Math.sin(p.look)*R];p.aimHold=isGun(it)||!!it}
 document.body.classList.toggle('armed',isGun(held(p))&&!p.out)}
useB.addEventListener('click',()=>useBtn());
$('ov').addEventListener('click',()=>{if(S)togView()});
function togView(){if(S.helm)return;S.view=!S.view;S.vpan={x:0,y:0};if(S.view)toast('Обзор: джойстик двигает камеру, ты стоишь на месте')}
$('bagb').addEventListener('click',()=>{$('sheet').hidden?openInv():closeAll()});

/* ----- цели взаимодействия ----- */
function targets(){const p=S.P,L=[];if(p.dead||p.uncon)return L;
 if(p.out){for(let k=0;k<(S.locks||[]).length;k++){const o=S.locks[k].od,q=hyp(p.x-(o.x+.5)*T,p.y-(o.y1+.5)*T);if(q<70)L.push({d:q*.5,lab:o.open?'Закрыть шлюз':'Открыть шлюз',f:()=>{if(!setDoor(o,!o.open))toast('Проход занят')}})}return L}
 for(const d of S.doors){let q=1e9;
  if(d.v){const dx=Math.abs(p.x-(d.x+.5)*T);if(p.y>d.y0*T&&p.y-38<(d.y1+1)*T)q=dx-6}
  else{const dx=Math.abs(p.x-(d.x+.5)*T),top=d.y0*T,bot=(d.y0+1)*T;if(dx<24){if(Math.abs(p.y-top)<8)q=dx+4;else if(p.y-38<bot+12&&p.y-38>bot-8)q=dx+4;else if(p.climb&&Math.abs(p.y-38-bot)<30)q=dx+6}}
  if(q<46){const lk=!d.open&&!canOpen(p,d),em=!d.open&&d.lock&&!d.broken&&!hasKey(p,d)&&!lk;L.push({d:q-8,lab:lk?'🔒 Попросить открыть':(em?'⚠ Аварийно открыть ':d.open?'Закрыть ':'Открыть ')+(d.v?(d.outer?'шлюз':'дверь'):'люк'),f:()=>{if(!d.open&&!canOpen(p,d)){askOpen(d);return}if(em)toast('Аварийная разблокировка','emu');if(!setDoor(d,!d.open))toast('Проход занят — закрыть нельзя')}})}}
 const room=ROOMS[p.room];
 if(room&&!room.bal){
  const [x,y]=bilgeValvePos(p.room,room),q=boxDist(p,x,y);
  if(q<20)L.push({d:q+4,lab:S.bilge.val[p.room]?'Закрыть слив':'Открыть слив',f:()=>turnBilgeValve(p.room)});
 }
 if(p.room===EXT_STAND_ROOM&&hasFactoryProps(p.room)){
  const q=boxDist(p,...extStandPos(room));
  if(q<26&&(S.extStand||inHands(p,'ext'))){const[ex,ey]=extStandPos(room),o=[ex-9,ey-19,18,38];L.push({d:hovIn(o)?q-300:q,o,dr:()=>drawExtStand(room),lab:S.extStand?'Взять огнетушитель':'Вернуть огнетушитель',f:()=>useExtStand(p)})}
 }
 if(p.bed)L.push({d:-3,lab:'Встать',f:()=>bedUp(p)});else if(typeof bedNear==='function'){const bd=bedNear(p);if(bd)L.push({d:Math.abs(p.x-bd.x)-bd.w/2+3,lab:bd.med?'Лечь на медкойку':'Лечь отдохнуть',f:()=>bedLie(p,bd)})}
 hoseTargets(p,L);if(typeof ventTargets==='function')ventTargets(p,L);if(typeof alarmTargets==='function')alarmTargets(p,L);if(typeof trophyTargets==='function')trophyTargets(p,L);
 // наведённое мышью (или тапнутое) берётся первым и чуть дальше обычного; o — рамка для зелёного контура
 for(const d of S.dev){const q=boxDist(p,d.px,d.py-24),o=devRect(d),hv=hovIn(o);if((q<26||hv&&q<120)&&d.r===p.room)L.push({d:hv?q-300:q+2,lab:DN[d.k],o,dr:()=>drawDev(d,S.t),f:()=>openCon(d)})}
 for(const b of S.boxes){const q=boxDist(p,b.px,b.py),o=[b.px-11,b.py-14,22,28],hv=hovIn(o);if((q<26||hv&&q<120)&&b.r===p.room)L.push({d:hv?q-300:q+1,lab:b.n,o,dr:()=>drawBox(b,S.t),f:()=>openCon(b)})}
 for(const it of S.items){const q=hyp(it.x-p.x,it.y-p.y),o=[it.x-9,it.y-12,18,13];if(q<34)L.push({d:hovIn(o)?q-300:q-6,o,dr:()=>drawItemIcon(it),lab:'Взять: '+IT[it.it.k].s,f:()=>{if(give(p,it.it)){S.items.splice(S.items.indexOf(it),1);invDirty=1;sfx('pick')}else toast('Инвентарь полон')}})}
 if(p.drag)L.push({d:-1,lab:'Отпустить '+p.drag.name,f:()=>{p.drag.dragBy=null;p.drag=null}});
 else for(const c of S.crew)if(c!==p&&c.uncon&&!c.dead&&!c.out&&hyp(c.x-p.x,c.y-p.y)<36)L.push({d:hyp(c.x-p.x,c.y-p.y),lab:'Тащить '+c.name,f:()=>{p.drag=c;c.dragBy=p}});
 return L.sort((a,b)=>a.d-b.d)}
let curT=null;
// рамка прибора для контура и наведения
function devRect(d){const w=DEVW[d.k]||34,h=DEVH[d.k]||46;return[d.px-w/2,d.py-h,w,h]}
const DEVW={reactor:64,engine:70,turret:34,nav:40,fab:44,o2:40,pump:44,bat:30,locker:30,bunk:60,purif:36},DEVH={reactor:70,engine:52,nav:52,fab:56,o2:54,pump:36,bat:50,locker:56,bunk:30,purif:40};
let HOVL=null;const hovIn=o=>!!HOVL&&HOVL[0]>=o[0]-3&&HOVL[0]<=o[0]+o[2]+3&&HOVL[1]>=o[1]-3&&HOVL[1]<=o[1]+o[3]+3;
// зелёный контур у того, с чем можно взаимодействовать (рисуется в координатах лодки)
let silN=0;
function interactMark(t){HOVL=null;silN=0;if(mouseLook&&S&&!S.P.out){const[wx,wy]=s2w(mouseLook[0],mouseLook[1]);HOVL=W2L(wx,wy)}
 if(S.gun||S.helm||S.view||S.P.out||S.P.dead)return;const A=targets(),top=A[0],L=A.filter(q=>q.o);if(!L.length)return;
 for(const q of L){const on=q===top;if(!(q.dr&&silhouette(q,on?.75+.2*Math.sin(t*5):.32,on))){const[x,y,w,h]=q.o;X.save();X.lineWidth=1.2;X.strokeStyle=`rgba(120,255,150,${on?.8:.32})`;X.beginPath();X.roundRect(x,y,w,h,4);X.stroke();X.restore()}}}
// контур по силуэту: предмет перерисовывается в отдельный холст, обводка — его расширенная тень минус сам предмет
const SIL=[document.createElement('canvas'),document.createElement('canvas')];
function silhouette(q,al,glow){const m=X.getTransform(),[x,y,w,h]=q.o,P=Math.max(w,h)*.9+24; /* с запасом: рисунок прибора часто больше его рамки */const pts=[[x-P,y-P],[x+w+P,y-P],[x-P,y+h+P],[x+w+P,y+h+P]].map(([a,b])=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]);
 const bx=Math.floor(Math.min(...pts.map(p=>p[0]))),by=Math.floor(Math.min(...pts.map(p=>p[1]))),bw=Math.ceil(Math.max(...pts.map(p=>p[0])))-bx,bh=Math.ceil(Math.max(...pts.map(p=>p[1])))-by;if(bw<4||bh<4||bw>1600||bh>1600)return false;
 if(GLX&&X===GLX){// v197: предмет рисуется в отдельную картинку прямо на видеочипе, контур считает шейдер. Раньше это были два холста и 7 мс на каждый кадр
  const G=GLX,np=S.pl.length,nw=S.pw.length,_=G.push('sil'+silN++,bw,bh);G.setTransform(m.a,m.b,m.c,m.d,m.e-bx,m.f-by);let ok=true;try{q.dr()}catch(e){ok=false}X=G;const R=G.pop();S.pl.length=Math.min(S.pl.length,np);S.pw.length=Math.min(S.pw.length,nw);if(!ok)return false;
  G.save();G.setTransform(1,0,0,1,0,0);G.outline(R,bw,bh,bx,by,Math.max(1.5,Math.hypot(m.a,m.b)*1.1),'#78ff96',al,glow);G.restore();return true}
 const[A,B]=SIL;for(const c of SIL)if(c.width<bw||c.height<bh){c.width=Math.max(c.width,bw);c.height=Math.max(c.height,bh)}const a=dynCtx(A),b=dynCtx(B);a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,A.width,A.height);b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,B.width,B.height);
 a.setTransform(m.a,m.b,m.c,m.d,m.e-bx,m.f-by);const X0=X,np=S.pl.length,nw=S.pw.length;X=a;try{q.dr()}catch(e){X=X0;return false}X=X0;S.pl.length=Math.min(S.pl.length,np);S.pw.length=Math.min(S.pw.length,nw);
 const k=Math.max(1.5,Math.hypot(m.a,m.b)*1.1);for(let i=0;i<8;i++){const an=i*Math.PI/4;b.drawImage(A,Math.cos(an)*k,Math.sin(an)*k)}
 b.globalCompositeOperation='source-in';b.fillStyle=`rgba(120,255,150,${al})`;b.fillRect(0,0,bw,bh);b.globalCompositeOperation='destination-out';b.drawImage(A,0,0);b.globalCompositeOperation='source-over';
 X.save();X.setTransform(1,0,0,1,0,0);if(glow){X.shadowColor='#5f8';X.shadowBlur=8}X.drawImage(B,0,0,bw,bh,bx,by,bw,bh);X.restore();return true}
function useBtn(){if(S&&S.onSt&&ST){if(!$('station').hidden||!$('wmap').hidden)return;const t=stationTarget();if(t)t.f();return}if(!S||state!=='play')return;if(S.gun){exitGun();return}if(S.helm){exitHelm();return}if(!$('sheet').hidden&&S.con){closeAll();return}const t=targets()[0];if(t){t.f();invDirty=1}}

/* ----- инвентарь ----- */
let invDirty=1,drag=null,ptr=0;
function cont(){return S.con&&S.con.cont}
function gS(id){const p=S.P,n=+id.slice(1);switch(id[0]){case'b':return p.belt[n];case'g':return p.bag[n];case's':return id==='su'?p.suit:null;case'l':return p.lh||null;case'r':return p.hand>=0?p.belt[p.hand]:null;case't':return p.suit&&p.suit.tank||null;case'c':return cont()?cont().items[n]||null:null;case'h':case'v':case'f':case'k':return p.gear&&p.gear[id[0]]||null}}
function sS(id,it){const p=S.P,n=+id.slice(1);switch(id[0]){case'b':p.belt[n]=it;break;case'g':p.bag[n]=it;break;case's':p.suit=it;break;case'h':case'v':case'f':case'k':(p.gear||(p.gear={h:null,v:null,f:null,k:null}))[id[0]]=it;break;case'l':p.lh=it;break;case'r':{if(p.hand<0){if(!it)break;let j=p.belt.findIndex(s=>!s);p.hand=j<0?0:j}p.belt[p.hand]=it;break}case't':if(p.suit)p.suit.tank=it;break;
 case'c':{const a=cont().items;if(!it){if(n<a.length)a.splice(n,1)}else if(n<a.length)a[n]=it;else a.push(it);break}}}
function acc(id,it){if(!it)return true;if(id==='hd')return['helmet','mask'].includes(it.k);if(id==='vb')return it.k==='vest';if(id==='ft')return it.k==='boots';if(id==='kr')return it.k==='gloves';if(id==='su')return it.k==='suit'&&!S.P.out;if(id==='tk')return it.k==='tank'&&!!S.P.suit;if(id[0]==='c'){const c=cont();return!!c&&(!c.acc||c.acc.includes(it.k))}return true}
function moveItem(a,b){if(a===b)return;const P_=S.P;
 if((a==='rh'||b==='rh')&&P_.hand<0){const o=a==='rh'?b:a;if(o[0]==='b'){P_.hand=+o[1];toast('В правой руке: '+(P_.belt[P_.hand]?IT[P_.belt[P_.hand].k].s:'пусто'));return}const j=P_.belt.findIndex(s=>!s);P_.hand=j<0?0:j}
 if((a==='rh'&&b==='b'+P_.hand)||(b==='rh'&&a==='b'+P_.hand))return;
 const A=gS(a),B=gS(b);if(!A)return;
 if((a==='su'||b==='su')&&S.P.out){toast('Снаружи скафандр не снять');return}
 if(B){
  if(A.k==='tank'&&B.k==='suit'){const o=B.tank||null;B.tank=A;sS(a,o);toast('Баллон вставлен в скафандр');return}
  if(A.k==='foamc'&&B.k==='foamg'){const o=B.v;B.v=A.v;A.v=o;toast('Пенный пистолет: новый баллон '+Math.round(B.v)+'%'+(A.v<1?' — пустой можно выбросить':''));sfx('click');invDirty=1;return}
  if(A.k==='fuel'&&(B.k==='weld'||B.k==='light'||B.k==='hlamp'||B.k==='sos')){const o=B.v;B.v=A.v;A.v=o;toast((B.k==='weld'?'Сварка':B.k==='hlamp'?'Налобник':B.k==='sos'?'Маяк SOS':'Фонарь')+': аккумулятор '+Math.round(B.v)+'%, старый — '+Math.round(A.v)+'%');sfx('click');invDirty=1;return}
  if(A.k==='oxy'&&B.k==='cutter'){const m=Math.min(A.v,100-B.v);B.v+=m;A.v-=m;if(A.v<=0)sS(a,null);toast('Резак заправлен: '+Math.round(B.v)+'%');return}
  if(A.k==='rounds'&&FA[B.k]){const cp=FA[B.k].cap,m=Math.min(A.n,cp-B.v);if(m<=0){toast(IT[B.k].n+' уже заряжен');return}B.v+=m;A.n-=m;if(A.n<=0)sS(a,null);toast(IT[B.k].n+' заряжен: '+B.v+'/'+cp);return}
  if(A.k==='shells'&&B.k==='shotgun'){const m=Math.min(A.n,6-B.v);B.v+=m;A.n-=m;if(A.n<=0)sS(a,null);toast('Дробовик заряжен: '+B.v+'/6');return}
  if(A.k==='spear'&&B.k==='harp'){const m=Math.min(A.n,6-B.v);B.v+=m;A.n-=m;if(A.n<=0)sS(a,null);toast('Ружьё заряжено: '+B.v+'/6');return}
  if(A.k===B.k&&IT[A.k].st&&B.n<IT[A.k].st){const m=Math.min(A.n,IT[A.k].st-B.n);B.n+=m;A.n-=m;if(A.n<=0)sS(a,null);return}}
 if(b[0]==='c'&&!B){const c=cont();if(a[0]!=='c'&&c.items.length>=c.n){toast('Здесь нет места');return}}
 if(!acc(b,A)){toast(b==='tk'?'Сюда — только баллон O₂ (и нужен надетый скафандр)':b==='su'?'Сюда — только скафандр':'Сюда это не положить');return}
 if(!acc(a,B)){toast('Нельзя поменять местами');return}
 if(a[0]==='c'&&b[0]==='c'){const x=cont().items,i=+a.slice(1),j=Math.min(+b.slice(1),x.length-1);const t=x[i];x[i]=x[j];x[j]=t;return}
 if(a[0]==='c'){sS(b,A);sS(a,B);return}
 sS(a,B);sS(b,A)}
function dropFloor(id){const it=gS(id);if(!it)return;const p=S.P;if(id==='su'&&p.out)return;sS(id,null);
 if(p.out){toast(IT[it.k].s+' унесло течением');return}S.items.push({it,x:p.x+p.face*14,y:p.y-12,vx:p.face*70,vy:-80});toast('Выброшено: '+IT[it.k].s)}
function quick(id){// быстрый перенос при открытом контейнере
 const it=gS(id);if(!it)return;const c=cont();
 if(id[0]==='c'){if(give(S.P,it))c.items.splice(+id.slice(1),1);else toast('Инвентарь полон');return}
 if(c&&(!c.acc||c.acc.includes(it.k))&&c.items.length<c.n){sS(id,null);c.items.push(it);return}
 return showInfo(id)}
function slotHTML(id,cls,nm){const it=gS(id),p=S.P;let s='',v='';
 if(it){if(IT[it.k].st)v='×'+it.n;else if(it.k==='harp'||it.k==='shotgun')v=it.v+'/6';else if(it.k==='glowl')v=it.v>0?Math.ceil(it.v/60)+' мин':'погас';else if(FA[it.k])v=it.v+'/'+FA[it.k].cap;else if(it.k==='ammo')v=it.v+'/10';else if(it.k==='suit')v=it.tank?Math.round(it.tank.v)+'%':'нет O₂';else if(['defib','weld','ext','tank','fuel','rod','baton','jug','light','hlamp','cutter','oxy','foamg','foamc'].includes(it.k))v=Math.round(it.v)+'%';else if(it.k==='flask')v=Math.round(it.v*3/100)+'/3';else if(it.k==='sos')v=(it.on?'SOS ':'')+Math.round(it.v)+'%';
  const low=['weld','ext','tank','fuel','rod','harp','ammo','light','hlamp','cutter','oxy'].includes(it.k)&&it.v<=(it.k==='harp'||it.k==='ammo'?0:15);
  s=`<img src="${ICONURL[it.k]}" alt=""><small class="${low?'lo':''}">${esc(v)}</small>${nm?`<em>${esc(itN(it,'s'))}</em>`:''}`}
 const sel=id[0]==='b'&&p.hand===+id[1]?' sel':'';
 return`<button class="slot${sel} ${cls||''}" data-s="${id}" aria-label="${it?esc(itN(it,'n')):'пусто'}">${s}${id[0]==='b'?`<sup>${+id[1]+1}</sup>`:''}</button>`}
function handHTML(id){const p=S.P,it=gS(id),L=id==='lh';const inner=it?`<img src="${ICONURL[it.k]}" alt="">`:`<span>${L?'🤚':'✋'}</span>`;
 return`<button class="slot hand hd${L?' hl':' hr'}${!L&&p.hand<0?' sel':''}" data-s="${id}" aria-label="${L?'Левая рука':'Правая рука'}${it?': '+esc(itN(it,'n')):''}">${inner}<sup>${L?'Л·Q':'П·Ё'}</sup></button>`}
function renderHot(){const h=$('hot').querySelector('.hs');h.innerHTML=handHTML('lh')+handHTML('rh')+'<i class="hsep"></i>'+[0,1,2,3].map(i=>slotHTML('b'+i)).join('')}
function swapHands(){const p=S.P;if(!p.lh&&!held(p)){toast('Руки пусты');return}moveItem('lh','rh');if(!p.lh&&!held(p))return;const l=p.lh,r=held(p);toast('Левая: '+(l?IT[l.k].s:'пусто')+' · Правая: '+(r?IT[r.k].s:'пусто'));invDirty=1}
// Окно инвентаря: при открытом шкафу — две панели (шкаф | ты), у каждой ячейки подпись.
function invHTML(){const p=S.P,c=cont(),N=(ids,cls)=>ids.map(i=>slotHTML(i,cls,1)).join('');
 const me=`<div class="lbl">Руки <small>левая · правая</small></div><div class="slots g eq"><label>${slotHTML('lh','eqs',1)}<i>Левая</i></label><label>${slotHTML('rh','eqs',1)}<i>Правая</i></label></div><div class="lbl">Пояс <small>в правой руке: ${esc(held(p)?IT[held(p).k].s:'пусто')}</small></div><div class="slots g">${N(['b0','b1','b2','b3'])}</div>`+
  `<div class="lbl">Рюкзак</div><div class="slots g">${N(['g0','g1','g2','g3','g4','g5','g6','g7'])}</div>`+
  `<div class="lbl">Снаряжение</div><div class="slots g eq"><label>${slotHTML('su','eqs',1)}<i>Скафандр</i></label><label>${slotHTML('tk','eqs',1)}<i>Баллон</i></label><label>${slotHTML('hd','eqs',1)}<i>Голова</i></label><label>${slotHTML('vb','eqs',1)}<i>Тело</i></label><label>${slotHTML('kr','eqs',1)}<i>Руки</i></label><label>${slotHTML('ft','eqs',1)}<i>Ноги</i></label></div>`;
 if(!c)return`<div class="inv2 solo"><div class="pan">${me}</div></div><p class="note">Нажми — описание и действия. Перетаскивай между ячейками: баллон → на скафандр, горючее → на сварку, гарпуны → на ружьё. За пределы панели — выбросить.</p>`;
 const nm=S.con.k==='reactor'?'Гнёзда реактора':S.con.k==='turret'?'Снаряды орудия':S.con.k==='o2fill'?'Заправка баллонов':DN[S.con.k];const ids=[];for(let i=0;i<c.n;i++)ids.push('c'+i);
 return`<div class="inv2"><div class="pan pc"><h4>${S.con.k==='locker'||S.con.k==='med'?'Содержимое':esc(nm)} <small>${c.items.length}/${c.n}${c.acc?' · только: '+c.acc.map(k=>IT[k].s).join(', '):''}</small></h4><div class="slots g">${N(ids,'cs')}</div>${['reactor','turret','magazine'].includes(S.con.k)?'':`<button class="wide" data-a="takeall" ${c.items.length?'':'disabled'}>⇩ Забрать всё</button>`}</div>`+
  `<div class="pan"><h4>Ты <small>${ROLES[p.role].n}</small></h4>${me}<button class="wide" data-a="putall" ${p.bag.some(Boolean)&&c.items.length<c.n?'':'disabled'}>⇧ Сложить рюкзак</button></div></div>`+
  `<p class="note">Нажми на предмет — переложить. Удерживай — описание. Перетащи — в нужную ячейку.</p>`}
function renderInv(){const el=$('invb');if(el&&!drag&&!ptr)el.innerHTML=invHTML();renderHot();invDirty=0}
// перетаскивание
document.addEventListener('pointerdown',e=>{ptr++;const s=e.target.closest&&e.target.closest('.slot');if(!s||!S||state!=='play')return;e.preventDefault();drag={id:s.dataset.s,x:e.clientX,y:e.clientY,on:false,pid:e.pointerId};const dd=drag;dd.lp=setTimeout(()=>{if(drag===dd&&!dd.on&&gS(dd.id)){dd.info=true;showInfo(dd.id);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}},450)});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;if(!drag.on&&hyp(e.clientX-drag.x,e.clientY-drag.y)>10&&gS(drag.id)){drag.on=true;const g=$('ghost');g.src=ICONURL[gS(drag.id).k];g.hidden=false}
 if(drag.on){const g=$('ghost');g.style.transform=`translate(${e.clientX-28}px,${e.clientY-28}px)`;document.querySelectorAll('.slot.ov').forEach(x=>x.classList.remove('ov'));const t=document.elementFromPoint(e.clientX,e.clientY);const s=t&&t.closest('.slot');if(s)s.classList.add('ov')}});
function pend(e){ptr=Math.max(0,ptr-1);if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;$('ghost').hidden=true;document.querySelectorAll('.slot.ov').forEach(x=>x.classList.remove('ov'));
 if(d.on){const t=document.elementFromPoint(e.clientX,e.clientY),s=t&&t.closest('.slot');if(s)moveItem(d.id,s.dataset.s);else if(!(t&&t.closest('#sheet,#hot,#info')))dropFloor(d.id)}
 else if(e.type==='pointerup'&&!d.info)tapSlot(d.id);clearTimeout(d.lp);
 invDirty=1;renderInv()}
document.addEventListener('pointerup',pend);document.addEventListener('pointercancel',pend);
function tapSlot(id){const p=S.P;if(cont()&&!$('sheet').hidden)return quick(id);
 if(id==='bh'){p.hand=-1;toast('Свободная рука');invDirty=1;return}
 if(id==='rh'&&$('sheet').hidden){if(p.hand<0)return toast('Правая рука свободна');p.hand=-1;toast('Правая рука свободна');invDirty=1;return}
 if(id==='lh'&&!p.lh)return toast('Левая рука пуста — перетащи сюда предмет (фонарь, сонар…)');
 if(id[0]==='b'){const i=+id[1];if(p.hand!==i){p.hand=i;const it=p.belt[i];if(it)toast('В руке: '+IT[it.k].s);invDirty=1;return}}
 showInfo(id)}
function showInfo(id){const it=gS(id),el=$('info');if(!it){el.hidden=true;return}const p=S.P,I=it.arm||it.hv?Object.assign({},IT[it.k],{n:itN(it,'n'),s:itN(it,'s'),d:itN(it,'d')}):IT[it.k];
 let st='';if(it.k==='suit')st='Баллон: '+(it.tank?Math.round(it.tank.v)+'%':'нет');else if(it.k==='defib')st='Разрядов: '+Math.floor(it.v/50)+' из 2';else if(I.st)st='Количество: '+it.n;else if(it.k==='harp')st='Заряжено: '+it.v+'/6';else if(it.k==='ammo')st='Снарядов: '+it.v;else if(['weld','ext','tank','fuel','rod','baton','jug'].includes(it.k))st='Заполнено: '+Math.round(it.v)+'%';
 const bt=[];if(id[0]!=='b'&&id!=='rh')bt.push(['hand','В правую']);if(id!=='lh')bt.push(['lhand','В левую']);else bt.push(['swap','Поменять руки']);if(it.k==='suit'&&id!=='su')bt.push(['wear','Надеть']);if(id==='su')bt.push(['unwear','Снять']);const GS={helmet:'hd',mask:'hd',vest:'vb',boots:'ft',gloves:'kr'}[it.k];if(GS&&id!==GS)bt.push(['gwear','Надеть']);if(['hd','vb','ft','kr'].includes(id))bt.push(['gun','Снять']);if(it.k==='med'||it.k==='band')bt.push(['heal','Применить']);if(it.k==='sos')bt.push(['sos',it.on?'Выключить SOS':'Включить SOS']);bt.push(['drop','Выбросить']);bt.push(['x','Закрыть']);
 el.innerHTML=`<div class="ih"><img src="${ICONURL[it.k]}" alt=""><div><b>${esc(I.n)}</b><small>${esc(st)}</small></div></div><p>${esc(I.d)}</p><div class="row">${bt.map(b=>`<button data-i="${b[0]}">${b[1]}</button>`).join('')}</div>`;el.hidden=false;el.dataset.s=id}
$('info').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=$('info').dataset.s,p=S.P,a=b.dataset.i;
 if(a==='hand'){const it=gS(id);let j=p.belt.findIndex(s=>!s);if(j<0)j=Math.max(0,p.hand);moveItem(id,'b'+j);p.hand=j}
 if(a==='lhand')moveItem(id,'lh');if(a==='swap')swapHands();
 if(a==='wear'){const it=gS(id);if(p.out){toast('Снаружи нельзя');return}const o=p.suit;p.suit=it;sS(id,o)}
 if(a==='unwear')unwear(p);
 if(a==='gwear'){const it=gS(id),GS={helmet:'hd',mask:'hd',vest:'vb',boots:'ft',gloves:'kr'}[it.k],o=gS(GS);sS(GS,it);sS(id,o);toast('Надето: '+IT[it.k].s)}
 if(a==='gun'){const it=gS(id);if(it&&give(p,it)){sS(id,null);toast('Снято: '+IT[it.k].s)}else toast('Нет места')}
 if(a==='heal'){let j=p.belt.findIndex(s=>!s);if(id[0]!=='b'){if(j<0)j=p.hand;moveItem(id,'b'+j)}else j=+id[1];p.hand=j;action(p,0)}
 if(a==='drop')dropFloor(id);
 if(a==='sos'){const it=gS(id);if(it)sosToggle(p,it)}
 $('info').hidden=true;invDirty=1;renderInv()});

/* ----- пульты ----- */
let conT=0;
function openInv(){if(!S||state!=='play')return;TUTF.inv=1;closeAll();S.con=null;$('sheet').hidden=false;$('sh').innerHTML=`<div class="ch"><h2>Инвентарь</h2><button data-a="x" aria-label="Закрыть">✕</button></div><div id="invb"></div>`;renderInv()}
function openCon(d,services=false){TUTF.con=1;if(d.k==='nav'&&!services&&!S.docked&&ok(d)){S.lid=null;return enterHelm(d)}closeAll();S.con=d;if(S.lid&&(S.lid!==d||!held(S.P)||held(S.P).k!=='screw'))S.lid=null;const sh=$('sh');$('sheet').hidden=false;
 const name=d.k==='box'?d.n:(d.bridge||S.tanks.includes(d))?'Балласт · '+S.tanks.length+' цист.':DN[d.k];let h=`<div class="ch"><h2>${esc(name)}</h2>${d.tool?'<span class="cst" title="Состояние"><s><i id="gc"></i></s><b id="gcv"></b></span>':''}${d.k==='box'?'<button data-a="binfo" class="ib'+(BGI?' on':'')+'" aria-label="Как устроен щиток">i</button>':''}<button data-a="x" aria-label="Закрыть">✕</button></div>`;if(d.k==='box')h+=boxGuide();
 if(d.tool)h+=`<p class="note warn" id="rh" hidden></p>`;
 switch(d.k){
  case'nav':if(S.docked)h+=`<button class="big" data-a="undock">⚓ Отстыковаться и отплыть</button><p class="note">${RUN&&SAVE?'Курс: <b>'+esc(SAVE.map.nodes[RUN.dest].name)+'</b> · '+BIO[RUN.b[1]].n:'Курс не проложен — открой карту маршрутов: в диспетчерской или у шлюза станции.'}</p>`;h+=`<div><div>${S.docked?"":'<button class="big" data-a="helm">Вернуться к сонару</button>'}
   <div class="row trim"><span>Дифферент <b id="vpitch"></b></span><button data-a="tr" data-v="1" id="tr1">Нос ▲</button><button data-a="tr" data-v="0" id="tr0">Авто</button><button data-a="tr" data-v="-1" id="tr-1">Нос ▼</button></div>
   <div id="misl" class="note"></div>
   <button data-a="toTanks">Управление балластом</button><div class="gau"><span>Балласт</span><s><i id="gbal"></i></s><span class="num" id="vbal"></span></div><div class="gau"><span>Винт</span><s><i id="gprop"></i></s><span class="num" id="vprop"></span></div><div class="gau"><span>Купол сонара</span><s><i id="gsdome"></i></s><span class="num" id="vsdome"></span></div><div id="comm">${typeof commHTML==='function'?commHTML():''}</div></div></div>`;break;
  case'reactor':h+=`<div class="cg"><div class="cgl"><div class="gau"><span>Выход / нагрузка</span><s><i id="gout"></i><u id="gload"></u></s><span class="num" id="vout"></span></div>
   <div class="gau"><span>Температура</span><s><i id="gtemp"></i></s><span class="num" id="vtemp"></span></div>
   <div class="gau"><span>Сеть</span><s><i id="gpw"></i></s><span class="num" id="vpw"></span></div>
   <label>Мощность реактора: <b id="vset"></b></label><input type="range" id="rset" min="0" max="100" step="1">
   <div class="row"><button data-a="autoR" id="bautoR">Автоматика</button><button data-a="scram">Аварийно заглушить</button></div>
   <p class="note">Держи выход чуть выше нагрузки. Большой избыток сжигает щиты (перенапряжение), недостаток — всё гаснет. Перегрев выше 115° — пожар.</p></div><div class="cgr" id="invb"></div></div>`;break;
  case'box':if(d.hv&&Math.random()<.6*gloveK(S.P,d.wet))shockHit(S.P,'Корпус щита под током — нет заземления');if(S.lid===d){h+=boxInHTML(d);break}h+=`<div class="cg"><div class="cgl"><div class="bxtag" style="--bc:${BOXC[d.i]||'#888'}"><b>${esc(d.n.slice(-1))}</b><span>Питает: ${ROOMS.map((r,i)=>r.box===d.i&&!r.bal?esc(r.n):'').filter(Boolean).join(', ')}</span></div>
   <button class="lever" data-a="main" id="bmain"><i></i><span id="bmaint"></span></button>
   <div class="gau"><span>Нагрузка щита</span><s><i id="gbl"></i></s><span class="num" id="vbl"></span></div><p class="note" id="bxs"></p>
   <button data-a="lid" class="lidb">🪛 Снять крышку — провода внутри</button>
   <p class="note">Внутри щита — гайки, провода, слоты под автоматы и тумблеры, заземление. Отвёрткой откручиваешь гайку и перекидываешь провод, автомат защищает линию от перегруза и замыкания. Сгоревший провод можно заменить и отсюда: провод в инвентаре + отвёртка → «Заменить». Под напряжением бьёт током — сначала выключи рубильник.</p></div>
   <div class="cgr"><div class="sec">Линии щита</div><div id="lines">${d.wires.map((w,k)=>{const x=w.d>=0?S.dev[w.d]:null;return`<div class="ln" data-w="${k}"><i class="wc"></i><span class="lnn">${esc(WN(d,w))}<small>${x?esc(ROOMS[x.r].n):'свет в отсеках'}</small></span><s><b></b></s><em class="lst"></em>${x?`<button class="clp${S.P.clip&&S.P.clip.d===w.d?' on':''}" data-a="clip" data-w="${k}" title="Прозвонка: клипса на линию">📎</button>`:''}<button class="rw" data-a="rew" data-w="${k}">Заменить</button></div>`}).join('')}</div></div></div>`;break;
  case'bat':h+=`<div class="gau"><span>Заряд</span><s><i id="gch"></i></s><span class="num" id="vch"></span></div><label>Скорость зарядки: <b id="vrate"></b></label><input type="range" id="rrate" min="0" max="30" step="1"><p class="note">Аккумулятор отдаёт ток, когда реактора не хватает.</p>`;break;
  case'airlock':h+=`<div class="gau"><span>Вода в шлюзе</span><s><i id="gaw"></i></s><span class="num" id="vaw"></span></div>
   <div class="row"><button data-a="drain" id="bdrain">Откачка</button><button data-a="outer" id="bouter">Наружная дверь</button><button data-a="inner" id="binner">Внутренняя дверь</button></div><div class="row"><button data-a="reel">🪢 Вытянуть трос (всех снаружи — к шлюзу)</button></div>
   <p class="note">Порядок выхода: надеть скафандр с баллоном → закрыть внутреннюю дверь → открыть наружную. Обратно: закрыть наружную → откачать → открыть внутреннюю.</p>`;break;
  case'pump':h+=`<div class="row"><button data-a="pump" id="bpump">Насосы</button></div><p class="note">Откачивает только отсеки, где есть сливные решётки (трубы от этого насоса): ${d.serve.map(i=>esc(ROOMS[i].n)).join(', ')}. Из отсеков без решёток воду надо спустить через открытую дверь к соседнему отсеку с насосом.</p><div id="rlev"></div>`;break;
  case'o2':h+=`<div class="row"><button data-a="o2" id="bo2">Генератор</button><button data-a="vent" id="bvent">Вытяжка</button></div><p class="note">Воздух и вытяжка идут в отсеки через решётки вентиляции под потолком. Сломанная, перекрытая или залитая водой решётка не работает — такой отсек дышит только через открытые двери. Решётку перекрывают рукой (отрезать пожар от воздуха), чинят ключом. Вытяжка убирает дым (+6 ед. тока).</p><div id="rlev"></div>`;break;
  case'engine':h+=`<div class="gau"><span>Тяга</span><s><i id="gthr"></i></s><span class="num" id="vthr2"></span></div><p class="note">Изнашивается от работы. Чинится гаечным ключом.</p>`;break;
  case'turret':h+=`<p class="note"><b>${esc(S.turs[d.ti].n)}</b>. В лоток пульта кладут снаряды для этого орудия. Встав за пульт, можно переключаться и на другие орудия лодки (◀ ▶).</p><div class="gau"><span>Заряд</span><s><i id="gtch"></i></s><span class="num" id="vtch"></span></div><div class="gau"><span>Снарядов</span><s><i id="gam"></i></s><span class="num" id="vam"></span></div><button class="big" data-a="gun">Встать за орудие</button><div id="invb"></div>`;break;
  case'balA':case'balB':h+=ballastHTML();break;
  case'bilge':h+=`<div class="cg"><div class="cgl"><div class="bilv"><div class="vtank" id="vtk"><i></i><b id="vbil"></b><span class="mk80"></span></div><div class="bilc"><button class="big" data-a="dump" id="bdump">Сброс за борт</button><p class="note" id="bils"></p></div></div>
   <p class="note">Открой сливной клапан отсека — вода плавно стекает по трубам в цистерну. Когда цистерна наполнится, быстро сбрось её за борт (нужен ток). Клапан можно открыть и прямо на полу отсека (красный вентиль).</p></div>
   <div class="cgr"><div class="row"><button data-a="vall" data-v="1">Открыть все</button><button data-a="vall" data-v="0">Закрыть все</button></div><div class="vgrid">${ROOMS.map((r,i)=>r.bal?'':`<button class="vch" data-a="val" data-i="${i}"><span>${esc(r.n)}</span><s><b></b></s><em></em></button>`).join('')}</div></div></div>`;break;
  case'firectl':h+=`<p class="note">Старый центральный пульт: то же, что пульт орудия, только без лотка снарядов. Управление любым орудием, переключение ◀ ▶.</p><div id="fcl"></div><button class="big" data-a="fcgo">🎯 Управлять орудиями</button>`;break;
  case'magazine':h+=`<p class="note">Боекомплект кормит все орудия по трубам, когда в их пультах кончаются снаряды. Заполняй ящиками со склада боеприпасов (люк над арсеналом).</p><div class="gau"><span>Снарядов</span><s><i id="gmg"></i></s><span class="num" id="vmg"></span></div><div id="invb"></div>`;break;
  case'stove':{const fr=S.dev.find(q=>q.k==='fridge'),n=fr?fr.cont.items.reduce((a,q)=>a+(q.k==='ration'?q.n:0),0):0,m=fr?fr.cont.items.reduce((a,q)=>a+(q.k==='meal'?q.n:0),0):0;h+=`<div class="fjob"><img src="${ICONURL.meal}" alt=""><div><b>${d.job?'Готовится обед… '+Math.ceil(d.job.t)+' с':'Плита свободна'}</b><small>В холодильнике: пайков ${n}, обедов ${m}</small></div></div><button class="big" data-a="cook" ${d.job||n<1?'disabled':''}>🍲 Приготовить обед (1 паёк → 1 обед, сытость +100)</button><p class="note">Обед кладётся в холодильник. Работает от тока. Свободный член экипажа готовит сам, если пайков хватает.</p>`;break}
  case'fab':{const CAT=[['Медицина',['band','suture','plasma','abx','heat','splint','gel','anti','morph','adr','med']],['Снаряжение',['mask','jug','tank','ext','wire','brk','tgl','rel','tst','fuel','filter']],['Боеприпасы и топливо',['ammo','spear','rod']],['Из лома',['pipe']]];
   h+=`<div class="cg"><div class="cgl"><div class="fjob" id="fjobc"><img id="fji" alt=""><div><b id="fjob">Свободен</b><small id="fjt"></small><s><i id="gfab"></i></s></div></div><p class="note">Работает от тока (22 ед. во время работы). Готовое появляется в лотке.</p><div id="invb"></div></div>
   <div class="cgr">${CAT.map(([n,ks])=>`<div class="sec">${n}</div><div class="rgrid">${ks.map(k=>{const r=REC.find(q=>q[0]===k);return r?`<button class="rcp" data-a="fab" data-k="${k}"><img src="${ICONURL[k]}" alt=""><span>${esc(IT[k].s)}${r[1]>1?' ×'+r[1]:''}</span><small>${r[2]} с${r[3]?' · '+Object.entries(r[3]).map(([k,n])=>IT[k].s.toLowerCase()+' ×'+n).join(', '):''}</small></button>`:''}).join('')}</div>`).join('')}<div class="sec">Разобрать хлам (из лотка или рюкзака)</div><div class="rgrid">${Object.entries(DIS).map(([k,r])=>`<button class="rcp" data-a="fabdis" data-k="${k}"><img src="${ICONURL[k]}" alt=""><span>${esc(IT[k].s)}</span><small>${r.t} с → ${r.out.map(([o,n])=>IT[o].s.toLowerCase()+' ×'+n).join(', ')}</small></button>`).join('')}</div></div></div>`;break}
  case'purif':{const C=d.cont.items,f=C.find(q=>q.k==='filter'&&q.v>0),nw=C.reduce((a,q)=>a+(q.k==='water'?q.n:0),0),tk=Math.floor(d.tank||0),fl=purifFlask();h+=`<div class="fjob"><img src="${ICONURL.water}" alt=""><div><b>${!f?'Нет рабочего фильтра':d.work?'Опресняет… '+Math.ceil(30-d.pt)+' с':'Бак полон'}</b><small>Бак: ${tk}/${PTANK} · фильтр: ${f?Math.round(f.v)+'%':'—'} · бутылок в лотке: ${nw}</small></div></div><div class="row"><button class="big" data-a="pbot"${tk<1?' disabled':''}>🍶 Налить бутылку</button><button data-a="pfl"${tk<1||!fl?' disabled':''}>Наполнить флягу${fl?' ('+Math.round(fl.v*3/100)+'/3)':''}</button></div><p class="note">Опресняет забортную воду в бак: порция раз в 30 с, в баке до ${PTANK}. В лоток сам наливает только до 2 бутылок — остальное разливай вручную в бутылку или флягу. Фильтра хватает на 8 бутылок, потом он забит солью — замени (новые делает фабрикатор), забитый — в мусорку мастерской или сразу в фабрикатор на разборку. Работает от тока.</p><div id="invb"></div>`;break}
  case'trash':h+=`<p class="note">Сюда выбрасывают хлам: забитые фильтры, испорченные аккумуляторы и еду, обрезки труб, лом. Хлам можно разобрать в фабрикаторе рядом — на соль, металлолом и провод.</p><div id="invb"></div>`;break;
  case'rack':h+=`<div class="row"><button class="big" data-a="rackwear">🤿 Надеть скафандр со стенда</button><button data-a="rackhang">Повесить свой</button></div><p class="note">На стенде до 5 скафандров. У каждого свой фонарь на шлеме. Баллон — в заправщике рядом.</p><div id="invb"></div>`;break;
  default:if(d.cont)h+=`<div id="invb"></div>`}
 sh.innerHTML=h;conT=0;$('sheet').classList.toggle('navw',d.k==='nav');$('sheet').classList.toggle('wide',['nav','reactor','box','balA','balB','bilge','fab'].includes(d.k));
 // длинные подсказки — свёрнуты под «Как пользоваться»
 sh.querySelectorAll('p.note').forEach(n=>{if(n.id||n.textContent.length<90)return;const dt=document.createElement('details');dt.className='hlp';dt.innerHTML='<summary>Как пользоваться</summary>';n.replaceWith(dt);dt.appendChild(n)});
 const rs=$('rset');if(rs){rs.value=S.sub.set;rs.oninput=()=>{S.sub.set=+rs.value;S.sub.autoR=false}}
 const rr_=$('rrate');if(rr_){rr_.value=d.rate;rr_.oninput=()=>{d.rate=+rr_.value}}

 if($('tankRows'))tankBind();
 
 renderInv();updCon(true)}
$('sh').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,d=S.con,sub=S.sub;
 if(a==='x')return closeAll();if(HPC)return;
 if(a==='takeall'||a==='putall'){const c=cont();if(!c)return;let n=0;if(a==='takeall'){for(let i=c.items.length-1;i>=0;i--)if(give(S.P,c.items[i])){c.items.splice(i,1);n++}if(c.items.length)toast('Инвентарь полон');}
  else{S.P.bag.forEach((it,i)=>{if(it&&(!c.acc||c.acc.includes(it.k))&&c.items.length<c.n){c.items.push(it);S.P.bag[i]=null;n++}})}if(n)sfx('pick');invDirty=1;renderInv();return}
 if(a==='sosr'||a==='dockq'){commAct(a);setTimeout(()=>{const c=$('comm');if(c&&typeof commHTML==='function')c.innerHTML=commHTML()},1600);return}
 if(a==='reel'){const L=S.crew.filter(c=>c.out&&!c.dead);if(!L.length){toast('Снаружи никого нет');return}L.forEach(c=>c.reel=6);if(L.some(c=>!S.locks[c.lk||0]?.od.open))toast('Открой наружную дверь — тянем к шлюзу');else toast('Тянем трос!');sfx('stretch');return}
 if(a==='cook'){if(!ok(d)){toast('Плита без тока');return}if(cookStart()){toast('Обед готовится');openCon(d)}else toast('Нужен паёк в холодильнике');return}
 if(a==='pbot'){if(purifBottle(d)){sfx('fill');toast('Налил бутылку — она в лотке')}else toast((d.tank||0)<1?'Бак пуст':'Лоток полон');openCon(d);return}
 if(a==='pfl'){const fl=purifFlask();if(!fl){toast('Нет фляги в руках, на поясе или в рюкзаке');return}let n=0;while((d.tank||0)>=1&&fl.v<99){fl.v=Math.min(100,fl.v+100/3);d.tank--;n++}if(n){sfx('fill');toast('Фляга: '+Math.round(fl.v*3/100)+'/3')}else toast(fl.v>=99?'Фляга полна':'Бак пуст');invDirty=1;openCon(d);return}
 if(a==='rackwear'||a==='rackhang'){const p=S.P,c=d.cont;if(a==='rackwear'){if(p.suit){toast('Скафандр уже надет');return}if(!c.items.length){toast('Стенд пуст');return}let bi=0;c.items.forEach((q,i)=>{if((q.tank?q.tank.v:-1)>(c.items[bi].tank?c.items[bi].tank.v:-1))bi=i});p.suit=c.items.splice(bi,1)[0];sfx('pick');toast('Скафандр надет'+(p.suit.tank?' · баллон '+Math.round(p.suit.tank.v)+'%':' — без баллона!'))}
  else{if(!p.suit){toast('На тебе нет скафандра');return}if(p.suit.arm){toast('Боевой скафандр — в караульную');return}if(c.items.length>=c.n){toast('Стенд заполнен');return}c.items.push(p.suit);p.suit=null;sfx('pick');toast('Скафандр повешен на стенд')}invDirty=1;renderInv();return}
 if(a==='autoR')sub.autoR=!sub.autoR;
 if(a==='tr')sub.trimSet=+b.dataset.v;
 if(a==='bm0'||a==='bm1')tankMode(a==='bm1');
 if(a==='toTanks'&&S.tanks.length){openCon({k:'balA',bridge:true});return}
 if(a==='toNav'&&d.bridge)return openCon(S.D.nav);
 if(a==='undock'){closeAll();undock();if(!S.docked&&ok(d))enterHelm(d);return}
 if(a==='dump'){S.bilge.dump=!S.bilge.dump;if(S.bilge.dump&&S.bilge.w<=0){S.bilge.dump=false;toast('Цистерна пуста')}}
 if(a==='val'){const i=+b.dataset.i;S.bilge.val[i]=!S.bilge.val[i]}
 if(a==='vall')ROOMS.forEach((r,i)=>{if(!r.bal)S.bilge.val[i]=b.dataset.v==='1'});
 if(a==='fabdis'){if(d.job)toast('Фабрикатор занят');else{const k=b.dataset.k,r=DIS[k];if(!matTake(S.P,d,{[k]:1})){toast('Нужен '+IT[k].s.toLowerCase()+' — в лотке фабрикатора или в рюкзаке');return}d.job={k,n:1,t:0,T:r.t,out:r.out};toast('Разборка: '+IT[k].s);invDirty=1}}
 if(a==='fab'){if(d.job)toast('Фабрикатор занят');else{const r=REC.find(q=>q[0]===b.dataset.k);if(!matTake(S.P,d,r[3])){toast('Не хватает сырья: '+Object.entries(r[3]).map(([k,n])=>IT[k].s+' ×'+n).join(', '));return}d.job={k:r[0],n:r[1],t:0,T:r[2]};toast('Изготовление: '+IT[r[0]].s);invDirty=1}}
 if(a==='scram'){sub.set=0;sub.autoR=false;const r=$('rset');if(r)r.value=0}
 if(a==='main'){d.main=!d.main;d.offBot=null;sfx('switch');toast(d.n+': рубильник '+(d.main?'включён':'выключен'))}
 if(a==='clip'){tstClip(d,+b.dataset.w);openCon(d);return}
 if(a==='rew'){if(d.cond<=0){toast('Сначала восстанови корпус щита');return}if(boxDist(S.P,d.px,d.py)>40){toast('Подойди к щиту');return}rewire(S.P,d,+b.dataset.w);invDirty=1}
 if(a==='lid'){boxLidTap(d);return}
 if(a==='binfo'){BGI=!BGI;$('bguide').hidden=!BGI;const ib=document.querySelector('#sh .ib');if(ib)ib.classList.toggle('on',BGI);return}
 if(a==='drain')d.drain=!d.drain;
 if(a==='outer'){if(!ok(d)){toast('Пульт без питания');return}const L=lockOf(d),o=L.od;if(!o.open&&S.docked&&o!==S.doors[0]){toast('У причала выходи через главный шлюз');return}if(!o.open&&L.id&&L.id.open){toast('Сначала закрой внутреннюю дверь!');return}if(!setDoor(o,!o.open))toast('Проход занят')}
 if(a==='inner'){const L=lockOf(d),o=L.id;if(!o){toast('В шлюз не ведёт дверь');return}if(!o.open&&L.od.open){toast('Сначала закрой наружную дверь!');return}if(!setDoor(o,!o.open))toast('Проход занят')}
 if(a==='vent')d.vent=d.vent===false;
 if(a==='pump')d.on=!d.on;if(a==='o2')d.on=!d.on;
 if(a==='gun')enterGun();
 if(a==='fcgo'){S.con={ti:0,k:'turret',dev:S.turs[0].dev};const d0=S.turs[0].dev;closeAll();S.gi=0;S.gun=true;$('gun').hidden=false;document.body.classList.add('gm')}
 if(a==='helm')return enterHelm();
 updCon(true)});
function g(id,v,txt,col){const e=$(id);if(e){e.style.width=clamp(v,0,1)*100+'%';if(col)e.style.background=col}const t=$(id.replace(/^g/,'v'));if(t&&txt!==undefined)t.textContent=txt}
function updCon(force){const d=S.con;if(!d||$('sheet').hidden)return;const sub=S.sub;
 if(d.tool){g('gc',d.cond/100,Math.round(d.cond)+'%',d.cond<30?'#ff4f4f':d.cond<70?'#e0a940':'#4fd1c5');$('gcv').textContent=Math.round(d.cond)+'%';
  const pw=d.box===undefined||d.k==='box'?'':!powered(d)?' Нет тока — проверь '+(d.box>=0?S.boxes[d.box].n:'реактор')+'.':'';
  $('rh').textContent=(d.cond<100?'Ремонт: '+(d.tool==='e'?'отвёртка':'гаечный ключ')+' в руке + «Действие».':'Исправен.')+(d.k!=='box'&&subm(d)?' Затоплен!':'')+pw}
  {const rh=$('rh');if(rh)rh.hidden=rh.textContent==='Исправен.'}
 switch(d.k){
  case'nav':{const E=extParts();g('gprop',E.prop.hp/100,Math.round(E.prop.hp)+'%',E.prop.hp<50?'#ff4f4f':null);g('gsdome',E.sonar.hp/100,Math.round(E.sonar.hp)+'%',E.sonar.hp<50?'#ff4f4f':null)}
$('misl').innerHTML=S.mis.length?'<b>Задания:</b> '+S.mis.map(m=>esc(m.title)+(m.st==='ok'?' ✔':'')).join(' · '):'';{const v=$('vpitch');if(v){v.textContent=(sub.p*57.3).toFixed(1)+'°';v.style.color=Math.abs(sub.p)>.1?'#ff4f4f':''}}
   const bf=tankFraction();g('gbal',bf,Math.round(bf*100)+'%');
   [-1,0,1].forEach(v=>$('tr'+v).classList.toggle('on',(sub.trimSet||0)===v));break;
  case'reactor':{const mx=150;g('gout',sub.out/mx,Math.round(sub.out)+' / '+Math.round(sub.load));$('gload').style.left=clamp(sub.load/mx,0,1)*100+'%';
   g('gtemp',(sub.temp-30)/150,Math.round(sub.temp)+'°',sub.temp>110?'#ff4f4f':sub.temp>85?'#e0a940':'#4fd1c5');g('gpw',sub.pw,Math.round(sub.pw*100)+'%',sub.pw<.7?'#ff4f4f':'#4fd1c5');
   $('vset').textContent=Math.round(sub.set)+(sub.autoR?' (автоматика)':'');if(force)$('rset').value=sub.set;$('bautoR').classList.toggle('on',sub.autoR);break}
  case'box':{if(S.lid===d){boxInDraw(d);if(boxDist(S.P,d.px,d.py)>60){S.lid=null;closeAll();return}}const live=boxLive(d)&&S.sub.out>1,load=S.dev.filter(x=>x.box===d.i).reduce((a,x)=>a+x.need,0)+(d.lights||0);$('bmaint').textContent=d.main?'Рубильник ВКЛ':'Рубильник ВЫКЛ';$('bmain').classList.toggle('on',d.main);
   g('gbl',load/60,Math.round(load)+' ед.',load>45?'#ff9a3a':'#4fd1c5');
   $('bxs').innerHTML=d.hv?'<b style="color:#ff8a5a">Корпус щита под током — нет заземления! Не трогай голыми руками</b>':d.cond<=0?'<b style="color:#ff6b6b">Корпус щита сгорел!</b> Отвёртка + провод.':d.wet?'<b style="color:#ff6b6b">Щит в воде — короткое замыкание!</b>':live?'<span style="color:#ffcf6a">⚡ Под напряжением</span>':'<span style="color:#6effb0">Обесточен — работать безопасно</span>'+(d.main&&d.feed>=0&&!boxLive(S.boxes[d.feed])?' · <b style="color:#ff9a3a">нет питания от «'+S.boxes[d.feed].n+'»</b>':'');
   document.querySelectorAll('#lines .ln').forEach(e=>{const w=d.wires[+e.dataset.w];if(!w)return;const st=w.hp<=0?'#5a2a2a':w.hp<35?'#ff9a3a':w.hp<100?'#e0d040':'#6effb0';e.querySelector('.wc').style.background=st;const bb=e.querySelector('s b');bb.style.width=w.hp+'%';bb.style.background=st;e.querySelector('.rw').hidden=w.hp>=100;e.classList.toggle('dead',w.hp<=0);
    const ls=e.querySelector('.lst'),x=w.d>=0?S.dev[w.d]:null,on=wOn(w);if(ls){ls.textContent=!on||w.hp<=0?wState(w):x&&x.need>.6?Math.round(x.need)+' ед.':'подключён';ls.className='lst'+(on&&w.hp>0?' on':'')}});break}
  case'bat':g('gch',d.charge/100,Math.round(d.charge)+'%');$('vrate').textContent=d.rate;break;
  case'airlock':{const L=lockOf(d),fr=S.rs[L.r].w/ROOMS[L.r].vol,io=!!(L.id&&L.id.open);g('gaw',fr,Math.round(fr*100)+'%');$('bdrain').classList.toggle('on',d.drain);$('bouter').classList.toggle('on',L.od.open);$('binner').classList.toggle('on',io);
   $('bouter').textContent='Наружная: '+(L.od.open?'открыта':'закрыта');$('binner').textContent='Внутренняя: '+(io?'открыта':'закрыта');break}
  case'pump':case'o2':if(d.k==='o2'){$('bvent').classList.toggle('on',d.vent!==false);$('bvent').textContent='Вытяжка: '+(d.vent!==false?'ВКЛ':'ВЫКЛ')}$(d.k==='pump'?'bpump':'bo2').classList.toggle('on',d.on);$(d.k==='pump'?'bpump':'bo2').textContent=(d.k==='pump'?'Насосы: ':'Генератор: ')+(d.on?'ВКЛ':'ВЫКЛ');
   $('rlev').innerHTML=ROOMS.map((r,i)=>r.bal||(d.k==='pump'&&!d.serve.includes(i))?'':`<div class="gau"><span>${esc(r.n)}</span><s><i style="width:${d.k==='pump'?lvlT(i)/r.ht*100:S.rs[i].o2}%;background:${d.k==='pump'?'#4a9cff':S.rs[i].o2<30?'#ff4f4f':'#4fd1c5'}"></i></s><span class="num">${d.k==='pump'?Math.round(lvlT(i)/r.ht*100)+'% воды':Math.round(S.rs[i].o2)+'% O₂'}</span></div>`).join('');break;
  case'engine':g('gthr',Math.abs(sub.thr),Math.round(sub.thr*100)+'%');$('vthr2').textContent=Math.round(sub.thr*100)+'%';break;
  case'turret':{const tu=S.turs[d.ti];g('gtch',tu.ch,Math.round(tu.ch*100)+'%');g('gam',turRounds(tu)/20,turRounds(tu)+'');break}
  case'balA':case'balB':drawBallast();break;
  case'bilge':{const B=S.bilge,f=B.w/B.cap;$('vtk').querySelector('i').style.height=f*100+'%';$('vtk').classList.toggle('hi',f>.8);$('vbil').textContent=Math.round(f*100)+'%';
   $('bdump').classList.toggle('on',B.dump);$('bdump').textContent=B.dump?'Сбрасываю… (стоп)':'Сброс за борт';const nOpen=B.val.filter(Boolean).length;$('bils').textContent=(nOpen?'Открыто клапанов: '+nOpen:'Все клапаны закрыты')+(f>.8?' · цистерна почти полна!':'');
   document.querySelectorAll('.vch').forEach(e=>{const i=+e.dataset.i,lv=S.rs[i].w>.05?lvlT(i)/ROOMS[i].ht:0;e.classList.toggle('on',!!B.val[i]);e.classList.toggle('wet',lv>.02);e.querySelector('s b').style.width=lv*100+'%';e.querySelector('em').textContent=(B.val[i]?'открыт':'закрыт')+(lv>.02?' · '+Math.round(lv*100)+'%':'')});break}
  case'firectl':$('fcl').innerHTML=S.turs.map(tu=>`<div class="gau"><span>${esc(tu.n)} · ${TTYPE[tu.type].n}</span><s><i style="width:${tu.ch*100}%;background:#ffb84a"></i></s><span class="num">${turRounds(tu)} сн.</span></div>`).join('');break;
  case'magazine':g('gmg',magRounds()/100,magRounds()+'');break;
  case'fab':{const j=d.job;$('fjob').textContent=j?(j.out?'Разбирает: ':'')+IT[j.k].s+(j.n>1?' ×'+j.n:''):'Свободен — выбери рецепт';$('fjt').textContent=j?'осталось '+Math.max(0,Math.ceil(j.T-j.t))+' с'+(powered(d)?'':' · нет тока!'):'';g('gfab',j?j.t/j.T:0);
   const im=$('fji');if(j){if(im.dataset.k!==j.k){im.src=ICONURL[j.k];im.dataset.k=j.k}im.hidden=false}else im.hidden=true;$('fjobc').classList.toggle('on',!!j);
   document.querySelectorAll('.rcp').forEach(b=>{const me=!!j&&b.dataset.k===j.k&&(b.dataset.a==='fabdis')===!!j.out;b.disabled=!!j&&!me;b.classList.toggle('on',me)});break}}
}
/* рычаги и сонар */
// ===== сонар волнами: из центра расходится фронт звука; где он касается поверхности (скала, тварь, корпус) — вспыхивает эхо
// и медленно гаснет на «люминофоре». Тихие импульсы идут сами; пинг — громкая волна дальше и ярче (её слышат твари).
function sonHit(m,x,y){if(m.t==='lurk'&&hyp(m.vx||0,m.vy||0)<25)return{x,y,t:S.t,k:'rock'};return{x:m.x,y:m.y,t:S.t,k:m.t,r:MT[m.t].r,id:m.id||0}}
const SONC={levi:'255,80,80',jelly:'196,140,255',grab:'255,110,150',lurk:'150,230,170',mite:'255,214,120',in:'255,240,120'};
function sonBlip(g,q,px,py,sc,al){const k=q.k,col=SONC[k]||'255,184,74',r=(q.r||10)*sc*1.3+3;
 if(k==='mite'){g.fillStyle=`rgba(${col},${al})`;for(let i=0;i<7;i++){const a=i*2.4+q.t*3,d=(i%3+1)*r*.55;g.fillRect(px+Math.cos(a)*d-1.2,py+Math.sin(a)*d-1.2,2.4,2.4)}return}
 const gr=g.createRadialGradient(px,py,0,px,py,r*1.6);gr.addColorStop(0,`rgba(${col},${al})`);gr.addColorStop(.55,`rgba(${col},${al*.55})`);gr.addColorStop(1,`rgba(${col},0)`);
 g.fillStyle=gr;g.beginPath();g.arc(px,py,r*1.6,0,7);g.fill();
 if(k==='grab'){g.strokeStyle=`rgba(${col},${al*.8})`;g.lineWidth=1.5;g.beginPath();for(let i=0;i<5;i++){const a=i*1.26+.3;g.moveTo(px+Math.cos(a)*r,py+Math.sin(a)*r);g.lineTo(px+Math.cos(a+.3)*r*1.9,py+Math.sin(a+.3)*r*1.9)}g.stroke()}
 if(k==='levi'){g.strokeStyle=`rgba(${col},${al*.6})`;g.lineWidth=2;g.beginPath();g.arc(px,py,r*1.9,0,7);g.stroke()}
 g.fillStyle=`rgba(255,255,255,${al*.8})`;g.beginPath();g.arc(px,py,2,0,7);g.fill()}
// мягкая точка эха (рисуется один раз и штампуется)
let SDOT=null;function sonDot(){if(SDOT)return SDOT;const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d'),gr=g.createRadialGradient(12,12,0,12,12,12);
 gr.addColorStop(0,'rgba(235,255,225,1)');gr.addColorStop(.25,'rgba(150,255,190,.85)');gr.addColorStop(.6,'rgba(60,220,150,.25)');gr.addColorStop(1,'rgba(40,200,140,0)');g.fillStyle=gr;g.fillRect(0,0,24,24);return SDOT=c}
// источник сонара: {P:[] свежие эхо, W:[] волны, seq, lp:время последнего тихого импульса}
function sonSrc(k){S.son=S.son||{};return S.son[k]||(S.son[k]={P:[],W:[],seq:0,lp:-9,pd:0})}
function sonWave(src,ox,oy,rng,big,bearing=null){const N=big?640:480,d=new Float32Array(N).fill(40);
 if(bearing!=null)for(let i=0;i<N;i++)if(Math.cos(i/N*Math.PI*2-bearing)<Math.cos(SON_HALF))d[i]=-1;
 src.W.push({ox,oy,bearing,t0:S.t,rng,spd:rng/(big?1.7:1.25),N,d,big,hit:new Set()})}
// продвинуть волны: каждый луч шагает до текущего радиуса фронта; первая поверхность даёт эхо и гасит луч
function sonMarch(src,step,own){for(let wi=src.W.length-1;wi>=0;wi--){const w=src.W[wi],rad=Math.min(w.rng,(S.t-w.t0)*w.spd);
  for(let i=0;i<w.N;i++){let dd=w.d[i];if(dd<0||dd>=rad)continue;const a=i/w.N*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
   for(;dd<rad;dd+=step){const x=w.ox+ca*dd,y=w.oy+sa*dd;let hit=null;
    for(const m of S.mons){if(hyp(m.x-x,m.y-y)<MT[m.t].r+18){const calm=m.t==='lurk'&&hyp(m.vx||0,m.vy||0)<25;if(calm){hit='rock';break}hit='mon';if(!w.hit.has(m)){w.hit.add(m);const h=sonHit(m,x,y);
     if(src===S.son.n){
      const c=scanContact(src,m,true);if(!c)break;
      if(!c.known){h.k='unknown';h.r=10}
     }
     h.big=w.big;h.s=++src.seq;src.P.push(h);if(own)own(m,dd,ca)}break}}
    if(hit==='mon'){dd=-1;break}
    if(!hit&&src===S.son.h){const[lx,ly]=W2L(x,y);if(sdSub(lx,ly)<0)hit='sub'}
    if(!hit&&(y<tAt(S.ter.C,x)||y>tAt(S.ter.F,x)))hit='rock';
    if(hit){src.P.push({x,y,t:S.t,k:hit,a,f:1-dd/w.rng*.55,big:w.big,s:++src.seq});dd=-1;break}}
   w.d[i]=dd}
  if(rad>=w.rng)src.W.splice(wi,1)}
 const lim=S.t-6;let c=0;while(c<src.P.length&&src.P[c].t<lim)c++;if(c)src.P.splice(0,c)}
// экран: люминофор (буфер эха) сдвигается вместе с лодкой и гаснет; поверх — фронт волны, сетка, метки
function sonScreen(c,src,ox,oy,rng,opt){const g=c.getContext('2d'),w=c.width,R=w/2,sc=R/rng;if(c._sc!==sc){c._sc=sc;c._t=-9}g._k=Math.max(1,w/(c.clientWidth||w));
 let ph=c._ph;if(!ph||ph.width!==w){ph=c._ph=document.createElement('canvas');ph.width=ph.height=w;c._seq=src.seq;c._ox=ox;c._oy=oy;c._fx=0;c._fy=0}
 const pg=ph.getContext('2d'),dt=Math.min(.25,S.t-(c._t??S.t));if(S.t-(c._t??-9)>1.5||c._src!==src){pg.clearRect(0,0,w,w);c._seq=src.seq-src.P.filter(q=>S.t-q.t<.3).length;c._ox=ox;c._oy=oy;c._fx=c._fy=0}c._t=S.t;c._src=src;
 // сдвиг люминофора за лодкой (целыми пикселями, остаток копится — без размытия)
 c._fx+=(c._ox-ox)*sc;c._fy+=(c._oy-oy)*sc;c._ox=ox;c._oy=oy;const ix=Math.trunc(c._fx),iy=Math.trunc(c._fy);
 if(ix||iy){c._fx-=ix;c._fy-=iy;pg.globalCompositeOperation='copy';pg.drawImage(ph,ix,iy);pg.globalCompositeOperation='source-over'}
 if(dt>0){pg.globalCompositeOperation='destination-out';pg.fillStyle=`rgba(0,0,0,${1-Math.exp(-dt/1.9)})`;pg.fillRect(0,0,w,w);pg.globalCompositeOperation='source-over'}
 // новые эхо
 const dot=sonDot(),ds=Math.max(2.5,w/120);pg.globalCompositeOperation='lighter';
 for(const q of src.P){if(q.s<=c._seq)continue;const px=R+(q.x-ox)*sc,py=R+(q.y-oy)*sc;
  if(q.k==='rock'||q.k==='sub'){const al=q.f*(q.big?.9:.6)*(.45+Math.random()*.55),L=ds*(.8+Math.random()*.8),jx=(Math.random()-.5)*ds,jy=(Math.random()-.5)*ds*.8;pg.globalAlpha=al;pg.save();pg.translate(px+jx,py+jy);pg.rotate(q.a+Math.PI/2);
   if(q.k==='sub')pg.filter='hue-rotate(60deg)';pg.drawImage(dot,-L,-ds*.5,L*2,ds);
   if(Math.random()<.6){pg.globalAlpha=al*.4;pg.drawImage(dot,-ds*.6+(Math.random()-.5)*ds*2,ds*(.6+Math.random()*1.4),ds*1.2,ds*1.2)}pg.restore();pg.filter='none'}
  else{pg.globalAlpha=1;sonBlip(pg,q,px,py,sc,q.big?1:.85)}}
 pg.globalAlpha=1;pg.globalCompositeOperation='source-over';c._seq=src.seq;
 // фон, сетка
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,w);g.save();g.beginPath();g.arc(R,R,R-1,0,7);g.clip();
 const bg=g.createRadialGradient(R,R,0,R,R,R);bg.addColorStop(0,'#0b3e39');bg.addColorStop(.75,'#042522');bg.addColorStop(1,'#010f13');g.fillStyle=bg;g.fillRect(0,0,w,w);
 g.strokeStyle='rgba(110,255,205,.20)';g.lineWidth=1;for(let k=1;k<=4;k++){g.beginPath();g.arc(R,R,R*k/4,0,7);g.stroke()}
 g.beginPath();g.moveTo(R*.12,R);g.lineTo(w-R*.12,R);g.moveTo(R,R*.12);g.lineTo(R,w-R*.12);g.stroke();
 g.fillStyle='rgba(110,255,205,.67)';g.font=`600 ${Math.round(Math.max(w/34,9*g._k))}px Inter`;g.textAlign='left';for(let k=1;k<=3;k++)g.fillText(Math.round(rng*k/4/16)+'м',R+3,R-R*k/4-3);
 g.strokeStyle='rgba(110,255,176,.28)';for(let k=0;k<72;k++){const a=k*Math.PI/36,l=k%6?5:11;g.beginPath();g.moveTo(R+Math.cos(a)*(R-2),R+Math.sin(a)*(R-2));g.lineTo(R+Math.cos(a)*(R-2-l),R+Math.sin(a)*(R-2-l));g.stroke()}
 // люминофор
 g.globalCompositeOperation='lighter';g.drawImage(ph,0,0);g.globalCompositeOperation='source-over';
 // фронты волн
 for(const wv of src.W){const rr=Math.min(wv.rng,(S.t-wv.t0)*wv.spd)*sc,px=R+(wv.ox-ox)*sc,py=R+(wv.oy-oy)*sc,fa=1-rr/(wv.rng*sc),bw=wv.big?R*.16:R*.09;
  g.save();if(wv.bearing!=null){g.beginPath();g.moveTo(px,py);g.arc(px,py,rr+3,wv.bearing-SON_HALF,wv.bearing+SON_HALF);g.closePath();g.clip()}
  if(rr>bw){const gr=g.createRadialGradient(px,py,rr-bw,px,py,rr);gr.addColorStop(0,'rgba(110,255,176,0)');gr.addColorStop(1,`rgba(110,255,176,${(wv.big?.22:.09)*fa})`);g.fillStyle=gr;g.beginPath();g.arc(px,py,rr,0,7);g.arc(px,py,rr-bw,0,7,true);g.fill()}
  g.strokeStyle=`rgba(190,255,215,${(wv.big?.9:.4)*fa})`;g.lineWidth=wv.big?2.5:1.2;g.beginPath();g.arc(px,py,rr,0,7);g.stroke();g.restore()}
 g._lb=[];if(opt&&opt.over)opt.over(g,R,sc);
 // зерно и стекло
 if(!SNOISE){SNOISE=document.createElement('canvas');SNOISE.width=SNOISE.height=128;const ng=SNOISE.getContext('2d'),id=ng.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=v*.5;id.data[i+1]=v;id.data[i+2]=v*.7;id.data[i+3]=Math.random()<.5?40:0}ng.putImageData(id,0,0)}
 g.globalAlpha=c.id==="son2"?.32+sonarNoise()*.77:.35;g.fillStyle=g.createPattern(SNOISE,'repeat');g.save();g.translate(Math.random()*128,Math.random()*128);g.fillRect(-128,-128,w+256,w+256);g.restore();g.globalAlpha=1;
 const vg=g.createRadialGradient(R,R,R*.6,R,R,R);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,10,6,.75)');g.fillStyle=vg;g.fillRect(0,0,w,w);
 if(c.id==='son2')helmVector(g,R);
 g.restore();g.strokeStyle='rgba(110,255,176,.35)';g.lineWidth=2;g.beginPath();g.arc(R,R,R-1.5,0,7);g.stroke()}
let SNOISE=null;
// метка за краем: стрелка на ободе и подпись с расстоянием
function sonMark(g,R,sc,dx,dy,col,lab,rng){const d=hyp(dx,dy),inR=d*sc<R-16,q=inR?1:(R-16)/(d*sc),px=R+dx*sc*q,py=R+dy*sc*q,fs=Math.round(Math.max(R/16,10*(g._k||1)));
 g.fillStyle=col;g.strokeStyle=col;g.globalAlpha=.7+.3*Math.sin(S.t*5);
 if(inR){g.beginPath();g.arc(px,py,R/40+3,0,7);g.fill()}else{const a=Math.atan2(dy,dx);g.save();g.translate(px,py);g.rotate(a);g.beginPath();g.moveTo(10,0);g.lineTo(-6,-8);g.lineTo(-6,8);g.closePath();g.fill();g.restore()}
 g.globalAlpha=1;if(g.canvas.id==="son2")return;g.font=`700 ${fs}px Inter`;const t=lab+(d>rng*.95?' '+Math.round(d/16)+'м':''),tw=g.measureText(t).width;let tx=clamp(px,tw/2+R*.18,2*R-tw/2-R*.18),ty=py+(py<R?fs+12:-12);
 const LB=g._lb||(g._lb=[]),dir=py<R?1:-1;
 // Оставляем текст внутри круглой шкалы. Если места нет, остаётся указатель.
 for(let n=0;n<=8;n++){
  if(n===8)return;
  const dy=Math.abs(ty-fs/2-R)+fs*.65,half=Math.sqrt(Math.max(0,(R*.95)**2-dy**2))-tw/2;
  if(half>0){
   tx=clamp(px,R-half,R+half);
   if(!LB.some(b=>Math.abs(b[0]-tx)<(b[2]+tw)/2+4&&Math.abs(b[1]-ty)<(b[3]||fs+4)))break
  }
  ty+=dir*(fs+5)
 }
 LB.push([tx,ty,tw]);
 g.fillStyle='rgba(0,16,10,.7)';g.fillRect(tx-tw/2-4,ty-fs+1,tw+8,fs+5);g.fillStyle=col;g.textAlign='center';g.fillText(t,tx,ty)}
function sonRange(){return 2600*(1+.3*UP('sonar'))*(.4+.6*extParts().sonar.hp/100)}
function sonarCast(rng){const src=sonSrc('n'),sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;if(src.lt===S.t)return src;src.lt=S.t;
 helmScan(src,cx,cy,rng);
 sonMarch(src,36);S.sonP=src.P;return src}
const SONZ=[.5,.75,1,1.35];
// силуэт лодки для сонара — по сетке корпуса (любая форма, когда появится редактор), кэш по сетке
let SUBSIL=null;function subSil(){if(SUBSIL&&SUBSIL.g===S.grid)return SUBSIL.c;const k=4,top=2,c=document.createElement('canvas');c.width=(GW+2)*k;c.height=(GH+top)*k;const g=c.getContext('2d'),G=S.grid;
 const on=(x,y)=>y>=0&&y<GH&&x>=0&&x<GW&&G[y][x]!==0;
 g.fillStyle='rgba(200,255,230,.22)';for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(on(x,y))g.fillRect(x*k,(y+top)*k,k,k);
 g.fillStyle='rgba(215,255,235,.95)';for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(on(x,y)&&(!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1)))g.fillRect(x*k,(y+top)*k,k,k);
 // рубка (та же, что в форме столкновений)
 if(!S.shape)g.fillRect(18*k,0,5*k,top*k);
 SUBSIL={g:S.grid,c,k,top};return c}
function drawSubSil(g,R,sc){const sub=S.sub,c=subSil(),q=SUBSIL,s=T/q.k*sc;g.save();g.translate(R,R);g.rotate(sub.p);g.imageSmoothingEnabled=true;g.drawImage(c,-SCX*sc,(-SCY-q.top*T)*sc,c.width*s,c.height*s);
 // повреждения: вода в отсеках, пожар, твари внутри, пробоины и помятая обшивка
 {const P=(x,y)=>[(x-SCX)*sc,(y-SCY)*sc],bl=Math.sin(S.t*7)>0;
  ROOMS.forEach((r,i)=>{const rs=S.rs[i];if(!rs)return;const lv=Math.min(1,lvlT(i)/r.ht);
   if(lv>.03){const[a,b]=P(r.L,r.floor-lv*r.ht*T),[c,d]=P(r.R,r.floor);g.fillStyle=r.bal?'rgba(70,140,255,.35)':'rgba(70,150,255,.6)';g.fillRect(a,b,c-a,d-b)}
   if(rs.fire>.05){const[a,b]=P(r.L,r.top),[c,d]=P(r.R,r.floor);g.fillStyle=`rgba(255,${120+60*Math.sin(S.t*9+i)|0},40,${.35+.35*rs.fire})`;g.fillRect(a,b,c-a,d-b)}});
  for(const m of S.inside||[])if(m.hp>0&&!m.rm&&m.x!==undefined){const[a,b]=P(m.x,m.y);g.fillStyle=bl?'#ff4040':'#ff9090';g.beginPath();g.arc(a,b,Math.max(2,R*.018),0,7);g.fill()}
  for(const h of S.hull||[]){if(h.hp>=60)continue;const[a,b]=P((h.x+.5)*T,(h.y+.5)*T),br=h.hp<=0;if(br&&!bl)continue;g.fillStyle=br?'#ff3030':'rgba(255,190,60,.8)';const z=Math.max(br?3:2,T*sc*(br?1:.6));g.fillRect(a-z/2,b-z/2,z,z)}}
 // орудия: где стоят и куда смотрят сейчас; занятое — ярче, стреляющее — вспыхивает
 for(const tu of S.turs||[]){const x=(tu.lx-SCX)*sc,y=(tu.ly-SCY)*sc,L=Math.max(10,R*.09),on=!!tu.man,fire=tu.trig&&tu.bcd>-.1;
  // сектор обстрела — бледный веер, сама пушка — купол со стволом
  const col=fire?'255,242,176':'255,198,90',bs=Math.max(4,R*.028);
  if(tu.c!=null&&tu.hw){g.fillStyle=`rgba(${col},${on?.1:.05})`;g.beginPath();g.moveTo(x,y);g.arc(x,y,L*1.8,tu.c-tu.hw,tu.c+tu.hw);g.closePath();g.fill()}
  g.strokeStyle=`rgba(${col},${on?1:.7})`;g.lineWidth=Math.max(2,bs*.55);g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(tu.a)*bs*2.4,y+Math.sin(tu.a)*bs*2.4);g.stroke();g.lineCap='butt';
  g.fillStyle='#14232a';g.beginPath();g.arc(x,y,bs,0,7);g.fill();g.lineWidth=1.5;g.stroke();if(on){g.fillStyle=`rgba(${col},1)`;g.beginPath();g.arc(x,y,bs*.4,0,7);g.fill()}
  if(fire){g.fillStyle='rgba(255,242,176,.9)';g.beginPath();g.arc(x+Math.cos(tu.a)*bs*2.8,y+Math.sin(tu.a)*bs*2.8,bs*.6,0,7);g.fill()}}
 g.restore()}
function drawSonar(cc){const c=cc||$('son');if(!c)return;const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY,rng=sonRange(),on=ok(S.helmNav||S.D.nav),vr=rng*SONZ[S.sonZ??2];
 if(!on){const g=c.getContext('2d'),w=c.width,R=w/2;g.setTransform(1,0,0,1,0,0);g.fillStyle='#021c14';g.fillRect(0,0,w,w);g.fillStyle='#5a1a1a';g.font='700 28px Oswald';g.textAlign='center';g.fillText('НЕТ ПИТАНИЯ',R,R);c._t=-9;return}
 const src=sonarCast(rng);
 sonScreen(c,src,cx,cy,vr,{over:(g,R,sc)=>{
  mineSonar(g,R,cx,cy,sc,1.4);anomSonar(g,R,cx,cy,sc);sosSonar(g,R,cx,cy,sc,vr);
  drawSubSil(g,R,sc);
  g._lb=[[R,R+R*.03,SCX*sc*2,SCY*sc+R*.06]];
  scanOverlay(g,R,sc,src,cx,cy);
  sonMark(g,R,sc,S.L-cx,0,'#ffe9a8','станция',vr);

  // курс: куда сейчас идёт лодка
  const sp=hyp(sub.vx,sub.vy);if(sp>8){const L=Math.min(R*.5,sp*sc*6);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(R,R);g.lineTo(R+sub.vx/sp*L,R+sub.vy/sp*L);g.stroke();g.setLineDash([])}}})}

// сигналы SOS личных маяков: мигают на сонаре; аномалия рядом с маяком или с сонаром глушит их
function sosSonar(g,R,cx,cy,sc,rng,skip){if(typeof anomNear==='function'&&anomNear(cx)>.2)return;const on=(S.t%1.4)<.8;
 for(const c of S.crew){if(c.dead||c===skip||!sosOf(c))continue;const[wx,wy]=L2W(c.x,c.y-30);if(typeof anomNear==='function'&&anomNear(wx)>.2)continue;
  const dx=wx-cx,dy=wy-cy;if(on){const d=hyp(dx,dy),q=d*sc<R-16?1:(R-16)/(d*sc),px=R+dx*sc*q,py=R+dy*sc*q;g.strokeStyle='rgba(255,90,74,.85)';g.lineWidth=2*(g._k||1);g.beginPath();g.arc(px,py,(6+((S.t*2)%1)*10)*(g._k||1),0,7);g.stroke();sonMark(g,R,sc,dx,dy,'#ff5a4a','SOS · '+c.name,rng)}}}
/* ----- ручной сонар водолаза: те же волны, ближе; видит и корпус своей лодки ----- */
const HSR=950;
function hsBeep(m,d,ca){if(S.t-(S.hsB||0)<.22)return;S.hsB=S.t;const big={levi:3,grab:1.8,jelly:1.6,lurk:1.4,spine:1,crawl:.9,dart:.8,mite:.4}[m.t]||1;tone('sine',2300/Math.sqrt(big),2200/Math.sqrt(big),.07+big*.03,.035,.02+d/2400,false,ca*.6)}
function handSonar(){const c=$('hsn'),p=S&&S.P;const on=p&&state==='play'&&!p.dead&&!S.onSt&&!S.view&&!S.helm&&!S.gun&&inHands(p,'hsonar');if(!c)return;c.hidden=!on;if(!on)return;
 if(!p.out){const g=c.getContext('2d'),w=c.width,R=w/2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,w);g.fillStyle='#021c14';g.beginPath();g.arc(R,R,R-1,0,7);g.fill();g.fillStyle='#6effb088';g.font='700 20px Oswald';g.textAlign='center';g.fillText('КОРПУС ГЛУШИТ',R,R-6);g.font='16px Inter';g.fillText('работает снаружи',R,R+18);c._t=-9;return}
 const[ox,oy]=L2W(p.x,p.y-30),src=sonSrc('h');
 if(S.t-src.lp>1.6){src.lp=S.t;sonWave(src,ox,oy,HSR,false)}
 if(S.hsPing&&S.hsPing!==src.pd){src.pd=S.hsPing;src.lp=S.t;sonWave(src,ox,oy,HSR*1.3,true)}
 sonMarch(src,24,hsBeep);
 for(const m of S.mines||[])if(!m.dead&&hyp(m.x-ox,m.y-oy)<HSR){m.kt=S.t;m.known=1}
 sonScreen(c,src,ox,oy,HSR,{over:(g,R,sc)=>{mineSonar(g,R,ox,oy,sc,1.2);anomSonar(g,R,ox,oy,sc);sosSonar(g,R,ox,oy,sc,HSR,p);
  const dx=S.sub.x+SCX-ox,dy=S.sub.y+SCY-oy;if(hyp(dx,dy)*sc>R-10)sonMark(g,R,sc,dx,dy,'#bfe6ff','лодка',0);
  g.fillStyle='#e6f4f1';g.beginPath();g.arc(R,R,3.5,0,7);g.fill()}})}

/* ----- орудия ----- */
function enterGun(){const d=S.con;if(!ok(d))toast('Пульт орудия не работает');closeAll();S.gi=d.ti;S.gun=true;$('gun').hidden=false;S.turs[S.gi].aim=null;document.body.classList.add('gm')}
function exitGun(){if(S.gi>=0)S.turs[S.gi].trig=false;S.gun=false;$('gun').hidden=true;document.body.classList.remove('gm')}
const fireB=$('fire');
fireB.addEventListener('pointerdown',e=>{e.preventDefault();if(S.gun)S.turs[S.gi].trig=true;fireB.classList.add('hold')});
const fu=()=>{if(S&&S.gi>=0)S.turs[S.gi].trig=false;fireB.classList.remove('hold')};fireB.addEventListener('pointerup',fu);fireB.addEventListener('pointercancel',fu);fireB.addEventListener('pointerleave',fu);
$('gx').addEventListener('click',exitGun);
// джойстик прицела орудия: направление от ствола; стреляет только «Огонь»
{const gs=$('gstk'),kn=gs.querySelector('i');let gid=null;
 const mv=e=>{const r=gs.getBoundingClientRect(),R=r.width/2,cx=r.left+R,cy=r.top+R;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),m=R*.72;if(l>m){dx*=m/l;dy*=m/l}kn.style.transform=`translate(${dx}px,${dy}px)`;
  if(!S||!S.gun)return;const tu=S.turs[S.gi];if(l>8)tu.aimT=[tu.pos[0]+dx/Math.hypot(dx,dy)*700,tu.pos[1]+dy/Math.hypot(dx,dy)*700];const edge=l>=m*.96;gs.classList.toggle('edge',edge);tu.stk=false};// стреляет только кнопка «Огонь», без автострельбы
 gs.addEventListener('pointerdown',e=>{e.preventDefault();gid=e.pointerId;gs.setPointerCapture(gid);mv(e)});
 gs.addEventListener('pointermove',e=>{if(e.pointerId===gid)mv(e)});
 const up=e=>{if(e.pointerId!==gid)return;gid=null;kn.style.transform='';gs.classList.remove('edge')};
 gs.addEventListener('pointerup',up);gs.addEventListener('pointercancel',up)}
// схема лодки в режиме орудия: силуэт, сектора всех орудий, это орудие — зелёное, твари — красные
function gunMap(){const c=$('gmap');if(!c||!S||!S.gun)return;const g=c.getContext('2d'),w=c.width,h=c.height,tu=S.turs[S.gi],t=S.t;
 g.clearRect(0,0,w,h);g.fillStyle='#03140e';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,255,176,.08)';g.lineWidth=1;for(let x=0;x<w;x+=20){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 const sc=w*.42/(HB.hx*2),cx=w/2,cy=h/2,L=(x,y)=>[cx+(x-HB.cx)*sc,cy+(y-HB.cy)*sc];
 for(const q of S.turs){const[gx,gy]=L(q.lx,q.ly),me=q===tu;g.fillStyle=me?'rgba(110,255,176,.16)':'rgba(110,255,176,.04)';g.beginPath();g.moveTo(gx,gy);g.arc(gx,gy,me?h*.62:h*.3,q.c-q.hw,q.c+q.hw);g.closePath();g.fill()}
 const[ox,oy]=L(HB.cx-HB.hx,HB.cy-HB.hy);g.strokeStyle='#6effb0';g.lineWidth=1.5;g.beginPath();g.roundRect(ox,oy,HB.hx*2*sc,HB.hy*2*sc,HB.r*sc);g.stroke();
 {const[a,b]=L(18*T,-32);g.strokeRect(a,b,5*T*sc,32*sc)}
 g.fillStyle='rgba(110,255,176,.55)';g.font='600 13px Inter';g.fillText('СХЕМА ОРУДИЙ',8,17);
 for(const m of S.mons){if(m.dead||m.hp<=0)continue;const[lx,ly]=W2L(m.x,m.y);let[px,py]=L(lx,ly);const out=px<4||px>w-4||py<4||py>h-4;if(out&&hyp(lx-HB.cx,ly-HB.cy)>4000)continue;px=clamp(px,4,w-4);py=clamp(py,4,h-4);
  const arc=inArc(tu,m.x,m.y);g.fillStyle=arc?'#ff4a4a':'#a83434';g.globalAlpha=.65+.35*Math.sin(t*6+m.x);g.beginPath();g.arc(px,py,m.t==='levi'?8:arc?5:3.6,0,7);g.fill();g.globalAlpha=1}
 for(const q of S.turs){const[gx,gy]=L(q.lx,q.ly),me=q===tu;if(!me){g.fillStyle=q.man?'#3fa070':'#2a4a3a';g.beginPath();g.arc(gx,gy,4,0,7);g.fill();continue}
  g.strokeStyle='#ffb84a';g.lineWidth=2;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+Math.cos(q.a)*h*.6,gy+Math.sin(q.a)*h*.6);g.stroke();
  g.fillStyle='#6effb0';g.shadowColor='#6effb0';g.shadowBlur=10;g.beginPath();g.arc(gx,gy,6.5+Math.sin(t*5),0,7);g.fill();g.shadowBlur=0}
 const n=turRounds(tu);g.fillStyle='#ffb84a';g.font='700 15px Oswald,Inter';g.textAlign='right';g.fillText(n+' СН.',w-8,h-8);g.textAlign='left';
 g.fillStyle='rgba(110,255,176,.04)';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1)}
function swTur(dv){const o=S.turs[S.gi];o.trig=false;o.man=null;S.gi=(S.gi+dv+S.turs.length)%S.turs.length;const n=S.turs[S.gi];n.aimT=null;n.aim=null;toast(n.n)}
$('gprev').addEventListener('click',()=>swTur(-1));$('gnext').addEventListener('click',()=>swTur(1));
function s2w(x,y){return[(x-W/2)/cam.z+cam.x,(y-H/2)/cam.z+cam.y]}
function turnBilgeValve(i){
 S.bilge.val[i]=!S.bilge.val[i];
 sfx('click');
 toast('Сливной клапан '+(S.bilge.val[i]?'открыт':'закрыт'));
}
function tapWallFixture(p,lx,ly){
 const r=ROOMS[p.room];
 if(p.dead||p.uncon||p.out||S.onSt||!r)return false;
 if(hoseTap(p,lx,ly))return true;
 if(p.room===EXT_STAND_ROOM&&hasFactoryProps(p.room)){
  const [x,y]=extStandPos(r);
  if(Math.abs(lx-x)<13&&Math.abs(ly-y)<19){
   if(boxDist(p,x,y)<38)useExtStand(p);
   else toast('Подойди ближе','far');
   return true;
  }
 }
 if(!r.bal){
  const [x,y]=bilgeValvePos(p.room,r);
  if(Math.abs(lx-x)<14&&Math.abs(ly-y)<14){
   if(boxDist(p,x,y)<38)turnBilgeValve(p.room);
   else toast('Подойди ближе','far');
   return true;
  }
 }
 return false;
}
cv.addEventListener('pointerdown',e=>{if(!S||state!=='play')return;
 if(S.gun){cv.setPointerCapture(e.pointerId);S.turs[S.gi].aimT=s2w(e.clientX,e.clientY);if(e.pointerType==='mouse'&&e.button===0)S.turs[S.gi].trig=true;return}// мышь: левая кнопка — огонь
 const[wx,wy]=s2w(e.clientX,e.clientY),[lx,ly]=W2L(wx,wy);
 if(tapWallFixture(S.P,lx,ly))return;
 if(e.pointerType!=='mouse'){HOVL=[lx,ly];const tt=targets()[0];if(tt&&tt.o&&hovIn(tt.o)){tt.f();invDirty=1;HOVL=null;return}HOVL=null}
 for(const c of S.crew)if(c.bot&&!c.pris&&!c.dead&&!c.out&&Math.abs(c.x-lx)<16&&ly<c.y+4&&ly>c.y-52){const sx=e.clientX,sy=e.clientY;clearTimeout(lpT);lpC=c;lpT=setTimeout(()=>{lpT=null;openRadial(c,sx,sy)},380);return}
 const p=S.P,it=held(p);
 if(it&&(it.k==='weld'||it.k==='ext'||it.k==='hose'||it.k==='shotgun'&&!p.out||FA[it.k]&&!p.out||it.k==='harp'&&!p.out)&&!p.uncon&&!onDoor(lx,ly)){cv.setPointerCapture(e.pointerId);aimPid=e.pointerId;p.aim=[lx,ly];p.aimHold=true;p.act=true;p.face=Math.sign(lx-p.x)||p.face;return}
 worldTap(lx,ly)});
let aimPid=null,lpT=null,lpC=null;
cv.addEventListener('pointerup',e=>{if(lpT){clearTimeout(lpT);lpT=null;if(lpC)openRadial(lpC,e.clientX,e.clientY,true)}});
const RAD=[['follow','🚶','За мной'],['hold','✋','Стой тут'],['weld','🔥','Варить'],['fix','🔧','Чинить'],['fire','🧯','Тушить'],['pump','💧','Откачка'],['heal','✚','Лечить'],['fight','⚔','В бой'],['suit','🤿','Скафандр'],['','↺','По роли']];
// Круговое меню приказов: короткое нажатие на члена экипажа открывает его, долгое — выбор протяжкой.
function openRadial(c,x,y,tap){TUTF.rad=1;closeAll();const r=$('radial');r.dataset.c=c.id;r.dataset.t=tap?'1':'';r.dataset.at=performance.now();const R=Math.min(104,innerHeight*.3,innerWidth*.3),cx=clamp(x,R+38,innerWidth-R-38),cy=clamp(y,R+38,innerHeight-R-38),col=ROLES[c.role].c;
 r.innerHTML=`<div class="rr" style="left:${cx}px;top:${cy}px;width:${R*2+70}px;height:${R*2+70}px;border-color:${col}55"></div>`+RAD.map(([k,ic,n],i)=>{const a=-Math.PI/2+i*Math.PI*2/RAD.length;return`<button data-o="${k}" style="left:${cx+Math.cos(a)*R}px;top:${cy+Math.sin(a)*R}px" class="${(c.order||'')===k?'on':''}"><i>${ic}</i>${n}</button>`}).join('')+
 `<button class="rc" data-o="hp" style="left:${cx}px;top:${cy}px;border-color:${col}"><b>${esc(c.name)}</b><small>${esc(ROLES[c.role].n)}</small><span>❤ осмотр</span></button><div class="rs" style="left:${cx}px;top:${cy+R+44}px">${esc(c.st||'')}</div>`;r.hidden=false;try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}
function radialPick(o){const c=S.crew.find(q=>q.id===+$('radial').dataset.c);$('radial').hidden=true;if(!c)return;if(o==='hp'){if(c.out!==S.P.out||hyp(c.x-S.P.x,c.y-S.P.y)>90){toast('Подойди ближе, чтобы осмотреть');return}openHealth(c);return}c.order=o||null;c.task=null;if(o==='hold'){c.holdR=S.P.room;c.holdX=S.P.x}say(c,{'':'Понял, по роли',follow:'Иду за тобой',hold:'Стою',weld:'Иду варить',fix:'Займусь ремонтом',fire:'Тушу!',heal:'Буду лечить',fight:'К бою!',pump:'Откачаю',suit:'Надеваю скафандр'}[o])}
document.addEventListener('pointerup',e=>{const r=$('radial');if(r.hidden)return;if(performance.now()-(+r.dataset.at||0)<250)return;const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest('#radial button');
 if(b&&b.dataset.o==='hp'&&!r.dataset.t){r.dataset.t='1';return}if(b)radialPick(b.dataset.o);else r.dataset.t='1'});
document.addEventListener('pointerdown',e=>{const r=$('radial');if(!r.hidden&&!e.target.closest('#radial'))r.hidden=true},true);
function onDoor(lx,ly){return S.doors.some(d=>lx>d.x*T-(d.v?6:2)&&lx<(d.x+1)*T+(d.v?6:2)&&ly>d.y0*T-(d.v?2:10)&&ly<(d.y1+1)*T+(d.v?2:10))}
function aimEnd(e){if(e.pointerId!==aimPid||!S)return;aimPid=null;const p=S.P;p.aimHold=false;p.aim=null;if(!actB.classList.contains('hold'))p.act=false}
cv.addEventListener('pointerup',aimEnd);cv.addEventListener('pointercancel',aimEnd);
const gunUp=e=>{if(S&&S.gun&&e.pointerType==='mouse'&&S.gi>=0&&!fireB.classList.contains('hold')&&!keys.KeyF)S.turs[S.gi].trig=false};cv.addEventListener('pointerup',gunUp);cv.addEventListener('pointercancel',gunUp);
function worldTap(lx,ly){const p=S.P;if(p.dead||p.uncon)return;const far=()=>toast('Подойди ближе','far');
 const reach=(x,y)=>p.out?hyp(L2W(p.x,p.y-20)[0]-L2W(x,y)[0],L2W(p.x,p.y-20)[1]-L2W(x,y)[1])<110:boxDist(p,x,y)<70;
 for(const d of S.doors){const x0=d.x*T-(d.v?10:4),x1=(d.x+1)*T+(d.v?10:4),y0=d.y0*T-(d.v?4:12),y1=(d.y1+1)*T+(d.v?4:12);
  if(lx>x0&&lx<x1&&ly>y0&&ly<y1){if(p.out&&!d.outer)return;if(!p.out&&d.outer&&p.room!==d.a)return far();if(!d.open&&d.outer&&S.docked&&d!==S.doors[0]){toast('У причала выходи через главный шлюз');return}if(!reach((d.x+.5)*T,(d.y0+d.y1+1)/2*T))return far();
   if(!d.open&&!canOpen(p,d)){askOpen(d);return}if(!setDoor(d,!d.open))toast('Проход занят — закрыть нельзя');return}}
 if(p.out)return;
 for(const d of S.dev)if(Math.abs(lx-d.px)<22&&ly<d.py+4&&ly>d.py-64){if(d.r!==p.room||!reach(d.px,d.py-24))return far();return openCon(d)}
 for(const b of S.boxes)if(Math.abs(lx-b.px)<16&&Math.abs(ly-b.py)<20){if(b.r!==p.room||!reach(b.px,b.py))return far();return openCon(b)}
 for(const it of S.items)if(hyp(lx-it.x,ly-it.y+9)<16){if(!reach(it.x,it.y-6))return far();if(give(p,it.it)){S.items.splice(S.items.indexOf(it),1);invDirty=1;toast('Взято: '+IT[it.it.k].s)}else toast('Инвентарь полон');return}}
cv.addEventListener('pointermove',e=>{if(!S)return;if(S.gun&&(e.pointerType==='mouse'||cv.hasPointerCapture(e.pointerId)))S.turs[S.gi].aimT=s2w(e.clientX,e.clientY);// мышь ведёт прицел всё время
 if(e.pointerId===aimPid&&S.P.aimHold){const[wx,wy]=s2w(e.clientX,e.clientY),q=W2L(wx,wy);S.P.aim=q;S.P.face=Math.sign(q[0]-S.P.x)||S.P.face;if(held(S.P)&&held(S.P).k==='harp')S.P.act=true}});

/* ----- приказы ----- */
const ORDS=[[null,'По роли'],['follow','За мной'],['hold','Стой здесь'],['weld','Заваривать'],['fix','Чинить'],['fire','Тушить'],['heal','Лечить'],['fight','В бой'],['pump','Откачка и двери'],['suit','Надеть скафандр']];
function affHTML(c){return affList(c)}
function openOrd(c){closeAll();const o=$('ord');o.dataset.c=c.id;const af=affHTML(c);const xl=c.xp?Object.entries({w:'Сварка',r:'Ремонт',e:'Электрика',m:'Медицина',g:'Стрельба',f:'Бой'}).map(([k,n])=>{const l=lvOf(c,k);return l?n+' '+'★'.repeat(l):''}).filter(Boolean).join(' · '):'';o.innerHTML=`<h3>${esc(c.name)} · ${ROLES[c.role].n}</h3><p class="note">${esc(c.st||'')}${xl?'<br>'+xl:''}</p><p class="note" style="opacity:.6">Совет: долгое нажатие на бота — быстрое меню приказов</p>`+`<button data-o="hp">❤ Осмотреть и лечить</button>`+ORDS.map(([k,n])=>`<button data-o="${k||''}" class="${(c.order||null)===k?'on':''}">${n}</button>`).join('')+`<button data-o="x">Закрыть</button>`;o.hidden=false}
$('ord').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const o=b.dataset.o;if(o==='hp'){const c=S.crew.find(q=>q.id===+$('ord').dataset.c);if(c){if(c.out!==S.P.out||hyp(c.x-S.P.x,c.y-S.P.y)>90){toast('Подойди ближе, чтобы осмотреть');return}openHealth(c)}return}if(o!=='x'){const c=S.crew.find(q=>q.id===+$('ord').dataset.c);c.order=o||null;c.task=null;if(o==='hold'){c.holdR=S.P.room;c.holdX=S.P.x}
 say(c,{'':'Понял, по роли',follow:'Иду за тобой',hold:'Стою',weld:'Иду варить',fix:'Займусь ремонтом',fire:'Тушу!',heal:'Буду лечить',fight:'К бою!',pump:'Откачаю',suit:'Надеваю скафандр'}[o])}
 $('ord').hidden=true});
$('crew').addEventListener('click',e=>{const b=e.target.closest('.cm');if(!b||!S)return;const c=S.crew.find(q=>q.id===+b.dataset.c);if(c&&c.bot&&!c.dead)openRadial(c,innerWidth/2,innerHeight/2,true)});

function goFS(){const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;const fail=()=>{const m='Это окно не даёт включить полный экран. Открой ссылку в Chrome/Safari и нажми «На весь экран» или «Добавить на главный экран».';if(S&&state==='play')toast(m);else alert_(m)};
 if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 if(!rq)return fail();try{const pr=rq.call(el,{navigationUI:'hide'});const lk=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{})}catch(e){}};if(pr&&pr.then)pr.then(lk).catch(fail);else lk()}catch(e){fail()}}
function alert_(m){$('md').textContent=m}
$('fs').addEventListener('click',goFS);
// пауза: меню во время рейса — продолжить или выйти в главное меню (рейс сохраняется)
// пауза: полупрозрачное меню поверх игры, мир стоит
// настройки в меню паузы
// размер интерфейса и режим управления (настройки паузы)
const UIZ={s:.85,m:1,l:1.2,xl:1.4};
function applyUI(){const z=UIZ[SET.ui]||1;for(const id of['radio','me','hpbtn','top','crew','crewt','toast','hot','tut'])if($(id))$(id).style.zoom=z===1?'':z;
 const pc=SET.ctl==='pc'||(SET.ctl==='auto'&&matchMedia('(pointer:fine)').matches&&!('ontouchstart' in window));document.body.classList.toggle('pcm',pc)}
applyUI();
function setUI(){applyUI();for(const sg of document.querySelectorAll('#pzset .seg'))for(const b of sg.children)b.classList.toggle('on',SET[sg.dataset.k]===b.dataset.v);
 for(const r of document.querySelectorAll('#pzset input[type=range]'))r.value=Math.round(SET[r.dataset.k]*100);document.querySelector('#pzset input[data-k=fps]').checked=!!SET.fps}
$('pzs').addEventListener('click',()=>{const p=$('pzset');p.hidden=!p.hidden;document.querySelector('.pzb').classList.toggle('wide',!p.hidden);if(!p.hidden)setUI()});
for(const sg of document.querySelectorAll('#pzset .seg'))sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SET[sg.dataset.k]=b.dataset.v;if(sg.dataset.k==='q'){if(b.dataset.v==='auto'){QCAP=QTOP;localStorage.removeItem(QKEY)}fit()}setSave();setUI()});
for(const r of document.querySelectorAll('#pzset input[type=range]'))r.addEventListener('input',()=>{SET[r.dataset.k]=r.value/100;setVol();setSave()});
document.querySelector('#pzset input[data-k=fps]').addEventListener('change',e=>{SET.fps=e.target.checked;if(!SET.fps)$('fpsc').hidden=true;setSave()});
function openPause(){if(!S||state!=='play')return;closeAll();paused=true;$('pzn').textContent=S.docked?'Ты на станции — всё сохранено. Из главного меню можно вернуться сюда.':'Рейс сохранится — его можно продолжить из главного меню.';const dk=!!(S.docked&&!S.onSt&&typeof ST!=='undefined'&&ST);$('pzmap').hidden=!dk;$('pzshop').hidden=!dk||!!ST.dead;if(typeof towUI==='function')towUI();$('pause').hidden=false}
function resumeGame(){$('pause').hidden=true;paused=false;last=performance.now()}
$('pz').addEventListener('click',openPause);
$('pzl').addEventListener('click',()=>{const info=['Бездна — журнал событий',new Date().toString(),navigator.userAgent,'Экран: '+innerWidth+'x'+innerHeight,S?('Рейс: t='+Math.round(S.t)+' путь='+Math.round((S.sub.x+SCX)/Math.max(1,S.L)*100)+'% вода='+Math.round(floodFrac()*100)+'% у причала='+!!S.docked):'',''];
 const b=new Blob([info.concat(GLOG).join('\n')],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='abyss-log-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)});
{const el=$('radio');if(localStorage.getItem('abyss-radio')==='min')el.classList.add('min');
 el.addEventListener('click',e=>{if(e.target.closest('.rx')){el.classList.add('min');el.classList.remove('big');localStorage.setItem('abyss-radio','min')}
  else if(el.classList.contains('min')){el.classList.remove('min');localStorage.removeItem('abyss-radio')}
  else el.classList.toggle('big');if(S)radioUI(el)})}
$('tut').addEventListener('click',e=>{if(e.target.dataset.tut==='skip'&&SAVE){SAVE.tut=-1;store();$('tut').hidden=true}});
$('pzc').addEventListener('click',resumeGame);$('pzmap').addEventListener('click',()=>{resumeGame();openMap()});$('pzshop').addEventListener('click',()=>{resumeGame();if(ST&&!ST.dead)stationPanel(nodeSvc(curNode()).includes('shop')?'shop':'mis')});$('pause').addEventListener('click',e=>{if(e.target.id==='pause')resumeGame()});
$('pzm').addEventListener('click',()=>{$('pause').hidden=true;paused=false;if(typeof snapRun==='function'&&S&&!S.docked)snapRun();if(S&&S.docked&&typeof leaveStation==='function')leaveStation();if(typeof showMenu==='function')showMenu()});
const sndB=()=>{$('snd').textContent=sndOn?'🔊':'🔇'};$('snd').addEventListener('click',()=>{audioInit();setSnd(!sndOn);sndB()});sndB();
$('hpbtn').addEventListener('click',()=>{if(S&&state==='play')openHealth(S.P)});
$('crewt').addEventListener('click',()=>{const on=document.body.classList.toggle('nocrew');$('crewt').textContent=on?'Экипаж ▸':'Экипаж ▾'});
if(innerHeight<500&&innerWidth>innerHeight){document.body.classList.add('nocrew');$('crewt').textContent='Экипаж ▸'}$('fs2').addEventListener('click',goFS);
/* ----- меню здоровья ----- */
let HPC=null,HPP='',hpT=0,hpLast='',hpDrug='',hpList=false,hpTrend=[];
function openHealth(c){
 closeAll();HPC=c;HPP=hpFindings(c).find(r=>r.part)?.part||'';hpDrug='';hpList=false;hpLast='';hpTrend=[];
 const sheet=$('sheet');sheet.hidden=false;sheet.classList.add('healthSheet');sheet.classList.toggle('opaqueScan',!!SET.scanSolid);sheet.scrollTop=0;
 $('sh').innerHTML='<div id="hpb"></div>';renderHealth()
}
// Координаты в пикселях scan.webp. Парные зоны зеркальны относительно середины.
const SCAN={
 head:[444,117,0,160,94,'300,0 587,0 540,260 347,260'],
 torso:[444,404,0,260,150,'347,260 540,260 591,295 604,510 570,548 317,548 283,510 296,295'],
 abd:[444,618,0,275,116,'317,548 570,548 601,697 286,697'],
 pel:[444,764,0,305,110,'286,697 601,697 630,818 444,883 257,818'],
 rua:[236,459,17,133,184,'128,292 296,295 283,510 240,605 100,560'],
 ra:[154,680,24,119,171,'100,560 240,605 137,814 40,778'],
 rh:[78,865,20,114,106,'40,778 137,814 153,994 0,994 0,801'],
 rt:[339,997,3,179,254,'257,818 444,883 444,1174 184,1174'],
 rl:[308,1354,7,145,239,'184,1174 444,1174 405,1555 186,1555'],
 rf:[281,1651,6,132,129,'186,1555 405,1555 405,1774 150,1774']
};
function scanZone(k){
 if(SCAN[k])return SCAN[k];
 const [x,y,a,w,h,p]=SCAN['r'+k.slice(1)];
 return [887-x,y,-a,w,h,p.replace(/(\d+),/g,(_,n)=>887-n+',')]
}
function scanPortrait(c){
 // Положение глаз и шеи выровнено по исходному скану. У портретов разные поля.
 const k=crewFaceIndex(c,false),x=[26,416,832][k%3],y=[0,414,830][Math.floor(k/3)];
 return `<svg x="312" y="0" width="264" height="252" viewBox="${x} ${y} 405 404" overflow="hidden" preserveAspectRatio="none"><image href="assets/painted/injuries/heads.webp" width="1254" height="1254"/></svg>`
}
function healthFigure(c,rows){
 const img='assets/painted/injuries/scan.webp';
 const model=`<image href="${img}" width="887" height="1774" clip-path="url(#neckLine)"/>${scanPortrait(c)}`;
 let cuts='',tints='',marks='',hits='';
 for(const [k,name] of LIMBS){
  const [x,y,a,w,h,points]=scanZone(k),l=c.lb[k],root=ROOT_PART[k],base=c.lb[root];
  const removed=BODY_GROUPS[root].indexOf(k)<base.lost;
  if(removed&&!base.imp)cuts+='<polygon points="'+points+'" fill="black"/>';
  const tone=removed&&base.imp?'#77aeff':l.bl?'#ff361f':l.fr&&!l.sp?'#ffb10c':l.bu>2?'#ff741f':l.w>2&&l.bd<=0?'#fe7958':'';
  if(tone)tints+=`<defs><radialGradient id="inj-${k}"><stop stop-color="${tone}" stop-opacity=".7"/><stop offset="1" stop-color="${tone}" stop-opacity=".1"/></radialGradient></defs><polygon points="${points}" fill="url(#inj-${k})"/>`;
  const target=removed&&!base.imp?root:k;
  hits+=`<polygon class="bodyTarget" points="${points}" data-p="${target}" role="button" aria-label="${LN[target]}" aria-pressed="${HPP===target}" tabindex="0"/>`;
  if(removed&&!base.imp&&root!==k)continue;
  const [cx,cy]=removed&&!base.imp?base.lost===3?scanZone(BODY_GROUPS[root][2]).slice(0,2).map((v,i)=>i?v-98:v):[x,y-110]:[x,y];
  const wrap=(key,height,dy)=>`<image href="assets/painted/injuries/${key}.webp" x="${-w*.54}" y="${dy-height/2}" width="${w*1.08}" height="${height}" preserveAspectRatio="none"/>`;
  marks+=`<g transform="translate(${cx} ${cy}) rotate(${a})">
   ${l.fr&&!l.sp?'<path d="M-48 28L-6 -9L-13 10L41 -33L-2 23L3 5Z" fill="#432712" stroke="#432712" stroke-width="3"/>':''}
   ${l.bl?'<path d="M-26 51Q-14 -9 26 -50L6 8Z" fill="#700a0c" stroke="#ff9c86" stroke-width="4"/>':''}
   ${l.sp?wrap('splint',h,0):''}
   ${l.bd>0?wrap('bandage',Math.min(h*.74,w*.91),k==='head'?-47:l.sp?h*.24:0):''}
   ${HPP===k?`<path transform="scale(${w/100} ${h/100})" d="M-55 -27V-55H-29 M29 -55H55V-27 M55 27V55H29 M-29 55H-55V27" stroke="#fff5d7" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>`:''}</g>`
 }
 const labels=[];
 for(const k of [HPP,...rows.map(r=>r.part)]){
  if(!k||labels.some(l=>l.k===k))continue;
  const [x,y]=scanZone(k),right=x>=444,row=rows.find(r=>r.part===k);
  if(labels.some(l=>l.right===right))continue;
  const top=y<1040?clamp(y/17.74-20,10,18):clamp(y/17.74+12,69,86);
  labels.push({k,x,y,right,top,row})
 }
 return `<div class="scanPane"><button data-background aria-label="Затемнить фон отсека" aria-pressed="${!!SET.scanSolid}">${SET.scanSolid?'Показать отсек':'Затемнить'}</button><svg class="scanBody" viewBox="0 0 887 1774" aria-label="Выбор зоны травмы">
 <defs><clipPath id="neckLine"><rect y="230" width="887" height="1544"/></clipPath><mask id="scanLoss"><rect width="887" height="1774" fill="white"/>${cuts}</mask><mask id="scanSkin" style="mask-type:alpha">${model}</mask></defs>
 <g mask="url(#scanLoss)">${model}<g mask="url(#scanSkin)">${tints}</g></g>${marks}${hits}</svg>
 ${labels.map(({k,x,y,right,top,row})=>`<button class="scanLabel" data-p="${k}" style="${right?'right':'left'}:1%;top:${top}%;--tone:${row?.priority>=75?'#ff8071':row?.priority>30?'#fbbf53':'#8cddcf'}">${k===HPP&&row?'<span>'+LN[k]+'</span>':''}${row?.label||LN[k]}</button>`).join('')}</div>`
}
function hpState(c){if(c.dead)return['Погиб','bad'];if(critical(c))return[arrested(c)?'Остановка сердца':'Критическое состояние','bad'];if(c.uncon)return['Без сознания','bad'];const w=Math.max(...LIMBS.map(([k])=>partSev(c.lb[k]))),bl=LIMBS.some(([k])=>c.lb[k].bl>0);
 if(c.hp<35||c.aff.blood<55)return['Тяжёлое состояние','bad'];if(bl)return['Кровотечение','warn'];if(c.hp<75||w>30)return['Ранен','warn'];return['Стабилен','ok']}
function hpFindings(c){
 const rows=[],a=c.aff;
 function add(part,label,priority,...meds){rows.push({part,label,priority,meds})}
 if(c.dead)return rows;
 if(c.uncon&&!critical(c))add('','Без сознания',94,'adr','med');
 for(const [part] of LIMBS){
  const l=c.lb[part];
  if(l.lost&&!l.imp&&l.bl>0)add(part,'Кровотечение из культи · потеря: '+LOSTN[part][l.lost],100,'tourn','band');
  else if(l.bl>0)add(part,'Кровотечение',80,'band');
  if(l.fr)add(part,l.sp?'Шина наложена':'Перелом',l.sp?10:65,...(l.sp?[]:['splint']));
  if(l.bu>2)add(part,'Ожог',l.bu>40?62:38,'gel');
  if(l.w>2||l.bd>0)add(part,l.bd>0?'Перевязано':l.w>40?'Глубокая рана':'Рана',l.w>40?60:25,
   ...(l.w>40?['suture','med']:l.bl>0?['med']:['band','med']));
  if(l.lost&&!l.imp&&!l.bl)add(part,'Потеря: '+LOSTN[part][l.lost],35,'implant');
  if(l.imp)add(part,'Протез · '+LOSTN[part][l.lost],5)
 }
 if(needs(c,'plasma'))add('','Кровопотеря '+Math.round(100-a.blood)+'%',a.blood<55?88:50,'plasma');
 if(needs(c,'hemo'))add('','Сильное кровотечение',84,'hemo');
 if(needs(c,'anti'))add('',(a.zom||0)>4?'Заражение':'Отравление',76,'anti');
 if(needs(c,'abx'))add('','Инфекция',55,'abx');
 if(needs(c,'heat'))add('','Переохлаждение',45,'heat');
 if(a.conc>30)add('','Сотрясение',45);
 if(needs(c,'morph'))add('','Боль',30,'morph');
 if(!c.uncon&&c.hp<85)add('','Снижено здоровье',22,'med');
 return rows.sort((a,b)=>b.priority-a.priority)
}
function hpApplicable(c,k,part){
 return MEDG[k]||!part?needs(c,k):partNeed(c.lb[part],k)>0
}
function hpInReach(c){
 const p=S.P;
 return c===p||c.out===p.out&&(c.out||c.room===p.room)&&hyp(c.x-p.x,c.y-p.y)<=80
}
// Выноски строятся после раскладки, в том числе при повороте телефона.
function scanLeaders(){
 const svg=document.querySelector('#hpb .scanBody');if(!HPC||!svg||!svg.getScreenCTM())return;
 const matrix=svg.getScreenCTM().inverse();
 svg.querySelectorAll('.scanLead').forEach(n=>n.remove());
 for(const tag of document.querySelectorAll('#hpb .scanLabel')){
  const [x,y]=scanZone(tag.dataset.p),box=tag.getBoundingClientRect(),dir=x>=444?1:-1;
  const end=new DOMPoint(dir>0?box.left+8:box.right-8,box.top+box.height/2).matrixTransform(matrix);
  const line=document.createElementNS(svg.namespaceURI,'path');
  line.setAttribute('class','scanLead');
  line.setAttribute('d',`M${x+dir*25} ${y} L${x+(end.x-x)*.68} ${end.y} H${end.x}`);
  svg.appendChild(line)
 }
}
window.addEventListener('resize',()=>{if(HPC)requestAnimationFrame(scanLeaders)});
const HP_ACTION={band:'Наложить бинт',splint:'Наложить шину',suture:'Зашить рану',plasma:'Перелить плазму',tourn:'Наложить жгут',implant:'Установить протез',gel:'Нанести гель',med:'Применить аптечку'};
// ЭКГ — индикатор игрового состояния. 2,5 с на экран, 120 отсчётов в секунду.
// История сохраняется при смене зоны и перерисовке инвентаря.
let hpTrace=null;
function hpRhythm(c){
 const blood=clamp(Math.round(c.aff.blood),0,100),hp=clamp(Math.round(c.hp),0,100),ox=clamp(Math.round(c.ox),0,100);
 const weak=critical(c);
 const pulse=c.dead||arrested(c)?0:weak?Math.round(38+(c.aff.critical-ARREST_LEFT)*6+10*Math.sin(c.aff.critical*3)):Math.round(72+(100-blood)*.8+(100-hp)*.32+(100-ox)*.2);
 const gain=(c.uncon ? .55 : 1)*(.55+.45*Math.min(blood,ox)/100);
 const color=c.dead?'#98aaa9':c.uncon||blood<30||ox<25?'#ff7367':blood<70||pulse>=110||bleedSum(c)>0?'#ffc363':'#73ffce';
 return {pulse,gain,color}
}
function hpSample(phase){
 const wave=(center,width)=>Math.max(0,1-Math.abs(phase-center)/width);
 return 5*wave(.13,.075)-6*wave(.26,.035)+38*wave(.32,.043)-17*wave(.38,.045)+10*wave(.61,.135)
}
function advanceTrace(trace,r,n){
 let beat=false;
 for(let i=0;i<n;i++){
  const before=trace.phase;
  trace.phase=(before+r.pulse/7200)%1;
  if(before<.32&&trace.phase>=.32)beat=true;
  trace.samples[trace.cursor]=r.pulse?Math.round(49-r.gain*hpSample(trace.phase)):49;
  trace.cursor=(trace.cursor+1)%300
 }
 return beat
}
function tickECG(dt){
 const r=hpRhythm(HPC);
 if(!hpTrace){
  hpTrace={samples:new Uint8Array(300),phase:0,cursor:0,rest:0,dead:!!HPC.dead};
  advanceTrace(hpTrace,r,300)
 }
 const t=hpTrace;
 if(HPC.dead&&!t.dead)playECGSound(true);
 t.dead=!!HPC.dead;
 t.rest+=dt*120;
 if(dt&&t.rest<4)return;
 const n=Math.floor(t.rest);t.rest-=n;
 if(advanceTrace(t,r,n))playECGSound(false);
 const svg=document.querySelector('#hpb .ecg');if(!svg)return;
 let d='M0 '+t.samples[t.cursor];
 for(let i=1;i<300;i++)d+='L'+i+' '+t.samples[(t.cursor+i)%300];
 svg.querySelector('path').setAttribute('d',d);
 svg.querySelector('circle').setAttribute('cy',t.samples[(t.cursor+299)%300]);
 svg.style.color=r.color;
 const counter=svg.nextElementSibling;
 counter.querySelector('b').textContent=r.pulse;
 counter.querySelector('i').style.transform='scale('+(1+(r.pulse ? .24 : 0)*Math.max(0,1-Math.abs(t.phase-.32)/.16))+')'
}
function hpMonitor(c,blood){
 const ox=clamp(Math.round(c.ox),0,100),hp=clamp(Math.round(c.hp),0,100);
 const {pulse}=hpRhythm(c);
 if(!hpTrend.length||S.t-hpTrend.at(-1)[0]>=.48)hpTrend.push([S.t,blood]);
 if(hpTrend.length>50)hpTrend.shift();
 const meter=(name,value,color)=>`<div class="scanMeter" style="--ink:${color}"><div>${name}<b>${value}%</b></div><i style="width:${value}%"></i></div>`;
 return `<aside class="scanVitals"><strong>${esc(ROLES[c.role]?.n||c.name)}</strong>
 <svg viewBox="0 0 300 85" preserveAspectRatio="none" class="ecg" aria-label="Кардиограмма"><path stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" fill="none"/><circle cx="298" r="3.5" fill="currentColor"/></svg>
 <div class="scanPulse"><i>♥</i> <b>${pulse}</b> уд/мин</div>
 ${meter('Кислород',ox,'#70e8c8')}${meter('Объём крови',blood,'#ff7768')}${meter('Здоровье',hp,'#c5e7c0')}
 <div class="scanStatus">${c.dead?'Погиб':critical(c)?(arrested(c)?'Нет пульса':'Критично'):c.uncon?'Без сознания':'✓ В сознании'}</div>
 <svg viewBox="0 0 300 84" class="bloodTrend"><text x="6" y="16" fill="#b3d1ce" font-size="12">Объём крови · 25 с</text><polyline stroke="#ff7768" stroke-width="2" fill="none" points="${hpTrend.map(([t,v])=>[298-(S.t-t)*11.8,81-v*.57]).join(' ')}"/><circle cx="297" cy="${81-blood*.57}" fill="#ff7768" r="3"/></svg>
 </aside>`
}
function renderHealth(){
 drawHealthPanel();if(HPC)tickECG(0)
}
function kitArt(k){return `<img src="${ICONURL[k]}" alt="">`}
function rescuePanel(c){
 const actor=S.P,unit=defibUnit(actor),shock=arrested(c),mine=c.rescuer===actor.id;
 const who=S.crew.find(o=>o.id===c.rescuer);
 const reason=actor.dead||actor.uncon?'Жди помощи':!hpInReach(c)?'Подойди к пациенту':!canAid(actor,c)?'Помощь недоступна':'';
 const charge=allInv(actor).filter(it=>it?.k==='defib').reduce((a,it)=>a+Math.floor(it.v/50),0);
 return `<section class="emergency">
  <strong>${shock?'Остановка сердца':'Критическое состояние'}</strong>
  <span>${reason|| (c.cpr?'СЛР · '+esc(who?.name||'экипаж'):shock&&!unit?'Нет заряда · доступна СЛР':shock?'СЛР или разряд':'Пульс нестабилен')}</span>
  <button data-cpr style="--done:${(c.cpr||0)/CPR_TIME*100}%" ${reason||c.cpr&&!mine?'disabled':''}>${mine?'Прервать СЛР':c.cpr?'Идёт СЛР':'Начать СЛР'}</button>
  <button data-shock ${reason||!shock||!unit?'disabled':''}>${kitArt('defib')}Разряд · ${charge}</button>
 </section>`
}
function drawHealthPanel(){
 const c=HPC,el=$('hpb');if(!c||!el)return;
 if(HPP&&missingPart(c,HPP))HPP=ROOT_PART[HPP];
 const rows=hpFindings(c),counts={};
 for(const it of [...S.P.belt,...S.P.bag,S.P.lh])if(it&&MEDK.includes(it.k))counts[it.k]=(counts[it.k]||0)+(it.n||1);
 const local=rows.filter(r=>r.part===HPP).flatMap(r=>r.meds),global=rows.filter(r=>!r.part).flatMap(r=>r.meds);
 const available=k=>hpApplicable(c,k,MEDG[k]?'':HPP);
 counts.defib=allInv(S.P).filter(it=>it?.k==='defib').reduce((n,it)=>n+Math.floor(it.v/50),0);
 const keys=[...MEDK,'defib'].sort((a,b)=>Number(!!counts[b])-Number(!!counts[a]));
 const suggested=HPP?local:global;
 const drug=hpDrug||suggested.find(k=>counts[k]&&available(k))||suggested.find(available);
 const part=MEDG[drug]?'':HPP;
 const reason=c.dead||S.P.dead||S.P.uncon?'Лечение недоступно':!hpInReach(c)?'Подойди ближе':!canAid(S.P,c)?'Помощь недоступна':!drug?(HPP&&!local.some(available)?'Выбери зону':'Выбери препарат'):!counts[drug]?'Нет в сумке':!available(drug)?'Не требуется':drug==='implant'&&lvOf(S.P,'m')<3?'Нужен хирург':'';
 const slot=k=>`<button ${k==='defib'?'data-defib':'data-drug="'+k+'"'} class="${counts[k]?'stocked':'empty'}" aria-pressed="${!critical(c)&&drug===k}" title="${esc(IT[k].n)}" aria-label="${esc(IT[k].n)} ×${counts[k]||0}">${kitArt(k)}<em>${esc(IT[k].s)}</em><span>×${counts[k]||0}</span></button>`;
 const list=rows.map(({part,label,meds})=>`<button data-p="${part}" data-choice="${meds.find(k=>counts[k]&&hpApplicable(c,k,part))||meds[0]||''}">${part?LN[part]+' · ':''}${label}</button>`).join('');
 const monitor=hpMonitor(c,Math.round(c.aff.blood));
 const markup=`<header>✚　МЕДОТСЕК <span>${esc(c.name)}　 /　${hpState(c)[0]}</span><button data-a="x" aria-label="Закрыть">✕</button></header>
 <aside class="scanVitals"></aside>${healthFigure(c,rows)}
 <aside class="scanBag"><div class="scanTitle"><b>Медсумка</b><button data-list>${hpList?'Назад':'Осмотр · '+rows.length}</button><button data-a="x" aria-label="Закрыть">✕</button></div>
 <div class="scanSlots${hpList?' findings':''}">${hpList?(list||'Травм нет'):keys.map(slot).join('')}</div>
 ${critical(c)?rescuePanel(c):`<button class="scanApply" data-mk="${drug||''}" data-part="${part}" ${reason||hpList?'disabled':''}>${hpList?'Выбери травму':reason||HP_ACTION[drug]||'Применить · '+esc(IT[drug].s)}</button>`}</aside>`;
 if(markup===hpLast){
  const next=document.createElement('template');next.innerHTML=monitor;
  const vitals=el.querySelector('.scanVitals'),pos=vitals.scrollTop;
  vitals.replaceWith(next.content);el.querySelector('.scanVitals').scrollTop=pos;return
 }
 const old=el.querySelector('.scanSlots'),scroll=old?.scrollTop||0,focus=document.activeElement;
 const attr=['data-p','data-drug','data-mk','data-list','data-a'].find(a=>focus?.hasAttribute(a));
 hpLast=markup;el.innerHTML=markup;el.querySelector('.scanVitals').outerHTML=monitor;
 requestAnimationFrame(scanLeaders);
 const slots=el.querySelector('.scanSlots');
 if(old?.className===slots.className)slots.scrollTop=scroll;
 if(!hpList&&!hpDrug&&!critical(c)&&drug){
  const selected=slots.querySelector('[aria-pressed=true]');
  if(selected&&(!old||!old.querySelector('[data-drug="'+drug+'"][aria-pressed=true]')))slots.scrollTop=Math.max(0,selected.offsetTop+selected.offsetHeight-slots.clientHeight)
 }
 if(attr&&focus&&el!==focus&&old?.className===slots.className)el.querySelector('['+attr+'="'+focus.getAttribute(attr)+'"]')?.focus({preventScroll:true})
}
function selectHealth(p){
 HPP=p.dataset.p;hpDrug=p.dataset.choice||'';hpList=false;renderHealth();
 const slots=$('hpb').querySelector('.scanSlots'),selected=slots.querySelector('[aria-pressed=true]');
 slots.scrollTop=selected?Math.max(0,selected.offsetTop+selected.offsetHeight-slots.clientHeight):0
}
$('sh').addEventListener('click',e=>{
 if(!HPC)return;
 if(e.target.closest('[data-background]')){
  SET.scanSolid=!SET.scanSolid;setSave();$('sheet').classList.toggle('opaqueScan',SET.scanSolid);renderHealth();return
 }
 if(e.target.closest('[data-defib]')){toast('Дефибриллятор · '+(defibUnit(S.P)?'разряд при остановке сердца':'нужен заряженный прибор'));return}
 if(critical(HPC)&&e.target.closest('.emergency')){
  if(e.target.closest('[data-cpr]')){
   if(HPC.rescuer===S.P.id)cancelCPR(HPC);else startCPR(S.P,HPC)
  }else if(e.target.closest('[data-shock]'))revivePatient(S.P,HPC,true);
  renderHealth();return
 }
 if(e.target.closest('[data-list]')){hpList=!hpList;renderHealth();return}
 const p=e.target.closest('[data-p]');if(p){selectHealth(p);return}
 const slot=e.target.closest('[data-drug]');if(slot){hpDrug=slot.dataset.drug;if(critical(HPC))toast(IT[hpDrug].n+' · сначала восстанови пульс');renderHealth();return}
 const button=e.target.closest('[data-mk]');
 if(!button||button.disabled)return;
 const {mk:k,part}=button.dataset,c=HPC;
 if(critical(c)||!canAid(S.P,c)||!hpApplicable(c,k,part)||k==='implant'&&lvOf(S.P,'m')<3){renderHealth();return}
 if(!takeOne(S.P,k))return;
 applyMed(S.P,c,k,part||null);invDirty=1;hpDrug='';renderHealth()
});
$('sh').addEventListener('keydown',e=>{
 const zone=e.target.closest('.bodyTarget');
 if(zone&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectHealth(zone)}
});
function closeAll(){if(HPC?.cpr&&HPC.rescuer===S?.P?.id)cancelCPR(HPC);stopECGSound();HPC=null;hpTrace=null;$('sheet').classList.remove('wide','navw','healthSheet','opaqueScan');if($('radial'))$('radial').hidden=true;['sheet','info','ord'].forEach(i=>$(i).hidden=true);if(S){S.con=null;if(S.helm)exitHelm();if(S.gun)exitGun()}}

/* ----- HUD ----- */
let hudT=0;
// обучение в первом рейсе: шаги засчитываются сами
const TUTF={};const TUT=[
 ['map','Нажми «🗺 Карта» и выбери, куда плыть — лодка сразу отчалит',()=>S&&!S.docked],
 ['move','Ходи джойстиком (или WASD). Лестницы — в шахтах: встань у лестницы и тяни вверх/вниз',()=>TUTF.rooms>=3],
 ['con','Подойди к прибору и нажми круглую кнопку справа — откроется его пульт',()=>TUTF.con],
 ['inv','Нажми «СУМКА» — инвентарь. Предметы перетаскиваются на пояс (слоты 1–4)',()=>TUTF.inv],
 ['rad','Нажми на члена экипажа — круговое меню приказов (за мной, чинить, тушить…)',()=>TUTF.rad],
 ['weld','Пробоины показывают синие стрелки 💧. Возьми сварку из шкафа и держи «Действие» у пробоины',()=>TUTF.weld||S&&S.t>140],
 ['end','Готово! Следи за водой, воздухом и реактором. Подробности — «Как играть» в меню. Удачи в глубине!',()=>false]];
function tutTick(){const el=$('tut');if(!el)return;if(!$('sheet').hidden){el.hidden=true;return}if(!SAVE||SAVE.tut===-1||!S||(SAVE.stats&&SAVE.stats.runs>1&&SAVE.tut===undefined)){el.hidden=true;return}if(SAVE.tut===undefined)SAVE.tut=0;
 if(S.P&&S.P.room!==TUTF.lr){TUTF.lr=S.P.room;TUTF.rooms=(TUTF.rooms||0)+1}
 const st=TUT[SAVE.tut];if(!st){el.hidden=true;return}if(st[2]()){SAVE.tut++;sfx('pick');if(typeof store==='function')store();TUTF.endT=S.t}
 const cur=TUT[SAVE.tut];if(!cur||(cur[0]==='end'&&S.t-(TUTF.endT||0)>12)){if(cur&&cur[0]==='end'){SAVE.tut=-1;store()}el.hidden=true;return}
 el.hidden=false;const h=`<b>Обучение ${SAVE.tut+1}/${TUT.length}</b><span>${esc(cur[1])}</span><button data-tut="skip">Пропустить</button>`;if(el.innerHTML!==h)el.innerHTML=h}
// рация: лента с прокруткой (последние 40), строки «система» — сообщения игры; свёрнутая — только заголовок со счётчиком новых
let radSeen=0;
function radioUI(el){const A=S.radio||[],mn=el.classList.contains('min'),tm=v=>{const m=Math.floor(v/60);return String(m).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')};
 // v160: справа вверху; ✕ — свернуть в кнопку (оранжевая точка — есть новое); тап по ленте — вытянуть вниз / обратно
 const L_=A[A.length-1],tot=L_?L_.id||A.length:0;if(!mn)radSeen=tot;const nw=Math.min(9,tot-radSeen);
 if(!A.length&&!mn){if(el.innerHTML){el.innerHTML='';el._k=''}return}
 const head=mn?`<div class="rh">📻${nw>0?'<u></u>':''}</div>`:`<div class="rh">📻 РАЦИЯ<b class="rx" aria-label="Свернуть рацию">✕</b></div>`;
 const body=mn?'':A.filter(r=>!r.sy).map(r=>`<p class="${S.t-r.t>40?'old':''}"><i>${tm(r.t)}</i><b style="color:${r.col==='#e8eef0'?'#fff':r.col}">${esc(r.n)}:</b> ${esc(r.txt)}</p>`).join('');
 const key=head+body;if(el._k===key)return;el._k=key;let rl=el.querySelector('.rl');const stick=!rl||rl.scrollTop+rl.clientHeight>=rl.scrollHeight-6;
 if(!el.querySelector('.rh'))el.innerHTML='<div class="rh"></div><div class="rl"></div>';el.querySelector('.rh').outerHTML=head;rl=el.querySelector('.rl');rl.innerHTML=body;rl.style.display=mn?'none':'';if(stick)rl.scrollTop=rl.scrollHeight}
function hud(){const sub=S.sub,p=S.P;
 tutTick();
 {const el=$('radio');if(el)radioUI(el)}
 const fl=Math.round(floodFrac()*100),pw=Math.round(sub.pw*100),al=[];
 if(sub.temp>100)al.push('ПЕРЕГРЕВ');if(sub.pw<.6)al.push('МАЛО ТОКА');if(fl>30)al.push('ЗАТОПЛЕНИЕ');if(S.mons.some(m=>m.st!=='leave'&&hyp(m.x-sub.x-SCX,m.y-sub.y-SCY)<900))al.push('ТВАРИ РЯДОМ');if(S.inside.length)al.push('ТВАРЬ ВНУТРИ');if(S.rs.some(r=>r.fire>.1))al.push('ПОЖАР');if(!p.out&&S.rs[p.room].smoke>.3)al.push('ДЫМ');
 $('top').innerHTML=`<span class="st">Глуб.<b class="num">${Math.round(shownDepth())}м</b></span><span class="st">Ход<b class="num">${Math.round(sub.vx/16*3.6)}</b></span>${S.docked?'<span class="st">⚓<b>У причала</b></span>':`<span class="st">Путь<b class="num">${Math.round(clamp((sub.x+SCX)/S.L,0,1)*100)}%</b></span>`}<span class="st ${pw<60?'al':''}">Ток<b class="num">${pw}%</b></span><span class="st secondary ${sub.temp>100?'al':''}">Реакт.<b class="num">${Math.round(sub.temp)}°</b></span><span class="st secondary ${Math.abs(sub.p)>.1?'al':''}">Крен<b class="num">${(sub.p*57.3).toFixed(0)}°</b></span><span class="st ${fl>30?'al':''}">Вода<b class="num">${fl}%</b></span>`+al.map(a=>`<span class="st al">${a}</span>`).join('');
 const tk=p.suit&&p.suit.tank;
 $('me').innerHTML=`<div class="bar">Здоровье<s><i style="width:${p.hp}%;background:${p.hp<35?'#ff4f4f':'#6cc94a'}"></i></s></div><div class="bar">Воздух<s><i style="width:${p.ox}%;background:#4fd1c5"></i></s></div>${needOn('food')?'':'<!--'}<div class="bar">Сытость<s><i style="width:${p.food===undefined?100:p.food}%;background:${p.food<20?'#ff9a3a':'#d8b45a'}"></i></s></div>${needOn('food')?'':'-->'}${needOn('water')?`<div class="bar">Вода<s><i style="width:${p.drink===undefined?100:p.drink}%;background:${p.drink<20?'#ff9a3a':'#5ab0e0'}"></i></s></div>`:''}${needOn('sleep')?`<div class="bar">Бодрость<s><i style="width:${p.sleep===undefined?100:p.sleep}%;background:${p.sleep<20?'#ff9a3a':'#a58cff'}"></i></s></div>`:''}`+(p.suit?`<div class="bar">Баллон<s><i style="width:${tk?tk.v:0}%;background:#4a9cff"></i></s></div>`:'')+`<div class="affs">${affHTML(p).map(x=>`<span title="${x[1]}">${x[0]} ${x[1]}</span>`).join('')}</div><div class="bar rm">${p.out?'Снаружи':esc(ROOMS[p.room].n)}</div>`;
 if(0)$('crew').innerHTML=S.crew.filter(c=>c.bot).map(c=>`<button class="cm ${c.dead?'dead':''}" data-c="${c.id}" style="border-left:4px solid ${ROLES[c.role].c}">${esc(c.name)}${c.order?' ⚑':''}${affHTML(c).map(x=>x[0]).join('')}<em>${c.dead?'погиб':c.uncon?'без сознания':esc(c.st||ROLES[c.role].n)}</em><i><u style="width:${c.hp}%;background:${c.hp<35?'#ff4f4f':'#4fd1c5'}"></u></i></button>`).join('');
 $('toast').innerHTML=S.msgs.map(m=>`<div class="${m.bad?'bad':''}" style="opacity:${Math.min(1,m.t*1.5)}">${esc(m.s)}</div>`).join('');
 $('ko').hidden=!p.uncon;if(p.uncon)$('ko').innerHTML=`${critical(p)?(arrested(p)?'Остановка сердца':'Критическое состояние'):'Без сознания…'}<small>${esc(p.koWhy?'Причина: '+p.koWhy:'')}</small><small>${p.cpr?'Идёт СЛР':'Жди помощи экипажа'}</small>`;
 if(S.gun){const tu=S.turs[S.gi],n=turRounds(tu),ht=tu.heat||0;$('ginfo').innerHTML=`${esc(tu.n)} · Снарядов: <b>${n}</b> · Заряд <span class="hb"><i style="width:${tu.ch*100}%;background:#ffb84a"></i></span> Нагрев <span class="hb"><i style="width:${Math.min(1,ht)*100}%;background:${tu.over?'#ff3030':'#ff8a3a'}"></i></span>${tu.over?' <b style="color:#ff6b6b">ПЕРЕГРЕВ</b>':''}${ok(tu.dev)?'':' · <span style="color:#ff6b6b">нет питания</span>'}${n?'':' · <span style="color:#ff6b6b">нет снарядов</span>'}`}}
function hudFast(){if(S&&S.onSt&&ST)return;const t=state==='play'&&!S.gun?targets()[0]:null;const lab=t?t.lab:(!$('sheet').hidden?'Закрыть':'—');if(useB.textContent!==lab)useB.textContent=lab;useB.disabled=!t&&$('sheet').hidden&&!S.gun;
 const it=held(S.P);const al=it?{weld:'Варить',wrench:'Чинить',screw:'Чинить',ext:'Тушить',med:'Лечить',band:'Лечить',harp:'Огонь',suit:'Надеть',light:'Удар',baton:'Шокер',shotgun:'Огонь',cutter:'Резать',pipe:'Удар',pistol:'Огонь',smg:'Огонь',ration:'Съесть',can:'Съесть',hullkit:'Заделать',stim:'Уколоть',jug:'Набрать',suture:'Шить',abx:'Лечить',plasma:'Лечить',heat:'Лечить',splint:'Шина',gel:'Лечить',anti:'Лечить',morph:'Лечить',adr:'Лечить'}[it.k]||'Удар':'Удар';if(actB.textContent!==al)actB.textContent=al}

/* ----- цикл ----- */
let last=performance.now();
// «Авто»-качество: окно 2 с; два плохих окна подряд (<48 к/с) — снижаем плотность пикселей ступенью. Счётчик кадров по желанию
const QA={n:0,s:0,bad:0,hold:3,fps:0,ft:0};
// v189: кадры до 2 с тоже учитываются — раньше при 1–4 к/с (кадр >250 мс) автокачество не срабатывало вовсе
function qAuto(raw){if(raw<=0)return;raw=Math.min(raw,2000);QA.ft+=raw;QA.fps++;if(QA.ft>=500){if(SET.fps){const e=$('fpsc');e.hidden=false;e.textContent=(GLX?'GPU ':'')+Math.round(QA.fps*1000/QA.ft)+' к/с · '+dpr.toFixed(2)+'× '+({auto:'авто',ultra:'ультра',hi:'высокое',mid:'среднее',lo:'низкое'}[SET.q]||SET.q)}QA.ft=0;QA.fps=0}
 if(SET.q!=='auto'||state!=='play'||paused||!S){QA.n=0;QA.s=0;return}/* v196: первые секунды новой сцены не в счёт — там готовятся картинки */if(QA.S!==S||QA.d!==S.docked){QA.S=S;QA.d=S.docked;QA.hold=Math.max(QA.hold,3)}if(QA.hold>0){QA.hold-=raw/1000;return}
 QA.n++;QA.s+=raw;if(QA.s<2000)return;const avg=QA.s/QA.n;QA.n=0;QA.s=0;
 if(avg>20.8){if((++QA.bad>=2||avg>28)&&QCAP>QMIN){const L=QLEV.filter(v=>v<QCAP);QCAP=avg>90&&L.length>1?L[1]:L[0];fit();QA.bad=0;QA.hold=1.5;try{localStorage.setItem(QKEY,QCAP)}catch(e){}glog('Качество авто: плотность '+QCAP,'fps')}}else QA.bad=0}
/* v196: первый кадр новой игры собирает корпус, комнаты и станцию — это до секунды. Раньше игра в это время висела с 1 к/с,
   теперь её прикрывает короткая заставка: уходит, как только кадры пошли ровно (не дольше 2,5 с). Нажатиям не мешает. */
function veilStep(k){const up=c=>{if(GLX&&!GLX.lost&&c&&!c._gone)GLX._tex(c)},st=S.onSt||S.docked?ST:null;
 const L=[()=>INT||buildInt(),()=>up(INT),()=>EXT||buildExt(),()=>up(EXT),()=>st&&(STBUF&&STBUF_FOR===st||stBuildBuf()),()=>st&&up(STBUF)];
 try{L[k]()}catch(e){if(e.name==='SecurityError')glFallback();else throw e}return k+1}
const VEIL={s:null,n:0,ok:0,t:0,el:null};
function veil(raw,now){if(state!=='play'||!S||!$('menu').hidden)return false;
 if(VEIL.s!==S){VEIL.s=S;VEIL.st=0;VEIL.go=0;VEIL.n=0;VEIL.ok=0;VEIL.t=now;VEIL.el?.remove();const e=VEIL.el=document.createElement('div');e.id='veil';e.innerHTML='<b>Готовим лодку…</b>';document.body.appendChild(e)}
 if(!VEIL.el)return false;VEIL.n++;if(VEIL.n<3)return true;// сначала показать заставку, потом считать тяжёлый кадр
 // v202: корпус, комнаты и станция готовятся по одному шагу за кадр, а не всё разом: телефон не замирает и слышит нажатия
 if(!VEIL.go){if(VEIL.st<6){VEIL.st=veilStep(VEIL.st);return true}VEIL.go=1;VEIL.n=3;VEIL.ok=0}
 VEIL.ok=raw<70?VEIL.ok+1:0;if(VEIL.n>5&&VEIL.ok>=3||now-VEIL.t>2500){const e=VEIL.el;VEIL.el=null;e.classList.add('off');setTimeout(()=>e.remove(),350)}return false}
function loop(now){const raw=now-last,dt=Math.min(.05,raw/1000);last=now;if(typeof PE!=='undefined'&&PE&&!PE.test){requestAnimationFrame(loop);return}qAuto(raw);if(veil(raw,now)){requestAnimationFrame(loop);return}
 if(S&&state==='play'&&!paused&&!S.pick){readInput();if(S.onSt&&ST){if(S.P.act&&ST.dead&&typeof stAttack==='function')stAttack();S.P.inp.mx=0;S.P.inp.my=0;S.P.act=false;let mx=jo.mx;if(keys.KeyA||keys.ArrowLeft)mx=-1;if(keys.KeyD||keys.ArrowRight)mx=1;let my=jo.my;if(keys.KeyW||keys.ArrowUp)my=-1;if(keys.KeyS||keys.ArrowDown)my=1;const fr=$('station').hidden&&$('wmap').hidden;J.mx=fr?mx:0;J.my=fr?my:0;updateStation(dt);if(S.onSt&&ST){const tg=stationTarget(),lab=tg?tg.lab:'—';if(useB.textContent!==lab)useB.textContent=lab;useB.disabled=!tg}}const n=dt>.025?2:1;for(let i=0;i<n&&state==='play';i++)update(dt/n);shake=Math.max(0,shake-dt*1.5);
  if(S.gun&&(S.P.uncon||S.P.dead))exitGun();
  if(S.helm){if(S.P.uncon||S.P.dead||S.P.room!==S.helmNav.r||Math.abs(S.P.x-S.helmNav.px)>60)exitHelm();else{S._hh=(S._hh||0)-dt;if(S._hh<=0){S._hh=.05;helmHud()}}}
  if(S.gun){const tu=S.turs[S.gi];if(tu.aimT){if(!tu.aim)tu.aim=tu.aimT.slice();tu.aim[0]+=(tu.aimT[0]-tu.aim[0])*.3;tu.aim[1]+=(tu.aimT[1]-tu.aim[1])*.3}}
  hudT-=dt;if(hudT<=0){hudT=.2;hud();hudFast();conT++;if(invDirty||conT%2===0)renderInv()}
  updCon();if(HPC){tickECG(dt);hpT-=dt;if(hpT<=0){hpT=.5;if(!ptr)renderHealth()}}}
 audioTick(dt);if(typeof runTick==='function'&&S&&!paused)runTick(dt);/* под главным меню сцену не видно — не рисуем */if(!S?.helm&&$('menu').hidden)draw(now/1000);handSonar();gunMap();requestAnimationFrame(loop)}
// v203: свернули игру — отпускаем всё зажатое, глушим звук; вернулись — пауза такая же, какой была (меню паузы, конструктор)
function dropInput(){if(jo.id!==null)jend({pointerId:jo.id});if(ast.id!==null){ast.drag=true;actUp()}f2up();fu();if(S&&aimPid!==null)aimEnd({pointerId:aimPid});for(const k in keys)delete keys[k];if(S&&S.P)S.P.act=false}
let hidP=null;
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(hidP===null)hidP=paused;paused=true;dropInput();stopECGSound();if(AC&&AC.state==='running')AC.suspend().catch(()=>{})}else{if(hidP!==null)paused=hidP;hidP=null;if(AC&&AC.state!=='running'&&AC.state!=='closed')AC.resume().catch(()=>{})}last=performance.now()});
addEventListener('blur',dropInput);

// предметы, которых больше нет в игре (старое сохранение, переименование), убираются, чтобы окна шкафа и сумки не падали
function fixItems(){if(!S)return;const ok=t=>!!(t&&IT[t.k]),nz=t=>t&&!IT[t.k]?null:t;
 for(const d of S.dev||[])if(d.cont&&Array.isArray(d.cont.items))d.cont.items=d.cont.items.filter(ok);
 for(const c of S.crew||[]){if(c.bag)c.bag=c.bag.map(nz);if(c.belt)c.belt=c.belt.map(nz);c.lh=nz(c.lh||null);if(c.gear)for(const q of['h','v','f','k'])c.gear[q]=nz(c.gear[q]||null);c.suit=nz(c.suit||null);if(c.suit&&c.suit.tank&&!IT[c.suit.tank.k])c.suit.tank=null}
 if(S.items)S.items=S.items.filter(q=>q&&ok(q.it));if(SAVE&&Array.isArray(SAVE.stock))SAVE.stock=SAVE.stock.filter(k=>IT[k])}
{const wrap=f=>function(...a){try{fixItems()}catch(e){}try{return f.apply(this,a)}catch(e){glog('Окно: '+e.message,'ОШИБКА');toast('Ошибка окна: '+e.message,'uierr')}};openCon=wrap(openCon);openInv=wrap(openInv)}

requestAnimationFrame(loop);

// R — перезарядка оружия в руке патронами из пояса/сумки
function reloadHeld(c){const it=held(c);if(!it)return;const am=FA[it.k]?'rounds':it.k==='shotgun'?'shells':it.k==='harp'?'spear':null;if(!am)return;const cp=FA[it.k]?FA[it.k].cap:6;if(it.v>=cp){toast(IT[it.k].n+' уже заряжен');return}
 let got=0;for(;;){const f=findItem(c,am);if(!f||it.v>=cp)break;const A=f.a[f.i],m=Math.min(A.n,cp-it.v);it.v+=m;A.n-=m;got+=m;if(A.n<=0)f.a[f.i]=null}
 if(!got){toast('Нет патронов: '+IT[am].n);return}sfx('click');invDirty=1;toast(IT[it.k].n+' заряжен: '+it.v+'/'+cp)}
// рация всегда ниже панели здоровья и кнопки «Здоровье» (раньше наезжала на ПК и телефоне)
setInterval(()=>{const R=$('radio');if(!R)return;let b=0;for(const id of['me','hpbtn']){const e=$(id);if(!e)continue;const q=e.getBoundingClientRect();if(q.height>0)b=Math.max(b,q.bottom)}R.style.top=b?((b+6)/(UIZ[SET.ui]||1))+'px':''},300);

// v144: фляга игрока для опреснителя (рука, пояс, рюкзак; сперва неполная)
function purifFlask(){const L=allInv(S.P).filter(q=>q&&q.k==='flask');return L.find(q=>q.v<99)||L[0]||null}
