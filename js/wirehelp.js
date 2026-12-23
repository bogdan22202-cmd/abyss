'use strict';
/* ===== проводка в конструкторе: шаги и фильтры (v183) =====
   Обёртки над shipedit.js/blueprint.js, рисунок проводов не меняется.
   • строка #wguide над чертежом (высота постоянная, чертёж не прыгает) говорит, что делать сейчас, и даёт выбрать щит (или пушку) кнопкой;
   • галочки в нижней строке показывают и прячут провода каждого щита (PE.wf — спрятанные щиты)
     и два слоя: кабели от реактора к щитам и провода от щитов к приборам (PE.wl);
   • настройка щита — нажатием на сам щит на чертеже или кнопкой «Щиты» в строке шагов. */
const wName=i=>DN[PE.devs[i].k]||PE.devs[i].k,wRoom=i=>(PE.rooms[PE.pos[i].r]||{n:''}).n;
const wPowered=()=>PE.devs.map((d,i)=>i).filter(i=>peBox(PE.devs[i])!==undefined&&peBox(PE.devs[i])>=0);
peCircuitTabs=function(){const C=PEBC(),L=PE.wl||{},cb=(a,on,t,s)=>'<button '+a+' role="checkbox" aria-checked="'+on+'" class="wck'+(on?' on':'')+'"'+(s||'')+'><i>'+(on?'☑':'☐')+'</i>'+t+'</button>';
 return '<span class="plen">Показать:</span>'+cb('data-all',!PE.wf?.size,'Все щиты')+peBoxes().map((b,i)=>cb('data-circuit="'+i+'"',!PE.wf?.has(i),esc(b.n),' style="--phase:'+C[i%C.length]+'"')).join('')+
 '<span class="psep"></span>'+cb('data-layer="feed"',!L.feed,'Кабели к щитам')+cb('data-layer="dev"',!L.dev,'Провода приборов')};
{const base=peCircuitClick;peCircuitClick=function(d){
 if(PE.tool==='wire'){
  if(d.layer){PE.wl=PE.wl||{};PE.wl[d.layer]=!PE.wl[d.layer];wKeep();return true}
  if(d.all!=null){PE.cut=null;PE.wf=PE.wf?.size?null:new Set(peBoxes().map((_,i)=>i));wKeep();return true}
  if(d.circuit!=null){const i=+d.circuit,s=new Set(PE.wf||[]);s.has(i)?s.delete(i):s.add(i);PE.wf=s.size?s:null;wKeep();return true}}
 return base(d)}}
// обновить кнопки, не сбрасывая прокрутку строки на телефоне; спрятанный прибор не остаётся выбранным
function wKeep(){if(PE.wsel!=null&&PE.wf?.has(peBox(PE.devs[PE.wsel])))PE.wsel=null;const e=$('plancat'),x=e.scrollLeft;peCatUI();e.scrollLeft=x;wGuide()}
function wList(){const C=PEBC(),B=peBoxes(),by=new Map();wPowered().forEach(i=>{const r=PE.pos[i].r;if(!by.has(r))by.set(r,[]);by.get(r).push(i)});
 peDialog('Какой прибор подключить?','<div class="wlist">'+[...by].map(([r,L])=>'<h4>'+esc(PE.rooms[r]?.n||'')+'</h4>'+L.map(i=>{const b=peBox(PE.devs[i]);return'<button data-line="'+i+'"><span>'+esc(wName(i))+'</span><small style="--phase:'+C[b%C.length]+'">'+esc(B[b]?.n||'?')+'</small></button>'}).join('')).join('')+'</div>')}
// каждый прибор — к щиту по умолчанию: заводские как на заводе, купленные к ближайшему
function wAuto(){let n=0;PE.devs.forEach(d=>{const b=peBox(d);if(b===undefined||b<0)return;const t=d.ex?(PE.rooms[PE.pos[PE.devs.indexOf(d)].r]||{}).box:d.box0;if(t!==undefined&&t>=0&&t!==b){PE.wb.set(d,t);n++}});
 PE.wsel=null;if(n){peWires();peRecord()}peCatUI();peMsg(n?'Разведено заново, приборов переключено: '+n+'. Вернуть — кнопка ↶':'Все приборы уже на своих щитах')}
function wGuideHTML(){const C=PEBC(),B=peBoxes(),btn=(a,t,c)=>'<button '+a+(c?' class="'+c+'"':'')+'>'+t+'</button>',s=PE.wsel,d=s!=null&&PE.devs[s];
 if(PE.tool==='wire'){
  if(!PE.devs.some(q=>q.k==='reactor'))return'<b>Нет реактора</b><span>Току неоткуда взяться. Поставь реактор: «Оборудование»</span>';
  if(!B.length)return'<b>Нет щитов</b><span>Сначала повесь щит на стену, потом подключай к нему приборы</span>'+btn('data-w="bx"','Поставить щит','wgo');
  if(PE.cut!=null)return'<b class="bad">Проверка отказа</b><span>«'+esc(B[PE.cut]?.n||'')+'» отключён. Красное осталось без тока</span>'+btn('data-w="uncut"','Вернуть питание','wgo');
  if(d){const b=peBox(d);if(!(b>=0))return'<b>'+esc(wName(s))+'</b><span>берёт ток прямо от реактора, щит не нужен</span>'+btn('data-w="un"','Другой прибор');
   return'<b>Шаг 2 из 2</b><span>'+esc(wName(s))+' · '+esc(wRoom(s))+'. От какого щита питать?</span>'+btn('data-w="un"','✕ Отмена')+B.map((q,i)=>btn('data-to="'+i+'" style="--phase:'+C[i%C.length]+'"',esc(q.n)+(i===b?' ✓':''),'ph'+(i===b?' cur':''))).join('')}
  return'<b>Шаг 1 из 2</b><span>Нажми прибор на чертеже или выбери из списка</span>'+btn('data-w="list"','Список приборов','wgo')+btn('data-w="panel"','Щиты')+btn('data-w="auto"','↺ Развести заново')}
 if(d&&d.k==='turret')return'<b>Шаг 2 из 2</b><span>'+esc(wName(s))+' · '+esc(wRoom(s))+'. Какой пушкой управлять?</span>'+btn('data-w="un"','✕ Отмена')+peGunIds().map(i=>btn('data-to="'+i+'"','Пушка '+(i+1)+(peTi(d)===i?' ✓':''),peTi(d)===i?'cur':'')).join('');
 return'<b>Управление</b><span>Жёлтый кружок — пульт пушки: нажми его и выбери пушку. Что слушается штурвала, включают кнопки внизу</span>'}
let wEl=null,wSig='';
function wGuide(){if(!wEl){wEl=document.createElement('div');wEl.id='wguide';wEl.hidden=true;wEl.addEventListener('click',wClick)}
 const on=!!PE&&!PE.test&&(PE.tool==='wire'||PE.tool==='ctl');if(wEl.hidden===on){const w=$('planwrap');if(w.previousElementSibling!==wEl)w.before(wEl);wEl.hidden=!on}if(!on){wSig='';return}
 const h=wGuideHTML();if(h!==wSig){wSig=h;const i=h.indexOf('<button');wEl.innerHTML='<p>'+(i<0?h:h.slice(0,i))+'</p>'+(i<0?'':'<div>'+h.slice(i)+'</div>')}}
function wClick(e){const b=e.target.closest('button');if(!b||!PE)return;const w=b.dataset.w;
 if(b.dataset.to!=null){if(PE.wsel!=null){peLink(PE.wsel,+b.dataset.to);peRecord();peCatUI()}}
 else if(w==='bx')peTool('bx');else if(w==='list')wList();else if(w==='panel')pePanel(0);else if(w==='auto')wAuto();
 else if(w==='un')PE.wsel=null;else if(w==='uncut'){PE.cut=null;peCatUI();peMsg('Питание возвращено')}
 wGuide()}
{const base=peTool;peTool=function(k,g){const wl=PE.wl;base(k,g);PE.wl=wl;wGuide()}}
// цели второго шага подсвечены на чертеже
{const base=peWireDraw;peWireDraw=function(g,t){base(g,t);wGuide();if(PE.wsel==null||PE.drag?.mv)return;const d=PE.devs[PE.wsel];if(!d)return;
 const L=peWMode()==='pow'?(peBox(d)>=0?peBoxes().map(peBoxXY):[]):d.k==='turret'?peGunIds().map(i=>peTurXY(peTurAt(i))):[],r=clamp(15*PE.k/PE.vw.z,15,30)+Math.sin(t*4)*2;
 g.save();g.strokeStyle='#6effb0';g.lineWidth=2.5;for(const q of L)if(q){g.beginPath();g.arc(q[0],q[1],r,0,7);g.stroke()}g.restore()}}
(function(){const st=document.createElement('style');st.id='wirehelp-css';st.textContent=`
#wguide{flex:none;display:flex;align-items:center;gap:10px;padding:5px 10px;background:#0a2028;border-bottom:1px solid #2a4a50;font:500 13px/1.3 Inter,sans-serif;color:#d6ebec}
#wguide p{margin:0;flex:0 1 auto}#wguide div{display:flex;gap:6px;overflow-x:auto;min-width:0;flex:1 0 50%;scrollbar-width:none}#wguide div::-webkit-scrollbar{display:none}#wguide button{flex:none}
#wguide[hidden]{display:none}#wguide b{color:#7ff3e6;white-space:nowrap}#wguide b.bad{color:#ff8a78}#wguide span{margin-left:8px}
#wguide button{min-height:36px;padding:0 11px;border-radius:9px;border:1px solid #2e5058;background:#143039;color:#dff3f2;font:600 12.5px Inter,sans-serif;white-space:nowrap}
#wguide button.wgo{background:#1f6a58;border-color:#5ad0a0}#wguide button.ph{border-left:5px solid var(--phase)}#wguide button.cur{background:#10453f;border-color:#64dfb8}#wguide button.ph.cur{border-left-color:var(--phase)}
#plan #plancat button.wck:not(.on){opacity:.6}#plan #plancat button.wck i{display:inline;font-style:normal;font-size:15px}
.wlist h4{margin:10px 0 4px;font:600 12px Inter,sans-serif;color:#9cc4c6}.wlist button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;min-height:40px;margin:0 0 4px;text-align:left}
.wlist button small{border-left:4px solid var(--phase);padding-left:7px;white-space:nowrap}
@media (max-width:640px){#wguide{flex-direction:column;align-items:stretch;gap:5px;font-size:12.5px}#wguide p{min-height:33px}#wguide div{flex:none}}
@media (max-height:560px){#wguide{padding:3px 10px;font-size:12px}#wguide button{min-height:32px}}`;document.head.appendChild(st)})();
