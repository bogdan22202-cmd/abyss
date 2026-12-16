'use strict';
/* ===== койки, отдых и сон; потребности, которые можно выключить =====
   SAVE.need {food,water,sleep}: что включено в этой кампании. Без записи — голод и жажда есть, сна нет.
   Койки: заводские (нарисованы в отсеках) и поставленные в конструкторе (декор «Койка», «Медицинская койка»).
   c.bed — на какой койке лежит человек; c.sleep — бодрость 0…100 (100 — выспался). */
const NEEDS=[['food','🍖','Голод','Сытость падает — нужно есть'],['water','💧','Жажда','Вода кончается — нужно пить'],['sleep','😴','Сон','Бодрость падает — нужно спать на койке']];
function needOn(k){const n=typeof SAVE!=='undefined'&&SAVE&&SAVE.need;return n?!!n[k]:k!=='sleep'}
// где стоят койки: заводские по рисунку отсека и свои из конструктора
function bedList(){if(S.beds&&S.beds.ver===S.bedsVer)return S.beds;const L=[],D=typeof shipD==='function'?shipD():null;
 ROOMS.forEach((r,i)=>{if(r.bal||(typeof propsOff==='function'&&propsOff(i)))return;const si=typeof roomSi==='function'?roomSi(i):i,x0=r.L;
  if(si===1){L.push({r:i,x:x0+4*T,w:2*T},{r:i,x:x0+6.3*T,w:2*T})}
  else if(si===18)L.push({r:i,x:r.R-1.2*T,w:2*T});
  else if(si===9)L.push({r:i,x:x0+6+1.47*T,w:2.95*T,med:1})});
 ((D&&D.dc)||[]).forEach(q=>{const r=ROOMS[q[1]];if(!r||r.bal)return;if(q[0]==='bunk')L.push({r:q[1],x:q[2],w:48});else if(q[0]==='medcot')L.push({r:q[1],x:q[2],w:70,med:1})});
 L.ver=S.bedsVer;S.beds=L;return L}
function bedBusy(b,me){return S.crew.some(c=>c!==me&&!c.dead&&c.bed===b)}
function bedNear(c){if(c.out||c.dead)return null;let best=null,bd=40;for(const b of bedList()){if(b.r!==c.room||bedBusy(b,c))continue;const d=Math.abs(c.x-b.x)-b.w/2;if(d<bd){bd=d;best=b}}return best}
function bedLie(c,b){if(!b||bedBusy(b,c))return false;if(c.climb||c.swim)return false;c.bed=b;c.x=b.x;c.vx=c.vy=0;c.act=false;
 if(!c.bot)toast(b.med?'Лёг на медицинскую койку: здоровье и кровь восстанавливаются быстрее':'Лёг отдохнуть: здоровье понемногу восстанавливается'+(needOn('sleep')?', сон возвращает бодрость':'')+'. Встать — двинься или «Встать»');return true}
function bedUp(c){if(!c.bed)return;c.bed=null;c.y=ROOMS[c.room].floor;if(!c.bot)toast('Встал с койки','bedup')}
// каждый кадр, для каждого живого человека
function restTick(c,dt){
 if(needOn('sleep')&&!S.docked&&!c.dead){if(c.sleep===undefined)c.sleep=100;if(!c.bed)c.sleep=Math.max(0,c.sleep-dt/30*(typeof hvNeedK==='function'?hvNeedK(c):1));
  if(!c.bot&&!c.bed){if(c.sleep<=0)toast('Ты засыпаешь на ходу: руки не слушаются. Найди койку и ляг','slp0');else if(c.sleep<20)toast('Клонит в сон — ляг на койку (кубрик)','slp1')}}
 else if(c.sleep===undefined||!needOn('sleep'))c.sleep=100;
 const b=c.bed;if(!b)return;
 if(c.uncon||c.dragBy||c.clawBy||c.out||c.room!==b.r||ROOMS[b.r].bal||S.rs[b.r].w>ROOMS[b.r].ht*.25||S.rs[b.r].fire>.15){c.bed=null;return}
 // кто двинулся или нажал «действие» — встаёт
 if(Math.abs(c.inp.mx)>.35||Math.abs(c.inp.my)>.5||c.act){bedUp(c);return}
 c.x=b.x;c.y=ROOMS[b.r].floor;c.vx=c.vy=0;
 const a=c.aff,k=b.med?1:.45;
 if(c.ox>40&&c.hp<100)c.hp=Math.min(100,c.hp+(b.med?1.2:.35)*dt);
 a.blood=Math.min(100,a.blood+(b.med?.35:.12)*dt);a.conc=Math.max(0,(a.conc||0)-1.5*k*dt);a.cold=Math.max(0,(a.cold||0)-2*k*dt);if(b.med)a.pois=Math.max(0,(a.pois||0)-.4*dt);
 if(needOn('sleep'))c.sleep=Math.min(100,c.sleep+(b.med?.8:1.2)*dt);
 if(Math.random()<dt*.7&&needOn('sleep')&&c.sleep<97)S.pl.push({x:c.x+rnd(-6,6),y:c.y-30,vx:rnd(4,10),vy:-rnd(10,16),l:1.6,c:'rgba(207,232,255,.6)',s:2.2,smoke:1})}
// недосып: руки и ноги медленнее
function sleepK(c){return needOn('sleep')&&c&&c.sleep!==undefined&&c.sleep<10?.75:1}
// бот: ляжет, если хочет спать и вокруг спокойно, или если ранен и делать нечего
function botRest(b){if(b.out)return null;const calm=!S.inside.length&&!S.mons.some(m=>m.st!=='leave'&&m.hp>0&&hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY)<1200)&&!ROOMS.some((r,i)=>!r.bal&&(S.rs[i].fire>.1||S.rs[i].w>r.ht*.2));
 const tired=needOn('sleep')&&b.sleep!==undefined&&(b.sleep<6||b.sleep<25&&calm||b.bed&&b.sleep<95&&calm);
 const hurt=calm&&!S.tasks.some(t=>t.pr>=60)&&(b.hp<55||b.bed&&b.hp<95);
 if(!tired&&!hurt){if(b.bed)bedUp(b);return null}
 let best=b.bed,bd=1e9;if(!best)for(const q of bedList()){if(bedBusy(q,b))continue;const p=bfs(b.room,q.r,b);if(!p)continue;const d=p.length*400+Math.abs(ROOMS[q.r].cx-b.x)+(hurt&&q.med?-500:0);if(d<bd){bd=d;best=q}}
 if(!best)return null;return{t:'bed',id:'bed'+b.id,r:best.r,x:best.x,bed:best,txt:tired?'Иду спать':'Отлежусь немного'}}
// рисунок: человек лежит на койке
function bedPose(c){const b=c.bed;if(!b)return false;X.translate(0,-22);X.rotate(-Math.PI/2*c.face);X.translate(-4*c.face,8);return true}
// выбор потребностей при новой кампании
let NEEDSEL={food:1,water:1,sleep:0},NEEDMORE=false;
function renderNeeds(){const el=$('needs');if(!el)return;const all=NEEDS.every(q=>NEEDSEL[q[0]]);
 el.innerHTML='<button data-nd="all" class="'+(all?'on':'')+'" title="Голод, жажда и сон — всё включено">☠ Выживание'+(all?' ✓':'')+'</button><button data-nd="more" class="more" title="Выбрать по отдельности">⋯</button>'+
  (NEEDMORE?NEEDS.map(q=>'<button data-nd="'+q[0]+'" class="'+(NEEDSEL[q[0]]?'on':'')+'" title="'+q[3]+'">'+q[1]+' '+q[2]+(NEEDSEL[q[0]]?' ✓':'')+'</button>').join(''):'<span class="ndsum">'+NEEDS.filter(q=>NEEDSEL[q[0]]).map(q=>q[1]+' '+q[2].toLowerCase()).join(', ')+'</span>')}
(function(){const row=$('diffs')&&$('diffs').closest('.diffrow');if(!row)return;const r=document.createElement('div');r.className='diffrow needrow';r.innerHTML='<span>Потребности:</span><div id="needs"></div>';row.after(r);
 $('needs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.nd;if(k==='more')NEEDMORE=!NEEDMORE;else if(k==='all'){const all=NEEDS.every(q=>NEEDSEL[q[0]]);NEEDS.forEach(q=>NEEDSEL[q[0]]=all?(q[0]!=='sleep'?1:0):1)}else NEEDSEL[k]=NEEDSEL[k]?0:1;renderNeeds()});renderNeeds()})();
