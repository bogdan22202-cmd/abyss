// Рубка. Управление не меняет камеру и не открывает скрытые помещения.
function enterHelm(d=S.con){
 if(!d||!ok(d)){toast('Пульт не работает — проверь питание');return}
 if(S.docked){toast('Сначала отстыкуйся');return}
 closeAll();if(jo.id!==null)jend({pointerId:jo.id});S.view=false;S.helm=true;S.helmNav=d;S._hh=0;
 $('helm').hidden=false;document.body.classList.add('hm');
 helmHud()
}
function exitHelm(){
 if(S){S.helm=false;S.helmNav=null}
 $('helm').hidden=true;document.body.classList.remove('hm')
}
function helmReady(){return S?.helm&&!paused&&ok(S.helmNav)&&!S.P.dead&&!S.P.uncon}
function helmCommand(x,y){
 if(!helmReady())return;
 const sub=S.sub;
 sub.auto=false;sub.hold=false;
 const axis=v=>Math.abs(v)<.055?0:clamp(v,-1,1);
 if(x!=null)sub.thr=axis(x);
 if(y!=null)sub.dvy=axis(y)
 helmReadouts()
}
function helmKeys(e){
 if(!S?.helm||paused)return false;
 const k=e.code;
 if((k==='KeyQ'||k==='KeyF')&&sonSrc('n').mode==='sector'){
  sonSrc('n').bearing+=(k==='KeyQ'?-1:1)*Math.PI/36;return true
 }
 if(k==='Escape'||k==='KeyE'){if(!e.repeat)exitHelm();return true}
 if(e.repeat&&['Space','KeyP','KeyH','KeyR'].includes(k))return true;
 if(k==='Space'){helmCommand(0,0);return true}
 const id={KeyP:'hping',KeyH:'hhold',KeyR:'hauto',Equal:'hzin',Minus:'hzout'}[k];
 if(id)$(id).click();
 else if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k))helmCommand(S.sub.thr+(['KeyA','ArrowLeft'].includes(k)?-.1:.1),null);
 else if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k))helmCommand(null,S.sub.dvy+(['KeyW','ArrowUp'].includes(k)?-.1:.1));
 return true
}
function helmReadouts(){
 const s=S.sub;
 const val=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v};
 val('hdepth',Math.round(shownDepth())+' м');
 val('hspeed',(s.vx*3.6/16).toFixed(1)+' км/ч');
 val('hdist',Math.round(Math.max(0,S.L-s.x-SCX)/16)+' м');
 val('htrim',(s.p*57.3).toFixed(1)+'°');
 val('hmode',s.auto?'Автопилот':s.hold?'Держим позицию':'Ручной ход');
 val('hrange',Math.round(sonRange()*SONZ[S.sonZ??2]/16)+' м');
 const src=sonSrc('n'),mode=src.mode||'listen';
 for(const el of document.querySelectorAll('#helm [data-scan]')){
  el.classList.toggle('lit',el.dataset.scan===mode);
  if(el.getAttribute('aria-pressed')!==String(el.dataset.scan===mode))el.setAttribute('aria-pressed',String(el.dataset.scan===mode))
 }
 val('hnoise','Шум '+Math.round(sonarNoise()*100)+'%');
 val('hguide',mode==='sector'?'Зелёная точка — луч · янтарная — ход':mode==='listen'?'Тяни точку от центра для хода · пинг слышен тварям':'Круговой пинг каждые 4 с · слышен тварям');
 val('hwarn',s.warn||'');
 val('hping',S.t-s.ping<1.5?'Пинг\n'+(1.5-S.t+s.ping).toFixed(1)+' с':'Пинг');
 $('hping').disabled=S.t-s.ping<1.5;
 for(const [id,v] of [['hauto',s.auto],['hhold',s.hold]]){
  $(id).classList.toggle('lit',!!v);$(id).setAttribute('aria-pressed',String(!!v))
 }
 for(const k of ['thr','dvy']){
  const n=Math.round(s[k]*100);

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
 const s=S.sub,src=sonSrc('n'),k=R*.72,x=s.auto||s.hold?0:s.thr*k,y=s.auto||s.hold?0:s.dvy*k;
 const unit=R/Math.max(1,$('son2').clientWidth/2);
 g.save();g.translate(R,R);
 function handle(x,y,col,r){
  g.setLineDash([]);g.fillStyle='#062023';g.strokeStyle=col;g.lineWidth=2*unit;
  g.beginPath();g.arc(x,y,r*unit,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle=col;g.beginPath();g.arc(x,y,(r-3)*unit,0,Math.PI*2);g.fill()
 }
 if(hyp(x,y)>1){
  g.strokeStyle='#ffca73';g.lineWidth=1.8*unit;g.setLineDash([4*unit,3*unit]);
  g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.stroke()
 }
 handle(x,y,'#ffbf64',8);
 if(src.mode==='sector'){
  const a=src.bearing;
  g.strokeStyle='#6effac';g.lineWidth=unit;g.setLineDash([2*unit,5*unit]);
  g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*R*.91,Math.sin(a)*R*.91);g.stroke();
  handle(Math.cos(a)*R*.91,Math.sin(a)*R*.91,'#65ff9d',9)
 }
 g.restore()
}
(function(){
 const bind=(id,fn)=>$(id).onclick=()=>{if(helmReady()){fn(S.sub);if(S.helm)helmHud()}};
 $('hx').onclick=exitHelm;
 bind('hauto',s=>{s.auto=!s.auto;s.hold=false;if(!s.auto){s.dvy=0;s.thr=0}});
 bind('hhold',s=>{s.hold=!s.hold;s.holdX=s.x;s.holdY=s.y;s.auto=false;s.thr=s.dvy=0});
 for(const el of document.querySelectorAll('#helm [data-scan]'))el.onclick=()=>{
  if(!helmReady()||el.classList.contains('lit'))return;
  sonarMode(el.dataset.scan);helmHud()
 };
 bind('hping',()=>{doPing()});bind('hzap',()=>hullZap());
 bind('hpanel',()=>openCon(S.helmNav,true));
 for(const [id,d] of [['hzin',-1],['hzout',1]])bind(id,()=>{S.sonZ=clamp((S.sonZ??2)+d,0,SONZ.length-1)});
 const c=$('son2'),gestures=new Map();
 function steer(e,start){
  if(!helmReady())return;
  const r=c.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=2*(e.clientY-r.top)/r.height-1;
  const d=hyp(x,y),src=sonSrc('n');
  if(start){
   if(d>1||e.button!==0)return;
   const kind=src.mode==='sector'&&d>=.81?'beam':'stick';
   if([...gestures.values()].includes(kind))return;
   c.setPointerCapture(e.pointerId);gestures.set(e.pointerId,kind)
  }
  const kind=gestures.get(e.pointerId);
  if(kind==='beam'){
   if(d>.1&&src.mode==='sector')src.bearing=Math.atan2(y,x)
  }else if(kind==='stick'){
   const scale=Math.max(.72,d);
   if(d*r.width/2<=12)helmCommand(0,0);
   else helmCommand(x/scale,y/scale)
  }else return;
  if(start)helmHud()
 }
 c.onpointerdown=e=>steer(e,true);
 c.onpointermove=e=>{if(gestures.has(e.pointerId))steer(e,false)};
 c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>gestures.delete(e.pointerId);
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
 src.mode=mode;src.bearing??=0;src.lp=-9;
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
 else if(S.t-src.lp>=4&&S.t-S.sub.ping>=1.5)doPing();
 const ping=S.sub.ping;
 if(ping!==src.pd&&S.t-ping<.3){
  src.lp=S.t;src.pd=ping;
  sonWave(src,cx,cy,rng*1.35,true,mode==='sector'?src.bearing:null)
 }
}
function scanOverlay(g,R,sc,src,cx,cy){
 g.save();
 if(src.mode==='sector'&&src.bearing!=null){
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
