'use strict';
/* ===== меню экипажа и навыков (v148) =====
   Пауза → «Экипаж и навыки». У каждого: навыки со звёздами (0…5) и полоской до следующей,
   что даёт навык, и журнал повышений по порядку (рейс, время в рейсе).
   Навыки растут от дела: сварка — варить, ремонт — ключом, электрика — отвёрткой и в щитах,
   медицина — лечить, стрельба — у орудия, бой — бить тварей. Журнал пишет gain() через skillLog(). */
const SKD=[
 ['w','Сварка','быстрее варит корпус, двери и детали снаружи: +8% за ★'],
 ['r','Ремонт','быстрее чинит механику ключом: +8% за ★'],
 ['e','Электрика','быстрее чинит электрику отвёрткой (+8% за ★), реже бьёт током (−10% за ★)'],
 ['m','Медицина','лечит лучше; с ★★★ ставит протезы'],
 ['g','Стрельба','точнее и чаще стреляет из орудия'],
 ['f','Бой','сильнее бьёт в ближнем бою: +10% за ★']];
const xpNext=l=>40*(l+1)*(l+1);
function skillLog(c,k,l){if(!c.xpl)c.xpl=[];const run=typeof SAVE!=='undefined'&&SAVE&&SAVE.stats?SAVE.stats.runs+1:1,t=S&&S.t||0;
 c.xpl.push({k,l,run,t:Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')});if(c.xpl.length>60)c.xpl.shift()}
function crewList(){
 if(typeof S!=='undefined'&&S&&S.crew&&S.crew.length)return S.crew.filter(c=>!c.pris&&!c.station&&SLOTS.some(q=>q[0]===c.slot)).map(c=>({n:c.bot?c.name:'Ты',me:!c.bot,role:c.role,dead:c.dead,xp:c.xp||{},xpl:c.xpl||[],hp:c.hp,slot:c.slot}));
 if(typeof SAVE!=='undefined'&&SAVE&&SAVE.crew)return SLOTS.map(([sl,ro])=>{const q=SAVE.crew[sl]||{};return{n:sl===mySlot(SAVE.role)?'Ты':q.n||'—',me:sl===mySlot(SAVE.role),role:ro,dead:!q.alive&&sl!==mySlot(SAVE.role),xp:q.xp||{},xpl:q.xpl||[],slot:sl}});
 return[]}
function crewCard(c){const R=ROLES[c.role]||{n:c.role,c:'#ccc'};
 const sk=SKD.map(([k,n,d])=>{const v=c.xp[k]||0,l=XLV(v),lo=l?xpNext(l-1):0,hi=xpNext(l),p=l>=5?1:Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
  return`<div class="cmS" title="${esc(d)}"><span class="cmN">${n}</span><span class="cmSt">${'★'.repeat(l)}<i>${'★'.repeat(5-l)}</i></span><span class="cmB"><b style="width:${Math.round(p*100)}%"></b></span></div>`}).join('');
 const nm=Object.fromEntries(SKD.map(q=>[q[0],q[1]]));
 const log=c.xpl.length?c.xpl.slice().reverse().map(e=>`<li><b>${nm[e.k]||e.k} ${'★'.repeat(e.l)}</b><small>рейс ${e.run} · ${e.t}</small></li>`).join(''):'<li class="cmE">Повышений пока нет — опыт растёт от работы.</li>';
 const av=typeof avatar==='function'?`<img src="${avatar(c.role,c.me?'me':c.n)}" alt="">`:'';
 return`<div class="cmC${c.dead?' dead':''}"><div class="cmH">${av}<div><b style="color:${R.c}">${esc(c.n)}</b><small>${R.n}${c.dead?' · погиб(ла)':c.hp!==undefined?' · здоровье '+Math.round(c.hp)+'%':''}</small></div></div>${sk}<details><summary>Журнал повышений (${c.xpl.length})</summary><ol>${log}</ol></details></div>`}
function crewMenu(){let p=$('crewm');if(p){p.remove();return}
 p=document.createElement('div');p.id='crewm';
 const L=crewList();
 p.innerHTML=`<div class="cmT"><h2>Экипаж и навыки</h2><button id="cmx">✕</button></div><p class="note">Навыки растут от дела: чем больше работаешь, тем быстрее и надёжнее. Что даёт каждый навык:</p><div class="cmD">${SKD.map(q=>`<span><b>${q[1]}</b> — ${q[2]}</span>`).join('')}</div><div class="cmG">${L.map(crewCard).join('')||'<p>Экипажа нет.</p>'}</div>`;
 document.body.appendChild(p);$('cmx').onclick=()=>p.remove()}
(()=>{const st=document.createElement('style');st.textContent=`
#crewm{position:fixed;inset:4vh 3vw;z-index:95;background:rgba(8,14,18,.97);border:1px solid #3a5058;border-radius:14px;padding:14px 16px;color:#dfe6e8;font:14px Inter,sans-serif;overflow:auto}
#crewm h2{font:600 20px Oswald,Inter;color:#e0a940;margin:0}#crewm .cmT{display:flex;justify-content:space-between;align-items:center}
#crewm #cmx{width:40px;height:40px;border-radius:8px;border:1px solid #3a5058;background:#18242a;color:#eee;font-size:18px}
#crewm .cmD{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;opacity:.8;margin-bottom:10px}
#crewm .cmG{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
#crewm .cmC{background:#121c22;border:1px solid #2a3a42;border-radius:10px;padding:10px}#crewm .cmC.dead{opacity:.45}
#crewm .cmH{display:flex;gap:10px;align-items:center;margin-bottom:6px}#crewm .cmH img{width:42px;height:42px;border-radius:8px}
#crewm .cmH b{display:block;font-size:15px}#crewm .cmH small{opacity:.7}
#crewm .cmS{display:grid;grid-template-columns:82px 64px 1fr;align-items:center;gap:6px;font-size:13px;margin:2px 0}
#crewm .cmSt{color:#e0a940;letter-spacing:-1px}#crewm .cmSt i{color:#34444c;font-style:normal}
#crewm .cmB{height:6px;background:#22323a;border-radius:3px;overflow:hidden}#crewm .cmB b{display:block;height:100%;background:#5ab0a0}
#crewm details{margin-top:6px;font-size:12.5px}#crewm summary{cursor:pointer;color:#9fc8d0}
#crewm ol{margin:6px 0 0;padding-left:18px}#crewm li{margin:2px 0}#crewm li small{opacity:.6;margin-left:6px}#crewm .cmE{list-style:none;margin-left:-18px;opacity:.6}`;document.head.appendChild(st)})();
$('pzcrew')&&$('pzcrew').addEventListener('click',crewMenu);
