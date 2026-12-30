'use strict';
/* ===== кампания: станции, задания, магазин, верфь, экипаж ===== */
const SKEY='abyss-camp1';
const STN=['Глубь-1','Риф Скорби','Колония Ирида','Шахта «Тихая»','Маяк Хадаль','Купол Вега','Застава «Мрак»','Кратер Лиры','Станция «Предел»'];
const NAMES=['Орлов','Вера','Тимур','Лиза','Гордей','Савва','Ника','Захар','Мирон','Роман','Ева','Глеб','Майя','Степан','Ульяна','Алиса','Ярослав','Ксения','Бажен','Таисия','Лев','Дана'];
const PRICE={defib:180,glow:6,sos:90,foamg:160,foamc:45,tst:40,water:6,filter:30,salt:4,scrap:3,batd:2,tourn:18,hemo:40,implant:520,oxy:70,cutter:180,pipe:5,vest:150,helmet:90,bread:9,flask:30,gloves:35,ration:14,can:22,pistol:140,smg:260,rounds:30,shotgun:200,shells:28,hullkit:90,stim:70,mask:35,jug:40,suture:30,abx:35,plasma:50,heat:15,baton:110,splint:20,gel:25,anti:35,morph:30,adr:45,weld:70,wrench:30,screw:30,ext:50,suit:160,tank:40,fuel:30,rod:120,med:45,band:12,ammo:60,wire:15,brk:25,rel:45,tgl:15,harp:90,spear:25,light:20};
const UPG={hull:['Броня корпуса','−15% урона корпусу за уровень'],eng:['Двигатель','+15% тяги'],pump:['Насосы','+25% скорости откачки'],reac:['Реактор','+20 к максимальной мощности'],gun:['Орудия','+20% урона и быстрее заряд'],sonar:['Сонар','+30% дальности, твари видны дольше'],bat:['Аккумулятор','Медленнее разряжается']};
const UPC=[150,320,560];
const QCH={siren:{n:'Пропавшая «Сирена»',steps:[{t:'bbox',d:'В следующем рейсе на сонаре будут обломки «Сирены». Водолазом достань чёрный ящик и привези на любую станцию.',r:300},{t:'arrive',type:'sci',d:'Отвези данные чёрного ящика на научную станцию 🔬 — пусть расшифруют.',r:200},{t:'kill',d:'Расшифровка указала на тварь, что потопила «Сирену». Найди и убей её (метка «цель» на сонаре).',r:650}]},
 fever:{n:'Ледяная лихорадка',steps:[{t:'samples',d:'Собери 3 светящихся кристалла на дне ледяных каньонов ❄ (водолазом).',r:250},{t:'arrive',type:'hosp',d:'Отвези кристаллы в госпиталь ✚ — из них сделают вакцину для шахтёров.',r:420}]},
 smug:{n:'Тихий груз',steps:[{t:'arrive',type:'mine',pkg:1,d:'В трюме опечатанный пакет. Довези его до шахтёрской станции ⛏ — и не утопи лодку.',r:260},{t:'arrive',type:'trade',pkg:1,d:'Второй пакет — на торговую станцию 🛒. Вопросов не задавай.',r:380}]},
 voice:{n:'Голос из глубины',steps:[{t:'arrive',biome:'abyss',d:'Доберись до любой станции в Бездне 🕳 — оттуда слышен сигнал.',r:250},{t:'relic',d:'Подними с дна источник сигнала (метка «сигнал» на сонаре).',r:300},{t:'arrive',type:'sci',d:'Отвези находку учёным 🔬.',r:500}]}};
const qStep=()=>{const q=SAVE&&SAVE.quest;return q&&QCH[q.id]?QCH[q.id].steps[q.step]:null};
const LOGS=[['Бортжурнал «Сирены», день 12','Сонар ловит ритмичный сигнал снизу. Капитан приказал идти на него. Экипаж нервничает.'],['Бортжурнал «Сирены», день 14','Что-то большое кружит вокруг нас третьи сутки. Не нападает. Будто ведёт.'],['Записка шахтёра','Кристаллы во льду светятся сильнее, когда рядом твари. Учёные платят за них втрое — значит, знают больше, чем говорят.'],['Дневник механика','Буравчики выбирают места, где корпус тоньше всего. Они как будто слышат металл. Заварил трюм вдвое.'],['Обрывок письма','Если читаешь это — не плыви к Бездне на одном реакторе. Нам не хватило стержней на обратный путь.'],['Рапорт охраны','Тварь выломала дверь кают-компании за минуту. Шокер её остановил, гарпун — нет. Запомните.'],['Журнал станции «Предел»','Сигнал из глубины повторяется каждые 47 часов. В эти часы твари уходят вниз.'],['Записка медика','Плазма кончилась на третий день. Кровотечение страшнее любой твари. Перевязывайте сразу.'],['Бортжурнал «Кобальта»','Течение у жерл развернуло нас бортом к скале. Корпус выдержал. Повар — нет.'],['Последняя запись','Свет погас во всех отсеках. Слышим, как кто-то ходит по корпусу снаружи. Мы не одни.'],['Отчёт учёного','Пастыри — не хищники. Это пастухи. Вопрос: кого они пасут?'],['Детский рисунок','Подлодка, рыбы и огромный глаз под ними. Подпись: «папа видел».']];
const FACT={trade:'Торговцы',yard:'Верфи',hosp:'Госпитали',mine:'Шахтёры',sci:'Учёные',outpost:'Аванпосты',sos:'Спасатели'};
const repOf=ty=>(SAVE&&SAVE.rep&&SAVE.rep[ty])||0;
function addRep(ty,v){if(!SAVE.rep)SAVE.rep={};SAVE.rep[ty]=clamp((SAVE.rep[ty]||0)+v,-100,100)}
function healCost(st){if(!st)return 0;let c=(100-st.hp)*1.2+(100-st.blood)*1+(st.inf||0)*.8+(st.pois||0)*.5;for(const k in st.lb){const L=st.lb[k];c+=L.w*.3+L.bu*.3+(L.fr?45:0)}c=Math.round(c*(curNode().type==='hosp'?.5:1)*(1-clamp(repOf(curNode().type),-50,100)/500));return c<5?0:c}
const XPK={w:'Сварка',r:'Ремонт',e:'Электрика',m:'Медицина',g:'Стрельба',f:'Бой'};const xpLv=v=>Math.min(5,Math.floor(Math.sqrt((v||0)/40)));
const CHEAP={hosp:['band','suture','splint','gel','med','anti','abx','plasma','morph','adr','heat'],mine:['rod','wire','fuel','ammo','tank']};
function priceOf(k){const hg=SAVE&&SAVE.hag&&SAVE.hag.at===SAVE.route+'|'+SAVE.map.pos?SAVE.hag.k:1;return Math.max(1,Math.round(priceOf0(k)*hg*(1-clamp(repOf(curNode().type),-50,100)/500)))}
function priceOf0(k){const ty=curNode().type,p=PRICE[k];if(CHEAP[ty]&&CHEAP[ty].includes(k))return Math.round(p*.55);if(ty==='mine')return Math.round(p*1.25);if(ty==='yard'||ty==='sci')return Math.round(p*1.1);return p}
const RARE={trade:['hullkit'],yard:['hullkit'],hosp:['stim','implant'],mine:['hullkit'],sci:['stim','implant']};
const SHOPCATS={trade:['food','tool','med','arms','ammo','gear','parts'],hosp:['food','med'],mine:['food','gear','parts','tool','ammo','outp'],outpost:['food','outp','ammo','parts'],sos:['food'],sci:['food','tool','med','gear'],yard:['food','tool','gear','parts','ammo']};
const SELLP={valu:90,art:150,ore:28,trophy:34};function sellOf(k){const ty=curNode().type;return Math.round(SELLP[k]*(ty==='sci'&&k==='art'?2:ty==='trade'?1:.6))}
let CHEER=false,SAVE=null,STAB='mis',REPORT=null,CART={},SC='food';
const SCAT=[['food','🍞 Провизия',['ration','bread','can','water','flask','filter']],['tool','🔧 Инструменты',['weld','wrench','screw','tst','ext','foamg','foamc','light','glow','jug']],['med','✚ Медицина',['defib','band','tourn','hemo','suture','splint','gel','med','anti','abx','plasma','morph','adr','heat']],['arms','🔫 Оружие',['pistol','smg','shotgun','harp','baton']],['ammo','📦 Боеприпасы',['rounds','shells','spear','ammo']],['gear','🤿 Снаряжение',['suit','tank','mask','sos','vest','helmet','gloves']],['parts','⚙ Запчасти и топливо',['rod','fuel','wire','brk','tgl','rel']],['outp','⛏ Аванпост',['oxy','cutter']]];
const PACK={glow:5,spear:6,band:3,ration:5,can:3,rounds:30,shells:12};
function loadSave(){try{const t=localStorage.getItem(SKEY);if(t){SAVE=fixSave(JSON.parse(t));HOLDRAW=t}}catch(e){SAVE=null}}
function store(){try{const t=JSON.stringify(SAVE);localStorage.setItem(SKEY,t);HOLDRAW=t;if(typeof cloudChanged==='function')cloudChanged()}catch(e){}}
const stName=r=>STN[(r-1)%STN.length]+(r>STN.length?' '+(Math.floor((r-1)/STN.length)+1):'');
function genBoard(r,ty){if(ty==='sos')return[];const L=[],used={};const types={outpost:['cargo','hunt','rescue'],trade:['cargo','cargo','hunt','rescue','relic','prison'],sci:['relic','relic','rescue','hunt'],hosp:['rescue','rescue','cargo','relic'],mine:['cargo','cargo','prison','hunt'],yard:['hunt','hunt','cargo','rescue','prison']}[ty||'trade'];
 while(L.length<3){const t=pick(types);if(used[t]&&t!=='cargo')continue;used[t]=1;const id=Math.random().toString(36).slice(2,8);
  if(t==='cargo'){const n=2+(Math.random()*3|0);L.push({id,t,n,title:'Груз: '+n+' ящ.',desc:'Довези ящики из трюма до следующей станции. В воде груз портится — держи трюм сухим.',reward:45*n+r*15})}
  if(t==='hunt')L.push({id,t,title:'Охота: Матёрый Пастырь',desc:'Огромная тварь нападает на суда. Найди и убей её орудиями. Она не уйдёт сама.',reward:240+r*45,f:rnd(.45,.75)});
  if(t==='rescue')L.push({id,t,title:'Спасти водолаза',desc:'Водолаз с разбитого бота ждёт помощи у дна. Выйди в скафандре, найди его по маяку на сонаре и приведи к шлюзу.',reward:200+r*35,f:rnd(.3,.7)});
  if(t==='prison'){const n=2+(Math.random()<.4?1:0);L.push({id,t,n,title:'Перевозка заключённых: '+n,desc:'Перевези заключённых в тюрьме лодки до следующей станции. Возможен бунт — охране держать шокер наготове. Платят за каждого живого в камере.',reward:110*n+r*20})}
  if(t==='relic')L.push({id,t,title:'Артефакт со дна',desc:'На дне лежит светящийся артефакт (метка на сонаре). Выйди наружу, подбери и привези на станцию.',reward:210+r*40,f:rnd(.3,.8)})}
 if(SAVE&&SAVE.chain&&SAVE.chain.n>0&&L.length){const c=SAVE.chain,m=L.find(q=>q.t===c.t)||L[0];m.t=c.t===m.t?m.t:m.t;m.chain=c.n;m.reward=Math.round(m.reward*(1+.35*Math.min(4,c.n)));m.title='★'.repeat(Math.min(4,c.n))+' Повторный заказ: '+m.title;m.desc='Заказчик доволен прошлой работой и платит больше. Сорвёшь — цепочка прервётся. '+m.desc}
 return L}
const mySlot=ro=>(SAVE&&SAVE.slot&&SAVE.crew[SAVE.slot]&&SAVE.crew[SAVE.slot].alive!==0)?SAVE.slot:(ro==='gun'?'g0':ro);
// чего нет или что повреждено — берём из новой кампании, остальное не трогаем
function fixBase(s){const ob=v=>v&&typeof v==='object'&&!Array.isArray(v);if(!ob(s))return null;
 if(!ROLES[s.role])s.role='mech';for(const k of['money','route'])if(!Number.isFinite(s[k]))s[k]=k==='money'?250:1;
 if(!s.map||!Array.isArray(s.map.nodes)||!s.map.nodes[s.map.pos])s.map=null;
 const d=freshSave(s.role,s.diff);for(const k of['up','crew','stats'])if(!ob(s[k]))s[k]=d[k];else for(const q in d[k])if(s[k][q]===undefined||s[k][q]===null)s[k][q]=d[k][q];
 for(const k of['stock','board','missions'])if(!Array.isArray(s[k]))s[k]=d[k];return s}
function fixSave(s){if(!fixBase(s))return null;if(!s.tt)s.tt=['std','std','std','std'];if(!s.rep)s.rep={};if(!s.logs)s.logs=[];for(const k of['qdone','goods'])if(!Array.isArray(s[k]))s[k]=[];s.goods=s.goods.filter(k=>IT[k]);if(s.quest&&!s.quest.id)s.quest=null;if(!['easy','norm','hard'].includes(s.diff))s.diff='norm';if(s.qs===undefined)s.qs=0;if(!s.map)s.map=genMap();if(s.map.nodes)for(const n of s.map.nodes)if(!Array.isArray(n.ev))n.ev=[];if(!s.goods)s.goods=[];SLOTS.forEach(([sl],i)=>{if(!s.crew[sl])s.crew[sl]={n:DEFN[i],alive:1}});return s}
function freshSave(ro,df){const crew={};SLOTS.forEach(([sl],i)=>crew[sl]={n:DEFN[i],alive:1});
 return{v:1,role:ro,money:250,route:1,up:{hull:0,eng:0,pump:0,reac:0,gun:0,sonar:0,bat:0},crew,stock:[],board:genBoard(1,'trade'),missions:[],stats:{runs:0,done:0},map:genMap(),goods:[],diff:df||'norm',quest:null,qs:0,rep:{},logs:[],qdone:[]}}

/* --- в рейсе --- */
function stockToCargo(){const cg=S.dev.find(d=>d.k==='cargo');if(!cg)return;for(const k of SAVE.stock){const it=mk(k,PACK[k]||1);if(cg.cont.items.length<cg.cont.n)cg.cont.items.push(it);else S.items.push({it,x:rnd(ROOMS[RI.cargo].L+10,ROOMS[RI.cargo].R-10),y:ROOMS[RI.cargo].floor,vx:0,vy:0})}SAVE.stock=[]}
function dockSync(a,b){if(!S||!S.docked)return;const s=SAVE;
 if(a==='pay')stockToCargo();
 if(a==='tt'){const i=+b.dataset.i,tu=S.turs.find(q=>q.oi===i);if(tu)tu.type=s.tt[i]}
 if(a==='heal1'||a==='healall')for(const c of S.crew){const cs=s.crew[c.slot];if(cs&&!cs.st&&!c.dead&&!c.pris){c.hp=100;c.lb=newBody();c.aff=newAff()}}
 if(a==='hire'){const k=b.dataset.k,si=SLOTS.findIndex(q=>q[0]===k);if(si>=0&&!S.crew.some(c=>c.slot===k&&!c.dead)){const[sl,ro,pr,ti]=SLOTS[si];S.crew=S.crew.filter(c=>c.slot!==k);const c=newCrewObj({id:si,slot:sl,role:ro,room:typeof slotPost==='function'?slotPost(ro,pr,ti,S.dev):pr,ti:ti===undefined?-1:ti,name:s.crew[k].n});START[ro].forEach((q,j)=>c.belt[j]=mk(q[0],q[1]));if(ro==='eng')(c.gear||(c.gear={h:null,v:null,f:null,k:null})).k=mk('gloves');if(ro==='cap'){c.bag[0]=mk('card_cap');c.bag[1]=mk('flask')}if(ro==='sec'){c.bag[0]=mk('card_sec');c.bag[1]=mk('shotgun');c.bag[2]=mk('shells',12);c.bag[3]=mk('vest');c.bag[4]=mk('helmet')}if(ro==='gun')c.bag[0]=mk('card_gun');S.crew.push(c);toast(c.name+' поднялся на борт')}}
 holdSnap()}
function campCrew(){if(!SAVE)return;fillFridge();for(const c of S.crew){const cs=SAVE.crew[c.slot];c.food=cs&&cs.food!==undefined?cs.food:100;c.drink=cs&&cs.drink!==undefined?cs.drink:100;c.xp=Object.assign({w:0,r:0,e:0,m:0,g:0,f:0},cs&&cs.xp||{});c.xpl=cs&&cs.xpl?cs.xpl.slice():[];const st=cs&&cs.st;if(st){c.hp=st.hp;c.lb=restoreBody(JSON.parse(JSON.stringify(st.lb)));c.aff.blood=st.blood;c.aff.pois=st.pois||0;c.aff.inf=st.inf||0}if(cs&&cs.limb)for(const k in cs.limb){Object.assign(c.lb[k],cs.limb[k]);c.lb[k].bl=0;c.lb[k].tq=0}}}
function campSetup(){campCrew();campMissions()}
function campMissions(){S.mis=[];S.npc=null;S.relic=null;S.bossDead=false;S.qbossDead=false;S.qrelic=null;if(!SAVE)return;
 {const qs=qStep();if(qs){if(qs.t==='kill'){S.spawns.push({x:S.L*rnd(.4,.7),g:['levi'],boss:1,qboss:1});S.spawns.sort((a,b)=>a.x-b.x)}if(qs.t==='relic'){const x=S.L*rnd(.35,.8);S.qrelic={x,y:tAt(S.ter.F,x)-14,taken:false}}
  if(qs.pkg){const cg=S.dev.find(d=>d.k==='cargo');cg.cont.items.push(mk('pkg'))}}}
 const cg=S.dev.find(d=>d.k==='cargo');
 stockToCargo();
 for(const m0 of SAVE.missions){const m=Object.assign({},m0,{st:'act'});S.mis.push(m);
  if(m.t==='cargo'){for(let k=0;k<m.n;k++){const it=mk('crate');S.items.push({it,x:rnd(ROOMS[RI.cargo].L+10,ROOMS[RI.cargo].R-10),y:ROOMS[RI.cargo].floor,vx:0,vy:0})}}
  if(m.t==='hunt'){S.spawns.push({x:S.L*m.f,g:['levi'],boss:1});S.spawns.sort((a,b)=>a.x-b.x)}
  if(m.t==='rescue'){const x=S.L*m.f;S.npc={x,y:tAt(S.ter.F,x)-40,vx:0,vy:0,st:'wait',o2:100,face:1,anim:0}}
  if(m.t==='prison'){S.riotT=rnd(60,120);for(let k=0;k<m.n;k++)S.crew.push(newCrewObj({id:500+k,slot:'pris',role:'pris',name:'Заключённый №'+(k+1),room:RI.cell,pris:true,pst:'cell',will:100}))}
  if(m.t==='relic'){const x=S.L*m.f;S.relic={x,y:tAt(S.ter.F,x)-14,taken:false}}}
 store()}
function campTick(dt){const n=S.npc;
 if(n&&n.st!=='dead'&&n.st!=='aboard'){n.o2-=dt*(n.st==='wait'?.07:.12);n.anim+=dt*3;
  if(n.o2<=0){n.st='dead';toast('Водолаз погиб: кончился кислород');}
  if(n.st==='wait'){n.y+=Math.sin(S.t*2)*.2;for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-n.x,wy-n.y)<80){n.st='follow';n.fol=c;toast('Водолаз: «Спасибо! Веди к шлюзу!»');break}}}
  else if(n.st==='follow'){const c=n.fol,l=S.locks[c?.lk||0]||S.locks[0],anchor=L2W((l.od.x+.5)*T,(l.od.y0+1.5)*T);let tx,ty;if(c&&!c.dead&&c.out){[tx,ty]=L2W(c.x-c.face*30,c.y-20)}else[tx,ty]=anchor;
   const dx=tx-n.x,dy=ty-n.y,d=hyp(dx,dy)||1;const sp=d>40?Math.min(150,d*1.5):0;n.vx+=(dx/d*sp-n.vx)*3*dt;n.vy+=(dy/d*sp-n.vy)*3*dt;n.x+=n.vx*dt+S.sub.vx*dt*(d<200?1:0);n.y+=n.vy*dt+S.sub.vy*dt*(d<200?1:0);if(Math.abs(n.vx)>5)n.face=Math.sign(n.vx);
   const[ax,ay]=anchor;if(l.od.open&&hyp(n.x-ax,n.y-ay)<55){n.st='aboard';toast('Водолаз спасён и на борту!');const m=S.mis.find(q=>q.t==='rescue');if(m)m.st='ok'}}}
 const R=S.relic;if(R&&!R.taken){for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-R.x,wy-R.y)<60){if(give(c,mk('art'))){R.taken=true;toast((c.bot?c.name:'Ты')+' подобрал(а) артефакт!');invDirty=1}else toast('Нет места для артефакта','artf');break}}}
 const QR=S.qrelic;if(QR&&!QR.taken){for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-QR.x,wy-QR.y)<60&&give(c,mk('art'))){QR.taken=true;toast('Источник сигнала поднят!');break}}}
 const h=S.mis.find(q=>q.t==='hunt');if(h&&S.bossDead&&h.st==='act'){h.st='ok';toast('Цель охоты уничтожена!')}}
// запас еды переходит из рейса в рейс: SAVE.food = {ration, can} порций на борту
function fillFridge(){const fr=S.dev.find(d=>d.k==='fridge');if(!fr||!SAVE||!SAVE.food||S.holdF)return;fr.cont.items=[];for(const k of['ration','can','meal','water']){let n=SAVE.food[k]!==undefined?SAVE.food[k]:k==='water'?8:0;while(n>0&&fr.cont.items.length<fr.cont.n){const m=Math.min(n,IT[k].st);fr.cont.items.push(mk(k,m));n-=m}}}
function countFood(){const f={ration:0,can:0,meal:0,water:0};for(const it of insideItems())if(f[it.k]!==undefined)f[it.k]+=it.n||1;return f}
function insideItems(){const L=[];for(const c of S.crew)if(!c.dead&&!c.out)for(const it of[...allInv(c),c.suit])if(it)L.push(it);for(const d of S.dev)if(d.cont)L.push(...d.cont.items);for(const i of S.items)L.push(i.it);return L}
function campMarkers(){const L=[];if(S.qrelic&&!S.qrelic.taken)L.push({x:S.qrelic.x,y:S.qrelic.y,c:'#ff70ff',lab:'сигнал'});if(S.npc&&S.npc.st!=='aboard'&&S.npc.st!=='dead')L.push({x:S.npc.x,y:S.npc.y,c:'#6effb0',lab:'водолаз'});if(S.relic&&!S.relic.taken)L.push({x:S.relic.x,y:S.relic.y,c:'#d08aff',lab:'артефакт'});
 for(const m of S.mons)if(m.boss)L.push({x:m.x,y:m.y,c:'#ff4040',lab:'цель'});return L}
function campLights(g){if(S.qrelic&&!S.qrelic.taken)lamp(g,S.qrelic.x,S.qrelic.y,130,.8);if(S.npc&&S.npc.st!=='aboard'&&S.npc.st!=='dead'){lamp(g,S.npc.x,S.npc.y,Math.sin(S.t*6)>0?160:90,.7)}if(S.relic&&!S.relic.taken)lamp(g,S.relic.x,S.relic.y,120,.75)}
function campDraw(t){const n=S.npc;
 if(n&&n.st!=='aboard'){X.save();X.translate(n.x,n.y+20);X.scale(n.face,1);const ph=Math.sin(n.anim)*.5;
  X.strokeStyle='#0b1215';X.lineWidth=7;X.lineCap='round';X.beginPath();X.moveTo(-2,-20);X.lineTo(-4+ph*6,-2);X.moveTo(2,-20);X.lineTo(4-ph*6,-2);X.stroke();X.strokeStyle='#d8c020';X.lineWidth=5;X.stroke();
  X.fillStyle='#e8d030';X.beginPath();X.roundRect(-8,-36,16,18,5);X.fill();X.strokeStyle='#0b1215';X.lineWidth=1.5;X.stroke();
  X.fillStyle='#ccd';X.beginPath();X.arc(0,-43,9,0,7);X.fill();X.stroke();X.fillStyle='#14323c';X.beginPath();X.ellipse(3,-43,5,5.5,0,0,7);X.fill();
  if(n.st!=='dead'&&Math.sin(t*6)>0){X.fillStyle='#6effb0';X.shadowColor='#6effb0';X.shadowBlur=14;X.beginPath();X.arc(-6,-52,3,0,7);X.fill();X.shadowBlur=0}
  X.restore();if(n.st==='wait'||n.st==='follow'){X.fillStyle='rgba(110,255,176,.9)';X.font='600 10px Inter';X.textAlign='center';X.fillText(n.st==='wait'?'Водолаз (O₂ '+Math.round(n.o2)+'%)':'Идёт за тобой',n.x,n.y-40);X.textAlign='start'}}
 if(S.qrelic&&!S.qrelic.taken){const q=S.qrelic;X.save();X.translate(q.x,q.y+Math.sin(t*3)*3);X.globalAlpha=.6+.4*Math.sin(t*4);X.drawImage(ICON.art,-16,-16,32,32);X.restore()}
 const R=S.relic;if(R&&!R.taken){X.save();X.translate(R.x,R.y+Math.sin(t*2)*2);X.rotate(Math.sin(t)*.2);X.drawImage(ICON.art,-14,-14,28,28);X.restore()}}

/* --- конец рейса --- */
// v203: экипажа почти нет и нанять не на что — на станции находятся добровольцы, иначе кампания заходит в тупик
function volunteers(rep){const left=()=>Object.values(SAVE.crew).filter(c=>c.alive).length;if(left()>=4||SAVE.money>=(120+SAVE.route*10)*3)return;const got=[];
 for(const ro of['cap','mech','med','eng','sec']){if(left()>=4)break;if(SLOTS.some(q=>q[1]===ro&&SAVE.crew[q[0]]&&SAVE.crew[q[0]].alive))continue;const q=SLOTS.find(q=>q[1]===ro&&SAVE.crew[q[0]]);if(!q)continue;
  const used=Object.values(SAVE.crew).filter(c=>c.alive).map(c=>c.n),n=pick(NAMES.filter(n=>!used.includes(n)))||'Новичок';SAVE.crew[q[0]]={n,alive:1,xp:null,st:null};got.push(n+' ('+ROLES[ro].n.toLowerCase()+')')}
 if(got.length)rep.lines.push('🤝 Добровольцы вступили в экипаж бесплатно: '+got.join(', '))}
function end(win,why){if(S.over)return;glog((win?'Рейс завершён':'Рейс провален: '+why)+' · t='+Math.round(S.t)+' тварей='+(S.kills||0),'РЕЙС');glogSave();S.over=true;state='over';closeAll();clearRun();
 const rep={win,why,lines:[],sum:0,choices:[],stats:{t:Math.round(S.t),kills:S.kills||0,rocks:S.rockN||0,lost:S.crew.filter(c=>c.dead&&!c.pris).length,path:Math.round(clamp((S.sub.x+SCX)/Math.max(1,S.L),0,1)*100),food:countFood()}};
 if(SAVE){
  for(const c of S.crew){const cs=SAVE.crew[c.slot];if(!cs)continue;if(c.dead){cs.st=null;cs.xp=null;cs.xpl=null;delete cs.food;continue}cs.xp=c.xp;cs.xpl=c.xpl||[];cs.food=Math.round(c.food===undefined?100:c.food);cs.drink=Math.round(c.drink===undefined?100:c.drink);const lb=JSON.parse(JSON.stringify(c.lb));for(const k in lb){lb[k].bl=0;lb[k].bd=0;lb[k].w*=.8}cs.limb={};for(const k of['la','ra','ll','rl'])if(c.lb[k].lost)cs.limb[k]={lost:c.lb[k].lost,imp:c.lb[k].imp};cs.st={hp:Math.min(100,Math.max(15,c.hp)+15),lb,blood:Math.min(100,c.aff.blood+20),pois:c.aff.pois*.5,inf:c.aff.inf}}
  for(const c of S.crew)if(c.dead&&!c.pris&&SAVE.crew[c.slot]&&c!==S.P){SAVE.crew[c.slot].alive=0;rep.lines.push('✝ '+c.name+' ('+ROLES[c.role].n.toLowerCase()+') погиб(ла)')}
  if(win)SAVE.food=countFood();
  if(win){const items=insideItems();
   for(const m of S.mis){let pay=0,txt='';
    if(m.t==='cargo'){const good=items.filter(i=>i.k==='crate'&&i.v>=40).length;pay=Math.round(m.reward*Math.min(good,m.n)/m.n);txt='Груз: '+Math.min(good,m.n)+' из '+m.n+' ящ. целы'}
    if(m.t==='hunt'){pay=m.st==='ok'?m.reward:0;txt=m.st==='ok'?'Охота выполнена':'Матёрый Пастырь жив'}
    if(m.t==='rescue'){pay=m.st==='ok'?m.reward:0;txt=m.st==='ok'?'Водолаз спасён':'Водолаз не спасён'}
    if(m.t==='prison'){const ok=S.crew.filter(q=>q.pris&&!q.dead&&!q.gone&&q.room===RI.cell).length;pay=Math.round(m.reward*ok/m.n);txt='Заключённые в камере: '+ok+' из '+m.n}
    if(m.t==='relic'){const has=items.some(i=>i.k==='art');if(has){rep.choices.push({k:'relic',pay:m.reward,from:m.from});txt='Артефакт у тебя — решай, кому отдать'}else txt='Артефакт не доставлен'}
    if(m.t==='cargo'&&pay>0&&Math.random()<.3){rep.choices.push({k:'contra',pay,from:m.from});pay=0;txt='Груз оказался контрабандой — решай'}
    if(m.t==='prison'&&pay>0&&Math.random()<.35)rep.choices.push({k:'bribe',per:Math.round(m.reward/m.n),from:m.from});
    if(m.t==='relic'&&rep.choices.some(c=>c.k==='relic')){rep.lines.push('❓ '+txt);continue}if(m.t==='cargo'&&rep.choices.some(c=>c.k==='contra')&&!pay){rep.lines.push('❓ '+txt);continue}
    rep.lines.push((pay?'✔ ':'✘ ')+txt+(pay?' — +'+pay+' кр':''));rep.sum+=pay;if(pay)SAVE.stats.done++;if(pay){SAVE.chain={t:m.t,n:(m.chain||0)+1}}else if(m.chain){SAVE.chain=null;rep.lines.push('✘ Цепочка заказов прервана')}if(m.from)addRep(m.from,pay?8:-6)}
   const base=60+SAVE.route*20;rep.sum+=base;rep.lines.unshift('Оплата рейса: +'+base+' кр');
   const relicPaid=S.mis.some(m=>m.t==='relic')&&items.some(i=>i.k==='art')?1:0;let artN=-relicPaid;for(const i of items){if(i.k==='valu')SAVE.goods.push('valu');if(i.k==='ore'||i.k==='trophy'||i.k.startsWith('tr_'))for(let q=0;q<(i.n||1);q++)SAVE.goods.push(i.k);if(i.k==='art'){if(artN>=0)SAVE.goods.push('art');artN++}}
   if(typeof rescueReport==='function')rescueReport(rep);if(S.pod&&S.pod.got){const pp=150+curNode().layer*20;rep.sum+=pp;rep.lines.push('✔ Спасённые из капсулы — +'+pp+' кр')}
   {const ns=items.filter(i=>i.k==='sample').reduce((a,i)=>a+(i.n||1),0);if(ns&&qStep()&&qStep().t==='samples')SAVE.qs+=ns}
   const gv=items.filter(i=>i.k==='valu').length;if(gv)rep.lines.push('Ценности в трюме: '+gv+' — продай на торговой или научной станции');
   SAVE.money+=rep.sum;SAVE.route++;if(RUN&&RUN.dest>=0){SAVE.map.pos=RUN.dest;extendMap(SAVE.map,curNode().layer+5)}rep.title='Прибыли: '+curNode().name;if(sosNode(curNode()))rep.lines.push('🆘 Источник сигнала бедствия: станция не отвечает — обыщи её, будь готов к худшему');questCheck(rep,items,true)}
  else{addRep(curNode().type,-5);if(qStep()&&qStep().pkg){rep.lines.push('Незнакомец: «Ты утопил мой груз.» Задание провалено');SAVE.quest=null}
  const fine=Math.min(SAVE.money,80+SAVE.route*20);SAVE.money-=fine;rep.title='Рейс провален';rep.lines.unshift(why+'. Лодку отбуксировали обратно. Ремонт и буксир: −'+fine+' кр');if(S.mis.length)rep.lines.push('Задания провалены');volunteers(rep)}
  holdEnd(win);SAVE.missions=[];SAVE.board=genBoard(SAVE.route,curNode().type);RUN=null;SAVE.cheer=false;SAVE.qoffer=null;SAVE.stats.runs++;store();REPORT=rep}
 setTimeout(()=>{if(SAVE)openStation();else{$('menu').hidden=false}},900)}

/* --- экран станции --- */
function openStation(){questRoute();if(typeof biomeWarm==='function')biomeWarm([curNode().biome||'shelf']);$('menu').hidden=true;$('wmap').hidden=true;RUN=null;role=SAVE.role;lvl=SAVE.route;buildStation();if(REPORT)ST.drain=1;newGame({dock:true});if(ST.drain>0)S.doors[0].open=false;state='play';S.wires=null;wallP=null;INT=null;EXT=null;S.P.x=3*T;S.P.y=5*T;S.P.room=0;closeAll();invDirty=1;stUI(true);ST.cx=null;cam.x=ST.ox+ST.p.x;cam.y=ST.oy+ST.floors[0]-50;cam.z=1;$('stname').textContent=STYPE[curNode().type].ic+' '+curNode().name;$('stmoney').textContent=SAVE.money+' кр';$('station').hidden=!REPORT;if(REPORT){STAB='mis';renderStation()}}
// портреты для меню станции: голова с головным убором по роли, цвет кожи и волос — по имени
const AVC={};
function avatar(role,seed){const key=role+'|'+seed;if(AVC[key])return AVC[key];const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');let h=0;for(const ch of String(seed))h=(h*31+ch.charCodeAt(0))>>>0;
 const sk=['#f0c8a0','#d8a878','#b07a50','#8a5a3a','#f4d4b4'][h%5],hr=['#2a1a10','#5a3a1a','#b08040','#1a1a1a','#7a3a1a','#c8c0b0'][(h>>3)%6],R=ROLES[role]||ROLES.eng;
 g.fillStyle='#0d2a32';g.fillRect(0,0,96,96);g.fillStyle=R.c;g.beginPath();g.moveTo(14,96);g.quadraticCurveTo(48,62,82,96);g.fill();
 g.fillStyle=sk;g.beginPath();g.ellipse(48,48,20,23,0,0,7);g.fill();g.fillStyle=hr;g.beginPath();g.ellipse(48,32,21,12,0,Math.PI,0);g.fill();if((h>>5)%2)g.fillRect(27,30,6,20);
 g.fillStyle='#1a1a1a';g.beginPath();g.arc(40,49,2.4,0,7);g.arc(56,49,2.4,0,7);g.fill();g.strokeStyle='#6a3a2a';g.lineWidth=2;g.beginPath();g.arc(48,58,6,.3,Math.PI-.3);g.stroke();
 const hat=R.hat;g.lineWidth=2;
 if(hat==='cap'){g.fillStyle='#1e3a6a';g.beginPath();g.ellipse(48,28,23,10,0,Math.PI,0);g.fill();g.fillRect(25,26,46,6);g.fillStyle='#111';g.fillRect(36,31,26,4);g.fillStyle='#e0c040';g.fillRect(45,20,6,5)}
 else if(hat==='hard'){g.fillStyle='#e8c030';g.beginPath();g.ellipse(48,30,24,15,0,Math.PI,0);g.fill();g.fillRect(22,28,52,5);g.fillStyle='#c09a20';g.fillRect(46,16,4,14)}
 else if(hat==='beanie'){g.fillStyle='#c8501c';g.beginPath();g.ellipse(48,30,22,15,0,Math.PI,0);g.fill();g.fillStyle='#a8401a';g.fillRect(26,27,44,6)}
 else if(hat==='band'){g.fillStyle='#f0f4f6';g.fillRect(27,25,42,8);g.fillStyle='#e03a4a';g.fillRect(46,25,4,8);g.fillRect(44,27,8,4)}
 else if(hat==='helm'){g.fillStyle='#4f6a2e';g.beginPath();g.ellipse(48,31,25,17,0,Math.PI,0);g.fill();g.fillRect(21,29,54,4)}
 else if(hat==='sec'){g.fillStyle='#2e3444';g.beginPath();g.ellipse(48,30,24,15,0,Math.PI,0);g.fill();g.fillStyle='rgba(140,200,255,.5)';g.fillRect(28,34,40,7)}
 return AVC[key]=c.toDataURL()}
function npcCard(role,name,quote){return`<div class="npcc"><img src="${avatar(role,name)}" alt=""><div><b>${esc(name)}</b><p>«${esc(quote)}»</p></div></div>`}
function stars(n){return n?'<span class="stars">'+'★'.repeat(n)+'</span>':''}
// разбор рейса: плитки с цифрами, строки по группам, крупный итог
function reportHTML(R){const st=R.stats||{},mm=Math.floor((st.t||0)/60),ss=String((st.t||0)%60).padStart(2,'0');
 const tile=(ic,v,l,c)=>`<div class="rt ${c||''}"><i>${ic}</i><b>${v}</b><span>${l}</span></div>`;
 const fd=st.food?(st.food.ration||0)+(st.food.can||0):null;
 const tiles=tile('⏱',mm+':'+ss,'в пути')+tile('🦈',st.kills||0,'тварей убито')+tile('🪨',st.rocks||0,'ударов о скалы',st.rocks?'warn':'')+tile('✝',st.lost||0,'погибло',st.lost?'bad':'ok')+(fd!==null?tile('🍞',fd,'порций еды',fd<10?'warn':''):'')+(R.win?'':tile('🧭',(st.path||0)+'%','пройдено'));
 const grp={pay:[],mis:[],loss:[],note:[]};for(const l of R.lines){if(l.startsWith('✝'))grp.loss.push(l);else if(l.startsWith('✔')||l.startsWith('✘'))grp.mis.push(l);else if(/^Оплата|кр$|−\d+ кр/.test(l))grp.pay.push(l);else grp.note.push(l)}
 const row=l=>{const ok=l.startsWith('✔'),bad=l.startsWith('✘')||l.startsWith('✝')||/−\d/.test(l);const m=l.match(/([+−-]\d+ кр)/);const txt=l.replace(/^[✔✘✝]\s*/,'').replace(/\s*[—:]\s*[+−-]\d+ кр$/,'');return`<div class="rl ${ok?'ok':bad?'bad':''}"><i>${ok?'✔':l.startsWith('✘')?'✘':l.startsWith('✝')?'✝':'•'}</i><span>${esc(txt)}</span>${m?`<b>${m[1]}</b>`:''}</div>`};
 const sec=(t,a)=>a.length?`<div class="rsec">${t}</div>${a.map(row).join('')}`:'';
 const CH={relic:c=>['Артефакт: кому отдать?','Заказчик ждёт артефакт. Незнакомец в баре даёт почти вдвое больше — но заказчик обидится, а незнакомец может обмануть.',[['Отдать заказчику',`+${c.pay} кр, репутация +8`],['Продать незнакомцу',`≈ +${Math.round(c.pay*1.8)} кр, репутация −15, риск обмана`]]],
  contra:c=>['Груз — контрабанда','В ящиках оказалось оружие без документов. Охрана станции платит за сдачу, получатель — за молчание.',[['Сдать охране',`+${Math.round(c.pay*.6)} кр, репутация +12`],['Довезти и промолчать',`+${Math.round(c.pay*1.5)} кр, шанс штрафа 30%`]]],
  bribe:c=>['Заключённый предлагает взятку','«Отпусти меня на станции — заплачу.» Отпустишь — потеряешь плату за него и уважение.',[['Отказать','ничего не меняется'],['Отпустить за деньги',`+${c.per*2} кр, −${c.per} кр за перевозку, репутация −20`]]]};
 const chs=(R.choices||[]).map((c,i)=>{const[t,d,o]=CH[c.k](c);return`<div class="card on"><div class="ct"><b>❓ ${t}</b></div><p>${esc(d)}</p><div class="cb">${o.map(([a,b],j)=>`<button data-s="choice" data-i="${i}" data-o="${j}" title="${esc(b)}">${esc(a)}<small style="display:block;font-size:10px;opacity:.75">${esc(b)}</small></button>`).join('')}</div></div>`}).join('');
 return`<div class="rep2 ${R.win?'ok':'bad'}"><div class="rh2"><span class="ri">${R.win?'⚓':'⚠'}</span><div><small>${R.win?'Рейс завершён':'Рейс провален'}</small><b>${esc(R.title)}</b></div>${R.win?`<em>+${R.sum} кр</em>`:''}<button data-s="okrep" class="rx" aria-label="Скрыть отчёт" ${(R.choices||[]).length?'disabled title="Сначала прими решение"':''}>✕</button></div>
  <div class="rtiles">${tiles}</div>${sec('Оплата',grp.pay)}${sec('Задания',grp.mis)}${sec('Потери',grp.loss)}${sec('Заметки',grp.note)}${chs}</div>`}
function stationPanel(tab){STAB=tab;$('station').hidden=false;renderStation()}
function turretShopIcon(type){
 return `<img src="${TURRET_ASSETS}${typeof CMP!=='undefined'&&CMP.gun==='alt'?'alternate/':''}${type}/icon.webp" alt="" width="36" height="22" style="object-fit:contain;vertical-align:middle;margin-right:4px" onerror="this.onerror=()=>{this.hidden=true};this.src='${TURRET_ASSETS}${type}/icon.webp'">`;
}
function renderStation(){const s=SAVE,el=$('stb');
 const nn=curNode();$('sth').innerHTML=`<button class="smap" data-s="map">🗺<span> Карта маршрутов</span></button><div class="stt"><h2>${STYPE[nn.type].ic} ${esc(nn.name)}</h2><small>${STYPE[nn.type].n} · ${BIO[nn.biome].n} · рейс ${s.route} · ${DIFFV[s.diff].n.toLowerCase()} · репутация «${FACT[nn.type]}»: ${repOf(nn.type)>0?'+':''}${repOf(nn.type)}</small></div><b class="money">${s.money} кр</b><button id="sclose" data-s="close">✕<span> Закрыть</span></button>`;
 let h='';
 const ty=curNode().type,sv=nodeSvc(curNode()),hv=k=>sv.includes(k)||(k==='quest'&&s.quest),TB=[['mis','📋 Задания'],...(hv('shop')?[['shop','🛒 Магазин']]:[]),...(hv('yard')?[['yard','⚙ Верфь']]:[]),...(hv('sell')?[['sell','💰 Скупка']]:[]),...(hv('crew')?[['crew','🤝 Наём']]:[]),['boat','🚢 Моя лодка'],...(hv('heal')?[['heal','✚ Доктор']]:[]),...(hv('bar')?[['bar','🍺 Бар']]:[]),...(hv('quest')?[['quest','❓ Незнакомец']]:[]),['log','📖 Журнал']];if(ty==='sos'){TB.length=0;TB.push(['log','📖 Журнал']);STAB='log';h+='<p class="note warn">Станция заброшена: ни торговцев, ни доктора. Закрой это окно («✕ Закрыть») и обыщи её — ящики, журналы, а может, и выжившие. Возьми оружие и фонарь.</p>'}if(!TB.some(q=>q[0]===STAB))STAB='mis';if(ty!=='sos'){const no=Object.keys(SVC).filter(k=>!hv(k)).map(k=>SVC[k][1].toLowerCase());if(no.length)h+=`<p class="note">Здесь нет: ${no.join(', ')}. Что где есть — видно на карте.</p>`}
 h=`<nav class="tabs tw">${TB.map(([k,n])=>{const[ic,...w]=n.split(' ');return`<button data-tab="${k}" class="${STAB===k?'on':''}"><i>${ic}</i><span>${w.join(' ')}</span>${stBadge(k)}</button>`}).join('')}</nav><div class="stc">`+(REPORT?reportHTML(REPORT):'')+h;
 if(STAB==='mis'){const nt=s.missions.length;h+=npcCard('cap','Диспетчер','Работа есть. Бери не больше двух — и чтобы довёз.')+`<div class="sec">Задания · взято ${nt}/2 · награда по прибытии</div><div class="cards">`;
  for(const m of s.board){const tk=s.missions.some(q=>q.id===m.id);h+=`<div class="card ${tk?'on':''}"><div class="ct"><b>${esc(m.title)}</b><span class="rw">${m.reward} кр</span></div><p>${esc(m.desc)}</p><div class="cb">${tk?'<span class="tag ok">✔ Взято</span>':''}<button data-s="${tk?'drop':'take'}" data-id="${m.id}" ${!tk&&nt>=2?'disabled':''}>${tk?'Отказаться':'Взять'}</button></div></div>`}h+='</div>'}
 if(STAB==='shop'){const tot=Object.entries(CART).reduce((a,[k,n])=>a+priceOf(k)*n,0),cn=Object.values(CART).reduce((a,n)=>a+n,0),free=16-s.stock.length;
  const cats=SCAT.filter(q=>SHOPCATS[ty].includes(q[0]));if(repOf(ty)>=40)cats.push(['rare','★ Редкое',RARE[ty]]);if(!cats.some(q=>q[0]===SC))SC=cats[0][0];
  h+=`<div class="scats">${cats.map(([k,n])=>`<button data-cat="${k}" class="${SC===k?'on':''}">${n}</button>`).join('')}</div><div class="sgrid">`+cats.find(q=>q[0]===SC)[2].map(k=>{const n=CART[k]||0,own=s.stock.filter(q=>q===k).length;return`<div class="sitem ${n?'in':''}"><img src="${ICONURL[k]}" alt=""><div class="si"><b>${esc(IT[k].n)}${PACK[k]?' ×'+PACK[k]:''}</b><p>${esc(IT[k].d)}</p>${own?`<small>уже в трюме: ${own}</small>`:''}</div><div class="sq"><span>${priceOf(k)} кр</span><div><button data-s="dec" data-k="${k}" ${n?'':'disabled'}>−</button><em>${n}</em><button data-s="inc" data-k="${k}" ${s.money-tot>=priceOf(k)&&cn<free?'':'disabled'}>+</button></div></div></div>`}).join('')+'</div>';
  {const key=s.route+'|'+s.map.pos,done=s.hag&&s.hag.at===key;h+=`<div class="card"><div class="ct"><b>📻 Торг по рации</b>${done?`<span class="tag ${s.hag.k<1?'ok':'bad'}">${s.hag.k<1?'скидка 15%':'наценка 10%'}</span>`:''}</div><p>Раз за визит можно поторговаться с торговцем: удача — скидка 15% на всё, неудача — наценка 10%. Репутация повышает шансы.</p><div class="cb"><button data-s="haggle" ${done?'disabled':''}>Торговаться</button></div></div>`}
  if(cn)h+=`<div class="cart"><div><b>Корзина: ${cn} шт · ${tot} кр</b><small>После покупки останется ${s.money-tot} кр · место в трюме ${free-cn}/16</small></div><button data-s="pay" ${cn?'':'disabled'}>Купить</button>${cn?'<button data-s="clr">✕</button>':''}</div>`;
  if(s.stock.length)h+=`<div class="hold">В трюме: ${s.stock.map(k=>`<img src="${ICONURL[k]}" title="${esc(IT[k].s)}" alt="">`).join('')}</div>`}
 if(STAB==='yard'){if(!s.tt)s.tt=['std','std','std','std'];const tips=['Броня — меньше пробоин от тварей, скал и давления. В Бездне без второго уровня корпус трещит сам.','Двигатель — быстрее проходишь маршрут и уходишь от стай.','Насосы — трюмные и балластные качают быстрее, легче пережить затопление.','Реактор — запас мощности: орудия, насосы и фабрикатор одновременно без просадок.','Орудия — больнее бьют и быстрее заряжаются.','Сонар — видит дальше, твари дольше светятся после пинга.','Аккумулятор — дольше держит лодку при отказе реактора.'];
  h+=npcCard('mech','Мастер верфи',tips[(s.route+Math.floor(Date.now()/8000))%tips.length]+' Улучшения остаются навсегда.');
  h+='<div class="sec">Планировка</div><div class="cards"><div class="card"><div class="ct"><b>Расстановка приборов</b><span class="tag ok">бесплатно</span></div><p>Передвинь шкафы, пульты и технику внутри отсеков так, как удобнее экипажу. Двигатель, реактор, насосы и шлюз закреплены.</p><div class="cb"><button data-s="plan">Открыть схему лодки</button></div></div></div>';
  h+='<div class="sec">Орудия на корпусе</div><div class="cards">'+['Верхнее','Нижнее','Носовое','Кормовое'].map((n,i)=>`<div class="card"><div class="ct"><b>${n}</b><span class="tag ok">${turretShopIcon(s.tt[i])}${TTYPE[s.tt[i]].n}</span></div><p>${esc(TTYPE[s.tt[i]].d)}</p><div class="cb">${Object.entries(TTYPE).filter(([k])=>k!==s.tt[i]).map(([k,v])=>`<button data-s="tt" data-i="${i}" data-k="${k}" ${s.money<v.p?'disabled':''}>${turretShopIcon(k)}${v.n}${v.p?' · '+v.p+' кр':''}</button>`).join('')}</div></div>`).join('')+'</div>';
  h+='<div class="sec">Улучшения лодки</div><div class="cards">'+Object.entries(UPG).map(([k,[n,d]])=>{const l=s.up[k],c=UPC[l];return`<div class="card ${l>=3?'on':''}"><div class="ct"><b>${n}</b>${l<3?`<span class="rw">${c} кр</span>`:'<span class="tag ok">максимум</span>'}</div><div class="upl">${[0,1,2].map(q=>`<i class="${q<l?'on':''}"></i>`).join('')}<small>уровень ${l}/3</small></div><p>${esc(d)}</p><div class="cb">${l<3?`<button data-s="up" data-k="${k}" ${s.money<c?'disabled':''}>Улучшить</button>`:''}</div></div>`}).join('')+'</div>'}
 if(STAB==='sell'){const cnt={};for(const k of s.goods)cnt[k]=(cnt[k]||0)+1;const tot=Object.entries(cnt).reduce((q,[k,n])=>q+sellOf(k)*n,0);
  h+=npcCard('eng','Скупщик',ty==='sci'?'Учёные платят за артефакты вдвое. Показывай, что привёз.':'Беру всё ценное: груз с обломков, артефакты, руду.');
  h+=Object.keys(cnt).length?`<div class="card on"><div class="ct"><b>Всё привезённое</b><span class="rw">${tot} кр</span></div><div class="cb"><button data-s="sellall">Продать всё</button></div></div><div class="cards">`+Object.entries(cnt).map(([k,n])=>`<div class="card"><div class="ct"><b><img src="${ICONURL[k]}" alt="" style="width:26px;height:26px;vertical-align:middle;margin-right:6px">${esc(IT[k].n)} ×${n}</b><span class="rw">${sellOf(k)} кр/шт</span></div><p>${esc(IT[k].d)}</p><div class="cb"><button data-s="sell" data-k="${k}">Продать 1</button>${n>1?`<button data-s="sellk" data-k="${k}">Продать все · ${sellOf(k)*n} кр</button>`:''}</div></div>`).join('')+'</div>':'<p class="note">Нечего продавать. Ищи обломки судов на дне, руду на стенах пещеры и артефакты.</p>'}
 if(STAB==='bar'){const done=s.rumorAt===s.route;h+=npcCard('med','Бармен','Что налить, моряк? За пару монет расскажу, что творится на маршрутах.')+'<div class="cards">';
  h+=`<div class="card"><div class="ct"><b>🗣 Слухи о маршрутах</b><span class="rw">25 кр</span></div><p>Что ждёт на соседних маршрутах: мины, обвалы, течения, сигналы бедствия, обломки.</p><div class="cb"><button data-s="rumor" ${done||s.money<25?'disabled':''}>${done?'Уже слышал':'Послушать'}</button></div></div>`;
  h+=`<div class="card"><div class="ct"><b>🍺 Угостить экипаж</b><span class="rw">30 кр</span></div><p>Команда работает бодрее: в следующем рейсе ремонт и лечение на 15% быстрее.</p><div class="cb"><button data-s="cheer" ${s.cheer||s.money<30?'disabled':''}>${s.cheer?'Уже угостил':'Угостить'}</button></div></div></div>`;
  if(done)h+='<div class="sec">Что говорят</div><div class="cards">'+nextNodes().map(n=>`<div class="card"><div class="ct"><b>${esc(n.name)}</b><span class="rw">${DEPTH(n.y)} м</span></div><p>${BIO[n.biome].ic} ${BIO[n.biome].n}: ${n.ev.length?n.ev.map(e=>EVN[e]).join(', '):'спокойный маршрут'}</p></div>`).join('')+'</div>'}
 if(STAB==='quest'){const q=s.quest;h+=npcCard('sec','Незнакомец в капюшоне',q?'Ну что, есть новости по нашему делу?':'Тише… У меня есть работа. Несколько этапов, хорошо заплачу.');
  const steps=(ch,cur)=>`<div class="qsteps">${ch.steps.map((st,k)=>`<div class="qs ${cur===undefined?'':k<cur?'done':k===cur?'now':''}"><i>${cur!==undefined&&k<cur?'✔':k+1}</i><div><p>${esc(st.d)}</p><b>${st.r} кр</b></div></div>`).join('')}</div>`;
  if(!q){const free=Object.keys(QCH).filter(k=>!s.qdone.includes(k));if(!free.length)h+='<p class="note">«Пока работы нет. Ты и так сделал всё, что я просил.»</p>';else{if(!s.qoffer||!QCH[s.qoffer])s.qoffer=pick(free);const ch=QCH[s.qoffer];
   h+=`<div class="card"><div class="ct"><b>${esc(ch.n)}</b><span class="rw">${ch.steps.reduce((a,x)=>a+x.r,0)} кр</span></div>${steps(ch)}<div class="cb"><button data-s="qtake">Взяться</button></div></div>`}}
  else{const ch=QCH[q.id];h+=`<div class="card on"><div class="ct"><b>${esc(ch.n)}</b><span class="tag ok">этап ${q.step+1}/${ch.steps.length}</span></div>${steps(ch,q.step)}${qStep().t==='samples'?`<p>Собрано кристаллов: <b>${s.qs}/3</b></p>`:''}<div class="cb"><button data-s="qdrop">Отказаться</button></div></div>`}}
 if(STAB==='heal'){h+=npcCard('med','Доктор','Травмы сами не проходят. Переломы, кровопотеря, инфекция — всё лечится, но не бесплатно.'+(ty==='hosp'?' В госпитале — вдвое дешевле.':''));
  let tot=0,cards='';for(const[sl,ro]of SLOTS){const cs=s.crew[sl],me=sl===mySlot(s.role);if(!cs||(!cs.alive&&!me))continue;const st=cs.st,cost=healCost(st);tot+=cost;const inj=[];if(st){if(st.hp<90)inj.push(['здоровье '+Math.round(st.hp)+'%','warn']);if(st.blood<85)inj.push(['кровопотеря','bad']);if(Object.values(st.lb).some(L=>L.fr))inj.push(['перелом','bad']);if(st.inf>15)inj.push(['инфекция','warn']);if(Object.values(st.lb).some(L=>L.w>25))inj.push(['раны','warn']);if(Object.values(st.lb).some(L=>L.bu>25))inj.push(['ожоги','warn'])}
   const lostK=cs.limb?Object.keys(cs.limb).filter(k=>!cs.limb[k].imp):[],ic=Math.round(420*(ty==='hosp'?.5:1));if(lostK.length)inj.push(['нет: '+lostK.map(k=>LOSTN[k][cs.limb[k].lost]).join(', '),'bad']);
   cards+=`<div class="crc ${cost?'':'ok'}"><img src="${avatar(ro,cs.n)}" alt=""><div class="ci"><b>${me?'Ты':esc(cs.n)}</b><small>${ROLES[ro].n}</small><div class="chips">${inj.length?inj.map(([t,c])=>`<span class="tag ${c}">${t}</span>`).join(''):'<span class="tag ok">здоров(а)</span>'}</div></div><div class="cr">${cost?`<span class="rw">${cost} кр</span><button data-s="heal1" data-k="${sl}" ${s.money<cost?'disabled':''}>Лечить</button>`:lostK.length?'':'<span class="ok">✔</span>'}${lostK.length?`<button data-s="imp1" data-k="${sl}" ${s.money<ic?'disabled':''}>Протез · ${ic} кр</button>`:''}</div></div>`}
  if(tot)h+=`<div class="card on"><div class="ct"><b>Вылечить всех</b><span class="rw">${tot} кр</span></div><p>Полное лечение всего экипажа</p><div class="cb"><button data-s="healall" ${s.money<tot?'disabled':''}>Лечить всех</button></div></div>`;
  h+=`<div class="crg">${cards}</div>`}
 if(STAB==='log'){h+=`<div class="sec">Найдено записей: ${s.logs.length} из ${LOGS.length} · журналы попадаются в обломках и на заброшенных станциях</div><div class="cards">`+LOGS.map((L,i)=>s.logs.includes(i)?`<div class="card"><div class="ct"><b>📖 ${esc(L[0])}</b></div><p>${esc(L[1])}</p></div>`:`<div class="card" style="opacity:.45"><div class="ct"><b>📕 Запись не найдена</b></div><p>Страница утеряна где-то в глубине.</p></div>`).join('')+'</div>'}
 if(STAB==='yard'&&ty!=='yard')STAB='mis';
 if(STAB==='crew')h+=stHireHTML(s,ty);
 if(STAB==='boat')h+=stBoatHTML(s,ty);
 el.innerHTML=h+'</div>';$('sgo').textContent='🗺 Карта маршрутов';$('stmoney').textContent=s.money+' кр'}
$('station').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!SAVE)return;const s=SAVE;
 if(b.dataset.tab){STAB=b.dataset.tab;renderStation();return}
 const a=b.dataset.s;
 if(a==='rumor'&&s.money>=25){s.money-=25;s.rumorAt=s.route;nextNodes().forEach(n=>n.known=true)}
 if(a==='cheer'&&s.money>=30){s.money-=30;s.cheer=true}
 if(a==='qtake'){s.quest={id:s.qoffer,step:0};s.qoffer=null;s.qs=0;questRoute()}
 if(a==='heal1'||a==='healall'){for(const[sl]of SLOTS){if(a==='heal1'&&sl!==b.dataset.k)continue;const cs=s.crew[sl];if(!cs||!cs.st)continue;const cost=healCost(cs.st);if(cost&&s.money>=cost){s.money-=cost;cs.st=null}}flashNote('Экипаж подлечен');addRep(curNode().type,1)}
 if(a==='qdrop'){s.quest=null;s.qs=0}
 if(a==='close'){if(REPORT&&REPORT.choices&&REPORT.choices.length){flashNote('Сначала прими решение в отчёте');return}REPORT=null;$('station').hidden=true;return}
 if(a==='okrep')REPORT=null;
 if(a==='take'){if(s.missions.length>=2){flashNote('Не больше двух заданий');return}s.missions.push(Object.assign({},s.board.find(m=>m.id===b.dataset.id),{from:curNode().type}))}
 if(a==='drop')s.missions=s.missions.filter(m=>m.id!==b.dataset.id);
 if(b.dataset.cat){SC=b.dataset.cat;renderStation();return}
 if(a==='inc'){const k=b.dataset.k;CART[k]=(CART[k]||0)+1;renderStation();return}
 if(a==='dec'){const k=b.dataset.k;CART[k]=Math.max(0,(CART[k]||0)-1);if(!CART[k])delete CART[k];renderStation();return}
 if(a==='clr'){CART={};renderStation();return}
 if(a==='pay'){const tot=Object.entries(CART).reduce((q,[k,n])=>q+priceOf(k)*n,0);if(tot<=s.money){for(const[k,n]of Object.entries(CART))for(let q=0;q<n;q++)if(s.stock.length<16)s.stock.push(k);s.money-=tot;CART={};flashNote('Погружено в трюм')}}
 if(a==='tt'){const i=+b.dataset.i,k=b.dataset.k,p=TTYPE[k].p;if(!s.tt)s.tt=['std','std','std','std'];if(s.money>=p){s.money-=p;s.tt[i]=k;flashNote(TTYPE[k].n+' установлен')}}
 if(a==='up'){const k=b.dataset.k,c=UPC[s.up[k]];if(s.up[k]<3&&s.money>=c){s.money-=c;s.up[k]++}}
 if(a==='choice'&&REPORT&&REPORT.choices){const c=REPORT.choices[+b.dataset.i],o=+b.dataset.o,f=c.from||curNode().type;let msg='';
  if(c.k==='relic'){if(o===0){s.money+=c.pay;addRep(f,8);msg='Заказчик доволен: +'+c.pay+' кр'}else{const cheat=Math.random()<.25,v=Math.round(c.pay*(cheat?.6:1.8));s.money+=v;addRep(f,-15);msg=cheat?'Незнакомец обманул: всего +'+v+' кр':'Незнакомец заплатил: +'+v+' кр'}}
  if(c.k==='contra'){if(o===0){const v=Math.round(c.pay*.6);s.money+=v;addRep(curNode().type,12);msg='Охрана благодарна: +'+v+' кр'}else{const v=Math.round(c.pay*1.5);if(Math.random()<.3){const fine=Math.min(s.money+v,120);s.money+=v-fine;addRep(curNode().type,-10);msg='Попался! Штраф '+fine+' кр'}else{s.money+=v;msg='Получатель доволен: +'+v+' кр'}}}
  if(c.k==='bribe'){if(o===0)msg='Отказал — заключённый остался в камере';else{s.money+=c.per;addRep(f,-20);msg='Отпустил: +'+c.per+' кр на руки'}}
  REPORT.lines.push('✔ '+msg);REPORT.choices.splice(+b.dataset.i,1);flashNote(msg)}
 if(a==='imp1'){const cs=s.crew[b.dataset.k],ic=Math.round(420*(curNode().type==='hosp'?.5:1));if(cs&&cs.limb&&s.money>=ic){const k=Object.keys(cs.limb).find(q=>!cs.limb[q].imp);if(k){cs.limb[k].imp=1;s.money-=ic;flashNote('Хирург поставил протез: '+LOSTN[k][cs.limb[k].lost]);sfx('switch')}}}
 if(a==='haggle'){const key=s.route+'|'+s.map.pos;if(!(s.hag&&s.hag.at===key)){const ok=Math.random()<.5+clamp(repOf(curNode().type),-50,100)/250;s.hag={at:key,k:ok?.85:1.1};flashNote(ok?'Сторговались: −15%':'Торговец обиделся: +10%');sfx('radio')}}
 if(a==='sellall'||a==='sellk'){let sum=0;s.goods=s.goods.filter(k=>{if(a==='sellall'||k===b.dataset.k){sum+=sellOf(k);return false}return true});s.money+=sum;flashNote('+'+sum+' кр');sfx('pick')}
 if(a==='sell'){const k=b.dataset.k,i=s.goods.indexOf(k);if(i>=0){s.goods.splice(i,1);s.money+=sellOf(k);flashNote('+'+sellOf(k)+' кр')}}
 if(a==='hire'){const k=b.dataset.k,c=Math.round((120+s.route*10)*(curNode().type==='hosp'?.6:1));if(s.money>=c){s.money-=c;const used=Object.values(s.crew).map(q=>q.n);s.crew[k]={n:pick(NAMES.filter(n=>!used.includes(n)))||'Новичок',alive:1,xp:null,st:null}}}
 if(a==='menu'){$('station').hidden=true;showMenu();return}
 if(a==='map'){if(REPORT&&REPORT.choices&&REPORT.choices.length){flashNote('Сначала прими решение в отчёте');return}REPORT=null;openMap();return}
 if(stAct(a,b))return;
 dockSync(a,b);
 store();renderStation()});
function flashNote(t){const n=document.createElement('div');n.className='flash';n.textContent=t;$('station').appendChild(n);setTimeout(()=>n.remove(),1800)}
$('sgo').addEventListener('click',()=>{if(!SAVE)return;REPORT=null;openMap()});
$('mback').addEventListener('click',()=>{$('wmap').hidden=true});
$('mgo').addEventListener('click',()=>{if(MSEL===null)return;RUN=routeOf(SAVE.map.nodes[MSEL]);$('wmap').hidden=true;if(S&&S.docked){S.doors[0].open=true;undock()}else startRun()});
$('stmap').addEventListener('click',()=>openMap());$('stshop').addEventListener('click',()=>{if(ST&&!ST.dead)stationPanel(nodeSvc(curNode()).includes('shop')?'shop':'mis')});$('stmenu').addEventListener('click',()=>openPause());
function leaveStation(){ST=null;document.body.classList.remove('stm');$('sthud').hidden=true;$('station').hidden=true;$('wmap').hidden=true}
$('smenu').addEventListener('click',()=>openPause());
function startRun(){leaveStation();CHEER=!!(SAVE&&SAVE.cheer);if(!RUN){const nx=nextNodes();RUN=routeOf(nx[0])}role=SAVE.role;lvl=SAVE.route;newGame();state='play';$('menu').hidden=true;S.wires=null;wallP=null;INT=null;EXT=null;cam.x=S.sub.x+SCX;cam.y=S.sub.y+SCY;closeAll();invDirty=1;hud();
 toast('Курс: '+SAVE.map.nodes[RUN.dest].name+' · '+BIO[RUN.b[1]].n);if(S.mis.length)toast('Задания: '+S.mis.map(m=>m.title).join('; '))}

/* --- главное меню --- */
const RINFO={cap:{i:'⚓',d:2,t:['Ведёшь лодку: сонар, тяга, глубина, дифферент','Разряд по корпусу против присосавшихся тварей','Отдаёшь приказы экипажу'],kit:['light']},
 eng:{i:'⚡',d:3,t:['Реактор и мощность','Щиты, автоматы, провода, аккумулятор','Фабрикатор'],kit:['screw','wrench','wire']},
 mech:{i:'🔧',d:3,t:['Сварка пробоин внутри и снаружи','Насосы, двигатель, балласт','Выходы наружу в скафандре'],kit:['weld','wrench','fuel']},
 med:{i:'✚',d:2,t:['Лечение по частям тела','Перевязки, шины, швы, плазма','Вытаскивать раненых'],kit:['med','band','splint']},
 gun:{i:'🛡',d:2,t:['Шокер и пистолет-пулемёт: твари и беглецы внутри','Орудие на корпусе: наводка и огонь','Подносить снаряды'],kit:['baton','smg','ammo']},
 sec:{i:'🛡',d:3,t:['Твари внутри лодки','Шокер оглушает, гарпунник добивает','Охрана отсеков'],kit:['baton','harp','spear']}};
function mscreen(id){['mhome','mcloud','mroles','mhow','mships','mres'].forEach(k=>{if($(k))$(k).hidden=k!==id})}
function showMenu(){state='menu';$('menu').hidden=false;$('res').hidden=true;mscreen('mhome');
 const c=$('cont');if(SAVE&&hasRun()){c.hidden=false;c.innerHTML=`Продолжить рейс<small>идёт рейс ${SAVE.route} · ${ROLES[SAVE.role].n.toLowerCase()}</small>`}else if(SAVE){c.hidden=false;const al=SLOTS.filter(([sl])=>SAVE.crew[sl]&&SAVE.crew[sl].alive).length,fd=SAVE.food?(SAVE.food.ration||0)+(SAVE.food.can||0):null;c.innerHTML=`Продолжить<small>${esc(curNode().name)} · рейс ${SAVE.route} · ${SAVE.money} кр · ${ROLES[SAVE.role].n.toLowerCase()} · экипаж ${al}/${SLOTS.length}${fd!==null?' · еда '+fd:''}</small>`}else c.hidden=true;
 $('md').textContent='';$('snd2').textContent=sndOn?'🔊 Звук':'🔇 Без звука'}
let DIFSEL='norm';
function renderRoles(){$('diffs').innerHTML=Object.entries(DIFFV).map(([k,v])=>`<button data-df="${k}" class="${k===DIFSEL?'on':''}">${v.n}</button>`).join('');$('roles').innerHTML=Object.entries(ROLES).filter(([k])=>RINFO[k]&&k!=='sec').map(([k,r])=>`<button data-r="${k}" class="${k===role?'on':''}"><i style="color:${r.c==='#e8eef0'?'#fff':r.c};border:2px solid ${r.c}">${RINFO[k].i}</i><b>${r.n}</b><small>${k==='gun'?'6 на борту':k==='cap'?'1 на борту':'2 на борту'}</small></button>`).join('');
 const R=ROLES[role],I=RINFO[role];$('rdet').innerHTML=`<h3 style="color:${R.c==='#e8eef0'?'#fff':R.c==='#4a5266'?'#aab4cc':R.c}">${R.n} <span class="stars">${'★'.repeat(I.d)}${'☆'.repeat(3-I.d)}</span></h3><ul>${I.t.map(x=>`<li>${x}</li>`).join('')}</ul><div class="kit">С собой: ${I.kit.map(k=>`<img src="${ICONURL[k]}" alt="${esc(IT[k].s)}" title="${esc(IT[k].s)}">`).join('')}</div>`;
 $('go').textContent=SAVE?'Начать заново этой ролью (прогресс сбросится)':'Начать кампанию'}
const bubs=$('bubs');for(let k=0;k<18;k++){const s=document.createElement('span'),z=4+Math.random()*12;s.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${8+Math.random()*12}s;animation-delay:${-Math.random()*15}s`;bubs.appendChild(s)}
$('diffs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;DIFSEL=b.dataset.df;renderRoles()});
$('roles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;role=b.dataset.r;delete $('go').dataset.sure;renderRoles()});
$('newc').addEventListener('click',()=>{mscreen('mroles');renderRoles();if(typeof shipSelUI==='function')shipSelUI()});
$('howb').addEventListener('click',()=>mscreen('mhow'));$('back1').addEventListener('click',()=>mscreen('mhome'));$('back2').addEventListener('click',()=>mscreen('mhome'));
$('snd2').addEventListener('click',()=>{audioInit();setSnd(!sndOn);$('snd2').textContent=sndOn?'🔊 Звук':'🔇 Без звука'});
$('go').addEventListener('click',()=>{clearRun();RUN=null;if(SAVE&&!$('go').dataset.sure){$('go').dataset.sure=1;$('go').textContent='Точно? Нажми ещё раз';return}delete $('go').dataset.sure;SAVE=freshSave(role,DIFSEL);if(typeof NEEDSEL!=='undefined')SAVE.need=Object.assign({},NEEDSEL);if(typeof shipPick==='function')shipPick();store();REPORT=null;STAB='mis';openStation()});
$('cont').addEventListener('click',()=>{if(SAVE&&hasRun()){let r=false;try{r=resumeRun()}catch(e){console.error(e);clearRun()}if(!r){openStation();toast('Сохранённый рейс повреждён. Лодка вернулась на станцию')}}else if(SAVE)openStation()});
loadSave();if(SAVE&&SAVE.role)role=SAVE.role;showMenu();
window.__abyss={get S(){return S},get SAVE(){return SAVE},update:dt=>update(dt),newGame:()=>{if(!SAVE){SAVE=freshSave(role)}startRun()},end:(w,y)=>end(w,y)};

/* ===== сохранение посреди рейса ===== */
var RKEY='abyss-run13',runT=30;
function snapRun(){if(!S||S.over||state!=='play'||S.docked||!RUN)return;try{const sub={};for(const k in S.sub)if(typeof S.sub[k]!=='object')sub[k]=S.sub[k];
 const o={v:1,run:RUN,role,lvl:S.lvl,L:S.L,ter:S.ter,t:S.t,sub,rs:S.rs.map(r=>({w:r.w,o2:r.o2,fire:r.fire,soot:r.soot,smoke:r.smoke})),hull:S.hull.map(h=>h.hp),doors:S.doors.map(d=>[d.open,d.hp,d.broken]),brk:S.brk||[],
  el:(S.elamps||[]).map(L=>L?Math.round(L.cond):null),vt:(S.airv||[]).map(V=>V?[Math.round(V.cond),V.open?1:0]:null),dev:S.dev.map(d=>({cond:d.cond,on:d.on,charge:d.charge,rate:d.rate,drain:d.drain,vent:d.vent,job:d.job,tank:d.tank,cont:d.cont?d.cont.items:null})),boxes:S.boxes.map(b=>{const L=typeof bxWL==='function'?bxWL(b):b.wires;return{cond:b.cond,main:b.main,w:L.map(w=>w.hp),wo:L.map(w=>w.off?1:w.g?2:w.lz?3:0),wc:L.map(w=>w.cl),wm:L.map(w=>w.m?packModule(w.m):0),wd:L.map(w=>w.d),npe:b.npe?1:0,wv:3}}),
  crew:S.crew.map(c=>({id:c.id,x:c.x,y:c.y,room:c.room,hp:c.hp,ox:c.ox,belt:c.belt,bag:c.bag,gear:c.gear||null,lh:c.lh||null,hand:c.hand,suit:c.suit,out:c.out,lk:c.lk||0,dead:c.dead,uncon:c.uncon,lb:c.lb,aff:c.aff,order:c.order,holdR:c.holdR,holdX:c.holdX,face:c.face,food:c.food,drink:c.drink,
   // v199: без этого продолжение рейса стирало опыт, усталость и страх, а беглые заключённые снова считались запертыми
   xp:c.xp,xpl:c.xpl,pst:c.pst,will:c.will,fear:c.fear,sleep:c.sleep,
    // v200: по этим полям погибшие, которых уже нет в списке экипажа, собираются заново вместе с вещами
    slot:c.slot,role:c.role,name:c.name,ti:c.ti,post:c.post,bot:c.bot,pris:c.pris,skin:c.skin,hair:c.hair,turned:c.turned,gone:c.gone})),pid:S.P.id,
   survs:(S.survs||[]).filter(c=>!c.saved).map(c=>({id:c.id,role:c.role,name:c.name,x:c.x,y:c.y,air:c.air,warn:c.warn,dead:c.dead,uncon:c.uncon,skin:c.skin,hair:c.hair,fid:c.f?c.f.id:-1})),rescued:S.rescued||[],
  items:S.items.map(i=>({it:i.it,x:i.x,y:i.y})),mons:S.mons.map(m=>({t:m.t,x:m.x,y:m.y,hp:m.hp,mhp:m.mhp,boss:m.boss,qboss:m.qboss,life:m.life,aw:m.aw,aggro:m.aggro,gid:m.gid,hx:m.hx,hy:m.hy,lair:m.lair})),inside:S.inside.filter(m=>m.kind!=='claw').map(m=>({kind:m.kind,x:m.x,y:m.y,hp:m.hp,mhp:m.mhp,room:m.room,t:m.t,skin:m.skin,role:m.role})),
  spawns:S.spawns,mis:S.mis,npc:S.npc?Object.assign({},S.npc,{fol:null,st:S.npc.st==='follow'?'wait':S.npc.st}):null,relic:S.relic,bilge:S.bilge,extStand:S.extStand,turs:S.turs.map(t=>({a:t.a,ch:t.ch,heat:t.heat||0})),evT:S.evT,bossDead:S.bossDead,qbossDead:S.qbossDead,riotT:S.riotT,presT:S.presT,revT:S.revT,rockN:S.rockN,lurkers:S.lurkers,cheer:CHEER?1:0,kills:S.kills||0,inC:(S.inC||[]).slice(-20),
  corpses:(S.corpses||[]).map(c=>({t:c.t,x:c.x,y:c.y,ang:c.ang,seg:c.seg.map(s=>({x:s.x,y:s.y})),big:c.big,looted:c.looted,hp:c.hp,rest:c.rest,ph:c.ph,roll:c.roll})),
  // мир рейса (v171): обломки, капсула, мины, руда и т.п. стоят на этой пещере — без них при продолжении всё появлялось заново
  world:{vents:S.vents,wrecks:S.wrecks,mines:S.mines,rocks:S.rocks,falls:S.falls,currents:S.currents,pod:S.pod,samples:S.samples,ores:S.ores,crates:S.crates,anoms:S.anoms,qrelic:S.qrelic}};
 localStorage.setItem(RKEY,JSON.stringify(o));if(typeof cloudChanged==='function')cloudChanged()}catch(e){}}
function hasRun(){try{return!!localStorage.getItem(RKEY)}catch(e){return false}}
function clearRun(){try{if(hasRun()){localStorage.removeItem(RKEY);if(typeof cloudChanged==='function')cloudChanged()}}catch(e){}}
function resumeRun(){let o;try{o=JSON.parse(localStorage.getItem(RKEY))}catch(e){o=null}// v199: повреждённый рейс не оставляем — иначе «Продолжить рейс» молча не работала бы всегда
 if(!o||!o.run||!o.ter||!o.L||!o.role||!o.sub||!o.bilge||['rs','hull','doors','dev','boxes','crew','items','mons','inside','spawns','mis','turs'].some(k=>!Array.isArray(o[k]))){clearRun();return false}
 role=o.role;lvl=o.lvl;RUN=o.run||null;newGame();S.L=o.L;S.ter=o.ter;S.t=o.t;Object.assign(S.sub,o.sub);
 if(o.world)Object.assign(S,o.world);else{worldFeatures();if(S.qrelic)S.qrelic.y=tAt(S.ter.F,S.qrelic.x)-14}
 o.rs.forEach((r,i)=>Object.assign(S.rs[i],r));o.hull.forEach((hp,i)=>{if(S.hull[i])S.hull[i].hp=hp});o.doors.forEach((d,i)=>{const q=S.doors[i];if(q){q.open=d[0];q.hp=d[1];q.broken=d[2]}});S.brk=(o.brk||[]).map(q=>Object.assign({},q));
 o.dev.forEach((d,i)=>{const q=S.dev[i];if(!q)return;q.cond=d.cond;q.on=d.on;if(d.charge!==undefined)q.charge=d.charge;if(d.rate!==undefined)q.rate=d.rate;q.drain=d.drain;q.vent=d.vent;q.job=d.job;if(d.tank!==undefined)q.tank=d.tank;if(q.cont&&d.cont)q.cont.items=d.cont});
 o.boxes.forEach((b,i)=>{const q=S.boxes[i];if(q&&b.wd){q.wires=b.wd.map((dk,k)=>({d:dk,hp:100,cl:k}));b.wd.forEach(dk=>{if(dk>=0&&S.dev[dk])S.dev[dk].box=i})}});S.boxes.forEach(q=>q.wires.forEach((w,k)=>{if(w.d>=0&&S.dev[w.d])S.dev[w.d].wi=k}));S.wires=null;
 if(o.vt&&typeof ventInit==='function'){ventInit();o.vt.forEach((v,i)=>{const V=S.airv[i];if(V&&v){V.cond=v[0];V.open=!!v[1]}})}
 if(o.el&&typeof eInit==='function'){eInit();o.el.forEach((v,i)=>{const L=S.elamps[i];if(L&&v!=null)L.cond=v})}
 o.boxes.forEach((b,i)=>{const q=S.boxes[i];q.cond=b.cond;q.main=b.main;b.w.forEach((hp,k)=>{if(q.wires[k])q.wires[k].hp=hp});q.npe=!!b.npe;(b.wo||[]).forEach((o,k)=>{const w=q.wires[k];if(w){w.off=o===1;w.g=o===2;w.lz=o===3;if(b.wc&&b.wc[k]!=null)w.cl=b.wc[k];const m=b.wm&&b.wm[k];w.m=m?unpackModule(m):null}});
  if(!b.wv)q.wires.forEach(w=>{const d=w.d>=0&&S.dev[w.d];if(d&&!d.on&&d.k!=='pump'&&d.k!=='o2'){d.on=true;w.off=true}})});
 // v200: newGame() собирает только живых. Погибших (и прежнее тело игрока) добавляем из сохранения, иначе они пропадали вместе с вещами
 S.crew=o.crew.map(q=>{let c=S.crew.find(z=>z.id===q.id);if(!c){if(!q.role||!ROOMS[q.room])return null;c=newCrewObj({id:q.id,slot:q.slot,role:q.role,name:q.name,room:q.room})}Object.assign(c,q);c.lb=restoreBody(c.lb);return c}).filter(Boolean);
 S.P=S.crew.find(c=>c.id===o.pid)||S.crew.find(c=>!c.bot&&!c.dead)||S.crew.find(c=>!c.bot);role=S.P.role;
 S.rescued=o.rescued||[];S.survs=(o.survs||[]).map(q=>{const c=newCrewObj({id:q.id,role:q.role,name:q.name,room:0});Object.assign(c,q,{out:true,swim:true,suit:mk('suit'),rsv:1,f:S.crew.find(z=>z.id===q.fid&&!z.dead)||null});return c});
 S.items=o.items.map(i=>({it:i.it,x:i.x,y:i.y,vx:0,vy:0}));S.mons=[];for(const m of o.mons){spawnMon(m.t,m.x,m.y);const n=S.mons[S.mons.length-1];n.hp=m.hp;n.mhp=m.mhp;n.boss=m.boss;n.qboss=!!m.qboss;n.life=m.life;for(const k of['aw','aggro','gid','hx','hy','lair'])if(m[k]!==undefined)n[k]=m[k]}
 S.inside=o.inside.map(m=>Object.assign({vx:0,vy:0,cd:0,flash:0,ph:0},m));S.spawns=o.spawns;S.mis=o.mis;S.npc=o.npc;S.relic=o.relic;S.bilge=o.bilge;o.turs.forEach((t,i)=>Object.assign(S.turs[i],t));S.evT=o.evT;S.bossDead=o.bossDead;S.qbossDead=!!o.qbossDead;CHEER=o.cheer===undefined?!!(SAVE&&SAVE.cheer):!!o.cheer;S.corpses=(o.corpses||[]).map(c=>Object.assign({vx:0,vy:0,bl:0,t0:0},c));for(const k of['riotT','presT','revT','rockN','lurkers','kills','inC'])if(o[k]!==undefined)S[k]=o[k];
 if(o.extStand!==undefined)S.extStand=o.extStand;
 state='play';$('menu').hidden=true;$('station').hidden=true;S.wires=null;wallP=null;INT=null;EXT=null;cam.x=S.sub.x+SCX;cam.y=S.sub.y+SCY;closeAll();invDirty=1;hud();toast('Рейс продолжен');
 if(S.P.dead){if(S.crew.some(q=>!q.dead&&!q.pris)){S.pick=true;showPick()}else end(false,'Весь экипаж погиб')}return true}
/* буксир (v171): выход из безнадёжного рейса через меню паузы, со вторым касанием для подтверждения */
let towArm=0,stuckX=null,stuckT=0;
function towFine(){return SAVE?Math.min(SAVE.money,80+SAVE.route*20):0}
function towUI(){const b=$('pztow');if(!b)return;const on=state==='play'&&!!S&&!S.docked&&!S.over;b.hidden=!on;towArm=0;b.classList.remove('arm');b.textContent='🛟 Вызвать буксир'}
$('pztow').addEventListener('click',()=>{if(state!=='play'||!S||S.docked||S.over)return;const b=$('pztow');
 if(towArm>0&&performance.now()<towArm){towArm=0;resumeGame();toast('Буксир вызван');end(false,'Вызван буксир');return}
 towArm=performance.now()+4000;b.classList.add('arm');b.textContent='🛟 Точно? Рейс провален'+(SAVE?', −'+towFine()+' кр':'')+'. Нажми ещё раз'});
function runTick(dt){if(state!=='play'||!S)return;if(S.docked){holdTick(dt);return}runT-=dt;if(runT<=0){runT=30;snapRun()}
 if(S.over)return;if(stuckX===null||S.sub.hold||Math.abs(S.sub.x-stuckX)>200){stuckX=S.sub.x;stuckT=0}else{stuckT+=dt;if(stuckT>75){stuckT=0;toast('Лодка стоит на месте больше минуты. Если ход не починить, вызови буксир через меню ☰','stuck')}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)snapRun()});addEventListener('pagehide',snapRun);

/* ===== квесты-цепочки ===== */
// v203: нужная для шага станция всегда есть на видимой карте: если её нет, ею становится одна из ближайших впереди
function questRoute(){const st=qStep();if(!st||st.t!=='arrive'&&st.t!=='samples')return;const M=SAVE.map,c=curNode(),bio=st.t==='samples'?'ice':st.biome;
 const ok=n=>n.id!==c.id&&(!st.type||n.type===st.type)&&(!bio||n.biome===bio);if(M.nodes.some(n=>ok(n)&&Math.abs(n.layer-c.layer)<5))return;
 const L=M.nodes.filter(n=>n.layer>c.layer+1&&n.layer<c.layer+5&&n.type!=='sos'&&n.type!=='yard');if(!L.length)return;
 const n=L.sort((a,b)=>bio?b.y-a.y:(b.type==='outpost')-(a.type==='outpost')||a.layer-b.layer)[0];if(st.type)n.type=st.type;if(bio)n.biome=bio}
function questCheck(rep,items,win){let guard=0;while(qStep()&&guard++<3){const q=SAVE.quest,st=qStep(),n=curNode();let ok=false;
 if(st.t==='bbox')ok=items.some(i=>i.k==='bbox');if(st.t==='samples')ok=SAVE.qs>=3;if(st.t==='kill')ok=!!S.qbossDead;if(st.t==='relic')ok=items.some(i=>i.k==='art')&&S.qrelic&&S.qrelic.taken;
 if(st.t==='arrive')ok=(!st.type||n.type===st.type)&&(!st.biome||n.biome===st.biome)&&(!st.pkg||items.some(i=>i.k==='pkg'));
 if(!ok){if(st.t==='samples'&&SAVE.qs)rep.lines.push('Кристаллы: '+Math.min(3,SAVE.qs)+'/3');break}
 rep.sum+=st.r;SAVE.money+=st.r;addRep('sci',6);rep.lines.push('✔ '+QCH[q.id].n+': этап '+(q.step+1)+' — +'+st.r+' кр');q.step++;SAVE.qs=st.t==='samples'?0:SAVE.qs;
 if(q.step>=QCH[q.id].steps.length){rep.lines.push('★ Цепочка «'+QCH[q.id].n+'» завершена!');SAVE.qdone.push(q.id);SAVE.quest=null;break}
 if(QCH[q.id].steps[q.step].t!=='arrive')break}}

/* ===== смерть игрока: продолжить за бота ===== */
function showPick(){const el=$('pick');const al=S.crew.filter(q=>!q.dead&&!q.pris);el.innerHTML=`<div class="pk"><h2>Ты погиб</h2><p>Рейс продолжается. Выбери, за кого играть дальше:</p><div class="pl">${al.map(q=>`<button data-c="${q.id}"><b>${esc(q.name)}</b><span>${ROLES[q.role].n} · здоровье ${Math.round(q.hp)}%${q.uncon?' · без сознания':''}</span></button>`).join('')}</div></div>`;el.hidden=false;closeAll()}
$('pick').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;const c=S.crew.find(q=>q.id===+b.dataset.c);if(!c||c.dead)return;
 const old=S.P;if(SAVE&&old&&SAVE.crew[old.slot])SAVE.crew[old.slot].alive=0;c.bot=false;c.task=null;c.order=null;c.dclose=null;S.P=c;S.pick=false;$('pick').hidden=true;if(SAVE){SAVE.slot=c.slot;SAVE.role=c.role;role=c.role;store()}toast('Теперь ты — '+c.name+' ('+ROLES[c.role].n.toLowerCase()+')');invDirty=1;
 // погиб на заброшенной станции: новый герой начинает у себя в лодке, а не на месте гибели среди заражённых
 if(S.onSt&&ST){S.onSt=false;const p=ST.p;p.tube=null;p.lad=null;p.climb=false;p.vx=0;c.out=false;stUI(false);$('station').hidden=true;$('wmap').hidden=true;hud()}});

/* --- стыковка: станция и лодка в одном мире --- */
function stUI(on){document.body.classList.toggle('stm',!!on);document.body.classList.toggle('stdead',!!(on&&ST&&ST.dead));$('sthud').hidden=!on;if(on&&ST){$('stname').textContent=STYPE[ST.ty].ic+' '+ST.n.name;$('stmoney').textContent=SAVE.money+' кр';const hp=$('sthud').querySelector('p');if(hp)hp.textContent=ST.dead?(ST.kind==='cleared'?'Станция пуста — здесь уже побывали. «🗺 Карта» — уплыть.':'Заброшенная станция. Кнопка справа — обыскать ящики и говорить, «Удар» — бить тем, что в руке. Берегись заражённых. «🗺 Карта» — уплыть.'):'Ходи джойстиком, вверх/вниз у лестницы — сменить ярус. Говори с людьми кнопкой справа. «🏪 Аванпост» — магазин и услуги, «🗺 Карта» — маршрут.';if(hp){hp.classList.remove('fade');clearTimeout(stUI.t);stUI.t=setTimeout(()=>hp.classList.add('fade'),7000)}}}
function enterSt(){if(!S||!ST||S.onSt)return;if(ST.drain>0){toast('Идёт откачка воды из перехода — подожди','drn');return}S.onSt=true;const p=ST.p;p.f=ST.dm==='side'?0:ST.df;p.x=ST.dm==='side'?(ST.mir?-118:ST.w+118):ST.hatch;if(ST.dm!=='side')startTube(ST.dm==='top'?'up':'down');p.face=ST.mir?1:-1;p.vx=0;p.lad=false;stUI(true);closeAll();sfx('door')}
function boardSub(fromTube){if(!S||!ST)return;const sd=!ST.dm||ST.dm==='side';if(sd&&!S.doors[0].open){toast('Шлюз лодки закрыт');return}S.onSt=false;const P=S.P;P.vx=0;P.vy=0;if(sd){const L=S.locks[0],r=ROOMS[L.r];P.room=L.r;P.x=L.od.x<r.x0?r.L+10:r.R-10;P.y=r.floor}else{const h=dockH(ST.dm),R=ROOMS[h.r];P.x=clamp(h.x,R.L+12,R.R-12);P.room=h.r;if(ST.dm==='top'&&!S.shape){P.y=fromTube?T+46:R.floor;if(fromTube)P.climb=true}else P.y=R.floor}P.face=1;P.out=false;stUI(false);$('station').hidden=true;$('wmap').hidden=true;sfx('door');hud();invDirty=1}
function undock(){if(!S||!S.docked)return;glog('Отплытие: '+(RUN&&SAVE?SAVE.map.nodes[RUN.dest].name:'?'),'РЕЙС');if(!RUN){toast('Сначала проложи курс: карта — в диспетчерской или у шлюза станции');return}
 if(S.onSt)boardSub();holdSnap();lvl=SAVE.route;role=SAVE.role;CHEER=!!(SAVE&&SAVE.cheer);
 if(typeof biomeWarm==='function')biomeWarm(RUN.b);const L=RUN.len,ter=routeCave(L,RUN),cy0=(tAt(ter.C,0)+tAt(ter.F,0))/2;S.L=L;S.ter=ter;S.lvl=lvl;S.sub.hold=false;S.sub.x=-SCX;S.sub.y=cy0-SCY;S.sub.vx=0;S.sub.vy=0;
 S.dep={st:ST,dx:S.sub.x,dy:S.sub.y};genSpawns();S.docked=false;S.onSt=false;S.doors[0].open=false;campMissions();
 ST=null;stUI(false);$('station').hidden=true;$('wmap').hidden=true;closeAll();shake=.4;sfx('latch');sfx('rumble');hud();runT=5;
 toast('Отстыковка! Курс: '+SAVE.map.nodes[RUN.dest].name+' · '+BIO[RUN.b[1]].n);if(S.mis.length)toast('Задания: '+S.mis.map(m=>m.title).join('; '))}

function packModule(m){
 const a=[m.k,m.on?1:0,m.tr?1:0];
 if(m.k==='rel')a.push(m.md||'w',m.second||null,!!m.or,!!m.a,!!m.b,!!m.c);
 return a
}
function unpackModule(a){
 const m={k:a[0],on:!!a[1],tr:a[2]};
 if(m.k==='rel')Object.assign(m,{md:a[3]||'w',second:a[4],or:!!a[5],a:!!a[6],b:!!a[7],c:!!a[8]});
 return m
}
