'use strict';
/* Оригинальные растровые материалы; до загрузки работают прежние модели Canvas. */
const PAINTED={images:{},loaded:null};
// Новая и прежняя текстуры занимают один и тот же кадр модели.
function loadDetailedModel(im,path,done=()=>{}){
 im.onload=done;
 im.onerror=()=>{
  im.onerror=done;
  im.src=path+'.webp'
 };
 im.src=path+'-detail.webp'
}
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
 const img=new Image();PAINTED.images[name]=img;
  const path='assets/painted/'+name;
  if(name==='reactor')loadDetailedModel(img,path,resolve);
  else{img.onload=img.onerror=resolve;img.src=path+'.webp'}
}))).then(()=>{if(typeof artDirty==='function')artDirty()});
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
 const chains=ropes.map((r,k)=>{const src=r.p.map(p=>{const dx=p.x-m.x,dy=p.y-m.y;return{x:dx*c+dy*s,y:(-dx*s+dy*c)*up}});return{points:grabChain(src,r.seg),width:13.5-k*.6,len:r.seg}});
 return{mantle,head,fins,chains,up};
}
function paintedGrabPart(name,pose,flip=1){const p=GRAB_PARTS[name],im=PAINTED.images['grab_'+p.file];X.save();X.translate(pose.x,pose.y);X.rotate(pose.a);X.scale(1,flip);X.drawImage(im,-p.pivot[0]*p.scale[0],-p.pivot[1]*p.scale[1],im.naturalWidth*p.scale[0],im.naturalHeight*p.scale[1]);X.restore()}
function paintedCreatureLink(p,im,a,b,width){
 const dx=b.x-a.x,dy=b.y-a.y;
 X.save();X.translate(a.x,a.y);X.rotate(Math.atan2(dy,dx));
 X.scale(Math.hypot(dx,dy)/(p.tip[0]-p.pivot[0]),width/im.naturalHeight);
 X.drawImage(im,-p.pivot[0],-p.pivot[1]);X.restore();
}
function paintedGrabLink(name,a,b,width){
 const part=GRAB_PARTS[name];
 paintedCreatureLink(part,PAINTED.images['grab_'+part.file],a,b,width);
}
function paintedGrab(m,t,fl,ang,ropes){
 if(!paintedGrabReady())return false;
 const dead=MDEAD,r=grabRig(m,t,ang,ropes,dead);X.save();X.translate(m.x,m.y);X.rotate(ang);X.scale(1,r.up);if(fl&&!dead)X.filter='brightness(2)';
 paintedGrabPart('fin',r.fins[1],-1);
 // Вся ткань щупальца нарисована отдельными перекрывающимися звеньями.
 for(let k=r.chains.length-1;k>=0;k--){const ch=r.chains[k],n=ch.points.length-1;X.save();X.globalAlpha*=k>2?.68:1;for(let i=0;i<n;i++){const w=ch.width*(1-.7*i/n);paintedGrabLink(i===n-1?'tip':'tentacle',ch.points[i],ch.points[i+1],w)}X.restore()}
 paintedGrabPart('head',r.head);paintedGrabPart('mantle',r.mantle);paintedGrabPart('fin',r.fins[0]);
 const eye=crawlPoint(r.head,17.4,-4.2);X.fillStyle=dead?'#231b26':'#ffcf71';X.shadowColor='#ffb84c';X.shadowBlur=dead?0:10;X.beginPath();X.ellipse(eye.x,eye.y,2.4,1.8,r.head.a,0,7);X.fill();X.shadowBlur=0;X.fillStyle='#130e17';X.fillRect(eye.x-.5,eye.y-1.5,1,3);
 X.restore();return true;
}
const PRY_PARTS={
 body:{file:'body',pivot:[103,49],scale:[.56,.62]},
 head:{file:'head',pivot:[20,46],scale:[.48,.49]},
 link:{file:'link',pivot:[7,12],tip:[73,12]},
 claw:{file:'claw',pivot:[9,27],tip:[86,27]}
};
const PRY_KEYS=Object.keys(PRY_PARTS);
PAINTED.pryLoaded=Promise.all(PRY_KEYS.map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['pry_'+name]=im;
 im.onload=im.onerror=()=>resolve();
 im.src='assets/painted/creatures/pry/'+PRY_PARTS[name].file+'.webp';
})));
function paintedPryReady(){return PRY_KEYS.every(name=>paintedReady('pry_'+name))}
function paintedPryLimb(points,width,flash){
 const {link,claw}=PRY_PARTS,n=points.length-1;
 if(n<1)return;
 X.save();
 if(flash)X.filter='brightness(2)';
 // Последний участок цепочки занят клешнёй. Звенья не закрывают просвет между пальцами.
 const tip=points[n];
 let index=n-1,root=points[index],remaining=width*1.25;
 for(;index>=0;index--){
  const a=points[index],b=points[index+1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  root=a;
  if(len>remaining){
   root={x:b.x-dx*remaining/len,y:b.y-dy*remaining/len};
   break;
  }
  remaining-=len;
 }
 for(let i=0;i<=index;i++){
  paintedCreatureLink(link,PAINTED.images.pry_link,points[i],i===index?root:points[i+1],width*(1-.56*i/n));
 }
 paintedCreatureLink(claw,PAINTED.images.pry_claw,root,tip,width*.76);
 X.restore();
}
function paintedPryBody(flash,dead,attacking){
 if(!paintedPryReady())return false;
 X.save();
 if(flash&&!dead)X.filter='brightness(2)';
 const hx=20,hy=4;
 for(const name of ['head','body']){
  const {pivot,scale}=PRY_PARTS[name],im=PAINTED.images['pry_'+name];
  const x=name==='head'?hx:0,y=name==='head'?hy:0;
  X.drawImage(im,x-pivot[0]*scale[0],y-pivot[1]*scale[1],im.naturalWidth*scale[0],im.naturalHeight*scale[1]);
 }
 X.filter='none';
 if(!dead){
  const {pivot,scale}=PRY_PARTS.head;
  X.fillStyle=attacking?'#b8f199':'#779d60';
  X.shadowColor='#8ed47d';X.shadowBlur=attacking?8:3;
  for(const [x,y,r] of [[64,25,1.8],[72,37,1.4],[84,41,1.05]]){
   X.beginPath();X.arc(hx+(x-pivot[0])*scale[0],hy+(y-pivot[1])*scale[1],r,0,Math.PI*2);X.fill();
  }
 }
 X.restore();
 return true;
}

const LEVI_PARTS={
 head:{pivot:[89,75],scale:[.76,.8]},
 jaw:{pivot:[20,31],scale:[.75,.72]},
 trunk:{},
 fin:{pivot:[62,61]}
};
const LEVI_KEYS=Object.keys(LEVI_PARTS);
const LEVI_MODEL={
 parts:LEVI_PARTS,prefix:'levi_',hinge:[-22,18],height:78,
 fins:[[.52,.56,-15],[.17,.95,-24]]
};
function loadLeviParts(prefix,files){
 return Promise.all(LEVI_KEYS.map(name=>new Promise(resolve=>{
  const im=new Image();
  PAINTED.images[prefix+name]=im;
  const path='assets/painted/creatures/levi/'+files[name];
  if(prefix===LEVI_MODEL.prefix&&(name==='head'||name==='trunk'))loadDetailedModel(im,path,resolve);
  else{im.onload=im.onerror=resolve;im.src=path+'.webp'}
 })));
}
PAINTED.leviLoaded=loadLeviParts(LEVI_MODEL.prefix,{head:'head-v2',jaw:'jaw-v2',trunk:'trunk-v2',fin:'fin-v2'});
function leviPart(model,name,sx,sy){
 const im=PAINTED.images[model.prefix+name],[px,py]=model.parts[name].pivot;
 const w=model===LEVI_MODEL&&name==='head'?198:im.naturalWidth;
 const h=model===LEVI_MODEL&&name==='head'?110:im.naturalHeight;
 X.drawImage(im,-px*sx,-py*sy,w*sx,h*sy);
}
function leviJaw(m,t,dead){
 if(dead)return .19;
 return m.st==='ch'?.32+Math.abs(Math.sin(t*8))*.36:.045+(m.bite||0)*.6;
}
// Точки сглаживают изгиб существующей цепочки только для отрисовки.
function paintedSpine(m){
 const path=[m,...m.seg],spine=[m];
 for(let i=1;i<path.length-1;i++){
  const p=path[i],a=path[i-1],b=path[i+1];
  spine.push({x:(p.x*6+a.x+b.x)/8,y:(p.y*6+a.y+b.y)/8});
 }
 if(path.length>1)spine.push(path.at(-1));
 return spine;
}
function paintedTrunk(spine,up,im,height){
 const w=im.naturalWidth,h=im.naturalHeight,n=spine.length-1;
 // Вся текстура идёт от хвоста к шее, соседние полосы перекрываются на кромке.
 for(let i=n;i>0;i--){
  const rear=spine[i],front=spine[i-1],dx=front.x-rear.x,dy=front.y-rear.y;
  const len=Math.hypot(dx,dy);
  if(len<.01)continue;
  const start=(n-i)*w/n,end=(n-i+1)*w/n,bleed=Math.min(1.6,w/n*.16);
  const sx=Math.max(0,start-bleed),ex=Math.min(w,end+bleed),scale=len/(end-start);
  X.save();X.translate(rear.x,rear.y);X.rotate(Math.atan2(dy,dx));X.scale(1,up);
  X.drawImage(im,sx,0,ex-sx,h,(sx-start)*scale,-height/2,(ex-sx)*scale,height);
  X.restore();
 }
}
function paintedLevi(m,t,flash,dead,model=LEVI_MODEL){
 if(!LEVI_KEYS.every(name=>paintedReady(model.prefix+name)))return false;
 const a=m.ang||0,up=Math.cos(a)<0?-1:1,spine=paintedSpine(m);
 X.save();
 if(flash&&!dead)X.filter='brightness(2)';
 // Один крупный парус у шеи и меньший ближе к хвосту.
 for(const [fraction,scale,y] of model.fins){
  const i=Math.round((spine.length-1)*fraction);
  if(i<1)continue;
  const p=spine[i],front=spine[i-1],dir=Math.atan2(front.y-p.y,front.x-p.x);
  X.save();X.translate(p.x,p.y);X.rotate(dir);X.scale(1,up);X.translate(0,y);
  if(!dead)X.rotate(Math.sin(t*3+i)*.065);
  leviPart(model,'fin',scale,scale);
  X.restore();
 }
 paintedTrunk(spine,up,PAINTED.images[model.prefix+'trunk'],model.height);
 X.translate(m.x,m.y);X.rotate(a);X.scale(1,up);
 X.save();X.translate(...model.hinge);X.rotate(leviJaw(m,t,dead));
 leviPart(model,'jaw',...model.parts.jaw.scale);
 X.restore();
 leviPart(model,'head',...model.parts.head.scale);
 X.restore();
 return true;
}

// Привязки в пикселях WebP; размеры и направления задаёт игровая поза.
const SMALL_MON_PARTS={
 spine:{head:[49,34],jaw:[12,21],trunk:[0,0]},
 dart:{body:[57,33],fin:[68,25]},
 jelly:{bell:[80,52],strand:[5,10]},
 mite:{body:[47,34],jaw:[10,14]}
};
PAINTED.smallMonLoaded=Promise.all(Object.entries(SMALL_MON_PARTS).flatMap(([type,parts])=>
 Object.keys(parts).map(name=>new Promise(resolve=>{
  const im=new Image();
  PAINTED.images[type+'_'+name]=im;
  im.onload=im.onerror=()=>resolve();
  im.src='assets/painted/creatures/'+type+'/'+name+'.webp';
 }))));
function smallMonReady(type){return Object.keys(SMALL_MON_PARTS[type]).every(name=>paintedReady(type+'_'+name))}
function smallMonPart(type,name,x,y,sx,sy,angle=0){
 const im=PAINTED.images[type+'_'+name],[px,py]=SMALL_MON_PARTS[type][name];
 X.save();X.translate(x,y);X.rotate(angle);
 X.drawImage(im,-px*sx,-py*sy,im.naturalWidth*sx,im.naturalHeight*sy);
 X.restore();
}
function paintedSmallFish(m,t,flash,dead){
 const type=m.t;
 if(!smallMonReady(type))return false;
 const a=m.ang||0,up=Math.cos(a)<0?-1:1,phase=m.ph||0;
 X.save();
 if(flash&&!dead)X.filter='brightness(2)';
 if(type==='spine')paintedTrunk(paintedSpine(m),up,PAINTED.images.spine_trunk,30);
 X.translate(m.x,m.y);X.rotate(a);X.scale(1,up);
 if(type==='spine'){
  smallMonPart(type,'jaw',-3,4,.38,.36,dead?.16:.10+(m.bite||0)*.66+Math.abs(Math.sin(t*6+phase))*.16);
  smallMonPart(type,'head',0,0,.37,.39);
 }else if(type==='dart'){
  const charging=m.st==='ch';
  const sweep=dead?0:Math.sin(t*(charging?22:15)+phase)*(charging?.18:.29);
  smallMonPart(type,'fin',-27,0,.22,.32,sweep);
  smallMonPart(type,'body',0,0,.50,.32);
  smallMonPart(type,'fin',4,2,.15,.19,(charging&&!dead?.37:0)-sweep*.8);
 }else{
  smallMonPart(type,'jaw',1,2,.17,.18,dead?.19:.08+(m.bite||0)*.38+Math.abs(Math.sin(t*12+phase))*.24);
  smallMonPart(type,'body',0,0,.17,.17,dead?0:Math.sin(t*16+phase)*.05);
 }
 X.restore();
 return true;
}
const JELLY_STRAND={pivot:[5,10],tip:[73,10]};
function paintedJellyStrand(r,i,dead,charge){
 X.save();
 X.globalAlpha*=dead?.65:i%2?.90:.72;
 if(dead)X.filter='saturate(.45) brightness(.76)';
 else if(charge)X.filter='brightness(1.55)';
 const n=r.p.length-1;
 for(let j=0;j<n;j++)paintedCreatureLink(JELLY_STRAND,PAINTED.images.jelly_strand,r.p[j],r.p[j+1],3.6-2.6*j/n);
 X.restore();
}
function paintedJellyBell(m,pu,flash,dead){
 X.save();
 if(dead)X.filter='saturate(.5) brightness(.72)';
 else if(flash||m.zap>0)X.filter='brightness(1.55)';
 smallMonPart('jelly','bell',m.x,m.y,.34*pu,.47/pu);
 X.restore();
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
 else if(d.k==='airlock'){X.fillStyle=(typeof lockOf==='function'?lockOf(d).od:S.doors[0]).open?'#db9b6e':'#b6c099';X.fillRect(x+2,y+2,sw-4,2);X.strokeRect(x+2,y+5,sw-4,sh-7)}
 else{const tu=d.k==='turret'?S.turs[d.ti]:null;const n=tu?1:4;for(let i=0;i<n;i++){const cx=x+sw*(tu?.5:(i%2?.73:.27)),cy=y+sh*(tu?.5:(i<2?.28:.73));X.beginPath();X.arc(cx,cy,sh*(tu?.3:.15),0,7);X.moveTo(cx-3,cy);X.lineTo(cx+3,cy);X.moveTo(cx,cy-3);X.lineTo(cx,cy+3);X.stroke()}if(tu){X.fillStyle='#d7bd7f';X.fillRect(x,y+sh-1,sw*tu.ch,1)}}}X.restore();return true}
// Шкафы (шкафчик, медшкаф, магазин, фабрикатор, заправщик) рисуются кодом в render.js — растровый cabinet.webp не используется.
function interiorCase(g,type,x,y,w,h){
 const name='interior_'+type;
 if(!paintedReady(name))return false;
 g.drawImage(PAINTED.images[name],x,y,w,h);
 if(type==='ammo'){
  g.fillStyle='#352a17';
  for(let i=-1;i<=1;i++){
   const px=x+w*(.5+i*.042),ww=w*.02,top=y+h*.588;
   g.beginPath();g.moveTo(px,top);g.lineTo(px+ww,top+h*.042);g.lineTo(px+ww,top+h*.126);
   g.lineTo(px-ww,top+h*.126);g.lineTo(px-ww,top+h*.042);g.closePath();g.fill();
  }
 }
 return true;
}
PAINTED.interiorLoaded=Promise.all([['cargo','crate'],['ammo','ammo']].map(([type,key])=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['interior_'+type]=im;
 im.onload=()=>{
  const canvas=ICON[key],g=canvas.getContext('2d'),w=canvas.width;
  g.clearRect(0,0,w,w);
  interiorCase(g,type,w*.035,w*.22,w*.93,w*.56);
  // file:// допускает отрисовку WebP, но может запретить экспорт Canvas.
  try{ICONURL[key]=canvas.toDataURL()}catch(error){
   if(error.name!=='SecurityError')throw error;
  }
  resolve();
 };
 im.onerror=()=>resolve();
 im.src='assets/painted/interior/'+type+'-case.webp';
}))).then(()=>{
 if(typeof artDirty==='function')artDirty();
 if(typeof invDirty!=='undefined')invDirty=1;
});
function paintedMachine(d,t,on,e){if(paintedConsole(d,t,on))return true;if(d.k==='o2'&&paintedReady('oxygen')){const im=PAINTED.images.oxygen,w=32,h=w*im.naturalHeight/im.naturalWidth;X.save();if(!on)X.filter='brightness(.68)';X.drawImage(im,-w/2,-8-h,w,h);X.fillStyle=on&&d.on?'#c8c397':'#4e4632';X.fillRect(-9,-8-h+h*.18,3,1);X.restore();return true}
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

// Все точки заданы в пикселях WebP; +X направлен от обшивки к дулу.
const TURRET_ASSETS='assets/painted/turrets/';
const TURRET_SCALE=.5;
const TURRET_FLASH=.08;
const TURRET_RECOIL=.14;
const TURRET_PARTS={
 std:{
  mount:{file:'std/mount',pivot:[24,32],tip:[54,32]},
  barrel:{file:'std/barrel',pivot:[24,24],tip:[94,24]}
 },
 rail:{
  mount:{file:'rail/mount',pivot:[24,32],tip:[54,32]},
  barrel:{file:'rail/barrel',pivot:[24,24],tip:[116,24]},
  glow:{file:'rail/rail-glow',pivot:[24,24],tip:[116,24]}
 },
 heavy:{
  mount:{file:'heavy/mount',pivot:[24,32],tip:[54,32]},
  barrel:{file:'heavy/barrel',pivot:[24,24],tip:[100,24]}
 },
 flak:{
  mount:{file:'flak/mount',pivot:[24,32],tip:[54,32]},
  barrel:{file:'flak/barrel',pivot:[24,24],tip:[78,24]}
 },
 muzzle:{file:'muzzle',pivot:[6,24],tip:[60,24]}
};
const TURRET_FILES=[TURRET_PARTS.muzzle,...Object.entries(TURRET_PARTS).filter(([type])=>type!=='muzzle').flatMap(([,parts])=>Object.values(parts))];
function loadTurretParts(parts){
 return Promise.all(parts.map(part=>new Promise(resolve=>{
  const im=new Image();
  PAINTED.images['turret_'+part.file]=im;
  im.onload=im.onerror=()=>resolve();
  im.src=TURRET_ASSETS+part.file+'.webp';
 })));
}
PAINTED.turretsLoaded=loadTurretParts(TURRET_FILES);
const ALT_TURRET_PARTS = Object.fromEntries(
 Object.entries({std:94,rail:116,heavy:100,flak:78}).map(([type,tip])=>{
  const path='alternate/'+type+'/';
  const parts={
   mount:{file:path+'mount',pivot:[25,32],symmetric:true},
   barrel:{file:path+'barrel',pivot:[24,30],tip:[tip,30]}
  };
  if(type==='rail')parts.glow={file:path+'rail-glow',pivot:parts.barrel.pivot};
  return [type,parts];
 })
);
PAINTED.alternateTurretsLoaded=loadTurretParts(Object.values(ALT_TURRET_PARTS).flatMap(Object.values));
function turretPart(part){
 const im=PAINTED.images['turret_'+part.file],s=TURRET_SCALE;
 if(part.symmetric){
  // Один и тот же край с обеих сторон оси, включая пиксели альфа-канала.
  const w=im.naturalWidth,h=part.pivot[1],x=-part.pivot[0]*s;
  X.save();
  for(let i=0;i<2;i++){X.drawImage(im,0,0,w,h,x,-h*s,w*s,h*s);X.scale(1,-1)}
  X.restore();return
 }
 X.drawImage(im,-part.pivot[0]*s,-part.pivot[1]*s,im.naturalWidth*s,im.naturalHeight*s);
}
function paintedTurret(tu,t,parts=TURRET_PARTS[tu.type]){
 const muzzle=TURRET_PARTS.muzzle;
 if(!parts||!Object.values(parts).every(p=>paintedReady('turret_'+p.file))||!paintedReady('turret_'+muzzle.file))return false;
 const age=t-(tu.firedAt??-Infinity);
 const recoil=5*clamp(1-age/TURRET_RECOIL,0,1);

 X.save();
 X.translate(tu.lx,tu.ly);
 X.save();
 X.rotate(tu.c);
 turretPart(parts.mount);
 X.restore();
 X.rotate(tu.a);
 X.translate(-recoil,0);
 turretPart(parts.barrel);
 if(parts.glow){
  X.save();
  X.globalAlpha*=clamp(tu.ch,0,1);
  turretPart(parts.glow);
  X.restore();
 }
 X.fillStyle=tu.man?'#6effb0':'#303c41';
 X.fillRect(4,-2,4,3);
 if(age>=0&&age<TURRET_FLASH){
  X.save();
  X.translate((parts.barrel.tip[0]-parts.barrel.pivot[0])*TURRET_SCALE,0);
  X.globalAlpha*=1-age/TURRET_FLASH;
  turretPart(muzzle);
  X.restore();
 }
 X.restore();
 return true;
}

// Исполинский краб: общий панцирь и восемь двухзвенных ходильных ног.
const COLOSSAL_CRAB_PARTS={
 shell:{pivot:[92,83]},head:{pivot:[30,42]},flank:{pivot:[71,35]},
 thigh:{pivot:[9,22],tip:[104,22]},shin:{pivot:[8,19],tip:[102,30]},
 arm:{pivot:[10,33],tip:[120,33]},
 crusher:{pivot:[16,52]},cutter:{pivot:[16,49]},finger:{pivot:[13,22]}
};
const COLOSSAL_CRAB_FILES=Object.keys(COLOSSAL_CRAB_PARTS);
PAINTED.colossalCrabLoaded=Promise.all(COLOSSAL_CRAB_FILES.map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['colossal_'+name]=im;
 const path='assets/painted/creatures/colossal-crab/'+name;
 if(name==='shell')loadDetailedModel(im,path,resolve);
 else{im.onload=im.onerror=resolve;im.src=path+'.webp'}
})));
function colossalCrabReady(){
 return COLOSSAL_CRAB_FILES.every(name=>paintedReady('colossal_'+name));
}
function colossalPart(name,x,y,sx,sy,angle=0){
 const im=PAINTED.images['colossal_'+name],[px,py]=COLOSSAL_CRAB_PARTS[name].pivot;
 const w=name==='shell'?200:im.naturalWidth,h=name==='shell'?125:im.naturalHeight;
 X.save();X.translate(x,y);X.rotate(angle);
 X.drawImage(im,-px*sx,-py*sy,w*sx,h*sy);
 X.restore();
}
function crabJointSprite(part,im,a,b,width){
 // Ось растра совмещается с направлением ноги даже у заострённой голени.
 const py=part.tip[1]-part.pivot[1],dx=b.x-a.x,dy=b.y-a.y;
 const len=Math.hypot(dx,dy),v=width/im.naturalHeight;
 const u=Math.sqrt(Math.max(.01,len*len-(py*v)**2))/(part.tip[0]-part.pivot[0]);
 X.save();X.translate(a.x,a.y);X.rotate(Math.atan2(dy,dx)-Math.atan2(py*v,u*(part.tip[0]-part.pivot[0])));
 X.scale(u,v);X.drawImage(im,-part.pivot[0],-part.pivot[1]);X.restore();
}
function colossalLink(name,a,b,width){
 crabJointSprite(COLOSSAL_CRAB_PARTS[name],PAINTED.images['colossal_'+name],a,b,width);
}
function crabStep(travel,i,side,stride,liftHeight){
 const cycle=travel+i*.24+side*.5,phase=cycle-Math.floor(cycle);
 const lift=Math.max(0,(phase-.62)/.38),swing=lift*lift*(3-2*lift);
 return{dx:(swing-phase+.31)*stride,dy:Math.sin(lift*Math.PI)*liftHeight};
}
function colossalCrabPose(x,face,ground,scale=1){
 const stride=62,travel=x*face/(stride*scale);
 const y=(ground(x-47*scale)+ground(x+47*scale))/2+(-98+Math.sin(travel*Math.PI*4)*2.2)*scale;
 const legs=[];
 for(let side=1;side>=0;side--)for(let i=0;i<4;i++){
  const lane=i===0?-110:i===1?-64:i===2?48:98;
  const step=crabStep(travel,i,side,stride,20),footX=lane+step.dx+side*8;
  const foot={x:footX,y:(ground(x+face*footX*scale)-y)/scale-step.dy};
  const hip={x:-57+i*34,y:17-side*7};
  legs.push({...crawlIK(hip,foot,58,71,i<2?1:-1),side});
 }
 return{y,legs};
}
function colossalClaw(t,side,display){
 const shoulder={x:44+side*5,y:24-side*32};
 const wrist={x:134+side*7+Math.sin(t*1.8+side)*5,y:24-side*49-Math.sin(t*1.1+side)*8-display*21};
 const reach=crawlIK(shoulder,wrist,56,51,side?1:-1);
 const angle=-.18+side*.19-Math.sin(t*1.8+side)*.10-display*.24;
 const squeeze=.12+.13*Math.sin(t*2.1+side)+display*.46;
 const scale=side?.68:1;
 X.save();
 if(side)X.filter='brightness(.67) saturate(.8)';
 colossalLink('arm',reach.a,reach.b,side?24:32);
 colossalLink('arm',reach.b,reach.c,side?20:27);
 X.translate(reach.c.x,reach.c.y);X.rotate(angle);X.scale(scale,scale);
 colossalPart('finger',25,14,.82,.74,squeeze);
 colossalPart(side?'cutter':'crusher',0,0,.90,.90);
 X.restore();
}
function paintedColossalCrab(x,t,face,ground,display=0,scale=1){
 if(!colossalCrabReady())return false;
 const {y,legs}=colossalCrabPose(x,face,ground,scale);
 X.save();X.translate(x,y);X.scale(face*scale,scale);
 for(const leg of legs){
  X.save();
  if(leg.side)X.filter='brightness(.58) saturate(.75)';
  colossalLink('thigh',leg.a,leg.b,leg.side?24:31);
  colossalLink('shin',leg.b,leg.c,leg.side?19:23);
  X.restore();
 }
 colossalClaw(t,1,display);
 colossalPart('flank',-10,12,1.13,1.1);
 colossalPart('shell',-9,-12,1.15,1.17);
 colossalPart('head',82,-7,.77,.74,Math.sin(t*1.3)*.035);
 colossalClaw(t,0,display);
 X.restore();
 return true;
}

// Краб-паук: восемь длинных ног и две пары звеньев подвижных клешней.
const SPIDER_CRAB_PARTS={
 shell:{pivot:[83,104]},
 thigh:{pivot:[8,18],tip:[143,18]},
 shin:{pivot:[7,13],tip:[147,17]},
 arm:{pivot:[8,41],tip:[150,39]},
 palm:{pivot:[9,40]},
 finger:{pivot:[8,22]}
};
const SPIDER_CRAB_FILES=Object.keys(SPIDER_CRAB_PARTS);
PAINTED.spiderCrabLoaded=Promise.all(SPIDER_CRAB_FILES.map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['spider_crab_'+name]=im;
 im.onload=im.onerror=()=>resolve();
 im.src='assets/painted/creatures/spider-crab/'+name+'.webp';
})));
function spiderCrabReady(){
 return SPIDER_CRAB_FILES.every(name=>paintedReady('spider_crab_'+name));
}
function spiderCrabLink(name,a,b,width){
 crabJointSprite(SPIDER_CRAB_PARTS[name],PAINTED.images['spider_crab_'+name],a,b,width);
}
function spiderCrabPart(name,x,y,sx,sy,angle=0){
 const [px,py]=SPIDER_CRAB_PARTS[name].pivot,im=PAINTED.images['spider_crab_'+name];
 X.save();X.translate(x,y);X.rotate(angle);
 X.drawImage(im,-px*sx,-py*sy,im.naturalWidth*sx,im.naturalHeight*sy);
 X.restore();
}
// Опорные точки образуют веер. Пары разной длины разводят колени по высоте.
const SPIDER_CRAB_LEGS=[
 {foot:-317,hip:-43,thigh:161,shin:254},
 {foot:-177,hip:-24,thigh:178,shin:232},
 {foot:121,hip:12,thigh:151,shin:221},
 {foot:270,hip:34,thigh:179,shin:247}
];
function spiderCrabPose(x,face,ground){
 const stride=93,travel=x*face/stride;
 const y=(ground(x-120)+ground(x+120))/2-192+Math.sin(travel*Math.PI*4)*3;
 const legs=[];
 for(let side=1;side>=0;side--)SPIDER_CRAB_LEGS.forEach((leg,i)=>{
  const step=crabStep(travel,i,side,stride,32);
  const lane=leg.foot*(side?.82:1),fx=lane+step.dx;
  const hip={x:leg.hip,y:19-side*9};
  const foot={x:fx,y:ground(x+face*fx)-y-step.dy};
  const thigh=leg.thigh*(side?.91:1),shin=leg.shin*(side?.94:1);
  legs.push({...crawlIK(hip,foot,thigh,shin,i<2?1:-1),side});
 });
 return{y,legs};
}
function drawSpiderClaw(t,side,raise){
 const shoulder={x:37,y:31-side*29};
 const wrist={x:270+side*15+Math.sin(t*1.05+side)*11,y:69-side*126-raise*56};
 const aim=-.08-side*.18-raise*.15+Math.sin(t*1.2+side)*.07;
 const claw=crawlIK(shoulder,wrist,143,137,side?1:-1);
 X.save();
 if(side)X.filter='brightness(.62) saturate(.76)';
 spiderCrabLink('arm',claw.a,claw.b,side?31:42);
 spiderCrabLink('arm',claw.b,claw.c,side?24:32);
 X.translate(claw.c.x,claw.c.y);X.rotate(aim);
 if(side)X.scale(.86,.86);
 spiderCrabPart('finger',15,9,.99,.92,.10+raise*.44+Math.sin(t*1.6+side)*.13);
 spiderCrabPart('palm',0,0,1.02,1.05);
 X.restore();
}
function paintedSpiderCrab(x,t,face,ground,raise=0){
 if(!spiderCrabReady())return false;
 const {y,legs}=spiderCrabPose(x,face,ground);
 X.save();X.translate(x,y);X.scale(face,1);
 for(const leg of legs){
  X.save();
  if(leg.side)X.filter='brightness(.56) saturate(.72)';
  spiderCrabLink('thigh',leg.a,leg.b,leg.side?24:32);
  spiderCrabLink('shin',leg.b,leg.c,leg.side?17:24);
  X.restore();
 }
 drawSpiderClaw(t,1,raise);
 spiderCrabPart('shell',0,-4,1.23,1.17,Math.sin(t*.9)*.018);
 drawSpiderClaw(t,0,raise);
 X.restore();
 return true;
}

// Дальний план загружается по биомам текущего маршрута.
const COMPACT_SCENES=matchMedia('(max-width:1000px), (pointer:coarse) and (max-width:1400px)');
const BIOME_TEXTURES=new Map(), BIOME_TILES=new WeakMap(), BIOME_PATTERNS=new WeakMap();
// v202: пейзаж распаковывается в стороне и заранее уходит видеочипу, первый кадр с ним не ждёт
function biomeWarm(keys){if(!GLX||typeof CMP!=='undefined'&&(CMP.bg==='old'||CMP.scene==='bro'))return Promise.resolve();
 return Promise.all([...new Set(keys)].map(k=>{const im=biomeBackImage(k);if(!im||!im.decode)return;return im.decode().then(()=>{if(GLX&&!GLX.lost)GLX._tex(biomeTile(im),true)}).catch(()=>{})}))}
function biomeBackImage(key){
 const width=COMPACT_SCENES.matches?1920:3840, id=key+'-'+width;
 if(BIOME_TEXTURES.has(id))return BIOME_TEXTURES.get(id);
 const im=new Image();
 im.decoding='async';
 const file='assets/painted/biomes/'+key;
 im.onerror=()=>{
  im.onerror=null;
  im.src=file+(key==='abyss'?'-loop':'')+'.webp'
 };
 im.src=file+'-loop-'+width+'.webp';
 BIOME_TEXTURES.set(id,im);
 return im
}
function biomeTile(im){
 if(/-loop(?:-\d+)?\.webp$/.test(im.src))return im;
 // Старые фоны в режиме сравнения сводим один раз при первой отрисовке.
 if(BIOME_TILES.has(im))return BIOME_TILES.get(im);
 const w=im.naturalWidth,h=im.naturalHeight,blend=Math.max(2,Math.round(w*.12));
 const tile=document.createElement('canvas'),edge=document.createElement('canvas');
 tile.width=w-blend;tile.height=edge.height=h;edge.width=blend;
 const g=tile.getContext('2d'),e=edge.getContext('2d');
 g.drawImage(im,blend,0,w-blend,h,0,0,w-blend,h);
 e.drawImage(im,0,0,blend,h,0,0,blend,h);
 const opacity=e.createLinearGradient(0,0,blend-1,0);
 opacity.addColorStop(0,'transparent');opacity.addColorStop(1,'black');
 e.globalCompositeOperation='destination-in';e.fillStyle=opacity;e.fillRect(0,0,blend,h);
 g.drawImage(edge,w-2*blend,0);
 BIOME_TILES.set(im,tile);
 return tile
}
function paintedBiomeStrip(g,im,w,h,x,y,zoom,alpha){
 if(!im||!im.complete||!im.naturalWidth||alpha<=0)return false;
 const tile=biomeTile(im),tw=tile.naturalWidth||tile.width,th=tile.naturalHeight||tile.height;
 const height=h*1.36,width=Math.max(w*.96,height*tw/th);
 const left=(w/2-x*.22*zoom)%width,top=-h*.25-clamp(y*.05*zoom,-h*.10,h*.10);
 let patterns=BIOME_PATTERNS.get(g);
 if(!patterns){patterns=new WeakMap();BIOME_PATTERNS.set(g,patterns)}
 let pattern=patterns.get(tile);
 if(!pattern){pattern=g.createPattern(tile,'repeat-x');patterns.set(tile,pattern)}
 pattern.setTransform(new DOMMatrix().translate(left,top).scale(width/tw,height/th));
 g.save();g.globalAlpha*=alpha;g.fillStyle=pattern;g.fillRect(0,0,w,h);g.restore();
 return true
}
// v189: при плотности >1× дальний фон рисуется в буфер 1× и растягивается одним drawImage —
// заливка узором шла по всем пикселям холста (×2,25 при 1,5×), а фон и так размыт и лежит под темнотой
let BIOB=null;
function paintedBiomeBack(g,w,h,x,y,zoom,route,length){
 const [a,b]=route?.b||['shelf','shelf'],fade=a===b?0:clamp((x-length/2+480)/960,0,1);
 const first=biomeBackImage(a),second=biomeBackImage(b);
 const withSecond=fade>0&&second.complete&&second.naturalWidth;
 const nextAlpha=withSecond?fade*.90:0;
 const baseAlpha=withSecond ? .90*(1-fade)/(1-nextAlpha) : .90;
 const ready=im=>im&&im.complete&&im.naturalWidth;
 if(g===X&&!GLX&&typeof dpr==='number'&&dpr>1.05&&(ready(first)||ready(second))){
  const bw=Math.ceil(w),bh=Math.ceil(h);if(!BIOB)BIOB=document.createElement('canvas');if(BIOB.width!==bw||BIOB.height!==bh){BIOB.width=bw;BIOB.height=bh}
  const bg=dynCtx(BIOB);bg.setTransform(1,0,0,1,0,0);bg.globalAlpha=1;bg.clearRect(0,0,bw,bh);
  const base=paintedBiomeStrip(bg,first,w,h,x,y,zoom,baseAlpha),next=paintedBiomeStrip(bg,second,w,h,x,y,zoom,nextAlpha);
  if(base||next){g.save();g.globalAlpha=1;g.drawImage(BIOB,0,0,w,h);g.restore()}
  return base||next;
 }
 const base=paintedBiomeStrip(g,first,w,h,x,y,zoom,baseAlpha);
 const next=paintedBiomeStrip(g,second,w,h,x,y,zoom,nextAlpha);
 return base||next;
}

const WORLD_ROOF_FILES=new Set([
 'roof-basalt','roof-polyps','roof-ice','roof-coral','roof-cables','roof-mineral'
]);
const CLOUD_SEABED_FILES=new Set([
 'basalt-arch','broken-beacon','broken-pipe','glass-sponges','glowing-mineral-colony','old-anchor'
]);
const WORLD_PROP_FILES=[
 ...CLOUD_SEABED_FILES,
 ...WORLD_ROOF_FILES,
 'kelp','reef','ice-spires','ice-slab','vent-chimney','vent-fissure',
 'glow-coral','glow-colony','abyss-ribs','abyss-rock','wreck','pod','mine','rock'
];
PAINTED.worldPropsLoaded=Promise.all(WORLD_PROP_FILES.map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['world_'+name]=im;
 im.onload=im.onerror=()=>resolve();
 const dir=WORLD_ROOF_FILES.has(name)?'cloud-v152/ceiling/':
  CLOUD_SEABED_FILES.has(name)?'cloud-v152/seabed/':'world-props/';
 im.src='assets/painted/'+dir+name+'.webp';
})));
function paintedWorldProp(g,name,x,y,h,{flip=1,top=false,alpha=1,width}={}){
 const key='world_'+name;
 if(!paintedReady(key))return false;
 const im=PAINTED.images[key],w=width??h*im.naturalWidth/im.naturalHeight;
 const hangsDown=top&&WORLD_ROOF_FILES.has(name);
 g.save();g.translate(x,y);g.scale(flip,top&&!hangsDown?-1:1);g.globalAlpha*=alpha;
 g.drawImage(im,-w/2,hangsDown?0:-h,w,h);
 g.restore();
 return true;
}

// Размеры в координатах лодки. Тот же набор изображений используется в каталоге.
const MODULE_PLATES={brk:'breaker-plate',rel:'relay-plate',tgl:'toggle-plate'};
const EQUIP_ART={
 nav:['helm',46,61], airlock:['airlock-panel',30,55],
 dive:['dive-locker',26,58], med:['medical-locker',28,58],
 medkit:['aid-case',22,25], o2fill:['oxygen-fill',30,51],
 fab:['fabricator',50,50], pump:['small-pump',32,25.5]
};
function paintedEquipment(d,t,on,e){
 const a=EQUIP_ART[d.k];
 if(!a||d.k==='pump'&&!d.small||!paintedReady('ship_'+a[0]))return false;
 const [file,w,h]=a,live=on&&d.on!==false;
 const headroom=ROOMS[d.r].ht*T-10,scale=Math.min(1,headroom/h);
 const lift=d.k==='medkit'?Math.min(28,headroom-h):0;
 const items=d.cont?d.cont.items:[];
 X.save();X.translate(0,-8-lift);X.scale(scale,scale);X.translate(0,-h);
 X.save();
 if(d.tool&&!live)X.filter='brightness(.63) saturate(.6)';
 shipFixture(X,file,-w/2,0,w,h);X.restore();
 function icon(it,x,y,size){
  const im=it&&ICON[it.k];if(im)X.drawImage(im,x-size/2,y-size/2,size,size)
 }
 if(d.k==='nav'){
  // Сохраняем развёртку, цели и глубину прежнего монитора.
  X.save();X.translate(0,16.7);X.scale(.79,.68);X.translate(0,51);
  helmScreen(t,live);X.restore()
 }else if(d.k==='airlock'){
  const lock=lockOf(d);
  X.fillStyle=live?'#103236':'#0a1114';X.fillRect(-5,7.5,15.5,19);
  if(live){
   X.fillStyle=lock.od&&lock.od.open?'#ff8c58':'#79d8b7';X.fillRect(-3,10,11,3);
   X.fillStyle=lock.id&&lock.id.open?'#ff8c58':'#79d8b7';X.fillRect(-3,21,11,3);
   X.fillStyle=d.drain?'#60dafa':'#395465';X.fillRect(-2,15,9,4)
  }
 }else if(d.k==='dive'||d.k==='med'){
  const pitch=d.k==='med'?8.4:10;
  items.slice(0,6).forEach((it,i)=>icon(it,i%2?4:-4,19+(i>>1)*pitch,7.6))
 }else if(d.k==='medkit'){
  X.fillStyle=items.length?'#72ffc2':'#ff9037';X.fillRect(6,6,2,2)
 }else if(d.k==='o2fill'){
  items.slice(0,2).forEach((it,i)=>{
   const x=-5.8+i*10;
   X.fillStyle='#325578';X.fillRect(x,20,6,18);
   const fill=16*clamp((it.v||0)/100,0,1);
   X.fillStyle='#77dbff';X.fillRect(x+1,37-fill,4,fill)
  });
  X.fillStyle=live&&e>0?'#79ffca':'#394247';X.fillRect(.4,44,4,1.5)
 }else if(d.k==='fab'){
  if(d.job){
   icon(d.job,0,25,11);
   X.fillStyle='#10222a';X.fillRect(-12,32,24,2);
   X.fillStyle=live?'#5cf6d4':'#b19c74';X.fillRect(-12,32,24*clamp(d.job.t/d.job.T,0,1),2)
  }
  items.slice(0,4).forEach((it,i)=>icon(it,-15+10*i,45,9))
 }else if(d.k==='pump'){
  const speed=d.serve.some(i=>S.rs[i]&&S.rs[i].w>.01)?9:2;
  X.save();X.translate(-6,14.6);X.rotate(live?t*speed*e:0);
  X.fillStyle='#e9bc6d';X.fillRect(-.6,-2.3,1.2,2.4);X.restore();
  machineWear(d,t,7,14)
 }
 X.restore();return true
}

const SHIP_FIXTURE_FILES=[
 'deck-plate','bulkhead','cable-loop','lamp-cage','lamp-dome','lamp-strip','switchboard','switchboard-red',
 'junction-frame',...Object.values(MODULE_PLATES),
 'bunk','medical-cot','workbench','mess-table','cylinder','drum','fridge','stove','charger','lamp',
 'tool-rack','extinguisher-bracket','extinguisher-bottle','gauge-panel','gauge-needle','valve-body','valve-wheel',
 'straight-pipe','battery-cartridge',
 ...Object.values(EQUIP_ART).map(a=>a[0]),
 'bookshelf','schematic','air-vent','intercom','hose-reel','first-aid'
];
PAINTED.shipFixturesLoaded=Promise.all(SHIP_FIXTURE_FILES.map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['ship_'+name]=im;
 const path='assets/painted/ship-fixtures/'+name;
 if(name==='helm'||name==='switchboard')loadDetailedModel(im,path,resolve);
 else{im.onload=im.onerror=resolve;im.src=path+'.webp'}
}))).then(()=>{
 if(typeof artDirty==='function')artDirty();
});
function shipFixture(g,name,x,y,w,h){
 const key='ship_'+name;
 if(!paintedReady(key))return false;
 g.drawImage(PAINTED.images[key],x,y,w,h);
 return true;
}

// Предметы используют один квадратный кадр для Canvas и HTML. До загрузки
// (или при ошибке) остаются исходные значки из data.js.
const MEDICAL_ART=['band','splint','suture','plasma','tourn','hemo','gel','anti','abx','morph','adr','heat','implant','defib'];
const ITEM_ART=['weld','wrench','screw','wire','tank','fuel','band','tourn','mask',
 'hemo','implant','splint','gel','anti','morph','adr','suture','abx','plasma','heat','filter',
 'spear','baton','shells','sos','foamg','foamc','glow','glowl','pkg','valu','bbox','ration','rounds'];
const BILGE_ART=new Image();BILGE_ART.src='assets/painted/bilge.webp';
const INJURY_ART={};
for(const key of ['bandage','splint']){const im=new Image();INJURY_ART[key]=im;im.src='assets/painted/injuries/'+key+'.webp'}
function injuryWrap(L,x1,y1,x2,y2,w){
 if(!L||L.lost||L.imp||!(L.bd>0||L.fr&&L.sp))return false;
 const im=INJURY_ART[L.fr&&L.sp?'splint':'bandage'];if(!im.complete||!im.naturalWidth)return false;
 const dx=x2-x1,dy=y2-y1,n=Math.hypot(dx,dy);if(n<1)return false;
 X.save();X.translate(x1,y1);X.rotate(-Math.atan2(dx,dy));X.drawImage(im,-w/2,0,w,n);X.restore();return true
}
function installItemIcon(key,im){
 const c=ICON[key],g=c.getContext('2d'),s=c.width;
 const scale=s/Math.max(im.naturalWidth,im.naturalHeight);
 const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 g.clearRect(0,0,s,s);
 g.drawImage(im,(s-w)/2,(s-h)/2,w,h);
 let url=im.src;
 if(w!==h){
  try{url=c.toDataURL()}catch(e){if(e.name!=='SecurityError')throw e}
 }
 const old=ICONURL[key];
 ICONURL[key]=url;
 for(const img of document.images)if(img.getAttribute('src')===old)img.src=url;
 if(typeof invDirty!=='undefined')invDirty=1
}
const CLOUD_INVENTORY={
 pistol:'deck-pistol', smg:'deck-smg', shotgun:'boarding-shotgun'
};
PAINTED.itemsLoaded=Promise.all([
 ...Object.entries(CLOUD_INVENTORY).map(([key,file])=>new Promise(resolve=>{
  const im=new Image();
  PAINTED.images['item_'+key]=im;
  im.onload=()=>{installItemIcon(key,im);resolve()};
  im.onerror=()=>resolve();
  im.src='assets/painted/cloud-v152/inventory/'+file+'.webp'
 })),
 ...[...ITEM_ART,'defib'].map(key=>new Promise(resolve=>{
  const im=new Image();
  PAINTED.images['item_'+key]=im;
  im.onload=()=>{installItemIcon(key,im);resolve()};
  im.onerror=()=>resolve();
  if(MEDICAL_ART.includes(key)){
   if(key!=='defib')im.onerror=()=>{im.onerror=()=>resolve();im.src='assets/painted/items/'+key+'.webp'};
   im.src='assets/painted/medical/'+key+'.webp'
  }else im.src='assets/painted/items/'+key+'.webp'
 })),
 PAINTED.shipFixturesLoaded.then(()=>{
  for(const [key,file] of [['med','aid-case'],['ext','extinguisher-bottle']]){
   if(paintedReady('ship_'+file))installItemIcon(key,PAINTED.images['ship_'+file])
  }
 })
]);

// Наружные детали. Обшивка и рубка кэшируются, винт и свет рисуются каждый кадр.
const HULL_SURFACES={n:'plate',h:'reinforced',w:'porthole',q:'glass'};
function hullSurface(g,x,y,type,mask=0){
 if(type==='v'){rib13(g,x,y,'view');return true}
 const key='hull_'+HULL_SURFACES[type];
 if(!paintedReady(key))return false;
 const im=PAINTED.images[key];
 g.fillStyle='#20292d';g.fillRect(x,y,T,T);
 if(type!=='q'||!mask){g.drawImage(im,x,y,T,T);return true}
 // Стекло продолжается без повторения блика. Кант сохраняет толщину 2 px.
 function slices(before,after){
  const spans=[];
  if(!before)spans.push([0,9,0,2]);
  spans.push([before?114:9,before?5:110,before?0:2,T-(before?0:2)-(after?0:2)]);
  if(!after)spans.push([119,9,T-2,2]);
  return spans
 }
 const rows=slices(mask&4,mask&8);
 for(const [sx,sw,dx,dw] of slices(mask&1,mask&2)){
  for(const [sy,sh,dy,dh] of rows)g.drawImage(im,sx,sy,sw,sh,x+dx,y+dy,dw,dh)
 }
 return true
}
PAINTED.hullLoaded=Promise.all([...Object.values(HULL_SURFACES),'tower','sonar-dome','headlamp','shaft','blade','hub'].map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['hull_'+name]=im;
 im.onload=im.onerror=()=>resolve();
 im.src='assets/painted/hull/'+name+'.webp'
}))).then(()=>{
 if(typeof artDirty==='function')artDirty();
 if(typeof TILESPR!=='undefined')for(const key in TILESPR)delete TILESPR[key];
 if(typeof PE!=='undefined'&&PE){PE.cache=null;if(PE.tool==='arm')peCatUI()}
});
function hullPart(g,name,x,y,w,h){
 const key='hull_'+name;
 if(!paintedReady(key))return false;
 g.drawImage(PAINTED.images[key],x,y,w,h);
 return true
}

const ENGINE_ROOM_ASSETS=Promise.all(['engine','pump','small-pump','ballast-pump'].map(name=>new Promise(resolve=>{
 const im=new Image();
 PAINTED.images['room_'+name]=im;
 im.onload=im.onerror=resolve;
 im.src='assets/painted/engine-room/'+name+'.webp';
})));
function engineRoomSprite(g,name,x,y,w,h){
 const key='room_'+name;
 if(!paintedReady(key))return false;
 g.drawImage(PAINTED.images[key],x,y,w,h);
 return true
}
function drawDriveShaft(g,x,y,w,h){
 if(w<=0)return;
 const metal=g.createLinearGradient(0,y-h/2,0,y+h/2);
 metal.addColorStop(0,'#263746');
 metal.addColorStop(.35,'#afbcbd');
 metal.addColorStop(.6,'#647c85');
 metal.addColorStop(1,'#23333e');
 g.fillStyle=metal;g.fillRect(x,y-h/2,w,h);
}
function driveCollar(g,x,y,w,h){
 g.fillStyle='#384b52';g.strokeStyle='#12212a';g.lineWidth=1;
 g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,2);g.fill();g.stroke();
 g.fillStyle='#a4a59a';g.fillRect(x-w/2+2,y-h/2+2,1,h-4);
}
function shaftMarks(g,x,y,w,h,phase){
 if(w<=0)return;
 for(let i=0;i<3;i++){
  const wave=Math.cos(phase+i*Math.PI*2/3);
  g.fillStyle=wave>0?'#bad3cf':'#344b54';
  g.fillRect(x,y+Math.sin(phase+i*Math.PI*2/3)*h*.34,w,.65)
 }
}
function motorVent(g,phase,live){
 // Узкая вентиляционная решётка утоплена в торцевую крышку.
 const x=30.6,y=-39,w=3.5,h=18;
 g.save();
 g.fillStyle='#33434a';g.beginPath();g.roundRect(x-.5,y-.6,w+1,h+1.2,1.4);g.fill();
 g.fillStyle='#18282d';g.beginPath();g.roundRect(x,y,w,h,1);g.fill();g.clip();
 for(let i=0;i<6;i++){
  const a=phase-i*.76;
  g.fillStyle=live&&Math.cos(a)>.14?'#7c9193':'#3c5258';
  g.fillRect(x+.5,y+1.6+i*2.55,w-1,.72)
 }
 g.restore()
}
function sternGuard(g){
 // Кольцо закреплено вокруг диска винта; передняя кромка остаётся видна в профиль.
 g.save();
 g.beginPath();g.ellipse(-4,0,8,29,0,0,Math.PI*2);
 g.lineWidth=4;g.strokeStyle='#27363a';g.stroke();
 g.lineWidth=1;g.strokeStyle='#80908b';g.stroke();
 g.restore()
}
function paintedSternParts(g,phase){
 if(!['shaft','blade','hub'].every(name=>paintedReady('hull_'+name)))return false;
 hullPart(g,'shaft',0,-7,43,14);
 const blade=PAINTED.images.hull_blade;
 const angles=Array.from({length:5},(_,i)=>phase+i*Math.PI*2/5).sort((a,b)=>Math.cos(a)-Math.cos(b));
 for(const a of angles){
  const depth=Math.cos(a),rise=Math.sin(a);
  g.save();
  g.globalAlpha*=.8+.2*depth;
  g.transform(1,0,depth*.13,rise,0,0);
  g.drawImage(blade,-10,0,12,27);
  g.restore()
 }
 hullPart(g,'hub',-7,-6.5,14,13);
 return true
}
function paintedSternDrive(g,phase){
 sternGuard(g);
 if(paintedSternParts(g,phase)){
  driveCollar(g,35,0,8,21);
  return
 }
 drawDriveShaft(g,0,0,39,6);
 shaftMarks(g,5,0,17,6,phase);
 // Втулка проходит через кормовую плиту. Фланец закрывает стык корпуса и вала.
 driveCollar(g,27,0,19,13);
 driveCollar(g,35,0,8,21);
 g.save();
 const blades=Array.from({length:5},(_,i)=>phase+i*Math.PI*2/5).sort((a,b)=>Math.cos(a)-Math.cos(b));
 for(const a of blades){
  const depth=Math.cos(a),reach=Math.sin(a);
  g.save();g.transform(1,0,depth*.22,reach,0,0);
  const metal=g.createLinearGradient(-13,0,3,18);
  metal.addColorStop(0,'#394749');metal.addColorStop(.45,depth>0?'#b9b8a3':'#777e74');metal.addColorStop(1,'#56615e');
  g.fillStyle=metal;g.strokeStyle='#1b272a';g.lineWidth=1;
  g.beginPath();g.moveTo(2,1);g.bezierCurveTo(-1,11,-9,26,-15,25);
  g.bezierCurveTo(-18,20,-11,12,-5,4);g.lineTo(-4,1);g.closePath();g.fill();g.stroke();
  g.restore()
 }
 g.fillStyle='#9c9e8e';g.strokeStyle='#223238';g.lineWidth=1.3;
 g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(-7,-7,6,-6);g.lineTo(8,6);
 g.quadraticCurveTo(-7,7,-10,0);g.fill();g.stroke();
 driveCollar(g,7,0,5,11);
 g.restore()
}
function paintedEngineRoomMachine(d,t,on,e){
 const live=on&&d.on!==false;
 if(d.k==='engine'&&paintedReady('room_engine')){
  X.save();
  if(!live)X.filter='brightness(.74) saturate(.7)';
  engineRoomSprite(X,'engine',-36,-58,72,54);
  const motion=engineDriveMotion(t),load=live?motion.load:0;
  // Вентилятор охлаждения вращается при питании, муфта — вместе с винтом.
  motorVent(X,motion.fan,live);
  X.restore();
  X.fillStyle='#243840';X.fillRect(13,-17,5,3);
  X.fillStyle=!live?'#455555':load>.65?'#c6b17e':'#8cbca9';X.fillRect(14,-16,3,1);
  machineWear(d,t,10,-27);
  return true
 }
 if(d.k!=='pump')return false;
 const name=d.small?'small-pump':'pump';
 if(!paintedReady('room_'+name))return false;
 const w=d.small?32:40,h=d.small?22:28;
 // Труба идёт к решётке в палубе под насосом.
 X.fillStyle='#465c61';X.fillRect(w*.37,-7,4,7);
 X.fillStyle='#20313a';X.fillRect(w*.29,-2,10,2);
 X.save();if(!live)X.filter='brightness(.72) saturate(.62)';
 engineRoomSprite(X,name,-w/2,-h-3,w,h);X.restore();
 const working=live&&(d.serve||[]).some(i=>S.rs[i]?.w>.01);
 X.fillStyle=working?(Math.sin(t*9*e)>.1?'#83e5c7':'#509989'):live?'#8aac84':'#695a4b';
 X.fillRect(-w*.18,-8,3,2);
 machineWear(d,t,w*.2,-h*.65);
 return true
}
