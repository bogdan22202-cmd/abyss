'use strict'
// Люди из сборки брата (90.16): одежда, лица, каски по кусочкам из атласов, шаг с расчётом ног и звук шагов под постановку ноги.
// Картинки: assets/crew/gear.png (одежда), faces.png (лица по ролям), crew.png (каска и роба инженера, скафандр).
const pressureArt={}
for(const id of ['faces','gear']){const im=pressureArt[id]=new Image();loadDetailedModel(im,'assets/crew/'+id)}
const crewArt=new Image();loadDetailedModel(crewArt,'assets/crew/crew')
// мелочи снаряжения поверх фигуры
const metal={}
for(const k of ['helmet','vest','mask']){const im=new Image();im.onload=()=>{metal[k]=im};im.src='assets/crew/'+k+'.webp'}
const clothing=[[110,5,240,401],[526,7,220,400],[930,23,234,368],[132,435,172,373],[540,420,155,403],[938,417,180,406],[115,845,216,404],[490,1043,275,205],[916,837,244,410]].map(q=>q.map(v=>v/2)) // атлас уменьшен вдвое
// торс у́же на 10% по просьбе владельца (руки и ноги без изменений)
const TORSO=.9
function crewFrame(im,sx,sy,sw,sh,x,y,w,h){
 const ratio=im.naturalWidth/627;
 X.drawImage(im,sx*ratio,sy*ratio,sw*ratio,sh*ratio,x,y,w,h)
}
function garment(i,x,y,w,h){crewFrame(pressureArt.gear,...clothing[i],x,y,w,h)}
function torsoGarment(i){const w=13.9*TORSO;garment(i,-w/2,-40.7,w,20.1)}
function joint(id,x,y,a,w,h){
 X.save();X.translate(x,y);X.rotate(-a)
 garment(id,-w*(id===6?.35:.5),-w*.29,w,h+w*.55)
 X.restore()
}
function crewFaceIndex(c,helmet14){
 return helmet14?3:({cap:0,mech:1,med:2,sec:3,gun:4,pris:5,eng:6})[c.role]??(6+Math.abs(c.id||0)%3)
}
function profileHead(c,helmet14){
 const k=crewFaceIndex(c,helmet14);
 crewFrame(pressureArt.faces,k%3*209,Math.floor(k/3)*209,209,209,-3.55,-47.7,8.4,9.2)
}
// упавший человек (рэгдолл) теми же кусками одежды
function fallenRig(c,p){
 const part=(a,b,k,w)=>{const dx=p[b].x-p[a].x,dy=p[b].y-p[a].y;joint(k,p[a].x,p[a].y,Math.atan2(dx,dy),w,Math.hypot(dx,dy))}
 part(2,3,5,6.4);part(3,4,6,7.4);part(1,7,3,4);part(7,8,4,4)
 const anchor=(a,b,y)=>{X.save();X.translate(p[a].x,p[a].y);X.rotate(Math.atan2(p[a].x-p[b].x,p[b].y-p[a].y));X.scale(c.face,1);X.translate(0,y)}
 anchor(1,2,37)
 if(c.suit||c.role==='eng')workwear(c.suit);else torsoGarment(({cap:0,med:1,sec:2,gun:2})[c.role]??8)
 X.restore();anchor(0,1,44)
 if(c.suit||c.role==='eng')hardhat(c.suit);else profileHead(c)
 X.restore();part(2,5,5,6.4);part(5,6,6,7.4);part(1,9,3,4);part(9,10,4,4)
}
function workwear(suit){
 if(suit)crewFrame(crewArt,331.5,285,257.5,342,-11*TORSO-1,-41,19*TORSO,21)
 else{const w=13.9*TORSO;crewFrame(crewArt,50,285,211,340,-w/2,-40.7,w,20.1)}
}
function hardhat(suit){
 if(suit){crewFrame(crewArt,340,0,267.5,282.5,-5.75,-50,12.6,12.8);pool(X,5,-45,3,3,'#87e2ff',.38)}
 else crewFrame(crewArt,27.5,0,263,282.5,-3.7,-48.2,8.7,9.6)
}
function pool(g,x,y,w,h,col,a){
 g.save();g.translate(x,y);g.scale(w,h)
 const q=g.createRadialGradient(0,0,0,0,0,1)
 q.addColorStop(0,col);q.addColorStop(.43,col+'66');q.addColorStop(1,col+'00')
 g.globalAlpha*=a;g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
function sleeve(x,y,kx,ky,fx,fy,w){
 X.save();X.lineCap='butt'
 for(const [ax,ay,bx,by] of [[x,y,kx,ky],[kx,ky,fx,fy]]){
 X.save();X.translate(ax,ay);X.rotate(Math.atan2(by-ay,bx-ax));const d=Math.hypot(bx-ax,by-ay)
 X.fillStyle=lg(0,-w/2,0,w/2,'#00000093','#00000014','#ffffff30','#121a2299');X.fillRect(0,-w/2,d,w)
 X.fillStyle='#1c2428c4';X.fillRect(d*.65,-w/2,1.7,w)
 X.fillStyle='#d8cda78a';X.fillRect(d*.64,-w/2,.6,w);X.restore()
 }
 X.restore()
}
// Distances are in deck coordinates. Animation state never enters a saved game.
const strides=new WeakMap()
function easePose(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function quietPace(){return typeof keys!=='undefined'&&(keys.ShiftLeft||keys.ShiftRight)}
function motionStep(c,dx,dt,ladderY){
 let q=strides.get(c)
 if(!q){q={phase:0,mix:0,run:0,rung:null,grip:0};strides.set(c,q)}
 const climbing=ladderY!=null
 const speed=climbing||c.swim||c.out||c.knock>0?0:Math.min(160,Math.abs(dx)/Math.max(dt,.001))
 const run=easePose((speed-55)/50)
 q.run+=(run-q.run)*(1-Math.exp(-dt*14))
 q.mix+=(easePose(speed/30)-q.mix)*(1-Math.exp(-dt*21))
 q.grip+=clamp((climbing?1:0)-q.grip,-dt*7,dt*7)
 const last=q.phase
 const length=lerp(36,63,q.run)
 if(speed>0&&Math.abs(dx)<15)q.phase+=dx*c.face/length
 if(q.mix<.01&&!speed)q.phase=0
 const rung=climbing?Math.floor((ladderY+2)/20):null
 const contact=climbing?rung!==q.rung&&q.rung!==null:speed>15&&Math.floor(q.phase*2)!==Math.floor(last*2)
 q.rung=rung
 if(!contact||c.dead||c.uncon||(!c.station&&!climbing&&!c.ground))return
 bootContact14(c,q,climbing)
}
// Solve for a signed bend. Angles are measured from the downward vertical.
function bendTo(dx,dy,a,b,side){
 const d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+.05,a+b-.015)
 const base=Math.atan2(dx,dy)
 return [base+side*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),side*Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1))]
}
function stepPose(c,low,t){
 const q=strides.get(c)||{phase:(c.anim||0)*.2,mix:0,run:0,grip:c.climb?1:0}
 const run=q.run,move=q.mix,grip=q.grip
 const phase=q.phase-Math.floor(q.phase),tau=2*Math.PI
 const duration=lerp(.61,.345,run),length=lerp(36,63,run)/1.115
 const arm=Math.cos(tau*(phase-duration*.5+.21))*move
 const breath=Math.sin(t*2.25+(c.id||0)*.9)
 const hip=low?14:23
 const cycle=phase*2%1
 // Feet travel backwards at deck speed while loaded. Swing returns the ankle
 // with matching endpoint velocities and a higher heel recovery in a run.
 function foot(p,side){
  const u=clamp((p-duration)/(1-duration),0,1),swing=Math.sin(Math.PI*u)
  const x=length*(duration*.5-p+easePose(u))
  const lift=swing*swing*(4.6+run*6.9)*(1+.36*Math.cos(u*Math.PI))
  return {x:lerp(side*3.45,x,move)*(low?.65:1),y:hip-1.65-lift*move,
    roll:move*(swing*(1-u)*(.72+.65*run)-.13*Math.cos(Math.PI*2*p))}
 }
 const l=foot(phase,1),r=foot((phase+.5)%1,-1)
 if(low){l.y-=.7;r.y-=.7}
 const limit=f=>f.y-Math.sqrt(Math.max(0,21.74**2-f.x**2))
 let drop=Math.max(limit(l),limit(r),move*(.64+.65*run-(.58+run*1.45)*Math.cos(tau*(cycle-.77))))
 // сломанная нога: без шины — поджата, прыжки на здоровой; с шиной — короткий шаг и проседание; обе — идёт на корточках
 const LB=c.lb&&c.lb.rl&&c.lb.ll?c.lb:null,bR=LB&&(fractureIn(c,'rl')||fractureIn(c,'rl',true)),bL=LB&&(fractureIn(c,'ll')||fractureIn(c,'ll',true)),limp=grip>0||low||c.swim?0:(bR&&bL?3:bR?1:bL?2:0)
 if(limp===1||limp===2){const bad=limp===1?r:l,good=limp===1?l:r,sp=!fractureIn(c,limp===1?'rl':'ll'),pb=limp===1?(phase+.5)%1:phase
  if(sp){bad.x*=.45;const st=pb<duration?Math.sin(Math.PI*pb/duration):0;drop=Math.max(limit(good),limit(bad))+move*2.2*st}
  else{bad.x=lerp(bad.x,limp===1?-3.5:-2.5,.85);bad.y=hip-1.65-5.5-move*1.5*Math.sin(tau*phase);bad.roll=.35
   drop=Math.max(limit(good),move*(1.6-2.6*Math.cos(tau*cycle)))}}
 const ck=grip>0?0:clamp(Math.max(c.crouchK||0,limp===3?1:0),0,1)
 const cdrop=8.5*ck
 if(ck>.01){drop+=cdrop;l.x+=2.2*ck;r.x-=2.2*ck}
 const lean=(.036+.145*run)*move+.009*breath+.1*ck
 const sway=.35*Math.sin(tau*phase)*move
 let ba=.075+arm*(.42+.27*run)-run*move*.41,bb=.36+move*(.15+run*.85)
 let aa=-.12-arm*(.42+.27*run)-run*move*.4-.3*ck,ab=.39+move*(.14+run*.9)+.3*ck
 ba-=.25*ck;bb+=.3*ck
 // обе ноги сломаны (хоть одна без шины): ползёт на руках, ноги волочатся; тело лёжа рисует drawChar (pose.crawl)
 if(limp===3&&legFrac(c)){const s=Math.sin(tau*phase)*move,leg=bendTo(.8,hip-1.65,11.2,10.6,1),leg2=bendTo(-.8,hip-1.65,11.2,10.6,1)
  return {left:leg,right:leg2,aa:2.25+.6*s,ab:.35+.5*Math.max(0,-s),ba:2.25-.6*s,bb:.35+.5*Math.max(0,s),shift:0,drop:0,cdrop:0,lean:0,sway:0,breath,rollL:0,rollR:0,crawl:1}}
 let shift=0
 if(grip>0){
  const scale=low?1:1.115
  const y=c.y-1.25
  // A hand and the opposite boot stay on the same rung through the load phase.
  const contact=(height,offset)=>{
   const f=(y-height-offset)/40+.26,p=f-Math.floor(f)
   const u=clamp((p-.52)/.48,0,1)
   return {dy:((Math.floor(f)+easePose(u))*40+offset-y)/scale,arc:Math.sin(Math.PI*u)**2}
  }
  const f1=contact(11,0),f2=contact(11,20),h1=contact(41,30),h2=contact(41,10)
  const wave=Math.sin(y*Math.PI/10)
  shift=grip*(-7.6+.7*wave);drop=lerp(drop,.45+.65*wave,grip)
  for(const [f,target,side] of [[l,f1,1],[r,f2,-1]]){
   f.x=lerp(f.x,5.8-target.arc*3.6-side,grip)
   f.y=lerp(f.y,hip+target.dy-1.6,grip)
   f.roll=lerp(f.roll,.16*target.arc,grip)
  }
  function hand(h,x){
   const [a,b]=bendTo(8.7-x-h.arc*4.6,37+h.dy-drop,8.5,9,-1)
   return [a,-b]
  }
  const near=hand(h1,-1),far=hand(h2,-1.6)
  aa=lerp(aa,near[0],grip);ab=lerp(ab,near[1],grip)
  ba=lerp(ba,far[0],grip);bb=lerp(bb,far[1],grip)
 }
 const left=bendTo(l.x,l.y-drop,11.2,10.6,1),right=bendTo(r.x,r.y-drop,11.2,10.6,1)
 return {left,right,aa,ab,ba,bb,shift,drop,cdrop,lean:lerp(lean,.09,grip),sway,breath,rollL:l.roll,rollR:r.roll}
}
function upperPose(g,p){
 if(!p)return
 g.translate(p.sway,-23);g.rotate(p.lean);g.scale(1,1+p.breath*.007);g.translate(0,23)
}
// раны на голени в её координатах (ось x = cx, от колена y=0 до стопы y=len): бинт — полоски, шина — планка, кровь — пятно
let SHINMARK=null
function shinMark(L,cx,w,len){X.save();X.lineCap='round'
 if(L.fr&&L.sp){X.strokeStyle='#6e5a3e';X.lineWidth=.9;X.beginPath();X.moveTo(cx+w*.2,len*.12);X.lineTo(cx+w*.2,len*.8);X.stroke()}
 if(L.bd>0||L.fr&&L.sp){X.strokeStyle='rgba(214,204,182,.82)';X.lineWidth=.8;for(const k of[.3,.46,.62]){X.beginPath();X.moveTo(cx-w*.17,len*k);X.lineTo(cx+w*.17,len*k+.4);X.stroke()}}
 if(L.bl>0){X.fillStyle=`rgba(140,12,12,${L.bd>0?.5:.75})`;X.beginPath();X.ellipse(cx,len*.4,w*.1,.9+L.bl*.25,0,0,7);X.fill()}
 else if(L.fr&&!L.sp){X.fillStyle='rgba(90,40,70,.45)';X.beginPath();X.arc(cx,len*.42,w*.1,0,7);X.fill()}
 X.restore()}
function shinAndBoot(kx,ky,a,w,len,roll){
 const im=pressureArt.gear,[sx,sy,sw,sh]=clothing[6]
 X.save();X.translate(kx,ky);X.rotate(-a)
 crewFrame(im,sx,sy,sw,sh*.79,-w*.35,-w*.22,w,len+w*.24)
 if(SHINMARK)shinMark(SHINMARK,w*.02,w,len)
 X.translate(0,len);X.rotate(a+roll)
 crewFrame(im,sx,sy+sh*.705,sw,sh*.295,-w*.35,-2.6,w,4.25)
 X.restore()
}

// Dry heel, delayed sole, deck resonance and surface noise. Reuse PCM for
// the lifetime of this audio context instead of building nodes per impact.
function bootBuffer14(surface,variant){
 const key='boot_'+surface+variant
 if(BUF[key])return key
 const rate=AC.sampleRate,b=AC.createBuffer(1,Math.round(rate*.31),rate)
 const data=b.getChannelData(0),rung=surface==='rung',wet=surface==='wet'
 let seed=98765+variant*661,lo=0,mid=0,peak=0
 const pitch=.947+variant*.028,delay=rung?.023:.056+variant*.004
 for(let j=0;j<data.length;j++){
  const t=j/rate,u=t-delay,n=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
  lo+=.032*(n-lo);mid+=.21*(n-mid)
  const heel=Math.exp(-51*t),sole=u>0?(1-Math.exp(-490*u))*Math.exp(-42*u):0
  const f=2*Math.PI*pitch*t
  let v=(lo*2.4+(mid-lo)*.6+n*.088)*(heel+sole*.52)
  v+=.32*Math.sin(f*(rung?202:83)+1.7*(1-Math.exp(-94*t)))*Math.exp(-36*t)
  v+=(Math.sin(f*(rung?642:173))*.12+Math.sin(f*(rung?1027:339))*.048)*Math.exp(-(rung?21:32)*t)
  if(wet)v=v*.53+(mid-lo)*1.7*(1-Math.exp(-90*t))*Math.exp(-16*t)+.13*Math.sin(f*(328+2260*t))*sole
  data[j]=v*Math.min(1,t*1000)*Math.min(1,(data.length-j)/200);peak=Math.max(peak,Math.abs(data[j]))
 }
 for(let j=0;j<data.length;j++)data[j]*=.89/peak
 BUF[key]=b
 return key
}
function bootContact14(c,q,climbing){
 if(!AC||!sndOn||paused||!S)return
 const own=c.station?c===ST?.p:c===S.P
 if(!c.station&&S.onSt||c.station&&!S.onSt)return
 const listener=c.station?ST.p:S.P,dx=c.x-listener.x
 if(!own&&Math.abs(dx)>370)return
 const surface=climbing?'rung':!c.station&&c.wasWet?'wet':'deck'
 q.beat=((q.beat??0)+1)%4
 const vol=(climbing?.21:lerp(.18,.31,q.run))*(c.suit?1.12:1)
 const rate=(c.suit?.84:.96)+.06*q.run+.025*Math.sin(c.id+q.beat*4)
 const sound=bootBuffer14(surface,q.beat)
 if(own)play(sound,vol,rate,q.beat%2?.055:-.055)
 else if(c.station)play(sound,vol*(c.f===listener.f?.32:.09)*(1-Math.abs(dx)/370),rate,dx/380)
 else playAt(sound,vol*.43,rate,c.x,c.y,c.room)
}
