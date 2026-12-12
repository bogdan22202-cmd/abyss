// Рубка. Управление не меняет камеру и не открывает скрытые помещения.
function enterHelm(d=S.con){
 if(!d||!ok(d)){toast('Пульт не работает — проверь питание');return}
 if(S.docked){toast('Сначала отстыкуйся');return}
 closeAll();if(jo.id!==null)jend({pointerId:jo.id});S.view=false;S.helm=true;S.helmNav=d;S._hh=0;
 $('helm').hidden=false;document.body.classList.add('hm');
 helmHud()
}
function exitHelm(){
 if(S){if(S.son?.n?.aiming)sonarMode('listen');S.helm=false;S.helmNav=null}
 $('helm').hidden=true;document.body.classList.remove('hm')
}
function helmReady(){return S?.helm&&!paused&&ok(S.helmNav)&&!S.P.dead&&!S.P.uncon}
function helmCommand(x,y){
 if(!helmReady())return;
 const sub=S.sub;
 sub.auto=false;
 const axis=v=>Math.abs(v)<.055?0:clamp(v,-1,1);
 if(x!=null)sub.thr=axis(x);
 if(y!=null){sub.hold=false;sub.dvy=axis(y)}
 helmReadouts()
}
function helmKeys(e){
 if(!S?.helm||paused)return false;
 const k=e.code;
 if(k==='Escape'||k==='KeyE'){if(!e.repeat)exitHelm();return true}
 if(e.repeat&&['Space','KeyP','KeyH','KeyR'].includes(k))return true;
 const id={Space:'hstop',KeyP:'hping',KeyH:'hhold',KeyR:'hauto',Equal:'hzin',Minus:'hzout'}[k];
 if(id)$(id).click();
 else if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k))helmCommand(S.sub.thr+(['KeyA','ArrowLeft'].includes(k)?-.1:.1),null);
 else if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k))helmCommand(null,S.sub.dvy+(['KeyW','ArrowUp'].includes(k)?-.1:.1));
 return true
}
function helmReadouts(){
 const s=S.sub;
 const val=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v};
 val('hdepth',Math.round(s.depth)+' м');
 val('hspeed',(s.vx*3.6/16).toFixed(1)+' км/ч');
 val('hdist',Math.round(Math.max(0,S.L-s.x-SCX)/16)+' м');
 val('htrim',(s.p*57.3).toFixed(1)+'°');
 val('hmode',s.auto?'Автопилот':s.hold?'Держим глубину':'Ручной ход');
 val('hrange',Math.round(sonRange()*SONZ[S.sonZ??2]/16)+' м');
 const src=sonSrc('n'),mode=src.mode||'listen';
 for(const el of document.querySelectorAll('#helm [data-scan]')){
  el.classList.toggle('lit',el.dataset.scan===mode);
  if(el.getAttribute('aria-pressed')!==String(el.dataset.scan===mode))el.setAttribute('aria-pressed',String(el.dataset.scan===mode))
 }
 val('hnoise','Шум '+Math.round(sonarNoise()*100)+'%');
 val('hguide',src.aiming?'Коснись сонара для выбора сектора':mode==='listen'?'Слушаем движение · пинг выдаёт лодку':'Импульс каждые 4 с · слышен тварям');
 val('hwarn',s.warn||'');
 val('hping',S.t-s.ping<1.5?(1.5-S.t+s.ping).toFixed(1)+' с':'Пинг');
 $('hping').disabled=src.aiming||S.t-s.ping<1.5;
 for(const [id,v] of [['hauto',s.auto],['hhold',s.hold]]){
  $(id).classList.toggle('lit',!!v);$(id).setAttribute('aria-pressed',String(!!v))
 }
 for(const k of ['thr','dvy']){
  const n=Math.round(s[k]*100),el=$('h'+k);
  if(+el.value!==n)el.value=n;
  val('hv'+k,(k==='dvy'?(n<0?'↑ ':n>0?'↓ ':'')+Math.abs(n):n)+'%')
 }
}
function helmHud(){
 if(!S.helm)return;
 if(!ok(S.helmNav)){exitHelm();toast('Связь со штурвалом потеряна');return}
 helmReadouts();
 const c=$('son2'),size=clamp(Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1)),440,1080);
 if(c.width!==size){c.width=c.height=size;c._ph=null}
 drawSonar(c)
}
function helmVector(g,R){
 if(!S.helm)return;
 const s=S.sub,x=s.thr,y=s.hold?0:s.dvy,k=R*.70/Math.max(1,hyp(x,y));
 g.save();g.translate(R,R);
 if(!s.auto&&hyp(x,y)>.04){
  g.strokeStyle='#ffca73';g.lineWidth=R/115;g.setLineDash([R*.025,R*.021]);
  g.beginPath();g.moveTo(0,0);g.lineTo(x*k,y*k);g.stroke();
  g.setLineDash([]);g.beginPath();g.arc(x*k,y*k,R*.031,0,2*Math.PI);g.stroke()
 }
 g.restore()
}
(function(){
 const bind=(id,fn)=>$(id).onclick=()=>{if(helmReady()){fn(S.sub);if(S.helm)helmHud()}};
 $('hx').onclick=exitHelm;
 bind('hstop',()=>helmCommand(0,0));
 bind('hauto',s=>{s.auto=!s.auto;s.hold=false;if(!s.auto){s.dvy=0;s.thr=0}});
 bind('hhold',s=>{s.hold=!s.hold;s.holdY=s.y;s.auto=false;s.dvy=0});
 for(const el of document.querySelectorAll('#helm [data-scan]'))el.onclick=()=>{
  if(!helmReady()||el.dataset.scan!=='sector'&&el.classList.contains('lit'))return;
  sonarMode(el.dataset.scan);helmHud()
 };
 bind('hping',()=>{if(!sonSrc('n').aiming)doPing()});bind('hzap',()=>hullZap());
 bind('hpanel',()=>openCon(S.helmNav,true));
 for(const [id,d] of [['hzin',-1],['hzout',1]])bind(id,()=>{S.sonZ=clamp((S.sonZ??2)+d,0,SONZ.length-1)});
 $('hthr').oninput=e=>helmCommand(+e.target.value/100,null);
 $('hdvy').oninput=e=>helmCommand(null,+e.target.value/100);
 const c=$('son2');
 function aim(e){
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;
  helmCommand(x/.70,y/.70)
 }
 c.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  const r=c.getBoundingClientRect();
  if(hyp(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width/2)return;
  const src=sonSrc('n');
  if(src.aiming){
   const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
   if(hyp(dx,dy)<8)return;
   src.bearing=Math.atan2(dy,dx);src.aiming=false;src.lp=-9;helmHud();return
  }
  c.setPointerCapture(e.pointerId);aim(e)
 };
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))aim(e)};
 c.onwheel=e=>{e.preventDefault();$(e.deltaY<0?'hzin':'hzout').click()};
})();

// Гидрофон и импульсный сонар рубки. Храним только последние измеренные координаты.
const SON_HALF=Math.PI/6;
function sonarNoise(){
 const e=S.D.engine,drive=e?Math.abs(S.sub.thr)*eff(e):0;
 return clamp(.42*drive+(100-extParts().sonar.hp)*.004+(100-S.helmNav.cond)*.002,0,.88)
}
function sonarMode(mode){
 const src=sonSrc('n');
 src.mode=mode;src.aiming=mode==='sector';src.lp=-9;
 src.W.length=0;src.pd=S.sub.ping
}
function scanContact(src,m,active){
 const noise=sonarNoise(),d=hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY);
 if(d>sonRange()*(active?1.35:1)*(1-noise*(active?.38:.85)))return null;
 const tracks=src.tracks||(src.tracks=new Map());
 let c=tracks.get(m);
 if(!c||S.t-c.t>7)c={score:0};
 c.score+= (active?2:1)*(1-noise*.7);
 c.x=m.x;c.y=m.y;c.t=S.t;c.known=c.score>=4;c.name=c.known?MN[m.t]:'?';
 tracks.set(m,c);
 return c
}
function hydrophone(src,cx,cy){
 if(S.t-(src.listenAt??-9)<1)return;
 src.listenAt=S.t;
 let nearest=Infinity,pan=0;
 for(const m of S.mons){
  const speed=hyp(m.vx||0,m.vy||0),d=hyp(m.x-cx,m.y-cy);
  if(m.hp<=0||speed<25||d>sonRange()*Math.min(1,.25+speed/200+MT[m.t].r/130))continue;
  const c=scanContact(src,m,false);if(!c)continue;
  src.P.push({x:m.x,y:m.y,t:S.t,k:c.known?m.t:'unknown',s:++src.seq});
  if(d<nearest){nearest=d;pan=(m.x-cx)/Math.max(1,d)}
 }
 if(nearest<Infinity)tone('sine',220,145,.15,.045*(1-sonarNoise()),0,false,pan)
}
function helmScan(src,cx,cy,rng){
 const mode=src.mode||'listen';
 if(src.tracks)for(const [m,c] of src.tracks)if(S.t-c.t>7)src.tracks.delete(m);
 if(mode==='listen')hydrophone(src,cx,cy);
 else if(!src.aiming&&S.t-src.lp>=4&&S.t-S.sub.ping>=1.5)doPing();
 const ping=S.sub.ping;
 if(ping!==src.pd&&S.t-ping<.3&&!src.aiming){
  src.lp=S.t;src.pd=ping;
  sonWave(src,cx,cy,rng*1.35,true,mode==='sector'?src.bearing:null)
 }
}
function scanOverlay(g,R,sc,src,cx,cy){
 g.save();
 if(src.mode==='sector'&&src.bearing!=null&&!src.aiming){
  g.beginPath();g.moveTo(R,R);g.arc(R,R,R*.99,src.bearing-SON_HALF,src.bearing+SON_HALF);g.closePath();
  g.fillStyle='#67ffd817';g.fill();g.strokeStyle='#7bffe199';g.lineWidth=R*.005;g.stroke()
 }
 const items=[];
 for(const c of src.tracks?.values()||[]){
  const d=hyp(c.x-cx,c.y-cy);
  if(S.t-c.t<4.5&&d*sc<R*.96)items.push({c,d})
 }
 items.sort((a,b)=>a.d-b.d);
 const rows=items.map(({c,d})=>({x:c.x,y:c.y,d,lab:c.name,c:c.known?'#ff9380':'#ffe697'}));
 const marks=[...campMarkers(),...worldMarkers()].map(m=>({...m,d:hyp(m.x-cx,m.y-cy)}));
 marks.sort((a,b)=>Number(b.lab==='SOS')-Number(a.lab==='SOS')||a.d-b.d);
 rows.push(...marks);
 for(const m of rows)sonMark(g,R,sc,m.x-cx,m.y-cy,m.c,m.lab,Infinity);
 g.restore();
 // Одинаковый цвет связывает отметку с подписью. Список не перехватывает жесты на приборе.
 const list=$('contacts');
 for(let i=0;i<rows.length;i++){
  const m=rows[i],angle=Math.atan2(m.y-cy,m.x-cx);
  let el=list.children[i];
  if(!el){
   el=document.createElement('div');
   el.innerHTML='<i>➜</i><span></span><b></b>';
   list.appendChild(el)
  }
  const [arrow,label,dist]=el.children,meters=Math.round(m.d/16)+' м';
  if(label.textContent!==m.lab)label.textContent=m.lab;
  if(dist.textContent!==meters)dist.textContent=meters;
  el.style.color=m.c;arrow.style.transform='rotate('+angle.toFixed(2)+'rad)'
 }
 while(list.children.length>rows.length)list.lastChild.remove()
}
