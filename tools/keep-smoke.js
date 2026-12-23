// Вещи не пропадают и не размножаются между рейсами (js/keep.js). Запуск: node tools/keep-smoke.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const url='file://'+path.resolve(__dirname,'..','index.html'),b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1280,height:720}}),p=await ctx.newPage();
 let bad=0,n=0;const errs=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,t,x)=>{n++;if(!c){bad++;console.log('ОШИБКА: '+t,x===undefined?'':JSON.stringify(x))}};
 const boot=async()=>{await p.goto(url);await p.waitForTimeout(400)};
 const cnt=()=>p.evaluate(()=>{const o={};for(const i of hAll())o[i.k]=(o[i.k]||0)+(i.n||1);return o});
 const sail=()=>p.evaluate(()=>{SAVE.tut=-1;RUN=routeOf(nextNodes()[0]);undock();S.mons=[];S.evT=1e9});
 const land=async(win=true)=>{await p.evaluate(w=>end(w,'проверка'),win);await p.waitForTimeout(1300)};
 await boot();await p.click('#newc');await p.click('[data-r=mech]');await p.click('#go');await p.waitForTimeout(500);
 const base=await cnt();await sail();
 // положить метки: сумка, рука, шкаф, пол, добыча, груз
 await p.evaluate(()=>{const P=S.P;P.bag[5]=mk('implant');P.bag[6]=mk('water',2);P.gear.h=mk('helmet');P.belt[3]=mk('stim');S.dev.find(d=>d.k==='dive').cont.items.push(mk('hullkit'));S.items.push({it:mk('cutter'),x:P.x,y:ROOMS[P.room].floor,vx:0,vy:0},{it:mk('valu'),x:P.x,y:ROOMS[P.room].floor,vx:0,vy:0});P.bag[7]=mk('crate')});
 await land();
 let r=await p.evaluate(()=>({docked:S.docked,bag:S.P.bag.map(i=>i&&i.k),belt:S.P.belt.map(i=>i&&i.k),h:S.P.gear.h&&S.P.gear.h.k,dive:S.dev.find(d=>d.k==='dive').cont.items.map(i=>i.k),floor:S.items.map(i=>i.it.k),goods:SAVE.goods}));
 ok(r.docked&&r.bag[5]==='implant'&&r.bag[6]==='water','сумка игрока',r);ok(r.belt[0]==='weld'&&r.belt[3]==='stim','пояс',r.belt);ok(r.h==='helmet','шлем',r.h);ok(r.dive.includes('hullkit'),'шкаф',r.dive);ok(r.floor.includes('cutter'),'пол',r.floor);
 ok(r.goods.filter(k=>k==='valu').length===1&&!r.floor.includes('valu'),'ценности ушли в скупку один раз',r.goods);ok(r.bag[7]===null,'груз задания сдан',r.bag);
 // покупка и перекладывание у причала, потом перезагрузка страницы
 await p.evaluate(()=>{SAVE.stock.push('oxy');dockSync('pay');store();S.P.bag[4]=mk('adr',2);holdStore()});await boot();await p.click('#cont');await p.waitForTimeout(500);
 r=await p.evaluate(()=>({cargo:S.dev.find(d=>d.k==='cargo').cont.items.map(i=>i.k),bag:S.P.bag.map(i=>i&&i.k)}));ok(r.cargo.includes('oxy'),'покупка пережила перезагрузку',r);ok(r.bag[4]==='adr'&&r.bag[5]==='implant','сумка пережила перезагрузку',r.bag);
 const c0=await cnt();await boot();await p.click('#cont');await p.waitForTimeout(400);ok(JSON.stringify(c0)===JSON.stringify(await cnt()),'перезагрузка не меняет счёт',[c0,await cnt()]);
 // пять рейсов подряд: ни копий, ни убыли ниже запаса; расход пополняется
 for(let k=0;k<5;k++){await sail();await p.evaluate(()=>{S.dev.filter(d=>d.k==='turret').forEach(d=>d.cont.items=[]);const R=S.dev.find(d=>d.k==='reactor');R.cont.items.forEach(i=>i.v=3);const m=S.crew.find(c=>c.bot&&c.role==='med');m.belt[1]=null});await land()}
 const c1=await cnt(),diff={};for(const k of new Set([...Object.keys(c0),...Object.keys(c1)]))if(!['ration','can','meal','water','bread','flask'].includes(k)&&(c0[k]||0)!==(c1[k]||0))diff[k]=[c0[k]||0,c1[k]||0];
 ok(!Object.keys(diff).length,'счёт после пяти рейсов',diff);for(const k in base)if(!['ration','can','meal','water','bread','flask'].includes(k))ok((c1[k]||0)>=base[k],'не меньше заводского: '+k,[base[k],c1[k]]);
 r=await p.evaluate(()=>({rods:S.dev.find(d=>d.k==='reactor').cont.items.map(i=>i.v),tur:S.dev.filter(d=>d.k==='turret').map(d=>d.cont.items.length),med:S.crew.find(c=>c.bot&&c.role==='med').belt.map(i=>i&&i.k)}));
 ok(r.rods.length===2&&r.rods.every(v=>v>65),'стержни',r.rods);ok(r.tur.every(v=>v>0),'снаряды у пушек',r.tur);ok(r.med.includes('band')&&r.med.includes('med'),'набор медика',r.med);
 // гибель бота: его вещи на борту; провал рейса: сумка цела
 await sail();await p.evaluate(()=>{const c=S.crew.find(c=>c.bot&&c.role==='eng');c.bag[2]=mk('hullkit');c.dead=true;c.hp=0});await land(false);
 r=await p.evaluate(()=>({kit:hCount(hAll(),'hullkit'),bag:S.P.bag.map(i=>i&&i.k),eng:S.crew.filter(c=>c.role==='eng').length}));ok(r.kit===2,'вещи погибшего на борту',r);ok(r.bag[5]==='implant','сумка после провала',r.bag);
 // перестройка: шкафа для водолазов больше нет
 r=await p.evaluate(()=>{const f=window.shipStock,k=hCount(hAll(),'hullkit');holdSnap();SAVE.hold.dev.push(['locker',99,[mk('implant')]]);S.holdOf=null;newGame({dock:true});return[k,hCount(hAll(),'hullkit'),hCount(hAll(),'implant')]});ok(r[0]===r[1]&&r[2]===2,'вещи из убранного шкафа переложены',r);
 // чужое сохранение (облако) не перетирается; новая кампания чистая
 r=await p.evaluate(()=>{const t=localStorage.getItem(SKEY),o=JSON.parse(t);o.money=777;const z=JSON.stringify(o);localStorage.setItem(SKEY,z);S.P.bag[1]=mk('oxy');holdStore();return localStorage.getItem(SKEY)===z});ok(r,'чужое сохранение цело');
 await boot();await p.click('#newc');await p.click('[data-r=mech]');await p.click('#go');await p.click('#go').catch(()=>{});await p.waitForTimeout(500);r=await p.evaluate(()=>[S.P.bag.filter(Boolean).length,hCount(hAll(),'implant')]);ok(r[0]===0&&r[1]===0,'новая кампания чистая',r);
 ok(!errs.length,'ошибки страницы',errs);await b.close();console.log(bad?'ОШИБОК: '+bad+' из '+n:n+' OK');process.exit(bad?1:0)})();
