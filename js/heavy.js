/* v150: тяжёлый скафандр — как силовая броня. Это обычный «suit» с меткой hv:1.
   Держит удары втрое лучше обычного, почти не сносится струёй из пробоины, но медленный.
   Баллон тот же — воздуха больше не становится. Наоборот: в покое расход ×1.15, а под
   нагрузкой (идёшь, плывёшь, лезешь, работаешь инструментом) — до ×1.8. Тяжесть ложится
   и на человека: быстрее голод, жажда и усталость. */
function heavy(c){return !!(c&&c.suit&&c.suit.hv)}
// нагрузка 0…1: движение, лестница, работа руками
function hvLoad(c){if(!heavy(c))return 0;const v=Math.min(1,Math.hypot(c.vx||0,c.vy||0)/60);return Math.min(1,v*.7+(c.act?.6:0)+(c.climb?.4:0))}
function hvAirK(c){return heavy(c)?1.15+.65*hvLoad(c):1}
function hvNeedK(c){return heavy(c)?1.25+.5*hvLoad(c):1}
/* v152: охрана сама надевает тяжёлый скафандр, когда внутри лодки тварь (или клешня взломщика),
   и через 40 с после того, как угроза ушла, вешает его обратно в свой шкаф. Скафандр один —
   его берёт ближайший свободный охранник. */
function hvThreat(){return S.inside.some(m=>m.hp>0&&!m.rm&&!m.gone)}
function hvHome(){return S.dev.find(d=>d.cont&&d.k==='locker'&&d.cont.items.some(q=>q.k==='suit'&&(q.arm||q.hv)))||S.dev.find(d=>d.cont&&d.k==='locker'&&d.r===18)}
function hvGuard(b){if(b.role!=='sec'||b.out||b.pris||b.uncon)return null;
 if(hvThreat())S.hvT=S.t;
 const on=S.t-(S.hvT??-1e9)<40;
 if(on&&!b.suit){if(S.crew.some(c=>c!==b&&!c.dead&&heavy(c)))return null;
  if(S.crew.some(c=>c!==b&&!c.dead&&c.task&&c.task.id&&String(c.task.id).startsWith('ghv')))return null;
  let best=null,bd=1e9;for(const d of S.dev){if(!d.cont)continue;if(!d.cont.items.some(q=>q.k==='suit'&&q.hv))continue;const p=bfs(b.room,d.r,b);if(p&&p.length<bd){bd=p.length;best=d}}
  if(!best)return null;radio(b,'Тварь на борту — надеваю тяжёлый скафандр!','hvon',30);
  return{t:'get',id:'ghv'+b.id,r:best.r,x:best.px,take:{d:best,k:'suit',hv:1},wear:1,txt:'Надеваю тяжёлый скафандр'}}
 if(!on&&heavy(b)&&!hvThreat()){const d=hvHome();if(!d||d.cont.items.length>=d.cont.n||!bfs(b.room,d.r,b))return null;
  return{t:'hvret',id:'hvr'+b.id,r:d.r,x:d.px,d,txt:'Сдаю тяжёлый скафандр'}}
 return null}
function hvRet(b,t){const d=t.d;if(!heavy(b)||d.cont.items.length>=d.cont.n)return;d.cont.items.push(b.suit);b.suit=null;say(b,'Скафандр на месте')}
