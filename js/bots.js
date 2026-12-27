'use strict';
/* ===== ИИ экипажа: доска задач, роли, приказы ===== */
function say(b,s){b.sayT=3;b.sayS=s}
const RW={
 mech:{trip:0.6,zap:1.2,junk:.8,trashput:.9,dis:1.1,cook:.3,charge:.8,rewire:.3,dump:1.2,valve:1.2,weldd:1.5,weld:1.6,exweld:1.3,fix_m:1.4,fix_e:.6,box:.7,fire:1.1,heal:.3,rescue:.9,fight:1.1,pumpon:1.4,close:1.3,vent:1.2,refuel:.5,reactor:.3,craft:.6,ammo:.4,nav:.05,tur:.3,reac:.2},
 eng:{trip:1.6,zap:1.2,junk:.6,trashput:.8,dis:.9,cook:.3,charge:.8,rewire:1.8,dump:1,valve:1,weldd:.8,weld:.9,exweld:.4,fix_m:.8,fix_e:1.5,box:1.7,fire:1.3,heal:.3,rescue:.9,fight:.8,pumpon:1.1,close:1.1,vent:1,refuel:1.7,reactor:1.6,craft:1.4,ammo:.4,nav:.05,tur:.3,reac:1.2},
 cap:{trip:0.5,zap:1.8,junk:.4,trashput:.6,cook:.3,charge:.5,rewire:.2,dump:.6,valve:.6,weldd:.6,weld:.7,exweld:.2,fix_m:.6,fix_e:.6,box:.5,fire:.8,heal:.3,rescue:1,fight:.8,pumpon:1,close:1.2,vent:1,refuel:.4,reactor:.5,ammo:.3,nav:2,tur:.3,reac:.2},
 med:{trip:0.2,zap:.3,junk:.4,trashput:.6,cook:1.2,charge:.5,rewire:.1,dump:.3,valve:.4,weldd:.3,weld:.5,exweld:.1,fix_m:.3,fix_e:.3,box:.3,fire:.9,heal:2.2,rescue:2.2,fight:.7,pumpon:.8,close:1,refuel:.3,reactor:.3,ammo:.3,nav:.05,tur:.2,reac:.1,medpost:1},
 sec:{trip:0.2,zap:.4,junk:.3,trashput:.5,cook:.3,charge:.5,rewire:.15,secpost:1,dump:.4,valve:.5,weldd:.4,weld:.5,exweld:.1,fix_m:.3,fix_e:.3,box:.3,fire:1,heal:.4,rescue:1.4,fight:2.8,pumpon:.8,close:1,vent:.8,refuel:.2,reactor:.2,ammo:.3,nav:.02,tur:.3,reac:.05},
 gun:{trip:0.3,zap:.4,junk:.4,trashput:.6,cook:.3,charge:.5,rewire:.15,dump:.4,valve:.5,weldd:.6,weld:.7,exweld:.3,fix_m:.5,fix_e:.5,box:.4,fire:.9,heal:.4,rescue:1,fight:.5,pumpon:.9,close:1,refuel:.3,reactor:.3,ammo:1.7,craft:1,nav:.05,tur:2,reac:.1}
};
const ORD={weld:['weld','exweld','weldd'],fix:['fix_m','fix_e','box','rewire','trip'],fire:['fire'],heal:['heal','rescue'],fight:['fight','tur'],pump:['pumpon','close','vent']};
function buildTasks(){
 const L=[],add=o=>L.push(o);
 for(const h of S.hull){if(h.hp>=100)continue;const sev=(100-h.hp)/100;
  if(h.room>=0&&!ROOMS[h.room].bal){const r=ROOMS[h.room];add({t:'weld',id:h.id,h,r:h.room,x:clamp((h.x+.5)*T,r.L+10,r.R-10),pr:40+sev*60,max:h.hp<40?2:1,need:'weld',txt:'Варю: '+r.n})}
  else if(h.hp<75)add({t:'exweld',id:h.id,h,pr:25+sev*45,max:1,need:'weld',txt:'Варю снаружи'})}
 {const E=extParts();for(const k in E){const q=E[k];if(q.hp<70)add({t:'exweld',id:'ext'+k,h:q,pr:24+(100-q.hp)*.4,max:1,need:'weld',txt:'Чиню снаружи: '+q.n.toLowerCase()})}}
 for(const d of S.doors)if(d.hp<100&&!d.outer){const r=ROOMS[d.a].bal?d.b:d.a;add({t:'weldd',id:'dd'+d.i,door:d,r,x:clamp((d.x+.5)*T,ROOMS[r].L+10,ROOMS[r].R-10),pr:d.broken?58:30,max:1,need:'weld',txt:'Варю дверь'})}
 if(typeof brkTasks==='function')brkTasks(add);
 S.rs.forEach((rs,i)=>{if(rs.fire>.04)add({t:'fire',id:'f'+i,r:i,x:(()=>{const[a,b]=fireSpan(i),R=ROOMS[i];return clamp(a-26>R.L+10?a-26:b+26,R.L+10,R.R-10)})(),pr:60+rs.fire*40,max:2,need:'ext',txt:'Тушу: '+ROOMS[i].n})});
 for(const d of S.dev)if(d.tool&&d.cond<70&&(!ROOMS[d.r].bal||lvlT(d.r)/ROOMS[d.r].ht<.4))add({t:d.tool==='e'?'fix_e':'fix_m',id:'d'+d.k+d.x,d,r:d.r,x:d.px,pr:20+(100-d.cond)*.6,max:1,need:d.tool==='e'?'screw':'wrench',txt:'Чиню: '+DN[d.k]});
 S.boxes.forEach(b=>{const bad=b.wires.filter(w=>w.hp<60).length;if(bad&&b.cond>0)add({t:'rewire',id:'rw'+b.i,d:b,r:b.r,x:b.px,pr:38+b.wires.filter(w=>w.hp<=0).length*12,max:1,need:'wire',need2:'screw',txt:'Меняю проводку: '+b.n})});
 S.boxes.forEach(b=>{if(b.cond>0&&(b.heat||0)<.3&&b.wires.some(w=>w.m&&w.m.tr&&!w.m.on&&!w.g))add({t:'trip',id:'tp'+b.i,d:b,r:b.r,x:b.px,pr:30,max:1,txt:'Взвожу автомат: '+b.n})});
 S.boxes.forEach(b=>{if(b.cond<75)add({t:'box',id:'b'+b.i,d:b,r:b.r,x:b.px,pr:35+(100-b.cond)*.7,max:1,need:'screw',need2:b.cond<=0?'wire':null,txt:'Чиню '+b.n})});
 (S.airv||[]).forEach(V=>{if(V&&V.cond<60&&!V.wet&&lvlT(V.r)/ROOMS[V.r].ht<.4)add({t:'fix_m',id:'vt'+V.i,d:V,r:V.r,x:V.px,pr:30+(100-V.cond)*.4,max:1,need:'wrench',txt:'Чиню вентиляцию: '+ROOMS[V.r].n})});
 (S.elamps||[]).forEach(L=>{if(L&&L.cond<60)add({t:'box',id:'el'+L.i,d:L,r:L.r,x:L.px,pr:22+(100-L.cond)*.3,max:1,need:'screw',txt:'Чиню аварийную лампу'})});
 for(const c of S.crew){if(c.dead||c.out)continue;if(c.pris&&(c.pst!=='cell'||(!c.uncon&&c.hp>55&&bleedSum(c)<=0)))continue;
  if(c.uncon&&(!safeRoom(c.room)||c.dragBy)){add({t:'rescue',id:'c'+c.id,c,r:c.room,x:c.x,pr:critical(c)?250:95,max:1,txt:'Вытаскиваю '+c.name})}
  else{const nd=treatPlan(c);if(nd)add({t:'heal',id:'c'+c.id,c,r:c.room,x:c.x,pr:nd[1],max:1,need:nd[0],txt:nd[2]+(c===S.P?'тебя':c.name)})}}
 S.crew.forEach(q=>{if(q.pris&&!q.dead&&q.pst==='esc'&&!q.out)add({t:'fight',id:'p'+q.id,m:q,r:q.room,x:q.x,pr:84,max:3,txt:'Ловлю беглеца!'})});
 S.inside.forEach((m,i)=>add(m.kind==='claw'&&m.hold?{t:'fight',id:'m'+i,m,r:m.room,x:m.x,pr:99,max:3,txt:'Рублю клешню!'}:{t:'fight',id:'m'+i,m,r:m.room,x:m.x,pr:88,max:3,txt:m.kind==='claw'?'Рублю клешню!':'Бью тварь!'}));
 {const B=S.D.bat;if(zapNeed()&&S.t>(S.sub.zapT||0)&&B.charge>=20&&B.cond>0&&!(S.D.nav.gl>0))add({t:'zap',id:'zap',d:S.D.nav,r:S.D.nav.r,x:S.D.nav.px,pr:80,max:1,txt:'Даю разряд по корпусу'})}
 {const TR=S.D.trash,F=S.D.fab;if(TR){const calm=!S.inside.length&&!S.mons.some(m=>m.st!=='leave'&&hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY)<1500);
  if(calm){S.items.forEach((fl,i)=>{if(!TRASH_K.includes(fl.it.k))return;const r=S.ra[Math.floor((fl.y-12)/T)]?.[Math.floor(fl.x/T)];if(r>=0&&!ROOMS[r].bal)add({t:'junk',id:'jk'+Math.round(fl.x)+'_'+Math.round(fl.y),fl,r,x:fl.x,pr:22,max:1,txt:'Убираю хлам'})});
   for(const c of S.crew)if(c.bot&&!c.dead&&!c.out&&allInv(c).some(q=>q&&TRASH_K.includes(q.k))&&TR.cont.items.length<TR.cont.n)add({t:'trashput',id:'tp'+c.id,who:c,d:TR,r:TR.r,x:TR.px,pr:24,max:1,txt:'Несу хлам в мусорку'});
   if(F&&!F.job&&F.cond>0&&F.cont.items.length<F.cont.n&&TR.cont.items.some(q=>DIS[q.k]))add({t:'dis',id:'dis',d:F,tr:TR,r:F.r,x:F.px,pr:20,max:1,txt:'Разбираю хлам'})}}}
 for(const P of S.dev)if(P.k==='pump'&&!P.on&&P.serve.some(i=>S.rs[i].w>.6))add({t:'pumpon',id:'pump'+P.r,d:P,r:P.r,x:P.px,pr:72,max:1,txt:'Включаю насосы'});
 {const F=S.D.fab,stock=k=>S.dev.reduce((a,d)=>a+(d.cont&&d.k!=='reactor'?d.cont.items.filter(t=>t.k===k&&usable(t)).length:0),0)+S.crew.reduce((a,c)=>a+(c.dead?0:allInv(c).filter(t=>t&&t.k===k).length),0)+S.items.filter(i=>i.it.k===k).length;
  if(F&&!F.job&&F.cond>0&&F.cont.items.length<F.cont.n){let k=null;if(stock('rod')<1)k='rod';else if(stock('ammo')<1&&allRounds()<15)k='ammo';else if(stock('fuel')<1)k='fuel';else if(stock('wire')<1)k='wire';else if(stock('tank')<2)k='tank';
   if(k)add({t:'craft',id:'craft',d:F,k,r:F.r,x:F.px,pr:34,max:1,txt:'Фабрикатор: '+IT[k].s})}}
 for(const d of S.doors){if(!d.open||d.outer)continue;const wa=S.rs[d.a].w/ROOMS[d.a].vol,wb=S.rs[d.b].w/ROOMS[d.b].vol;
  if(d.keep>S.t)continue;
  if(Math.abs(wa-wb)>.2&&Math.max(wa,wb)>.25||(d.v===false&&S.rs[d.a].w>2)){const dry=wa<wb?d.a:d.b;add({t:'close',id:'dr'+d.i,door:d,r:dry,x:d.v?clamp((d.x+.5)*T,ROOMS[dry].L+10,ROOMS[dry].R-10):(d.x+.5)*T,pr:66,max:1,txt:'Задраиваю проход'})}}
 {const sv=new Set();S.dev.forEach(d=>{if(d.k==='pump')d.serve.forEach(i=>sv.add(i))});
  ROOMS.forEach((r,i)=>{if(r.bal||i===0||sv.has(i)||S.rs[i].w<1.2)return;if(S.hull.some(h=>h.room===i&&h.leak>.05))return;
   for(const e of S.adj[i]){if(e.d.outer||e.d.tank||!e.d.v)continue;const j=e.to;if(ROOMS[j].bal||lvlT(j)+.3>lvlT(i))continue;
    add({t:'vent',id:'vt'+i,door:e.d,r:i,x:clamp((e.d.x+.5)*T,r.L+10,r.R-10),pr:38,max:1,txt:'Спускаю воду: '+r.n});break}})}
 {const B=S.bilge,bd=S.D.bilge;if(B.w>B.cap*.55&&!B.dump&&bd.cond>0)add({t:'dump',id:'dump',d:bd,r:bd.r,x:bd.px,pr:48,max:1,txt:'Сбрасываю цистерну'});
  ROOMS.forEach((r,i)=>{if(r.bal||i===0)return;const lk=S.hull.some(h=>h.room===i&&h.leak>.05);if(!B.val[i]&&S.rs[i].w>1.5&&B.w<B.cap*.8&&!lk)add({t:'valve',id:'vl'+i,i,open:1,r:i,x:r.R-14,pr:44,max:1,txt:'Открываю слив: '+r.n});
   else if(B.val[i]&&S.rs[i].w<.05)add({t:'valve',id:'vl'+i,i,open:0,r:i,x:r.R-14,pr:8,max:1,txt:'Закрываю слив'})})}
 {const CH=S.dev.find(d=>d.k==='charger');if(CH&&CH.cond>0&&CH.cont.items.length<CH.cont.n)for(const c of S.crew){if(!c.bot||c.dead||c.out)continue;if(allInv(c).some(t=>t&&t.k==='fuel'&&t.v<25))add({t:'charge',id:'chg'+c.id,who:c,d:CH,r:CH.r,x:CH.px,pr:16,max:1,txt:'Ставлю аккумулятор на зарядку'})}}
 {const SV=S.dev.find(d=>d.k==='stove'),fr=S.dev.find(d=>d.k==='fridge');if(SV&&!SV.job&&SV.cond>0&&fr){const n=fr.cont.items.reduce((a,q)=>a+(q.k==='ration'?q.n:0),0),m=fr.cont.items.reduce((a,q)=>a+(q.k==='meal'?q.n:0),0);if(n>=3&&m<3)add({t:'cook',id:'cook',d:SV,r:SV.r,x:SV.px+16,pr:10,max:1,txt:'Готовлю обед'})}}
 const R=S.D.reactor,rods=R.cont.items,fuel=rods.reduce((a,x)=>a+x.v,0),dead=rods.some(x=>x.v<=0);
 if(fuel<60||dead||rods.length<2)add({t:'refuel',id:'ref',d:R,r:R.r,x:R.px,pr:fuel<20?88:dead?55:40,max:1,need:fuel<60||rods.length<2?'rod':null,txt:'Меняю стержни'});
 if(!S.sub.autoR&&S.P.role!=='eng')add({t:'reactor',id:'reac0',d:R,r:R.r,x:R.px,pr:55,max:1,txt:'Включаю автоматику'});
 for(const tu of S.turs){const am=turRounds(tu);if(am<10)add({t:'ammo',ti:tu.i,id:'ammo'+tu.i,d:tu.dev,r:tu.dev.r,x:tu.dev.px,pr:am===0?(tu.i===0?62:44):24,max:1,need:'ammo',txt:'Несу снаряды: '+tu.n.split(' ')[0].toLowerCase()})}
 const near=S.mons.some(m=>m.st!=='leave'&&hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY)<1100);
 if(S.P.role!=='cap')add({t:'nav',id:'nav',d:S.D.nav,r:S.D.nav.r,x:S.D.nav.px,pr:30,max:1,txt:'Веду лодку'});
 for(const tu of S.turs){if(S.gun&&S.gi===tu.i)continue;const nt=S.mons.some(m=>m.st!=='leave'&&hyp(m.x-tu.pos[0],m.y-tu.pos[1])<1000&&inArc(tu,m.x,m.y));add({t:'tur',id:'tur'+tu.i,ti:tu.i,d:tu.dev,r:tu.dev.r,x:tu.dev.px,pr:nt?75:12,max:1,txt:nt?tu.n+': огонь!':'Дежурю: '+tu.n.toLowerCase()})}
 add({t:'reac',id:'reac',d:R,r:R.r,x:R.px+28,pr:14,max:1,txt:'Слежу за реактором'});
 add({t:'secpost',id:'sp',r:RI.sec,x:ROOMS[RI.sec].cx+rnd(-30,30),pr:14,max:1,txt:'Охраняю лодку'});
 add({t:'medpost',id:'mp',r:RI.med,x:ROOMS[RI.med].cx+20,pr:14,max:2,txt:'В медотсеке'});
 return L;
}
function fetchPlan(b,k){
 const ks=k.split('|');
 for(const k1 of ks){const fl=S.items.find(i=>i.it.k===k1&&usable(i.it));if(fl){const r=S.ra[Math.floor((fl.y-12)/T)]?.[Math.floor(fl.x/T)];if(r>=0&&bfs(b.room,r,b))return{r,x:fl.x,take:{fl}}}}
 let best=null,bd=1e9;for(const d of S.dev){if(!d.cont||d.k==='reactor'||d.k==='turret')continue;const it=d.cont.items.find(t=>ks.includes(t.k)&&usable(t));if(!it)continue;const p=bfs(b.room,d.r,b);if(!p)continue;if(p.length<bd){bd=p.length;best={r:d.r,x:d.px,take:{d,k:it.k}}}}
 return best}
const usable=it=>it.k==='hlamp'||it.k==='light'?it.v>15:it.k==='fuel'?it.v>30:it.k==='ext'?it.v>5:it.k==='weld'?it.v>5:it.k==='tank'?it.v>40:it.k==='rod'?it.v>5:true;
function hasUsable(b,k){return k.split('|').some(k1=>allInv(b).some(t=>t&&t.k===k1&&usable(t)))}
function claimed(id,me){let n=0;for(const c of S.crew)if(c!==me&&!c.dead&&!c.uncon&&c.task&&c.task.id===id)n++;return n}
function personal(b){
 const r=b.room,R=ROOMS[r];
 if(b.out)return null;
 if(typeof panicTask==='function'){const pn=panicTask(b);if(pn)return pn}// v157: паника
 if(b.openReq){const q=b.openReq,d=q.d;if(d.open||S.t-q.t>45||d.broken)b.openReq=null;else if(!b.uncon){const dx=(d.x+.5)*T,x=d.v?dx+(ROOMS[q.r].cx>dx?22:-22):dx;return{t:'opendoor',id:'od'+b.id,r:q.r,x,d,txt:'Открываю дверь по просьбе'}}}
 const deep=lvlT(r)/R.ht>.45||S.rs[r].smoke>.55&&!hasMask(b)||S.rs[r].o2<22||S.rs[r].fire>.35&&!hasUsable(b,'ext');
 if(!armed(b)&&b.order!=='fight'&&b.order!=='hold'&&(pryRoom(r)||S.inside.some(m=>m.kind==='claw'&&m.room===r&&m.hp>0))){const s=nearestRoom(r,i=>i!==r&&safeRoom(i)&&!pryRoom(i)&&!monRoom(i));if(s>=0){if(pryRoom(r))radio(b,'Взломщик лезет в окно «'+ROOMS[r].n+'»! Кто без оружия — уходите оттуда, охрана — сюда!','pryfl'+r,30);else radio(b,'Клешня шарит в «'+ROOMS[r].n+'»! Нужна охрана!','clawr'+r,25)}if(s>=0)return{t:'flee',id:'flee'+b.id,r:s,x:ROOMS[s].cx+rnd(-20,20),txt:'Отхожу от окна!',say:pick(['Он лезет в окно! Отхожу!','Клешня! Назад!','Без оружия тут делать нечего — ухожу'])}}
 if(deep&&!b.suit){const s=nearestRoom(r,safeRoom);if(s>=0&&s!==r)return{t:'flee',id:'flee'+b.id,r:s,x:ROOMS[s].cx+rnd(-20,20),txt:'Ухожу отсюда!',say:'Тону! Ухожу!'}}
 if(b.role==='med'&&!b.drag&&S.tasks.some(t=>t.c!==b&&critical(t.c)))return null;
 const lock=S.locks.find(l=>l.r===r);
 if(lock&&b.suit&&!lock.id?.open&&b.task?.t!=='exweld'&&(lock.od.open||S.rs[r].w>ROOMS[r].vol*.12))return{t:'drain',id:'drain'+r,r,x:ROOMS[r].cx,txt:'Откачиваю шлюз'};
 if(b.suit&&(!b.suit.tank||b.suit.tank.v<30)){if(hasUsable(b,'tank')){const f=allInv(b).find(t=>t&&t.k==='tank'&&usable(t));const a=b.belt.includes(f)?b.belt:b.bag,i=a.indexOf(f);const o=b.suit.tank;b.suit.tank=f;a[i]=o;return null}
  const p=fetchPlan(b,'tank');if(p)return Object.assign({t:'get',id:'gt'+b.id,txt:'Меняю баллон'},p)}
 const wf=allInv(b).find(t=>t&&t.k==='weld');if(wf&&wf.v<10){const fu=allInv(b).find(t=>t&&t.k==='fuel'&&t.v>30);if(fu){const o=wf.v;wf.v=fu.v;fu.v=o}}
 if(wf&&wf.v<10&&!allInv(b).some(t=>t&&t.k==='fuel'&&t.v>30)&&['mech','eng'].includes(b.role)){const p=fetchPlan(b,'fuel');if(p)return Object.assign({t:'get',id:'gc'+b.id,txt:'Беру аккумулятор'},p)}
 const flo=i=>i!==undefined&&i>=0&&!ROOMS[i].bal&&lvlT(i)/ROOMS[i].ht>.45;
 if(!b.suit&&(flo(b.room)||b.task&&flo(b.task.r))||ROOMS.some((q,i)=>!q.bal&&lvlT(i)/q.ht>.6)&&!b.suit&&['mech','eng'].includes(b.role)){const p=fetchPlan(b,'suit');if(p)return Object.assign({t:'get',id:'gs'+b.id,txt:'Беру скафандр',wear:1},p)}
 if(typeof hvGuard==='function'){const g=hvGuard(b);if(g)return g}
 {const lt=lightGear(b);if(lt)return lt}
 if(b.task&&b.task.t==='exweld')b._exw=S.t;
 if(b.task&&b.task.t==='exweld'&&!b.out&&!findItem(b,'hsonar')){const dv=S.dev.find(d=>d.k==='dive'&&d.cont.items.some(q=>q.k==='hsonar'));if(dv&&bfs(b.room,dv.r,b))return{t:'get',id:'gh'+b.id,r:dv.r,x:dv.px,take:{d:dv,k:'hsonar'},txt:'Беру ручной сонар',say:'Возьму сонар — снаружи пригодится'}}
 {const dr=thirst(b);if(dr)return dr}
 if(typeof botRest==='function'&&b.sleep!==undefined&&b.sleep<6){const rs=botRest(b);if(rs)return rs}
 if(b.food<8||b.food<30&&!S.inside.length&&!S.mons.some(m=>m.st!=='leave'&&hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY)<1500)||b.eatT>S.t&&b.task&&b.task.t==='eat'){const ml=meal(b);if(ml)return ml}
 {const rs=typeof botRest==='function'?botRest(b):null;if(rs)return rs}
 return null}
// свет: в обесточенном отсеке бот берёт налобник (или фонарь в левую руку), при свете — убирает фонарь в сумку
const isDark=r=>r>=0&&r!==undefined&&ROOMS[r]&&!ROOMS[r].bal&&typeof roomLit==='function'&&!roomLit(r);
function lightGear(b){if(b.suit||b.out)return null;const dark=isDark(b.room)||b.task&&isDark(b.task.r);
 if(!dark){if(b.lh&&b.lh.k==='light'){const i=b.bag.findIndex(q=>!q);if(i>=0){b.bag[i]=b.lh;b.lh=null}}return null}
 if(lightOf(b))return null;
 const L=allInv(b).find(q=>q&&q.k==='light'&&q.v>0);if(L&&!b.lh){for(const a of[b.belt,b.bag]){const i=a.indexOf(L);if(i>=0)a[i]=null}b.lh=L;return null}
 const p=fetchPlan(b,'hlamp|light');if(p&&p.r!==undefined&&(bfs(b.room,p.r,b)||[]).length<=3)return Object.assign({t:'get',id:'gl'+b.id,txt:'Беру фонарь',say:pick(['Темно, возьму фонарь','Свет пропал — где налобник?','Без фонаря ни зги'])},p);return null}
// куда смотрит бот: на тварь в отсеке, на цель выстрела, на то, что чинит (только стоя)
function botLook(b,dt){let tx=null,ty=null;const hx=b.x,hy=b.y-40;
 if(b.out||b.dead||b.uncon||b.climb){b.look=null;return}
 const m=S.inside.find(m=>m.room===b.room&&m.hp>0&&m.kind!=='fish');
 if(b.aim&&b.act){tx=b.aim[0];ty=b.aim[1]}else if(m){tx=m.x;ty=m.y-8}else if(b.using){tx=b.using[0];ty=b.using[1]-30}
 else{const t=b.task;if(t&&b.act){if(t.h){tx=(t.h.x+.5)*T;ty=(t.h.y+.5)*T}else if(t.door){tx=(t.door.x+.5)*T;ty=(t.door.y0+1)*T}else if(t.d){tx=t.d.px;ty=t.d.py-34}}}
 if(tx===null||Math.abs(b.inp.mx)>.1){if(b.look!=null){const f=b.face>0?0:Math.PI;let d=f-b.look;d=Math.atan2(Math.sin(d),Math.cos(d));b.look=Math.abs(d)<.05?null:b.look+d*Math.min(1,dt*6)}return}
 if(Math.abs(tx-hx)>4)b.face=Math.sign(tx-hx);
 let a=Math.atan2(ty-hy,(tx-hx)||b.face*.01);if(b.look==null)b.look=b.face>0?0:Math.PI;let d=a-b.look;d=Math.atan2(Math.sin(d),Math.cos(d));b.look+=d*Math.min(1,dt*6)}
// ручной сонар: снаружи — в левой руке, слышит тварей дальше (950) и зовёт назад; вернувшись в кубрик — кладёт в шкаф водолаза
function botTail(b){const f=findItem(b,'hsonar');if(!f)return;const it=f.a[f.i];
 if(b.out){if(f.i!=='lh'&&!b.lh){f.a[f.i]=null;b.lh=it}
  const[wx,wy]=L2W(b.x,b.y-20);const m=S.mons.find(m=>m.st!=='leave'&&m.hp>0&&hyp(m.x-wx,m.y-wy)<950);
  if(m&&b.task&&b.task.t==='exweld'){radio(b,'Сонар: тварь рядом, ухожу внутрь!','hs'+b.id,20);b.task={t:'goin',id:'in'+b.id,txt:'Возвращаюсь'};b.think=2}return}
 {const dv=S.dev.find(d=>d.k==='dive');if(dv&&b.room===dv.r&&!(b.task&&b.task.t==='exweld')&&!(S.t-(b._exw||-99)<40)&&dv.cont.items.length<dv.cont.n){f.a[f.i]=null;dv.cont.items.push(it)}}}
// еда: голодный ест свой паёк или идёт к холодильнику столовой, потом сидит за столом
const MESS=16;
function meal(b){if(b.pris||b.food===undefined)return null;
 if(b.eatT>S.t)return{t:'eat',id:'eat'+b.id,r:MESS,x:b.eatX,txt:'Обедаю'};
 if(b.food>=45)return null;
 const fi=['meal','can','ration'].map(k=>findItem(b,k)).find(Boolean);
 if(fi){const it=fi.a[fi.i];b.food=Math.min(100,b.food+FOOD[it.k]);if(it.n>1)it.n--;else fi.a[fi.i]=null;say(b,'Перекушу на ходу');return null}
 const fr=S.dev.find(d=>d.k==='fridge');if(!fr||!fr.cont.items.length||!bfs(b.room,fr.r,b)){if(b.food<20&&Math.random()<.02)say(b,'Еды на борту не осталось…');return null}
 return{t:'eatget',id:'eatget'+b.id,r:fr.r,x:fr.px+20,fr,txt:'Иду поесть'}}
// жажда: пьёт свою воду или берёт бутылку из холодильника / опреснителя
function thirst(b){if(b.pris||b.drink===undefined||b.drink>=35)return null;{const fl=allInv(b).find(q=>q&&q.k==='flask'&&q.v>=1);if(fl){b.drink=Math.min(100,b.drink+40);fl.v=Math.max(0,fl.v-100/3);return null}}const w=findItem(b,'water');
 if(w){const it=w.a[w.i];b.drink=Math.min(100,b.drink+DRINK.water);if(it.n>1)it.n--;else w.a[w.i]=null;if(Math.random()<.4)say(b,pick(['Глоток воды','Пресная, хорошо','Пить хотелось']));return null}
 if(b.drink>15&&(S.inside.length||b.task&&b.task.pr>60))return null;
 let best=null,bd=1e9;for(const d of S.dev){if(!d.cont||!['fridge','purif'].includes(d.k)||!d.cont.items.some(q=>q.k==='water'))continue;const p=bfs(b.room,d.r,b);if(p&&p.length<bd){bd=p.length;best=d}}
 if(!best){if(b.drink<15&&Math.random()<.02)say(b,'Воды на борту нет…');return null}
 return{t:'get',id:'gw'+b.id,r:best.r,x:best.px+10,take:{d:best,k:'water'},txt:'Иду попить'}}
// угроза снаружи у окна: Взломщик ломает или шарит клешнями; хвататель обвил лодку; присосавшиеся твари
const TRASH_K=['filtd','batd','spoil','pipe'];
function zapNeed(){return S.mons.some(m=>m.hp>0&&!(m.stun>0)&&(m.st==='latch'||m.t==='grab'&&m.st==='grab'||m.t==='pry'&&(m.st==='pry'||m.st==='reach')))}
function zapWhy(){const m=S.mons.find(m=>m.hp>0&&m.t==='pry'&&(m.st==='pry'||m.st==='reach'));if(m&&m.wh)return'Взломщик на окне в «'+ROOMS[m.wh.room].n+'»!';if(S.mons.some(m=>m.t==='grab'&&m.st==='grab'))return'Хвататель обвил лодку!';return'На корпусе твари!'}
function pryRoom(r){return S.mons.some(m=>m.t==='pry'&&m.hp>0&&m.wh&&m.wh.room===r&&(m.st==='pry'||m.st==='reach'))}
// голос рубки: если лодку ведёт бот — он говорит по рации, иначе — строка автопилота
function navBot(){return S.crew.find(c=>c.bot&&!c.dead&&!c.uncon&&c.task&&c.task.t==='nav'&&c.room===S.D.nav.r)}
function capSay(txt,key,cd,pre){const b=navBot();if(b)radio(b,txt,key,cd);else if(!key||!S.rseen||!S.rseen[key]||S.t-S.rseen[key]>=(cd||20)){if(key){if(!S.rseen)S.rseen={};S.rseen[key]=S.t}toast(pre===''?txt:'Автопилот: '+txt[0].toLowerCase()+txt.slice(1))}}
function armed(b){return['smg','pistol','shotgun','harp','baton'].some(k=>{const f=findItem(b,k);return f&&(k==='baton'||f.a[f.i].v>0||(k==='harp'?findItem(b,'spear'):findItem(b,k==='shotgun'?'shells':'rounds')))})}
function monRoom(r){return S.inside.some(m=>m.room===r&&m.hp>0&&m.kind!=='fish')}
// наружу — только в спокойной обстановке: рядом нет тварей, внутри нет тварей, на лодку не нападали последние 40 с
function safeOut(r){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;if(S.inside.length)return false;if(S.t-(S.attackT||-999)<12)return false;return!S.mons.some(m=>m.st!=='leave'&&m.hp>0&&hyp(m.x-cx,m.y-cy)<(r||1000))}
function decide(b){
 if(b.out&&b.task&&b.task.t==='exweld'&&b.task.h.hp<100&&b.suit&&b.suit.tank&&b.suit.tank.v>55&&safeOut(450)&&!S.mons.some(m=>m.st!=='leave'&&hyp(...(()=>{const[wx,wy]=L2W(b.x,b.y);return[m.x-wx,m.y-wy]})())<450))return b.task;
 if(b.out)return{t:'goin',id:'in'+b.id,txt:'Возвращаюсь'};
 const pe=personal(b);if(pe)return pe;
 if(b.drag&&!b.drag.dead&&b.drag.uncon)return {t:'rescue',id:'c'+b.drag.id,c:b.drag,txt:'Эвакуирую '+b.drag.name};
 if(b.order==='follow'){const p=S.P;if(!p.dead&&!p.out)return{t:'follow',id:'fl'+b.id,r:p.room,x:p.x-26*p.face,txt:'Иду за тобой'}}
 if(b.order==='hold')return{t:'hold',id:'hd'+b.id,r:b.holdR,x:b.holdX,txt:'Стою здесь'};
 if(b.order==='suit'&&!b.suit){if(hasUsable(b,'suit')){wear(b,(toHand(b,'suit'),b.hand));}else{const p=fetchPlan(b,'suit');if(p)return Object.assign({t:'get',id:'gs'+b.id,txt:'Беру скафандр',wear:1},p)}}
 const w=RW[b.role],of=b.order&&ORD[b.order];let best=null,bs=-1e9;
 const arm=armed(b);
 for(const t of S.tasks){let wt=w[t.t]||0;if(of)wt=of.includes(t.t)?wt+2:wt*.2;if(wt<=0)continue;
  if(t.t==='fight'&&!t.m.pris&&!arm&&b.order!=='fight')wt*=.12;else if(t.t==='fight'&&arm)wt*=1.6;
  if(t.t==='fight'&&b.suit&&b.suit.hv)wt*=2;// v152: охранник в тяжёлом скафандре — первым в бой
  if(t.t!=='fight'&&t.t!=='rescue'&&t.r!==undefined&&(monRoom(t.r)||pryRoom(t.r))&&!arm&&b.order!=='fight')continue;
  if(t.t==='exweld'&&(S.docked||!botLock(b,t.h)||b.role!=='mech'&&b.order!=='weld'||!safeOut()))continue;
  if(t.c===b)continue;
  if(t.t==='heal'&&critical(t.c)){
   if(armsLost(b)>=2||t.c.cpr&&t.c.rescuer!==b.id)continue;
   if(b.role!=='med'&&!t.c.cpr&&S.crew.some(m=>m.bot&&m.role==='med'&&!m.dead&&!m.uncon&&!m.out&&!m.order&&!m.drag&&!(m.stunT>0)&&armsLost(m)<2&&(!critical(m.task?.c)||m.task.c===t.c)&&bfs(m.room,t.r,m)))continue
  }
  if(t.t==='tur'||t.t==='ammo'){const own=S.crew.find(c=>c.ti===t.ti&&c.role==='gun'&&!c.dead&&!c.uncon);if(own&&own!==b&&(own.bot||t.t==='tur'))continue;if(b.role==='gun'&&b.ti!==t.ti&&own)continue}
  const mine=b.task&&b.task.id===t.id;if(!mine&&claimed(t.id,b)>=t.max+(t.t==='fight'&&b.suit&&b.suit.hv?1:0))continue;
  let cost=0;if(t.r!==undefined){const p=bfs(b.room,t.r,b);if(!p)continue;cost=p.length*6}else cost=20;
  if(t.need&&!hasUsable(b,t.need)){const f=fetchPlan(b,t.need);if(!f)continue;cost+=15}
  if(t.need2&&!has(b,t.need2)){const f=fetchPlan(b,t.need2);if(!f)continue;cost+=10}
  const sc=t.pr*wt-cost+(mine?18:0);if(sc>bs){bs=sc;best=t}}
 if(!best||ROAM_T.includes(best.t)){const ml=meal(b);if(ml)return ml;return roam(b,best?best.r:b.post)}
 return best}
// Свободные от вахты ходят по своему участку: заглядывают в соседние отсеки, стоят в стороне от шкафов и пультов.
const ROAM_T=['idle','medpost','secpost','reac'];
const ROAM_NO=[0,10,12,22];
function roamX(r){const R=ROOMS[r],devs=S.dev.filter(d=>d.r===r&&d.k!=='pump').map(d=>d.px).concat(S.boxes.filter(x=>x.r===r).map(x=>x.px));let best=R.cx,bd=-1;
 for(let k=0;k<8;k++){const x=rnd(R.L+16,R.R-16);let dd=Math.min(...devs.map(px=>Math.abs(px-x)),99);for(const c of S.crew)if(c.bot&&c.roam&&c.roam.r===r)dd=Math.min(dd,Math.abs(c.roam.x-x)*1.3);if(dd>bd){bd=dd;best=x}if(dd>30)break}return best}
function roam(b,home){
 if(b.roam&&b.roam.home===home&&S.t<b.roam.until&&bfs(b.room,b.roam.r,b))return{t:'roam',id:'roam'+b.id,r:b.roam.r,x:b.roam.x,txt:b.roam.txt};
 let r=home;const rr=Math.random();if(rr<.18&&home!==MESS&&bfs(b.room,MESS,b))r=MESS;else if(rr<.65){const nb=S.adj[home].map(e=>e.to).filter(i=>!ROOMS[i].bal&&!ROAM_NO.includes(i)&&i!==home&&bfs(b.room,i,b));if(nb.length)r=pick(nb)}
 if(!bfs(b.room,r,b))r=b.room;
 const txt=r===home?(home===9?'В медотсеке':home===18?'Охраняю лодку':'На посту'):r===MESS?'Перерыв в столовой':'Обхожу: '+ROOMS[r].n.toLowerCase();
 b.roam={home,r,x:roamX(r),until:S.t+rnd(5,11)+(r===b.room?0:5)+(r===MESS?8:0),txt};
 return{t:'roam',id:'roam'+b.id,r,x:b.roam.x,txt}}
// ремонт в затопленном/отрезанном отсеке: двери по пути ремонтника держим открытыми, пока он не закончит
const REPT=['weld','weldd','fix_m','fix_e','box','rewire','fire','pumpon','valve','dump','refuel'];
function keepPath(b){const t=b.task;if(!t||!REPT.includes(t.t)||t.r===undefined||b.out){b.rpath=null;return}
 if(b.room!==t.r){const p=bfs(b.room,t.r,b);if(p)b.rpath=p.map(e=>e.d)}
 if(b.rpath)for(const d of b.rpath)d.keep=S.t+3}
// разводим ботов: не стоять друг в друге, у одной цели — каждый на своём месте
function spreadX(b,x,r){const R=ROOMS[r];if(!R)return x;const k=(b.id%5)-2;return clamp(x+k*13,R.L+10,R.R-10)}
function bot(b,dt){if(b.pris){prisoner(b,dt);return}
 keepPath(b);botTail(b);
 if(!b.out&&!b.uncon){for(const m of S.inside)if(m.room===b.room&&m.hp>0){radio(b,(m.kind==='crawl'?'Буравчик':'Тварь')+' в отсеке «'+ROOMS[m.room].n+'»! '+(armed(b)?'Отбиваюсь!':'Нужна охрана!'),'mon'+m.room,25);break}
  if(S.rs[b.room].w/ROOMS[b.room].vol>.5&&!ROOMS[b.room].bal)radio(b,'Затопило «'+ROOMS[b.room].n+'»'+(b.suit?', я в скафандре':', ухожу'),'fl'+b.room,40);
  if(S.rs[b.room].fire>.3)radio(b,'Пожар в отсеке «'+ROOMS[b.room].n+'»!','fi'+b.room,40)}
 b.think-=dt;if(b.think<=0){b.think=.5+Math.random()*.3;const n=decide(b);if(n&&(!b.task||n.id!==b.task.id)){if(n.say)say(b,n.say);else if(Math.random()<.5&&n.t!=='medpost'&&n.t!=='secpost'&&n.t!=='idle'&&n.t!=='roam'&&n.t!=='eat'&&n.t!=='reac'&&n.t!=='hold')say(b,n.txt)}b.task=n;b.st=n?n.txt:''}
 b.inp.mx=b.inp.my=0;b.act=false;
 if(b.task&&b.task.t!=='fight'&&b.task.t!=='exweld')b.aim=null;// прицел от прошлой стрельбы уводил сварку и огнетушитель в пустоту
 if(b.dclose){const d=b.dclose.d,dd=d.v?Math.abs(b.x-(d.x+.5)*T):Math.abs(b.y-20-(d.y0+.5)*T);if(b.room!==b.dclose.from&&dd>34&&(!b.drag||b.drag.room===b.room)){setDoor(d,false);b.dclose=null}else if(S.t-b.dclose.t>12)b.dclose=null}
 const t=b.task;if(!t)return;
 if(t.t==='goin'){botReturn(b);return}
 if(t.t==='exweld'){exExec(b,t.h);return}
 // нужен предмет — сходить
 const need=t.need&&!hasUsable(b,t.need)?t.need:t.need2&&!has(b,t.need2)?t.need2:null;
 if(need&&!t.take){const f=fetchPlan(b,need);if(!f){b.think=0;return}if(go(b,f.r,f.x,16))doTake(b,f.take,t.wear);return}
 if(t.take){if(go(b,t.r,t.x,16)){doTake(b,t.take,t.wear);b.think=0}return}
 if(t.t==='rescue'&&b.drag===t.c){const dest=nearestRoom(b.room,i=>i===RI.med&&safeRoom(i))>=0?RI.med:nearestRoom(b.room,safeRoom);if(dest<0)return;if(go(b,dest,ROOMS[dest].cx,20)){t.c.dragBy=null;b.drag=null;say(b,'Донёс '+t.c.name);b.think=0}return}
 const tx=t.t==='fight'?t.m.x:t.t==='heal'||t.t==='rescue'?t.c.x:['weld','weldd','fire','vent','roam','eat','valve','hold'].includes(t.t)?spreadX(b,t.x,t.r):t.x,near=t.t==='fight'&&b.room===t.m.room&&!t.m.pris&&['smg','pistol'].some(k=>{const f=findItem(b,k);return f&&(f.a[f.i].v>0||findItem(b,'rounds'))})?150:t.t==='close'?18:['weld','fire','fix_e','fix_m','box','fight','heal','rescue'].includes(t.t)?20:30;
 if(!go(b,t.t==='fight'?t.m.room:t.t==='heal'||t.t==='rescue'?t.c.room:t.r,tx,near))return;
 if(t.d&&t.d.gl>0&&['nav','zap','craft','dis','cook','pumpon','tur','reactor','reac','charge'].includes(t.t)){b.face=Math.sign(t.d.px-b.x)||b.face;b.st='Жду: прибор сбоит';if(!b.glSay||S.t-b.glSay>20){b.glSay=S.t;say(b,pick(['Прибор сбоит — жду','Приборы глючат, переждём','Опять помехи…']))}return}
 switch(t.t){
  case'eatget':{const fr=t.fr;let i=fr.cont.items.findIndex(q=>q.k==='meal');if(i<0)i=fr.cont.items.findIndex(q=>FOOD[q.k]);b.face=Math.sign(fr.px-b.x)||b.face;if(i<0){b.think=0;break}const it=fr.cont.items[i];
   b.food=Math.min(100,b.food+FOOD[it.k]);if(it.n>1)it.n--;else fr.cont.items.splice(i,1);sfx('pick');const R=ROOMS[MESS];b.eatX=pick([R.L+66,R.L+104,R.L+142]);b.eatT=S.t+rnd(7,12);if(Math.random()<.5)say(b,pick(['Наконец-то еда','Приятного аппетита','Опять сухпаёк…','Консервы — праздник']));b.think=0;break}
  case'bed':if(!b.bed)bedLie(b,t.bed);break;
  case'eat':b.face=b.x<ROOMS[MESS].L+104?1:-1;break;
  case'charge':{if(t.who!==b){b.think=0;break}const C=t.d.cont;for(const a of[b.belt,b.bag])for(let i=0;i<a.length;i++){const q=a[i];if(q&&q.k==='fuel'&&q.v<25&&C.items.length<C.n){C.items.push(q);a[i]=null}}
   const full=C.items.findIndex(q=>q.v>=95);if(full>=0&&!allInv(b).some(q=>q&&q.k==='fuel'&&q.v>30)&&['mech','eng'].includes(b.role)){const q=C.items.splice(full,1)[0];if(!give(b,q))C.items.push(q)}sfx('click');b.think=0;break}
  case'cook':{b.face=Math.sign(t.d.px-b.x)||b.face;if(ok(t.d))cookStart();b.think=0;break}
  case'weldd':if(toHand(b,'weld')){b.act=true;b.face=Math.sign((t.door.x+.5)*T-b.x)||b.face;if(t.door.hp>=100)b.think=0}break;
  case'weld':{const wx=(t.h.x+.5)*T;if(boxDist(b,wx,(t.h.y+.5)*T)-12>58&&Math.abs(wx-b.x)>8)b.inp.mx=Math.sign(wx-b.x)}// сварка не достаёт до угла — подойти вплотную
   if(toHand(b,'weld')){b.act=true;b.face=Math.sign((t.h.x+.5)*T-b.x)||b.face;if(t.h.hp>=100)b.think=0}break;
  case'fire':if(toHand(b,'ext')){b.act=true;b.face=b.x<(S.rs[t.r].fx||ROOMS[t.r].cx)?1:-1;if(S.rs[t.r].fire<=0)b.think=0}break;
  case'fix_e':case'box':{const d=t.d;if(b.role==='eng'&&S.sub.out>1){if(d.k==='box'&&d.main){d.main=false;d.offBot=b.id;say(b,'Обесточиваю '+d.n)}else if(d.k!=='box'&&d.on&&powered(d)){d.on=false;d.offBot=b.id}}
   if(toHand(b,'screw')){b.act=true;if(d.cond>=100){b.think=0;if(d.offBot===b.id){if(d.k==='box')d.main=true;else d.on=true;d.offBot=null}}}break}
  case'rewire':{const d=t.d;if(b.role==='eng'&&d.main&&S.sub.out>1){d.main=false;d.offBot=b.id;say(b,'Обесточиваю '+d.n)}toHand(b,'screw');b.face=Math.sign(d.px-b.x)||b.face;b.using=[d.px,d.py];
   if(b.cd<=0){b.cd=1.2;let wi=-1,lo=101;d.wires.forEach((w,k)=>{if(w.hp<lo){lo=w.hp;wi=k}});if(wi>=0&&lo<100)rewire(b,d,wi)}
   if(d.wires.every(w=>w.hp>=60)||!has(b,'wire')){b.think=0;if(d.offBot===b.id){d.main=true;d.offBot=null;say(b,'Щит включён')}}break}
  case'fix_m':if(toHand(b,'wrench')){b.act=true;if(t.d.cond>=100)b.think=0}break;
  case'fight':{if(t.m.kind==='claw'&&t.m.hold)radio(b,'Клешня схватила '+(t.m.hold===S.P?'тебя':t.m.hold.name)+'! Рублю её!','clawh'+t.m.hold.id,12);const dx=t.m.x-b.x,dist=Math.abs(dx);b.face=Math.sign(dx)||1;const bt=findItem(b,'baton'),hp=findItem(b,'harp'),hv=hp&&hp.a[hp.i],sg=findItem(b,'shotgun'),sv=sg&&sg.a[sg.i];
   if(sv&&sv.v<=0){const sh=findItem(b,'shells');if(sh){const m=Math.min(6-sv.v,sh.a[sh.i].n);sv.v+=m;sh.a[sh.i].n-=m;if(sh.a[sh.i].n<=0)sh.a[sh.i]=null}}
   if(t.m.pris&&bt){toHand(b,'baton');if(dist<36)b.act=true;else b.inp.mx=Math.sign(dx);break}
   if(sv&&sv.v>0&&dist<170&&dist>20){toHand(b,'shotgun');b.act=true;break}
   {const fk=['smg','pistol'].find(k=>findItem(b,k));if(fk){const fi=findItem(b,fk),fv=fi.a[fi.i];if(fv.v<=0){const rd=findItem(b,'rounds');if(rd){const m=Math.min(FA[fk].cap-fv.v,rd.a[rd.i].n);fv.v+=m;rd.a[rd.i].n-=m;if(rd.a[rd.i].n<=0)rd.a[rd.i]=null}}
    if(fv.v>0&&dist<380&&dist>14&&!b.out){toHand(b,fk);b.aim=[t.m.x,t.m.y-7];b.act=true;break}}}
   if(hv&&hv.v<=0){const sp=findItem(b,'spear');if(sp){const m=Math.min(6-hv.v,sp.a[sp.i].n);hv.v+=m;sp.a[sp.i].n-=m;if(sp.a[sp.i].n<=0)sp.a[sp.i]=null}}
   if(bt&&(dist<44||!hv||hv.v<=0)){toHand(b,'baton');if(dist<36)b.act=true;else b.inp.mx=Math.sign(dx)}
   else if(hv&&hv.v>0){toHand(b,'harp');b.act=true}
   else{if(!toHand(b,'wrench'))b.hand=b.belt.findIndex(s=>!s)>=0?b.belt.findIndex(s=>!s):b.hand;melee(b,b.belt[b.hand]&&b.belt[b.hand].k==='wrench'?14:8)}break}
  case'heal':{
   if(t.c.dead||!canAid(b,t.c)||t.c.cpr&&t.c.rescuer!==b.id){b.think=0;break}
   if(critical(t.c)){
    if(arrested(t.c)&&defibUnit(b)&&(!t.c.cpr||t.c.aff.critical<=CPR_TIME-t.c.cpr))revivePatient(b,t.c,true);
    else startCPR(b,t.c);
    if(!critical(t.c))b.think=0;
    break
   }
   if(!t.need){b.think=0;break}
   const k=t.need.split('|').find(k=>hasUsable(b,k)&&needs(t.c,k));if(k&&toHand(b,k)){b.act=true;b.think=.4}else b.think=0;break}
  case'rescue':if(!t.c.dragBy){t.c.dragBy=b;b.drag=t.c;say(b,'Держу тебя, '+t.c.name)}break;
  case'trip':{b.face=Math.sign(t.d.px-b.x)||b.face;for(const w of t.d.wires)if(w.m&&w.m.tr&&!w.g){w.m.on=true;w.m.tr=0}sfx('switch');say(b,'Взвёл автомат на '+t.d.n);b.think=0;break}
  case'pumpon':t.d.on=true;b.think=0;break;
  case'close':if(setDoor(t.door,false)){say(b,'Задраил');b.think=0}break;
  case'refuel':{const C=t.d.cont.items;for(let i=C.length-1;i>=0;i--)if(C[i].v<=0){const x=C.splice(i,1)[0];if(!give(b,x))S.items.push({it:x,x:b.x,y:b.y-10,vy:0})}
   while(C.length<4){const r=takeOne(b,'rod');if(!r)break;C.push(r);toast(b.name+' вставил(а) стержень')}S.sub.autoR=S.sub.autoR||S.P.role!=='eng';b.think=0;break}
  case'reactor':S.sub.autoR=true;b.think=0;break;
  case'dump':S.bilge.dump=true;say(b,'Сбрасываю воду за борт');b.think=0;break;
  case'valve':S.bilge.val[t.i]=!!t.open;b.think=0;break;
  case'vent':setDoor(t.door,true);t.door.keep=S.t+25;say(b,'Спускаю воду к насосу');b.think=0;break;
  case'craft':if(!t.d.job){const r=REC.find(q=>q[0]===t.k);if(!matTake(b,t.d,r[3])){b.think=0;break}t.d.job={k:r[0],n:r[1],t:0,T:r[2]};say(b,'Запускаю фабрикатор')}b.think=0;break;
  case'ammo':{const C=t.d.cont.items;while(C.length<t.d.cont.n){const a=takeOne(b,'ammo');if(!a)break;C.push(a)}b.think=0;break}
  case'nav':if(S.helm)break;if(ok(t.d)&&!S.capOff&&!S.sub.hold)S.sub.auto=true;if(S.t-S.sub.ping>8&&ok(t.d))doPing();if(ok(t.d)&&zapNeed()&&S.t>(S.sub.zapT||0)&&S.D.bat.charge>=20){if(hullZap()!==false){say(b,'Разряд по корпусу!');radio(b,zapWhy()+' Даю разряд по корпусу — держитесь!','zapr',15)}}break;
  case'opendoor':{const d=t.d;b.face=Math.sign((d.x+.5)*T-b.x)||b.face;if(!d.open&&setDoor(d,true)){say(b,'Открыл!')}b.openReq=null;b.think=0;break}
  case'zap':b.face=Math.sign(t.d.px-b.x)||b.face;if(ok(t.d)&&zapNeed()&&S.t>(S.sub.zapT||0)){if(hullZap()!==false){say(b,'Разряд по корпусу!');radio(b,zapWhy()+' Даю разряд по корпусу — держитесь!','zapr',15)}}b.think=0;break;
  case'junk':{const i=S.items.indexOf(t.fl);if(i>=0&&give(b,t.fl.it)){S.items.splice(i,1);sfx('pick')}b.think=0;break}
  case'trashput':{if(t.who!==b){b.think=0;break}const C=t.d.cont;b.face=Math.sign(t.d.px-b.x)||b.face;for(const a of[b.belt,b.bag])for(let i=0;i<a.length;i++){const q=a[i];if(q&&TRASH_K.includes(q.k)&&C.items.length<C.n){C.items.push(q);a[i]=null}}sfx('click');b.think=0;break}
  case'dis':{const F=t.d,C=t.tr.cont.items;b.face=Math.sign(F.px-b.x)||b.face;if(!F.job&&ok(F)){const i=C.findIndex(q=>DIS[q.k]);if(i>=0){const q=C[i];if(q.n>1)q.n--;else C.splice(i,1);const r=DIS[q.k];F.job={k:q.k,n:1,t:0,T:r.t,out:r.out};say(b,'Разберу '+IT[q.k].s.toLowerCase()+' на материалы')}}b.think=0;break}
  case'tur':S.turs[t.ti].man=b;break;
  case'reac':if(S.P.role!=='eng')S.sub.autoR=true;break;
  case'hvret':if(typeof hvRet==='function')hvRet(b,t);b.think=0;break
  case'drain':{const l=S.locks.find(q=>q.r===b.room);if(!l?.dev){b.think=0;break}
   if(l.od.open)setDoor(l.od,false);
   l.dev.drain=!l.od.open&&S.rs[l.r].w>ROOMS[l.r].vol*.12;
   if(!l.dev.drain)b.think=0;break}
 }
}
function doTake(b,tk,wearIt){
 if(tk.fl){const i=S.items.indexOf(tk.fl);if(i>=0&&give(b,tk.fl.it))S.items.splice(i,1)}
 else{const C=tk.d.cont.items,i=C.findIndex(t=>t.k===tk.k&&usable(t)&&(!tk.hv||t.hv));if(i>=0){const it=C[i];if(IT[it.k].st&&it.n>1){const one=mk(it.k,Math.min(it.n,2));it.n-=one.n;if(give(b,one)===false)it.n+=one.n}else if(give(b,it))C.splice(i,1)}}
 if(wearIt&&!b.suit&&toHand(b,'suit'))wear(b,b.hand);
}
function go(b,r,x,near){
 if(b.room!==r){navTo(b,r);return false}
 const fl=ROOMS[r].floor;
 if(b.climb&&(b.y>fl+.5||b.y<fl-3)){b.inp.my=Math.sign(fl-b.y);return false}
 const dx=x-b.x;if(b.swim){const sy=Math.min(fl-2,Math.max(ROOMS[r].top+44,surfAt(r,b.x)+40));b.inp.my=clamp(((Math.abs(dx)>near||b.suit?fl-2:sy)-b.y)/40,-1,1);if(!b.suit&&b.ox<60)b.inp.my=clamp((sy-b.y)/30,-1,1)}
 if(Math.abs(dx)>near){b.inp.mx=Math.sign(dx)*(Math.abs(dx)>40?1:.55);return false}
 return true}
function navTo(b,target){
 const p=bfs(b.room,target,b);if(!p||!p.length)return;const e=p[0].d,next=p[0].to;
 if(e.v){const dx=(e.x+.5)*T;
  if(!e.open){if(Math.abs(b.x-dx)<36){if(setDoor(e,true))b.dclose={d:e,from:b.room,t:S.t}}else b.inp.mx=Math.sign(dx-b.x)}
  else b.inp.mx=ROOMS[next].x0>ROOMS[b.room].x0?1:-1;
  if(b.swim){const sy=Math.max(ROOMS[b.room].top+44,surfAt(b.room,b.x)+40);b.inp.my=clamp(((b.suit?(e.y1+1)*T-6:Math.min((e.y1+1)*T-6,sy))-b.y)/30,-1,1)}
  {const f2=ROOMS[b.room].floor;if(b.climb&&(b.y>f2+.5||b.y<f2-3)){b.inp.mx=0;b.inp.my=Math.sign(f2-b.y)}}}
 else{const down=ROOMS[next].y0>ROOMS[b.room].y0,hy=(e.y0+.5)*T;
  const hx=(e.x+.5)*T;if(Math.abs(b.x-hx)>5&&!b.climb){b.inp.mx=Math.sign(hx-b.x)*(Math.abs(b.x-hx)>20?1:.4);if(b.swim)b.inp.my=clamp((hy-(b.y-20))/40,-1,1)}
  else{if(!e.open&&Math.abs(b.y-20-hy)<60){if(setDoor(e,true))b.dclose={d:e,from:b.room,t:S.t}}b.inp.my=down?1:-1}}
}
/* выход наружу */
const RX0=-8,RY0=-26;let RY1=GH*T+26,RPH=RY1-RY0,RX1=(GW-1)*T+22,RPW=RX1-RX0,RP=2*(RPW+RPH);
function botsLen(){RX1=(GW-1)*T+22;RPW=RX1-RX0;RY1=GH*T+26;RPH=RY1-RY0;RP=2*(RPW+RPH)}
function toS(x,y){x=clamp(x,RX0,RX1);y=clamp(y,RY0,RY1);const d=[y-RY0,RX1-x,RY1-y,x-RX0],m=Math.min(...d),q=d.indexOf(m);
 return q===0?x-RX0:q===1?RPW+(y-RY0):q===2?RPW+RPH+(RX1-x):2*RPW+RPH+(RY1-y)}
function fromS(s){s=((s%RP)+RP)%RP;if(s<RPW)return[RX0+s,RY0];s-=RPW;if(s<RPH)return[RX1,RY0+s];s-=RPH;if(s<RPW)return[RX1-s,RY1];s-=RPW;return[RX0,RY1-s]}
function steerOut(b,tx,ty){const bx=b.x,by=b.y-20;if(S.shape){const [x,y]=swimRoute(b,tx,ty);b.inp.mx=clamp((x-bx)/20,-1,1);b.inp.my=clamp((y-by)/20,-1,1);return}if(hyp(tx-bx,ty-by)<70){b.inp.mx=clamp((tx-bx)/20,-1,1);b.inp.my=clamp((ty-by)/20,-1,1);return}
 const sb=toS(bx,by),st=toS(tx,ty);let ds=st-sb;if(ds>RP/2)ds-=RP;if(ds<-RP/2)ds+=RP;const[px,py]=fromS(sb+Math.sign(ds)*Math.min(Math.abs(ds),70));
 b.inp.mx=clamp((px-bx)/25,-1,1);b.inp.my=clamp((py-by)/25,-1,1)}
// Выбираем доступный выход с учётом пути внутри и места ремонта.
function botLock(b,h){
 let best=null,cost=Infinity;
 for(const l of S.locks){
  if(!l.dev||!l.id||l.id.broken||l.dev.cond<=0||!powered(l.dev))continue;
  const p=bfs(b.room,l.r,b);if(!p)continue;
  const d=l.od,c=p.length*4+Math.abs(d.x-h.x)+Math.abs(d.y0+1-h.y);
  if(c<cost){best=l;cost=c}
 }
 return best
}
function botReturn(b){
 if(!b.out){b.think=0;return}
 const [x,y,l,left]=lockAnc(b);
 if(Math.abs(b.x-x)<45&&Math.abs(b.y-20-y)<18){
  if(!l.od.open&&!l.id?.open)setDoor(l.od,true);
  b.inp.mx=left?1:-1;b.inp.my=clamp((y-b.y+20)/18,-1,1)
 }else steerOut(b,x,y)
}
function exExec(b,h){
 if(!b.suit){const p=fetchPlan(b,'suit');if(p&&go(b,p.r,p.x,16))doTake(b,p.take,1);return}
 if(!b.out){
  const l=botLock(b,h);if(!l){b.think=0;return}
  if(b.room!==l.r){navTo(b,l.r);return}
  const r=ROOMS[l.r],dir=l.od.x<r.x0?-1:1;
  if(l.id.open){if(setDoor(l.id,false))b.dclose=null;else b.inp.mx=Math.sign(r.cx-b.x);return}
  l.dev.drain=false;
  if(!l.od.open&&Math.abs(b.x-(l.od.x+.5)*T)<48){setDoor(l.od,true);say(b,'Выхожу наружу')}
  b.inp.mx=dir;b.inp.my=clamp(((l.od.y0+1)*T+30-b.y)/24,-1,1);return
 }
 const tx=(h.x+.5)*T+h.nx*26,ty=(h.y+.5)*T+h.ny*30;steerOut(b,tx,ty);
 if(hyp(tx-b.x,ty-(b.y-20))<40){toHand(b,'weld');b.act=true}}

/* ===== разговоры экипажа ===== */
const CHAT=[
 ['Как думаешь, дойдём до станции?','Дойдём. Если корпус выдержит.'],['Слышал этот скрежет?','Это корпус. Наверное…'],['Опять пахнет гарью.','Проверь щиты, не дай бог замкнёт.'],
 ['Кто последний брал сварку?','Не я! Она в шкафу была.'],['Сколько нам ещё?','Спроси капитана, он на сонаре.'],['Я бы сейчас поспал часов двенадцать.','Отоспишься на станции.'],
 ['Тихо сегодня…','Не накаркай.'],['Вода холодная, как лёд.','На такой глубине другой не бывает.'],['Видел, какая тварь была на сонаре?','Лучше бы не видел.'],
 ['Реактор гудит иначе.','Это нормально, нагрузка выросла.'],['Держись рядом, если что.','Договорились.'],['У нас есть кофе?','Только сухпай и надежда.'],
 ['Как рука?','Жить буду.'],['Ты слышишь стук по корпусу?','Это давление. Наверное.'],['После рейса — премия.','Если доплывём целыми.'],['Проверь баллон перед выходом.','Уже проверил, полный.']];
const REACT={breach:['Пробоина!','Течь! Течь!','Вода идёт!','Корпус пробит!'],fire:['Пожар!','Горим!','Огонь! Где огнетушитель?'],mon:['Тварь внутри!','Оно здесь!','К оружию!'],dark:['Свет погас!','Ничего не вижу!'],leviathan:['Оно огромное…','Держитесь!']};
let chatT=8,chatQ=[];
function shout(room,kind){const c=S.crew.filter(q=>q.bot&&!q.dead&&!q.uncon&&!q.out&&q.room===room);if(c.length){const b=pick(c);if(b.sayT<=0)say(b,pick(REACT[kind]))}}
function chatter(dt){chatT-=dt;for(const q of chatQ)q.t-=dt;const rd=chatQ.filter(q=>q.t<=0);chatQ=chatQ.filter(q=>q.t>0);for(const q of rd)if(!q.b.dead&&!q.b.uncon)say(q.b,q.s);
 if(chatT>0)return;chatT=rnd(9,18);const idle=S.crew.filter(c=>c.bot&&!c.dead&&!c.uncon&&!c.out&&c.sayT<=0&&(!c.task||['reac','medpost','secpost','tur','nav','hold','follow','idle','roam'].includes(c.task.t)));
 for(const a of idle){const b=idle.find(o=>o!==a&&o.room===a.room&&Math.abs(o.x-a.x)<160);if(b){const p=pick(CHAT);say(a,p[0]);a.face=Math.sign(b.x-a.x)||a.face;chatQ.push({b,s:p[1],t:2.4});return}}}

/* ===== заключённые ===== */
// цели беглеца: саботаж прибора или захват рубки (нужна карта охраны — отбирает у вырубленного охранника)
// путь беглеца: проходит открытые двери, запертые — ломает
function prisonGo(b,target,dt){if(b.y>ROOMS[b.room].floor+1&&!b.swim){b.inp.my=-1;b.inp.mx=0;return}const p=bfs(b.room,target,b);if(p&&p.length){navTo(b,target);return}const p2=bfs(b.room,target);if(!p2||!p2.length)return;const e=p2[0].d;
 if(e.open||e.broken){navTo(b,p2[0].to);return}const ex=(e.x+.5)*T;if(Math.abs(b.x-ex)>(e.v?28:8)){b.inp.mx=Math.sign(ex-b.x);return}b.face=Math.sign(ex-b.x)||b.face;
 if(!e.v&&ROOMS[p2[0].to].y0<ROOMS[b.room].y0)b.inp.my=-1;if(b.cd<=0){b.cd=.5;b.punch=.2;e.hp=Math.max(0,e.hp-5);sfx('clang',.35);if(e.hp<=0){e.broken=true;e.open=true;toast('Беглец выломал запертую дверь!')}}b.cd-=dt}
function prisonerGoal(b,dt){
 // драка с тем, кто рядом, — как и раньше, в общем коде ниже; здесь только цели
 if(b.goal==='sab'){let d=b.sabD;if(!d||d.cond<15){const L=S.dev.filter(q=>['reactor','engine','o2','bilge','balA','balB','pump'].includes(q.k)&&q.cond>15);if(!L.length){b.goal='flee';return false}d=b.sabD=pick(L)}
  if(S.crew.some(c=>!c.pris&&!c.dead&&!c.out&&c.room===b.room&&Math.abs(c.x-b.x)<220))return false;
  if(b.room!==d.r){prisonGo(b,d.r,dt);return true}if(Math.abs(b.x-d.px)>16){b.inp.mx=Math.sign(d.px-b.x);return true}
  b.face=Math.sign(d.px-b.x)||1;if(b.cd<=0){b.cd=.6;b.punch=.2;d.cond=Math.max(0,d.cond-6);sfx('clang',.4);spark(b,d.px,d.py-20,'#ffd36b');radio(null,'Саботаж: ломают «'+DN[d.k]+'»!','sab'+d.k,25)}b.cd-=dt;return true}
 if(b.goal==='bridge'){const key=allInv(b).some(t=>t&&(t.k==='card_sec'||t.k==='card_cap'));
  if(!key){const g=S.crew.find(c=>!c.pris&&!c.dead&&allInv(c).some(t=>t&&(t.k==='card_sec'||t.k==='card_cap')));if(!g){b.goal='flee';return false}
   if(g.uncon||g.dead){if(b.room!==g.room){prisonGo(b,g.room,dt);return true}if(Math.abs(b.x-g.x)>18){b.inp.mx=Math.sign(g.x-b.x);return true}
    for(const a of[g.belt,g.bag]){const i=a.findIndex(t=>t&&(t.k==='card_sec'||t.k==='card_cap'));if(i>=0){const k=a[i];a[i]=null;give(b,k);say(b,'Карта моя!');radio(null,'Заключённый забрал ключ-карту у '+g.name+'!','pcard',30);break}}return true}
   if(b.room!==g.room){prisonGo(b,g.room,dt);return true}return false}
  if(b.room!==RI.bridge){prisonGo(b,RI.bridge,dt);return true}
  if(!S.hijack){S.hijack=b.id;for(const d of S.doors)if(d.a===RI.bridge||d.b===RI.bridge){d.open=false;d.lock='pris';d.hp=Math.max(d.hp,100)}toast('Заключённый захватил рубку и заперся! Резак или карта капитана');radio(null,'Рубка захвачена! Управление потеряно','hij',60);sfx('slam')}
  if(Math.random()<dt*.05)say(b,pick(['Теперь я капитан!','Не подходите!','Курс — на поверхность!']));
  if(S.crew.some(c=>!c.pris&&!c.dead&&!c.out&&c.room===RI.bridge&&Math.abs(c.x-b.x)<220))return false;const nv=S.D.nav;if(Math.abs(b.x-nv.px)>20)b.inp.mx=Math.sign(nv.px-b.x);return true}
 return false}
function prisoner(b,dt){b.inp.mx=b.inp.my=0;b.act=false;b.sayT-=0;if(b.gone)return;
 if(b.pst==='cell'){if(b.room!==RI.cell){b.escort=true;go(b,RI.cell,ROOMS[RI.cell].cx,30);return}b.escort=false;
  {const H=S.doors.find(d=>!d.v&&d.x===55&&d.y0===10);if((H.open||H.broken)&&Math.random()<dt*.4){b.pst='esc';b.goal=null;say(b,'Люк открыт! Бежим!');radio(null,'Люк тюрьмы открыт — заключённые выходят!','pesc',15);return}
   const dmg=floodFrac()>.12||S.hull.some(h=>h.room===RI.cell&&h.hp<60);if(dmg)S.riotT-=dt*1.5;
   if(b.bang>0){b.bang-=dt;b.inp.mx=Math.sign((H.x+.5)*T-b.x)*(Math.abs((H.x+.5)*T-b.x)>10?1:0);b.face=1;if(Math.abs((H.x+.5)*T-b.x)<14&&b.cd<=0){b.cd=.55;b.punch=.2;sfx('clang',.35);H.knock=S.t}b.cd-=dt;return}
   if(Math.random()<dt*(dmg?.06:.015)){b.bang=rnd(3,6);say(b,pick(['Откройте!','Выпустите нас!','Тонем же!']));radio(null,'Заключённые стучат в люк тюрьмы','pbang',40)}}
  if(!b.tx||Math.abs(b.x-b.tx)<6){if(Math.random()<dt*.3)b.tx=rnd(ROOMS[RI.cell].L+14,ROOMS[RI.cell].R-14)}else b.inp.mx=Math.sign(b.tx-b.x)*.5;
  S.riotT-=dt/Math.max(1,S.crew.filter(q=>q.pris&&!q.dead).length);if(S.riotT<=0){S.riotT=rnd(80,150);if(Math.random()<.55){b.pst='riot';say(b,pick(['Хватит! Мы уходим!','Ломаем люк!','Свободу!']));toast('Бунт в тюрьме! Заключённый ломает люк','riot');sfx('alarm')}}
  if(Math.random()<dt*.03)say(b,pick(['Выпустите меня!','Я невиновен…','Скоро вы все пожалеете.','Есть закурить?']));return}
 if(b.pst==='riot'){const h=S.doors.find(d=>!d.v&&d.x===55&&d.y0===10);if(h.open||h.broken){b.pst='esc';return}const hx=(h.x+.5)*T;if(Math.abs(b.x-hx)>8){b.inp.mx=Math.sign(hx-b.x)}else{b.inp.my=-1;if(b.cd<=0){b.cd=.5;h.hp=Math.max(0,h.hp-4);burst(S.pl,hx,(h.y0+1)*T+4,'#ffd36b',4,70);if(h.hp<=0){h.broken=true;h.open=true;b.pst='esc';toast('Заключённый выломал люк тюрьмы!');sfx('boom')}}}b.cd-=dt;
  if(b.will<=60){b.pst='cell'}return}
 if(b.pst==='sur'){b.escort=true;if(b.room===RI.cell){b.pst='cell';b.will=100;b.escort=false;say(b,'Ладно, ладно…');return}go(b,RI.cell,ROOMS[RI.cell].cx,30);return}
 if(b.pst==='esc'){if((b.will||100)<=0){b.pst='sur';say(b,'Сдаюсь! Не бейте!');toast('Беглец сдался и возвращается в камеру');return}
  if(!b.goal){const r=Math.random();b.goal=r<.45?'flee':r<.75?'sab':'bridge';radio(null,b.goal==='bridge'?'Заключённый рвётся к рубке!':b.goal==='sab'?'Заключённый на свободе — может устроить саботаж!':'Заключённый бежит к шлюзу!','pg'+b.id,20)}
  if(b.goal!=='flee'&&prisonerGoal(b,dt))return;
  let tg=null,bd=220;for(const c of S.crew)if(!c.pris&&!c.dead&&!c.out&&c.room===b.room){const d=Math.abs(c.x-b.x);if(d<bd){bd=d;tg=c}}
  if(tg){b.face=Math.sign(tg.x-b.x)||1;if(bd>26)b.inp.mx=b.face;else if(b.cd<=0){b.cd=1;b.punch=.2;hurt(tg,7,{kind:'bite',bleed:.2});sfxC('hit',b);if(Math.random()<.3)say(b,pick(['Прочь!','С дороги!']))}b.cd-=dt;return}
  const exit=S.locks.find(l=>b.room===l.r);
  if(exit){const OD=exit.od;b.inp.mx=OD.x<ROOMS[b.room].x0?-1:1;if(Math.abs(b.x-(OD.x+.5)*T)<42)setDoor(OD,true);
   if(b.out||Math.abs(b.x-(OD.x+.5)*T)<5){b.gone=true;b.dead=true;b.hp=0;toast('Заключённый сбежал через шлюз!')}return}
  prisonGo(b,S.locks[0].r,dt)}}
