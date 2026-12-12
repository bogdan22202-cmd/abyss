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
 val('hwarn',s.warn||'');
 val('hping',S.t-s.ping<1.5?(1.5-S.t+s.ping).toFixed(1)+' с':'Пинг');
 $('hping').disabled=S.t-s.ping<1.5;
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
 bind('hping',()=>doPing());bind('hzap',()=>hullZap());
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
  c.setPointerCapture(e.pointerId);aim(e)
 };
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))aim(e)};
 c.onwheel=e=>{e.preventDefault();$(e.deltaY<0?'hzin':'hzout').click()};
})();
