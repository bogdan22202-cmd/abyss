'use strict';
/* Оригинальные растровые материалы; до загрузки работают прежние модели Canvas. */
const PAINTED={images:{},loaded:null};
// Пиксельные pivots частей: локальная ось +X направлена к голове/концу сегмента.
// Бур сидит в гнезде на лбу головы (пиксель [58,34] head-v2) и не толще этого гнезда.
const CRAWL_DRILL_MOUNT={x:8.2,y:-3.7,sx:.6,sy:.42};
const CRAWL_PARTS={
 thorax:{file:'thorax-v2',pivot:[48,54],scale:[.23,.23]},
 abdomen:{file:'abdomen-v2',pivot:[84,40],scale:[.22,.22]},
 head:{file:'head-v2',pivot:[16,50],scale:[.20,.23]},
 finger:{file:'finger-v2',pivot:[9,16],scale:[.17,.20]},
 drill:{file:'drill',pivot:[4,16],scale:[.25,.35]},
 leg:{file:'leg',pivot:[7,10],tip:[58,10]}
};
PAINTED.crawlLoaded=Promise.all(Object.values(CRAWL_PARTS).map(part=>new Promise(resolve=>{
 const img=new Image();PAINTED.images['crawl_'+part.file]=img;
 img.onload=()=>resolve();img.onerror=()=>resolve();img.src='assets/painted/creatures/crawl/'+part.file+'.webp';
})));
PAINTED.loaded=Promise.all(['engine','wall','battery','pump','reactor','cabinet','console','oxygen'].map(name=>new Promise(resolve=>{
 const img=new Image();PAINTED.images[name]=img;img.onload=()=>resolve();img.onerror=()=>resolve();img.src='assets/painted/'+name+'.webp';
}))).then(()=>{if(typeof buildArt==='function'){INT=null;EXT=null}if(typeof S!=='undefined'&&S)S.wires=null});
function paintedReady(name){const image=PAINTED.images[name];return image&&image.complete&&image.naturalWidth>0}
const LURK_PARTS={body:{file:'body',pivot:[85,56],scale:[.35,.38]},jaw:{file:'jaw',pivot:[14,36],scale:[.28,.3]},stalk:{file:'stalk',pivot:[4,8],tip:[60,8]}};
PAINTED.lurkLoaded=Promise.all(Object.values(LURK_PARTS).map(p=>new Promise(resolve=>{const im=new Image();PAINTED.images['lurk_'+p.file]=im;im.onload=im.onerror=()=>resolve();im.src='assets/painted/creatures/lurk/'+p.file+'.webp'})));
function lurkRig(m,t,dead){
 const tm=dead?0:t,body={x:0,y:0,a:0},jaw={...crawlPoint(body,-6,9),a:dead?.18:m.st==='ch'?.3+.25*(1+Math.sin(tm*7)):.03+Math.min(1,m.bite||0)*.55};
 const stalk=[{x:-2,y:-17}],angles=dead?[-.2,.1,.3,.6,.9,1.3,1.5]:[-1.5,-1.3,-1,-.6,-.1,.45,.95];
 angles.forEach((a,i)=>{const p=stalk.at(-1),q=a+(dead?0:.07*Math.sin(tm*2+i*.6));stalk.push({x:p.x+Math.cos(q)*5,y:p.y+Math.sin(q)*5})});
 return{body,jaw,stalk,bulb:{...stalk.at(-1)},eye:{x:11.4,y:-12},up:Math.cos(m.ang||0)<0?-1:1,hide:m.st==='hide'&&!dead};
}
function paintedLurkPart(name,pose){const p=LURK_PARTS[name],im=PAINTED.images['lurk_'+name];X.save();X.translate(pose.x,pose.y);X.rotate(pose.a);X.drawImage(im,-p.pivot[0]*p.scale[0],-p.pivot[1]*p.scale[1],im.naturalWidth*p.scale[0],im.naturalHeight*p.scale[1]);X.restore()}
function paintedLurk(m,t,fl){
 if(!Object.keys(LURK_PARTS).every(k=>paintedReady('lurk_'+k)))return false;
 const dead=MDEAD,r=lurkRig(m,t,dead);X.save();X.translate(m.x,m.y);X.rotate(m.ang||0);X.scale(1,r.up);if(fl&&!dead)X.filter='brightness(2)';
 X.save();if(r.hide)X.globalAlpha*=.35;
 const p=LURK_PARTS.stalk,im=PAINTED.images.lurk_stalk;
 for(let i=1;i<r.stalk.length;i++){const a=r.stalk[i-1],b=r.stalk[i];X.save();X.translate(a.x,a.y);X.rotate(Math.atan2(b.y-a.y,b.x-a.x));X.scale(5/(p.tip[0]-p.pivot[0]),1.7/im.naturalHeight);X.drawImage(im,-p.pivot[0],-p.pivot[1]);X.restore()}
 // Челюсть под щекой: шарнир закрыт родной тканью верхней части головы.
 paintedLurkPart('jaw',r.jaw);paintedLurkPart('body',r.body);X.restore();
 X.fillStyle=dead?'#242720':'#ffef8a';X.beginPath();X.ellipse(r.eye.x,r.eye.y,1.5,1,0,0,7);X.fill();
 X.fillStyle=dead?'#343e32':`rgba(200,255,220,${.6+.4*Math.sin(t*3+(m.ph||0))})`;X.shadowColor='#c8ffdc';X.shadowBlur=dead?0:16;X.beginPath();X.arc(r.bulb.x,r.bulb.y,2.7,0,7);X.fill();X.shadowBlur=0;X.restore();return true;
}
const GRAB_PARTS={
 mantle:{file:'mantle',pivot:[150,56],scale:[.5,.5]},
 head:{file:'head',pivot:[20,40],scale:[.32,.36]},
 fin:{file:'fin',pivot:[78,48],scale:[.45,.45]},
 tentacle:{file:'tentacle',pivot:[4,12],tip:[60,12]},
 tip:{file:'tip',pivot:[5,12],tip:[59,12]}
};
PAINTED.grabLoaded=Promise.all(Object.values(GRAB_PARTS).map(p=>new Promise(resolve=>{
 const im=new Image();PAINTED.images['grab_'+p.file]=im;im.onload=im.onerror=()=>resolve();im.src='assets/painted/creatures/grab/'+p.file+'.webp';
})));
function paintedGrabReady(){return Object.values(GRAB_PARTS).every(p=>paintedReady('grab_'+p.file))}
// Копия цепочки: постоянные звенья, последний сустав IK сохраняет точку хвата.
function grabChain(src,len){
 if(src.length<2)return src.map(p=>({x:p.x,y:p.y}));
 const out=[{x:src[0].x,y:src[0].y}],n=src.length-1;
 for(let i=1;i<=n-2;i++){const a=out[i-1],dx=src[i].x-src[i-1].x,dy=src[i].y-src[i-1].y,d=Math.hypot(dx,dy)||1;out.push({x:a.x+dx/d*len,y:a.y+dy/d*len})}
 if(n===1){const a=out[0],dx=src[1].x-a.x,dy=src[1].y-a.y,d=Math.hypot(dx,dy)||1;out.push({x:a.x+dx/d*len,y:a.y+dy/d*len});return out}
 const a=out[n-2],b=src[n-1],c=src[n],cross=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),ik=crawlIK(a,c,len,len,cross<0?1:-1);
 out.push(ik.b,ik.c);return out;
}
// Чистая поза: читает физические ropes, не шагает Verlet и не меняет m/S.
function grabRig(m,t,ang,ropes,dead){
 const up=Math.cos(ang)<0?-1:1,c=Math.cos(ang),s=Math.sin(ang),tm=dead?0:t;
 const mantle={x:0,y:0,a:dead?0:Math.sin(tm*2)*.018};
 const head={...crawlPoint(mantle,14,0),a:mantle.a+(dead?0:Math.sin(tm*2+.8)*.035)};
 const fins=[{...crawlPoint(mantle,-22,-13),a:mantle.a-.1+Math.sin(tm*2.4)*.12,side:1},{...crawlPoint(mantle,-20,13),a:mantle.a+.1-Math.sin(tm*2.4)*.12,side:-1}];
 const chains=ropes.map((r,k)=>{const src=r.p.map(p=>{const dx=p.x-m.x,dy=p.y-m.y;return{x:dx*c+dy*s,y:(-dx*s+dy*c)*up}});return{points:grabChain(src,r.seg),width:17-k*.7,len:r.seg}});
 return{mantle,head,fins,chains,up};
}
function paintedGrabPart(name,pose,flip=1){const p=GRAB_PARTS[name],im=PAINTED.images['grab_'+p.file];X.save();X.translate(pose.x,pose.y);X.rotate(pose.a);X.scale(1,flip);X.drawImage(im,-p.pivot[0]*p.scale[0],-p.pivot[1]*p.scale[1],im.naturalWidth*p.scale[0],im.naturalHeight*p.scale[1]);X.restore()}
function paintedGrabLink(name,a,b,width){const p=GRAB_PARTS[name],im=PAINTED.images['grab_'+p.file],d=Math.hypot(b.x-a.x,b.y-a.y);X.save();X.translate(a.x,a.y);X.rotate(Math.atan2(b.y-a.y,b.x-a.x));X.scale(d/(p.tip[0]-p.pivot[0]),width/im.naturalHeight);X.drawImage(im,-p.pivot[0],-p.pivot[1]);X.restore()}
function grabArm(ch,dead){
 const P=ch.points,n=P.length-1;if(n<2)return;const m=n-1,W=i=>ch.width*(1-.6*i/n)*.5,L=[],R=[],N=[];
 for(let i=0;i<=m;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=W(i);N.push([nx,ny]);L.push({x:P[i].x-nx*w,y:P[i].y-ny*w});R.push({x:P[i].x+nx*w,y:P[i].y+ny*w})}
 const smooth=(pts,first)=>{if(first)X.moveTo(pts[0].x,pts[0].y);else X.lineTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++)X.quadraticCurveTo(pts[i].x,pts[i].y,(pts[i].x+pts[i+1].x)/2,(pts[i].y+pts[i+1].y)/2);const e=pts.at(-1);X.lineTo(e.x,e.y)};
 X.beginPath();smooth(L,true);smooth(R.slice().reverse(),false);X.closePath();
 X.fillStyle=dead?'#3e2431':'#4e2236';X.fill();X.strokeStyle='#170b12';X.lineWidth=1.1;X.lineJoin='round';X.stroke();
 // мышечный тёмный низ и бирюзовый гребень сверху — тоже сплошными линиями
 X.lineCap='round';X.strokeStyle=dead?'rgba(30,50,52,.6)':'rgba(52,86,86,.6)';X.beginPath();for(let i=0;i<=m;i++){const w=W(i)*.5,x=P[i].x-N[i][0]*w,y=P[i].y-N[i][1]*w;i?X.lineTo(x,y):X.moveTo(x,y)}X.lineWidth=Math.max(.8,W(m)*.35);X.stroke();
 X.strokeStyle='rgba(20,8,16,.35)';X.beginPath();for(let i=0;i<=m;i++){const w=W(i)*.55,x=P[i].x+N[i][0]*w,y=P[i].y+N[i][1]*w;i?X.lineTo(x,y):X.moveTo(x,y)}X.lineWidth=Math.max(1,W(m)*.6);X.stroke();
 // ряд присосок снизу, мельче к концу
 X.fillStyle=dead?'rgba(110,96,88,.6)':'rgba(160,128,122,.7)';for(let i=0;i<m;i++)for(const f of [.5]){const a=P[i],b=P[i+1],w=W(i+f),x=a.x+(b.x-a.x)*f+N[i][0]*w*.78,y=a.y+(b.y-a.y)*f+N[i][1]*w*.78;X.beginPath();X.ellipse(x,y,Math.max(.5,w*.26),Math.max(.4,w*.17),Math.atan2(b.y-a.y,b.x-a.x),0,7);X.fill()}
 // коготь: последнее звено, корень спрятан в конце ленты
 const a=P[m],b=P[n],ex={x:a.x+(b.x-a.x)*1.5,y:a.y+(b.y-a.y)*1.5},bk={x:a.x-(b.x-a.x)*.3,y:a.y-(b.y-a.y)*.3};paintedGrabLink('tip',bk,ex,W(m)*2.6);
}
function paintedGrab(m,t,fl,ang,ropes){
 if(!paintedGrabReady())return false;
 const dead=MDEAD,r=grabRig(m,t,ang,ropes,dead);X.save();X.translate(m.x,m.y);X.rotate(ang);X.scale(1,r.up);if(fl&&!dead)X.filter='brightness(2)';
 paintedGrabPart('fin',r.fins[1],-1);
 // Вся ткань щупальца нарисована отдельными перекрывающимися звеньями.
 // Щупальце — одна гладкая лента по цепочке (без повторяющихся звеньев); на конце рисованный коготь tip.webp.
 const arms=near=>{for(let k=r.chains.length-1;k>=0;k--){if((k<3)!==near)continue;X.save();if(!near)X.globalAlpha*=.8;grabArm(r.chains[k],dead);X.restore()}};
 arms(false);arms(true);paintedGrabPart('head',r.head);paintedGrabPart('mantle',r.mantle);paintedGrabPart('fin',r.fins[0]);
 const eye=crawlPoint(r.head,17.4,-4.2);X.fillStyle=dead?'#231b26':'#ffcf71';X.shadowColor='#ffb84c';X.shadowBlur=dead?0:10;X.beginPath();X.ellipse(eye.x,eye.y,2.4,1.8,r.head.a,0,7);X.fill();X.shadowBlur=0;X.fillStyle='#130e17';X.fillRect(eye.x-.5,eye.y-1.5,1,3);
 X.restore();return true;
}
function paintedCrawlPart(part){const im=PAINTED.images['crawl_'+part.file],sx=part.scale[0],sy=part.scale[1];X.drawImage(im,-part.pivot[0]*sx,-part.pivot[1]*sy,im.naturalWidth*sx,im.naturalHeight*sy)}
function paintedCrawlLeg(ax,ay,bx,by,width){
 const p=CRAWL_PARTS.leg,im=PAINTED.images.crawl_leg,len=Math.hypot(bx-ax,by-ay),unit=p.tip[0]-p.pivot[0];
 X.save();X.translate(ax,ay);X.rotate(Math.atan2(by-ay,bx-ax));X.scale(len/unit,width/im.naturalHeight);
 X.drawImage(im,-p.pivot[0],-p.pivot[1]);X.restore();
}
// Чистая кинематика: поза не записывается в тварь, S или сохранение.
function crawlPoint(p,x,y){const c=Math.cos(p.a),s=Math.sin(p.a);return{x:p.x+x*c-y*s,y:p.y+x*s+y*c}}
function crawlIK(a,b,l1,l2,bend){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),r=Math.max(Math.abs(l1-l2)+.001,Math.min(l1+l2-.001,d));
 const angle=Math.atan2(dy,dx),q=Math.acos(Math.max(-1,Math.min(1,(l1*l1+r*r-l2*l2)/(2*l1*r))));
 const foot={x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r};
 return{a,b:{x:a.x+Math.cos(angle+bend*q)*l1,y:a.y+Math.sin(angle+bend*q)*l1},c:foot};
}
// Локальная ось рига: +X к голове, +Y к брюху. gnd(wx)→wy — высота дна в мире: стопы ставятся на рельеф.
function crawlRig(x,y,ang,t,sc,latch,inside,dead,bite,gnd){
 const tm=dead?0:t,up=Math.cos(ang)<0?-1:1,ca=Math.cos(ang),sa=Math.sin(ang),swim=!latch&&!inside&&!gnd&&!dead,ground=latch?16:inside?9/sc:16;
 // точка дна под локальной x: вертикально вниз в мире, обратно в локальные координаты
 const floorAt=lx=>{if(!gnd)return{x:lx,y:ground};const px=lx*sc,py=ground*sc*up,wx=x+px*ca-py*sa,dx=wx-x,dy=gnd(wx)-y;return{x:(dx*ca+dy*sa)/sc,y:(-dx*sa+dy*ca)/(sc*up)}};
 const legs=[],claws=[];let torso,abdomen,head;
 if(swim){
  // плавание: брасс клешнями, лапы гребут волной назад, брюшко работает как хвост
  const q=tm*1.4,w=2*Math.PI*q;
  torso={x:-.8*Math.cos(w),y:.9*Math.sin(w),a:.08*Math.sin(w-.6)};
  abdomen={...crawlPoint(torso,-7,0),a:torso.a+.32*Math.sin(w-1.4)};
  head={...crawlPoint(torso,7,-1),a:torso.a+.07*Math.sin(w+.7)-Math.min(1,bite||0)*.2};
  for(let side=1;side>=0;side--)for(let k=0;k<4;k++){
   const hip=crawlPoint(torso,-8+k*4.5,3),pw=2*Math.PI*(tm*2.1-k*.17+side*.5),th=torso.a+2.3+.5*Math.sin(pw),r=14.5+4.5*Math.cos(pw);
   const target={x:hip.x+Math.cos(th)*r,y:hip.y+Math.sin(th)*r};
   legs.push({...crawlIK(hip,target,11,12,-1),side,stance:false,target});
  }
  for(let side=1;side>=0;side--){
   const ws=w-side*.35,shoulder=crawlPoint(torso,4,2),wrist=crawlPoint({...shoulder,a:torso.a},9+5.5*Math.cos(ws),4+5*Math.sin(ws));
   claws.push({...crawlIK(shoulder,wrist,7,8,side?-1:1),side,angle:torso.a+.15+.45*Math.sin(ws-.4),open:.12+.42*(1+Math.cos(ws+.5))/2});
  }
  return{torso,abdomen,head,legs,claws,ground,swim:true};
 }
 torso={x:latch?-3-.6*Math.sin(tm*6):0,y:ground-16+(dead?0:.6*Math.sin(tm*8)),a:latch?-1.1+.07*Math.sin(tm*4):dead?.05:.09*Math.sin(tm*6)};
 abdomen={...crawlPoint(torso,-7,0),a:torso.a+(dead?.22:.24*Math.sin(tm*6-1))};
 head={...crawlPoint(torso,7,-1),a:latch?.04*Math.sin(tm*18):torso.a+(dead?.12:.15*Math.sin(tm*6+1))-(!dead?Math.min(1,bite||0)*.2:0)};
 if(dead&&!latch){
  // труп: мышцы расслаблены. Тонет — лапы обвисли; лежит на палубе/дне — брюхом на полу, лапы разъехались по рельефу
  const lying=inside||!!gnd,base=lying?floorAt(0).y:ground;
  torso={x:0,y:lying?base-6:0,a:lying&&gnd?(floorAt(6).y-floorAt(-6).y)/12*.6:.04};
  abdomen={...crawlPoint(torso,-7,0),a:torso.a+(lying?.1:.3)};head={...crawlPoint(torso,7,-1),a:torso.a+(lying?.18:.35)};
  for(let side=1;side>=0;side--)for(let k=0;k<4;k++){const hip=crawlPoint(torso,-8+k*4.5,3);let target;
   if(lying){const f=floorAt(hip.x+(k-1.5)*9+side*3);target={x:f.x,y:f.y}}else target={x:hip.x+(k-1.5)*4-2+side*2,y:hip.y+15-side*2-Math.abs(k-1.5)};
   legs.push({...crawlIK(hip,target,11,12,lying?(k<2?1:-1):-1),side,stance:lying,target})}
  for(let side=1;side>=0;side--){const shoulder=crawlPoint(torso,4,2);let wrist;if(lying){const f=floorAt(shoulder.x+13+side*3);wrist={x:f.x,y:f.y-3.5}}else wrist={x:shoulder.x+4+side*2,y:shoulder.y+12};
   claws.push({...crawlIK(shoulder,wrist,7,8,side?-1:1),side,angle:lying?-.3+side*.12:1.1,open:.08})}
  return{torso,abdomen,head,legs,claws,ground,dead:true};
 }
 const stride=8/.68,travel=x*up/sc;
 for(let side=1;side>=0;side--)for(let k=0;k<4;k++){
  // поочерёдная походка: соседние лапы и пары левая/правая в противофазе
  const phase=dead?0:((inside||gnd?travel/stride:tm*1.7)+((k+side)%2)*.5+k*.07)%1,ph=(phase+1)%1,stance=ph<.68;
  const u=(ph-.68)/.32,sweep=stance?4-ph/.68*8:-4+(u*u*(3-2*u))*8,lift=stance||dead?0:Math.sin(u*Math.PI)*5;
  const hip=crawlPoint(torso,-8+k*4.5,3);let target;
  if(latch)target={x:11,y:10-k*5-side*3};
  else{const f=floorAt(-10+k*7+sweep+side*1.5);target={x:f.x,y:(dead?f.y-3:f.y)-lift}}
  legs.push({...crawlIK(hip,target,11,12,k<2?1:-1),side,stance:latch||stance,target});
 }
 for(let side=1;side>=0;side--){
  const shoulder=crawlPoint(torso,4,2);let wrist=latch?{x:13,y:side?-10:11}:{x:15+Math.sin(tm*5+side*2)*2,y:ground-7+side*3};
  if(gnd&&!latch){const f=floorAt(wrist.x);wrist={x:wrist.x,y:Math.min(wrist.y,f.y-2)}}
  claws.push({...crawlIK(shoulder,wrist,7,8,side?-1:1),side,angle:latch?(side?-.95:.65):-.22+Math.sin(tm*4+side*2)*.18,open:dead?.08:latch?.12+.06*Math.sin(tm*9+side):.3+.25*(1+Math.sin(tm*5+side*2))});
 }
 return{torso,abdomen,head,legs,claws,ground};
}
function paintedCrawlAt(part,pose){X.save();X.translate(pose.x,pose.y);X.rotate(pose.a);paintedCrawlPart(part);X.restore()}
function paintedCrawlClaw(c){
 paintedCrawlLeg(c.a.x,c.a.y,c.b.x,c.b.y,5);paintedCrawlLeg(c.b.x,c.b.y,c.c.x,c.c.y,4.4);
 X.save();X.translate(c.c.x,c.c.y);X.rotate(c.angle);
 // Оба пальца скрывают проксимальные шарниры под общей ладонью.
 for(const side of [-1,1]){X.save();X.translate(2,side*.8);X.rotate(side*c.open);X.scale(1,-side);paintedCrawlPart(CRAWL_PARTS.finger);X.restore()}
 paintedCrawlLeg(-2,0,3,0,4.5);X.restore();
}
function paintedCrawl(x,y,ang,t,fl,bite,sc,latch,inside=false,gnd=null){
 if(!Object.values(CRAWL_PARTS).every(p=>paintedReady('crawl_'+p.file)))return false;
 const dead=MDEAD,up=Math.cos(ang)<0?-1:1,rig=crawlRig(x,y,ang,t,sc,latch,inside,dead,bite,gnd);
 X.save();X.translate(x,y);X.rotate(ang);X.scale(sc,sc*up);if(fl&&!dead)X.filter='brightness(2)';
 for(const side of [1,0]){
  X.save();if(side)X.globalAlpha*=.6;
  for(const leg of rig.legs)if(leg.side===side){
   paintedCrawlLeg(leg.a.x,leg.a.y,leg.b.x,leg.b.y,4.6);paintedCrawlLeg(leg.b.x,leg.b.y,leg.c.x,leg.c.y,3.5);
   // Маленький крюк стопы. Крепление спрятано последним сегментом ноги.
   X.save();X.translate(leg.c.x-(latch?.9:0),leg.c.y-(latch||rig.swim?0:.9));X.rotate(latch?-Math.PI/2:rig.swim?Math.atan2(leg.c.y-leg.b.y,leg.c.x-leg.b.x)-.4:0);X.scale(.38,.38);paintedCrawlPart(CRAWL_PARTS.finger);X.restore();
  }
  if(side)paintedCrawlClaw(rig.claws[0]);X.restore();
 }
 paintedCrawlAt(CRAWL_PARTS.abdomen,rig.abdomen);
 // Мягкая шея под перекрытием панциря, без открытых кругов/гнёзд.
 X.strokeStyle='#39283d';X.lineWidth=6;X.lineCap='round';X.beginPath();X.moveTo(rig.abdomen.x,rig.abdomen.y);X.lineTo(rig.head.x+2,rig.head.y);X.stroke();
 X.save();X.translate(rig.head.x,rig.head.y);X.rotate(rig.head.a);
 paintedCrawlPart(CRAWL_PARTS.head);
 const dm=CRAWL_DRILL_MOUNT;X.save();X.translate(dm.x,dm.y);X.scale(dm.sx,dm.sy);const phase=dead?0:t*(latch?60:18),roll=dead?0:(1-Math.cos(phase))*.5;
 paintedCrawlPart(CRAWL_PARTS.drill);if(roll>0){X.save();X.globalAlpha*=roll;X.scale(1,-1);paintedCrawlPart(CRAWL_PARTS.drill);X.restore()}
 if(!dead){X.beginPath();X.moveTo(0,-5);X.lineTo(14,0);X.lineTo(0,5);X.closePath();X.clip();X.strokeStyle='rgba(238,225,198,.55)';X.lineWidth=.7;X.beginPath();for(let i=0;i<=28;i++){const xx=i*.5,yy=Math.sin(phase-xx*1.3)*(1-xx/14)*4.8;i?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}X.restore();
 X.fillStyle=dead?'#25232b':'#ffdf8a';X.shadowColor='#ffcd66';X.shadowBlur=dead?0:4;X.beginPath();X.ellipse(6.7,-3.3,.8,.55,-.1,0,7);X.fill();X.shadowBlur=0;
 if(!dead&&latch){X.fillStyle='#ffd36b';const tip=dm.x+14*dm.sx;for(let k=0;k<3;k++){const age=(t*8+k*.31)%1;X.globalAlpha*=1-age;X.fillRect(tip+age*4,dm.y+Math.sin(k*2+t)*age*5,.8,.8)}}X.restore();
 X.save();X.translate(rig.torso.x,rig.torso.y);X.rotate(rig.torso.a);
 // Торцевые гнёзда технических заготовок закрыты соседними пластинами.
 X.beginPath();X.rect(-8,-16,16,24);X.clip();paintedCrawlPart(CRAWL_PARTS.thorax);X.restore();
 paintedCrawlClaw(rig.claws[1]);X.restore();return true;
}
function paintedWall(g,r,i){if(!paintedReady('wall')||![5,6,8,13,14,15,21].includes(i))return;
 g.save();g.globalAlpha=.32;const im=PAINTED.images.wall,unit=128;
 for(let y=r.top;y<r.floor;y+=unit)for(let x=r.L;x<r.R;x+=unit)g.drawImage(im,x,y,unit,unit);g.restore();
}
function paintedSurface(x,y,w,h,r=3){if(!paintedReady('wall'))return;X.save();X.beginPath();X.roundRect(x,y,w,h,r);X.clip();X.globalAlpha=.19;X.drawImage(PAINTED.images.wall,x,y,w,h);X.restore()}
function paintedCabinet(d,t,on){if(!['locker','med','magazine','fab','o2fill'].includes(d.k)||!paintedReady('cabinet'))return false;const im=PAINTED.images.cabinet,ratio=im.naturalHeight/im.naturalWidth,w=Math.min(d.k==='fab'?42:d.k==='magazine'?39:28,(ROOMS[d.r].ht*T-12)/ratio),h=w*ratio,top=-8-h;
 X.save();const tint={locker:'sepia(.25) hue-rotate(165deg) saturate(.55) brightness(.78)',magazine:'sepia(.55) hue-rotate(35deg) saturate(.8) brightness(.72)',fab:'sepia(.4) saturate(.7) brightness(.84)',o2fill:'hue-rotate(185deg) sepia(.15) saturate(.8) brightness(.88)'}[d.k];if(tint)X.filter=tint;X.drawImage(im,-w/2,top,w,h);X.filter='none';const items=d.cont?d.cont.items:[],count=Math.min(items.length,6),sz=w*.19;
 if(d.k==='fab'){if(d.job){X.drawImage(ICON[d.job.k],-sz,top+h*.23,sz*2,sz*2);X.fillStyle='#c6b57e';X.fillRect(-w*.26,top+h*.48,w*.52*clamp(d.job.t/d.job.T,0,1),1.5)}}else for(let i=0;i<count;i++)X.drawImage(ICON[items[i].k],-w*.27+(i%3)*sz,top+h*.21+(i/3|0)*sz,sz,sz);
 if(d.k==='med'){X.fillStyle='#a74e39';X.fillRect(-1.2,top+h*.59,2.4,8);X.fillRect(-4,top+h*.59+3,8,2.4)}
 if(d.k==='magazine'){X.fillStyle='#e0c082';X.font='600 4.5px Inter';X.textAlign='center';X.fillText(magRounds()+' сн.',0,top+h*.64)}X.restore();return true}
function paintedConsole(d,t,on){if(!['airlock'].includes(d.k)||!paintedReady('console'))return false;const im=PAINTED.images.console,w=d.k==='nav'?44:d.k==='firectl'?42:d.k==='airlock'?26:36,h=w*im.naturalHeight/im.naturalWidth,top=-8-h;
 X.save();X.drawImage(im,-w/2,top,w,h);const x=-w*.32,y=top+h*.145,sw=w*.64,sh=h*.265;X.beginPath();X.rect(x,y,sw,sh);X.clip();X.fillStyle=on?'#26362a':'#191e19';X.fillRect(x,y,sw,sh);
 if(on){X.strokeStyle='#b5c196';X.lineWidth=.65;if(d.k==='nav'){const cx=x+sw*.27,cy=y+sh*.5,r=sh*.38;X.beginPath();X.arc(cx,cy,r,0,7);X.moveTo(cx,cy);X.lineTo(cx+Math.cos(t*1.6)*r,cy+Math.sin(t*1.6)*r);X.stroke();X.beginPath();for(let i=0;i<13;i++){const px=x+sw*.58+i*sw*.032,py=cy+Math.sin(t*2+i*.6)*sh*.21;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke()}
 else if(d.k==='airlock'){X.fillStyle=S.doors[0].open?'#db9b6e':'#b6c099';X.fillRect(x+2,y+2,sw-4,2);X.strokeRect(x+2,y+5,sw-4,sh-7)}
 else{const tu=d.k==='turret'?S.turs[d.ti]:null;const n=tu?1:4;for(let i=0;i<n;i++){const cx=x+sw*(tu?.5:(i%2?.73:.27)),cy=y+sh*(tu?.5:(i<2?.28:.73));X.beginPath();X.arc(cx,cy,sh*(tu?.3:.15),0,7);X.moveTo(cx-3,cy);X.lineTo(cx+3,cy);X.moveTo(cx,cy-3);X.lineTo(cx,cy+3);X.stroke()}if(tu){X.fillStyle='#d7bd7f';X.fillRect(x,y+sh-1,sw*tu.ch,1)}}}X.restore();return true}
// Шкафы (шкафчик, медшкаф, магазин, фабрикатор, заправщик) рисуются кодом в render.js — растровый cabinet.webp не используется.
function paintedMachine(d,t,on,e){if(paintedConsole(d,t,on))return true;if(d.k==='o2'&&paintedReady('oxygen')){const im=PAINTED.images.oxygen,w=32,h=w*im.naturalHeight/im.naturalWidth;X.save();if(!on)X.filter='brightness(.68)';X.drawImage(im,-w/2,-8-h,w,h);X.fillStyle=on&&d.on?'#c8c397':'#4e4632';X.fillRect(-9,-8-h+h*.18,3,1);X.restore();return true}if(d.k==='cargo'){
 X.save();X.fillStyle=lg(0,-35,0,-8,'#827054','#4a4031');rr(-18,-35,36,27,2);X.fill();X.strokeStyle='#28291f';X.lineWidth=1;X.stroke();
 for(const x of [-12,10]){X.fillStyle='#b0a58a';X.fillRect(x,-34,2,25)}X.fillStyle='#262c27';X.fillRect(-16,-20,32,1);X.fillStyle='#d1b17b';X.font='600 5px Inter';X.textAlign='center';X.fillText('ГРУЗ '+d.cont.items.length+'/'+d.cont.n,0,-25);X.restore();return true}
 const type=d.k==='bat'?'battery':d.k;if(!['engine','battery','reactor','pump'].includes(type)||!paintedReady(type))return false;
 const img=PAINTED.images[type],live=on&&d.on!==false;X.save();if(!live)X.filter='brightness(.68) saturate(.6)';
 if(type==='engine'){
  const load=live?Math.abs(S.sub.thr)*e:0,a=t*10*load,vib=load*Math.sin(t*43)*.18;
  X.translate(0,vib);X.drawImage(img,-45,-64.25,90,56.25);
  // Только подвижные внутренности рисуются поверх пустых проёмов спрайта.
  X.save();X.beginPath();X.rect(-34,-43,44,20);X.clip();
  for(let i=0;i<4;i++){const y=-37+Math.sin(a+i*1.57)*3;X.strokeStyle='#88704b';X.lineWidth=2.3;X.beginPath();X.moveTo(-28+i*10,-24);X.lineTo(-28+i*10,y);X.stroke();X.fillStyle=lg(-32,0,-26,0,'#4e493c','#beb69b','#696653');rr(-32+i*10,y-6,7,8,1);X.fill();X.fillStyle='#332e25';X.fillRect(-31+i*10,y-3,5,1)}X.restore();
  X.save();X.translate(27,-32);X.rotate(a);X.strokeStyle='#493c2c';X.lineWidth=4;X.beginPath();X.arc(0,0,10.5,0,7);X.stroke();X.strokeStyle='#b59a63';X.lineWidth=2.2;X.stroke();for(let i=0;i<5;i++){X.rotate(Math.PI*2/5);X.beginPath();X.moveTo(2,0);X.lineTo(10,0);X.stroke()}X.fillStyle='#64573e';X.beginPath();X.arc(0,0,2.6,0,7);X.fill();X.restore();
  // Маленькая сервисная лампа зажигается только при питании.
  if(live){X.fillStyle='rgba(255,205,116,.7)';X.beginPath();X.ellipse(40,-57,2.2,3.8,0,0,7);X.fill()}
  machineWear(d,t,-9,-32);
 }else if(type==='battery'){
  const w=29,h=w*img.naturalHeight/img.naturalWidth;X.drawImage(img,-w/2,-8-h,w,h);
  const charge=clamp(d.charge/100,0,1);X.fillStyle='#281f16';X.fillRect(1,-h+2,7,3);X.fillStyle=d.cond>0?'#d9af61':'#58412e';X.fillRect(1,-h+2,7*charge,2);machineWear(d,t,7,-27);
 }else if(type==='reactor'){
  const w=73,h=w*img.naturalHeight/img.naturalWidth,top=-8-h,heat=clamp((S.sub.temp-65)/85,0,1),load=live?clamp(S.sub.out/120,0,1):0;
  X.drawImage(img,-w/2,top,w,h);
  // Овальная камера и стержни остаются динамическими, рама — нарисованный материал.
  X.save();X.beginPath();X.ellipse(0,top+h*.46,w*.145,h*.22,0,0,7);X.clip();
  if(load>.01){const q=X.createRadialGradient(0,top+h*.46,1,0,top+h*.46,23);q.addColorStop(0,heat>.4?'#f9ca84':'#e2d7a2');q.addColorStop(.5,heat>.4?'#b77938':'#81976b');q.addColorStop(1,'#23291e');X.globalAlpha=.55+load*.25+.05*Math.sin(t*4);X.fillStyle=q;X.fillRect(-15,top+15,30,50);X.globalAlpha=1}
  for(let i=0;i<4;i++){const rod=d.cont.items[i],v=rod?clamp(rod.v/100,0,1):0;X.fillStyle='#312f22';X.fillRect(-8+i*4.5,top+25,2.8,27);X.fillStyle=load>.01?(heat>.4?'#f3bd73':'#d2d9a2'):'#5c6450';X.fillRect(-8+i*4.5,top+52-v*27,2,27*v)}
  X.strokeStyle='#735332';X.lineWidth=1.5;X.beginPath();X.moveTo(-12,top+h*.34);X.lineTo(12,top+h*.34);X.moveTo(-12,top+h*.55);X.lineTo(12,top+h*.55);X.stroke();X.restore();
  for(let i=0;i<5;i++){X.fillStyle=load>(4-i)/5?(heat>.4?'#efb773':'#b3bd83'):'#493f2c';X.fillRect(-22,top+31+i*3,2,1.6);X.fillRect(20,top+31+i*3,2,1.6)}machineWear(d,t,26,-28);
 }else{
  const w=d.small?34:40,h=w*img.naturalHeight/img.naturalWidth,top=-8-h;
  // Ножки, основание и водозаборная решётка стоят на палубе, не на стене.
  const pipeX=-w*.47,pipeTop=ROOMS[d.r].top-d.py+(ROOMS[d.r].ht<3?4:27);X.strokeStyle='#493421';X.lineWidth=3.5;X.beginPath();X.moveTo(pipeX,top+2);X.lineTo(pipeX,pipeTop);X.stroke();X.strokeStyle='#a47c46';X.lineWidth=1.8;X.stroke();X.fillStyle='#574b35';X.fillRect(pipeX-2,pipeTop+2,4,2);
  X.fillStyle='rgba(27,23,15,.45)';X.beginPath();X.ellipse(0,-7.5,w*.47,1.4,0,0,7);X.fill();X.drawImage(img,-w/2,top,w,h);const cx=w*.06,cy=top+h*.60,r=w*.087,a=live?t*(d.serve.some(i=>S.rs[i].w>.01)?9:2)*e:0;
  X.save();X.translate(cx,cy);X.rotate(a);X.strokeStyle='#c1a674';X.lineWidth=.8;for(let i=0;i<4;i++){X.rotate(Math.PI/2);X.beginPath();X.moveTo(0,0);X.lineTo(r,0);X.stroke()}X.restore();machineWear(d,t,w*.2,top+h*.5);
 }
 X.restore();return true;
}
