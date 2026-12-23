'use strict';
/* ===== конструктор лодки (Верфь) =====
   Лодка собирается из данных: заводские отсеки ROOMS0 + правки игрока SAVE.ship:
     rm  {индекс:[x0,x1,y0,y1]} — заводской отсек с передвинутыми переборками;
     add [[имя,x0,x1,y0,y1]]    — новые отсеки (индексы 23+, заводские номера не сдвигаются);
     dr  [{a,b,v:1,h}|{a,b,v:0,x}] — свои двери (между a и b) и люки (столбец x, лестница ставится сама);
     lad [{r,x}]                — свои лестницы во всю высоту отсека r, столбец x.
   Сетка строительства — блок брони (24 px) и его четверти (12 px): отсеки и переборки — целыми блоками
   (по клеткам считаются вода, стены и путь экипажа), мебель — шагом в полблока.
   Приборы: SAVE.plan {ключ:[отсек,px]}, ключ = вид@заводской отсек#порядковый.
   Закреплены: Шлюз и балластные цистерны; двигатель, реактор, насосы, балласт, цистерна, шлюз, навигация. */
const ROOMS0=ROOMS.map(r=>({n:r.n,x0:r.x0,x1:r.x1,y0:r.y0,y1:r.y1,box:r.box,bal:r.bal}));
const RFIX=new Set([0,10,12]),rfix=i=>PE&&PE.D&&PE.D.blank?!PE.D.shape&&i<BLANK0.length:RFIX.has(i),SHAFT=[[2,19],[7,19],[11,19],[20,55],[21,55],[22,55]];
const IX0=2,IY0=1;
const PLAN_FIX=new Set(['balA','balB','airlock','box']);
const PLAN_W={engine:72,balA:40,balB:40,reactor:72,nav:46,bilge:62,stove:30,chest:30,medkit:22,locker:46,rack:42,dive:28,o2fill:30,med:32,fab:50,stove:30,fridge:30,purif:30,trash:24,charger:32,cargo:44,magazine:48,firectl:36,bat:32,o2:40,turret:36,loader:34};
let STOCKPOS=null;
function planW(d){return d.k==='pump'&&!d.small?40:PLAN_W[d.k]||32}
function mkRoom(o){const r=Object.assign({},o);r.wd=r.x1-r.x0+1;r.ht=r.y1-r.y0+1;r.vol=r.wd*r.ht;r.floor=(r.y1+1)*T;r.top=r.y0*T;r.cx=(r.x0+r.x1+1)/2*T;r.L=r.x0*T;r.R=(r.x1+1)*T;r.nc=r.wd*4;return r}
function shipD(){return(typeof SAVE!=='undefined'&&SAVE&&SAVE.ship)||null}
// пустая лодка (D.blank): только шлюз и две балластные цистерны, остальное строит игрок; отсеки игрока идут с номера 3
const BLANK0=[0,10,12];
function nBase(D){return D?.shape?0:D&&D.blank?BLANK0.length:ROOMS0.length}
function shipBlank(){const D=shipD();return!!(D&&D.blank)}
// заводские приборы пустой лодки: пульт шлюза и насосы цистерн
function blankDevs(dv){if(customHull())return [];return[dv('airlock',0,6,{px:ROOMS[0].R-17,box:ROOMS[0].box,tool:'e',drain:false}),dv('balA',1,5,{box:ROOMS[1].box,tool:'m'}),dv('balB',2,45,{box:ROOMS[2].box,tool:'m'})]}
// свои щитки D.bx [[отсек,px]] — после заводских (на пустой лодке заводских нет)
const BXN='АБВГДЕЖЗИКЛМНОПРСТУФ';
// Высота хранится от пола. Даже верхняя клемма доступна стоящему персонажу.
function panelY(r,h){return r.floor-clamp(h??(r.ht*T-30),18,Math.min(56,r.ht*T-16))}
function shipBoxes(boxes){const D=shipD();if(!D)return;if(D.blank)boxes.length=0;(D.bx||[]).forEach(q=>{const r=ROOMS[q[0]];if(!r||r.bal)return;const i=boxes.length;
 boxes.push({k:'box',i,n:'Щит '+(BXN[i]||i+1),r:q[0],x:Math.floor(q[1]/T),px:clamp(q[1],r.L+14,r.R-14),py:panelY(r,q[2]),cond:100,wet:false,spark:0,tool:'e',main:true,offBot:null,wires:[],user:1})})}
// цепь питания: D.bf {щит: откуда питается} — -1 реактор, иначе другой щит. Без записи — от реактора
function feedOk(bf,n){const f=i=>{const v=bf&&bf[i];return v>=0&&v<n&&v!=i?+v:-1};for(let i=0;i<n;i++){let j=i,k=0;while(j>=0&&k<=n){j=f(j);k++}if(k>n)return false}return true}
function shipFeeds(boxes){const D=shipD(),bf=D&&D.bf,ok=feedOk(bf,boxes.length);boxes.forEach((b,i)=>{const v=ok&&bf?bf[i]:undefined;b.feed=v>=0&&v<boxes.length&&v!=i?+v:-1})}
// какой заводской отсек рисовать: на пустой лодке свои отсеки без заводского убранства
function roomSi(i){const D=shipD();if(!D||!D.blank)return i;if(D.shape)return 99;return BLANK0[i]!==undefined?BLANK0[i]:99}
function propsOff(i){const D=shipD();return!!(D&&D.np&&D.np.includes(i))}
// связи управления: D.cl {engine,balA,balB} — что слушается штурвала. null — всё связано (заводская лодка)
const CTLK=['engine','balA','balB'];
function shipCtl(){const D=shipD(),c=D&&D.cl,o={};for(const k of CTLK)o[k]=!c||!!c[k];return o}
// роли отсеков пустой лодки: по поставленным приборам
function shipRI(dev,doors){if(customHull())return freeRoles(dev,doors);const D=shipD();if(!D||!D.blank){RI={bal:[10,12],cargo:11,cell:22,bridge:4,sec:18,med:9,air:1,dockT:2,dockB:11};return}
 const ent=doors[1]&&doors[1].b>0?doors[1].b:0,rm=(...ks)=>{for(const k of ks){const d=dev.find(q=>q.k===k);if(d)return d.r}return ent};
 const bridge=rm('nav'),wl=dev.find(d=>d.k==='locker'&&d.wpn),sec=wl?wl.r:bridge,cell=ROOMS.findIndex(r=>/тюрьм|камер|карцер/i.test(r.n));
 const near=(f)=>{let b=ent,bd=1e9;ROOMS.forEach((r,i)=>{if(r.bal||!i)return;const d=f(r)*1e4+Math.abs(r.cx-LX);if(d<bd){bd=d;b=i}});return b};
 RI={bal:[1,2],cargo:rm('cargo','chest'),cell:cell>0?cell:sec,bridge,sec,med:rm('med','medkit'),air:ent,dockT:near(r=>r.y0),dockB:near(r=>-r.y1)}}
// пост члена экипажа на пустой лодке — отсек его прибора
function slotPost(ro,pr,ti,dev){const D=shipD();if(!D||!D.blank)return pr;const f=k=>{const d=(dev||[]).find(q=>q.k===k);return d?d.r:-1},or=(...a)=>{for(const v of a)if(v>=0)return v;return RI.air};
 if(ro==='cap')return or(f('nav'));if(ro==='eng')return or(f('reactor'),f('engine'));if(ro==='mech')return or(f('engine'),f('bilge'));if(ro==='med')return or(f('med'),f('medkit'));
 if(ro==='gun'){const c=(dev||[]).filter(q=>q.k==='turret');return or(c.length?c[(ti||0)%c.length].r:-1,f('nav'))}if(ro==='sec')return or(RI.sec);return RI.air}
// щиток отсека: на пустой лодке — ближайший поставленный щиток (или нет щитка — прибор питается напрямую)
function bxNear(rs,D,o){let bb,bd=1e9;(D.bx||[]).forEach((q,j)=>{const r=rs[q[0]];if(!r)return;const d=Math.abs(q[1]-o.cx)+Math.abs(r.top-o.top)*2+(q[0]===o.idx?-1e6:0);if(d<bd){bd=d;bb=j}});return bb}
function shipRooms(D){if(D&&D.blank){const rs=D.shape?[]:BLANK0.map(i=>mkRoom(Object.assign({},ROOMS0[i],D.nm&&D.nm[BLANK0.indexOf(i)]?{n:D.nm[BLANK0.indexOf(i)]}:{})));
  (D.add||[]).forEach(a=>rs.push(mkRoom({n:a[0],x0:a[1],x1:a[2],y0:a[3],y1:a[4],bal:!!(D.shape&&a[5]),user:1})));rs.forEach((r,i)=>{r.idx=i;r.box=bxNear(rs,D,r)});return rs}
 const rs=ROOMS0.map((q,i)=>{const o=Object.assign({},q),m=D&&D.rm&&D.rm[i];if(m&&!RFIX.has(i)){o.x0=m[0];o.x1=m[1];o.y0=m[2];o.y1=m[3]}if(D&&D.nm&&D.nm[i])o.n=D.nm[i];return mkRoom(o)});
 ((D&&D.add)||[]).forEach(a=>{const o={n:a[0],x0:a[1],x1:a[2],y0:a[3],y1:a[4],bal:false,user:1},cx=(o.x0+o.x1)/2,cy=(o.y0+o.y1)/2;let bb=0,bd=1e9;
  ROOMS0.forEach(q=>{if(q.bal)return;const d=Math.abs((q.x0+q.x1)/2-cx)+Math.abs((q.y0+q.y1)/2-cy)*2;if(d<bd){bd=d;bb=q.box}});o.box=bb;rs.push(mkRoom(o))});return rs}
function setRooms(rs){ROOMS.length=0;for(const r of rs)ROOMS.push(r)}
function shipApply(){const D=shipD();setHt(D&&D.shape?D.ht||0:0);setLen((D&&D.len)||0);setRooms(shipRooms(D))}
// докупаемая мебель: [вид, отсек, px] в SAVE.ship.ex; ставится после заводской, ящики пустые
const EXK={
 balA:{cat:'tank',p:0,n:'Балласт 1',o:R=>({tank:1,tool:'m',box:R.box})},
 balB:{cat:'tank',p:0,n:'Балласт 2',o:R=>({tank:1,tool:'m',box:R.box})},locker:{n:'Шкаф',i:'🗄',p:60,o:()=>({cont:{n:12,items:[]},wpn:0})},wlocker:{n:'Оружейный шкаф',i:'🔫',p:70,kk:'locker',o:()=>({cont:{n:8,items:[]},wpn:1})},
 chest:{n:'Ящик',i:'📦',p:25,o:()=>({cont:{n:6,items:[]}})},cargo:{n:'Зона груза',i:'🏗',p:40,o:()=>({cont:{n:10,items:[]}})},
 medkit:{n:'Аптечка',i:'🩹',p:45,o:()=>({cont:{n:4,acc:['band','tourn','med','splint','gel','anti'],items:[mk('band',3),mk('tourn')]}})},med:{n:'Шкаф с медикаментами',i:'✚',p:80,o:()=>({cont:{n:10,items:[]}})},fridge:{n:'Холодильник',i:'🧊',p:70,o:()=>({cont:{n:12,acc:['ration','can','meal','water'],items:[]}})},
 rack:{n:'Стойка скафандров',i:'🤿',p:50,o:()=>({cont:{n:4,acc:['suit'],items:[]}})},dive:{n:'Шкаф водолаза',i:'🔦',p:50,o:()=>({cont:{n:6,items:[]}})},
 lockc:{cat:'c',n:'Пульт шлюза',i:'🚪',p:120,kk:'airlock',o:R=>({box:R.box,tool:'e',drain:false})},charger:{cat:'c',n:'Зарядка',i:'🔋',p:120,o:R=>({box:R.box,tool:'e',cont:{n:4,acc:['fuel'],items:[]}})},o2fill:{cat:'c',n:'Заправка баллонов',i:'🫧',p:100,o:R=>({box:R.box,tool:'e',cont:{n:2,acc:['tank'],items:[]}})},
 pump:{cat:'c',n:'Насос',i:'⛲',p:150,o:(R,r)=>({box:R.box,tool:'m',serve:[r],small:1})},trash:{n:'Мусорка',i:'🗑',p:20,o:()=>({cont:{n:10,acc:JUNK,items:[]}})},
 engine:{cat:'m',n:'Двигатель',i:'⚙',p:400,o:R=>({box:R.box,tool:'m'})},reactor:{cat:'m',n:'Реактор',i:'☢',p:600,o:()=>({tool:'m',cont:{n:4,acc:['rod'],items:[Object.assign(mk('rod'),{v:70}),Object.assign(mk('rod'),{v:70})]}})},
 nav:{cat:'m',n:'Штурвал (рубка)',i:'🧭',p:300,o:R=>({box:R.box,tool:'e'})},bat:{cat:'m',n:'Аккумуляторы',i:'🔋',p:200,o:()=>({box:-1,tool:'e',charge:60,rate:10})},
 o2:{cat:'m',n:'Генератор O₂',i:'🫁',p:250,o:R=>({box:R.box,tool:'e'})},bilge:{cat:'m',n:'Сточная цистерна',i:'🛢',p:150,o:R=>({box:R.box,tool:'m'})},
 fab:{cat:'m',n:'Фабрикатор',i:'🏭',p:300,o:R=>({box:R.box,tool:'e',cont:{n:4,items:[]},job:null})},stove:{cat:'m',n:'Плита',i:'🍳',p:60,o:R=>({box:R.box,tool:'e',job:null})},
 purif:{cat:'m',n:'Опреснитель',i:'💧',p:120,o:R=>({box:R.box,tool:'m',pt:0,cont:{n:5,acc:['filter','filtd','water'],items:[]}})},magazine:{cat:'m',n:'Заряжатель',i:'🧨',p:150,o:R=>({box:R.box,tool:'m',cont:{n:10,acc:['ammo'],items:[]}})},
 turret:{cat:'c',n:'Пульт орудия',i:'🎯',p:90,o:R=>({box:R.box,tool:'e',ti:0,cont:{n:2,acc:['ammo'],items:[]}})},
 ebox:{cat:'c',n:'Аварийный щиток',i:'🟥',p:80,o:()=>({tool:'e'})},
 firectl:{cat:'c',hide:1,n:'Пульт огня',i:'🎛',p:120,o:R=>({box:R.box,tool:'e'})}};
function exMk(k,r,px,R,dv){const o=Object.assign({px,ex:1,ek:k},EXK[k].o(R,r)),kk=EXK[k].kk||k;if('box' in o&&o.box!==-1)o.pwr=1;return dv?dv(kk,r,Math.floor(px/T),o):Object.assign({k:kk,r,x:Math.floor(px/T),cond:100,on:true,py:R.floor,need:0,pw:0},o)}
function shipExtra(dev,dv){const D=shipD();((D&&D.ex)||[]).forEach(e=>{const[k,r,px]=e,R=ROOMS[r];if(!R||!EXK[k]||!!R.bal!==(EXK[k].cat==="tank"))return;const d=exMk(k,r,px,R,dv);if(e[3]&&pfAt(pfList(ROOMS,D),r,px,e[3])){d.py=pfFloor(R,e[3]);d.pf=e[3]}dev.push(d)})}
// Заводские иллюминаторы и материалы игрока читаются одинаково в рейсе и редакторе.
const HB_STOCK=(x,y)=>WINS.includes(x+','+y)?'v':'n',HB_N={n:'обычная броня',h:'усиленная броня',w:'круглый иллюминатор',v:'квадратный иллюминатор',q:'панель'};
function hullMaterial(D,x,y){return D?.hb?.[x+','+y]||(D?.shape?'n':HB_STOCK(x,y))}
// цена проекта в кредитах (перестройка оплачивается разницей, снос возвращает половину)
const SHIPPRICE={lock:150,len:25,room:30,tile:2,wall:10,door:20,hatch:30,lad:10,h:12,w:15,v:15,q:18,n:5,gun:40,wire:5};
function shipCost(D){let c=Object.keys(shipPanorama(D)).length*SHIPPRICE.q+shipDecor(D).length*(SHIPPRICE.deco||10);if(!D)return c;(D.add||[]).forEach(a=>{c+=SHIPPRICE.room+SHIPPRICE.tile*(a[2]-a[1]+1)*(a[4]-a[3]+1)});c+=Object.keys(D.rm||{}).length*SHIPPRICE.wall;
 (D.dr||[]).forEach(o=>{c+=o.v?SHIPPRICE.door:SHIPPRICE.hatch});c+=(D.lad||[]).length*SHIPPRICE.lad;(D.pf||[]).forEach(q=>{c+=(q[2]-q[1]+1)*3});for(const k in D.hb||{})c+=SHIPPRICE[D.hb[k]]||0;c+=(D.ol||[]).length*SHIPPRICE.lock;(D.ex||[]).forEach(e=>{c+=EXK[e[0]]?EXK[e[0]].p:0});c+=(D.len||0)*SHIPPRICE.len;for(const k in D.gt||{})c+=(TTYPE[D.gt[k]]||{p:0}).p;c+=(Object.keys(D.tp||{}).length+(D.tg||[]).filter(Boolean).length*2)*SHIPPRICE.gun+(Object.keys(D.wr||{}).length+Object.keys(D.tl||{}).length)*SHIPPRICE.wire;return c}
function shipPay(Dn,Do){const d=shipCost(Dn)-shipCost(Do);return d>0?d:-Math.floor(-d/2)}
// где встаёт дверь/люк при данных отсеках (null — стены между ними больше нет)
function doorGeo(rs,o){const A=rs[o.a],B=rs[o.b];if(!A||!B||o.a===o.b)return null;
 if(o.v){const L=A.x0<B.x0?A:B,Rr=L===A?B:A;if(Rr.x0!==L.x1+2||A.y1!==B.y1)return null;const h=Math.min(o.h||3,A.ht,B.ht);return{x:L.x1+1,y0:A.y1-h+1,y1:A.y1,v:true,a:L===A?o.a:o.b,b:L===A?o.b:o.a}}
 const U=A.y0<B.y0?A:B,Dn=U===A?B:A;if(Dn.y0!==U.y1+2||o.x<U.x0||o.x>U.x1||o.x<Dn.x0||o.x>Dn.x1)return null;return{x:o.x,y0:U.y1+1,y1:U.y1+1,v:false,a:U===A?o.a:o.b,b:U===A?o.b:o.a}}
// отсек за внутренней дверью шлюза (на пустой лодке его строит игрок)
// свои шлюзы наружу: D.ol [[отсек, сторона -1 лево / 1 право]]. Наружная дверь — в борту корпуса
function olGeo(rs,q,shape=!!shipD()?.shape){const R=rs[q[0]];if(!R||R.bal||R.ht<3)return null;const s=q[1]<0?-1:1;if(shape?!freeSide(rs,q[0],s):s<0?R.x0!==IX0:R.x1!==HR-1)return null;return{x:s<0?R.x0-1:R.x1+1,y0:R.y1-2,y1:R.y1,v:true,a:q[0],b:-1,outer:true,ol:1}}
function shipLocks(){const L=customHull()?[]:[{r:0,od:S.doors[0],id:S.doors[1],dev:S.D.airlock}];for(const d of S.doors){if(!d.ol)continue;const r=d.a;L.push({r,od:d,id:S.doors.find(q=>!q.outer&&(q.a===r||q.b===r)),dev:S.dev.find(q=>q.k==='airlock'&&q.r===r)})}return L}
function airAdj(rs){const A=rs[0];return rs.findIndex((r,i)=>i>0&&!r.bal&&r.x0===A.x1+2&&r.y1===A.y1&&r.ht>=3)}
function stockList(D){if(D?.shape)return [];return D&&D.blank?DOORS0.slice(0,1):DOORS0}
let DOORS0=null;// заводские двери как в sim.js (до правок игрока)
function shipDoors(doors){if(!DOORS0)DOORS0=doors.map(d=>Object.assign({},d));const D=shipD();doors.forEach((d,i)=>{d.a0=d.a;d.b0=d.b;const m=D&&D.sd&&D.sd[i];if(m&&ROOMS[m[0]]&&ROOMS[m[1]]){d.a=m[0];d.b=m[1]}});
 if(D?.shape)doors.length=0;else if(D&&D.blank){doors.length=2;doors[1].a=0;doors[1].b=Math.max(0,airAdj(ROOMS))}
 for(const d of doors){if(!d.v||d.outer||d.a===d.b)continue;const A=ROOMS[d.a],B=ROOMS[d.b];d.x=(A.x0<B.x0?A:B).x1+1}
 if(D&&D.blank);else if(D&&D.xd&&D.xd.length)for(let i=doors.length-1;i>=0;i--)if(D.xd.includes(i)&&!doorFixed(i))doors.splice(i,1);
 for(const q of (D&&D.ol)||[]){const g=olGeo(ROOMS,q);if(g)doors.push(Object.assign(g,{open:false,flow:0}))}
 if(!D||!D.dr)return;for(const o of D.dr){const g=doorGeo(ROOMS,o);if(g)doors.push(Object.assign(g,{open:false,flow:0,user:1}))}}
function ladList(rs,doors,D){const L=D&&D.blank?[]:[{x:LX,y0:T,y1:(GH-1)*T,st:1},{x:LX2,y0:T,y1:(GH-1)*T,st:1}];
 for(const d of doors)if(d.user&&!d.v){const U=rs[d.a],Dn=rs[d.b];L.push({x:(d.x+.5)*T,y0:U.top,y1:Dn.floor,hatch:1})}
 for(const q of (D&&D.lad)||[]){const r=rs[q.r];if(r&&q.x>=r.x0&&q.x<=r.x1)L.push({x:(q.x+.5)*T,y0:r.top,y1:r.floor,q})}return L}
function shipLads(doors){return ladList(ROOMS,doors,shipD())}
// платформы-решётки D.pf [[отсек, x0, x1, h]]: настил на h блоков выше пола (h от 2 до высоты−2), сквозь него ходят по лестнице
function pfList(rs,D){const L=[];for(const q of (D&&D.pf)||[]){const r=rs[q[0]];if(!r||r.bal||q[1]<r.x0||q[2]>r.x1||q[2]<q[1]||q[3]<2||q[3]>r.ht-2)continue;L.push({r:q[0],L:q[1]*T,R:(q[2]+1)*T,y:r.floor-q[3]*T,h:q[3],q})}return L}
function pfAt(L,r,px,h){return h>0&&(L||[]).find(p=>p.r===r&&p.h===h&&px>=p.L-4&&px<=p.R+4)||null}
// уровень под курсором: ближайшая платформа ниже точки (или пол — 0)
function pfLevel(L,r,px,y){let b=0,by=1e9;for(const p of L||[])if(p.r===r&&px>=p.L-4&&px<=p.R+4&&p.y>=y-10&&p.y<by){by=p.y;b=p.h}return b}
function pfFloor(R,h){return R.floor-(h||0)*T}
function shipPfs(){return pfList(ROOMS,shipD())}
// заводская расстановка приборов (для «Сбросить»): один раз собираем список при заводских отсеках
function shipStock(fn){if(STOCKPOS)return;const keep=ROOMS.slice();setRooms(ROOMS0.map(mkRoom));try{STOCKPOS=fn().map(d=>[d.r,d.px])}finally{setRooms(keep)}}
function planKeys(dev){const n={};return dev.map(d=>{const b=d.k+'@'+(d.r0!==undefined?d.r0:d.r);n[b]=(n[b]||0)+1;return b+'#'+n[b]})}
function planMovable(d){if(d.tank)return false;if(d.ex)return true;return!PLAN_FIX.has(d.k)&&!ROOMS0[d.r0!==undefined?d.r0:d.r].bal}
function applyPlan(dev){dev.forEach(d=>{d.r0=d.r});const P=typeof SAVE!=='undefined'&&SAVE&&SAVE.plan;if(!P)return;const K=planKeys(dev);
 dev.forEach((d,i)=>{let v=P[K[i]];if(v===undefined)return;if(typeof v==='number')v=[d.r,v];const r=v[0],px=v[1],R=ROOMS[r];if(!R||(r!==d.r&&(!planMovable(d)||R.bal)))return;
  const hw=planW(d)/2;if(px-hw<R.L-2||px+hw>R.R+2)return;d.r=r;d.px=px;d.py=R.floor;d.pf=0;if(v[2]&&pfAt(pfList(ROOMS,shipD()),r,px,v[2])){d.py=pfFloor(R,v[2]);d.pf=v[2]}d.x=Math.floor(px/T)})}

/* ---------- редактор ---------- */
let PE=null;
// подынструменты; на нижней панели — группы (Отсеки, Мебель, Проходы, Корпус, Пушки, Проводка), их инструменты — в строке над ней
const TOOLS=[['wall','👆','Выбрать','Нажми отсек — появятся зелёные стрелки, тяни их: стена едет вместе с соседом и дверями. Отсек дальше носа — корпус сам удлинится. Камера: правая кнопка мыши, WASD/стрелки, колесо.'],
 ['room','＋','Создать','Тяни по пустой сетке: выделенные клетки станут внутренностью отсека, обшивка встанет вокруг. Рядом с соседом стена будет общей. Внутри отсека: тяни вбок — отрежешь часть слева/справа, тяни вверх-вниз — отделишь верхний или нижний этаж. За носом корпус удлинится сам.'],
 ['dev','👆','Выбрать и двигать','Нажми прибор или мебель — выделится по своему контуру. Тащи — переедет, шаг полблока, в любой отсек. Шлюз, щитки и балласт закреплены.'],
 ['buym','⚙','Машины','Двигатель, реактор, рубка, аккумуляторы, кислород, сточная цистерна — без них лодка не выйдет в рейс. Ставь сколько хочешь: второй реактор и аккумулятор добавят мощности, вторая машина — запасная, если первая сломается или её затопит.'],
 ['buyc','🎛','Приборы и пульты','Выбери прибор или пульт в списке и нажми в отсеке — он встанет на пол. Он сам подключится к щитку отсека.'],
 ['deco','🖼','Декор','Выбери в списке и нажми в отсеке — встанет на фон. Нажимай сколько угодно — каждый раз ставится ещё один. Убрать — инструментом ✖ Убрать. «Убрать заводской фон» — чистит отсек от нарисованного убранства.'],
 ['buy','＋','Мебель','Выбери предмет в списке и нажми в отсеке — он встанет на пол. Ящики приходят пустыми.'],
 ['olock','🫧','Шлюз наружу','Нажми отсек у левого или правого борта — он станет вторым шлюзом: в борту появится наружная дверь. Нажми ещё раз — уберёшь. Кнопкой ⚓ выбери, к какому шлюзу (левому или правому) пристыкуется станция. В шлюзе нужен «Пульт шлюза» и одна дверь внутрь.'],
 ['door','🚪','Дверь','Нажми на переборку между отсеками (светящиеся точки): сбоку — дверь, сверху/снизу — люк с лестницей. Нажми дверь — уберёшь (кроме шлюза, цистерн и шахт).'],
 ['dhatch','⏏','Стыковочный люк','Нажми у потолка отсека, над которым снаружи вода (верх лодки), или у пола отсека над днищем — там встанет люк: станция пристыкуется сверху или снизу по шахте с лестницей. Нажми на люк ещё раз — уберёшь. Выбор, через что стыковаться, — кнопки ⚓.'],
 ['lad','🪜','Люк с лестницей','Нажми на перекрытие между отсеками (светящиеся точки) — люк с лестницей между этажами. В высоком отсеке нажми на пол — лестница во всю высоту. Нажми свою лестницу — уберёшь.'],
 ['pano','▥','Панорама','Тяни по задней стенке отсека. Начни на стекле, чтобы убрать панели.'],
 ['arm','🛡','Корпус','Выбери материал (или клавиши 1–5) и нажимай/веди по наружному корпусу. Длину носа меняют кнопки ◀ ▶.'],
 ['gun','✋','Двигать','Нажми пушку, потом наружный корпус — пушка переедет туда (верх, низ, нос или корма). Пушки не ставятся вплотную друг к другу и на шлюз.'],
 ['gadd','＋','Добавить','Нажми на наружный корпус (светящиеся точки) — там встанет новая пушка. Ей нужен свой пульт: Оборудование → Приборы и пульты → Пульт орудия.'],
 ['gdel','✖','Убрать','Нажми пушку — уберёшь. Её купленный пульт тоже уберётся, заводской пульт перейдёт на другую пушку.'],
 ['tray','▤','Лотки','Выбери секцию и протяни её по стене отсека.'],
 ['wire','⚡','Питание','Прибор → щит. Нажми на щит для настройки реле и проверки отключения.'],
 ['bx','🔲','Щиток','Нажми на стену. Высота ограничена досягаемостью от пола. Нажми свой щиток — уберёшь. Приборы без своего провода питаются от ближайшего щитка.'],
 ['ctl','🎛','Управление','Штурвал — голубые линии. Переключай связь кнопками внизу. Пульты — жёлтые линии.'],
 ['spawn','👤','Точки появления','Выбери роль и нажми на пол отсека — там будут появляться люди этой роли. Несколько точек одной роли — люди расходятся по ним вперемешку. «Любой» — для тех, у кого своей точки нет. Нажми на точку — уберёшь.'],
 ['plat','▤','Платформа','Тяни вбок внутри отсека от 4 блоков высотой — встанет решётка-настил: на неё можно ставить мебель и декор, подниматься по лестнице, спрыгивать вниз (вниз на стике). От сильного удара по лодке с неё можно слететь. Нажми платформу — уберёшь.'],
 ['del','✖','Убрать','Нажми свой отсек, дверь, люк, лестницу, поставленную мебель или декор — уберёшь. Заводские отсеки не сносятся, у них двигаются переборки.']];
const GROUPS=[['rooms','🧱','Отсеки',['wall','room','plat','del']],['furn','🗄','Оборудование',['dev','buym','buy','buyc','bx','deco','del']],['pass','🚪','Проходы',['door','lad','olock','dhatch','del']],['hull','🛡','Корпус',['arm','pano']],['guns','🎯','Пушки',['gun','gadd','gdel']],['wires','⚡','Проводка',['wire','bx','ctl','tray']],['crew','👥','Экипаж',['spawn']]];
const HB_MAT=[['n','▫','Обычный'],['h','▣','Усиленный'],['w','◉','Круглый'],['q','▢','Панель'],['v','▣','Квадратный']];
function cloneD(D){const pg=shipPanorama(D),dc=shipDecor(D);D=D||{};const c=v=>JSON.parse(JSON.stringify(v));return{square:!!D.square,shape:D.shape?1:0,ht:D.ht||0,rm:c(D.rm||{}),add:c(D.add||[]),dr:c(D.dr||[]),lad:c(D.lad||[]),sd:c(D.sd||{}),hb:c(D.hb||{}),pg:c(pg),ex:c(D.ex||[]),len:D.len||0,nm:c(D.nm||{}),tp:c(D.tp||{}),rel:c(D.rel||{}),wr:c(D.wr||{}),tl:c(D.tl||{}),xd:c(D.xd||[]),tg:c(D.tg||[]),tx:c(D.tx||[]),bx:c(D.bx||[]),bf:c(D.bf||{}),cl:D.cl?c(D.cl):null,dc:c(dc),np:c(D.np||[]),ol:c(D.ol||[]),dh:D.dh?c(D.dh):null,sp:c(D.sp||[]),gt:c(D.gt||{}),pf:c(D.pf||[]),blank:D.blank?1:0}}
function stockAB(D,i){const d=DOORS0[i];return(D.sd&&D.sd[i])||[d.a,d.b]}
// заводскую дверь можно убрать, кроме шлюза, цистерн, тюремного люка и люков в шахтах
function doorFixed(i){const d=DOORS0[i];return i<2||d.outer||d.tank||(!d.v&&(d.x===19||d.x===55))}
// Свободная постройка растёт вверх и вниз: всё сдвигается так, чтобы верхний отсек начинался с ряда 1.
function peShiftD(D,k){if(!k)return;if(D.dh)D.dh[1]+=k;D.add.forEach(a=>{a[3]+=k;a[4]+=k});
 for(const f of ['hb','pg']){const o={};for(const key in D[f]||{}){const [x,y]=key.split(',');o[x+','+(+y+k)]=D[f][key]}D[f]=o}
 for(const i in D.tp||{}){const m=D.tp[i];if(m&&(m[0]==='s'||m[0]==='n'))m[1]+=k}(D.tg||[]).forEach(m=>{if(m&&(m[0]==='s'||m[0]==='n'))m[1]+=k})}
function peHtFit(D){if(!D.shape)return 0;if(!D.add.length){D.ht=0;setHt(0);return 0}const a=Math.min(...D.add.map(q=>q[3])),b=Math.max(...D.add.map(q=>q[4])),k=Math.max(0,IY0-a);peShiftD(D,k);D.ht=clamp(b+k+2-14,0,HTMAX);setHt(D.ht);return k}
function peBuild(){if(PE.D.shape){const k=peHtFit(PE.D);if(k&&PE.vw)PE.vw.cy+=k*T}const rs=shipRooms(PE.D),ra=[];for(let y=0;y<GH;y++)ra.push(new Array(GW+1).fill(-1));
 rs.forEach((r,i)=>{for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)if(ra[y])ra[y][x]=i});
 const doors=[];stockList(PE.D).forEach((d,i)=>{if(PE.D.xd.includes(i))return;const[a,b]=d.outer?[d.a,d.b]:stockAB(PE.D,i);let x=d.x;if(d.v&&!d.outer){const A=rs[a],B=rs[b];x=(A.x0<B.x0?A:B).x1+1}doors.push({x,y0:d.y0,y1:d.y1,v:d.v,a,b,stock:1,si:i,tank:d.tank,outer:d.outer})});
 if(PE.D.blank&&!PE.D.shape){const d=DOORS0[1];doors.push({x:d.x,y0:d.y0,y1:d.y1,v:true,a:0,b:airAdj(rs),stock:1,si:1})}
 PE.D.dr.forEach((o,k)=>{const g=doorGeo(rs,o);if(g)doors.push(Object.assign(g,{k,user:1}))});PE.D.ol.forEach((q,k)=>{const g=olGeo(rs,q);if(g)doors.push(Object.assign(g,{k}))});
 if(PE.D.pg){const cells=panoramaCells(PE.D,rs);for(const key in PE.D.pg)if(!cells.has(key))delete PE.D.pg[key]}
 PE.skin=PE.D.shape?skinMask(ra):null;PE.rooms=rs;PE.devs.forEach((d,i)=>{const r=rs[PE.pos[i].r];if(!r)return;if(d.tank)PE.pos[i].px=r.cx;if(d.ex&&d.pwr&&!PE.wb.has(d))d.box=r.box;else if(PE.D.blank&&!d.ex&&d.box0!==-1&&peBox(d)===d.box0){d.box=d.box0=r.box;PE.wb.set(d,r.box)}});PE.ra=ra;PE.doors=doors;PE.lads=ladList(rs,doors,PE.D);PE.pfs=pfList(rs,PE.D);PE.D.pf=PE.pfs.map(p=>p.q);PE.pos.forEach(p=>{if(p.pf&&!pfAt(PE.pfs,p.r,p.px,p.pf))p.pf=0});PE.ver++;peCostUI();if(PE.history)peNavUpdate()}
function peCostUI(){const e=$('plancost');if(!e||!PE)return;if(PE.free){if(!PE.history){e.textContent=PE.free.recovered?'✓ Черновик':'бесплатно';e.classList.remove('bad');e.title='Свободная постройка'}return}const p=shipPay(PE.D,SAVE.ship),m=SAVE.money;e.textContent=p>0?'−'+p+' кр':p<0?'+'+(-p)+' кр':'0 кр';e.title='Есть '+m+' кр';e.classList.toggle('bad',p>m)}
// наружный блок брони у отсека (кольцо корпуса), кроме проёма шлюза
function peHullAt(tx,ty){if(!PE.D.shape&&(!(ty===0||ty===GH-1||tx===1||tx===HR)||tx<1||tx>HR||ty<0||ty>=GH))return -1;if(!PE.D.shape&&tx===1&&ty>=2&&ty<=4)return -1;let r=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=PE.ra[ty+dy]&&PE.ra[ty+dy][tx+dx];if(q>=0){r=q;break}}return r}
// любой блок наружного кольца корпуса (и угловые, и стыки с переборками), кроме проёма шлюза
function peRing(tx,ty){if(PE.skin)return PE.skin[ty]?.[tx]===1&&!PE.doors.some(d=>d.outer&&tx===d.x&&ty>=d.y0&&ty<=d.y1);return(ty===0||ty===GH-1||tx===1||tx===HR)&&tx>=1&&tx<=HR&&ty>=0&&ty<GH&&!(tx===1&&ty>=2&&ty<=4)}
function peHullType(tx,ty){return hullMaterial(PE.D,tx,ty)}
// блок корпуса под курсором: сама клетка, а если она не корпус — ближайший блок корпуса вокруг
function peArmPick(x,y){const[t0,u0]=peTile(x,y);if(peRing(t0,u0))return[t0,u0];let best=null,bd=1e9;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const tx=t0+dx,ty=u0+dy;if(!peRing(tx,ty))continue;const d=hyp((tx+.5)*T-x,(ty+.5)*T-y);if(d<bd){bd=d;best=[tx,ty]}}return best}
function peArmTap(x,y,quiet){const best=peArmPick(x,y);if(best&&PE.drag&&PE.drag.t==='paint'){PE.drag.set=PE.drag.set||new Set();PE.drag.set.add(best[0]+','+best[1])}
 if(!best){if(!quiet)peMsg('Нажми на наружный корпус рядом с отсеком',1);return}const[tx,ty]=best,ri=peHullAt(tx,ty),r=PE.rooms[ri],cur=peHullType(tx,ty);let nx=PE.mat||'h';if((nx==='w'||nx==='q'||nx==='v')&&(!r||r.bal)){if(!quiet)peMsg(r?'У цистерны только обычный или усиленный корпус':'За этим блоком нет отсека — сюда только обычный или усиленный корпус',1);return}if(nx===cur)return;
 const k=tx+','+ty;if(nx===(PE.D.shape?'n':HB_STOCK(tx,ty)))delete PE.D.hb[k];else PE.D.hb[k]=nx;PE.ver++;peCostUI();peMsg('Блок '+(tx)+':'+(ty)+' — '+HB_N[nx]+(nx==='h'?' (урон −45%)':nx==='w'||nx==='q'||nx==='v'?' (свет и обзор, но хрупкий)':''))}
// соседние панели сливаются в одно стекло: биты 1 — слева, 2 — справа, 4 — сверху, 8 — снизу
function peQMask(x,y){const q=(a,b)=>peRing(a,b)&&peHullType(a,b)==='q'&&!!PE.rooms[peHullAt(a,b)]&&!PE.rooms[peHullAt(a,b)].bal;return(q(x-1,y)?1:0)|(q(x+1,y)?2:0)|(q(x,y-1)?4:0)|(q(x,y+1)?8:0)}
// один блок корпуса в редакторе (и значок материала на кнопке)
function peHullTile(g,X0,Y0,ty,m){
 const brother=(ty==='n'||ty==='h')&&(CMP.hull==='bro'||CMP.hull==='hybrid'&&ty==='h');
 if(brother){rib13(g,X0,Y0,ty==='h'?'armor':'skin',(X0/T+3*Y0/T)%6);return}
 if(hullSurface(g,X0,Y0,ty,m))return;const h2=T/2;g.fillStyle='#232c31';g.fillRect(X0,Y0,T,T);g.fillStyle='#2f3a41';for(const[a,b]of[[0,0],[h2,0],[0,h2],[h2,h2]])g.fillRect(X0+a+1,Y0+b+1,h2-2,h2-2);g.fillStyle='#5a6870';g.fillRect(X0+h2-1,Y0+h2-1,2,2);
 if(ty==='h'){g.fillStyle='#4a3a22';g.fillRect(X0+1,Y0+1,T-2,T-2);g.strokeStyle='#c08a3a';g.lineWidth=1.5;g.strokeRect(X0+2.5,Y0+2.5,T-5,T-5);
  g.beginPath();g.moveTo(X0+3,Y0+3);g.lineTo(X0+T-3,Y0+T-3);g.moveTo(X0+T-3,Y0+3);g.lineTo(X0+3,Y0+T-3);g.stroke();g.fillStyle='#e0b060';for(const[a,b]of[[4,4],[T-6,4],[4,T-6],[T-6,T-6]])g.fillRect(X0+a,Y0+b,2,2)}
 else if(ty==='w'){g.fillStyle='#2a3438';g.beginPath();g.arc(X0+h2,Y0+h2,9,0,7);g.fill();g.strokeStyle='#c39a3a';g.lineWidth=2;g.stroke();g.fillStyle='#3d7a88';g.beginPath();g.arc(X0+h2,Y0+h2,6.5,0,7);g.fill()}
 else if(ty==='q')qPanel(g,X0,Y0,m||0)}
// панель: тонкая рамка только по внешнему краю общего стекла
function qPanel(g,X0,Y0,m,dmg){const L=m&1?0:2,R=m&2?0:2,U=m&4?0:2,D=m&8?0:2;g.fillStyle='#1c2428';g.fillRect(X0,Y0,T,T);
 const gr=g.createLinearGradient(X0,Y0,X0+T,Y0+T);gr.addColorStop(0,'#4a8a98');gr.addColorStop(1,'#123038');g.fillStyle=gr;g.fillRect(X0+L,Y0+U,T-L-R,T-U-D);
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(X0+6,Y0+U);g.lineTo(X0+11,Y0+U);g.lineTo(X0+4,Y0+T-D);g.lineTo(X0-1+L,Y0+T-D);g.closePath();g.fill();
 g.fillStyle='#c39a3a';if(!(m&1))g.fillRect(X0,Y0,1.6,T);if(!(m&2))g.fillRect(X0+T-1.6,Y0,1.6,T);if(!(m&4))g.fillRect(X0,Y0,T,1.6);if(!(m&8))g.fillRect(X0,Y0+T-1.6,T,1.6)}
function overlapY(a,b){return a.y0<=b.y1&&a.y1>=b.y0}
function peCheckRooms(rs,free){if(free){const a=Math.min(...rs.map(r=>r.y0)),b=Math.max(...rs.map(r=>r.y1));if(b-a+1>12+HTMAX)return'Лодка до '+(12+HTMAX)+' блоков в высоту'}for(let i=0;i<rs.length;i++){const r=rs[i];if(r.wd<2||r.ht<2)return'Отсек меньше 2×2 блоков';if(r.x0<IX0||r.x1>(HR-1)||!free&&(r.y0<IY0||r.y1>(GH-2)))return'Отсек вылезает за корпус';
  for(let j=i+1;j<rs.length;j++){const q=rs[j];if(r.x0<=q.x1+1&&r.x1>=q.x0-1&&r.y0<=q.y1+1&&r.y1>=q.y0-1)return'Здесь не хватает брони: между отсеками нужна переборка в 1 блок'}}return''}
function peCheck(rs,D){const w=peCheckRooms(rs);if(w)return w;
 for(let i=0;i<PE.devs.length;i++){const p=PE.pos[i],r=rs[p.r],hw=planW(PE.devs[i])/2;if(PE.devs[i].tank&&r){if(r.wd<3)return 'Цистерна уже трёх блоков';continue}if(!r)return'Прибор остался без отсека';if(p.px-hw<r.L-2||p.px+hw>r.R+2)return'Мешает '+(DN[PE.devs[i].k]||PE.devs[i].k).toLowerCase()+' — сначала передвинь мебель (✋ Двигать)'}
 for(let i=0;i<stockList(D).length;i++){const d=DOORS0[i];if(d.outer||D.xd.includes(i))continue;const[a,b]=stockAB(D,i),A=rs[a],B=rs[b];if(!A||!B)return'Заводская дверь потеряла отсек';
  if(d.v){const L=A.x0<B.x0?A:B,Rr=L===A?B:A;if(Rr.x0!==L.x1+2||d.y1!==A.y1||d.y1!==B.y1)return'Заводская дверь потеряла стену'}else{const U=A.y0<B.y0?A:B,Dn=U===A?B:A;if(Dn.y0!==U.y1+2||d.x<U.x0||d.x>U.x1||d.x<Dn.x0||d.x>Dn.x1)return'Заводской люк потерял отсек'}}
 if(!D.blank)for(const[i,x]of SHAFT)if(x<rs[i].x0||x>rs[i].x1)return'Лестничная шахта должна остаться в отсеке';
 for(const o of D.dr)if(!doorGeo(rs,o))return'Своя дверь или люк потеряли стену — сначала убери их';
 for(const q of D.ol||[])if(!olGeo(rs,q))return'Шлюз «'+(rs[q[0]]||{n:'?'}).n+'» должен остаться у борта и от 3 блоков в высоту — или убери шлюз (Проходы → Шлюз наружу)';
 for(const q of D.lad){const r=rs[q.r];if(!r||q.x<r.x0||q.x>r.x1)return'Лестница осталась за стеной — сначала убери её'}
 return''}
function peSetRect(D,i,x0,x1,y0,y1){if(i<nBase(D))D.rm[i]=[x0,x1,y0,y1];else{const a=D.add[i-nBase(D)];a[1]=x0;a[2]=x1;a[3]=y0;a[4]=y1}}
// все отсеки по обе стороны одной переборки (столбец W), связанные перекрытием по высоте
function wallSets(rs,i,side){const W=side>0?rs[i].x1+1:rs[i].x0-1,left=new Set(),right=new Set();(side>0?left:right).add(i);let ch=true;
 while(ch){ch=false;rs.forEach((q,j)=>{if(q.x0===W+1&&!right.has(j)&&[...left].some(k=>overlapY(q,rs[k]))){right.add(j);ch=true}if(q.x1===W-1&&!left.has(j)&&[...right].some(k=>overlapY(q,rs[k]))){left.add(j);ch=true}})}
 return{left,right}}
function peMsg(t,bad){const h=$('planh');h.textContent=t;h.classList.toggle('bad',!!bad)}
function peGroup(g){const G=GROUPS.find(q=>q[0]===g);if(G)peTool(G[3][0],g)}
function peTool(k,g){if(['dev','buy','buym','buyc','deco','tray'].includes(k))PE.clean=false;PE.wsel=null;PE.cut=null;PE.wf=null;if(PE.tool!==k)PE.ver++;const G=GROUPS.find(q=>q[0]===(g||PE.grp));PE.grp=g||(G&&G[3].includes(k)?G[0]:GROUPS.find(q=>q[3].includes(k))[0]);PE.tool=k;PE.sel=null;PE.fsel=-1;PE.drag=null;document.querySelectorAll('#plantools button[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===PE.grp));peMsg(TOOLS.find(q=>q[0]===k)[3]);peCatUI()}
// Один шаг на завершённый жест. Приборы служат ключами в картах проводки.
function peSnapshot(){
 const {D,pos,devs,free,wb,wt}=PE;
 return {data:JSON.stringify({D,pos,name:free&&free.n}),devs:devs.slice(),
  links:devs.map(d=>[d.box,d.box0,wb.has(d),wb.get(d),wt.has(d),wt.get(d)])}
}
function peSame(a,b){
 return a.data===b.data&&a.devs.length===b.devs.length&&
  a.devs.every((d,i)=>d===b.devs[i]&&a.links[i].every((v,j)=>v===b.links[i][j]))
}
function peHistoryUI(){
 $('planundo').disabled=!PE.step;
 $('planredo').disabled=PE.step===PE.history.length-1;
}
function peStart(){
 peNavigator();$('plansave').hidden=!PE.free;$('plantest').hidden=!PE.free;
 PE.history=[peSnapshot()];PE.step=0;PE.initial=PE.history[0];peHistoryUI();
 $('plantools').scrollLeft=0;
 const session=PE;
 function frame(ts){if(PE!==session)return;planLoop(ts);requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
}
function peRecord(){
 if(!PE||!PE.history||PE.ptr.size)return;
 const state=peSnapshot(),list=PE.history;
 if(peSame(list[PE.step],state))return;
 list.length=PE.step+1;list.push(state);
 if(list.length>51)list.shift();
 PE.step=list.length-1;peHistoryUI();peDraftSave()
}
function peRestore(state){
 const {D,pos,name}=JSON.parse(state.data),resize=D.len!==PE.D.len;
 PE.D=D;PE.pos=pos;setLen(D.len||0);setHt(D.shape?D.ht||0:0);
 if(PE.free){PE.free.n=name;$('planname').textContent='✎ '+name}
 PE.devs=state.devs.slice();PE.wb.clear();PE.wt.clear();
 PE.devs.forEach((d,i)=>{
  const [box,box0,power,b,control,t]=state.links[i];
  d.box=box;d.box0=box0;
  if(power)PE.wb.set(d,b);
  if(control)PE.wt.set(d,t)
 });
 PE.sel=PE.wsel=PE.tsel=PE.dsel=PE.cache=PE.drag=null;
 PE.fsel=-1;PE.wf=null;PE.cut=null;
 for(const k in PEBB)delete PEBB[k];
 peBuild();peCatUI();peHistoryUI();if(resize)peFit()
}
function peStep(delta){
 if(!PE||PE.ptr.size||!PE.history[PE.step+delta])return;
 PE.step+=delta;peRestore(PE.history[PE.step]);peDraftSave();
 peMsg(delta<0?'Действие отменено':'Действие повторено')
}
function peAbortGesture(){
 if(!PE||!PE.ptr.size)return;
 PE.ptr.clear();PE.pinch=PE.down=PE.drag=null;
 const state=PE.history[PE.step];
 if(!peSame(state,peSnapshot())){peRestore(state);peMsg('Изменения за прерванный жест отменены')}
}
function openPlan(){if(!S||!SAVE)return;const ov=$('plan');ov.hidden=false;
 PE={D:cloneD(SAVE.ship),devs:S.dev.slice(),pos:S.dev.map(d=>({r:d.r,px:d.px,pf:d.pf||0})),tool:'wall',sel:null,drag:null,t:0,ver:0,ptr:new Map(),vw:null,cache:null,k:1,wb:new Map(),wt:new Map(),mat:'h',keys:new Set()};
 for(const k in PEBB)delete PEBB[k];peBuild();planResize();peFit();peTool('wall');peStart()}
function closePlan(save){const ov=$('plan');if(!PE)return;if(save){const w=peGunCheck()||peBlankCheck()||peLockCheck();if(w){peMsg(w,1);return}}if(PE.free){freeClose(save);return}if(!save){const D=shipD();setLen((D&&D.len)||0)}
 if(save){const D=PE.D;peEx();const empty=Object.keys(D.pg).length===Object.keys(STOCK_PANORAMA).length&&Object.keys(D.pg).every(k=>STOCK_PANORAMA[k])&&!Object.keys(D.rm).length&&!D.add.length&&!D.dr.length&&!D.lad.length&&!Object.keys(D.sd).length&&!Object.keys(D.hb).length&&!D.ex.length&&!D.len&&!D.xd.length&&!D.tg.some(Boolean)&&!D.tx.length&&!Object.keys(D.nm).length&&!Object.keys(D.tp).length&&!Object.keys(D.rel).length&&!Object.keys(D.wr).length&&!Object.keys(D.tl).length&&!D.bx.length&&!Object.keys(D.bf).length&&!D.cl&&JSON.stringify(D.dc)===JSON.stringify(STOCK_TRAYS)&&!D.np.length&&!D.ol.length&&!Object.keys(D.gt||{}).length&&!(D.sp||[]).length&&!(D.pf||[]).length&&!D.blank;const pay=shipPay(D,SAVE.ship);
  if(pay>SAVE.money){peMsg('Не хватает денег: перестройка стоит '+pay+' кр, есть '+SAVE.money+' кр',1);return}SAVE.money-=pay;if(typeof $==='function'&&$('stmoney'))$('stmoney').textContent=SAVE.money+' кр';SAVE.ship=empty?null:D;
  SAVE.plan=pePlan();if(typeof store==='function')store();
  shipReload();toast('Лодка перестроена'+(pay>0?' за '+pay+' кр':pay<0?', возврат '+(-pay)+' кр':'')+' — так она и выйдет в рейс')}
 PE=null;ov.hidden=true}
// пересобрать лодку у причала с новой планировкой (как после рейса)
function shipReload(){if(!S||!S.docked)return;newGame({dock:true});if(S.shape&&ST){const pf=ST.p.f,px=ST.p.x,dr=ST.drain;buildStation();ST.drain=dr;if(ST.decks[pf]){ST.p.f=pf;const d=ST.decks[pf];ST.p.x=clamp(px,d.x0+12,d.x1-12);ST.pf=ST.floors[pf]}S.doors[0].open=ST.dm==='side'}if(typeof ST!=='undefined'&&ST&&ST.drain>0)S.doors[0].open=false;
 S.wires=null;if(typeof wallP!=='undefined')wallP=null;if(typeof INT!=='undefined'){INT=null;EXT=null}S.P.room=S.locks[0].r;S.P.x=ROOMS[S.P.room].cx;S.P.y=ROOMS[S.P.room].floor;if(typeof invDirty!=='undefined')invDirty=1}
function planResize(){const c=$('planc'),r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);c.width=Math.max(1,r.width*k|0);c.height=Math.max(1,r.height*k|0);if(PE)PE.k=k}
function peFit(){const c=$('planc'),pad=12*PE.k,sw=(GW+1)*T,sh=GH*T,z=Math.min((c.width-pad*2)/sw,(c.height-pad*2)/sh);PE.vw={z,cx:sw/2,cy:sh/2,z0:z};peScale()}
function peV(){const c=$('planc'),v=PE.vw;return{z:v.z,ox:c.width/2-v.cx*v.z,oy:c.height/2-v.cy*v.z}}
function peZoom(f,sx,sy){const c=$('planc'),v=PE.vw;if(sx===undefined){sx=c.width/2;sy=c.height/2}const V=peV(),wx=(sx-V.ox)/V.z,wy=(sy-V.oy)/V.z;
 v.z=clamp(v.z*f,v.z0*.8,Math.max(v.z0*5,3*PE.k));v.cx=wx-(sx-c.width/2)/v.z;v.cy=wy-(sy-c.height/2)/v.z;peScale()}
function peScale(){$('planfit').textContent=Math.round(100*PE.vw.z/PE.vw.z0)+'%'}
function peTile(x,y){return[Math.floor(x/T),Math.floor(y/T)]}
function roomAt(x,y){const[tx,ty]=peTile(x,y);const r=PE.ra[ty]&&PE.ra[ty][tx];return r>=0?r:-1}

/* ---------- отрисовка ---------- */
function peArmor(){// броня: каждый блок разбит на 4 четвертинки; кэш до изменения схемы
 if(PE.cache&&PE.cache.ver===PE.ver)return PE.cache.c;const c=document.createElement('canvas'),s=2;c.width=(GW+1)*T*s;c.height=GH*T*s;const g=c.getContext('2d');g.scale(s,s);
 g.save();g.beginPath();if(PE.skin)skinPath(g,PE.rooms,PE.D.square?0:T+7);else g.roundRect(T,0,HR*T,GH*T,40);g.clip();
 for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++){if(PE.ra[y][x]>=0||PE.skin&&!PE.skin[y][x])continue;const hull=PE.skin?PE.skin[y][x]===1:y===0||y===GH-1||x===1||x===HR,X0=x*T,Y0=y*T,h2=T/2;
  if(!hull&&interiorPanel(g,X0,Y0,PE.ra[y][x-1]>=0||PE.ra[y][x+1]>=0))continue;
  g.fillStyle=hull?'#232c31':'#33414a';g.fillRect(X0,Y0,T,T);g.fillStyle=hull?'#2f3a41':'#43535c';
  for(const[a,b]of[[0,0],[h2,0],[0,h2],[h2,h2]])g.fillRect(X0+a+1,Y0+b+1,h2-2,h2-2);
  g.fillStyle='rgba(255,255,255,.07)';g.fillRect(X0,Y0,T,1);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X0,Y0+T-1,T,1);g.fillRect(X0+T-1,Y0,1,T);
  g.fillStyle=hull?'#5a6870':'#76868e';g.fillRect(X0+h2-1,Y0+h2-1,2,2);
  if(hull&&peRing(x,y)){const ty=peHullType(x,y);peHullTile(g,X0,Y0,ty,ty==='q'?peQMask(x,y):0);
   if(PE.tool==='arm'){g.strokeStyle='rgba(120,230,255,.35)';g.lineWidth=1;g.strokeRect(X0+.5,Y0+.5,T-1,T-1)}}}
 g.restore();g.strokeStyle='#8aa0aa';g.lineWidth=2;g.beginPath();if(!PE.skin)g.roundRect(T,0,HR*T,GH*T,40);g.stroke();
 PE.rooms.forEach(r=>{const w=r.wd*T,h=r.ht*T;g.fillStyle=r.bal?'#0c2636':r.user?'#123a40':'#17252c';g.fillRect(r.L,r.top,w,h);
  g.strokeStyle='rgba(120,200,230,.07)';g.lineWidth=.5;g.beginPath();for(let x=r.L+12;x<r.R;x+=12){g.moveTo(x,r.top);g.lineTo(x,r.floor)}for(let y=r.top+12;y<r.floor;y+=12){g.moveTo(r.L,y);g.lineTo(r.R,y)}g.stroke();
  g.strokeStyle='rgba(120,200,230,.16)';g.beginPath();for(let x=r.L+T;x<r.R;x+=T){g.moveTo(x,r.top);g.lineTo(x,r.floor)}for(let y=r.top+T;y<r.floor;y+=T){g.moveTo(r.L,y);g.lineTo(r.R,y)}g.stroke();
  if(!r.bal){const fl=r.floor;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(r.L,fl-14,w,6);g.fillStyle='#2a2e30';g.fillRect(r.L,fl-8,w,8);const gr=g.createLinearGradient(0,fl-8,0,fl-3);gr.addColorStop(0,'#7a7466');gr.addColorStop(1,'#4a463e');g.fillStyle=gr;g.fillRect(r.L,fl-8,w,4);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.beginPath();for(let x=r.L;x<r.R;x+=5){g.moveTo(x,fl-8);g.lineTo(Math.min(r.R,x+3),fl-4)}g.stroke()}else{g.fillStyle='#2c3a40';g.fillRect(r.L,r.floor-3,w,3)}});
 paintPanoramas(g,panoramaGroups(PE.D,PE.rooms),'plan');
 PE.cache={ver:PE.ver,c};return c}
function planLoop(ts){if(!PE||PE.test)return;const dt=Math.min(.05,ts/1000-(PE.t||ts/1000));PE.t=ts/1000;peKeys(dt);const c=$('planc');if($('peSheet')?.open)return;peDraw(c.getContext('2d'),c,peV());peOverview()}
function peDraw(g,c,V){const t=PE.t,z=V.z;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#050d13';g.fillRect(0,0,c.width,c.height);
 g.strokeStyle='rgba(60,120,150,.12)';g.lineWidth=1;const st=T*z;g.beginPath();for(let x=V.ox%st;x<c.width;x+=st){g.moveTo(x,0);g.lineTo(x,c.height)}for(let y=V.oy%st;y<c.height;y+=st){g.moveTo(0,y);g.lineTo(c.width,y)}g.stroke();
 g.setTransform(z,0,0,z,V.ox,V.oy);g.drawImage(peArmor(),0,0,(GW+1)*T,GH*T);
 if(PE.skin&&PE.rooms.length){
  const eng=PE.devs.findIndex(d=>d.k==='engine');
  if(eng>=0){
   const [x,y]=sternMount(PE.rooms,PE.doors,PE.rooms[PE.pos[eng].r].floor-32);
   g.save();g.translate(x-35,y);paintedSternDrive(g,1);g.restore()
  }
 }
 for(const l of PE.lads){g.strokeStyle=l.st?'#a8884a':'#4ad0e0';g.lineWidth=2;g.beginPath();g.moveTo(l.x-6,l.y0);g.lineTo(l.x-6,l.y1);g.moveTo(l.x+6,l.y0);g.lineTo(l.x+6,l.y1);g.stroke();g.lineWidth=1.4;g.beginPath();for(let y=l.y0+6;y<l.y1;y+=9){g.moveTo(l.x-6,y);g.lineTo(l.x+6,y)}g.stroke()}
 // приборы настоящими моделями: на время рисования подставляем отсеки схемы
 const keep=ROOMS.slice(),X0=X,rs0=S.rs;setRooms(PE.rooms);X=g;S.rs=PE.rooms.map((_,i)=>rs0[i]||{w:0,o2:1,fire:0,smoke:0,tmp:15,leak:0});
 try{if(!PE.plain&&!PE.clean)PE.rooms.forEach((r,i)=>{if(r.bal||PE.D.np.includes(i))return;const si=PE.D.shape?99:PE.D.blank?(BLANK0[i]!==undefined?BLANK0[i]:99):i;g.save();g.globalAlpha=.85;g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();try{props(g,si,r)}catch(e){}g.restore()});
  for(const p of PE.pfs||[])pfDraw(g,p.L,p.R,p.y,PE.tool==='plat'||PE.tool==='del');
  if(!PE.plain&&!PE.clean)PE.rooms.forEach((r,i)=>{
   const fixtures=roomLamps(r,i,PE.D);
   if(fixtures.length)drawRoomLamps(g,{...r,fixtures},true)
  });
  PE.D.dc.forEach(q=>{const r=PE.rooms[q[1]];
   if(isTray(q[0])){if(!PE.plain&&!PE.clean)drawCableTray(g,q,r);return}
   if(Object.hasOwn(LAMP_ART,q[0]))return;
   if(q[0]==='cableLoop'){if(r&&!PE.clean&&cableAnchor(r,q[2],PE.skin))drawCable(g,q[2],r);return}
   if(r&&!r.bal&&!PE.plain&&!PE.clean)decoDraw(g,q[0],q[2],q[4]?Object.assign({},r,{floor:pfFloor(r,q[4])}):r)});if(!PE.plain)peBoxes().forEach(b=>{const q=peBoxXY(b);if(!q)return;g.save();try{drawBox({n:b.n||'Щит '+(b.i+1),px:q[0],py:q[1],cond:100,main:true,wires:[],spark:0,i:b.i,r:b.r,feed:-1,heat:0},t)}catch(e){}g.restore()});
  PE.devs.forEach((d,i)=>{const p=PE.pos[i],r=PE.rooms[p.r];if(!r||(r.bal&&d.k!=='balA'&&d.k!=='balB'))return;if(PE.clean&&!PE.plain&&PE.tool)return;if(PE.plain){const w=planW(d),hh=TALL[d.k]&&TALL[d.k]<9?TALL[d.k]*28:40;g.fillStyle='#3a5560';g.strokeStyle='#8ab0bc';g.lineWidth=1;g.fillRect(p.px-w/2,pfFloor(r,p.pf)-hh,w,hh);g.strokeRect(p.px-w/2,pfFloor(r,p.pf)-hh,w,hh);return}const o=[d.px,d.py,d.r,d.box];d.px=p.px;d.py=pfFloor(r,p.pf);d.r=p.r;d.box=undefined;g.save();try{drawDev(d,t)}catch(e){}g.restore();if(!PE.plain)peBB(d);d.px=o[0];d.py=o[1];d.r=o[2];d.box=o[3]})}
 finally{X=X0;setRooms(keep);S.rs=rs0}
 for(const d of PE.doors){g.fillStyle=d.ol?'#ff8a5a':d.user?'#3ac8e0':d.tank?'#5a7a9a':'#c08a2a';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;
  if(d.v){const h=(d.y1-d.y0+1)*T;g.fillRect(d.x*T+7,d.y0*T,10,h);g.strokeRect(d.x*T+7,d.y0*T,10,h);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(d.x*T+11,d.y0*T+h/2,2,8)}
  else{g.fillRect(d.x*T+1,d.y0*T+8,T-2,8);g.strokeRect(d.x*T+1,d.y0*T+8,T-2,8)}
  if(d.ol&&d.k===0&&PE.D.shape&&d.v&&!peDhOn()){const R=PE.rooms[d.a],lf=R&&d.x<R.x0;g.font='700 16px Inter, sans-serif';g.textAlign='center';g.fillStyle='#ffd28a';g.fillText('⚓',d.x*T+12+(lf?-20:20),d.y0*T+14);g.textAlign='start'}}
 if(PE.D.shape&&PE.D.dh){const q=PE.D.dh,okh=!!dhGeo(PE.rooms,PE.D),hx=q[0]*T,hy=q[1]*T;g.fillStyle=okh?'#e0a940':'#ff5a4a';g.fillRect(hx-4,hy+8,T+8,8);g.fillStyle='#1a1a1a';for(let k=0;k<4;k++)g.fillRect(hx-2+k*8,hy+8,4,8);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;g.strokeRect(hx-4,hy+8,T+8,8);if(peDhOn()){g.font='700 16px Inter, sans-serif';g.textAlign='center';g.fillStyle='#ffd28a';g.fillText('⚓',hx+T/2,q[2]<0?hy-4:hy+T+18);g.textAlign='start'}}
 if(PE.drag&&PE.drag.t==='plat'){const c=pePfCand(PE.drag);if(c.L!==undefined){g.save();g.globalAlpha=.7;pfDraw(g,c.L,c.R,c.y,0);g.strokeStyle=c.why?'#ff6a5a':'#6effb0';g.lineWidth=2;g.setLineDash([5,3]);g.strokeRect(c.L,c.y-3,c.R-c.L,12);g.setLineDash([]);g.restore()}}
 if(!PE.plain&&!PE.clean)drawTrayPassages(g,PE.D,PE.rooms,PE.doors);
 if(PE.drag?.t==='tray'&&PE.drag.part){
  g.save();g.globalAlpha=.7;drawCableTray(g,PE.drag.part,PE.rooms[PE.drag.r]);g.restore()
 }
 peSpawnDraw(g,t);peGunsDraw(g,t);if(PE.tool==='wire'||PE.tool==='ctl'||PE.tool==='bx')peWireDraw(g,t);else if(PE.tool==='tray')peRuns(g,t,null,true);
 g.textBaseline='top';const fs=clamp(10*PE.k/z,8,18);PE.rooms.forEach(r=>{g.font='600 '+fs+'px Inter, sans-serif';g.fillStyle=r.user?'rgba(120,230,255,.95)':'rgba(230,200,120,.9)';
  if((PE.tool&&PE.grp==='wires')||r.wd*T<fs*2.6)return;g.fillText(PE.D.shape&&r.bal?(PE.D.add[r.idx][5]==="balA"?"Балласт 1":"Балласт 2"):r.n,r.L+3,r.top+3,r.wd*T-7);g.fillStyle='rgba(200,220,230,.5)';g.font='500 '+(fs*.85)+'px Inter, sans-serif';g.fillText(r.wd+'×'+r.ht,r.L+3,r.top+4+fs)});g.textBaseline='alphabetic';
 if(PE.tool==='dev')PE.devs.forEach((d,i)=>{const b=peBBof(i);if(!b)return;const p=PE.pos[i],r=PE.rooms[p.r],mv=planMovable(d),sel=PE.drag&&PE.drag.i===i||PE.fsel===i,bad=PE.drag&&PE.drag.i===i&&peHit(i,p.r,p.px);if(!mv&&!sel)return;
  g.strokeStyle=bad?'rgba(255,80,60,.95)':sel?'rgba(120,255,180,.95)':'rgba(120,220,255,.35)';g.lineWidth=sel?2:1;g.setLineDash(sel?[]:[4,3]);g.strokeRect(b.x0-2,b.y0-2,b.x1-b.x0+4,b.y1-b.y0+4);g.setLineDash([]);
  if(sel){g.fillStyle='rgba(120,255,180,.95)';g.font='700 10px Inter, sans-serif';g.textAlign='center';g.fillText((DN[d.k]||d.k)+' → '+r.n,(b.x0+b.x1)/2,b.y0-6);g.textAlign='start'}});
 if(PE.tool==='door'||PE.tool==='lad'){const hl=PE.tool==='lad';g.fillStyle='rgba(120,230,255,'+(.4+.25*Math.sin(t*4)).toFixed(2)+')';for(const s of peDoorSpots()){if(hl&&!s[2])continue;g.beginPath();g.arc(s[0],s[1],3.5,0,7);g.fill()}}
 if(PE.sel!=null&&PE.rooms[PE.sel]){const r=PE.rooms[PE.sel];g.strokeStyle='rgba(120,255,180,.95)';g.lineWidth=2;g.strokeRect(r.L-1,r.top-1,r.wd*T+2,r.ht*T+2);
  for(const h of peHandles(PE.sel)){g.fillStyle=PE.drag&&PE.drag.h===h.s?'#9affc8':'#2a8a5a';g.strokeStyle='#cfffe4';g.lineWidth=1.5;g.beginPath();g.arc(h.x,h.y,h.mv?12:9,0,7);g.fill();g.stroke();
   g.fillStyle='#fff';g.font='700 11px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(h.mv?'✥':h.v?'↕':'↔',h.x,h.y+.5);g.textAlign='start';g.textBaseline='alphabetic'}}
 if(PE.flash){const r=PE.rooms[PE.flash.r],k=t-PE.flash.t;if(!r||k>1.8)PE.flash=null;else{g.fillStyle='rgba(255,70,50,'+(.28*(1-k/1.8)).toFixed(3)+')';g.fillRect(r.L,r.top,r.wd*T,r.ht*T);g.strokeStyle='#ff5a40';g.lineWidth=3;g.strokeRect(r.L-1,r.top-1,r.wd*T+2,r.ht*T+2)}}
 if(PE.tool==='arm'){const D=PE.drag&&PE.drag.t==='paint'?PE.drag:null,mat=PE.mat||'h';if(D&&D.set){g.strokeStyle='#6effb0';g.lineWidth=2;for(const k of D.set){const[a,b]=k.split(',').map(Number);g.strokeRect(a*T+1,b*T+1,T-2,T-2)}const[hx,hy]=D.px!==undefined?[D.px,D.py]:[0,0];g.fillStyle='#0a1418';g.strokeStyle='#6effb0';g.lineWidth=1;g.font='700 11px Inter, sans-serif';const tx=D.set.size+' бл.',w=g.measureText(tx).width+10;g.fillRect(hx+12,hy-26,w,16);g.strokeRect(hx+12,hy-26,w,16);g.fillStyle='#bfffe0';g.fillText(tx,hx+17,hy-14)}
  else if(PE.hov&&!PE.drag){const b=peArmPick(...PE.hov);if(b){const[a,c]=b;g.save();g.globalAlpha=.75;peHullTile(g,a*T,c*T,mat,mat==='q'?peQMask(a,c):0);g.restore();g.strokeStyle='#6effb0';g.lineWidth=2;g.strokeRect(a*T,c*T,T,T)}}}
 peGhostDraw(g,t);
 if(PE.drag&&PE.drag.t==='new'&&PE.drag.o){const o=PE.drag.o,ok=PE.drag.ok;g.strokeStyle=ok?'rgba(110,255,176,.7)':'rgba(255,106,80,.7)';g.lineWidth=1.5;g.setLineDash([5,4]);g.strokeRect(o.x0*T,o.y0*T,(o.x1-o.x0+1)*T,(o.y1-o.y0+1)*T);g.setLineDash([]);if(PE.drag.q&&PE.drag.q.x1>=PE.drag.q.x0&&PE.drag.q.y1>=PE.drag.q.y0){const q=PE.drag.q;g.fillStyle=ok?'rgba(150,160,170,.28)':'rgba(255,80,60,.12)';g.fillRect(o.x0*T,o.y0*T,(o.x1-o.x0+1)*T,(o.y1-o.y0+1)*T)}}
 if(PE.drag&&(PE.drag.t==='new'||PE.drag.t==='split')&&PE.drag.q&&PE.drag.q.x1>=PE.drag.q.x0&&PE.drag.q.y1>=PE.drag.q.y0){const q=PE.drag.q,ok=PE.drag.ok,w=(q.x1-q.x0+1)*T,h=(q.y1-q.y0+1)*T;g.fillStyle=ok?'rgba(90,255,160,.22)':'rgba(255,80,60,.22)';g.strokeStyle=ok?'#6effb0':'#ff6a50';g.lineWidth=2;
  g.fillRect(q.x0*T,q.y0*T,w,h);g.strokeRect(q.x0*T,q.y0*T,w,h);g.fillStyle='#fff';g.font='700 11px Inter, sans-serif';g.fillText((q.x1-q.x0+1)+'×'+(q.y1-q.y0+1),q.x0*T+4,q.y0*T+h-5)}
 }
function peHandles(i){const r=PE.rooms[i],my=(r.top+r.floor)/2,H=[];if(rfix(i))return H;if(r.user)H.push({s:0,x:r.cx,y:my,mv:1});H.push({s:-1,x:r.L-T/2,y:my},{s:1,x:r.R+T/2,y:my});if(r.user)H.push({s:-2,x:r.cx,y:r.top-T/2,v:1},{s:2,x:r.cx,y:r.floor+T/2,v:1});return H}
// места, куда можно поставить дверь/люк (подсказка точками)
function peDoorSpots(){if(PE._sp&&PE._sp.ver===PE.ver)return PE._sp.s;const s=[],rs=PE.rooms,has=(a,b)=>PE.doors.some(d=>(d.a===a&&d.b===b)||(d.a===b&&d.b===a));
 rs.forEach((A,i)=>rs.forEach((B,j)=>{if(i===j||A.bal||B.bal||!PE.D.shape&&(!i||!j)||has(i,j))return;if(B.x0===A.x1+2&&A.y1===B.y1)s.push([(A.x1+1.5)*T,A.floor-T]);
  if(B.y0===A.y1+2){const x0=Math.max(A.x0,B.x0),x1=Math.min(A.x1,B.x1);for(let x=x0;x<=x1;x++)s.push([(x+.5)*T,(A.y1+1.5)*T,1])}}));
 PE._sp={ver:PE.ver,s};return s}
function peHit(i,r,px){const w=planW(PE.devs[i])/2;return PE.devs.some((q,j)=>j!==i&&PE.pos[j].r===r&&(PE.pos[j].pf||0)===(PE.pos[i].pf||0)&&Math.abs(PE.pos[j].px-px)<w+planW(q)/2-4)}

// точный контур прибора: рисуем его один раз на пустом холсте и ищем непрозрачные пиксели
const PEBB={};
function peBB(d){const key=d.k+'|'+(d.small?1:0)+'|'+(d.wpn?1:0)+'|'+(ROOMS[d.r]&&ROOMS[d.r].ht<3?1:0);if(PEBB[key])return PEBB[key];
 const W=280,H=240,ox=140,oy=200,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),X0=X,o=[d.px,d.py,d.box],rs0=S.rs;X=g;d.px=ox;d.py=oy;d.box=undefined;S.rs=ROOMS.map((_,i)=>rs0[i]||{w:0,o2:1,fire:0,smoke:0,tmp:15,leak:0});
 try{drawDev(d,0)}catch(e){}finally{X=X0;d.px=o[0];d.py=o[1];d.box=o[2];S.rs=rs0}
 // При открытии через file:// браузер может запретить чтение пикселей WebP.
 let a;
 try{a=g.getImageData(0,0,W,H).data}catch(e){
  if(e.name!=='SecurityError')throw e;
  const w=planW(d);return PEBB[key]={x0:-w/2,x1:w/2,y0:-40,y1:0}
 }
 let x0=W,x1=-1,y0=H,y1=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const w=planW(d);return PEBB[key]=x1<0?{x0:-w/2,x1:w/2,y0:-40,y1:0}:{x0:x0-ox,x1:x1+1-ox,y0:y0-oy,y1:Math.min(0,y1+1-oy)}}
function peBBof(i){const d=PE.devs[i],p=PE.pos[i],r=PE.rooms[p.r];if(!r)return null;const keep=ROOMS.slice();setRooms(PE.rooms);const dr=d.r;d.r=p.r;let b;try{b=peBB(d)}finally{d.r=dr;setRooms(keep)}const fl=pfFloor(r,p.pf);return{x0:p.px+b.x0,x1:p.px+b.x1,y0:fl+b.y0,y1:fl+b.y1}}
/* ---------- ввод ---------- */
// клавиатура: WASD/стрелки — камера, +/- — масштаб, 0 — вся лодка, 1–5 — материал корпуса
const PEK={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
function peKeys(dt){if(!PE||!PE.keys||!PE.keys.size||!PE.vw)return;let vx=0,vy=0;for(const k of PE.keys){const v=PEK[k];if(v){vx+=v[0];vy+=v[1]}}const sp=700*PE.k*dt/PE.vw.z;PE.vw.cx+=vx*sp;PE.vw.cy+=vy*sp}
function peKey(e,dn){if(!PE||$('plan').hidden||$('peSheet')?.open)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const c=e.code;
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&(c==='KeyZ'||c==='KeyY')){
  if(dn)peStep(c==='KeyY'||e.shiftKey?1:-1);
  e.preventDefault();e.stopImmediatePropagation();return
 }
 if(PEK[c]){if(dn)PE.keys.add(c);else PE.keys.delete(c);e.preventDefault();e.stopImmediatePropagation();return}if(!dn)return;
 if(c==='Equal'||c==='NumpadAdd'){peZoom(1.2)}else if(c==='Minus'||c==='NumpadSubtract'){peZoom(1/1.2)}else if(c==='Digit0'||c==='Numpad0'){peFit()}
 else if(/^Digit[1-5]$/.test(c)){if(PE.tool!=='arm')peTool('arm');peMat(HB_MAT[+c[5]-1][0])}else return;e.preventDefault();e.stopImmediatePropagation()}
const PEMI={};function peMatIcon(m){
 const key='hull_'+HULL_SURFACES[m];
 if(paintedReady(key))return PAINTED.images[key].src;
 if(PEMI[m])return PEMI[m];const c=document.createElement('canvas');c.width=c.height=T*2;const g=c.getContext('2d');g.scale(2,2);peHullTile(g,0,0,m,0);return PEMI[m]=c.toDataURL()}
function peMat(m){PE.mat=m;peCatUI();const q=HB_MAT.find(v=>v[0]===m);peMsg('Материал: '+q[2]+' — нажимай или веди по наружному корпусу')}
// протяжка по корпусу кладёт выбранный материал
function pePaint(x,y){const D=PE.drag;if(!D)return;const px=D.px===undefined?x:D.px,py=D.py===undefined?y:D.py,n=Math.max(1,Math.ceil(hyp(x-px,y-py)/(T/3)));D.px=x;D.py=y;
 for(let i=1;i<=n;i++){const qx=px+(x-px)*i/n,qy=py+(y-py)*i/n,[t0,u0]=peTile(qx,qy),k=t0+','+u0;if(D.last===k)continue;D.last=k;peArmTap(qx,qy,D.n++>0)}}
function planPt(e){const c=$('planc'),r=c.getBoundingClientRect(),V=peV(),sx=(e.clientX-r.left)*c.width/Math.max(1,r.width),sy=(e.clientY-r.top)*c.height/Math.max(1,r.height);return[(sx-V.ox)/V.z,(sy-V.oy)/V.z,sx,sy]}
function planDown(e){if(!PE)return;const c=$('planc');try{c.setPointerCapture(e.pointerId)}catch(_){}const[x,y,sx,sy]=planPt(e);PE.ptr.set(e.pointerId,[sx,sy]);
 if(PE.ptr.size===2){const state=PE.history[PE.step];if(!peSame(state,peSnapshot()))peRestore(state);PE.drag=null;const[a,b]=[...PE.ptr.values()];PE.pinch={d:hyp(a[0]-b[0],a[1]-b[1]),mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2};return}
 if(PE.ptr.size>2)return;PE.down={sx,sy,x,y,moved:false};const tool=PE.tool;
 if(e.button===1||e.button===2){PE.down.rb=1;PE.drag={t:'pan',cx:PE.vw.cx,cy:PE.vw.cy};return}
 if(tool==='tray'){
  const r=roomAt(x,y),R=PE.rooms[r],k=PE.tray||'trayStraight';
  if(k==='trayPass'||k==='remove'){PE.drag={t:'trayTap',k};return}
  if(R&&!R.bal){
   const [ax,ay]=peTrayPoint(R,r,x,y);
   PE.drag={t:'tray',r,k,x:ax,y:ay};return
  }
 }
 if(tool==='pano'){
  const room=roomAt(x,y);
  if(room<0||PE.rooms[room].bal){PE.drag={t:'pan',nt:1,cx:PE.vw.cx,cy:PE.vw.cy};peMsg('Выбери стену внутри сухого отсека',1);return}
  const [tx,ty]=peTile(x,y),base=PE.D.pg;
  PE.drag={t:'pano',room,x:tx,y:ty,base,erase:!!base[tx+','+ty]};
  pePanorama(x,y);return
 }
 if(tool==='arm'){PE.drag={t:'paint',last:'',n:0};pePaint(x,y);return}
 if(tool==='plat'){const r=roomAt(x,y),R=PE.rooms[r];if(R&&!R.bal&&!pePfAt(x,y)){PE.drag={t:'plat',r,ax:Math.floor(x/T),bx:Math.floor(x/T),h:clamp(Math.round((R.floor-y)/T),2,Math.max(2,R.ht-2))};pePfMsg(PE.drag);return}}
 if(tool==='wire'||tool==='ctl'){if(peWMode()==='pow'){const bi=peBoxAt(x,y);if(bi>=0){PE.drag={t:'feed',b:bi,x,y};return}}const i=peSockAt(x,y,peWMode());if(i>=0){PE.wsel=i;PE.drag={t:'wire',i,x,y};return}}
 if(tool==='wall'&&PE.sel!=null){const rr=12*PE.k/PE.vw.z+4;for(const h of peHandles(PE.sel))if(hyp(h.x-x,h.y-y)<Math.max(12,rr)){PE.drag={t:'wall',h:h.s,x0:x,y0:y,D0:JSON.stringify(PE.D),P0:JSON.stringify(PE.pos),last:h.s?0:'0,0'};if(!h.s)peMsg('Тащи отсек — он переедет вместе с мебелью');return}}
 if(tool==='room'){const[tx,ty]=peTile(x,y),A=roomAt(x,y);if(A<0){PE.drag={t:'new',a:[tx,ty],q:null,o:{x0:tx,x1:tx,y0:ty,y1:ty},ok:false};return}
  if(!PE.rooms[A].bal&&!rfix(A)){PE.drag={t:'split',A,ca:tx,ra:ty,q:null,ok:false,c:null};return}}
 if(tool==='dev'){const best=peDevAt(x,y);if(best>=0){const d=PE.devs[best],p=PE.pos[best];PE.fsel=best;peCatUI();if(!planMovable(d)){peMsg((DN[d.k]||d.k)+' закреплён — его не передвинуть',1);PE.drag={t:'pan',cx:PE.vw.cx,cy:PE.vw.cy,nt:1};return}
  PE.drag={t:'dev',i:best,dx:p.px-x,dy:pfFloor(PE.rooms[p.r],p.pf)-8-y,from:{r:p.r,px:p.px,pf:p.pf}};peMsg((DN[d.k]||d.k)+' — тащи в нужное место, шаг полблока');return}PE.fsel=-1;peCatUI()}
 if(e.pointerType!=='mouse'&&['buy','buyc','buym','deco'].includes(tool))PE.hov=[x,y];
 PE.drag={t:'pan',cx:PE.vw.cx,cy:PE.vw.cy}}
// сколько носа нужно, чтобы отсеки влезли (не короче, чем было до начала протяжки)
function peNeedLen(rs,L0){let mx=0;for(const r of rs)mx=Math.max(mx,r.x1);return clamp(Math.max(L0,mx-58),0,LENMAX)}
// Выделенные клетки — внутренность отсека. Если рамка задевает соседа, отступаем на одну клетку: переборка общая.
function peFitQ(q){const note=[];if(PE.D.shape&&PE.rooms.length){const a=Math.min(q.y0,...PE.rooms.map(r=>r.y0)),b=Math.max(q.y1,...PE.rooms.map(r=>r.y1)),lim=12+HTMAX;if(b-a+1>lim){note.push('лодка до '+lim+' блоков в высоту');if(q.y1>Math.max(...PE.rooms.map(r=>r.y1)))q.y1=a+lim-1;else q.y0=b-lim+1}}
 else if(PE.D.shape){if(q.y1-q.y0+1>12+HTMAX)q.y1=q.y0+11+HTMAX}
 else if(q.y0<IY0||q.y1>(GH-2)){note.push('лодка до '+((GH-2)-IY0+1)+' блоков в высоту');q.y0=Math.max(q.y0,IY0);q.y1=Math.min(q.y1,(GH-2))}
 if(q.x0<IX0){note.push('левее корма не строится');q.x0=IX0}if(q.x1>58+LENMAX){note.push('длиннее '+(61+LENMAX)+' блоков нельзя');q.x1=58+LENMAX}
 for(let pass=0;pass<8;pass++){let hit=false;
  for(const r of PE.rooms){if(!(r.x0-1<=q.x1&&r.x1+1>=q.x0&&r.y0-1<=q.y1&&r.y1+1>=q.y0))continue;hit=true;
   const c=[['x0',r.x1+2,r.x1+2-q.x0],['x1',r.x0-2,q.x1-r.x0+2],['y0',r.y1+2,r.y1+2-q.y0],['y1',r.y0-2,q.y1-r.y0+2]].filter(([k,v])=>k[1]==='0'?v<=q[k.replace('0','1')]:v>=q[k.replace('1','0')]).sort((a,b)=>a[2]-b[2])[0];
   if(!c){q.x1=q.x0-1;return note}q[c[0]]=c[1];if(!note.includes('стена общая с соседом'))note.push('стена общая с соседом')}
  if(!hit)break}
 return note}
// рамка — внешний габарит вместе с обшивкой: внутренность на клетку меньше с каждой стороны
function peNewQ(tx,ty){const D=PE.drag,a=D.a,o={x0:Math.min(a[0],tx),x1:Math.max(a[0],tx),y0:Math.min(a[1],ty),y1:Math.max(a[1],ty)},q={x0:o.x0+1,x1:o.x1-1,y0:o.y0+1,y1:o.y1-1};D.o=o;const note=peFitQ(q),w=q.x1-q.x0+1,h=q.y1-q.y0+1;D.q=q;
 if(D.L0===undefined)D.L0=PE.D.len||0;{const L1=peNeedLen([q],D.L0);if(L1!==(PE.D.len||0)){PE.D.len=L1;setLen(L1);PE.cache=null;peBuild()}}
 const why=w<2||h<2?'Тяни дальше: отсек от 2×2 блоков внутри (рамка с обшивкой — от 4×4)':peCheckRooms(PE.rooms.concat([mkRoom(Object.assign({n:'?'},q))]),!!PE.D.shape);D.ok=!why;peMsg(why||'Новый отсек '+w+'×'+h+(note.length?' ('+note.join(', ')+')':'')+' — отпусти, чтобы построить',!!why&&w>=2&&h>=2)}
function planMove(e){if(!PE||!PE.ptr.has(e.pointerId))return;const[x,y,sx,sy]=planPt(e);PE.ptr.set(e.pointerId,[sx,sy]);
 if(PE.pinch){if(PE.ptr.size===2){const[a,b]=[...PE.ptr.values()],d=hyp(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,P=PE.pinch;
  PE.vw.cx-=(mx-P.mx)/PE.vw.z;PE.vw.cy-=(my-P.my)/PE.vw.z;if(P.d>10)peZoom(d/P.d,mx,my);P.d=d;P.mx=mx;P.my=my}return}
 const D=PE.drag;if(!D)return;if(PE.down&&hyp(sx-PE.down.sx,sy-PE.down.sy)>8*PE.k)PE.down.moved=true;
 if(D.t==='tray'){D.part=peTrayDrag(D,x,y);return}
 if(D.t==='pano'){pePanorama(x,y);return}
 if(D.t==='paint'){pePaint(x,y);return}
 if(D.t==='wire'||D.t==='feed'){D.x=x;D.y=y;if(PE.down.moved)D.mv=1;return}
 if(D.t==='pan'){if(PE.down.moved||PE.down.rb){PE.vw.cx=D.cx-(sx-PE.down.sx)/PE.vw.z;PE.vw.cy=D.cy-(sy-PE.down.sy)/PE.vw.z}return}
 if(D.t==='new'){const[tx,ty]=peTile(x,y);peNewQ(tx,ty);return}
 if(D.t==='plat'){D.bx=Math.floor(x/T);pePfMsg(D);return}
 if(D.t==='split'){if(!PE.down.moved)return;const cx=Math.floor(x/T),cy=Math.floor(y/T),c=Math.abs(cy-D.ra)>Math.abs(cx-D.ca)?peSplitH(D.A,D.ra,cy):peSplitCand(D.A,D.ca,cx);D.c=c;D.q=c.q;D.ok=!c.why;peMsg(c.why||'Отделить '+(c.q.x1-c.q.x0+1)+'×'+(c.q.y1-c.q.y0+1)+' от «'+PE.rooms[D.A].n+'» — отпусти',!!c.why);return}
 if(D.t==='dev'){const p=PE.pos[D.i];let r=-1;PE.rooms.forEach((q,i)=>{if(!q.bal&&x>=q.L-4&&x<=q.R+4&&y>=q.top-10&&y<=q.floor+14)r=i});if(r<0)return;const R=PE.rooms[r],hw=planW(PE.devs[D.i])/2;
  p.r=r;p.px=clamp(Math.round((x+D.dx)/12)*12,R.L+hw+2,R.R-hw-2);p.pf=pfLevel(PE.pfs,r,p.px,y+(D.dy||0));return}
 if(D.t==='wall'&&!D.h){peMoveDrag(D,x,y);return}
 if(D.t==='wall'){const s=D.h,n=Math.abs(s)===1?Math.round((x-D.x0)/T):Math.round((y-(D.k0||0)*T-D.y0)/T);if(n===D.last)return;const D0=JSON.parse(D.D0),rs=shipRooms(D0),i=PE.sel;
  if(Math.abs(s)===1){const{left,right}=wallSets(rs,i,s);for(const j of[...left,...right])if(rfix(j)){peMsg('Эта переборка закреплена (шлюз, балласт)',1);return}
   for(const j of left){const r=rs[j];peSetRect(D0,j,r.x0,r.x1+n,r.y0,r.y1)}for(const j of right){const r=rs[j];peSetRect(D0,j,r.x0+n,r.x1,r.y0,r.y1)}}
  else{const r=rs[i];if(s<0)peSetRect(D0,i,r.x0,r.x1,r.y0+n,r.y1);else peSetRect(D0,i,r.x0,r.x1,r.y0,r.y1+n)}
  const L0=D0.len||0,L1=peNeedLen(shipRooms(D0),L0);D0.len=L1;setLen(L1);
  const k=PE.D.shape?peHtFit(D0):0;const why=peCheck(shipRooms(D0),D0);if(why){setLen(PE.D.len||0);if(PE.D.shape)setHt(PE.D.ht||0);peMsg(why,1);return}if(L1!==(PE.D.len||0)||k!==(D.k0||0))PE.cache=null;if(PE.D.shape){PE.vw.cy+=(k-(D.k0||0))*T;D.k0=k}PE.D=D0;D.last=n;peBuild();peCatUI();const r=PE.rooms[i];peMsg(r.n+': '+r.wd+'×'+r.ht+' блоков'+(L1>L0?' · корпус удлинён на '+(L1-L0):''))}}
// перенос своего отсека целиком: мебель, декор, щитки, лестницы и стекло едут с ним; двери, что потеряли стену, убираются
function peMoveRoom(D,pos,i,dx,dy){const nb=nBase(D),a=D.add[i-nb];if(!a)return'Этот отсек не переносится';const R=shipRooms(D)[i],inR=(x,y)=>x>=R.x0&&x<=R.x1&&y>=R.y0&&y<=R.y1;
 a[1]+=dx;a[2]+=dx;a[3]+=dy;a[4]+=dy;const px=dx*T;
 D.lad.forEach(l=>{if(l.r===i)l.x+=dx});(D.pf||[]).forEach(q=>{if(q[0]===i){q[1]+=dx;q[2]+=dx}});D.dc.forEach(q=>{if(q[1]===i)q[2]+=px});(D.sp||[]).forEach(q=>{if(q[1]===i)q[2]+=px});D.bx.forEach(q=>{if(q[0]===i)q[1]+=px});pos.forEach(p=>{if(p.r===i)p.px+=px});
 if(D.pg){const o={};for(const k in D.pg){const[x,y]=k.split(',').map(Number);o[inR(x,y)?(x+dx)+','+(y+dy):k]=D.pg[k]}D.pg=o}
 if(D.dh&&D.dh[0]>=R.x0&&D.dh[0]<=R.x1&&(D.dh[1]===R.y0-1||D.dh[1]===R.y1+1)){D.dh[0]+=dx;D.dh[1]+=dy}
 const rs=shipRooms(D),n0=D.dr.length;D.dr=D.dr.filter(o=>o.a!==i&&o.b!==i||doorGeo(rs,o));D.ol=D.ol.filter(q=>q[0]!==i||olGeo(rs,q,!!D.shape));if(D.dh&&D.shape&&!dhGeo(rs,D))D.dh=null;
 return n0-D.dr.length}
function peMoveDrag(D,x,y){const dx=Math.round((x-D.x0)/T),dy=Math.round((y-D.y0)/T)-(D.k0||0),key=dx+','+dy;if(key===D.last)return;
 const D0=JSON.parse(D.D0),pos=JSON.parse(D.P0),i=PE.sel,lost=peMoveRoom(D0,pos,i,dx,dy);if(typeof lost==='string'){peMsg(lost,1);return}
 const L0=D0.len||0,L1=peNeedLen(shipRooms(D0),L0);D0.len=L1;setLen(L1);const k=PE.D.shape?peHtFit(D0):0,keep=PE.pos;PE.pos=pos;const why=peCheck(shipRooms(D0),D0);PE.pos=keep;
 if(why){setLen(PE.D.len||0);if(PE.D.shape)setHt(PE.D.ht||0);D.bad=1;peMsg('Сюда нельзя: '+why,1);return}D.bad=0;
 PE.cache=null;if(PE.D.shape){PE.vw.cy+=(k-(D.k0||0))*T;D.k0=k}PE.D=D0;PE.pos=pos;D.last=key;peBuild();peCatUI();peMsg(PE.rooms[i].n+' переезжает'+(lost?' · двери к нему убраны ('+lost+') — поставь новые':''))}
function planUp(e){if(!PE||!PE.ptr.has(e.pointerId))return;PE.ptr.delete(e.pointerId);if(PE.pinch){if(!PE.ptr.size)PE.pinch=null;PE.drag=null;return}const D=PE.drag;PE.drag=null;if(!D)return;const dn=PE.down||{};if(D.t==='pano'){peCatUI();return}
 if(D.t==='trayTap'){
  if(!dn.moved)(D.k==='trayPass'?peTrayPassTap:peTrayRemove)(...planPt(e));
  return
 }
 if(D.t==='tray'){
  const part=peTrayDrag(D,...planPt(e));
  if(!part){peMsg(TRAY_TOOLS[D.k][2],1);return}
  if(!PE.D.dc.some(q=>q.length===part.length&&q.every((v,i)=>v===part[i]))){
   PE.D.dc=[...PE.D.dc,part];peCostUI();peMsg('Лоток установлен')
  }
  return
 }
 if(D.t==='new'){if(!D.ok&&D.L0!==undefined&&(PE.D.len||0)!==D.L0){PE.D.len=D.L0;setLen(D.L0);PE.cache=null;peBuild()}if(D.ok){const q=D.q,n=PE.D.add.length+1,corr=q.y1-q.y0+1<=2&&q.x1-q.x0+1>=4;PE.D.add.push([(corr?'Коридор ':'Отсек ')+n,q.x0,q.x1,q.y0,q.y1]);peBuild();
   const i=PE.rooms.length-1;peTool('wall');PE.sel=i;peCatUI();peMsg('Построен «'+PE.rooms[i].n+'». Теперь поставь дверь или люк (🚪), чтобы туда можно было пройти')}
  else if(!dn.moved)peTap(dn.x,dn.y);return}
 if(D.t==='split'){if(D.ok){const c=D.c;PE.D=c.D;PE.pos=c.pos;peBuild();peTool('wall');PE.sel=c.N;peMsg('Отделён «'+PE.rooms[c.N].n+'». Двери на этой стороне теперь ведут в него; поставь дверь (🚪) в новую переборку')}else if(!dn.moved)peTap(dn.x,dn.y);return}
 if(D.t==='dev'){const p=PE.pos[D.i];if(peHit(D.i,p.r,p.px)){p.r=D.from.r;p.px=D.from.px;p.pf=D.from.pf;peMsg('Там уже стоит другой прибор — вернул на место',1)}else peMsg((DN[PE.devs[D.i].k]||PE.devs[D.i].k)+' → '+PE.rooms[p.r].n+(p.pf?' · на платформе'+(p.pf>=3?': боты не лазят на платформы — на такой высоте им не дотянуться':''):''));return}
 if(D.t==='wall')return;
 if(D.t==='plat'){if(!dn.moved){peTap(dn.x,dn.y);return}const c=pePfCand(D);if(c.why){peMsg(c.why,1);return}PE.D.pf.push(c.q);peBuild();peCostUI();peMsg('Платформа '+(c.q[2]-c.q[1]+1)+' бл. на высоте '+c.q[3]+' над полом «'+PE.rooms[D.r].n+'». Поставь лестницу (🚪 Проходы → 🪜), чтобы подняться');return}
 if(D.t==='feed'){if(!D.mv){peWireTap(dn.x,dn.y);return}PE.wsel=null;const tg=peBoxAt(D.x,D.y),R=peReac();if(tg>=0&&tg!==D.b)peSetFeed(D.b,tg);else if(R&&hyp(R[0]-D.x,R[1]-D.y)<40||peDevAt(D.x,D.y)>=0&&PE.devs[peDevAt(D.x,D.y)].k==='reactor')peSetFeed(D.b,-1);else peMsg('Отпусти кабель на другом щитке или на реакторе',1);return}
 if(D.t==='wire'&&D.mv&&PE.tool==='ctl'&&CTLK.includes(PE.devs[D.i].k)){const k=PE.devs[D.i].k,N=peNavSock(),di=peDevAt(D.x,D.y);PE.wsel=null;if(!N){peMsg('Сначала поставь штурвал (Оборудование → Машины)',1);return}
  peSetCl(k,hyp(N[0]-D.x,N[1]-D.y)<40||di>=0&&PE.devs[di].k==='nav');return}
 if(D.t==='wire'){if(D.mv){const tg=peWMode()==='pow'?peBoxAt(D.x,D.y):peGunAt(D.x,D.y);if(tg>=0)peLink(D.i,tg);else peMsg(peWMode()==='pow'?'Отпусти провод на щитке':'Отпусти на пушке',1)}else peWireTap(dn.x,dn.y);return}
 if(D.t==='pan'&&!dn.moved&&!dn.rb&&!D.nt)peTap(dn.x,dn.y)}
// короткое нажатие
function peTap(x,y){const tool=PE.tool,r=roomAt(x,y);
 if(tool==='wall'||tool==='room'){if(r<0){PE.sel=null;peCatUI();if(tool==='room')peMsg(TOOLS.find(q=>q[0]==='room')[3]);return}if(tool==='room')peTool('wall');PE.sel=r;
  peCatUI();peMsg(rfix(r)?PE.rooms[r].n+' закреплён — его стены не двигаются':PE.rooms[r].n+' '+PE.rooms[r].wd+'×'+PE.rooms[r].ht+' — тяни зелёные стрелки');return}
 if(tool==='door'){peDoorTap(x,y);return}
 if(tool==='olock'){peOlTap(x,y);return}
 if(tool==='dhatch'){peDhTap(x,y);return}
 if(tool==='arm'){peArmTap(x,y);return}
 if(tool==='buy'||tool==='buyc'||tool==='buym'){peBuyTap(x,y);return}
 if(tool==='deco'){peDecoTap(x,y);return}
 if(tool==='gun'||tool==='gadd'||tool==='gdel'){peGunTap(x,y);return}
 if(tool==='bx'){peBxTap(x,y);return}
 if(tool==='spawn'){peSpawnTap(x,y);return}
 if(tool==='wire'||tool==='ctl'){peWireTap(x,y);return}
 if(tool==='lad'){const ul=PE.lads.find(l=>l.q&&Math.abs(l.x-x)<10&&y>l.y0&&y<l.y1);if(ul){PE.D.lad.splice(PE.D.lad.indexOf(ul.q),1);peBuild();peMsg('Лестница убрана');return}
  if(PE.grp==='furn'){const j=peDecoAt(x,y);if(j>=0){const q=PE.D.dc.splice(j,1)[0];PE.cache=null;peCostUI();peMsg('Убрано: '+(DECO[q[0]]||{n:'декор'}).n);return}peMsg('Нажми на поставленную мебель или декор — уберёшь. Отсеки сносятся в «Отсеки»',1);return}
  const hd=PE.doors.find(d=>!d.v&&peNearDoor(d,x,y));if(hd){if(hd.user)peDelDoor(hd.k);else peDelStock(hd);return}
  const hc=peHatchAt(x,y);if(hc){if(PE.doors.some(d=>(d.a===hc.a&&d.b===hc.b)||(d.a===hc.b&&d.b===hc.a))){peMsg('Между этими отсеками уже есть проход',1);return}PE.D.dr.push(hc);peBuild();peMsg('Люк с лестницей: '+PE.rooms[hc.a].n+' ↕ '+PE.rooms[hc.b].n);return}
  if(r<0){peMsg('Нажми на перекрытие между этажами (светящиеся точки) или внутри отсека',1);return}const R=PE.rooms[r];if(R.bal){peMsg('В цистерну лестницу не поставить',1);return}if(R.ht<3){peMsg('Отсек низкий — лестница не нужна. Нажми на перекрытие (точки), чтобы сделать люк на другой этаж',1);return}const tx=Math.floor(x/T);
  if(PE.lads.some(l=>Math.abs(l.x-(tx+.5)*T)<T&&l.y1>R.top&&l.y0<R.floor)){peMsg('Здесь уже есть лестница',1);return}PE.D.lad.push({r,x:tx});peBuild();peMsg('Лестница во всю высоту «'+R.n+'»');return}
 if(tool==='plat'||tool==='del'){const pf=pePfAt(x,y);if(pf){PE.D.pf.splice(PE.D.pf.indexOf(pf.q),1);peBuild();peCostUI();peMsg('Платформа убрана');return}if(tool==='plat'){peMsg(TOOLS.find(q=>q[0]==='plat')[3]);return}}
 if(tool==='del'){if(PE.rooms[r]?.bal&&PE.D.shape){peTank(r,'');return}const di=peDevAt(x,y);if(di>=0&&PE.devs[di].ex){peDelDev(di);return}const ud=PE.doors.find(d=>peNearDoor(d,x,y));if(ud){if(ud.ol)peOlDel(ud.k);else if(ud.user)peDelDoor(ud.k);else peDelStock(ud);return}
  const ul=PE.lads.find(l=>l.q&&Math.abs(l.x-x)<10&&y>l.y0&&y<l.y1);if(ul){PE.D.lad.splice(PE.D.lad.indexOf(ul.q),1);peBuild();peMsg('Лестница убрана');return}
  if(PE.grp==='furn'){const j=peDecoAt(x,y);if(j>=0){const q=PE.D.dc.splice(j,1)[0];PE.cache=null;peCostUI();peMsg('Убрано: '+(DECO[q[0]]||{n:'декор'}).n);return}peMsg('Нажми на поставленную мебель или декор — уберёшь. Отсеки сносятся в «Отсеки»',1);return}
  if(r<0){peMsg('Нажми свой отсек, дверь или лестницу',1);return}if(!PE.rooms[r].user){peMsg('Заводской отсек не сносится — двигай его переборки (👆 Выбрать)',1);return}peDelRoom(r)}}
// отделить верх или низ отсека A: новый отсек во всю ширину A, между ними перекрытие в 1 блок
function peSplitH(A,ra,rb){const rs=PE.rooms,R=rs[A];let y0=clamp(Math.min(ra,rb),R.y0,R.y1),y1=clamp(Math.max(ra,rb),R.y0,R.y1);const low=R.y1-y1<=y0-R.y0;if(low)y1=R.y1;else y0=R.y0;
 const q={x0:R.x0,x1:R.x1,y0,y1};if(y1-y0+1<2)return{q,why:'Тяни дальше: новый этаж от 2 блоков в высоту'};if(R.ht-(y1-y0+1)-1<2)return{q,why:'От «'+R.n+'» должно остаться хотя бы 2 блока в высоту — отсеку нужно от 5 блоков'};
 const D=cloneD(PE.D),N=rs.length,pos=PE.pos.map(p=>({r:p.r,px:p.px,pf:p.pf})),inN=yy=>yy>=y0&&yy<=y1;
 const side=(o,v,yy)=>v?inN(yy):(low?rs[o].y0>R.y1:rs[o].y1<R.y0);
 if(low)peSetRect(D,A,R.x0,R.x1,R.y0,y0-2);else peSetRect(D,A,R.x0,R.x1,y1+2,R.y1);
 D.add.push(['Отсек '+(D.add.length+1),q.x0,q.x1,y0,y1]);
 stockList(D).forEach((d,i)=>{if(d.outer||D.xd.includes(i))return;const ab=stockAB(D,i);if(!ab.includes(A))return;const o=ab[0]===A?ab[1]:ab[0];if(side(o,d.v,d.y1))D.sd[i]=ab.map(k=>k===A?N:k)});
 D.dr.forEach(o=>{if(o.a!==A&&o.b!==A)return;const ot=o.a===A?o.b:o.a;if(side(ot,o.v,rs[ot]?rs[ot].y1:0)){if(o.a===A)o.a=N;else o.b=N}});
 // всё, что стоит на полу (щитки, декор, мебель, шлюз, лестницы), уходит в нижнюю часть
 if(low){for(const b of D.bx)if(b[0]===A)b[0]=N;for(const p of D.dc)if(p[1]===A)p[1]=N;for(const p of D.sp||[])if(p[1]===A)p[1]=N;for(const q2 of D.ol)if(q2[0]===A)q2[0]=N;D.lad.forEach(l=>{if(l.r===A)l.r=N});pos.forEach(p=>{if(p.r===A)p.r=N})}
 const keep=PE.pos;PE.pos=pos;const why=peCheck(shipRooms(D),D);PE.pos=keep;return{q,why,D,pos,N}}
// отделить часть отсека A: новый отсек во всю высоту A у ближайшей боковой стены, между ними переборка в 1 блок
function peSplitCand(A,ca,cb){const rs=PE.rooms,R=rs[A];let x0=clamp(Math.min(ca,cb),R.x0,R.x1),x1=clamp(Math.max(ca,cb),R.x0,R.x1);const right=R.x1-x1<=x0-R.x0;if(right)x1=R.x1;else x0=R.x0;
 const q={x0,x1,y0:R.y0,y1:R.y1};if(x1-x0+1<2)return{q,why:'Тяни дальше: новый отсек от 2 блоков в ширину'};if(R.wd-(x1-x0+1)-1<2)return{q,why:'От «'+R.n+'» должно остаться хотя бы 2 блока'};
 const D=cloneD(PE.D),N=rs.length,pos=PE.pos.map(p=>({r:p.r,px:p.px,pf:p.pf})),side=(o,v,x)=>v?(right?rs[o].x0>R.x1:rs[o].x1<R.x0):(x>=x0&&x<=x1);
 if(right)peSetRect(D,A,R.x0,x0-2,R.y0,R.y1);else peSetRect(D,A,x1+2,R.x1,R.y0,R.y1);
 const corr=R.ht<=2&&x1-x0+1>=4;D.add.push([(corr?'Коридор ':'Отсек ')+(D.add.length+1),x0,x1,R.y0,R.y1]);
 stockList(D).forEach((d,i)=>{if(d.outer||D.xd.includes(i))return;const ab=stockAB(D,i);if(!ab.includes(A))return;const o=ab[0]===A?ab[1]:ab[0];if(side(o,d.v,d.x))D.sd[i]=ab.map(k=>k===A?N:k)});
 D.dr.forEach(o=>{if(o.a!==A&&o.b!==A)return;const ot=o.a===A?o.b:o.a;if(side(ot,o.v,o.x)){if(o.a===A)o.a=N;else o.b=N}});
 for(const b of D.bx)if(b[0]===A&&b[1]>=x0*T&&b[1]<(x1+1)*T)b[0]=N;
 for(const p of D.dc)if(p[1]===A&&p[2]>=x0*T&&p[2]<(x1+1)*T)p[1]=N;for(const p of D.sp||[])if(p[1]===A&&p[2]>=x0*T&&p[2]<(x1+1)*T)p[1]=N;
 for(const q of D.ol)if(q[0]===A&&(q[1]>0)===right)q[0]=N;
 D.lad.forEach(l=>{if(l.r===A&&l.x>=x0&&l.x<=x1)l.r=N});(D.pf||[]).forEach(q=>{if(q[0]===A&&q[1]>=x0&&q[1]<=x1)q[0]=N});pos.forEach(p=>{if(p.r===A&&p.px>=x0*T&&p.px<=(x1+1)*T)p.r=N});
 const keep=PE.pos;PE.pos=pos;const why=peCheck(shipRooms(D),D);PE.pos=keep;return{q,why,D,pos,N}}
function peDhOn(){const D=PE.D;return !!(D.dh&&D.dh[3]&&dhGeo(PE.rooms,D))}
function peDhTap(x,y){const D=PE.D,cx=Math.floor(x/T);if(D.dh&&Math.abs(cx-D.dh[0])<=1&&Math.abs(Math.floor(y/T)-D.dh[1])<=1){D.dh=null;peBuild();peCatUI();peMsg('Стыковочный люк убран — станция будет стыковаться к шлюзу ⚓');return}
 const r=roomAt(x,y);if(r<0){peMsg('Нажми внутри отсека: у потолка — люк вверх, у пола — люк вниз',1);return}const Rm=PE.rooms[r];if(Rm.bal){peMsg('В цистерне люк не сделать',1);return}
 const sg=y<(Rm.top+Rm.floor)/2?-1:1,c=clamp(cx,Rm.x0,Rm.x1),q=[c,sg<0?Rm.y0-1:Rm.y1+1,sg,1],old=D.dh;D.dh=q;
 if(!dhGeo(PE.rooms,D)){D.dh=old;peMsg(sg<0?'Над этим местом другой отсек — люк вверх только туда, где снаружи вода':'Под этим местом другой отсек — люк вниз только туда, где снаружи вода',1);return}
 peBuild();peCatUI();peMsg('Стыковочный люк '+(sg<0?'вверх':'вниз')+' в «'+Rm.n+'»: станция пристыкуется '+(sg<0?'сверху':'снизу')+'. Вернуть стыковку к шлюзу — Шлюз наружу → ⚓')}
function peOlDel(k){const q=PE.D.ol.splice(k,1)[0];peBuild();peMsg('Шлюз в «'+((PE.rooms[q[0]]||{}).n||'отсеке')+'» убран — наружная дверь заварена')}
function peOlTap(x,y){const od=PE.doors.find(d=>d.ol&&peNearDoor(d,x,y));if(od){peOlDel(od.k);return}const r=roomAt(x,y);if(r<0){peMsg('Нажми отсек у борта',1);return}const R=PE.rooms[r];
 const j=PE.D.ol.findIndex(q=>q[0]===r);if(j>=0){peOlDel(j);return}if((!PE.D.shape&&r===0)||R.bal){peMsg(r===0?'Это и так шлюз':'Цистерну шлюзом не сделать',1);return}
 if(R.ht<3){peMsg('Шлюзу нужно от 3 блоков в высоту — в него входят в скафандре',1);return}const L=PE.D.shape?freeSide(PE.rooms,r,-1):R.x0===IX0,Rt=PE.D.shape?freeSide(PE.rooms,r,1):R.x1===HR-1;if(!L&&!Rt){peMsg('Шлюз делается только в отсеке у борта — левого или правого края корпуса',1);return}
 if(!PE.D.shape&&PE.D.ol.length>=2){peMsg('Хватит двух своих шлюзов',1);return}const s=L&&Rt?(x<R.cx?-1:1):L?-1:1;PE.D.ol.push([r,s]);peBuild();
 const has=PE.devs.some((d,i)=>d.k==='airlock'&&PE.pos[i].r===r);peMsg('«'+R.n+'» — шлюз, наружная дверь '+(s<0?'слева':'справа')+'.'+(has?'':' Поставь в нём «Пульт шлюза» (Оборудование → Приборы и пульты)')+' Внутрь — только одна дверь или люк.')}
function peNearDoor(d,x,y){return d.v?Math.abs(x-(d.x+.5)*T)<16&&y>d.y0*T-6&&y<(d.y1+1)*T+6:Math.abs(y-(d.y0+.5)*T)<16&&x>d.x*T-6&&x<(d.x+1)*T+6}
function peDelStock(sd){if(sd.si===undefined||doorFixed(sd.si)){peMsg(sd.outer?'Шлюз не убирается':sd.tank?'Дверь цистерны не убирается':'Люк лестничной шахты не убирается',1);return}
 PE.D.xd.push(sd.si);delete PE.D.sd[sd.si];peBuild();peMsg(sd.v?'Заводская дверь убрана — здесь теперь стена':'Заводской люк убран')}
function peDelDoor(k){const o=PE.D.dr[k];PE.D.dr.splice(k,1);peBuild();peMsg(o.v?'Дверь убрана':'Люк с лестницей убран')}
// снести свой отсек: если рядом сосед той же высоты — он забирает место (переборка убирается), иначе там снова броня
function peDelRoom(r){if(PE.D.bx.some(q=>q[0]===r)){peMsg("Сначала убери щиток",1);return}const R=PE.rooms[r],n=R.n,D=cloneD(PE.D),pos=PE.pos.map(p=>({r:p.r,px:p.px,pf:p.pf}));let M=-1;
 const own=i=>{const o=ROOMS0[i];return o&&o.x0<=R.x0&&o.x1>=R.x1&&o.y0<=R.y0&&o.y1>=R.y1};
 PE.rooms.forEach((q,i)=>{if(!D.shape&&(M<0||own(i)&&!own(M))&&i!==r&&!q.bal&&!rfix(i)&&q.y0===R.y0&&q.y1===R.y1&&(q.x1+2===R.x0||q.x0===R.x1+2))M=i});
 if(M>=0){const Q=PE.rooms[M];peSetRect(D,M,Math.min(Q.x0,R.x0),Math.max(Q.x1,R.x1),Q.y0,Q.y1);D.dr=D.dr.filter(o=>!((o.a===r&&o.b===M)||(o.a===M&&o.b===r)));
  D.dr.forEach(o=>{if(o.a===r)o.a=M;if(o.b===r)o.b=M});for(const k in D.sd)D.sd[k]=D.sd[k].map(v=>v===r?M:v);D.lad.forEach(q=>{if(q.r===r)q.r=M});(D.pf||[]).forEach(q=>{if(q[0]===r)q[0]=M});pos.forEach(p=>{if(p.r===r)p.r=M})}
 else{if(pos.some(p=>p.r===r)){peMsg('В «'+n+'» стоит мебель — сначала вынеси её (✋ Двигать)',1);return}if(Object.values(D.sd).some(v=>v.includes(r))){peMsg('В «'+n+'» ведёт заводская дверь — снести нельзя',1);return}
  D.dr=D.dr.filter(o=>o.a!==r&&o.b!==r);D.lad=D.lad.filter(q=>q.r!==r);D.pf=(D.pf||[]).filter(q=>q[0]!==r)}
 D.add.splice(r-nBase(D),1);const fix=i=>i>r?i-1:i;D.bx.forEach(q=>q[0]=fix(q[0]));D.dc=D.dc.filter(q=>M>=0||q[1]!==r).map(q=>[q[0],fix(q[1]===r?M:q[1]),q[2],...q.slice(3)]);D.pf=(D.pf||[]).map(q=>[fix(q[0]),q[1],q[2],q[3]]);D.sp=(D.sp||[]).filter(q=>M>=0||q[1]!==r).map(q=>[q[0],fix(q[1]===r?M:q[1]),q[2]]);D.ol=D.ol.filter(q=>q[0]!==r).map(q=>[fix(q[0]),q[1]]);D.dr.forEach(o=>{o.a=fix(o.a);o.b=fix(o.b)});D.lad.forEach(q=>q.r=fix(q.r));pos.forEach(p=>p.r=fix(p.r));
 for(const k in D.sd){D.sd[k]=D.sd[k].map(fix);const d=DOORS0[k],a0=d.a,b0=d.b;if(D.sd[k][0]===a0&&D.sd[k][1]===b0)delete D.sd[k]}
 const keep=PE.pos;PE.pos=pos;const why=peCheck(shipRooms(D),D);PE.pos=keep;if(why){peMsg(why,1);return}
 PE.D=D;PE.pos=pos;PE.sel=null;peBuild();peMsg(M>=0?'«'+n+'» снесён — место забрал соседний отсек':'«'+n+'» снесён')}
// люк в перекрытии рядом с точкой нажатия (между отсеком сверху и снизу)
function peHatchAt(x,y){const[tx0,ty0]=peTile(x,y),ra=(tx,ty)=>PE.ra[ty]&&PE.ra[ty][tx]>=0?PE.ra[ty][tx]:-1;let best=null,bd=1e9;
 for(let dy=-1;dy<=1;dy++){const tx=tx0,ty=ty0+dy;if(ra(tx,ty)>=0)continue;const u=ra(tx,ty-1),dn=ra(tx,ty+1);if(u<0||dn<0||u===dn)continue;const d=Math.abs((ty+.5)*T-y);if(d<bd&&d<T*1.2){const o={a:u,b:dn,v:0,x:tx};if(!PE.rooms[u].bal&&!PE.rooms[dn].bal&&(PE.D.shape||u!==0&&dn!==0)&&doorGeo(PE.rooms,o)){bd=d;best=o}}}return best}
function peDoorTap(x,y){const sd=PE.doors.find(d=>peNearDoor(d,x,y));if(sd&&sd.ol){peOlDel(sd.k);return}if(sd){if(sd.user)peDelDoor(sd.k);else peDelStock(sd);return}
 const[tx0,ty0]=peTile(x,y),ra=(tx,ty)=>PE.ra[ty]&&PE.ra[ty][tx]>=0?PE.ra[ty][tx]:-1;let best=null,bd=1e9;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const tx=tx0+dx,ty=ty0+dy;if(ra(tx,ty)>=0||tx<IX0||tx>(HR-1)||ty<IY0||ty>(GH-2))continue;const d=hyp((tx+.5)*T-x,(ty+.5)*T-y);if(d>=bd)continue;
  const l=ra(tx-1,ty),rr=ra(tx+1,ty),u=ra(tx,ty-1),dn=ra(tx,ty+1);if(l>=0&&rr>=0&&l!==rr){bd=d;best={a:l,b:rr,v:1,h:3}}else if(u>=0&&dn>=0&&u!==dn){bd=d;best={a:u,b:dn,v:0,x:tx}}}
 if(!best){peMsg('Дверь ставится в переборку толщиной в 1 блок между двумя отсеками',1);return}
 const A=PE.rooms[best.a],B=PE.rooms[best.b];if(A.bal||B.bal){peMsg('В балластную цистерну дверь не врезать',1);return}if(!PE.D.shape&&(!best.a||!best.b)){peMsg('В шлюз — только его заводская дверь, иначе вода пойдёт в обход',1);return}
 if(PE.doors.some(d=>(d.a===best.a&&d.b===best.b)||(d.a===best.b&&d.b===best.a))){peMsg('Между этими отсеками уже есть проход',1);return}
 if(!doorGeo(PE.rooms,best)){peMsg(best.v?'Полы на разной высоте — дверь не встанет':'Люк не встанет',1);return}
 PE.D.dr.push(best);peBuild();peMsg(best.v?'Дверь: '+A.n+' ↔ '+B.n:'Люк с лестницей: '+A.n+' ↕ '+B.n)}
(function(){const ov=document.createElement('div');ov.id='plan';ov.hidden=true;
 ov.innerHTML='<div class="planbar"><b id="planname">⚙ Конструктор</b><span id="planh"></span><em id="plancost" title=""></em><button id="planundo" title="Отменить (Ctrl+Z)">↶</button><button id="planredo" title="Повторить (Ctrl+Shift+Z)">↷</button><button id="planr">Сброс</button><button id="planx">Выйти</button><button id="plantest" title="Пройтись по лодке у причала">▶ Тест</button><button id="plansave" title="Сохранить лодку и строить дальше (Ctrl+S)">💾 Сохранить</button><button id="plano" class="pri" title="Сохранить и выйти">Готово</button></div><div id="planwrap"><canvas id="planc"></canvas><div id="plancat" hidden></div></div>'+
  '<div id="plantools">'+GROUPS.map(q=>'<button data-g="'+q[0]+'"><i>'+q[1]+'</i><span>'+q[2]+'</span></button>').join('')+'<div id="planzoom"><button data-z="out" title="Отдалить">−</button><button id="planfit" data-z="fit" title="Показать всю лодку">100%</button><button data-z="in" title="Приблизить">+</button></div></div>';
 document.body.appendChild(ov);const c=$('planc');
 c.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('keydown',e=>peKey(e,1),true);addEventListener('keyup',e=>peKey(e,0),true);addEventListener('blur',()=>{if(PE&&PE.keys)PE.keys.clear();peAbortGesture()});
 c.addEventListener('pointerdown',planDown);c.addEventListener('pointermove',planMove);c.addEventListener('pointermove',e=>{if(PE&&e.pointerType==='mouse'){const[x,y]=planPt(e);PE.hov=[x,y]}});c.addEventListener('pointerleave',()=>{if(PE)PE.hov=null});c.addEventListener('pointerup',e=>{if(PE&&e.pointerType!=='mouse')PE.hov=null});c.addEventListener('pointerup',e=>{planUp(e);peRecord()});
 for(const event of ['lostpointercapture','pointercancel'])c.addEventListener(event,e=>{
  if(PE&&PE.ptr.has(e.pointerId))peAbortGesture()
 });
 ov.addEventListener('click',()=>peAbortGesture(),true);
 ov.addEventListener('click',peRecord);
 $('plansave').onclick=()=>peSaveNow();addEventListener('keydown',e=>{if(PE&&PE.free&&!$('plan').hidden&&(e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();peSaveNow()}},true);
 $('plantest').onclick=()=>peTest();$('planundo').onclick=()=>peStep(-1);$('planredo').onclick=()=>peStep(1);
 c.addEventListener('wheel',e=>{if(!PE)return;e.preventDefault();const r=c.getBoundingClientRect(),k=c.width/r.width;peZoom(e.deltaY<0?1.15:1/1.15,(e.clientX-r.left)*k,(e.clientY-r.top)*k)},{passive:false});
 $('plantools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PE)return;if(b.dataset.g)peGroup(b.dataset.g);else if(b.dataset.z==='fit')peFit();else peZoom(b.dataset.z==='in'?1.3:1/1.3)});
 $('plancat').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PE)return;if(b.dataset.tray){PE.tray=b.dataset.tray;peCatUI();peMsg(TRAY_TOOLS[PE.tray]?.[2]||'Нажми на секцию лотка, чтобы убрать её');return}if(b.dataset.corner){PE.D.square=!PE.D.square;PE.ver++;peCatUI();return}if(b.dataset.tank!=null){peTank(PE.sel,b.dataset.tank);return}if(peCircuitClick(b.dataset))return;if(b.dataset.len){peLen(+b.dataset.len);return}if(b.dataset.mat){peMat(b.dataset.mat);return}if(b.dataset.ren){peRename(PE.sel);return}if(b.dataset.kit){pePreset(PE.sel,b.dataset.kit);return}if(b.dataset.dup){peDupRoom(PE.sel);return}if(b.dataset.spr){PE.spr=b.dataset.spr;peCatUI();peMsg((SPR.find(q=>q[0]===PE.spr)||[0,''])[1]+' — нажми на пол отсека');return}if(b.dataset.gt){if(PE.tsel!=null)peGunSetType(PE.tsel,b.dataset.gt);return}if(b.dataset.gadd){PE.gadd=b.dataset.gadd;peCatUI();peMsg(TTYPE[PE.gadd].n+' — нажми у наружного корпуса');return}if(b.dataset.dock){if(b.dataset.dock==='h'){if(PE.D.dh){PE.D.dh[3]=1;peCatUI();PE.ver++;peMsg('Станции будут стыковаться через люк '+(PE.D.dh[2]<0?'сверху':'снизу'))}return}const k=+b.dataset.dock;if(PE.D.dh)PE.D.dh[3]=0;if(k===0){peCatUI();PE.ver++;peMsg('Станции будут стыковаться к шлюзу «'+((PE.rooms[PE.D.ol[0][0]]||{}).n||'?')+'»');return}if(k>0){const q=PE.D.ol.splice(k,1)[0];PE.D.ol.unshift(q);peBuild();peCatUI();peMsg('Станции будут стыковаться к шлюзу «'+((PE.rooms[q[0]]||{}).n||'?')+'» ('+(q[1]<0?'левый':'правый')+' борт)')}return}if(b.dataset.t){peTool(b.dataset.t);return}if(b.dataset.fdel){if(PE.fsel>=0&&PE.devs[PE.fsel].ex){peDelDev(PE.fsel);PE.fsel=-1;peCatUI()}return}if(b.dataset.dk){PE.dk=b.dataset.dk;peCatUI();peMsg(PE.dk==='cableLoop'?'Коснись днища под отсеком':DECO[PE.dk].n+' — нажми в отсеке, куда поставить');return}if(b.dataset.np){pePropsToggle();return}if(!b.dataset.k)return;PE.buy=b.dataset.k;peCatUI();peMsg(EXK[PE.buy].n+' — нажми в отсеке, куда поставить')});
 $('plano').addEventListener('click',()=>closePlan(true));$('planx').addEventListener('click',()=>{if(PE&&(PE.free&&PE.free.recovered&&!$('plancost').classList.contains('bad')||peSame(PE.initial,peSnapshot())||confirm('Выйти и удалить несохранённые изменения?')))closePlan(false)});
 $('planr').addEventListener('click',()=>{if(!PE||!STOCKPOS)return;const bl=PE.D.blank;PE.D=cloneD(bl?{...BLANKD(),shape:PE.D.shape}:null);setLen(0);PE.cache=null;PE.devs=PE.devs.filter(d=>!d.ex);PE.pos=bl?PE.devs.map(d=>({r:d.r,px:d.px})):STOCKPOS.map(([r,px])=>({r,px}));PE.devs.forEach(d=>{PE.wb.set(d,d.box0);PE.wt.set(d,d.ti0)});PE.tsel=PE.wsel=PE.sel=PE.dsel=null;PE.fsel=-1;PE.wf=null;PE.cut=null;peBuild();peCatUI();peFit();peMsg(bl?'Оставлен пустой корпус':'Восстановлена заводская лодка')});
 addEventListener('resize',()=>{if(PE){peAbortGesture();planResize();peFit()}});
 // холст меняет размер (повернули телефон, открылась панель) — пересчитываем буфер, вид не сбрасываем
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(PE&&!$('plan').hidden){const w=c.width,h=c.height;planResize();if(PE.vw&&(w!==c.width||h!==c.height)){const f=Math.min(c.width/w,c.height/h);if(isFinite(f)&&f>0){PE.vw.z0*=f}}}}).observe(c);
 $('station').addEventListener('click',e=>{const b=e.target.closest('button[data-s="plan"]');if(b)openPlan()})})();

/* ---------- меню: бесплатный конструктор и библиотека своих лодок ---------- */
const LKEY='abyss-ships';let SHIPSEL=-1,STOCKIMG=null,SBX=null;
function shipLib(){try{const L=JSON.parse(localStorage.getItem(LKEY));return Array.isArray(L)?L:[]}catch(e){return[]}}
function shipLibPut(L){try{localStorage.setItem(LKEY,JSON.stringify(L));if(typeof cloudChanged==="function")cloudChanged();return true}catch(e){return false}}
// песочница: на время собираем лодку по проекту, не трогая кампанию
function sbxEnter(D,plan){SBX={SAVE,S,R:ROOMS.slice(),paused,RI};paused=true;SAVE={ship:D||null,plan:plan||{},up:{},crew:{},money:0,sbx:1};newGame({dock:true})}
function sbxLeave(){if(!SBX)return;SAVE=SBX.SAVE;S=SBX.S;setRooms(SBX.R);RI=SBX.RI;{const D=shipD();setLen((D&&D.len)||0);setHt(D&&D.shape?D.ht||0:0)}paused=SBX.paused;SBX=null;if(typeof wallP!=='undefined')wallP=null;if(typeof INT!=='undefined'){INT=null;EXT=null}}
function peThumb(){const w=600,h=Math.round(w*GH/(GW+1)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),z=w/((GW+1)*T),tl=PE.tool;
 PE.tool='';PE.sel=null;PE.drag=null;PE.ver++;g.fillStyle='#06121a';g.fillRect(0,0,w,h);try{peDraw(g,c,{z,ox:0,oy:0})}catch(e){}PE.tool=tl;PE.ver++;
 try{return c.toDataURL('image/webp',.8)}catch(e){if(PE.plain)return'';PE.plain=1;try{return peThumb()}finally{PE.plain=0}}}
function shipThumb(D,plan){sbxEnter(D,plan);let img='';try{PE={D:cloneD(D),devs:S.dev.slice(),pos:S.dev.map(d=>({r:d.r,px:d.px,pf:d.pf||0})),tool:'',sel:null,drag:null,t:0,ver:0,ptr:new Map(),vw:null,cache:null,k:1,wb:new Map(),wt:new Map()};peBuild();img=peThumb()}finally{PE=null;sbxLeave()}return img}
const BLANKD=()=>({shape:1,blank:1,tx:[0,1,2,3],cl:{}});
// Незаконченные лодки храним отдельно от библиотеки и кампании.
const DRAFT_PREFIX='abyss-draft-';
function peDraftList(){
 const list=[];
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key||!key.startsWith(DRAFT_PREFIX))continue;
   try{
    const draft=JSON.parse(localStorage.getItem(key));
    if(draft&&draft.ship&&draft.plan&&typeof draft.n==='string')list.push({...draft,key})
   }catch(_){}
  }
 }catch(_){}
 return list.sort((a,b)=>b.time-a.time)
}
function peDraftRemove(key){try{localStorage.removeItem(key)}catch(_){}}
function peDraftSave(){
 const F=PE.free;if(!F)return;
 if(!F.recovered&&peSame(PE.initial,PE.history[PE.step])){
  peDraftRemove(F.key);$('plancost').textContent='бесплатно';return
 }
 $('plancost').classList.remove('bad');
 const D=PE.D;
 try{
  // Актуализируем координаты приборов и связи только в копии.
  PE.D={...D};peEx();
  localStorage.setItem(F.key,JSON.stringify({time:Date.now(),n:F.n,ship:PE.D,plan:pePlan()}));
  $('plancost').textContent='✓ Черновик'
 }catch(_){
  $('plancost').textContent='Без копии';$('plancost').classList.add('bad')
 }finally{PE.D=D}
}
function freeOpen(i,blank,draft){const L=shipLib(),e=draft||(i>=0?L[i]:null),D0=e?e.ship:blank?BLANKD():null;sbxEnter(D0,e?e.plan:null);$('plan').hidden=false;
 PE={D:cloneD(D0),devs:S.dev.slice(),pos:S.dev.map(d=>({r:d.r,px:d.px,pf:d.pf||0})),tool:'wall',sel:null,drag:null,t:0,ver:0,ptr:new Map(),vw:null,cache:null,k:1,wb:new Map(),wt:new Map(),free:{i,key:draft?draft.key:DRAFT_PREFIX+Date.now()+'-'+Math.random().toString(36).slice(2),recovered:!!draft,n:e?e.n:'Лодка '+(L.length+1)},mat:'h',keys:new Set()};
 $('planname').textContent='✎ '+PE.free.n;for(const k in PEBB)delete PEBB[k];peBuild();planResize();peFit();peTool('wall');peMsg(PE.D.blank?'Пустая лодка: Отсеки → Создать — тяни по броне. Первый отсек — справа от шлюза (за его дверью). Машины — в Оборудовании':'Выбери отсек на плане или приблизь участок лодки');if(PE.D.blank)peGroup('rooms'),peTool('room');if(PE.D.shape)peMsg('Тяни по сетке. Между отсеками оставь одну клетку. Подсказки — «К рейсу».');peStart()}
// Сохранить, не выходя. Незаконченная лодка тоже сохраняется, но в рейс её не выбрать, пока не готова.
function peSaveNow(){const F=PE&&PE.free;if(!F)return;peEx();const why=peGunCheck()||peBlankCheck()||peLockCheck(),plan=pePlan(),img=peThumb(),L=shipLib(),e={n:F.n,ship:cloneD(PE.D),plan,img};if(why)e.wip=1;
 if(F.i>=0&&L[F.i])L[F.i]=e;else{L.push(e);F.i=L.length-1}
 if(!shipLibPut(L)){e.img='';if(!shipLibPut(L)){peMsg('Не удалось сохранить. Проверь место в браузере.',1);return}}
 peDraftRemove(F.key);F.recovered=false;if(PE.history)PE.initial=PE.history[PE.step];$('plancost').textContent='✓ Сохранено';$('plancost').classList.remove('bad');
 peMsg(why?'Сохранено в «Мои лодки». Для рейса ещё нужно: '+why:'Сохранено. Лодку можно выбрать для рейса',!!why)}
// ▶ Тест: пройтись по лодке у причала, не выходя из конструктора. Чертёж и песочница сохраняются как были
function peTest(){if(!PE||!PE.free||PE.test)return;if(!PE.rooms.some(r=>!r.bal)){peMsg('Сначала построй хотя бы один отсек',1);return}peEx();
 const keep={S,R:ROOMS.slice(),RI,ship:SAVE.ship,plan:SAVE.plan,tut:SAVE.tut};SAVE.ship=cloneD(PE.D);SAVE.plan=pePlan();SAVE.tut=-1;
 try{newGame({dock:true})}catch(e){S=keep.S;setRooms(keep.R);RI=keep.RI;SAVE.ship=keep.ship;SAVE.plan=keep.plan;{const D=PE.D;setLen(D.len||0);setHt(D.shape?D.ht||0:0)}peMsg('Лодка пока не собирается для теста: '+e.message,1);return}
 PE.test=keep;S.onSt=false;const P=S.P,r=ROOMS.findIndex(q=>!q.bal&&q.ht>=2);if(r>=0&&!(PE.D.sp||[]).length){P.room=r;P.x=ROOMS[r].cx;P.y=ROOMS[r].floor}
 S.wires=null;if(typeof wallP!=='undefined')wallP=null;if(typeof INT!=='undefined'){INT=null;EXT=null}
 $('plan').hidden=true;$('menu').hidden=true;state='play';paused=false;cam.x=S.sub.x+P.x;cam.y=S.sub.y+P.y;if(typeof closeAll==='function')closeAll();if(typeof invDirty!=='undefined')invDirty=1;
 let b=$('petestx');if(!b){b=document.createElement('button');b.id='petestx';b.textContent='◀ В конструктор';b.onclick=peTestEnd;document.body.appendChild(b)}b.hidden=false;toast('Тест лодки: походи по отсекам. Вернуться — кнопка «В конструктор» сверху')}
function peTestEnd(){if(!PE||!PE.test)return;const k=PE.test;PE.test=null;if(typeof closeAll==='function')closeAll();S=k.S;setRooms(k.R);RI=k.RI;SAVE.ship=k.ship;SAVE.plan=k.plan;SAVE.tut=k.tut;$('tut')&&($('tut').hidden=true);{const D=PE.D;setLen(D.len||0);setHt(D.shape?D.ht||0:0)}
 state='menu';paused=true;$('menu').hidden=false;$('plan').hidden=false;const b=$('petestx');if(b)b.hidden=true;PE.cache=null;PE.ver++;planResize();peMsg('Тест окончен — строй дальше')}
function freeClose(save){const F=PE.free;if(save){peEx();const plan=pePlan(),D=PE.D,img=peThumb();
  const L=shipLib(),e={n:F.n,ship:D,plan,img};if(F.i>=0&&L[F.i])L[F.i]=e;else L.push(e);if(!shipLibPut(L)){e.img='';if(!shipLibPut(L)){peMsg('Не удалось сохранить. Проверь место в браузере. Чертёж остался открыт.',1);return}}}
 if(save||!F.recovered)peDraftRemove(F.key);
 PE=null;$('plan').hidden=true;$('planname').textContent='⚙ Конструктор';sbxLeave();renderShips()}
// файл лодки: {abyss:'ship',v:1,n,ship,plan} — им можно поделиться или отдать как основную версию
function shipExport(e){if(!e)return;const o={abyss:'ship',v:1,n:e.n,ship:cloneD(e.ship),plan:e.plan||{}},a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=(e.n||'lodka').replace(/[^\wа-яё -]+/gi,'_')+'.abyss.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function shipNote(t){const e=$('shipnote');if(e)e.textContent=t}
function shipImport(f){if(f.size>2e6){shipNote('Файл слишком большой');return}const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch(_){shipNote('Это не файл лодки');return}
 if(!o||o.abyss!=='ship'||typeof o.ship!=='object'||!o.ship){shipNote('Это не файл лодки');return}
 const ship=cloneD(o.ship),plan=o.plan&&typeof o.plan==='object'?JSON.parse(JSON.stringify(o.plan)):{};ship.len=clamp(ship.len|0,0,LENMAX);let img='';
 try{img=shipThumb(ship,plan)}catch(_){shipNote('Файл лодки повреждён');return}const L=shipLib();L.push({n:String(o.n||'Лодка из файла').slice(0,30),ship,plan,img});
 if(!shipLibPut(L)){shipNote('Не хватило места в памяти браузера');return}renderShips();shipNote('Лодка «'+L[L.length-1].n+'» загружена')};rd.readAsText(f)}
function stockImg(){if(!STOCKIMG)STOCKIMG=shipThumb(null,null);return STOCKIMG}
function renderShips(){const el=$('shiplist');if(!el)return;const L=shipLib();
 const drafts=peDraftList();
 el.innerHTML=drafts.map((d,i)=>'<div class="shipc draft"><small>Черновик · '+new Date(d.time).toLocaleString('ru-RU')+'</small><b>'+esc(d.n)+'</b><div><button data-sa="resume" data-i="'+i+'">Продолжить</button><button data-sa="discard" data-i="'+i+'">Удалить</button></div></div>').join('')+'<div class="shipc stock"><img src="'+stockImg()+'" alt=""><b>Заводская «Бездна»</b><div><button data-sa="new">＋ Построить на её основе</button></div></div>'+
  L.map((e,i)=>'<div class="shipc"><img src="'+(e.img||stockImg())+'" alt=""><b>'+esc(e.n)+'</b>'+(e.wip?'<small style="color:#ffb070">⚠ Не достроена — в рейс пока нельзя</small>':'')+'<small>'+((e.ship&&e.ship.add||[]).length)+' своих отсеков · '+((e.ship&&e.ship.dr||[]).length)+' дверей/люков</small><div><button data-sa="ed" data-i="'+i+'">✎ Изменить</button><button data-sa="cp" data-i="'+i+'">⧉ Копия</button><button data-sa="dl" data-i="'+i+'" title="Сохранить в файл">⬇ Файл</button><button data-sa="rm" data-i="'+i+'">🗑</button></div></div>').join('')+
  '<button class="shipc shipadd" data-sa="blank"><span>＋</span><b>Новая лодка</b><small>с чистого листа · корпус строится вокруг отсеков</small></button>';el.drafts=drafts;shipSelUI()}
function shipSelUI(){const el=$('shipsel');if(!el)return;const L=shipLib();if(SHIPSEL>=L.length||L[SHIPSEL]?.wip)SHIPSEL=-1;
 el.innerHTML='<button data-sh="-1" class="'+(SHIPSEL<0?'on':'')+'">Заводская</button>'+L.map((e,i)=>'<button data-sh="'+i+'" class="'+(SHIPSEL===i?'on':'')+'"'+(e.wip?' disabled title="Лодка не достроена"':'')+'>'+esc(e.n)+(e.wip?' ⚠':'')+'</button>').join('');
 const im=$('shipprev');if(im){const e=L[SHIPSEL];im.src=e&&e.img?e.img:stockImg()}}
// новая кампания: выбранная лодка сразу становится лодкой экипажа
function shipPick(){const e=shipLib()[SHIPSEL];if(!e||!SAVE)return;SAVE.ship=cloneD(e.ship);SAVE.plan=JSON.parse(JSON.stringify(e.plan||{}))}
(function(){const ms=document.createElement('div');ms.className='mscreen wide';ms.id='mships';ms.hidden=true;
 ms.innerHTML='<div class="mhead"><button class="mbtn sm" id="back3">← Назад</button><h2>Конструктор лодок</h2></div><p class="mnote">Строй бесплатно: отсеки, двери, люки, лестницы, броня, мебель. Готовую лодку выберешь при старте новой кампании.</p><div class="shipio"><button class="mbtn sm" id="shipup">⬆ Загрузить лодку из файла (.json)</button><input type="file" id="shipfile" accept=".json,application/json" hidden><span id="shipnote"></span></div><div id="shiplist"></div>';
 const ro=$('mroles');ro.parentNode.insertBefore(ms,ro.nextSibling);
 const hb=document.createElement('button');hb.className='mbtn';hb.id='shipsb';hb.textContent='⚙ Конструктор лодок';$('howb').parentNode.insertBefore(hb,$('howb'));
 const row=document.createElement('div');row.className='shiprow';row.innerHTML='<span>Лодка:</span><div id="shipsel"></div><img id="shipprev" alt="Предпросмотр лодки">';ro.insertBefore(row,$('go'));
 hb.addEventListener('click',()=>{mscreen('mships');renderShips()});$('back3').addEventListener('click',()=>mscreen('mhome'));
 $('shipsel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SHIPSEL=+b.dataset.sh;shipSelUI()});
 $('shiplist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=b.dataset.sa,L=shipLib();
  if(a==='resume'||a==='discard'){
   const ref=$('shiplist').drafts[i],d=peDraftList().find(q=>q.key===ref.key);
   if(!d){renderShips();return}
   if(a==='discard'){if(confirm('Удалить черновик «'+d.n+'»?')){peDraftRemove(d.key);renderShips()}return}
   try{
    freeOpen(-1,false,d);
    peMsg('Черновик восстановлен. «Готово» сохранит лодку отдельной копией.')
   }catch(_){PE=null;$('plan').hidden=true;sbxLeave();shipNote('Не удалось открыть черновик')}
   return
  }
  if(a==='new')freeOpen(-1);else if(a==='blank')freeOpen(-1,1);else if(a==='up')$('shipfile').click();else if(a==='ed')freeOpen(i);else if(a==='cp'){const c=JSON.parse(JSON.stringify(L[i]));c.n+=' (копия)';L.push(c);shipLibPut(L);renderShips()}
  else if(a==='dl')shipExport(L[i]);else if(a==='rm'){if(b.dataset.sure){L.splice(i,1);shipLibPut(L);if(SHIPSEL===i)SHIPSEL=-1;else if(SHIPSEL>i)SHIPSEL--;renderShips()}else{b.dataset.sure=1;b.textContent='Удалить?'}}});
 $('shipup').addEventListener('click',()=>$('shipfile').click());
 $('shipfile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)shipImport(f)});
 $('planname').addEventListener('click',()=>{if(!PE||!PE.free)return;const n=prompt('Название лодки',PE.free.n);if(n&&n.trim()){PE.free.n=n.trim().slice(0,30);$('planname').textContent='✎ '+PE.free.n}})})();

function pePlan(){const st=[],ps=[];PE.devs.forEach((d,i)=>{if(!d.ex){st.push(d);ps.push(PE.pos[i])}});const K=planKeys(st),P={};st.forEach((d,i)=>{P[K[i]]=ps[i].pf?[ps[i].r,ps[i].px,ps[i].pf]:[ps[i].r,ps[i].px]});return P}
// Подвес привязан к отсеку, а не к материалу брони. Координата Y следует за днищем.
function cableAnchor(r,x,skin){
 const tx=Math.floor(x/T),ty=r.y1+1;
 if(x<r.L+T/2||x>r.R-T/2)return false;
 return skin?skin[ty]?.[tx]===1&&!skin[ty+1]?.[tx]:ty===GH-1
}
function drawCable(g,x,r){
 shipFixture(g,'cable-loop',x-T/2,r.floor+T-4,T,22)
}
function peCableSpot(x,y){
 const px=(Math.floor(x/T)+.5)*T;
 const i=PE.rooms.findIndex(r=>y>=r.top&&y<=r.floor+T+20&&cableAnchor(r,px,PE.skin));
 return i<0?null:{deco:'cableLoop',r:i,R:PE.rooms[i],px,w:T}
}
function peDecoAt(x,y){for(let j=PE.D.dc.length-1;j>=0;j--){const q=PE.D.dc[j],r=PE.rooms[q[1]],w=DECO[q[0]]?DECO[q[0]].w:30;if(isTray(q[0])||!r||Math.abs(q[2]-x)>=w/2+3)continue;if(q[0]==='cableLoop'){if(y>=r.floor-16&&y<=r.floor+T+22)return j;continue}if(y>r.top&&y<(LAMP_ART[q[0]]?r.top+36:r.floor))return j}return -1}
function peDecoX(R,r,k,x,w){
 const px=clamp(Math.round(x/12)*12,R.L+w/2,R.R-w/2);
 if(!LAMP_ART[k])return px;
 const lamps=PE.D.dc.filter(q=>q[1]===r&&LAMP_ART[q[0]]).map(q=>({k:q[0],x:q[2]}));
 return lampSlot(R,k,px,lamps)
}
function peDecoTap(x,y){
 if(PE.dk==='cableLoop'){
  const p=peCableSpot(x,y);
  if(!p){peMsg('Выбери блок днища под отсеком',1);return}
  if(!PE.D.dc.some(q=>q[0]===PE.dk&&q[1]===p.r&&q[2]===p.px)){
   PE.D.dc.push([PE.dk,p.r,p.px]);PE.cache=null;peCostUI()
  }
  peMsg('Подвес кабелей на днище');return
 }
 const j=PE.dk?-1:peDecoAt(x,y);if(j>=0){const q=PE.D.dc.splice(j,1)[0];PE.cache=null;peCostUI();peMsg('Убрано: '+(DECO[q[0]]||{n:'декор'}).n);return}
 const r=roomAt(x,y);if(r<0){peMsg('Ставь внутри отсека',1);return}const R=PE.rooms[r];if(R.bal){peMsg('В цистерну декор не поставить',1);return}PE.dsel=r;peCatUI();
 const k=PE.dk;if(!k){peMsg('Отсек «'+R.n+'» выбран. Выбери декор в списке над панелью',1);return}
 const w=DECO[k].w;if(LAMP_ART[k]&&w>R.wd*T){peMsg('Светильник шире отсека',1);return}const px=peDecoX(R,r,k,x,w);if(px===undefined){peMsg('Нет места рядом с решёткой или лампой',1);return}if(PE.D.dc.some(q=>q[0]===k&&q[1]===r&&q[2]===px)){peMsg(DECO[k].n+' здесь уже стоит. Убрать — ✖ Убрать',1);return}{const h=pfLevel(PE.pfs,r,px,y);PE.D.dc.push(h?[k,r,px,0,h]:[k,r,px])}PE.cache=null;peCostUI();peMsg(DECO[k].n+' → «'+R.n+(LAMP_ART[k]?'». Питание от щитка отсека':'». Это только фон — ходить не мешает'))}
function pePropsToggle(){const r=PE.dsel;if(r==null||!PE.rooms[r])return;const L=PE.D.np,i=L.indexOf(r);if(i>=0)L.splice(i,1);else L.push(r);PE.cache=null;peCatUI();peMsg(PE.rooms[r].n+': заводской фон '+(i>=0?'возвращён':'убран'))}
function peEx(){PE.D.ex=[];PE.devs.forEach((d,i)=>{if(d.ex)PE.D.ex.push(PE.pos[i].pf?[d.ek||d.k,PE.pos[i].r,PE.pos[i].px,PE.pos[i].pf]:[d.ek||d.k,PE.pos[i].r,PE.pos[i].px])});peWires()}
function peDevAt(x,y,mov){let best=-1,ba=1e12;PE.devs.forEach((d,i)=>{if(mov&&!planMovable(d))return;const b=peBBof(i);if(!b||x<b.x0-3||x>b.x1+3||y<b.y0-3||y>b.y1+3)return;const ar=(b.x1-b.x0)*(b.y1-b.y0);if(ar<ba){ba=ar;best=i}});return best}
function peBuyTap(x,y){const k=PE.buy;if(!k){peMsg('Выбери, что купить, в списке над панелью',1);return}const r=roomAt(x,y);if(r<0){peMsg('Ставь внутри отсека',1);return}const R=PE.rooms[r];if(R.bal){peMsg('В цистерну мебель не поставить',1);return}
 if(EXK[k].one&&PE.devs.some(q=>q.ek===k||(!q.ex&&q.k===(EXK[k].kk||k)))){peMsg(EXK[k].n+' уже есть на лодке',1);return}
 const d=exMk(k,r,0,R),hw=planW(d)/2,px=clamp(Math.round(x/12)*12,R.L+hw+2,R.R-hw-2);if(R.R-R.L<hw*2+4){peMsg('Не влезает в «'+R.n+'»',1);return}d.px=px;
 const pf=pfLevel(PE.pfs,r,px,y);PE.devs.push(d);PE.pos.push({r,px,pf});const i=PE.devs.length-1,P=PE.pos[i];if(peHit(i,r,px)){let ok=false;for(let k=1;k<40&&!ok;k++)for(const sg of[1,-1]){const q=px+sg*k*12;if(q<R.L+hw+2||q>R.R-hw-2)continue;if(!peHit(i,r,q)){P.px=d.px=q;ok=true;break}}
  if(!ok){PE.devs.pop();PE.pos.pop();peMsg('В «'+R.n+'» нет свободного места — подвинь мебель (✋ Двигать)',1);return}}
 if(k==='turret'){const ids=peGunIds(),g=ids.find(j=>!peGunCons(j).filter(q=>q!==d).length);PE.wt.set(d,g!==undefined?g:ids[0])}
 peEx();PE.ver++;peMsg(EXK[k].n+' → «'+R.n+'»'+(P.pf?' на платформу'+(P.pf>=3?' (боты сюда не дотянутся)':''):'')+(k==='turret'?' · управляет пушкой '+(PE.wt.get(d)+1):'')+(PE.free?'':' · '+EXK[k].p+' кр')+'. Тащи его инструментом ✋ Двигать, убрать — ✖')}
// Призрак под курсором: где встанет выбранная вещь (зелёный) или почему нельзя (красный).
function peGhost(){const h=PE.hov,hold=PE.drag&&PE.drag.t==='pan'&&!PE.down?.moved&&!PE.down?.rb&&PE.ptr.size===1;if(!h||PE.drag&&!hold||PE.ptr.size>1)return null;const[x,y]=h,r=roomAt(x,y),R=PE.rooms[r];
 if(PE.tool==='deco'&&PE.dk==='cableLoop')return peCableSpot(x,y)||{bad:'Только на днище',x,y,w:T};
 if(PE.tool==='deco'&&PE.dk&&DECO[PE.dk]){const w=DECO[PE.dk].w;if(!R||R.bal)return{bad:R?'В цистерну нельзя':'Только внутри отсека',x,y,w};{const px=peDecoX(R,r,PE.dk,x,w);if(px===undefined)return{bad:'Нет места на потолке',x,y,w};const h=pfLevel(PE.pfs,r,px,y);return{deco:PE.dk,r,R:h?Object.assign({},R,{floor:pfFloor(R,h)}):R,px,w}}}
 const k=PE.buy;if(!['buy','buyc','buym'].includes(PE.tool)||!k||!EXK[k])return null;
 const d=exMk(k,Math.max(r,0),0,R||PE.rooms[0]||{box:0,cx:0}),hw=planW(d)/2;
 if(!R)return{bad:'Только внутри отсека',x,y,w:hw*2};if(R.bal)return{bad:'В цистерну нельзя',x,y,w:hw*2};
 if(EXK[k].one&&PE.devs.some(q=>q.ek===k||(!q.ex&&q.k===(EXK[k].kk||k))))return{bad:EXK[k].n+' уже есть',x,y,w:hw*2};
 if(R.R-R.L<hw*2+4)return{bad:'Не влезает',x,y,w:hw*2};
 let px=clamp(Math.round(x/12)*12,R.L+hw+2,R.R-hw-2);const pf=pfLevel(PE.pfs,r,px,y),hit=px=>PE.devs.some((q,j)=>PE.pos[j].r===r&&(PE.pos[j].pf||0)===pf&&Math.abs(PE.pos[j].px-px)<hw+planW(q)/2-4);if(hit(px)){let ok=0;for(let n=1;n<40&&!ok;n++)for(const sg of[1,-1]){const q=px+sg*n*12;if(q<R.L+hw+2||q>R.R-hw-2||hit(q))continue;px=q;ok=1;break}if(!ok)return{bad:'Нет места',x,y,w:hw*2}}
 d.r=r;d.px=px;return{dev:d,r,R:pf?Object.assign({},R,{floor:pfFloor(R,pf)}):R,px,w:hw*2}}
function peGhostDraw(g,t){const G=peGhost();if(!G)return;const bad=!!G.bad;
 if(G.dev){const d=G.dev,R=G.R;d.py=R.floor;const keep=ROOMS.slice(),X0=X,rs0=S.rs;setRooms(PE.rooms);X=g;S.rs=PE.rooms.map((_,i)=>rs0[i]||{w:0,o2:1,fire:0,smoke:0,tmp:15,leak:0});let b;
  try{g.save();g.globalAlpha=.55;const ob=d.box;d.box=undefined;try{drawDev(d,t)}catch(e){}d.box=ob;g.restore();b=peBB(d)}finally{X=X0;setRooms(keep);S.rs=rs0}
  g.fillStyle='rgba(90,255,160,.18)';g.strokeStyle='#6effb0';g.lineWidth=2;g.fillRect(G.px+b.x0,R.floor+b.y0,b.x1-b.x0,b.y1-b.y0);g.strokeRect(G.px+b.x0,R.floor+b.y0,b.x1-b.x0,b.y1-b.y0);return}
 if(G.deco==='cableLoop'){drawCable(g,G.px,G.R);return}
 if(G.deco){const R=G.R;g.save();g.globalAlpha=.6;decoDraw(g,G.deco,G.px,R);g.restore();const fl=R.floor-8,wy=Math.max(R.top+6,Math.min(R.top+30,fl-40));g.strokeStyle='#6effb0';g.lineWidth=2;g.setLineDash([5,3]);if(LAMP_ART[G.deco])g.strokeRect(G.px-G.w/2,R.top,G.w,LAMP_ART[G.deco].height+6);else g.strokeRect(G.px-G.w/2,wy-4,G.w,fl-wy+12);g.setLineDash([]);return}
 g.fillStyle='rgba(255,80,60,.25)';g.strokeStyle='#ff6a50';g.lineWidth=2;g.fillRect(G.x-G.w/2,G.y-36,G.w,36);g.strokeRect(G.x-G.w/2,G.y-36,G.w,36);g.fillStyle='#ffb0a0';g.font='700 11px Inter, sans-serif';g.textAlign='center';g.fillText(G.bad,G.x,G.y-42);g.textAlign='start'}
function peRemoveExtra(i){
 // Купленные приборы имеют последовательные ключи x0, x1, …
 const keys=wireKeys(PE.devs),rel=PE.D.rel;
 PE.devs.splice(i,1);PE.pos.splice(i,1);keys.splice(i,1);
 PE.D.rel={};
 wireKeys(PE.devs).forEach((k,j)=>{if(rel[keys[j]])PE.D.rel[k]=rel[keys[j]]})
}
function peDelDev(i){const d=PE.devs[i];peRemoveExtra(i);peEx();PE.ver++;peMsg(EXK[d.ek||d.k].n+' убран'+(d.cont&&d.cont.items.length?' — вещи из него пропадут':''))}
// Миниатюры в меню: картинка Codex, если готова, иначе настоящая модель, нарисованная кодом (как в отсеке).
const PETH={};
function peIcon(key){if(key in PETH)return PETH[key];const deco=key[0]==='d',k=key.slice(2);let out=null;
 const W=300,H=220,big=document.createElement('canvas');big.width=W;big.height=H;const g=big.getContext('2d');
 const R=mkRoom({n:'',x0:0,x1:11,y0:0,y1:7});let bx;
 if(deco){const q=DECO[k];if(!q)return PETH[key]=null;try{decoDraw(g,k,144,R)}catch(e){return PETH[key]=null}bx={x0:144-q.w/2-4,x1:144+q.w/2+4,y0:LAMP_ART[k]?R.top:R.floor-Math.min(R.floor-R.top,Math.max(64,q.height||0)+20),y1:LAMP_ART[k]?R.top+q.height+8:R.floor}}
 else{const d=exMk(k,0,144,R);d.py=R.floor;d.box=undefined;const keep=ROOMS.slice(),X0=X,rs0=S.rs;setRooms([R]);X=g;S.rs=[{w:0,o2:1,fire:0,smoke:0,tmp:15,leak:0}];
  try{drawDev(d,0);const b=peBB(d);bx={x0:144+b.x0-3,x1:144+b.x1+3,y0:R.floor+b.y0-3,y1:R.floor+b.y1+3}}catch(e){bx=null}finally{X=X0;setRooms(keep);S.rs=rs0}
  if(!bx)return PETH[key]=null}
 try{const A=g.getImageData(0,0,W,H).data;let x0=W,x1=-1,y0=H,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(A[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1>0)bx={x0:x0-2,x1:x1+3,y0:y0-2,y1:y1+3}}catch(e){}
 const c=document.createElement('canvas');c.width=c.height=104;const q=c.getContext('2d'),bw=bx.x1-bx.x0,bh=bx.y1-bx.y0,z=Math.min(96/bw,96/bh,3);
 q.imageSmoothingQuality='high';q.drawImage(big,bx.x0,bx.y0,bw,bh,52-bw*z/2,100-bh*z,bw*z,bh*z);return PETH[key]=c}
function peThumbTag(key,fb){return peIcon(key)?'<canvas class="pth" data-th="'+key+'" width="104" height="104" style="width:30px;height:30px"></canvas>':'<i>'+fb+'</i>'}
function peThumbFill(el){el.querySelectorAll('canvas.pth').forEach(c=>{const t=PETH[c.dataset.th];if(t)c.getContext('2d').drawImage(t,0,0)})}
function peEquipmentIcon(k,v){
 const spec=EQUIP_ART[v.kk||k],key=spec&&'ship_'+spec[0];
 return key&&paintedReady(key)?'<img width="30" height="32" style="object-fit:contain" src="'+PAINTED.images[key].src+'" alt="">':peThumbTag('x:'+k,v.i)
}
function peCatUI(){const el=$('plancat');if(!el||!PE)return;el.hidden=false;const G=GROUPS.find(q=>q[0]===PE.grp)||GROUPS[0];
 let h=G[3].length>1?G[3].filter(k=>(k!=='buym'||PE.D.blank)&&(k!=='dhatch'||PE.D.shape)).map(k=>{const q=TOOLS.find(v=>v[0]===k);return'<button data-t="'+k+'" class="sub'+(PE.tool===k?' on':'')+'"><i>'+q[1]+'</i>'+q[2]+'</button>'}).join('')+'<span class="psep"></span>':'';
 const selR=PE.tool==='wall'&&PE.sel!=null&&PE.rooms[PE.sel];
 if(selR){h+='<span class="plen"><b>'+esc(selR.n)+'</b> '+selR.wd+'×'+selR.ht+'</span><button data-ren="1">✎ Название</button><button data-dup="1" title="Копия отсека рядом, с мебелью и декором">⧉ Копия</button><span class="psep"></span><span class="plen">Назначение:</span>';
  if(selR.bal)h+='<button data-tank="">↺ Обычный отсек</button>';
  else h+=ROOMKIT.map(q=>'<button data-kit="'+q[0]+'" title="'+esc(q[3].map(k=>EXK[k].n).join(', ')||'только название')+'"><i>'+q[1]+'</i>'+q[2]+'</button>').join('');
  if(PE.D.shape)h+='<button data-tank="balA" class="'+(selR.bal&&PE.D.add[selR.idx]?.[5]==='balA'?'on':'')+'"><i>💧</i>Цистерна балласта 1</button><button data-tank="balB" class="'+(selR.bal&&PE.D.add[selR.idx]?.[5]==='balB'?'on':'')+'"><i>💧</i>Цистерна балласта 2</button>'}
 else if(PE.tool==='dev'&&PE.fsel>=0&&PE.devs[PE.fsel]){const d=PE.devs[PE.fsel],r=PE.rooms[PE.pos[PE.fsel].r];h+='<span class="plen"><b>'+(d.ek&&EXK[d.ek]?EXK[d.ek].n:DN[d.k]||d.k)+'</b> · '+(r?esc(r.n):'')+(planMovable(d)?'':' · закреплён')+'</span>'+(d.ex?'<button data-fdel="1">✖ Убрать</button>':'<span class="plen" style="opacity:.6">заводской — можно двигать</span>')}
 else if(PE.tool==='pano')h+='<span class="plen">Стекло · '+Object.keys(PE.D.pg).length+' бл.'+(PE.free?'':' · '+SHIPPRICE.q+' кр/блок')+'</span>';
 else if(PE.tool==='arm'){if(PE.D.shape)h+='<button data-corner="1" class="'+(PE.D.square?'':'on')+'">'+(PE.D.square?'Прямые углы':'Скругление')+'</button>';const n=PE.D.len||0;h+=HB_MAT.map((q,j)=>'<button data-mat="'+q[0]+'" class="'+(PE.mat===q[0]?'on':'')+'"><img class="pmat" src="'+peMatIcon(q[0])+'" alt="">'+(j+1)+' · '+q[2]+(PE.free?'':' <em>'+SHIPPRICE[q[0]]+'</em>')+'</button>').join('')+'<span class="plen">Длина: <b>'+GW+'</b> блоков'+(n?' (нос +'+n+')':'')+'</span><button data-len="-1" '+(n?'':'disabled')+'>◀ Нос короче</button><button data-len="1" '+(n>=LENMAX?'disabled':'')+'>Нос длиннее ▶'+(PE.free?'':' <em>'+SHIPPRICE.len+'</em>')+'</button>'}
 else if((PE.tool==='olock'||PE.tool==='dhatch')&&PE.D.shape&&(PE.D.ol.length||PE.D.dh))h+=PE.D.ol.map((q,k)=>{const on=!k&&!peDhOn();return'<button data-dock="'+k+'" class="'+(on?'on':'')+'">⚓ '+(on?'Стыковка: ':'Стыковать здесь: ')+esc((PE.rooms[q[0]]||{n:'?'}).n)+(q[1]<0?' · левый борт':' · правый борт')+'</button>'}).join('')+(PE.D.dh?'<button data-dock="h" class="'+(peDhOn()?'on':'')+'">⚓ '+(peDhOn()?'Стыковка: ':'Стыковать здесь: ')+'люк '+(PE.D.dh[2]<0?'вверх':'вниз')+(dhGeo(PE.rooms,PE.D)?'':' (не у обшивки!)')+'</button>':'');
 else if(PE.tool==='gadd')h+='<span class="plen">Ставить:</span>'+Object.entries(TTYPE).map(([k,v])=>'<button data-gadd="'+k+'" class="'+((PE.gadd||'std')===k?'on':'')+'" title="'+esc(v.d)+'">'+v.n+(PE.free||!v.p?'':' <em>'+v.p+'</em>')+'</button>').join('');
 else if(PE.tool==='gun'&&PE.tsel!=null)h+='<span class="plen">Пушка '+(PE.tsel+1)+':</span>'+Object.entries(TTYPE).map(([k,v])=>'<button data-gt="'+k+'" class="'+(peGunType(PE.tsel)===k?'on':'')+'" title="'+esc(v.d)+'">'+v.n+(PE.free||!v.p?'':' <em>'+v.p+'</em>')+'</button>').join('');
 else if(PE.tool==='spawn')h+=SPR.map(([k,n,c])=>'<button data-spr="'+k+'" class="'+((PE.spr||'cap')===k?'on':'')+'"><i style="color:'+c+'">●</i>'+n+' <em>'+PE.D.sp.filter(q=>q[0]===k).length+'</em></button>').join('');
 else if(PE.tool==='tray'){
  const options=[...Object.entries(TRAY_TOOLS),['remove',['✕','Убрать']]];
  h+=options.map(([k,[icon,label]])=>'<button data-tray="'+k+'" class="'+((PE.tray||'trayStraight')===k?'on':'')+'"><i>'+icon+'</i>'+label+'</button>').join('')
 }
 else if(PE.tool==='wire')h+=peCircuitTabs();
 else if(PE.tool==='ctl')h+=CTLK.map(k=>'<button data-control="'+k+'" class="'+(peCl(k)?'on':'')+'">'+esc(DN[k]||k)+(peCl(k)?' · вкл':' · выкл')+'</button>').join('');
 else if(PE.tool==='deco'){h+=Object.entries(DECO).filter(([k])=>k!=='firstAid').map(([k,v])=>'<button data-dk="'+k+'" class="'+(PE.dk===k?'on':'')+'">'+(v.sprite&&paintedReady('ship_'+v.sprite)?'<img width="26" height="26" style="object-fit:contain" src="'+PAINTED.images['ship_'+v.sprite].src+'" alt="">':peThumbTag('d:'+k,v.i))+v.n+'</button>').join('');const r=PE.dsel;if(r!=null&&PE.rooms[r]&&!(PE.D.blank&&r>=nBase(PE.D))&&!PE.rooms[r].user&&!PE.rooms[r].bal)h+='<span class="psep"></span><button data-np="1">'+(PE.D.np.includes(r)?'↺ Вернуть заводской фон':'🧽 Убрать заводской фон')+' · '+esc(PE.rooms[r].n)+'</button>'}
 else if(PE.tool==='buy'||PE.tool==='buyc'||PE.tool==='buym')h+=Object.entries(EXK).filter(([k,v])=>!v.hide&&(v.cat||'f')===({buy:'f',buyc:'c',buym:'m'})[PE.tool]).map(([k,v])=>'<button data-k="'+k+'" class="'+(PE.buy===k?'on':'')+'">'+peEquipmentIcon(k,v)+v.n+(PE.free?'':' <em>'+v.p+'</em>')+'</button>').join('');
 el.innerHTML=h;peThumbFill(el);el.hidden=!h;peNavUpdate();
 if(el.dataset.tool!==PE.tool){el.dataset.tool=PE.tool;el.scrollLeft=0;
  const active=el.querySelector('.sub.on');if(active)active.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}

// Назначение отсека: название и главные вещи. Вещи ставятся, если влезают и их ещё нет на лодке.
const ROOMKIT=[['bridge','🧭','Рубка',['nav']],['engine','⚙','Машинное',['engine','bat']],['reactor','☢','Реакторная',['reactor']],['life','🫁','Жизнеобеспечение',['o2','purif']],
 ['bilge','🛢','Трюм',['bilge','pump']],['crew','🛏','Кубрик',['locker'],['bunk','bunk']],['galley','🍳','Камбуз',['stove','fridge'],['table']],['med','✚','Лазарет',['med','medkit'],['medcot']],
 ['store','📦','Склад',['cargo','chest']],['shop','🏭','Мастерская',['fab','trash']],['dive','🤿','Водолазная',['rack','dive','o2fill']],['arms','🎯','Арсенал',['wlocker','magazine']],['corr','↔','Коридор',[]]];
function peRoomName(r,n){if(r>=nBase(PE.D))PE.D.add[r-nBase(PE.D)][0]=n;else if(n===(PE.D.blank?ROOMS0[BLANK0[r]]:ROOMS0[r]).n)delete PE.D.nm[r];else PE.D.nm[r]=n}
function pePreset(r,key){const R=PE.rooms[r],K=ROOMKIT.find(q=>q[0]===key);if(!R||!K)return;if(R.bal){peMsg('Сначала верни цистерне вид обычного отсека',1);return}
 // повторное назначение заменяет прошлый набор, а не добавляет ещё один
 for(let j=PE.devs.length-1;j>=0;j--)if(PE.devs[j].kit&&PE.pos[j].r===r)peRemoveExtra(j);PE.D.dc=PE.D.dc.filter(q=>!(q[1]===r&&q[3]));
 const same=PE.rooms.filter((q,i)=>i!==r&&q.n.replace(/ \d+$/,'')===K[2]).length;peRoomName(r,K[2]+(same?' '+(same+1):''));peBuild();
 const put=[],skip=[],keepBuy=PE.buy;let x=R.L+30;
 for(const k of K[3]){const n=PE.devs.length;PE.buy=k;peBuyTap(Math.min(x,R.R-20),R.floor-8);if(PE.devs.length>n){PE.devs[n].kit=1;put.push(EXK[k].n);x=PE.pos[n].px+planW(PE.devs[n])+8}else skip.push(EXK[k].n)}
 PE.buy=keepBuy;for(const dk of K[4]||[]){const w=DECO[dk].w,px=clamp(Math.round((R.R-w/2-6-PE.D.dc.filter(q=>q[1]===r&&!isTray(q[0])).length*(w+6))/12)*12,R.L+w/2,R.R-w/2);PE.D.dc.push([dk,r,px,1])}
 if(skip.length)PE.flash={r,t:PE.t};
 PE.cache=null;peEx();PE.ver++;peCatUI();peMsg('«'+PE.rooms[r].n+'»'+(put.length?': поставлено — '+put.join(', '):'')+(skip.length?' · не влезло: '+skip.join(', ')+' — сделай отсек больше':''),!!skip.length)}
// Копия отсека рядом (справа, слева, снизу или сверху) — с декором и поставленной мебелью. Машины «одна на лодку» не копируются.
function peDupRoom(i){const R=PE.rooms[i];if(!R)return;const w=R.x1-R.x0,h=R.y1-R.y0,tries=[[R.x1+2,R.y0],[R.x0-w-2,R.y0],[R.x0,R.y1+2],[R.x0,R.y0-h-2]];
 for(const [x0,y0] of tries){const q={x0,x1:x0+w,y0,y1:y0+h};if(x0<IX0||x0+w>58+LENMAX)continue;if(!PE.D.shape&&(y0<IY0||y0+h>GH-2))continue;
  const rs=PE.rooms.concat([mkRoom(Object.assign({n:'?'},q))]);if(peCheckRooms(rs,!!PE.D.shape))continue;
  const n=PE.rooms.length,L1=peNeedLen(rs,PE.D.len||0);if(L1!==(PE.D.len||0)){PE.D.len=L1;setLen(L1)}
  PE.D.add.push([R.n.replace(/ \(копия\)$/,'')+' (копия)',q.x0,q.x1,q.y0,q.y1]);const dx=(q.x0-R.x0)*T;
  for(const d of PE.D.dc.filter(d=>d[1]===i&&d[0]!=='trayPass'))PE.D.dc.push([d[0],n,d[2]+dx,...d.slice(3)]);
  let skip=0;PE.devs.slice().forEach((d,j)=>{if(!d.ex||PE.pos[j].r!==i||d.tank)return;const k=d.ek||d.k;if(EXK[k]?.one){skip++;return}const nd=exMk(k,n,PE.pos[j].px+dx,R);PE.devs.push(nd);PE.pos.push({r:n,px:PE.pos[j].px+dx})});
  PE.cache=null;peBuild();peEx();PE.ver++;peTool('wall');PE.sel=PE.rooms.length-1;peCatUI();
  peMsg('Копия «'+R.n+'» готова'+(skip?' · машины не скопированы — они одна на лодку':'')+'. Поставь дверь или люк (🚪)');return}
 peMsg('Рядом нет места для копии — освободи место справа, слева, сверху или снизу',1)}
function peRename(r){const R=PE.rooms[r];if(!R)return;const v=prompt('Название отсека',R.n);if(v===null)return;const n=v.trim().slice(0,28);if(!n)return;
 peRoomName(r,n);peBuild();peCatUI();peMsg('Отсек называется «'+n+'»')}
/* ---------- точки появления экипажа ---------- */
// D.sp [[роль, отсек, px]]: люди роли появляются на своих точках вперемешку; 'any' — для ролей без своих точек
const SPR=[['cap','Капитан','#5a8ae8'],['eng','Инженер','#e0b030'],['mech','Механик','#e07030'],['med','Медик','#e8eef0'],['gun','Охранник (орудие)','#7ab040'],['sec','Охранник (пост)','#8a94b0'],['any','Любой','#9affc8']];
function peSpawnAt(x,y){return PE.D.sp.findIndex(q=>{const r=PE.rooms[q[1]];return r&&Math.abs(q[2]-x)<12&&y>r.floor-46&&y<r.floor+6})}
function peSpawnTap(x,y){const j=peSpawnAt(x,y);if(j>=0){const q=PE.D.sp.splice(j,1)[0];PE.ver++;peCatUI();peMsg('Точка «'+(SPR.find(v=>v[0]===q[0])||[0,'?'])[1]+'» убрана');return}
 const r=roomAt(x,y);if(r<0||PE.rooms[r].bal){peMsg('Ставь на пол сухого отсека',1);return}const R=PE.rooms[r],k=PE.spr||'cap',px=clamp(Math.round(x/12)*12,R.L+10,R.R-10);
 PE.D.sp.push([k,r,px]);PE.ver++;peCatUI();const n=PE.D.sp.filter(q=>q[0]===k).length;peMsg((SPR.find(v=>v[0]===k)||[0,k])[1]+': точка в «'+R.n+'»'+(n>1?' · точек этой роли: '+n+' — люди разойдутся по ним':''))}
// платформы: кандидат при протяжке, попадание по настилу, рисунок решётки (общий для чертежа и игры)
function pePfCand(D){const R=PE.rooms[D.r];if(!R)return{why:'Нет отсека'};const x0=clamp(Math.min(D.ax,D.bx),R.x0,R.x1),x1=clamp(Math.max(D.ax,D.bx),R.x0,R.x1),q=[D.r,x0,x1,D.h],o={q,L:x0*T,R:(x1+1)*T,y:R.floor-D.h*T};
 if(R.ht<4)o.why='Нужен отсек от 4 блоков высотой: под платформой 2 блока, над ней 2';else if(x1-x0+1<2)o.why='Тяни дальше: платформа от 2 блоков';
 else if((PE.pfs||[]).some(p=>p.r===D.r&&p.h===D.h&&p.L<o.R&&p.R>o.L))o.why='Здесь уже есть платформа';return o}
function pePfMsg(D){const c=pePfCand(D);peMsg(c.why||'Платформа '+(c.q[2]-c.q[1]+1)+' бл., '+c.q[3]+' бл. над полом — отпусти',!!c.why&&PE.down&&PE.down.moved)}
function pePfAt(x,y){return (PE.pfs||[]).find(p=>x>=p.L&&x<=p.R&&Math.abs(y-p.y-3)<9)||null}
function pfDraw(g,L,R,y,hl){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(L,y+9,R-L,3);g.strokeStyle='#4e5a5c';g.lineWidth=1.2;g.beginPath();for(let x=L+3;x<R-2;x+=8){g.moveTo(x,y+2);g.lineTo(x+4,y+8);g.moveTo(x+8,y+2);g.lineTo(x+4,y+8)}g.stroke();
 g.fillStyle='#6b777a';g.fillRect(L,y,R-L,3);g.fillStyle='#9aa6a8';g.fillRect(L,y,R-L,1);g.fillStyle='#3e4849';g.fillRect(L,y+7,R-L,2);
 for(const x of[L+2,R-6]){g.fillStyle='#4a5456';g.beginPath();g.moveTo(x,y+3);g.lineTo(x+4,y+3);g.lineTo(x+4,y+18);g.closePath();g.fill()}
 if(hl){g.strokeStyle='rgba(110,255,176,.5)';g.lineWidth=1;g.strokeRect(L+.5,y-.5,R-L-1,10)}}
function peSpawnDraw(g,t){const on=PE.tool==='spawn';for(const q of PE.D.sp){const r=PE.rooms[q[1]];if(!r)continue;const c=(SPR.find(v=>v[0]===q[0])||[0,0,'#fff'])[2],x=q[2],y=r.floor-8;
 g.globalAlpha=on?1:.55;g.fillStyle=c;g.beginPath();g.ellipse(x,y+4,10,3,0,0,7);g.fill();g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(x,y-20,6,0,7);g.moveTo(x,y-14);g.lineTo(x,y-2);g.moveTo(x-7,y-10);g.lineTo(x+7,y-10);g.moveTo(x,y-2);g.lineTo(x-5,y+3);g.moveTo(x,y-2);g.lineTo(x+5,y+3);g.stroke();
 if(on){g.fillStyle='#0a1418';g.font='700 9px Inter, sans-serif';g.textAlign='center';const s=(SPR.find(v=>v[0]===q[0])||[0,'?'])[1];const w=g.measureText(s).width+6;g.fillRect(x-w/2,y-40,w,12);g.fillStyle=c;g.fillText(s,x,y-31);g.textAlign='start'}g.globalAlpha=1}}
// в игре: переставить людей на их точки (номер в роли сдвинут случайно — каждый раз по-разному)
function crewSpawn(crew){const D=shipD(),L=(D&&D.sp||[]).filter(q=>ROOMS[q[1]]&&!ROOMS[q[1]].bal);if(!L.length)return;const n={},off={},used=new Map();
 for(const c of crew){const ro=c.role;let C=L.filter(q=>q[0]===ro);if(!C.length)C=L.filter(q=>q[0]==='any');if(!C.length)continue;
  if(off[ro]===undefined)off[ro]=Math.floor(Math.random()*C.length);const i=n[ro]=(n[ro]||0)+1,q=C[(off[ro]+i-1)%C.length],R=ROOMS[q[1]],same=used.get(q)||0;used.set(q,same+1);
  c.room=q[1];c.x=clamp(q[2]+(same?(same%2?1:-1)*Math.ceil(same/2)*14:0),R.L+8,R.R-8);c.y=R.floor}}
/* ---------- пушки на корпусе ---------- */
// D.tp {i:[сторона,блок]}: t верх, b низ, n нос, s корма. В игре точка ставится на настоящую скруглённую обшивку (HB)
const TSTOCK=[['t',26],['b',24],['n',9],['s',11]],TSIDE={t:{c:-Math.PI/2,hw:Math.PI/2-.06},b:{c:Math.PI/2,hw:Math.PI/2-.06},n:{c:0,hw:1.35},s:{c:Math.PI,hw:1.35}};
function turSurf(sd,k){if(customHull())return skinSurface(ROOMS,sd,k)||[-100,-100];const x0=-12,x1=NOSE+12,y0=-12,y1=GH*T+12,r=62;
 if(sd==='t'||sd==='b'){const x=(k+.5)*T,dx=x<x0+r?x0+r-x:x>x1-r?x-(x1-r):0,dy=dx?r-Math.sqrt(Math.max(0,r*r-dx*dx)):0;return sd==='t'?[x,y0+dy+6]:[x,y1-dy-6]}
 const y=(k+.5)*T,dy=y<y0+r?y0+r-y:y>y1-r?y-(y1-r):0,dx=dy?r-Math.sqrt(Math.max(0,r*r-dy*dy)):0;return sd==='n'?[x1-dx-4,y]:[x0+dx+4,y]}
function turPos(q,i){const D=shipD(),m=D&&D.tp&&D.tp[i];if(!m||!TSIDE[m[0]])return q;const[lx,ly]=turSurf(m[0],m[1]);return Object.assign({},q,TSIDE[m[0]],{lx,ly})}
// пушки: 0–3 заводские (D.tx — убранные), 4+ — свои (D.tg, убранная = null)
function peGunIds(){const D=PE.D,L=[];for(let i=0;i<4;i++)if(!D.tx.includes(i))L.push(i);D.tg.forEach((m,j)=>{if(m)L.push(4+j)});return L}
function peTurAt(i){return i<4?(PE.D.tp[i]||TSTOCK[i]):PE.D.tg[i-4]}
function peTurXY(m){if(PE.D.shape)return skinSurface(PE.rooms,...m)||[-100,-100];const[sd,k]=m;return sd==='t'?[(k+.5)*T,0]:sd==='b'?[(k+.5)*T,GH*T]:sd==='n'?[(HR+1)*T,(k+.5)*T]:[T,(k+.5)*T]}
function peTurOk(i,sd,k){if(PE.D.shape){if(!skinSurface(PE.rooms,sd,k))return 'Нужен участок корпуса'}else if(sd==='t'||sd==='b'){if(k<2||k>HR-1)return'Слишком близко к скруглению корпуса'}else{if(k<1||k>GH-2)return'Слишком близко к скруглению корпуса';if(sd==='s'&&k>=2&&k<=4)return'Здесь шлюз';if(sd==='s'&&k>=6&&k<=9)return'Здесь винт'}
 for(const j of peGunIds()){if(j===i)continue;const m=peTurAt(j);if(m[0]===sd&&Math.abs(m[1]-k)<3)return'Вплотную к другой пушке нельзя'}return''}
function peGunCons(i){return PE.devs.filter(d=>d.k==='turret'&&peTi(d)===i)}
// пустая лодка: без этих машин и без отсека за шлюзом в рейс не выйти
const NEED=['engine','reactor','nav','bat','o2','bilge'];
function peLockCheck(){for(const q of PE.D.ol){const r=q[0],R=PE.rooms[r];if(!R)continue;if(!PE.devs.some((d,i)=>d.k==='airlock'&&PE.pos[i].r===r))return'В шлюзе «'+R.n+'» нет пульта: Оборудование → Приборы и пульты → «Пульт шлюза»';
 const n=PE.doors.filter(d=>!d.outer&&(d.a===r||d.b===r)).length;if(n!==1)return'В шлюз «'+R.n+'» должна вести ровно одна дверь или люк (сейчас '+n+')'}return''}
function peBlankCheck(){if(!PE.D.blank)return'';if(PE.D.shape){const why=shapeCheck();if(why)return why}else if(airAdj(PE.rooms)<0)return'Нужен отсек сразу за шлюзом (справа, пол на одной высоте, от 3 блоков в высоту) — туда ведёт внутренняя дверь шлюза';
 const miss=NEED.filter(k=>!PE.devs.some(d=>d.k===k));if(miss.length)return'Не хватает машин: '+miss.map(k=>EXK[k].n).join(', ')+' (Оборудование → Машины)';
 const nc=CTLK.filter(k=>!peCl(k));if(nc.length)return'Рубка не управляет: '+nc.map(k=>DN[k]||k).join(', ')+' — Проводка → Управление, тяни от них на штурвал';
 const start=PE.D.shape?PE.D.ol[0][0]:0,seen=new Set([start]),q=[start];while(q.length){const r=q.shift();for(const d of PE.doors){if(d.outer)continue;const o=d.a===r?d.b:d.b===r?d.a:-1;if(o>=0&&!seen.has(o)){seen.add(o);q.push(o)}}}
 const lost=PE.rooms.findIndex((r,i)=>!r.bal&&!seen.has(i));return lost>=0?'В «'+PE.rooms[lost].n+'» не попасть — поставь дверь или люк (Проходы)':''}
function peGunCheck(){if(PE.D.shape&&peGunIds().some(i=>!skinSurface(PE.rooms,...peTurAt(i))))return 'Переставь наружное оборудование на корпус';for(const i of peGunIds())if(!peGunCons(i).length)return'У пушки '+(i+1)+' нет пульта: Оборудование → Приборы и пульты → Пульт орудия';return''}
function peGunsDraw(g,t){const on=PE.tool==='gun'||PE.tool==='gadd'||PE.tool==='gdel'||PE.tool==='ctl';for(const i of peGunIds()){const m=peTurAt(i),[x,y]=peTurXY(m),a=TSIDE[m[0]].c,sel=PE.tsel===i,lone=!peGunCons(i).length;
  {const X0=X;X=g;g.save();try{drawTurret({lx:x,ly:y,c:a,a,type:peGunType(i),ch:1,man:null,firedAt:-1e9},t)}catch(e){}g.restore();X=X0}
  if(sel&&on){g.strokeStyle='#6effb0';g.lineWidth=2;g.beginPath();g.arc(x,y,24,0,7);g.stroke()}
  if(on){g.fillStyle=PE.tool==='gdel'?'#ff8a6a':sel?'#6effb0':lone?'#ff6a50':'#e0c070';g.strokeStyle='#0a1418';g.lineWidth=1.5;g.beginPath();g.arc(x,y,7.5,0,7);g.fill();g.stroke();g.fillStyle='#0a1418';g.font='800 10px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,x,y+.5);
   if(lone){g.fillStyle='#ff8a6a';g.font='700 8px Inter, sans-serif';g.fillText('нет пульта',x,y+(m[0]==='b'?-16:16))}g.textAlign='start';g.textBaseline='alphabetic'}}
 const sh=PE.tool==='gadd'?-1:PE.tool==='gun'&&PE.tsel!=null?PE.tsel:null;
 if(sh!==null){g.fillStyle='rgba(120,255,180,'+(.5+.25*Math.sin(t*4)).toFixed(2)+')';const pts=[];for(let k=2;k<=HR-1;k++)pts.push(['t',k],['b',k]);for(let k=1;k<=GH-2;k++)pts.push(['n',k],['s',k]);
  for(const m of pts){if(peTurOk(sh,m[0],m[1]))continue;const[x,y]=peTurXY(m);g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}}}
function peHullSpot(x,y){if(PE.D.shape)return skinSpot(x,y);const c=[['t',Math.abs(y)],['b',Math.abs(y-GH*T)],['n',Math.abs(x-(HR+1)*T)],['s',Math.abs(x-T)]].sort((p,q)=>p[1]-q[1])[0];if(c[1]>2*T)return null;const sd=c[0];return[sd,sd==='t'||sd==='b'?Math.floor(x/T):Math.floor(y/T)]}
// тип орудия: D.gt {номер:вид}; без записи — как куплено на Верфи (первые четыре) или обычная пушка
function peGunType(i){return(PE.D.gt&&PE.D.gt[i])||(i<4&&typeof SAVE!=='undefined'&&SAVE&&SAVE.tt&&SAVE.tt[i])||'std'}
function peGunSetType(i,k){if(!TTYPE[k])return;PE.D.gt=PE.D.gt||{};PE.D.gt[i]=k;PE.ver++;peCostUI();peCatUI();peMsg('Пушка '+(i+1)+': '+TTYPE[k].n+' — '+TTYPE[k].d)}
function peGunTap(x,y){const gi=peGunAt(x,y),tool=PE.tool;
 if(tool==='gdel'){if(gi<0){peMsg('Нажми пушку, которую убрать',1);return}const ids=peGunIds();if(ids.length<=1&&PE.devs.some(d=>d.k==='turret'&&!d.ex)){peMsg('Последнюю пушку не убрать: заводским пультам нужна пушка',1);return}
  const other=ids.find(j=>j!==gi);for(const d of peGunCons(gi)){if(d.ex){const k=PE.devs.indexOf(d);peRemoveExtra(k)}else PE.wt.set(d,other)}
  if(PE.D.gt)delete PE.D.gt[gi];if(gi<4){PE.D.tx.push(gi);delete PE.D.tp[gi]}else PE.D.tg[gi-4]=null;PE.tsel=null;peEx();PE.ver++;peCostUI();peMsg('Пушка '+(gi+1)+' убрана'+(gi<4?' — её заводской пульт теперь управляет пушкой '+(other+1):''));return}
 if(tool==='gadd'){const h=peHullSpot(x,y);if(!h){peMsg('Нажми у наружного корпуса',1);return}const why=peTurOk(-1,h[0],h[1]);if(why){peMsg(why,1);return}PE.D.tg.push(h);const n=4+PE.D.tg.length-1;PE.tsel=n;if(PE.gadd&&PE.gadd!=='std'){PE.D.gt=PE.D.gt||{};PE.D.gt[n]=PE.gadd}peCatUI();
  const free=PE.devs.find(d=>d.k==='turret'&&d.ex&&peGunIds().filter(j=>peGunCons(j).includes(d)).length===0);PE.ver++;peCostUI();peMsg('Пушка '+(n+1)+' поставлена. Нужен пульт: Оборудование → Приборы и пульты → Пульт орудия (сам привяжется к ней)');return}
 if(gi>=0){PE.tsel=gi;peCatUI();peMsg('Пушка '+(gi+1)+' ('+TTYPE[peGunType(gi)].n+') — выбери вид орудия в списке или нажми наружный корпус, куда её переставить');return}
 if(PE.tsel==null){peMsg('Сначала нажми пушку (кружок с цифрой)',1);return}
 const h=peHullSpot(x,y);if(!h){peMsg('Нажми у наружного корпуса',1);return}const[sd,k]=h,why=peTurOk(PE.tsel,sd,k);if(why){peMsg(why,1);return}
 const i=PE.tsel;if(i<4){const st=TSTOCK[i];if(st[0]===sd&&st[1]===k)delete PE.D.tp[i];else PE.D.tp[i]=[sd,k]}else PE.D.tg[i-4]=[sd,k];PE.ver++;peCostUI();peMsg('Пушка '+(i+1)+' стоит '+{t:'сверху',b:'снизу',n:'на носу',s:'на корме'}[sd])}
// в игре: список пушек (без убранных, со своими), номера пультов пересчитываются по порядку
function turList(dev){const D=shipD(),tx=(D&&D.tx)||[],tg=(D&&D.tg)||[],L=[];
 TURP.forEach((q,i)=>{if(!tx.includes(i))L.push({q:turPos(q,i),oi:i})});
 tg.forEach((m,j)=>{if(!m||!TSIDE[m[0]])return;const[lx,ly]=turSurf(m[0],m[1]);L.push({q:Object.assign({n:'Орудие '+(5+j)},TSIDE[m[0]],{lx,ly}),oi:4+j})});
 const has=new Set(dev.filter(d=>d.k==='turret').map(d=>d.ti)),K=L.filter(e=>has.has(e.oi));if(!K.length)return D&&D.blank?[]:TURP.map((q,i)=>({q,oi:i}));
 const map={};K.forEach((e,i)=>map[e.oi]=i);dev.forEach(d=>{if(d.k==='turret')d.ti=map[d.ti]!==undefined?map[d.ti]:0});return K}
/* ---------- проводка ---------- */
// D.wr {ключ:щит} — от какого щита питается прибор; D.tl {ключ:пушка} — какой пушкой управляет пульт. Ключ — planKeys для заводских, 'x'+n для купленных
function wireKeys(dev){const st=[],ki=[];dev.forEach((d,i)=>{if(!d.ex){st.push(d);ki.push(i)}});const K=planKeys(st),out=new Array(dev.length);ki.forEach((i,n)=>out[i]=K[n]);let x=0;dev.forEach((d,i)=>{if(d.ex)out[i]='x'+(x++)});return out}
function applyWires(dev,nb){dev.forEach(d=>{d.box0=d.box;d.ti0=d.ti});const D=shipD();if(!D)return;const K=wireKeys(dev);
 dev.forEach((d,i)=>{d.relay=D.rel&&D.rel[K[i]];const b=D.wr&&D.wr[K[i]];if(b!==undefined&&d.box!==undefined&&b>=0&&b<nb)d.box=b;const q=D.tl&&D.tl[K[i]];if(q!==undefined&&d.k==='turret')d.ti=q})}
// щитки в редакторе: заводские (кроме пустой лодки) + поставленные игроком PE.D.bx
function peBoxes(){const st=PE.D.blank?[]:S.boxes.filter(b=>!b.user),n=st.length;return st.concat(PE.D.bx.map((q,j)=>({i:n+j,n:'Щит '+(BXN[n+j]||n+j+1),r:q[0],px:q[1],height:q[2],user:1})))}
function peBxTap(x,y){const L=peBoxes(),bi=peBoxAt(x,y);if(bi>=0){const b=L[bi];if(!b.user){peMsg('Заводской щиток не убирается',1);return}const j=bi-(L.length-PE.D.bx.length);
  PE.D.bx.splice(j,1);{const nb={};for(const k in PE.D.bf){const a=+k,v=+PE.D.bf[k];if(a===bi)continue;const v2=v===bi?-1:v>bi?v-1:v;if(v2>=0)nb[a>bi?a-1:a]=v2}PE.D.bf=nb}peBuild();PE.devs.forEach(d=>{const c=peBox(d);if(c===undefined||c<0)return;if(c===bi)PE.wb.set(d,d.ex?(PE.rooms[PE.pos[PE.devs.indexOf(d)].r]||{}).box:d.box0);else if(c>bi)PE.wb.set(d,c-1)});peBuild();peWires();peMsg(b.n+' убран — его приборы перешли на ближайший щиток');return}
 const r=roomAt(x,y);if(r<0){peMsg('Щиток ставится на стену внутри отсека',1);return}const R=PE.rooms[r];if(R.bal){peMsg('В цистерну щиток не поставить',1);return}
 const px=clamp(Math.round(x/12)*12,R.L+14,R.R-14);const py=panelY(R,Math.round((R.floor-y)/4)*4);if(L.some(b=>b.r===r&&Math.abs(b.px-px)<30&&Math.abs(peBoxXY(b)[1]-py)<32)){peMsg('Здесь уже есть щиток',1);return}PE.D.bx.push([r,px,R.floor-py]);peBuild();peWires();peMsg('Щиток поставлен в «'+R.n+'». Приборы этого и ближних отсеков без своего провода питаются от ближайшего щитка')}
function peFeed(i){const v=PE.D.bf[i];return v>=0?+v:-1}
function peReac(){const i=PE.devs.findIndex(d=>d.k==='reactor');return i<0?null:peSock(i)}
function peFeedXY(i){const f=peFeed(i);if(f>=0){const q=peBoxXY(peBoxes()[f]||{});return q}return peReac()}
// щит i питать от f (-1 — реактор). Кольцо не даём
function peSetFeed(i,f){const L=peBoxes();if(f===i){peMsg('Щиток не может питать сам себя',1);return}const bf=Object.assign({},PE.D.bf);if(f<0)delete bf[i];else bf[i]=f;
 if(!feedOk(bf,L.length)){peMsg('Так получится кольцо: щитки будут питать друг друга без реактора',1);return}PE.D.bf=bf;peCostUI();
 peMsg('«'+L[i].n+'» питается '+(f<0?'прямо от реактора':'от «'+L[f].n+'». Выключишь или зальёшь «'+L[f].n+'» — погаснет и этот'))}
function peBox(d){return PE.wb.has(d)?PE.wb.get(d):d.box}
function peTi(d){return PE.wt.has(d)?PE.wt.get(d):d.ti}
function peWires(){const K=wireKeys(PE.devs),wr={},tl={};PE.devs.forEach((d,i)=>{const b=peBox(d),q=peTi(d);if(b!==undefined&&b>=0&&(d.ex?b!==(PE.rooms[PE.pos[i].r]||{}).box:b!==d.box0))wr[K[i]]=b;if(d.k==='turret'&&q!==d.ti0)tl[K[i]]=q});PE.D.wr=wr;PE.D.tl=tl;peCostUI()}
function peBoxXY(b){const r=PE.rooms[b.r];if(!r)return null;return[clamp(b.px,r.L+14,r.R-14),panelY(r,b.height)]}
function peDevicePose(i){const p=PE.pos[i];return {k:PE.devs[i].k,small:PE.devs[i].small,r:p.r,px:p.px,py:pfFloor(PE.rooms[p.r],p.pf)}}
function peSock(i){const p=PE.pos[i],r=PE.rooms[p.r];if(!r)return null;const k=PE.devs[i].k,port=peWMode()==='pow'&&wireTerminal(peDevicePose(i),r);return port||[p.px,pfFloor(r,p.pf)-(k==="balA"||k==="balB"?30:Math.min(60,((TALL[k]||1.6)*T)|0)+8)]}
const PEBC=()=>typeof BOXC!=='undefined'?BOXC:['#e05a4a','#e0c040','#4ac0e0','#6ad06a','#c070e0','#e0904a'];
function peCl(k){return!PE.D.cl||!!PE.D.cl[k]}
function peNavSock(){const i=PE.devs.findIndex(d=>d.k==='nav');return i<0?null:peSock(i)}
function peSetCl(k,v){const nm=DN[k]||k;if(!PE.D.cl){PE.D.cl={};for(const q of CTLK)PE.D.cl[q]=1}if(v)PE.D.cl[k]=1;else delete PE.D.cl[k];peCostUI();
 peMsg(v?nm+' слушается штурвала в рубке':nm+' отключён от рубки — штурвал им не управляет',!v)}
function peWMode(){return PE.tool==='ctl'?'ctl':'pow'}
// гнездо прибора под точкой: питание — приборы со щитком, управление — пульты орудий
function peSockAt(x,y,mode){const ok=d=>mode==='ctl'?d.k==='turret'||CTLK.includes(d.k):peBox(d)!==undefined;let best=-1,bd=22;PE.devs.forEach((d,i)=>{if(!ok(d)||mode==='pow'&&PE.wf?.has(peBox(d)))return;const s=peSock(i);if(!s)return;const q=hyp(s[0]-x,s[1]-y);if(q<bd){bd=q;best=i}});
 if(best<0){const di=peDevAt(x,y);if(di>=0&&ok(PE.devs[di])&&!PE.wf?.has(peBox(PE.devs[di])))best=di}return best}
function peBoxAt(x,y){for(let i=0;i<peBoxes().length;i++){const q=peBoxXY(peBoxes()[i]);if(q&&Math.abs(q[0]-x)<16&&Math.abs(q[1]-y)<18)return i}return -1}
function peGunAt(x,y){for(const i of peGunIds()){const[a,b]=peTurXY(peTurAt(i));if(hyp(a-x,b-y)<18)return i}return -1}
function peLink(i,tg){const d=PE.devs[i],nm=DN[d.k]||d.k;
 if(peWMode()==='pow'){if(!(peBox(d)>=0)){peMsg(nm+' питается прямо от реактора — щиток не нужен',1);return}PE.wb.set(d,tg);peWires();PE.wsel=null;peMsg(nm+' питается от «'+peBoxes()[tg].n+'»');return}
 const old=peTi(d),o=PE.devs.find(q=>q!==d&&q.k==='turret'&&peTi(q)===tg);if(o)PE.wt.set(o,old);PE.wt.set(d,tg);peWires();PE.wsel=null;peMsg('Пульт управляет пушкой '+(tg+1)+(o?', второй пульт взял пушку '+(old+1):''))}
function peWireDraw(g,t){const BC=PEBC(),mode=peWMode(),hid=PE.wf||new Set();
 g.fillStyle='rgba(5,13,19,.5)';g.fillRect(0,0,(GW+1)*T,GH*T);
 const bxy=peBoxes().map(peBoxXY),D=PE.drag&&PE.drag.t==='wire'?PE.drag:null;
 if(mode==='pow')peRuns(g,t,D);
 PE.devs.forEach((d,i)=>{const b=peBox(d),s=peSock(i);if(!s)return;
  if(mode==='pow'){if(b===undefined||hid.has(b))return;}
  else{if(CTLK.includes(d.k)){const N=peNavSock();if(N&&peCl(d.k)&&!(D&&D.i===i)){g.strokeStyle='#7ae0ff';g.lineWidth=1.8;g.setLineDash([5,4]);g.lineDashOffset=-t*20;g.beginPath();peSignalPath(g,N,s,CTLK.indexOf(d.k));g.stroke();g.setLineDash([])}}
   else if(d.k!=='turret')return;else if(!(D&&D.i===i)){const[tx,ty]=peTurXY(peTurAt(peTi(d)));g.strokeStyle='#ffd36b';g.lineWidth=1.6;g.setLineDash([5,4]);g.lineDashOffset=-t*20;g.beginPath();peSignalPath(g,s,[tx,ty],peTi(d)+3);g.stroke();g.setLineDash([])}}
  const sel=PE.wsel===i,cm=CTLK.includes(d.k);g.fillStyle=sel?'#6effb0':mode==='ctl'?(cm?(peCl(d.k)?'#7ae0ff':'#55606a'):'#ffd36b'):b>=0?peLost(b)?'#ff695b':BC[b%BC.length]:'#8a9aa0';g.strokeStyle='#0a1418';g.lineWidth=1.5;g.beginPath();g.arc(s[0],s[1],sel?9:Math.max(5,Math.min(10,4*PE.k/PE.vw.z)),0,7);g.fill();g.stroke();
  if(mode==='ctl'&&!cm){g.fillStyle='#ffd36b';g.font='800 9px Inter, sans-serif';g.textAlign='center';g.fillText('→'+(peTi(d)+1),s[0],s[1]-9);g.textAlign='start'}});
 if(mode==='ctl'){const N=peNavSock();if(N){g.fillStyle='#7ae0ff';g.strokeStyle='#0a1418';g.lineWidth=2;g.beginPath();g.arc(N[0],N[1],8,0,7);g.fill();g.stroke();g.fillStyle='#0a1418';g.font='900 10px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('⎈',N[0],N[1]+.5);g.textAlign='start';g.textBaseline='alphabetic'}}
 if(mode==='pow'){const R=peReac(),FD=PE.drag&&PE.drag.t==='feed'?PE.drag:null;
  if(R){g.fillStyle='#e8c060';g.strokeStyle='#0a1418';g.lineWidth=2;g.beginPath();g.arc(R[0],R[1],8,0,7);g.fill();g.stroke();g.fillStyle='#0a1418';g.font='900 10px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('⚡',R[0],R[1]+.5);g.textAlign='start';g.textBaseline='alphabetic'}
  if(FD&&FD.mv){const q=bxy[FD.b];if(q){const tg=peBoxAt(FD.x,FD.y),onR=R&&hyp(R[0]-FD.x,R[1]-FD.y)<40,e=tg>=0&&tg!==FD.b?bxy[tg]:onR?R:null,ex=e?e[0]:FD.x,ey=e?e[1]:FD.y;
   g.strokeStyle=e?'#6effb0':'#e8c060';g.lineWidth=3;g.beginPath();g.moveTo(q[0],q[1]-12);g.lineTo(q[0],Math.min(ey,q[1])-26);g.lineTo(ex,Math.min(ey,q[1])-26);g.lineTo(ex,ey);g.stroke();if(e){g.lineWidth=2;g.beginPath();g.arc(e[0],e[1],15,0,7);g.stroke()}}}}
 if(mode==='pow')peBoxes().forEach((b,i)=>{const q=bxy[i];if(!q)return;const[x,y]=q,dim=hid.has(i);g.globalAlpha=dim?.3:1;pePanelMark(g,b,i,x,y);g.globalAlpha=1});
 // провод тянется за курсором; цель под курсором подсвечена
 if(D&&D.mv){const s=peSock(D.i);if(s){const cm=mode==="ctl"&&CTLK.includes(PE.devs[D.i].k),N=cm?peNavSock():null,tg=cm?(N&&hyp(N[0]-D.x,N[1]-D.y)<40?0:-1):mode==='pow'?peBoxAt(D.x,D.y):peGunAt(D.x,D.y),q=tg<0?null:cm?N:mode==='pow'?bxy[tg]:peTurXY(peTurAt(tg)),ex=q?q[0]:D.x,ey=q?q[1]:D.y;
  g.strokeStyle=q?'#6effb0':mode==='pow'?'#e8f0f2':'#ffd36b';g.lineWidth=2.2;if(mode==='ctl')g.setLineDash([5,4]);g.beginPath();g.moveTo(s[0],s[1]);if(mode==='pow')g.bezierCurveTo(s[0],s[1]-30,ex,ey-30,ex,ey);else g.lineTo(ex,ey);g.stroke();g.setLineDash([]);
  if(q){g.strokeStyle='#6effb0';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],15,0,7);g.stroke()}}}}
function peWireTap(x,y){const mode=peWMode(),sel=PE.wsel!=null?PE.devs[PE.wsel]:null;
 if(mode==='pow'){const bi=peBoxAt(x,y);if(bi>=0){if(sel){peLink(PE.wsel,bi);return}pePanel(bi);return}}
 else{const gi=peGunAt(x,y);if(gi>=0){if(sel){peLink(PE.wsel,gi);return}const o=PE.devs.find(d=>d.k==='turret'&&peTi(d)===gi);peMsg('Пушка '+(gi+1)+(o?' — пульт в «'+PE.rooms[PE.pos[PE.devs.indexOf(o)].r].n+'»':'')+'. Тяни от кружка пульта на пушку');return}}
 const best=peSockAt(x,y,mode);if(best<0){PE.wsel=null;peMsg(TOOLS.find(q=>q[0]===PE.tool)[3]);return}
 const d=PE.devs[best],b=peBox(d);PE.wsel=best;if(mode==='ctl'&&CTLK.includes(d.k)){peMsg((DN[d.k]||d.k)+(peCl(d.k)?' связан с рубкой. Утащи линию в пустое место — отключишь':' не связан с рубкой. Тяни от кружка на штурвал (голубой ⎈)'),!peCl(d.k));return}peMsg(mode==='ctl'?'Пульт → пушка '+(peTi(d)+1)+'. Тяни на другую пушку или нажми её':(DN[d.k]||d.k)+(b>=0?' ← «'+peBoxes()[b].n+'». Тяни на другой щиток или нажми его':' — питание прямо от реактора'))}

// удлинение носа: новые столбцы — броня, в ней строятся отсеки (🧱)
const LENMAX=48;
// носовые отсеки (у носовой переборки) растут/сжимаются вместе с корпусом — лодка остаётся заполненной
function peLenRooms(D,e,d){const rs=shipRooms(D);rs.forEach((r,i)=>{if(r.x1!==e||rfix(i))return;peSetRect(D,i,r.x0,r.x1+d,r.y0,r.y1);const o=ROOMS0[i];if(o&&D.rm[i]&&D.rm[i].join()===[o.x0,o.x1,o.y0,o.y1].join())delete D.rm[i]})}
function peLen(dn){const n0=PE.D.len||0,n=clamp(n0+dn,0,LENMAX);if(n===n0)return;const e=HR-1,D=cloneD(PE.D);peLenRooms(D,e,n-n0);setLen(n);const rs=shipRooms(D),why=peCheckRooms(rs);
 if(why){setLen(n0);peMsg('Сначала убери отсеки из носовой части: '+why,1);return}
 PE.pos.forEach((q,i)=>{const r=rs[q.r];if(r&&dn<0){const hw=planW(PE.devs[i])/2;if(q.px+hw>r.R)q.px=Math.max(r.L+hw,r.R-hw)}});
 Object.assign(PE.D,{rm:D.rm,add:D.add});D.len=n;PE.D.len=n;PE.cache=null;peBuild();peFit();peCatUI();peMsg(dn>0?'Нос удлинён: '+GW+' блоков, носовые отсеки стали больше':'Нос укорочен: '+GW+' блоков')}
