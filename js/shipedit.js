'use strict';
/* ===== планировка лодки (первый шаг редактора корабля) =====
   На Верфи: схема лодки с настоящими моделями приборов; приборы и мебель можно перетаскивать пальцем/мышью
   вдоль пола своего отсека. Сохраняется в SAVE.plan как {ключ: px}; ключ = вид@отсек#порядковый, чтобы
   не зависеть от порядка списка приборов. Применяется в newGame сразу после постройки приборов.
   Не двигаются: то, что привязано к корпусу и трубам (двигатель, реактор, насосы, балласт, цистерна, шлюз, навигация). */
const PLAN_FIX=new Set(['engine','reactor','pump','balA','balB','bilge','airlock','nav','box']);
const PLAN_W={locker:46,rack:42,dive:28,o2fill:30,med:32,fab:50,stove:30,fridge:30,purif:30,trash:24,charger:32,cargo:44,magazine:48,firectl:36,bat:32,o2:40,turret:36,loader:34};
function planW(d){return PLAN_W[d.k]||32}
function planKeys(dev){const n={};return dev.map(d=>{const b=d.k+'@'+d.r;n[b]=(n[b]||0)+1;return b+'#'+n[b]})}
function planMovable(d){return!PLAN_FIX.has(d.k)&&!ROOMS[d.r].bal}
function planClamp(d,px){const r=ROOMS[d.r],hw=planW(d)/2;return clamp(Math.round(px/2)*2,r.L+hw+2,r.R-hw-2)}
function applyPlan(dev){dev.forEach(d=>d.px0=d.px);if(typeof SAVE==='undefined'||!SAVE||!SAVE.plan)return;const K=planKeys(dev);
 dev.forEach((d,i)=>{const v=SAVE.plan[K[i]];if(v!==undefined&&planMovable(d)){d.px=planClamp(d,v);d.x=Math.floor(d.px/T)}})}
// пересечение с другими приборами того же отсека
function planHit(d,px,dev){const w=planW(d)/2;return dev.some(q=>q!==d&&q.r===d.r&&Math.abs(q.px-px)<w+planW(q)/2-4)}

let PE=null;
function openPlan(){if(!S||!SAVE)return;const ov=$('plan');ov.hidden=false;PE={sel:null,drag:null,t:0,old:{}};S.dev.forEach((d,i)=>PE.old[i]=d.px);planResize();requestAnimationFrame(planLoop)}
function closePlan(save){const ov=$('plan');if(!PE)return;
 if(save){const K=planKeys(S.dev);SAVE.plan=SAVE.plan||{};S.dev.forEach((d,i)=>{if(planMovable(d))SAVE.plan[K[i]]=d.px;d.x=Math.floor(d.px/T)});if(typeof store==='function')store();toast('Планировка сохранена — так лодка выйдет в рейс')}
 else S.dev.forEach((d,i)=>d.px=PE.old[i]);
 S.wires=null;if(typeof wallP!=='undefined')wallP=null;PE=null;ov.hidden=true}
function planResize(){const c=$('planc'),r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);c.width=r.width*k|0;c.height=r.height*k|0}
function planView(){const c=$('planc'),pad=10,sw=(GW+1)*T,sh=GH*T,z=Math.min((c.width-pad*2)/sw,(c.height-pad*2)/sh);return{z,ox:(c.width-sw*z)/2,oy:(c.height-sh*z)/2}}
function planLoop(ts){if(!PE)return;PE.t=ts/1000;const c=$('planc'),g=c.getContext('2d'),V=planView(),t=PE.t;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#071017';g.fillRect(0,0,c.width,c.height);g.setTransform(V.z,0,0,V.z,V.ox,V.oy);
 // корпус и отсеки
 g.fillStyle='#1d282e';g.beginPath();g.roundRect(T,0,(HR)*T,GH*T,40);g.fill();
 ROOMS.forEach((r,i)=>{g.fillStyle=r.bal?'#0f2a3a':'#3a4a50';g.fillRect(r.L,r.top,r.wd*T,r.ht*T);g.fillStyle='#2c3a40';g.fillRect(r.L,r.floor-4,r.wd*T,4);
  g.fillStyle='rgba(230,200,120,.85)';g.font='600 9px Inter, sans-serif';g.fillText(r.n,r.L+4,r.top+11)});
 for(const d of S.doors){g.fillStyle=d.v?'#a07a2a':'#6a5a3a';if(d.v)g.fillRect(d.x*T+8,d.y0*T,8,(d.y1-d.y0+1)*T);else g.fillRect(d.x*T,d.y0*T+8,T,8)}
 g.strokeStyle='#c89a3a';g.lineWidth=2;for(const lx of LADS){g.beginPath();g.moveTo(lx-6,T);g.lineTo(lx-6,(GH-1)*T);g.moveTo(lx+6,T);g.lineTo(lx+6,(GH-1)*T);g.stroke()}
 // приборы настоящими моделями: временно рисуем в этот холст
 const X0=X;X=g;try{S.dev.forEach((d,i)=>{if(ROOMS[d.r].bal&&d.k!=='balA'&&d.k!=='balB')return;g.save();try{drawDev(d,t)}catch(e){}g.restore()})}finally{X=X0}
 S.dev.forEach((d,i)=>{if(!planMovable(d))return;const w=planW(d),sel=PE.drag&&PE.drag.d===d,bad=sel&&planHit(d,d.px,S.dev);
  g.strokeStyle=bad?'rgba(255,80,60,.95)':sel?'rgba(120,255,180,.95)':'rgba(120,220,255,.35)';g.lineWidth=sel?2:1;g.setLineDash(sel?[]:[4,3]);g.strokeRect(d.px-w/2,d.py-62,w,62);g.setLineDash([]);
  if(sel){g.fillStyle='rgba(120,255,180,.9)';g.font='700 10px Inter, sans-serif';g.textAlign='center';g.fillText(DN[d.k]||d.k,d.px,d.py-66);g.textAlign='start'}});
 requestAnimationFrame(planLoop)}
function planPt(e){const c=$('planc'),r=c.getBoundingClientRect(),k=c.width/r.width,V=planView();return[((e.clientX-r.left)*k-V.ox)/V.z,((e.clientY-r.top)*k-V.oy)/V.z]}
function planDown(e){if(!PE)return;const[x,y]=planPt(e);let best=null,bd=1e9;
 for(const d of S.dev){if(!planMovable(d))continue;const w=planW(d);if(y<d.py-70||y>d.py+6||Math.abs(x-d.px)>w/2+8)continue;const q=Math.abs(x-d.px);if(q<bd){bd=q;best=d}}
 if(best){PE.drag={d:best,dx:best.px-x,from:best.px};$('planc').setPointerCapture(e.pointerId);$('planh').textContent=(DN[best.k]||best.k)+' — тяни вдоль пола отсека «'+ROOMS[best.r].n+'»'}}
function planMove(e){if(!PE||!PE.drag)return;const[x]=planPt(e),D=PE.drag;D.d.px=planClamp(D.d,x+D.dx)}
function planUp(){if(!PE||!PE.drag)return;const D=PE.drag;if(planHit(D.d,D.d.px,S.dev)){D.d.px=D.from;$('planh').textContent='Там уже стоит другой прибор — вернул на место'}else $('planh').textContent='Перетаскивай приборы вдоль пола. Двигатель, реактор, насосы, балласт и шлюз закреплены.';PE.drag=null}
(function(){const ov=document.createElement('div');ov.id='plan';ov.hidden=true;
 ov.innerHTML='<div class="planbar"><b>⚙ Планировка лодки</b><span id="planh">Перетаскивай приборы вдоль пола. Двигатель, реактор, насосы, балласт и шлюз закреплены.</span><button id="planr">Сбросить</button><button id="planx">Отмена</button><button id="plano" class="pri">Готово</button></div><canvas id="planc"></canvas>';
 document.body.appendChild(ov);const c=$('planc');
 c.addEventListener('pointerdown',planDown);c.addEventListener('pointermove',planMove);c.addEventListener('pointerup',planUp);c.addEventListener('pointercancel',planUp);
 $('plano').addEventListener('click',()=>closePlan(true));$('planx').addEventListener('click',()=>closePlan(false));
 $('planr').addEventListener('click',()=>{if(!PE)return;S.dev.forEach(d=>{if(planMovable(d)&&d.px0!==undefined)d.px=d.px0});$('planh').textContent='Вернул заводскую планировку — нажми «Готово», чтобы сохранить'});
 addEventListener('resize',()=>{if(PE)planResize()});
 $('station').addEventListener('click',e=>{const b=e.target.closest('button[data-s="plan"]');if(b)openPlan()})})();
