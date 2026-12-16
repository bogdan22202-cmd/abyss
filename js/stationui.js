'use strict';
/* ===== окно аванпоста: наём, «Моя лодка», обучение, оформление (v161) =====
   Шапка: «🗺 Карта маршрутов» сверху, «✕ Закрыть». Вкладки — колонкой слева (на узком экране — лентой).
   «🤝 Наём»: в каждом порту свои кандидаты (имя, роль, навыки, цена) — берёшь на свободную койку
   или вместо кого-то из своих (второе нажатие подтверждает).
   «🚢 Моя лодка»: состояние лодки и свой экипаж; у каждого можно открыть навыки и раз за стоянку
   оплатить обучение одному навыку до следующей звезды (не выше ★★★ — дальше только опытом). */
const HIRE_SK={eng:['e','r'],mech:['w','r'],med:['m','f'],gun:['g','f'],cap:['e','g']};
const HIRE_Q={
 eng:['Реактор слушаю, как сердце. Щиты держу.','Отвёртка — моё всё. Током били раз пять, живой.','Служил на буксире, проводку там я перекладывал.'],
 mech:['Варю под водой лучше, чем на суше.','Насос разберу и соберу с закрытыми глазами.','Выходил наружу на сорока метрах. Не боюсь.'],
 med:['Шины, швы, плазма. Не первая лодка.','Кровь не пугает. Пугает, когда её нет.','Работала в госпитале на станции. Устала от суши.'],
 gun:['Стреляю по тому, что светится. Попадаю.','Был в охране шахты. Тварей видел близко.','Шокер в руке, ствол на поясе. Порядок будет.'],
 cap:['Водил грузовые через Разлом. Слушаю сонар.','Своё судно потерял. Хочу снова в рубку.']};
const TRC=l=>90*(l+1);
let HSEL=-1,HCONF=null,CSEL=null;
const stKey=s=>s.route+'|'+(s.map?s.map.pos:0);
const roleFits=(ro,sro)=>ro==='gun'?(sro==='gun'||sro==='sec'):sro===ro;
function liveCrew(sl){return typeof S!=='undefined'&&S&&S.docked&&S.crew?S.crew.find(q=>q.slot===sl&&!q.dead&&!q.pris):null}
function crewXp(s,sl){const lc=liveCrew(sl);return(lc&&lc.xp)||s.crew[sl].xp||{}}
function hireCost(s,ty,c){return Math.round((120+s.route*10)*(ty==='hosp'?.6:1)*(1+.3*c.lv))}
function hireGen(s){const key=stKey(s);if(s.cand&&s.cand.at===key)return s.cand.l;
 const used=new Set(Object.values(s.crew).map(q=>q.n)),me=mySlot(s.role);
 const dead=SLOTS.filter(([sl])=>!s.crew[sl].alive&&sl!==me).map(q=>q[1]==='sec'?'gun':q[1]);
 const roles=[...new Set(dead)].slice(0,3);while(roles.length<3)roles.push(pick(['eng','mech','med','gun']));
 const l=roles.map(ro=>{const n=pick(NAMES.filter(x=>!used.has(x)))||'Новичок';used.add(n);const xp={},[a,b]=HIRE_SK[ro];let lv=0;
  const la=Math.random()<.22?2:Math.random()<.6?1:0;if(la){xp[a]=40*la*la;lv+=la}
  if(Math.random()<.4){xp[b]=40;lv++}
  if(Math.random()<.2){const o=pick(Object.keys(XPK).filter(k=>!xp[k]));xp[o]=40;lv++}
  return{n,ro,xp,lv,q:pick(HIRE_Q[ro])}});
 s.cand={at:key,l};return l}
function skChips(xp){return Object.entries(XPK).map(([k,n])=>{const l=xpLv(xp&&xp[k]);return l?`<span class="sk">${n} ${stars(l)}</span>`:''}).join('')||'<span class="sk" style="opacity:.6">без опыта</span>'}
function stBadge(k){const s=SAVE;if(!s)return'';
 if(k==='mis'&&s.missions.length)return`<em>${s.missions.length}/2</em>`;
 if(k==='shop'){const n=Object.values(CART).reduce((a,q)=>a+q,0);return n?`<em>${n}</em>`:''}
 if(k==='sell'&&s.goods.length)return`<em>${s.goods.length}</em>`;
 if(k==='heal'&&SLOTS.some(([sl])=>s.crew[sl]&&s.crew[sl].alive&&healCost(s.crew[sl].st)))return'<em class="w">!</em>';
 if(k==='crew'){const f=SLOTS.filter(([sl])=>!s.crew[sl].alive&&sl!==mySlot(s.role)).length;return f?`<em class="w">${f}</em>`:''}
 return''}
function stHireHTML(s,ty){const me=mySlot(s.role),free=SLOTS.filter(([sl])=>!s.crew[sl].alive&&sl!==me).length,L=hireGen(s);
 let h=npcCard('sec','Вербовщик',(free?`Свободных коек: ${free}. `:'Все койки заняты — но могу поменять кого-то из твоих. ')+'Смотри навыки: опытный дороже, зато не учится на твоих пробоинах.');
 if(!L.length)return h+'<p class="note">Все, кто искал работу, уже у тебя на борту. В следующем порту будут новые люди.</p>';
 h+='<div class="sec">Ищут работу в этом порту</div><div class="crg">';
 L.forEach((c,i)=>{const R=ROLES[c.ro],cost=hireCost(s,ty,c),sl=SLOTS.filter(q=>roleFits(c.ro,q[1])&&q[0]!==me),fr=sl.find(q=>!s.crew[q[0]].alive),busy=sl.filter(q=>s.crew[q[0]].alive);
  const col=R.c==='#e8eef0'?'#fff':R.c==='#4a5266'?'#aab4cc':R.c;
  h+=`<div class="crc hc ${HSEL===i?'on':''}"><img src="${avatar(c.ro,c.n)}" alt=""><div class="ci"><b style="color:${col}">${esc(c.n)}</b><small>${R.n}${c.lv?' · опыт '+'★'.repeat(c.lv):' · новичок'}</small><p>«${esc(c.q)}»</p><div class="chips">${skChips(c.xp)}</div></div><div class="cr"><span class="rw">${cost} кр</span>${fr?`<button class="pri" data-s="hirec" data-i="${i}" ${s.money<cost?'disabled':''}>Нанять</button>`:`<button data-s="hsel" data-i="${i}" ${s.money<cost||!busy.length?'disabled':''}>Заменить ${HSEL===i?'▴':'▾'}</button>`}</div>`;
  if(HSEL===i&&!fr)h+=`<div class="crx"><small>Кого списать на берег? Он(а) уйдёт со своими навыками.</small>${busy.map(([k])=>{const o=s.crew[k],cf=HCONF===k+'|'+i,ol=Object.keys(XPK).reduce((a,q)=>a+xpLv(crewXp(s,k)[q]),0);return`<button data-s="hirex" data-i="${i}" data-k="${k}" class="${cf?'warn':''}">${cf?'Точно? '+esc(o.n)+' уходит':'Вместо: '+esc(o.n)+(ol?' '+'★'.repeat(ol):'')}</button>`}).join('')}</div>`;
  h+='</div>'});
 return h+'</div>'}
function stBoatHTML(s,ty){const me=mySlot(s.role),key=stKey(s),sv=nodeSvc(curNode()),alive=SLOTS.filter(([sl])=>s.crew[sl].alive||sl===me).length;
 if(!s.tt)s.tt=['std','std','std','std'];
 const bt='<div class="sec">Лодка</div><div class="bsum">'+Object.entries(UPG).map(([k,[n]])=>`<div class="bu"><b>${n}</b><span class="upl">${[0,1,2].map(q=>`<i class="${q<s.up[k]?'on':''}"></i>`).join('')}</span></div>`).join('')+
  `<div class="bu"><b>Пушки на корпусе</b><small>${s.tt.map(t=>TTYPE[t].n).join(' · ')}</small></div><div class="bu"><b>Трюм</b><small>${s.stock.length}/16 мест${s.goods.length?' · на продажу: '+s.goods.length:''}</small></div></div>`+
  (sv.includes('yard')?'<div class="cb"><button data-tab="yard">⚙ Улучшить в верфи</button></div>':'<p class="note">Броню, двигатель, орудия меняют только на станции с верфью — смотри значок ⚙ на карте.</p>');
 let h=`<div class="sec">Экипаж · ${alive} из ${SLOTS.length} · обучение: раз за стоянку на каждого, до ★★★</div><div class="crg">`;
 h+=SLOTS.map(([sl,ro,pr,ti])=>{const c=s.crew[sl],my=sl===me,R=ROLES[ro],live=c.alive||my,xp=crewXp(s,sl),op=CSEL===sl&&live;
  const sub=ro==='gun'?' · '+['верхнее','нижнее','носовое','кормовое'][ti]+' орудие':'',col=R.c==='#e8eef0'?'#fff':R.c==='#4a5266'?'#aab4cc':R.c;
  const chips=[];if(live&&c.st&&healCost(c.st))chips.push('<span class="tag warn">ранен(а)</span>');if(live&&c.food!==undefined&&c.food<35)chips.push('<span class="tag warn">голоден</span>');
  let r=`<div class="crc ${live?'':'dead'} ${op?'on':''}"><img src="${avatar(ro,c.n)}" alt=""><div class="ci"><b style="color:${col}">${my?'Ты · '+esc(c.n):esc(c.n)}</b><small>${R.n}${sub}</small>${live?`<div class="chips">${skChips(xp)}${chips.join('')}</div>`:'<p>Погиб(ла). Койка свободна.</p>'}</div><div class="cr">${live?`<button data-s="crsel" data-k="${sl}">${c.tr===key?'✔ ':''}Навыки ${op?'▴':'▾'}</button>`:sv.includes('crew')?'<button data-tab="crew">Нанять</button>':''}</div>`;
  if(op)r+='<div class="crx trn">'+SKD.map(([k,n,d])=>{const l=xpLv(xp[k]),cost=TRC(l),done=c.tr===key;return`<div class="tr"><div><b>${n} ${stars(l)||'<span style="opacity:.5">—</span>'}</b><small>${esc(d)}</small></div>${l>=3?'<span class="tag ok">дальше — опытом</span>':`<button data-s="train" data-k="${sl}" data-x="${k}" ${done||s.money<cost?'disabled':''}>${done?'уже учился':'Учить · '+cost+' кр'}</button>`}</div>`}).join('')+'</div>';
  return r+'</div>'}).join('');
 return h+'</div>'+bt}
function stAct(a,b){const s=SAVE,ty=curNode().type;
 if(a==='hsel'){const i=+b.dataset.i;HSEL=HSEL===i?-1:i;HCONF=null;renderStation();return true}
 if(a==='crsel'){CSEL=CSEL===b.dataset.k?null:b.dataset.k;renderStation();return true}
 if(a==='hirec'||a==='hirex'){const i=+b.dataset.i,c=s.cand&&s.cand.l[i];if(!c)return true;const cost=hireCost(s,ty,c),me=mySlot(s.role);
  if(s.money<cost){flashNote('Не хватает денег');return true}
  let sl;if(a==='hirec'){const q=SLOTS.find(q=>roleFits(c.ro,q[1])&&q[0]!==me&&!s.crew[q[0]].alive);if(!q)return true;sl=q[0]}
  else{sl=b.dataset.k;if(sl===me)return true;if(HCONF!==sl+'|'+i){HCONF=sl+'|'+i;renderStation();return true}}
  const old=s.crew[sl];s.money-=cost;
  if(typeof S!=='undefined'&&S&&S.docked&&old.alive)S.crew=S.crew.filter(q=>q.slot!==sl||q===S.P);
  s.crew[sl]={n:c.n,alive:1,xp:Object.assign({},c.xp),st:null};
  dockSync('hire',{dataset:{k:sl}});const lc=liveCrew(sl);if(lc){lc.xp=Object.assign({w:0,r:0,e:0,m:0,g:0,f:0},c.xp);lc.xpl=[]}
  s.cand.l.splice(i,1);HSEL=-1;HCONF=null;flashNote(old.alive?esc(old.n)+' сошёл(ла) на берег, '+c.n+' на борту':c.n+' поднимается на борт');if(typeof sfx==='function')sfx('pick');store();renderStation();return true}
 if(a==='train'){const sl=b.dataset.k,k=b.dataset.x,cs=s.crew[sl],key=stKey(s);if(!cs||cs.tr===key)return true;
  const lc=liveCrew(sl),xp=lc&&lc.xp||cs.xp||(cs.xp={}),l=xpLv(xp[k]),cost=TRC(l);if(l>=3||s.money<cost)return true;
  s.money-=cost;const v=40*(l+1)*(l+1);xp[k]=Math.max(xp[k]||0,v);cs.xp=cs.xp||{};if(cs.xp!==xp)cs.xp[k]=Math.max(cs.xp[k]||0,v);cs.tr=key;
  if(typeof skillLog==='function')skillLog(lc||cs,k,l+1);flashNote((sl===mySlot(s.role)?'Ты':cs.n)+': '+XPK[k]+' '+'★'.repeat(l+1));if(typeof sfx==='function')sfx('pick');store();renderStation();return true}
 return false}
(function(){const st=document.createElement('style');st.id='stationui-css';st.textContent=`
#station .sf{display:none!important}
#station .scats{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none}#station .scats::-webkit-scrollbar{display:none}
#station .sb{max-width:1040px!important;display:grid!important;grid-template-columns:178px minmax(0,1fr);gap:14px;align-items:start;padding:10px 2px!important}
#sth{max-width:1040px;width:100%;margin:0 auto;display:flex!important;align-items:center;gap:10px!important;flex-wrap:nowrap}
#sth .stt{flex:1 1 0;min-width:0}#sth .stt small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sth .smap{flex:0 0 auto;background:linear-gradient(180deg,#5fe0d0,#239a8e)!important;color:#022!important;border:0!important;font:700 15px Oswald,sans-serif!important;letter-spacing:.3px;box-shadow:0 0 0 1px rgba(255,255,255,.15) inset,0 4px 14px rgba(40,200,180,.25)}
#sth #sclose{flex:0 0 auto;background:rgba(255,255,255,.06)!important}
#station nav.tabs.tw{position:sticky;top:0;display:flex!important;flex-direction:column;flex-wrap:nowrap;gap:4px;margin:0;padding:6px;background:rgba(3,18,24,.78);border:1px solid rgba(120,220,210,.14);border-radius:14px;z-index:3}
#station nav.tabs.tw button{flex:0 0 auto;display:flex;align-items:center;gap:8px;text-align:left;min-height:40px!important;padding:0 10px!important;background:transparent!important;border:1px solid transparent!important;border-radius:10px!important;color:#cfe6e8!important}
#station nav.tabs.tw button i{font-style:normal;width:22px;text-align:center;font-size:16px}
#station nav.tabs.tw button span{flex:1;white-space:nowrap}
#station nav.tabs.tw button em{font:700 11px Inter,sans-serif;font-style:normal;background:rgba(95,224,208,.18);color:#7ff3e6;border-radius:999px;padding:1px 7px}
#station nav.tabs.tw button em.w{background:#ff8a2a;color:#200}
#station nav.tabs.tw button:hover{background:rgba(255,255,255,.05)!important}
#station nav.tabs.tw button.on{background:linear-gradient(90deg,rgba(212,168,74,.28),rgba(212,168,74,.06))!important;border-color:rgba(212,168,74,.55)!important;color:#ffe3a8!important}
#station .stc{min-width:0}
#station .stc>.npcc:first-child,#station .stc>.note:first-child{margin-top:0}
#station .crc.hc,#station .crc.on{border-color:rgba(212,168,74,.5)}
#station .crc .pri{background:var(--teal)!important;color:#022!important;border:0!important;font-weight:700}
#station .crc p{margin:2px 0;font-size:12px;opacity:.8}
#station .crx{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px solid rgba(255,255,255,.08);padding-top:8px}
#station .crx>small{flex-basis:100%;opacity:.7}
#station .crx button.warn{background:#8a2a12!important;border-color:#ff8a2a!important}
#station .trn{display:grid;grid-template-columns:1fr;gap:6px}
#station .trn .tr{display:flex;align-items:center;gap:8px;justify-content:space-between}
#station .trn .tr b{display:block;font:600 13px Inter,sans-serif}#station .trn .tr small{font-size:11px;opacity:.65}
#station .trn button{flex:0 0 auto;width:auto!important;min-height:34px!important;padding:0 12px!important;white-space:nowrap}
#station .trn .tr>div{flex:1;min-width:0}
#station .crg{align-items:start}#station .crc.on{grid-column:1/-1}
#station .bsum{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:4px 0 8px}
#station .bu{background:rgba(5,25,32,.85);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:7px 10px}
#station .bu b{display:block;font:600 13px Inter,sans-serif;margin-bottom:3px}#station .bu small{font-size:11.5px;opacity:.8}
#station .bu .upl{display:flex;gap:4px}#station .bu .upl i{width:22px;height:6px;border-radius:3px;background:rgba(255,255,255,.14)}#station .bu .upl i.on{background:var(--brass)}
@media (max-width:640px){
 #station .sb{display:block!important}
 #sth{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'t x' 'm g';gap:8px!important}#sth .stt{grid-area:t}#sth #sclose{grid-area:x}#sth .smap{grid-area:m}#sth .money{grid-area:g;font-size:17px;align-self:center}#sth .stt h2{font-size:20px}
 #station nav.tabs.tw{flex-direction:row;overflow-x:auto;top:-10px;margin:0 0 8px;padding:4px;scrollbar-width:none}
 #station nav.tabs.tw::-webkit-scrollbar{display:none}
 #station nav.tabs.tw button{min-height:36px!important;gap:5px}
}
@media (max-height:560px) and (min-width:641px){
 #station .sb{grid-template-columns:150px minmax(0,1fr);gap:10px;padding:6px 2px!important}
 #station nav.tabs.tw{padding:4px;gap:2px}
 #station nav.tabs.tw button{min-height:31px!important;font-size:12.5px!important;padding:0 8px!important;gap:6px}
 #station nav.tabs.tw button i{font-size:14px;width:18px}
 #sth .smap{min-height:34px!important;font-size:14px!important}#sth #sclose{min-height:34px!important}
}`;document.head.appendChild(st)})();
