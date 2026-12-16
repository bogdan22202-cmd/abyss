'use strict';
/* v157: страх и паника экипажа (Claude).
   c.fear — 0…100. Растёт от тварей рядом, огня, дыма, воды по пояс, темноты, ран и гибели товарищей.
   Спадает, когда опасности нет; быстрее — во сне, рядом с товарищами и особенно рядом с капитаном.
   Действие: от 50 руки дрожат — работа медленнее (до −25 % при 100, через skill()).
   Бот при 85+ паникует: бросает дело и 6–10 с бежит в безопасный отсек (или жмётся на месте), потом приходит в себя;
   повторно — не раньше чем через 30 с. Игроком страх не управляет: только виньетка, сердцебиение и дрожь в работе.
   Смелость по ролям: охрана .55, капитан .65, стрелок .8, остальные 1; тяжёлый скафандр ×.7; опыт боя −6 %/★. */
const FEAR_BRAVE={sec:.55,cap:.65,gun:.8};
const FEAR_SAY=['Я не могу! Я не могу!','Бежим отсюда!','Мы все здесь умрём!','Не хочу умирать!','Выпустите меня!'];
const FEAR_CALM=['Спокойно, работаем!','Держимся, ребята!','Без паники! Всё под контролем.','Дышим ровно. Мы справимся.'];
function fearBrave(c){let k=FEAR_BRAVE[c.role]||1;if(c.suit&&c.suit.hv)k*=.7;if(typeof lvOf==='function')k*=1-.06*lvOf(c,'f');return k}
function fearCapIn(c){return S.crew.find(q=>q!==c&&q.role==='cap'&&!q.dead&&!q.uncon&&!q.out&&!c.out&&q.room===c.room&&!(q.panicT>S.t))}
function fearSrc(c){let s=0;const sub=S.sub;
 const near=S.mons.some(m=>m.st!=='leave'&&m.hp>0&&hyp(m.x-sub.x-SCX,m.y-sub.y-SCY)<900);
 if(c.out){if(S.mons.some(m=>m.st!=='leave'&&m.hp>0&&(()=>{const[wx,wy]=L2W(c.x,c.y);return hyp(m.x-wx,m.y-wy)<600})()))s+=4;return s+(c.hp<35?2:0)}
 const r=c.room,R=ROOMS[r],rs=S.rs[r];if(!R||!rs)return 0;
 if(S.inside.some(m=>m.room===r&&m.hp>0&&m.kind!=='fish'))s+=typeof armed==='function'&&armed(c)?5:10;else if(S.inside.some(m=>m.hp>0&&m.kind!=='fish'))s+=1.5;
 if(rs.fire>.05)s+=6*Math.min(1,rs.fire);
 if(rs.smoke>.4&&!hasMask(c))s+=2;
 if(!R.bal&&lvlT(r)/R.ht>.3&&!c.suit)s+=4;
 if(typeof isDark==='function'&&isDark(r))s+=1.2;
 if(near)s+=.8;
 if(c.hp<35)s+=2;
 return s}
function fearStep(dt){if(!S||!S.crew)return;
 for(const c of S.crew){if(c.dead||c.pris){c.fear=0;continue}if(c.fear===undefined)c.fear=0;
  if(c.uncon){c.fear=Math.max(0,c.fear-3*dt);continue}
  const cap=fearCapIn(c);let src=fearSrc(c)*fearBrave(c);if(cap)src*=.6;
  let calm=src<.5?2.5:.4;
  if(c.bed)calm=6;
  if(!c.out&&S.crew.some(q=>q!==c&&!q.dead&&!q.uncon&&!q.out&&q.room===c.room))calm*=1.3;
  if(cap)calm*=2;
  c.fear=clamp(c.fear+(src-calm)*dt,0,100);
  // капитан-бот подбадривает испуганных в своём отсеке
  if(c.bot&&c.role==='cap'&&!c.out&&!(c.panicT>S.t)&&c.sayT<=0&&S.crew.some(q=>q!==c&&q.bot&&!q.dead&&!q.out&&q.room===c.room&&q.fear>55)&&(!c.calmSay||S.t-c.calmSay>20)){c.calmSay=S.t;say(c,pick(FEAR_CALM))}
  // паника бота
  if(c.bot){if(c.panicT&&S.t>=c.panicT){c.panicT=0;c.fear=Math.min(c.fear,60);if(c.sayT<=0)say(c,pick(['Я… я в порядке','Прошу прощения. Возвращаюсь','Отпустило…']))}
   else if(!c.panicT&&c.fear>=85&&S.t>=(c.panicCd||0)&&!c.out&&!c.bed){c.panicT=S.t+6+Math.random()*4;c.panicCd=c.panicT+30;c.think=0;say(c,pick(FEAR_SAY));
    if(typeof radio==='function')radio(c,'Не выдерживаю… ухожу из «'+ROOMS[c.room].n+'»!','pan'+c.id,40)}}}
 fearView(dt)}
// бот в панике: бросает всё и бежит туда, где нет тварей и огня; некуда — жмётся на месте
function panicTask(b){if(!(b.panicT>S.t)||b.out)return null;const r=b.room;
 const ok=i=>i!==r&&safeRoom(i)&&!(typeof monRoom==='function'&&monRoom(i))&&!S.rs[i].fire;
 const s=nearestRoom(r,ok);if(s>=0)return{t:'panic',id:'pan'+b.id,r:s,x:ROOMS[s].cx+(Math.random()-.5)*40,txt:'В панике',say:pick(['А-а-а!','Прочь отсюда!','Бежим!'])};
 return{t:'panic',id:'pan'+b.id,r,x:b.x,txt:'В панике',say:'Некуда бежать…'}}
// гибель товарища: страшно всем, кто рядом — сильнее
function fearDeath(d){if(!S||!S.crew)return;for(const c of S.crew){if(c===d||c.dead||c.pris)continue;const same=!c.out&&!d.out&&c.room===d.room;c.fear=clamp((c.fear||0)+(same?35:12)*fearBrave(c),0,100)}}
// множитель к работе (skill)
function fearK(c){const f=c&&c.fear||0;return f<=50?1:1-.25*(f-50)/50}
// пометка в списке состояний
function fearAff(c){const f=c.fear||0;if(c.panicT>S.t)return['😱','Паника',''];if(f>=70)return['😨','Сильный страх',''];if(f>=40)return['😟','Страх',''];return null}
// игрок: виньетка по краям экрана и сердцебиение
let fearHB=0;
function fearView(dt){const p=S.P;let el=document.getElementById('fearv');
 if(!el){el=document.createElement('div');el.id='fearv';el.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(40,0,6,.55) 85%,rgba(20,0,2,.85))';document.body.appendChild(el);const st=document.createElement('style');st.textContent='#menu:not([hidden])~#fearv{display:none}';document.head.appendChild(st)}
 if(typeof state!=='undefined'&&state!=='play'){el.style.opacity=0;return}
 const f=p&&!p.dead?p.fear||0:0,k=f<45?0:(f-45)/55;
 const beat=k>0?.75+.25*Math.max(0,Math.sin(S.t*(5+k*4))):0;el.style.opacity=(k*beat).toFixed(2);
 if(k>.15){fearHB-=dt;if(fearHB<=0){fearHB=1.1-k*.5;if(typeof tone==='function'){tone('sine',62,40,.14,.18*k);tone('sine',58,38,.12,.13*k,.2)}}}}
