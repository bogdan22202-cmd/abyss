'use strict';
/* ===== масштаб двумя пальцами (v162) =====
   Два пальца на экране игры (не на джойстике и не на кнопках): развести — ближе, свести — дальше.
   При ходьбе меняет walkZ (как колесо мыши, но плавно, 80–300%), у пушки — S.gunZ.
   Второй палец отменяет действие первого (прицел, долгое нажатие на человека), чтобы щипок ничего не делал в мире. */
const PIN={p:new Map(),d0:0,z0:1,on:false};
function pinDist(){const[a,b]=[...PIN.p.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
/* v196: палец может лежать и на подсказке, здоровье или рации — раньше щипок там не срабатывал.
   isPrimary — других пальцев на экране нет: забытые касания (палец ушёл за край, открылось окно) стираем, иначе щипок отключался до перезапуска. */
const PINOK='#c,#tut,#me,#radio,#top,#toast,#fpsc';
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(e.isPrimary){PIN.p.clear();PIN.on=false}
 const el=e.target;if(!el.closest||!el.closest(PINOK)||el.closest('button,input,a'))return;PIN.p.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PIN.p.size!==2||!S||state!=='play'||paused)return;
 const gun=!!S.gun;if(!gun&&!walkingCamera())return;
 e.stopImmediatePropagation();e.preventDefault();
 PIN.on=true;PIN.d0=Math.max(30,pinDist());PIN.z0=gun?(S.gunZ||1):walkZ;
 // отменить то, что начал первый палец
 if(typeof lpT!=='undefined'&&lpT){clearTimeout(lpT);lpT=null;lpC=null}
 if(typeof aimPid!=='undefined'&&aimPid!==null){const p=S.P;p.aimHold=false;p.act=false;aimPid=null}
 if(gun&&S.turs[S.gi])S.turs[S.gi].trig=false},true);
addEventListener('pointermove',e=>{const q=PIN.p.get(e.pointerId);if(!q)return;q.x=e.clientX;q.y=e.clientY;
 if(!PIN.on||PIN.p.size<2||!S)return;e.stopImmediatePropagation();
 const k=pinDist()/PIN.d0;if(S.gun)S.gunZ=clamp(PIN.z0*k,.5,2.5);else if(walkingCamera())setWalkZ(PIN.z0*k,true)},true);
function pinUp(e){if(!PIN.p.delete(e.pointerId))return;if(PIN.on){e.stopImmediatePropagation();if(PIN.p.size<2){PIN.on=false;if(S&&!S.gun&&walkingCamera())hint('Масштаб · '+Math.round(walkZ*100)+'%')}}}
addEventListener('pointerup',pinUp,true);addEventListener('pointercancel',pinUp,true);
