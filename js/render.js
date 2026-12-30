'use strict';
/* ===== рисование ===== */
let X=sceneContext($('c'));const cv=$('c');// видеочип (js/gl2d.js) или обычный холст
/* v195: большие листы (снаряжение 1254×1254, реактор 1280×1424) на экране занимают 30–90 точек, а телефон держал в памяти
   и сжимал их целиком на каждом рисовании (до 76 раз за кадр). Для каждой картинки один раз готовим уменьшенную копию
   (в 2, 4 или 8 раз) не мельче, чем она видна на экране: вид тот же, памяти и работы в десятки раз меньше. */
const MIPS=new WeakMap();
function mipOf(im,k){let m=MIPS.get(im);if(!m)MIPS.set(im,m={src:im.currentSrc});if(m.src!==im.currentSrc){m={src:im.currentSrc};MIPS.set(im,m)}
 if(m[k])return m[k];
 // уменьшаем вдвое шаг за шагом — без ряби и потери тонких линий
 const from=k>2?mipOf(im,k/2):im,c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(im.naturalWidth/k));c.height=Math.max(1,Math.ceil(im.naturalHeight/k));
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(from,0,0,c.width,c.height);return m[k]=c}
function mipCtx(X){const raw=X.drawImage;X.drawImage=function(im,a,b,c,d,e,f,g,h){const n=arguments.length;
 if(im instanceof HTMLImageElement&&im.naturalWidth*im.naturalHeight>16000){
  const w=im.naturalWidth,q=im.naturalHeight,m=this.getTransform();
  const rx=(n>5?Math.abs(g/c):n>3?Math.abs(c/w):1)*Math.hypot(m.a,m.b),ry=(n>5?Math.abs(h/d):n>3?Math.abs(d/q):1)*Math.hypot(m.c,m.d),r=Math.max(rx,ry);
  if(r>0&&r<=.5){const k=r>.25?2:r>.125?4:8,s=mipOf(im,k);
   if(n>5){const kx=s.width/w,ky=s.height/q;return raw.call(this,s,a*kx,b*ky,c*kx,d*ky,e,f,g,h)}
   return n>3?raw.call(this,s,a,b,c,d):raw.call(this,s,a,b,w,q)}}
 return n>5?raw.call(this,im,a,b,c,d,e,f,g,h):n>3?raw.call(this,im,a,b,c,d):raw.call(this,im,a,b)};return X}
if(!GLX)mipCtx(X);
// браузер не отдаёт картинки видеочипу (игра открыта файлом или во вложенной странице чужого адреса): рисуем обычным холстом под прежним.
// Прежний остаётся прозрачным и ловит касания
let cv2=null;
function glFallback(){if(!GLX)return;GLX=null;if(typeof INT!=='undefined'){INT=null;EXT=null}if(typeof STBUF!=='undefined')STBUF=null;cv2=document.createElement('canvas');cv2.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';cv.before(cv2);cv.style.opacity='0';X=mipCtx(cv2.getContext('2d'));QCAP=Math.min(QCAP,QTOUCH?1.5:2);fit()}
let W=0,H=0,dpr=1,cam={x:0,y:0,z:1};
// качество графики: предел плотности пикселей (на телефоне это главный расход кадра). «Авто» снижает сам, если кадры тормозят
// v160: автокачество на телефоне стартует с 1.5× и помнит, до чего опустилось (abyss-qcap)
const QTOUCH=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;// v189: ступени автокачества опускаются до 0,75 (слабым телефонам не хватало 1×); «Низкое» — тоже 0,75
const QLEV=[3,2.5,2,1.5,1.25,1,.75],QMIN=.75;
// v196: с видеочипом чёткость почти не стоит кадров — «Авто» начинает с родной чёткости экрана. Один раз возвращаем «Авто» тем, кто ставил низкое ради скорости
const QKEY=GLX?'abyss-qcap-gl':'abyss-qcap',QTOP=GLX?3:QTOUCH?1.5:2;
if(GLX&&!localStorage.getItem('abyss-gl-seen')){try{localStorage.setItem('abyss-gl-seen','1')}catch(e){}if(SET.q!=='auto'){SET.q='auto';try{localStorage.setItem('abyss-set',JSON.stringify(SET))}catch(e){}}}
let QCAP=(()=>{const v=+localStorage.getItem(QKEY);return v>=QMIN&&v<=QTOP?v:QTOP})();const qCap=()=>SET.q==='ultra'?3:SET.q==='hi'?2:SET.q==='mid'?1.5:SET.q==='lo'?.75:QCAP;
function fit(){dpr=Math.min(devicePixelRatio||1,qCap());W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;if(cv2){cv2.width=cv.width;cv2.height=cv.height}
 if(typeof artNeed==='function'&&ASC_MADE&&artNeed()>ASC_MADE){INT=null;EXT=null;STBUF=null;ASC_MADE=0}}
addEventListener('resize',fit);fit();
const snow=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),s:rnd(.3,1)}));
const OL='#0b1215';
function lg(x0,y0,x1,y1,...st){const g=X.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g}
function rr(x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,r)}
function roomLit(i){const b=S.boxes[ROOMS[i].box];return boxLive(b)&&wOk(b.wires[0])&&S.sub.pw>.25}

function stOff(){if(S.docked&&ST)return[ST,0,0];if(S.dep&&S.dep.st)return[S.dep.st,S.dep.dx,S.dep.dy];return null}
// масштаб камеры при ходьбе (лодка и станция): колесо мыши, + и −, Home — 100%. Выбор сохраняется.
const walkLevels=[.8,1,1.2,1.4,1.65,1.9,2.2,2.55,3];let walkIndex=1;
try{const k=Number(localStorage.getItem('abyss-walk')??1);if(Number.isInteger(k)&&walkLevels[k])walkIndex=k}catch(e){}
// walkZ — плавный масштаб (щипок двумя пальцами, v162); колесо и +/− шагают по walkLevels
let walkZ=walkLevels[walkIndex];try{const z=Number(localStorage.getItem('abyss-walkz'));if(z>=.8&&z<=3)walkZ=z}catch(e){}
function setWalkZ(z,quiet){walkZ=clamp(z,walkLevels[0],walkLevels[walkLevels.length-1]);let b=0;for(let i=1;i<walkLevels.length;i++)if(Math.abs(walkLevels[i]-walkZ)<Math.abs(walkLevels[b]-walkZ))b=i;walkIndex=b;try{localStorage.setItem('abyss-walkz',String(walkZ));localStorage.setItem('abyss-walk',String(b))}catch(e){}if(!quiet)hint('Масштаб · '+Math.round(walkZ*100)+'%')}
function adjustWalk(d){if(d){let i=walkIndex;if(d>0)while(i<walkLevels.length-1&&walkLevels[i]<=walkZ+.01)i++;else while(i>0&&walkLevels[i]>=walkZ-.01)i--;walkIndex=i}else walkIndex=1;walkZ=walkLevels[walkIndex];try{localStorage.setItem('abyss-walkz',String(walkZ))}catch(e){}try{localStorage.setItem('abyss-walk',String(walkIndex))}catch(e){}hint('Масштаб · '+Math.round(walkLevels[walkIndex]*100)+'%')}
function walkingCamera(){return S&&state==='play'&&!paused&&!S.gun&&!S.helm&&!S.view&&!S.pick&&!S.con&&['sheet','info','ord'].every(id=>!$(id)||$(id).hidden)&&!(typeof PE!=='undefined'&&PE&&!PE.test)}
addEventListener('wheel',e=>{if(e.deltaY&&S&&S.gun&&state==='play'&&!paused){e.preventDefault();S.gunZ=clamp((S.gunZ||1)*(e.deltaY<0?1.15:1/1.15),.5,2.5);return}if(!e.deltaY||!['c','joy','knob',''].includes(e.target.id)||!walkingCamera())return;e.preventDefault();adjustWalk(-Math.sign(e.deltaY))},{passive:false});
addEventListener('keydown',e=>{const n={Equal:1,Minus:-1,NumpadAdd:1,NumpadSubtract:-1,Home:0}[e.code];if(n===undefined||e.ctrlKey||e.altKey||e.metaKey||e.repeat||!walkingCamera()||e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();adjustWalk(n)});
// F9 — спрятать интерфейс (для скриншотов и обзора), Esc или F9 — вернуть
addEventListener('keydown',e=>{if(e.repeat)return;const b=document.body.classList;if(e.code==='F9'&&(b.contains('bare')||S&&state==='play'&&!paused)){b.toggle('bare');e.preventDefault()}if(e.code==='Escape')b.remove('bare')});
function camTarget(){const sub=S.sub,p=S.P;const base=clamp(Math.min(W,H*1.25)/(13*T),.8,2),wz=walkZ||1;
 if(S.onSt&&ST&&ST.p.tube){const z=Math.min(base*.85,H/430)*wz;return[ST.ox+ST.p.x,ST.oy+ST.p.tube.y-40,z]}
 if(S.onSt&&ST){const z=Math.min(base*.85,H/430)*wz;return[ST.ox+ST.p.x,ST.oy+(ST.pf||ST.floors[0])-56,z]}

 if(S.gun){const tu=S.turs[S.gi],[bx,by]=tu.pos,a=tu.c+sub.p;return[bx+Math.cos(a)*Math.min(320,W*.6),by+Math.sin(a)*Math.min(260,H*.35),Math.max(.42,Math.min(W/720,H/950))*(S.gunZ||1)]}
 if(S.view){const v=S.vpan||{x:0,y:0};return[sub.x+SCX+v.x,sub.y+SCY+v.y,Math.min(W/((GW+4)*T),H/((GH+8)*T))]}
 const[wx,wy]=L2W(p.x,p.y-30);return[wx,wy,base*wz]}
function draw(t){if(!GLX)return drawScene(t);const G=GLX;G.begin();try{drawScene(t);G.end()}catch(e){X=G;if(e.name!=='SecurityError')throw e;glFallback();drawScene(t)}}
let BACKK=0;
function backDone(){if(!BACKK)return;const k=BACKK,T=GLX.pop();BACKK=0;X.setTransform(dpr,0,0,dpr,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.drawTarget(T,Math.ceil(W*k),Math.ceil(H*k),0,0,Math.ceil(W*k)/k,Math.ceil(H*k)/k)}
function drawScene(t){
 labelBounds=[];
 // v198: небо, дальний фон и муть — пять полных заливок экрана. Они и так размыты, поэтому рисуются в отдельную картинку
 // с чёткостью самого фона и ложатся на экран одной заливкой. Закрывает её backDone() в waterBack, до мелкой взвеси
 BACKK=GLX&&X===GLX&&S&&dpr>1.3?Math.min(dpr,H<700?1.5:1.1):0;if(BACKK)GLX.push('back',Math.ceil(W*BACKK),Math.ceil(H*BACKK));
 X.setTransform(BACKK||dpr,0,0,BACKK||dpr,0,0);
 const sk=S?biomeAt(S.sub.x+SCX).sky:[6,40,50];
 X.fillStyle=lg(0,0,0,H,`rgb(${sk[0]},${sk[1]},${sk[2]})`,'#010507');X.fillRect(0,0,W,H);
 if(!S)return;
 const[tx,ty,z]=camTarget();cam.x+=(tx-cam.x)*.15;cam.y+=(ty-cam.y)*.15;cam.z+=(z-cam.z)*.1;cam.wz=(cam.wz||1)+((walkingCamera()?walkZ||1:1)-(cam.wz||1))*.1;
 const Z=cam.z,sx=shake>0?rnd(-1,1)*shake*12:0,sy=shake>0?rnd(-1,1)*shake*12:0;
 const paintedBack=typeof cmpBack==='function'?cmpBack(Z):!S.docked&&paintedBiomeBack(X,W,H,cam.x,cam.y,Z,RUN,S.L);
 waterBack(t,Z);
 X.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-cam.x*Z+sx),dpr*(H/2-cam.y*Z+sy));
 const vx0=cam.x-W/2/Z-80,vx1=cam.x+W/2/Z+80,vy0=cam.y-H/2/Z-80,vy1=cam.y+H/2/Z+80;
 const crab=S.docked?null:crabPassage(RUN,S.L,S.t);
 const spiderCrab=S.docked?null:spiderCrabPassage(RUN,S.L,S.t);
 const sub=S.sub,[nx,ny]=L2W(...(S.shape?skinEnd(false):[NOSE,SCY])),la=sub.p;
 X.save();X.translate(nx,ny);X.rotate(la);const bg=X.createRadialGradient(0,0,10,0,0,720);bg.addColorStop(0,'rgba(170,240,230,.2)');bg.addColorStop(1,'rgba(170,240,230,0)');X.fillStyle=bg;X.beginPath();X.moveTo(0,-20);X.lineTo(720,-320);X.lineTo(720,320);X.lineTo(0,20);X.fill();X.restore();
 calcVis();calcLOS();if(S.onSt)VIS=ROOMS.map(()=>false);bgLayers(vx0,vx1,paintedBack);if(!S.docked){terrain(vx0,vx1,vy0,vy1);station()}
 // v189: станцию после отплытия не рисуем, когда она ушла за край экрана (раньше рисовалась целиком весь рейс — ~30% кадра)
 {const so=stOff();if(so){const k=ST;ST=so[0];const ox=ST.ox+so[1];if(S.docked||(ox+(ST.w||0)+900>vx0&&ox-900<vx1&&ST.oy+so[2]+(ST.H||0)+900>vy0&&ST.oy+so[2]-900<vy1)){X.save();X.translate(ox,ST.oy+so[2]);drawStationScene(t,!!(S.docked&&S.onSt),!!S.docked);X.restore()}ST=k}}
 if(crab&&crab.x>vx0-400&&crab.x<vx1+400){
  X.save();clipOutSub();
  paintedColossalCrab(crab.x,S.t,crab.face,CRAWL_GND,0,1.4);
  X.restore();
 }
 if(spiderCrab&&spiderCrab.x>vx0-480&&spiderCrab.x<vx1+480){
  X.save();clipOutSub();
  paintedSpiderCrab(spiderCrab.x,S.t,spiderCrab.face,CRAWL_GND);
  X.restore();
 }
 drawCorpses(t,vx0,vx1);
 if(S.mons.length&&S.hull.some(h=>h.rear)){
  X.save();X.beginPath();
  for(const h of S.hull)if(h.rear){
   const x=h.x*T,y=h.y*T;
   X.moveTo(...L2W(x,y));X.lineTo(...L2W(x+T,y));X.lineTo(...L2W(x+T,y+T));X.lineTo(...L2W(x,y+T));X.closePath()
  }
  X.clip();
  for(const m of S.mons)if(m.st!=='latch'&&m.x>vx0-300&&m.x<vx1+300)drawMon(m,t);
  X.restore()
 }
 X.save();X.translate(sub.x+SCX,sub.y+SCY);X.rotate(sub.p);X.translate(-SCX,-SCY);drawSub(t);X.restore();
 campDraw(t);
 if(S.zapFx>0){S.zapFx-=.016;X.save();X.translate(S.sub.x+SCX,S.sub.y+SCY);X.rotate(S.sub.p);X.translate(-SCX,-SCY);X.strokeStyle=`rgba(170,220,255,${S.zapFx*1.5})`;X.lineWidth=2.5;X.shadowColor='#9cf';X.shadowBlur=18;for(let k=0;k<14;k++){X.beginPath();let px=rnd(-12,NOSE+12),py=Math.random()<.5?-14:GH*T+14;X.moveTo(px,py);for(let s=0;s<6;s++){px+=rnd(-30,30);py+=py<0?rnd(-25,8):rnd(-8,25);X.lineTo(px,py)}X.stroke()}X.shadowBlur=0;X.restore()}
 if(S.ores)for(const q of S.ores){if(q.n<=0||q.x<vx0-60||q.x>vx1+60)continue;X.save();X.translate(q.x,q.y);if(q.top)X.scale(1,-1);const gl=.55+.3*Math.sin(t*2+q.ph);X.shadowColor='#7ae0c8';X.shadowBlur=14;for(let k=0;k<q.n+1;k++){const a=-.5+k*.35,h=12+((k*7)%5)*4;X.save();X.rotate(a);X.fillStyle=`rgba(140,255,225,${gl})`;X.beginPath();X.moveTo(-4,2);X.lineTo(0,-h);X.lineTo(4,2);X.closePath();X.fill();X.restore()}X.shadowBlur=0;X.restore()}
 X.save();clipOutSub();for(const m of S.mons)if(m.x>vx0-300&&m.x<vx1+300&&m.st!=='latch')drawMon(m,t);X.restore();for(const m of S.mons)if(m.st==='latch'&&m.x>vx0-300&&m.x<vx1+300)drawMon(m,t);
 for(const s of S.shots){if(s.heavy){const an=Math.atan2(s.vy,s.vx);X.save();X.translate(s.x,s.y);X.rotate(an);X.fillStyle='#5a5246';X.beginPath();X.ellipse(0,0,8,4.2,0,0,7);X.fill();X.fillStyle='#c89a50';X.fillRect(-7,-4.2,3,8.4);X.fillStyle='rgba(255,180,80,.8)';X.shadowColor='#ffb050';X.shadowBlur=12;X.beginPath();X.arc(-9,0,2.6,0,7);X.fill();X.restore();X.shadowBlur=0;continue}if(s.rail){X.strokeStyle='rgba(140,230,255,.9)';X.lineWidth=5;X.shadowColor='#8ef';X.shadowBlur=18;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x-s.vx*.12,s.y-s.vy*.12);X.stroke();X.strokeStyle='#fff';X.lineWidth=1.6;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x-s.vx*.08,s.y-s.vy*.08);X.stroke();X.shadowBlur=0;continue}if(s.flak){X.strokeStyle='#ffd090';X.lineWidth=2;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x-s.vx*.012,s.y-s.vy*.012);X.stroke();continue}X.strokeStyle=s.harp?'#dfe6e8':'#fff6c0';X.lineWidth=s.harp?2:3;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x-s.vx*(s.harp?.04:.03),s.y-s.vy*(s.harp?.04:.03));X.stroke()}
 parts(S.pw);
 if(S.gun){const tu=S.turs[S.gi],p=tu.pos;X.strokeStyle='rgba(255,200,90,.18)';X.lineWidth=2/Z;X.beginPath();X.moveTo(p[0],p[1]);X.arc(p[0],p[1],900,tu.c+sub.p-tu.hw,tu.c+sub.p+tu.hw);X.closePath();X.stroke();{const wa=tu.a+sub.p,ca=Math.cos(wa),sa=Math.sin(wa);let ex=p[0],ey=p[1];for(let d=30;d<1250;d+=25){ex=p[0]+ca*d;ey=p[1]+sa*d;if(ey<tAt(S.ter.C,ex)||ey>tAt(S.ter.F,ex))break}X.strokeStyle='rgba(255,230,140,.45)';X.lineWidth=2/Z;X.setLineDash([3/Z,9/Z]);X.beginPath();X.moveTo(p[0]+ca*30,p[1]+sa*30);X.lineTo(ex,ey);X.stroke();X.setLineDash([]);X.fillStyle='rgba(255,230,140,.8)';X.beginPath();X.arc(ex,ey,5/Z,0,7);X.fill()}
 if(tu.aim){X.strokeStyle='rgba(255,90,90,.5)';X.lineWidth=1.5/Z;X.setLineDash([8/Z,6/Z]);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(tu.aim[0],tu.aim[1]);X.stroke();X.setLineDash([]);X.beginPath();X.arc(tu.aim[0],tu.aim[1],14/Z,0,7);X.stroke()}}
 X.setTransform(dpr,0,0,dpr,0,0);
 if(!S.docked)waterNear(t,Z,sx,sy);
 lightPass(t,Z,sx,sy,crab,spiderCrab);screenFX(t);if(typeof anomFX==='function')anomFX(t);if(typeof blastFlash==='function')blastFlash();if(typeof broSceneLabel==='function')broSceneLabel();
 X.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-cam.x*Z+sx),dpr*(H/2-cam.y*Z+sy));for(const c of S.crew)if(!c.dead&&(c===S.P||seen(c))&&!(c===S.P&&S.onSt))labels(c);X.setTransform(dpr,0,0,dpr,0,0);
}
function terrain(x0,x1,y0,y1){
 const step=40;for(const top of[1,0]){const A=top?S.ter.C:S.ter.F;X.beginPath();X.moveTo(x0,top?y0-2000:y1+2000);
  for(let x=Math.floor(x0/step)*step;x<=x1+step;x+=step){X.lineTo(x,tAt(A,x)+(Math.sin(x*.07)*6+Math.sin(x*.023)*10)*(top?1:-1))}X.lineTo(x1+step,top?y0-2000:y1+2000);X.closePath();
  const BB=biomeAt(cam.x);X.fillStyle=lg(0,top?cam.y-800:cam.y+800,0,cam.y,BB.rock[1],BB.rock[0]);X.fill();X.strokeStyle=BB.edge;X.lineWidth=3;X.stroke();X.strokeStyle='rgba(120,200,200,.12)';X.lineWidth=10;X.stroke()}
 X.strokeStyle='rgba(80,140,150,.12)';X.lineWidth=2;for(const top of[1,0]){const A=top?S.ter.C:S.ter.F;for(let s=1;s<5;s++){X.beginPath();for(let x=Math.floor(x0/60)*60;x<=x1+60;x+=60){const y=tAt(A,x)+(top?-1:1)*(s*26+Math.sin(x*.013+s)*10);x===Math.floor(x0/60)*60?X.moveTo(x,y):X.lineTo(x,y)}X.stroke()}}
 drawBiomeProps(x0,x1);drawWorldFeat(S.t);
 if(x0<-600){X.fillStyle='#08171c';X.fillRect(-2600,y0,1700,y1-y0)}}
function station(){const x=S.L+200,c=(tAt(S.ter.C,x)+tAt(S.ter.F,x))/2;X.save();X.translate(x,c);
 X.fillStyle=lg(0,-200,0,200,'#56666e','#2a363c');X.fillRect(-60,-200,360,400);X.fillStyle='#55666e';X.fillRect(-140,-60,90,120);X.fillStyle='#e0a940';X.fillRect(-144,-64,8,128);
 X.fillStyle='#ffe9a8';for(let i=0;i<5;i++)for(let j=0;j<3;j++)X.fillRect(-30+i*60,-150+j*110,26,14);
 X.fillStyle='#e8f4f1';X.font='700 28px Oswald';X.fillText('СТАНЦИЯ «ГЛУБЬ-3»',-40,-220);X.restore()}
// v189: видимая область в текущих координатах холста (4 угла экрана через обратную матрицу); null — не удалось
function viewBox(pad){try{const m=X.getTransform().inverse();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of[[0,0],[cv.width,0],[0,cv.height],[cv.width,cv.height]]){const q=m.transformPoint({x,y});if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.y<y0)y0=q.y;if(q.y>y1)y1=q.y}return[x0-pad,x1+pad,y0-pad,y1+pad]}catch(e){return null}}
function parts(A){if(!A.length)return;const V=viewBox(40);for(const p of A){if(V&&(p.x<V[0]||p.x>V[1]||p.y<V[2]||p.y>V[3]))continue;X.globalAlpha=clamp(p.l*1.6,0,1);X.fillStyle=p.c;if(p.shard){X.save();X.translate(p.x,p.y);X.rotate(p.l*12+p.s);X.fillRect(-p.s,-p.s*.3,p.s*2,p.s*.6);X.restore()}else if(p.smoke){X.beginPath();X.arc(p.x,p.y,p.s*(1+Math.max(0,1.6-p.l)),0,7);X.fill()}else if(p.bub){X.strokeStyle=p.c;X.lineWidth=1;X.beginPath();X.arc(p.x,p.y,p.s,0,7);X.stroke()}else X.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}X.globalAlpha=1}

/* ----- лодка ----- */
function hullPath(){X.beginPath();X.roundRect(HB.cx-HB.hx,HB.cy-HB.hy,HB.hx*2,HB.hy*2,HB.r)}
// Провода: у каждого щита свой цвет и своя полоса под потолком, подъём между ярусами — по шахте со своим шагом.
const BOXC=['#c8553d','#3f86c8','#d4a62a','#4fa35a','#9a62c4','#d27a2e','#3fb8b0','#c84f8a','#8aa83a','#5a6ad0','#d0c040','#a0582a','#40a0e0','#b070b0'];
function wirePath(fx,fy,fr,tx,ty,tr,yo,riser,rs=ROOMS){
 const grid=rs===ROOMS?(S.shape?S.grid:null):PE.skin;
 if(grid)return skinWire(grid,fx,fy,tx,ty,yo);
 const a=rs[fr].top+yo,b=rs[tr].top+yo,p=[[fx,fy],[fx,a]];if(rs[fr].y0!==rs[tr].y0){const sx=riser();p.push([sx,a],[sx,b])}p.push([tx,b],[tx,ty]);return p}
function consoleCablePort(d,r=ROOMS[d.r]){
 if(d.k==='nav'){
  const h=EQUIP_ART.nav[2],scale=Math.min(1,(r.ht*T-10)/h);
  return [d.px-9*scale,d.py-8-h*scale]
 }
 if(d.k==='turret'){
  const im=PAINTED.images.cabinet;
  if(im?.naturalWidth&&r.ht>=3)return [d.px+9,d.py-22-34*im.naturalHeight/im.naturalWidth]
 }
 return null
}
function branchStart(b,end){return[b.px+(end[0]<b.px?-6:6),b.py-19]}
function bridgeBranch(b,end,r,lane){
 if(Math.min(end[1],b.py-19)<r.top+9)return null;
 const [sourceX,sourceY]=branchStart(b,end);
 const track=Math.max(r.top+5,Math.min(r.top+12+lane*4,end[1]-4,b.py-24));
 return [[sourceX,sourceY],[sourceX,track],[end[0],track],end]
}
function wireTerminal(d,r=ROOMS[d.r]){if(d.k==='pump'){if(d.small&&paintedReady('ship_small-pump'))return[d.px+8,d.py-20];if(typeof paintedReady!=='function'||!paintedReady('pump'))return[d.px,d.py-(d.small?48:25)];const w=d.small?34:40,h=w*PAINTED.images.pump.naturalHeight/PAINTED.images.pump.naturalWidth;return[d.px-w*.27,d.py-8-h*.45]}if(d.k==='engine')return[d.px-30,d.py-38];const port=consoleCablePort(d,r);if(port)return port;return[d.px,d.py-(d.k==='balA'||d.k==='balB'?24:d.k==='bilge'?30:50)]}
function wires(){if(S.wires)return S.wires;const W_=[];const R=S.D.reactor,rc={},nets=trayNetwork(shipD(),ROOMS,S.doors);
 const riser=x=>()=>{const sh=Math.abs(x-LX)<Math.abs(x-LX2)?LX:LX2;rc[sh]=(rc[sh]||0)+1;return sh+12+rc[sh]*3.2};
 S.boxes.forEach((b,i)=>{const F=b.feed>=0&&S.boxes[b.feed];W_.push(F?{p:wirePath(F.px+8,F.py-16,F.r,b.px+5,b.py-16,b.r,4+i*2.8,riser(b.px)),box:b.feed,main:1,c:BOXC[i%BOXC.length]}:{p:wirePath(R.px+20-i*3,R.py-45,R.r,b.px+5,b.py-16,b.r,4+i*2.8,riser(b.px)),box:-2,main:1,c:BOXC[i%BOXC.length]});
  let lane=0;
  for(const d of S.dev)if(d.box===i&&d.wi!==-1){
   const end=wireTerminal(d),[tx,ty]=end,same=b.r===d.r;
   const covered=trayRoute(nets,b.r,d.r,branchStart(b,end),end);
   const bridge=same&&d.r===S.D.nav?.r&&consoleCablePort(d);
   const p=covered||(bridge&&bridgeBranch(b,end,ROOMS[d.r],lane))||
    wirePath(b.px-6+lane*3,b.py-16,b.r,tx,ty,d.r,22+lane*2.8,riser(tx));
   W_.push({p,covered:!!covered,box:i,d,lane,c:BOXC[i%BOXC.length]});lane++
  }
 });
 W_.push({p:wirePath(R.px-18,R.py-60,R.r,S.D.bat.px,S.D.bat.py-50,S.D.bat.r,4+6*2.8,riser(S.D.bat.px)),box:-2,main:1,c:'#8a8a80'});
 return S.wires=W_}
function drawWires(t){
 X.save();X.clip(S.wireMask??=wireRoomMask(ROOMS));
 const inspect=S.P.role==='eng'&&held(S.P)&&held(S.P).k==='screw';X.lineJoin='round';X.lineCap='round';
 for(const w of wires()){
  // v195: рамка, контур и скобы провода считаются один раз; провода за краем экрана не рисуются
  if(!w.bb){const xs=w.p.map(q=>q[0]),ys=w.p.map(q=>q[1]);w.bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];w.pt=new Path2D();w.p.forEach((q,i)=>i?w.pt.lineTo(q[0],q[1]):w.pt.moveTo(q[0],q[1]));
   w.br=new Path2D();for(let i=1;!w.covered&&i<w.p.length;i++){const[a0,b0]=w.p[i-1],[a1,b1]=w.p[i];if(Math.abs(b1-b0)<.5&&Math.abs(a1-a0)>30){const s=Math.sign(a1-a0);for(let x=a0+s*18;s>0?x<a1-8:x>a1+8;x+=s*42)w.br.rect(x-1,b0-2.2,2,4.4)}}}
  if(!onScr(w.bb[0]-3,w.bb[1]-3,w.bb[2]-w.bb[0]+6,w.bb[3]-w.bb[1]+6))continue;
  const live=w.box===-2?S.sub.out>1:(w.d?powered(w.d):boxLive(S.boxes[w.box]))&&S.sub.pw>0;
  X.strokeStyle='#1e1c17';X.lineWidth=w.main?3.6:2.4;X.stroke(w.pt);
  X.strokeStyle=w.main?'#3c3a33':!live?'#5d5a52':w.c;X.lineWidth=w.main?2.2:1.2;X.stroke(w.pt);
  if(w.main){X.strokeStyle=w.c;X.lineWidth=.7;X.setLineDash([5,4]);X.stroke(w.pt);X.setLineDash([])}
  // скобы крепления на горизонтальных участках
  X.fillStyle='#57595a';X.fill(w.br);
  if(live&&inspect){X.setLineDash([2,18]);X.lineDashOffset=-t*24;X.strokeStyle='rgba(238,209,140,.8)';X.lineWidth=1.2;X.stroke(w.pt);X.setLineDash([])}
  const end=w.p[w.p.length-1];X.fillStyle=live?'#bda26d':'#6a6050';X.fillRect(end[0]-1.8,end[1]-1.5,3.6,3)}
 X.restore()
}
// Угол зависит от времени, прошедшего с предыдущего кадра этой лодки.
const propMotion=new WeakMap();
function engineDriveMotion(t){
 const sub=S.sub,d=S.D.engine;
 const power=d.on!==false&&ok(d);
 const drive=power?sub.thr*eff(d):0;
 let motion=propMotion.get(sub);
 if(!motion){motion={phase:0,fan:0,t};propMotion.set(sub,motion)}
 const dt=clamp(t-motion.t,0,.1);
 motion.load=Math.min(1,Math.abs(drive));
 motion.phase=(motion.phase+dt*9*drive)%(2*Math.PI);
 if(power)motion.fan=(motion.fan+dt*(5+7*motion.load))%(2*Math.PI);
 motion.t=t;
 return motion
}
function drawPropeller(t){
 const motion=engineDriveMotion(t);
 const [x,y]=S.shape?skinEnd(true):[HB.cx-HB.hx,PRY];
 X.save();X.translate(x-35,y);paintedSternDrive(X,motion.phase);X.restore();
}
function drawEngineDrive(t){
 const d=S.D.engine,r=ROOMS[d.r];
 const [stern,y]=S.shape?skinEnd(true):[HB.cx-HB.hx,PRY];
 if(!r||d.px-34<r.L||y<r.top+6||y>r.floor-6||
    (S.shape?(Math.abs(stern-(r.L-T))>1||Math.abs(y-(d.py-32))>5):d.r!==5))return;
 // В разрезе виден только участок за обшивкой, в той же оси, что и винт.
 drawDriveShaft(X,r.L,y,d.px-30-r.L,4);
 const motion=engineDriveMotion(t);shaftMarks(X,r.L+3,y,d.px-32-r.L,4,motion.phase);
 driveCollar(X,r.L+3,y,7,12);
 driveCollar(X,d.px-34,y,5,10);
}
function drawTurret(tu,t,parts){
 if(parts===undefined&&typeof cmpGunParts==='function')parts=cmpGunParts(tu);
 if(parts===undefined&&paintedTurret(tu,t,ALT_TURRET_PARTS[tu.type]))return;
 if(parts!==null&&paintedTurret(tu,t,parts))return;
 X.save();X.translate(tu.lx,tu.ly);X.fillStyle=lg(0,-14,0,14,'#6a7a82','#3a4a52');X.beginPath();X.arc(0,0,15,tu.c-Math.PI/2,tu.c+Math.PI/2);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=2;X.stroke();
  X.rotate(tu.a);if(tu.type==='rail'){X.fillStyle=lg(0,-4,0,4,'#c8d8e0','#5a6a78');X.fillRect(0,-3,46,6);X.strokeRect(0,-3,46,6);X.fillStyle='#5ac8ff';for(let k=0;k<4;k++)X.fillRect(8+k*9,-5,3,10);X.fillStyle=`rgba(120,220,255,${.4+.4*tu.ch})`;X.fillRect(42,-2,4,4)}else if(tu.type==='flak'){X.fillStyle=lg(0,-6,0,6,'#b8b0a0','#6a6458');X.fillRect(0,-7,26,5);X.fillRect(0,2,26,5);X.strokeRect(0,-7,26,5);X.strokeRect(0,2,26,5);X.fillStyle='#e0a940';X.fillRect(4,-3,10,6)}else{X.fillStyle=lg(0,-5,0,5,'#b8c4c8','#6a7a80');X.fillRect(0,-5,34,10);X.strokeRect(0,-5,34,10);X.fillStyle='#e0a940';X.fillRect(30,-6,6,12)}X.fillStyle=tu.man?'#6effb0':'#334';X.fillRect(4,-2,5,4);X.restore()
}
function drawSub(t){
 const sub=S.sub;
 drawExt();
 // корма: винт и рули
 drawPropeller(t);
 // нос: огни и рули глубины
 X.save();if(S.shape){const [x,y]=skinEnd(false);X.translate(x-NOSE,y-SCY)}X.fillStyle='#fff6c8';X.shadowColor='#fff6c8';X.shadowBlur=14;
 for(const [cy,r] of [[SCY-10,6],[SCY+18,5]]){
  const cx=NOSE-.4*T;
  if(!hullPart(X,'headlamp',cx-r*1.55,cy-r*1.7,r*3.1,r*3.4)){
   X.beginPath();X.arc(cx,cy,r,0,7);X.fill()
  }
 }
 X.restore();
 // интерьер
 const pw=sub.pw;
 drawInt();
 ROOMS.forEach((r,i)=>{const x0=r.L,y0=r.top,w=r.wd*T,h=r.ht*T;if(!onScr(x0,y0,w,h))return;const lit=r.bal||roomLit(i);
  if(!lit){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x0,y0,w,h)}
  drawRoomLamps(X,r,lit);
  if(S.rs[i].soot>.02){X.fillStyle=`rgba(12,9,6,${S.rs[i].soot*.55})`;X.fillRect(x0,y0,w,h);const g=X.createLinearGradient(0,y0,0,y0+h*.6);g.addColorStop(0,`rgba(0,0,0,${S.rs[i].soot*.5})`);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x0,y0,w,h*.6)}
  if(!r.bal)drawBilgeValve(i,r,t);
  if(DRN[i]){X.fillStyle='#14191b';for(const gx of[r.L+10,r.R-26]){X.fillRect(gx,r.floor-3,16,3);X.fillStyle='#4a5458';for(let k=0;k<4;k++)X.fillRect(gx+1+k*4,r.floor-3,2,3);X.fillStyle='#14191b'}}
  decorDyn(i,r,t);
  if(i===EXT_STAND_ROOM&&hasFactoryProps(i))drawExtStand(r);
  hoseReelDraw(i,r);
  if(i===5&&hasFactoryProps(i))drawEngineGauges(r);
  X.fillStyle='rgba(224,169,64,.6)';X.font='600 8px Inter';X.fillText(r.n,x0+4,y0+(r.ht<3?11:24));
  if(i===22){const a=.5+.5*Math.sin(t*2.5);X.fillStyle=`rgba(255,60,40,${.35+.4*a})`;X.beginPath();X.arc(r.R-14,y0+9,2.5,0,7);X.fill();if(lit){const q=X.createRadialGradient(x0+w/2+47,y0+12,1,x0+w/2+47,y0+12,60);q.addColorStop(0,'rgba(255,220,150,.22)');q.addColorStop(1,'rgba(255,220,150,0)');X.fillStyle=q;X.fillRect(x0,y0,w,h)}}});
 drawWires(t);
 // вода
 ROOMS.forEach((r,i)=>{const rs=S.rs[i];if(rs.w<.02||!onScr(r.L,r.top,r.wd*T,r.ht*T))return;X.beginPath();X.moveTo(r.L,r.floor);
  for(let c=0;c<=r.nc;c++){const x=r.L+c*6,cc=Math.min(c,r.nc-1);X.lineTo(x,Math.max(r.top,surfAt(i,x)+rs.off[cc]))}X.lineTo(r.R,r.floor);X.closePath();
  const sTop=surfAt(i,r.cx);X.fillStyle=lg(0,sTop,0,r.floor,r.bal?'rgba(30,110,140,.8)':'rgba(70,170,215,.55)',r.bal?'rgba(10,50,70,.9)':'rgba(20,80,120,.75)');X.fill();
  if(!r.bal&&VIS[i]){X.save();X.clip();X.globalCompositeOperation='lighter';X.strokeStyle='rgba(140,220,255,.09)';X.lineWidth=3;for(let k=0;k<5;k++){X.beginPath();for(let x=r.L;x<=r.R;x+=12){const y=surfAt(i,x)+10+k*10+Math.sin(x*.05+t*2+k*1.7)*4;x===r.L?X.moveTo(x,y):X.lineTo(x,y)}X.stroke()}X.globalCompositeOperation='source-over';X.restore()}
  X.strokeStyle='rgba(210,245,255,.65)';X.lineWidth=1.4;X.beginPath();for(let c=0;c<=r.nc;c++){const x=r.L+c*6,cc=Math.min(c,r.nc-1),y=Math.max(r.top,surfAt(i,x)+rs.off[cc]);c?X.lineTo(x,y):X.moveTo(x,y)}X.stroke();
  // пузыри со дна — только пока отсек заливает (или недавно залило) и только внутри воды
  if(rs._pw===undefined)rs._pw=rs.w;if(rs.w>rs._pw+1e-4)rs._rt=S.t;rs._pw=rs.w;
  if(!r.bal&&rs._rt!==undefined&&S.t-rs._rt<6&&Math.random()<.3){const x=rnd(r.L,r.R),dep=r.floor-2-Math.max(r.top,surfAt(i,x)),vy=rnd(10,30);if(dep>6)S.pl.push({x,y:r.floor-2,vx:0,vy:-vy,l:Math.min(rnd(.5,1.5),dep/(vy+30)),c:'rgba(200,240,255,.5)',s:1.5,bub:1})}});
 // потоки через двери и люки
 for(const d of S.doors){if(!d.open||Math.abs(d.flow)<.12)continue;const a=Math.min(1,Math.abs(d.flow)/3);
  if(d.v&&!d.outer){const x=(d.x+.5)*T,src=d.flow>0?d.a:d.b,y=surfAt(src,x);X.fillStyle=`rgba(120,200,240,${.35+a*.4})`;X.fillRect(x-T/2,y,T,(d.y1+1)*T-y);X.strokeStyle='rgba(230,250,255,.5)';X.setLineDash([4,6]);X.lineDashOffset=-t*60*Math.sign(d.flow);X.beginPath();for(let k=0;k<3;k++){X.moveTo(x-T/2,y+6+k*10);X.lineTo(x+T/2,y+6+k*10)}X.stroke();X.setLineDash([])}
  else if(d.outer){X.fillStyle=`rgba(80,170,220,${.5})`;X.fillRect(d.x*T,(d.y0-1)*T,T,(d.y1-d.y0+2)*T)}
  else{const hx=(d.x+.5)*T,y0=d.y0*T,y1=surfAt(d.b,hx);X.fillStyle=`rgba(120,200,240,${.3+a*.5})`;X.fillRect(hx-8-a*4,y0,16+a*8,y1-y0);X.strokeStyle='rgba(230,250,255,.6)';X.setLineDash([6,8]);X.lineDashOffset=-t*120;X.beginPath();X.moveTo(hx-4,y0);X.lineTo(hx-4,y1);X.moveTo(hx+4,y0);X.lineTo(hx+4,y1);X.stroke();X.setLineDash([]);
   if(Math.random()<.5)S.pl.push({x:hx+rnd(-8,8),y:y1,vx:rnd(-60,60),vy:-rnd(30,90),l:.4,c:'#d8f4ff',s:2,g:1})}}
 // струи из пробоин
 for(const h of S.hull){if(!h.leak||h.room<0)continue;const ix=(h.x+.5)*T-h.nx*12,iy=(h.y+.5)*T-h.ny*12;if(surfAt(h.room,ix)<iy-6&&!ROOMS[h.room].bal)continue;
  const w=2+h.leak*7,sp=h.leak*120+40;X.strokeStyle='rgba(150,215,250,.75)';X.lineWidth=w;X.lineCap='round';X.beginPath();X.moveTo(ix,iy);
  if(h.ny===-1){const y2=surfAt(h.room,ix);X.lineTo(ix+Math.sin(t*20)*1.5,y2)}else if(h.ny===1){X.lineTo(ix,iy-sp*.4)}else{const ex=ix-h.nx*sp*.6,ey=Math.min(surfAt(h.room,ex),ROOMS[h.room].floor);X.quadraticCurveTo(ix-h.nx*sp*.45,iy-6,ex,ey)}
  X.stroke();X.strokeStyle='rgba(255,255,255,.5)';X.lineWidth=w*.35;X.stroke();X.lineCap='butt'}
 // стены и корпус
 if(S.shape){X.save();X.beginPath();skinPath(X);X.clip()}
 for(const h of S.hull)if(onScr(h.x*T,h.y*T,T,T))drawTile(h,t);
 if(S.shape)X.restore()
 for(const [,i,x] of S.cableLoops||[])drawCable(X,x,ROOMS[i]);
 if(typeof cmpLamps==='function')cmpLamps(t);
 // двери и люки
 for(const d of S.doors){{const o=d.oa||0,to=d.open?1:0;d.oa=Math.abs(to-o)<.03?to:o+Math.sign(to-o)*.03}const x=d.x*T,y=d.y0*T;if(!onScr(x,y,T,d.v?(d.y1-d.y0+1)*T:T*3))continue;
  if(d.lock){const rx=d.v?x+24:x+T+3,ry=d.v?y+(d.y1-d.y0+1)*T*.45:y+6;X.fillStyle='#1a2024';X.fillRect(rx-1,ry-1,7,11);const dn=d.deny>0&&Math.floor(d.deny*8)%2===0;X.fillStyle=d.open||d.broken?'#6effb0':dn?'#ff2020':'#d08020';X.fillRect(rx+1,ry+1,3,3);if(dn){X.save();X.globalCompositeOperation='lighter';const gg=X.createRadialGradient(rx+2.5,ry+2.5,0,rx+2.5,ry+2.5,30);gg.addColorStop(0,'rgba(255,40,30,.75)');gg.addColorStop(1,'rgba(255,0,0,0)');X.fillStyle=gg;X.fillRect(rx-28,ry-28,61,61);X.restore();X.fillStyle='rgba(255,30,30,.18)';d.v?X.fillRect(x,y,T,(d.y1-d.y0+1)*T):X.fillRect(x,y,T,T*.35)}X.fillStyle={cap:'#e0c040',sec:'#4a7ae0',gun:'#5ab05a'}[d.lock];X.fillRect(rx+1,ry+6,3,2)}
  if(d.v){const hh=(d.y1-d.y0+1)*T,dh=hh*(1-d.oa);drawDoorV(d,x,y,hh);
   if(d.tank&&d.oa<.95){X.save();X.beginPath();X.rect(x+5,y,14,dh);X.clip();X.fillStyle='rgba(20,20,20,.55)';for(let k=-20;k<hh;k+=10){X.beginPath();X.moveTo(x+5,y+dh-hh+k);X.lineTo(x+19,y+dh-hh+k-8);X.lineTo(x+19,y+dh-hh+k-4);X.lineTo(x+5,y+dh-hh+k+4);X.fill()}X.restore()}
   X.fillStyle=d.broken?'#ff3030':d.outer?'#ff6b6b':(d.open?'#6effb0':'#ffb84a');X.fillRect(x+2,y+hh/2-3,3,6);
   if(d.hp<100){X.strokeStyle='#1a1a1a';X.lineWidth=1.5;X.beginPath();for(let k=0;k<(100-d.hp)/20;k++){const yy=y+8+srnd(d.i*9+k)*(hh-16);X.moveTo(x+5,yy);X.lineTo(x+12,yy+5);X.lineTo(x+19,yy-2)}X.stroke()}
   if(d.broken){X.fillStyle='#6a5020';X.beginPath();X.moveTo(x+4,y);X.lineTo(x+20,y);X.lineTo(x+16,y+12);X.lineTo(x+8,y+7);X.fill();X.beginPath();X.moveTo(x+4,y+hh);X.lineTo(x+20,y+hh);X.lineTo(x+13,y+hh-10);X.fill();if(Math.random()<.15)S.pl.push({x:x+12,y:y+rnd(0,hh),vx:rnd(-60,60),vy:rnd(-60,0),l:.3,c:'#ffd36b',s:1.5,g:1})}}
  else drawHatch(d,x,y)}
 if(!S.shape||shipD()?.dh)drawDockHatches();
 {const E=extParts();if(E.prop.hp<60&&Math.random()<.3)S.pl.push({x:(S.shape?skinEnd(true)[0]:HB.cx-HB.hx)-32+rnd(-6,6),y:(S.shape?skinEnd(true)[1]:PRY)+rnd(-10,10),vx:rnd(-20,-5),vy:-rnd(5,20),l:.8,c:'rgba(200,240,255,.5)',s:2,bub:1});if(E.prop.hp<60){X.strokeStyle='rgba(255,90,60,.8)';X.lineWidth=1.5;X.beginPath();X.moveTo(-22,SCY-10);X.lineTo(-12,SCY+4);X.lineTo(-20,SCY+12);X.stroke()}
  if(E.sonar.hp<60){X.strokeStyle=`rgba(255,90,60,${.5+.4*Math.sin(S.t*5)})`;X.lineWidth=1.6;X.beginPath();X.moveTo(NOSE-14,SCY-12);X.lineTo(NOSE-6,SCY-2);X.lineTo(NOSE-12,SCY+8);X.moveTo(NOSE-6,SCY-2);X.lineTo(NOSE+2,SCY+2);X.stroke()}}
 drawEngineDrive(t);
 for(const d of S.dev)if(onScr(d.px-70,d.py-130,140,150))drawDev(d,t);
 for(const b of S.boxes)drawBox(b,t);
 if(typeof eDraw==='function')eDraw(t);if(typeof ventDraw==='function')ventDraw(t);if(typeof alarmDraw==='function')alarmDraw(t);if(typeof brkDraw==='function')brkDraw(t);
 drawDebris();
 for(const it of S.items)if(seeAt(it.x,it.y-9)){
  if(it.it.k==='glowl'&&it.it.v>0){const f=Math.min(1,it.it.v/40),fl=.92+.08*Math.sin(S.t*7+it.x),h=X.createRadialGradient(it.x,it.y-6,1,it.x,it.y-6,(110*f+10)*fl);h.addColorStop(0,`rgba(140,255,150,${.42*f})`);h.addColorStop(.35,`rgba(110,255,130,${.16*f})`);h.addColorStop(1,'rgba(110,255,130,0)');X.fillStyle=h;X.fillRect(it.x-125,it.y-131,250,250)}
  drawItemIcon(it);
 }
 S.rs.forEach((rs,i)=>{const r=ROOMS[i];if(r.bal)return;
  if(rs.o2<45&&VIS[i]){X.fillStyle=`rgba(10,20,60,${(45-rs.o2)/45*.35})`;X.fillRect(r.L,r.top,r.wd*T,r.ht*T)}
  if(rs.smoke>.04){const sy=smokeY(i),g=X.createLinearGradient(0,r.top,0,sy+8);g.addColorStop(0,`rgba(30,30,32,${Math.min(.85,.35+rs.smoke*.6)})`);g.addColorStop(.85,`rgba(50,50,52,${Math.min(.7,rs.smoke*.7)})`);g.addColorStop(1,'rgba(60,60,60,0)');X.fillStyle=g;X.fillRect(r.L,r.top,r.wd*T,sy+8-r.top);
   for(let k=0;k<3;k++){const xx=r.L+((t*(8+k*5)+k*70+i*37)%(r.wd*T));X.fillStyle=`rgba(70,70,72,${rs.smoke*.25})`;X.beginPath();X.ellipse(xx,sy-4+Math.sin(t+k)*3,26,7,0,0,7);X.fill()}}
  if(rs.fire<=0)return;const[fa,fb]=fireSpan(i);
  for(let x=fa+4;x<fb;x+=8){const e=Math.min(1,(x-fa)/24,(fb-x)/24),hh=rs.fire*e*(38+Math.sin(t*14+x)*12);
   X.fillStyle=`rgba(255,${100+Math.sin(t*9+x)*60|0},20,.85)`;X.beginPath();X.moveTo(x-6,r.floor);X.quadraticCurveTo(x+Math.sin(t*11+x)*4,r.floor-hh*1.3,x+6,r.floor);X.fill();
   X.fillStyle='rgba(255,230,120,.8)';X.beginPath();X.moveTo(x-3,r.floor);X.quadraticCurveTo(x,r.floor-hh*.6,x+3,r.floor);X.fill();
   if(Math.random()<.04*rs.fire)S.pl.push({x:x+rnd(-4,4),y:r.floor-hh,vx:rnd(-8,8),vy:-rnd(30,60),l:.6,c:'#ffb050',s:1.6})}
  const cx=(fa+fb)/2,g=X.createRadialGradient(cx,r.floor,5,cx,r.floor,r.wd*T);g.addColorStop(0,`rgba(255,120,30,${rs.fire*.35})`);g.addColorStop(1,'rgba(255,120,30,0)');X.fillStyle=g;X.fillRect(r.L,r.top,r.wd*T,r.ht*T)});
 if(S.inC){MDEAD=true;for(const c of S.inC)if(seeBody(c.x,c.y,c.room)){if(c.kind==='zom'){X.save();X.translate(c.x,c.y);X.scale(c.f,1);X.fillStyle='rgba(60,80,40,.55)';X.beginPath();X.ellipse(0,-1,20,3,0,0,7);X.fill();X.fillStyle='#4a5a3a';X.beginPath();X.roundRect(-16,-8,24,7,3);X.fill();X.fillStyle='#9ab48a';X.beginPath();X.arc(12,-5,5,0,7);X.fill();X.restore();continue}X.save();drawIn({kind:c.kind,x:c.x,y:c.y,vx:c.f,flash:0,stun:0,bite:0,hp:1,mhp:1},0);X.restore();X.fillStyle='rgba(90,20,30,.55)';X.beginPath();X.ellipse(c.x,c.y-1,16,2.5,0,0,7);X.fill()}MDEAD=false}
 for(const m of S.inside)if(seeBody(m.x,m.y,m.room))drawIn(m,t);
 hoseDraw();for(const c of S.crew)if(!c.out&&(c===S.P||seeBody(c.x,c.y,c.room))&&!(c===S.P&&S.onSt)&&onScr(c.x-30,c.y-70,60,80))drawChar(c,t);if(typeof cabDraw==='function'){cabDraw(t);tstDraw(t)}
 // своё судно известно: без «?», неувиденное просто в темноте (поле зрения — js/vis.js)
 aimMark(t);if(typeof interactMark==='function')interactMark(t);
 ROOMS.forEach((r,i)=>{const sm=S.rs[i].smoke;if(r.bal||sm<.03||!onScr(r.L,r.top,r.wd*T,r.ht*T))return;const h=r.ht*T,g=X.createLinearGradient(0,r.top,0,r.floor);g.addColorStop(0,`rgba(40,40,42,${Math.min(.92,sm*1.1)})`);g.addColorStop(Math.min(.95,.25+sm*.7),`rgba(50,50,52,${sm*.6})`);g.addColorStop(1,`rgba(60,60,60,${sm*.15})`);X.fillStyle=g;X.fillRect(r.L,r.top,r.wd*T,h)});
 X.strokeStyle='#dfe6e8';X.lineWidth=2;for(const s of S.lshots){X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x-s.vx*.04,s.y-s.vy*.04);X.stroke()}
 parts(S.pl);
 // орудия
 for(const tu of S.turs)drawTurret(tu,S.t,typeof cmpGunParts==='function'?cmpGunParts(tu):undefined);
 for(const c of S.crew)if(c.out&&!c.dead){const[ax,ay]=lockAnc(c),ex=c.x,ey=c.y-22,d=hyp(ex-ax,ey-ay),sag=Math.max(0,TETHER-d)*.35+10;X.strokeStyle='rgba(20,16,8,.8)';X.lineWidth=3.5;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo((ax+ex)/2,Math.max(ay,ey)+sag,ex,ey);X.stroke();X.strokeStyle=d>TETHER*.93?'#ff6b4a':'#e0b030';X.lineWidth=1.8;X.stroke()}
 for(const c of S.crew)if(c.out&&!c.eaten)drawChar(c,t);if(typeof rescueDraw==='function')rescueDraw(t);
 // дыхание наружу и пузыри
 for(const c of S.crew)if(c.out&&!c.dead&&Math.random()<.05){const[wx,wy]=L2W(c.x,c.y-42);S.pw.push({x:wx,y:wy,vx:rnd(-5,5),vy:-rnd(20,40),l:2,c:'rgba(200,240,255,.7)',s:2,bub:1})}
}
function drawItemIcon(it){if(it.it.k==='ext'&&shipFixture(X,'extinguisher-bottle',it.x-5,it.y-18,10,18))return;if(it.it.k==='fuel'&&drawBattery(it.x-5,it.y-17,10,17,it.it.v))return;X.drawImage(ICON[it.it.k==='glowl'&&it.it.v<=0?'glow':it.it.k],it.x-9,it.y-18,18,18)}
function drawExtStand(r){
 const [x,y]=extStandPos(r);
 if(!shipFixture(X,'extinguisher-bracket',x-8,y-17,16,34)){
  panel(x-7,y-16,14,32,'#e8dfc3','#7f7765',2);
  X.fillStyle='#454849';X.fillRect(x-8,y+11,16,4);
 }
 if(S.extStand&&!shipFixture(X,'extinguisher-bottle',x-8,y-16,16,32)){
  X.drawImage(ICON.ext,x-17,y-19,34,38);
 }
}
function drawEngineGauges(r){
 const x=r.R-55,y=r.top+31,w=44,h=25;
 const painted=shipFixture(X,'gauge-panel',x,y,w,h);
 const values=[S.sub.out/100,S.sub.load/100,S.sub.temp/150];
 const labels=['ВЫХ','НАГР','ТЕМП'];
 const pivots=[.188,.503,.807];
 for(let i=0;i<pivots.length;i++){
  const px=x+w*pivots[i],py=y+h*.375;
  X.save();X.translate(px,py);
  if(!painted){
   X.fillStyle='#e8d9ad';X.strokeStyle='#847653';X.lineWidth=1.4;
   X.beginPath();X.arc(0,0,8,0,7);X.fill();X.stroke();
  }
  X.rotate((.75+1.5*clamp(values[i],0,1))*Math.PI);
  if(!shipFixture(X,'gauge-needle',-.8,-.8,5.9,1.5)){
   X.strokeStyle='#302c28';X.lineWidth=1;
   X.beginPath();X.moveTo(0,0);X.lineTo(6,0);X.stroke();
  }
  X.restore();
  X.fillStyle='#ecddb0';X.font='700 4px Inter';X.textAlign='center';
  X.fillText(labels[i],px,y+h*.85);X.textAlign='start';
 }
}
function drawBilgeValve(i,r,t){
 const [x,y]=bilgeValvePos(i,r),open=S.bilge.val[i],wanted=open?Math.PI/2:0;
 const wheels=S.bilgeWheels||(S.bilgeWheels=[]);
 const wheel=wheels[i]||(wheels[i]={angle:wanted,t});
 wheel.angle=lerp(wheel.angle,wanted,clamp((t-wheel.t)*12,0,1));wheel.t=t;
 if(!onScr(x-14,y-14,28,r.floor-y+16))return;
 X.save();X.translate(x,y);
 X.strokeStyle='#5a6a72';X.lineWidth=3;X.beginPath();X.moveTo(0,r.floor-y);X.lineTo(0,0);X.stroke();
 if(!shipFixture(X,'valve-body',-11,-6,22,12))panel(-10,-5,20,10,'#5a6a72','#343a3d',2);
 X.rotate(wheel.angle);
 if(!shipFixture(X,'valve-wheel',-7,-7,14,14)){
  X.strokeStyle='#d84a3a';X.lineWidth=1.6;X.beginPath();X.arc(0,0,6,0,7);
  for(let k=0;k<3;k++){const a=k*2*Math.PI/3;X.moveTo(0,0);X.lineTo(Math.cos(a)*6,Math.sin(a)*6)}
  X.stroke();
 }
 X.restore();
 X.fillStyle=open?'#76ddab':'#9c7455';X.fillRect(x-11,y-8,2.5,2);
 if(open&&S.rs[i].w>.05&&Math.random()<.3)S.pl.push({x:x+rnd(-4,4),y:r.floor-2,vx:0,vy:-rnd(5,15),l:.5,c:'rgba(200,240,255,.5)',s:1.5,bub:1});
}
function decorDyn(i,r,t){if(r.bal||!onScr(r.R-24,r.top+18,20,20))return;X.save();{X.fillStyle='#2a363c';X.beginPath();X.arc(r.R-14,r.top+28,6,0,7);X.fill();X.strokeStyle='#e0a940';X.lineWidth=1;X.stroke();X.strokeStyle='#ff6b6b';X.beginPath();X.moveTo(r.R-14,r.top+28);const a=-2.4+lvlT(i)/r.ht*2.4;X.lineTo(r.R-14+Math.cos(a)*5,r.top+28+Math.sin(a)*5);X.stroke()}X.restore()}
function decorOld(i,r,t){X.save();
 if(i===17){for(let x=r.L+8;x<r.R-30;x+=44){if(i===16){X.fillStyle='#4a3f30';X.fillRect(x,r.top+30,34,3);X.fillRect(x,r.top+50,34,3)}X.fillStyle='#6a5a3a';X.fillRect(x+2,r.floor-16,18,16);X.strokeStyle='#3a2f1e';X.lineWidth=1;X.strokeRect(x+2,r.floor-16,18,16);X.beginPath();X.moveTo(x+2,r.floor-16);X.lineTo(x+20,r.floor);X.stroke();if(i===16){X.fillStyle='#5a6a70';X.fillRect(x+4,r.top+38,10,12);X.fillStyle='#8a4a2a';X.fillRect(x+18,r.top+40,12,10)}}}
 if(i===15){X.fillStyle='#5a4a3a';X.fillRect(r.L+8,r.floor-26,58,5);X.fillStyle='#3a3026';X.fillRect(r.L+12,r.floor-21,4,21);X.fillRect(r.L+60,r.floor-21,4,21);X.fillStyle='#8a9aa0';X.fillRect(r.L+20,r.floor-34,10,8);X.fillStyle='#b8c4c8';X.fillRect(r.L+40,r.floor-31,14,5);X.strokeStyle='#3a4448';X.lineWidth=1;for(let k=0;k<6;k++){X.beginPath();X.moveTo(r.L+10+k*9,r.top+18);X.lineTo(r.L+10+k*9,r.top+30);X.stroke()}}
 if(i===13||i===14){X.strokeStyle='#5a6a72';X.lineWidth=5;X.beginPath();X.moveTo(r.L,r.top+14);X.lineTo(r.R,r.top+14);X.stroke();X.strokeStyle='#e0a940';X.lineWidth=1;for(let x=r.L+10;x<r.R;x+=30){X.strokeRect(x,r.top+10,6,8)}X.fillStyle='rgba(224,169,64,.7)';X.font='700 7px Inter';X.fillText(i===13?'← БАЛЛАСТ':'БАЛЛАСТ →',i===13?r.L+2:r.R-48,r.top+30)}
 if(i===1){for(let k=0;k<2;k++){const bx=r.L+3*T+k*2.3*T;X.fillStyle='#5a4a3a';X.fillRect(bx,r.floor-24,2*T,5);X.fillRect(bx,r.floor-52,2*T,5);X.fillStyle='#8a9ab8';X.fillRect(bx+2,r.floor-30,2*T-4,6);X.fillRect(bx+2,r.floor-58,2*T-4,6);X.fillStyle='#ddd';X.fillRect(bx+4,r.floor-33,10,4);X.fillRect(bx+4,r.floor-61,10,4)}}
 if(i===4){X.fillStyle='#2a3a40';X.fillRect(r.L+10,r.floor-30,18,6);X.fillRect(r.L+16,r.floor-30,4,30);X.fillStyle='rgba(120,220,255,.25)';X.fillRect(r.R-8,r.top+18,6,30)}
 if(i===9){X.fillStyle='#d8e2e4';X.fillRect(r.L+6,r.floor-18,2.2*T,6);X.fillStyle='#8a9aa0';X.fillRect(r.L+8,r.floor-12,3,12);X.fillRect(r.L+2*T,r.floor-12,3,12);X.fillStyle='#fff';X.fillRect(r.L+8,r.floor-23,14,5)}
 if(i===2||i===7){X.fillStyle='#e0a940';X.font='700 8px Inter';X.fillText(i===2?'↓ ШАХТА':'↕',r.L+4,r.top+32)}
 if(!r.bal){X.fillStyle='#2a363c';X.beginPath();X.arc(r.R-14,r.top+28,6,0,7);X.fill();X.strokeStyle='#e0a940';X.lineWidth=1;X.stroke();X.strokeStyle='#ff6b6b';X.beginPath();X.moveTo(r.R-14,r.top+28);const a=-2.4+lvlT(i)/r.ht*2.4;X.lineTo(r.R-14+Math.cos(a)*5,r.top+28+Math.sin(a)*5);X.stroke()}
 X.restore()}
function bar(x,y,w,v,c){X.fillStyle='rgba(0,0,0,.6)';X.fillRect(x-w/2,y,w,4);X.fillStyle=c;X.fillRect(x-w/2,y,w*clamp(v,0,1),4)}
function screen(x,y,w,h,on,col){X.fillStyle='#0b1418';rr(x,y,w,h,3);X.fill();if(on){X.fillStyle=col;X.globalAlpha=.25;rr(x+2,y+2,w-4,h-4,2);X.fill();X.globalAlpha=1}}
function drawDev(d,t){const x=d.px,y=d.py,on=ok(d),e=eff(d);X.save();X.translate(x,y);X.lineWidth=1.5;X.strokeStyle=OL;
 if(d.k==='firectl')X.scale(.75,.9);
 if(d.k==='bilge')X.scale(1,.78);
 if(d.k==='turret'&&ROOMS[d.r].ht<3){X.translate(0,-7);X.scale(.8,.55)}
 if(d.k==='balA'||d.k==='balB'){X.translate(0,-8);X.scale(.9,.65)}
 if(d.k==='ebox')eBoxDraw(d,t);else if(!devArt(d,t,on,e))switch(d.k){

  case'o2fill':X.fillStyle=lg(0,-56,0,0,'#5a6e78','#36454c');rr(-14,-56,28,46,3);X.fill();X.stroke();d.cont.items.forEach((it,k)=>{X.fillStyle='#2a5ab8';rr(-10+k*11,-50,8,30,3);X.fill();X.fillStyle='#7ab8ff';X.fillRect(-9+k*11,-21-27*it.v/100,6,27*it.v/100)});X.fillStyle=e>0?'#6effb0':'#433';X.fillRect(-3,-16,6,3);break;
  case'airlock':screen(-10,-54,20,24,on,'#4fd1c5');X.fillStyle=d.drain?'#4fd1c5':'#334';X.fillRect(-7,-51,5,4);X.fillStyle=lockOf(d).od.open?'#ff6b6b':'#334';X.fillRect(2,-51,5,4);X.fillStyle='#4fd1c5';X.fillRect(-7,-38,14*(S.rs[lockOf(d).r].w/ROOMS[lockOf(d).r].vol),3);break;
  case'loader':X.fillStyle='#3a464c';X.fillRect(-16,-46,32,46);X.strokeRect(-16,-46,32,46);d.cont.items.forEach((it,k)=>X.drawImage(ICON.ammo,-14,-44+k*14,28,14));X.fillStyle='#4a5a62';X.fillRect(-4,-72,8,26);break;
  case'turret':case'nav':X.fillStyle=lg(0,-30,0,0,'#4e6068','#2c3a40');rr(-18,-30,36,30,3);X.fill();X.stroke();
   if(d.k==='nav'){X.fillStyle='#0b1418';X.beginPath();X.arc(0,-46,15,0,7);X.fill();if(on){X.strokeStyle='#6effb0';X.lineWidth=1;X.beginPath();X.arc(0,-46,12,0,7);X.stroke();const a=t*2;X.beginPath();X.moveTo(0,-46);X.lineTo(Math.cos(a)*12,-46+Math.sin(a)*12);X.stroke();X.fillStyle='#6effb0';for(const m of S.mons){const q=hyp(m.x-S.sub.x-SCX,m.y-S.sub.y-SCY);if(q<2400)X.fillRect((m.x-S.sub.x-SCX)/200-1,-46+(m.y-S.sub.y-SCY)/200-1,2,2)}}X.fillStyle='#222';X.fillRect(8,-36,3,8)}
   else{screen(-15,-56,30,22,on,'#ffb84a');if(on){X.strokeStyle='#ffb84a';X.lineWidth=1;X.beginPath();X.moveTo(-6,-45);X.lineTo(6,-45);X.moveTo(0,-51);X.lineTo(0,-39);X.stroke()}bar(0,-62,26,S.turs[d.ti].ch,'#ffb84a');d.cont.items.forEach((it,k)=>X.drawImage(ICON.ammo,-16+k*11,-30,11,11))}break;
  case'engine':{X.fillStyle=lg(0,-52,0,0,'#7a6a52','#4a3c2c');rr(-36,-52,72,52,6);X.fill();X.stroke();X.fillStyle='#2a2018';X.fillRect(-30,-44,60,10);const ea=t*9*Math.abs(S.sub.thr)*e;
   X.fillStyle='#9aaab0';for(let k=0;k<4;k++)X.fillRect(-28+k*15,-26+Math.sin(ea+k*1.6)*5,10,14);X.fillStyle='#e0a940';for(let k=0;k<8;k++)X.fillRect(-36+k*9,-4,5,4);X.strokeStyle='#888';X.lineWidth=3;X.beginPath();X.arc(26,-36,6,ea,ea+5);X.stroke();break}
  case'bat':X.fillStyle='#2a363c';rr(-14,-50,28,50,3);X.fill();X.stroke();for(let k=0;k<5;k++){X.fillStyle=d.charge>(4-k)*20?'#6cc94a':'#1a2a20';X.fillRect(-10,-46+k*9,20,6)}break;
  case'reactor':{const h=clamp((S.sub.temp-40)/120,0,1);X.fillStyle=lg(-30,0,30,0,'#6a7a82','#3a4a52','#5a6a72');rr(-30,-68,60,68,8);X.fill();X.stroke();
   X.fillStyle=`rgb(${60+h*195|0},${210-h*150|0},${140-h*110|0})`;X.shadowColor=X.fillStyle;X.shadowBlur=S.sub.out>1?22:0;rr(-15,-60,30,40,10);X.fill();X.shadowBlur=0;
   for(let k=0;k<4;k++){const it=d.cont.items[k];X.fillStyle=it?(it.v>0?'#6cc94a':'#555'):'#111';X.fillRect(-14+k*8,-14,6,10)}X.fillStyle='#e0a940';X.beginPath();X.moveTo(0,-34);X.lineTo(5,-26);X.lineTo(-5,-26);X.fill();break}
  case'o2':X.fillStyle=lg(-13,0,13,0,'#5a8aaa','#2d5a7a');rr(-13,-56,26,56,10);X.fill();X.stroke();X.fillStyle='#fff';X.font='700 10px Inter';X.textAlign='center';X.fillText('O₂',0,-28);X.textAlign='start';X.fillStyle=on&&d.on&&Math.sin(t*4)>0?'#6effb0':'#234';X.fillRect(-3,-50,6,4);
   if(on&&d.on){X.strokeStyle='rgba(255,255,255,.5)';X.lineWidth=1;const a=t*12;X.beginPath();X.moveTo(Math.cos(a)*6,-14+Math.sin(a)*3);X.lineTo(-Math.cos(a)*6,-14-Math.sin(a)*3);X.stroke()}break;
  case'pump':if(d.small){X.fillStyle=lg(0,-60,0,-36,'#5a6a72','#36444a');rr(-12,-62,24,26,4);X.fill();X.stroke();X.strokeStyle='#e0a940';X.lineWidth=2;X.beginPath();X.arc(0,-49,7,0,7);X.stroke();const pa=d.on&&on?t*8:0;for(let k=0;k<3;k++){const a=pa+k*2.09;X.beginPath();X.moveTo(0,-49);X.lineTo(Math.cos(a)*6,-49+Math.sin(a)*6);X.stroke()}X.fillStyle='#3a4a52';X.fillRect(-3,-36,6,36);break}
  {X.fillStyle=lg(0,-38,0,0,'#5a6a72','#36444a');rr(-18,-38,36,38,4);X.fill();X.stroke();X.strokeStyle='#e0a940';X.lineWidth=2.5;X.beginPath();X.arc(0,-20,11,0,7);X.stroke();const pa=d.on&&on?t*7:0;for(let k=0;k<3;k++){const a=pa+k*2.09;X.beginPath();X.moveTo(0,-20);X.lineTo(Math.cos(a)*10,-20+Math.sin(a)*10);X.stroke()}X.fillStyle='#4a5a62';X.fillRect(12,-8,10,8);break}
  case'med':X.fillStyle=lg(-13,0,13,0,'#ffffff','#c8d2d4');rr(-13,-54,26,40,3);X.fill();X.stroke();X.fillStyle='#e03a4a';X.fillRect(-3,-46,6,18);X.fillRect(-9,-40,18,6);break;
  case'balA':case'balB':{const R=ROOMS[d.r],fy=GH*T-T-y;X.fillStyle='#3a4a52';X.fillRect(-4,0,8,fy+T*.6);X.fillStyle='#22292c';X.fillRect(-7,fy+T*.4,14,6);
   X.fillStyle=lg(0,-44,0,0,'#6a7a82','#36444a');rr(-20,-44,40,44,6);X.fill();X.stroke();X.fillStyle='#22292c';rr(-14,-38,28,22,4);X.fill();
   const pa=d.mv?t*9*d.dir:0;X.strokeStyle=d.mv?'#6effb0':'#e0a940';X.lineWidth=2.5;X.beginPath();X.arc(0,-27,9,0,7);X.stroke();for(let k=0;k<3;k++){const a=pa+k*2.09;X.beginPath();X.moveTo(0,-27);X.lineTo(Math.cos(a)*8,-27+Math.sin(a)*8);X.stroke()}
   X.fillStyle=d.mv?(d.dir>0?'#4fd1c5':'#ffb84a'):'#334';X.fillRect(-16,-8,32,4);X.fillStyle='#e0a940';X.font='700 7px Inter';X.textAlign='center';X.fillText(d.mv?(d.dir>0?'НАБОР':'СБРОС'):'СТОП',0,-50);X.textAlign='start';
   if(d.mv&&Math.random()<.6)S.pl.push(d.dir>0?{x:x+rnd(-5,5),y:y+fy+T*.3,vx:rnd(-20,20),vy:-rnd(40,90),l:.5,c:'rgba(200,240,255,.7)',s:2,bub:1}:{x:x+rnd(-4,4),y:y-46,vx:rnd(-30,30),vy:-rnd(10,40),l:.6,c:'rgba(200,240,255,.6)',s:1.5,bub:1});break}
  case'bilge':{// сточная цистерна: лежачий бак на опорах, стальные пояса, люк, мерное стекло
   const f=S.bilge.w/S.bilge.cap,painted=BILGE_ART.complete&&BILGE_ART.naturalWidth;if(painted)X.drawImage(BILGE_ART,-34,-51,68,48);if(!painted){X.fillStyle='#2a3438';for(const sx of[-17,17]){X.beginPath();X.moveTo(sx-6,0);X.lineTo(sx-4,-12);X.lineTo(sx+4,-12);X.lineTo(sx+6,0);X.fill()}
   X.fillStyle='#4a5a62';rr(-8,-46,16,6,2);X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();X.fillStyle='#9fb0b6';for(const bx of[-6,-2,2,6])X.fillRect(bx-.6,-44,1.2,1.2);
   X.beginPath();X.roundRect(-30,-42,60,34,17);X.fillStyle=lg(0,-42,0,-8,'#7a8a92','#3a4a52','#24323a');X.fill();X.save();X.clip();
   X.fillStyle='rgba(0,0,0,.28)';for(const rx of[-16,0,16])X.fillRect(rx-2,-42,4,34);X.fillStyle='rgba(255,255,255,.14)';for(const rx of[-16,0,16])X.fillRect(rx-2,-42,1,34);
   X.fillStyle='rgba(255,255,255,.12)';X.fillRect(-30,-39,60,4);X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(-30,-25,10,17,0,0,7);X.ellipse(30,-25,10,17,0,0,7);X.fill();X.restore();
   X.strokeStyle=OL;X.lineWidth=1.5;X.beginPath();X.roundRect(-30,-42,60,34,17);X.stroke();
   }X.fillStyle='#0b1418';rr(-11,-37,7,25,2);X.fill();X.fillStyle=S.bilge.dump?'#4fd1c5':'#2a6ab8';X.fillRect(-10,-13-22*f,5,22*f);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(-10,-13-22*f,5,1);
   X.strokeStyle='#e0a940';X.lineWidth=.8;for(let k=1;k<5;k++){X.beginPath();X.moveTo(-4,-13-k*4.4);X.lineTo(-2,-13-k*4.4);X.stroke()}
   X.fillStyle='#d9c07a';rr(4,-31,15,8,1.5);X.fill();X.fillStyle='#1a2226';X.font='700 4.6px Inter';X.textAlign='center';X.fillText('СТОК',11.5,-25.6);X.textAlign='start';
   X.fillStyle='#1a2226';X.fillRect(4,-20,15,5);X.fillStyle=S.bilge.w>=S.bilge.cap*.9?'#ff5040':'#3a4a42';X.fillRect(5,-19,4,3);X.fillStyle=S.bilge.dump?'#4fd1c5':'#2a3a3a';X.fillRect(14,-19,4,3);
   X.strokeStyle='#5a6a72';X.lineWidth=4;X.beginPath();X.moveTo(18,-41);X.lineTo(18,-47);X.lineTo(34,-47);X.stroke();
   if(S.bilge.dump&&Math.random()<.5)S.pl.push({x:x,y:y-70,vx:rnd(-10,10),vy:-rnd(30,60),l:.6,c:'rgba(200,240,255,.6)',s:2,bub:1});break}
  case'fab':{X.fillStyle=lg(0,-62,0,0,'#5e6e76','#323e44');rr(-26,-62,52,62,5);X.fill();X.stroke();screen(-20,-56,40,18,on,'#4fd1c5');X.fillStyle='#14202a';rr(-18,-32,36,22,3);X.fill();
   if(d.job){const f=d.job.t/d.job.T;X.fillStyle='#4fd1c5';X.fillRect(-17,-47,34*f,4);X.drawImage(ICON[d.job.k],-8,-30,16,16);if(on&&Math.random()<.3)S.pl.push({x:x+rnd(-12,12),y:y-20,vx:rnd(-40,40),vy:-rnd(20,60),l:.3,c:'#9fe',s:1.5,g:1})}
   d.cont.items.forEach((it,k)=>X.drawImage(ICON[it.k],-24+k*12,-8,12,12));break}}
 if(d.tool&&d.cond<100){bar(0,d.k==='reactor'?-76:-68,28,d.cond/100,d.cond<30?'#ff4f4f':'#e0a940')}
 if(d.tool&&d.cond<=0&&Math.random()<.2)S.pl.push({x:x+rnd(-12,12),y:y-rnd(20,50),vx:rnd(-80,80),vy:-rnd(30,90),l:.3,c:'#ffe066',s:2,g:1});
 if(d.box>=0&&!powered(d)&&d.tool){X.fillStyle='#ff6b6b';X.font='700 8px Inter';X.textAlign='center';X.fillText('нет тока',0,-64);X.textAlign='start'}
 X.restore()}
function switchboardFace(emergency,dead,live){
 if(!shipFixture(X,emergency?'switchboard-red':'switchboard',-15,-19,29,39))return false;
 X.save();
 if(dead){X.fillStyle='#100e10a8';X.fillRect(-13,-15,25,30)}
 X.fillStyle=dead?'#301d21':live?'#77ffb2':'#ff543c';
 X.beginPath();X.arc(5.25,-8.5,1.12,0,7);X.fill();X.restore();return true
}
function drawBox(b,t){X.save();X.translate(b.px,b.py);const dead=b.cond<=0,live=boxLive(b);
 const face=switchboardFace(false,dead,live);
 if(!face){
 if(shipFixture(X,'junction-frame',-15,-18,30,35)){
  X.fillStyle=dead?'#121010':'#14191c';X.fillRect(-12,-15,24,24);
  if(dead){X.fillStyle='rgba(0,0,0,.52)';X.fillRect(-15,-18,30,35)}
 }else{
 X.fillStyle=dead?'#1a1a1a':lg(-14,0,14,0,'#6a7a82','#3a464c');rr(-14,-18,28,34,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
 X.fillStyle='#14191c';rr(-11,-15,22,22,2);X.fill();
 }
 // щиток закрыт: дверца со знаком молнии; провода видны только внутри (открыть — действием)

  X.fillStyle=dead?'#202426':lg(-12,0,9,0,'#7c8a90','#a8b4b8','#66747a');rr(-12,-15,21,24,2);X.fill();X.strokeStyle='#1a2024';X.lineWidth=1;X.stroke();
  X.fillStyle='rgba(255,255,255,.18)';X.fillRect(-11,-14,19,1.2);X.fillStyle='#2a3034';X.fillRect(-12.5,-12,1.5,3);X.fillRect(-12.5,2,1.5,3);X.fillRect(6,-6,1.6,6);
  X.fillStyle=dead?'#6a5a20':'#f2c230';X.beginPath();X.moveTo(-1.5,-12.5);X.lineTo(6.5,3.5);X.lineTo(-9.5,3.5);X.closePath();X.fill();X.strokeStyle='#1a1a1a';X.lineWidth=.9;X.stroke();
  X.fillStyle='#141414';X.beginPath();X.moveTo(-.6,-8.5);X.lineTo(-4,-1.8);X.lineTo(-1.6,-1.8);X.lineTo(-2.8,2.6);X.lineTo(1.8,-3.4);X.lineTo(-.6,-3.4);X.lineTo(1,-8.5);X.closePath();X.fill();
 }
 {const bad=b.wires.filter(w=>w.hp<35).length,burnt=b.wires.some(w=>w.hp<=0);
  if(bad&&!dead){X.fillStyle=(burnt||Math.sin(t*9)>0)?'#ff7a2a':'#5a2a10';X.beginPath();X.arc(-9,-12,1.8,0,7);X.fill();
   if(live&&Math.random()<.12*bad)S.pl.push({x:b.px+rnd(-11,11),y:b.py+9,vx:rnd(-60,60),vy:rnd(-60,10),l:.25,c:'#ffe066',s:1.5,g:1})}}
 if(!face){ X.fillStyle='#222';X.fillRect(10,-10,4,14);X.fillStyle=b.main?'#d84a3a':'#555';X.save();X.translate(12,-3);X.rotate(b.main?-.6:.6);X.fillRect(-1.5,-9,3,9);X.restore();}
 if(!face){X.fillStyle=live?'#6effb0':'#ff4040';X.beginPath();X.arc(-10,12.5,2,0,7);X.fill()}X.fillStyle=BOXC[b.i]||'#888';X.fillRect(-14,-21,28,4);X.fillStyle='#111';X.font='700 5px Inter';X.textAlign='center';X.fillText(b.n.slice(-1),0,-17.6);X.textAlign='start';
 if(b.cond<100)bar(0,-24,24,b.cond/100,b.cond<30?'#ff4f4f':'#e0a940');X.restore()}

/* ----- люди ----- */
function cap(x,y,r,col){X.fillStyle=col;X.beginPath();X.arc(x,y,r,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke()}
function boot(x,y,col){if(pressureArt.gear.naturalWidth&&col!=="#5a6268")return;X.fillStyle=col;X.beginPath();X.roundRect(x-3,y-3.5,8,4.5,2);X.fill();X.strokeStyle=OL;X.lineWidth=1.1;X.stroke()}
function limb(x,y,a1,l1,a2,l2,w,col,roll){const kx=x+Math.sin(a1)*l1,ky=y+Math.cos(a1)*l1,fx=kx+Math.sin(a1+a2)*l2,fy=ky+Math.cos(a1+a2)*l2;
 if(pressureArt.gear.naturalWidth&&col!=='#8a949a'){
 const leg=l1>=10; joint(leg?5:3,x,y,a1,w+(leg?1.95:1.05),l1);if(leg&&roll!=null)shinAndBoot(kx,ky,a1+a2,w+2.9,l2,roll);else if(l2>1)joint(leg?6:4,kx,ky,a1+a2,w+(leg?2.9:.95),l2);return[fx,fy]}
 X.lineCap='round';X.lineJoin='round';X.strokeStyle=OL;X.lineWidth=w+2;X.beginPath();X.moveTo(x,y);X.lineTo(kx,ky);X.lineTo(fx,fy);X.stroke();X.strokeStyle=col;X.lineWidth=w;X.stroke();X.strokeStyle='rgba(235,245,240,.16)';X.lineWidth=1;X.beginPath();X.moveTo(x-1,y);X.lineTo(kx-1,ky);X.lineTo(fx-1,fy-1);X.stroke();sleeve(x,y,kx,ky,fx,fy,w);return[fx,fy]}
// конечность с учётом потери/протеза: 3 — культя у плеча/бедра, 2 — до локтя/колена, 1 — без кисти/стопы
function limbX(L,x,y,a1,l1,a2,l2,w,col,roll){if(!L||(!L.lost&&!L.imp))return limb(x,y,a1,l1,a2,l2,w,col,roll);
 if(L.imp){const r=limb(x,y,a1,l1,a2,l2,w*.85,'#8a949a');X.fillStyle='#3a8ad8';X.beginPath();X.arc(x+Math.sin(a1)*l1,y+Math.cos(a1)*l1,1.5,0,7);X.fill();return r}
 const tip=(px,py)=>{X.fillStyle=L.tq?'#d8402a':'#f0ece4';X.beginPath();X.arc(px,py,w*.55,0,7);X.fill();if(L.bl>0&&Math.random()<.25){X.fillStyle='#a01010';X.fillRect(px-1,py+1,2,3)}};
 if(L.lost>=3){X.fillStyle=col;X.beginPath();X.arc(x,y,w*.65,0,7);X.fill();tip(x+Math.sin(a1)*2,y+Math.cos(a1)*2);return[x,y]}
 if(L.lost===2){const r=limb(x,y,a1,l1*.9,a2,.01,w,col);tip(r[0],r[1]);return r}
 const r=limb(x,y,a1,l1,a2,l2*.8,w,col);tip(r[0],r[1]);return r}
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(v*k),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
const CREW_PALETTE={cap:'#344c67',eng:'#b68a3c',mech:'#a55b36',med:'#c9d8d4',gun:'#667654',sec:'#4f606e',pris:'#bd703b'};
function drawChar(c,t){
 const lying=c.dead||c.uncon||c.downT>0;
 if(lying){drawRag(c,t);return}
 c.rag=null;
 const M0=X.getTransform();X.save();X.translate(c.x,c.y);if(c.bed&&typeof bedPose==='function')bedPose(c);
 const ro=ROLES[c.role],suit=c.suit,it=held(c),a=c.aff||{},pt=c.look!=null?Math.atan2(Math.sin(c.look),Math.abs(Math.cos(c.look))):0,ldx=c.look!=null?Math.abs(Math.cos(c.look)):0,ldy=c.look!=null?Math.sin(c.look):0;
 if(c.swim){X.translate(0,-20);X.rotate(clamp(c.vx/160,-1,1)*.9);X.translate(0,20)}
 const low=!c.station&&!c.out&&!c.swim&&!c.climb&&ROOMS[c.room].ht<3;
 // Keep soles at deck level and preserve clearance in service spaces.
 if(!low&&!c.out&&!c.swim){X.translate(0,-1.25);X.scale(1.115,1.115)}
 const crouch=low?9:!c.swim&&!c.climb&&c.act&&c.using&&c.using[1]>c.y-22?5:0;if(crouch)X.translate(0,crouch);
 X.scale(c.face,1);const pose=!c.swim&&!c.out?stepPose(c,low,t):null
 if(pose&&pose.crawl){X.translate(-19,-1.5);X.rotate(1.38)}
 const mv=Math.abs(c.vx)>12||(c.climb||c.swim)&&Math.abs(c.vy)>8,w=Math.sin(c.anim*1.3)*(mv?1:0),br=Math.sin(t*2+c.id)*.6;
 const body=suit?'#bb7042':CREW_PALETTE[c.role]||ro.c,pants=suit?'#6b5144':c.role==='med'?'#50676d':'#303f49',arm=body;
 // Контактная тень и снаряжение за телом; координаты скелета остаются прежними.
 // тень: всегда на полу; в прыжке и падении бледнеет и сжимается, в шаге тянется, присев — шире
 // тени под ногами нет (владелец v127: узкая полоска оставалась на лестнице)
 if(!crewArt.naturalWidth&&suit){panel(-15,-37,9,24,'#7f9297','#344950',3);X.fillStyle='#d1b471';X.fillRect(-15,-29,9,3);X.strokeStyle='#272e30';X.lineWidth=2;X.beginPath();X.moveTo(-10,-36);X.quadraticCurveTo(-17,-49,-5,-49);X.stroke()}
 else if(!pressureArt.gear.naturalWidth&&!suit&&(c.role==='eng'||c.role==='mech')){panel(-8,-35,5,17,'#695944','#343630',2);X.fillStyle='#95a6a5';X.fillRect(-7,-38,2,7)}
 // ноги
 let [la1,la2]=pose?pose.left:[.2+w*.4,.3], [ra1,ra2]=pose?pose.right:[.2-w*.4,.3]
 if(pose)X.translate(pose.shift,pose.drop)
 const lb=c.lb,fL=legFrac(c)||legSpl(c);if(!pose&&legFrac(c)&&mv){ra1=w*.25;ra2=.05}
 SHINMARK=null;const LR=c.lb&&c.lb.rl,[rfx,rfy]=limbX(LR,-1,-23,ra1,11.2,-ra2,10.6,suit?6:4.5,shade(pants,.8),pose?.rollR);SHINMARK=null;if(!c.swim&&(!LR||!LR.lost||LR.imp))boot(rfx,rfy,LR&&LR.imp?'#5a6268':suit?'#3a3a3a':'#1e1e22');
 // раны на голени: бинт — полоски поперёк, шина — планка сбоку, кровь — пятно; ткань штанин остаётся видна
 const extraWrap=(root,x,y,a,len,fx,fy,w)=>{
  const [tip,,upper]=BODY_GROUPS[root],mx=x+Math.sin(a)*len,my=y+Math.cos(a)*len;
  if(!missingPart(c,upper))injuryWrap(lb[upper],x,y,mx,my,w);
  if(!missingPart(c,tip))injuryWrap(lb[tip],fx,fy-2,fx,fy+3,w);
  if(root==='la')injuryWrap(lb.la,mx,my,fx,fy,w)
 };
 extraWrap('rl',-1,-23,ra1,11.2,rfx,rfy,7);
 const legMark=(L,x0,a1,fx,fy)=>{if(!(L.fr||L.bd>0||L.bl>0))return;const kx=x0+Math.sin(a1)*11.2,ky=-23+Math.cos(a1)*11.2,dx=fx-kx,dy=fy-ky,n=Math.hypot(dx,dy)||1,px=-dy/n*3.2,py=dx/n*3.2,at=k=>[kx+dx*k,ky+dy*k];X.save();X.lineCap='round';
  const wrapped=injuryWrap(L,kx,ky,fx,fy,7);if(!wrapped&&L.fr&&L.sp){X.strokeStyle='#6e5a3e';X.lineWidth=1.3;X.beginPath();X.moveTo(kx+px*.9,ky+py*.9);X.lineTo(fx+px*.9-dx*.12,fy+py*.9-dy*.12);X.stroke()}
  if(!wrapped&&(L.bd>0||L.fr&&L.sp)){X.strokeStyle='rgba(222,212,190,.92)';X.lineWidth=1.7;for(const k of[.28,.5,.72]){const[x,y]=at(k);X.beginPath();X.moveTo(x-px,y-py);X.lineTo(x+px,y+py);X.stroke()}}
  if(L.bl>0){const[x,y]=at(.45);X.fillStyle=`rgba(140,12,12,${L.bd>0?.55:.8})`;X.beginPath();X.ellipse(x,y,1.6+L.bl*.4,2.4+L.bl*.5,Math.atan2(dy,dx),0,7);X.fill()}
  else if(L.fr&&!L.sp){const[x,y]=at(.5);X.fillStyle='rgba(90,40,70,.45)';X.beginPath();X.arc(x,y,2,0,7);X.fill()}
  X.restore()};legMark(lb.rl,-1,ra1,rfx,rfy);
 const act=c.act||c.punch>0;c.punch=Math.max(0,(c.punch||0)-.016);
 // задняя рука
 X.save();upperPose(X,pose)
 let ba1=pose?pose.ba:1.2-w*.6,ba2=pose?pose.bb:.4
 // огнестрел: передняя рука держит у груди и целится, задняя — за цевьё (двумя руками)
 const GUN=it&&['smg','pistol','shotgun'].includes(it.k)&&!c.climb&&!c.swim&&!(pose&&pose.crawl);let GA=null
 if(GUN){let th=Math.PI/2-.12;if(c.aim&&(c.aimHold||c.act))th=Math.atan2((c.aim[0]-c.x)*c.face,c.aim[1]-(c.y-33));else if(act&&c.using)th=Math.atan2((c.using[0]-c.x)*c.face-2,c.using[1]-c.y+32);else if(c.look!=null)th=Math.atan2(ldx,ldy);th=clamp(th,.45,2.7);const g1=th-1.15;GA=[g1,1.15,-1+Math.sin(g1)*8.5+Math.sin(th)*9,-37+Math.cos(g1)*8.5+Math.cos(th)*9,th]}
 if(pose&&pose.crawl){}else if(it&&!c.climb&&!c.swim&&(it.k==='harp'||it.k==='weld'||it.k==='ext'||it.k==='hose')){ba1=.9;ba2=.7}else if(c.lh&&!c.climb&&!c.swim){if(c.look!=null){ba1=Math.atan2(ldx,ldy);ba2=.1}else{ba1=.55;ba2=.95}}
 if(GA&&it.k!=='pistol'){const r=bendTo(GA[2]+Math.sin(GA[4])*5+1.6,GA[3]+Math.cos(GA[4])*5+37,8.5,9,GUNSIDE);ba1=r[0];ba2=r[1]}
 {const LA=c.lb&&c.lb.la,[hx2,hy2]=limbX(LA,-1.6,-37,ba1,8.5,ba2,9,suit?5.5:4,shade(arm,.75));extraWrap('la',-1.6,-37,ba1,8.5,hx2,hy2,6);if((!pressureArt.gear.naturalWidth||LA?.imp)&&(!LA||!LA.lost||LA.imp))cap(hx2,hy2,suit?3:2.4,LA&&LA.imp?'#8a949a':suit?'#555':shade(c.skin,.85));
  if(c.lh&&!c.climb&&(!LA||!LA.lost||LA.imp)){X.save();X.translate(hx2,hy2);X.globalAlpha=.92;
   if(!paintedToolInHand(c.lh,ba1+ba2)){X.rotate(Math.PI/2-(ba1+ba2)+.78);X.drawImage(handIcon(c.lh.k),-5,-10,15,15)}
   X.restore()}}
 if(suit&&!crewArt.naturalWidth){X.fillStyle='#6a7a80';rr(-11,-36,6,18,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke()}
 const rigReady=pressureArt.gear.naturalWidth&&pressureArt.faces.naturalWidth
 const vest14=!suit&&c.belt&&worn(c,'vest'),helmet14=!suit&&c.belt&&worn(c,'helmet')
 if(rigReady&&vest14)torsoGarment(2)
 else if(rigReady&&crewArt.naturalWidth&&(suit||c.role==="eng"&&c.skin!=="#9ab48a")){}else if(!suit&&rigReady)torsoGarment(({cap:0,med:1,sec:2,gun:2})[c.role]??8)
 else{
 // туловище
 X.fillStyle=lg(-8,0,8,0,shade(body,1.2),shade(body,.72));X.beginPath();X.moveTo(-5,-36);X.lineTo(5,-36);X.quadraticCurveTo(9,-34,8,-28);X.lineTo(6,-18);X.lineTo(-6,-18);X.lineTo(-8,-29);X.quadraticCurveTo(-9,-34,-5,-36);X.fill();X.strokeStyle=OL;X.lineWidth=1.4;X.stroke();
 if(!suit){X.fillStyle='rgba(255,255,255,.15)';X.fillRect(-5.5,-34,3,13);X.fillStyle='rgba(0,0,0,.15)';X.fillRect(3,-34,3,13);X.fillStyle=shade(body,.7);X.beginPath();X.moveTo(-3,-35);X.lineTo(0,-31);X.lineTo(3,-35);X.fill();X.fillStyle='#2a2a2a';X.fillRect(-6.5,-20,13,2.5);X.fillStyle='#c9a227';X.fillRect(-1.5,-20.3,3,3);
  if(c.role==='cap'){X.fillStyle='#e0a940';X.fillRect(1,-31,2,2);X.fillRect(1,-27,2,2);X.fillRect(-5,-34,10,2)}
  if(c.role==='eng'){X.fillStyle='#d8ff5a';X.fillRect(-6.5,-28,13,2);X.fillRect(-6.5,-24,13,2)}
  if(c.role==='mech'){X.fillStyle=shade(body,.6);X.fillRect(-4,-35,2,15);X.fillRect(2,-35,2,15)}
  if(c.role==='med'){X.fillStyle='#e03a4a';X.fillRect(0,-31,2,7);X.fillRect(-2.5,-28.5,7,2)}
  if(c.role==='gun'){X.fillStyle=shade(body,.7);X.fillRect(-5,-30,4,5);X.fillRect(1,-30,4,5)}
  if(c.role==='pris'){X.fillStyle='#1a1a1a';X.fillRect(-6.5,-31,13,1.5);X.fillRect(-6.5,-26,13,1.5);X.fillStyle='#fff';X.font='600 4px Inter';X.fillText('№',-2,-21)}
  if(c.role==='sec'){X.fillStyle='#22262e';rr(-7,-34,14,13,3);X.fill();X.fillStyle='#e0d040';X.fillRect(-6,-27,12,2)}}
 else{X.fillStyle='#c9a227';X.fillRect(-8,-35,16,3);X.fillRect(-8,-22,16,2)}
 // Детали профессий читаются по форме, а не только по цвету.
 if(!suit){
  X.fillStyle='#25343c';X.fillRect(-7,-21,14,3);X.fillStyle='#a9b6af';X.fillRect(-1,-21,3,2);
  if(c.role==='eng'||c.role==='mech'){X.strokeStyle='#3b423d';X.lineWidth=2;X.beginPath();X.moveTo(-4,-35);X.lineTo(-3,-23);X.moveTo(4,-35);X.lineTo(3,-23);X.stroke();X.fillStyle='#314048';rr(-4,-29,8,6,1);X.fill();X.fillStyle='#d6d4ba';X.fillRect(-3,-28,2,1);X.fillStyle='#8b9b9c';X.fillRect(7,-24,2,8);X.fillRect(6,-25,4,2);X.fillStyle='#755236';rr(-9,-21,4,6,1);X.fill()}
  if(c.role==='cap'){X.fillStyle='#bfa975';X.fillRect(-8,-35,5,2);X.fillRect(4,-35,5,2);X.fillRect(2,-30,3,1);X.fillRect(2,-27,3,1);X.fillRect(2,-24,3,1);X.fillStyle='#152733';X.fillRect(-2,-35,3,11)}
  if(c.role==='med'){X.fillStyle='#ebeee3';X.fillRect(-7,-34,5,13);X.fillRect(3,-34,4,13);X.fillStyle='#a94037';X.fillRect(4,-31,1.8,6);X.fillRect(2,-29,6,1.8);panel(-10,-20,7,7,'#a9b8b1','#6d8583',1);X.fillStyle='#d3ba83';X.fillRect(-9,-18,5,1)}
  if(c.role==='gun'||c.role==='sec'){panel(-8,-34,16,13,'#485957','#26353c',2);X.fillStyle='#8e9c87';X.fillRect(-6,-32,12,1);X.fillStyle='#263b40';for(let k=0;k<3;k++){rr(-6+k*4,-28,3,6,1);X.fill()}X.strokeStyle='#849180';X.lineWidth=1;X.beginPath();X.moveTo(-6,-35);X.lineTo(-4,-21);X.moveTo(6,-35);X.lineTo(4,-21);X.stroke();if(c.role==='sec'){X.fillStyle='#d2b86a';X.fillRect(-2,-32,4,2)}}
  X.fillStyle='rgba(230,240,225,.3)';X.fillRect(-7,-34,3,1);
 }else{X.fillStyle='#29454c';rr(-7,-32,14,8,2);X.fill();X.fillStyle='#c6b583';X.fillRect(-5,-30,10,1);X.fillStyle='#a4d1cc';X.fillRect(3,-28,2,2)}
 }
 const suitedArt=crewArt.naturalWidth&&(suit||c.role==="eng"&&c.skin!=="#9ab48a");if(suitedArt&&!(rigReady&&vest14))workwear(suit);
 X.save();X.translate(0,-5);X.scale(.94,1);const T_=lb.torso;if(T_.bl>0&&!suit){X.fillStyle='rgba(150,10,10,.75)';X.beginPath();X.arc(-1,-27,2+T_.bl*1.2,0,7);X.arc(3,-23,1.5+T_.bl,0,7);X.fill()}
 {const bm=burnMax(c);if(bm>20){X.fillStyle=`rgba(30,15,5,${Math.min(.7,bm/100)})`;X.beginPath();X.arc(-3,-30,4,0,7);X.arc(3,-22,3,0,7);X.fill()}}
 if(!suit){injuryWrap(lb.abd,0,-27,0,-22,13);injuryWrap(lb.pel,0,-22,0,-18,13)}
 if(T_.bd>0&&!suit){X.fillStyle='#f4f0e8';X.fillRect(-6.5,-30,13,3)}
 if(!suit&&!rigReady&&c.belt&&worn(c,'vest')&&metal.vest)X.drawImage(metal.vest,-6.7,-35,13.4,16)
 X.restore();X.restore();{SHINMARK=null;const LL=c.lb&&c.lb.ll,[fx,fy]=limbX(LL,1,-23,la1,11.2,-la2,10.6,suit?6:4.5,pants,pose?.rollL);SHINMARK=null;extraWrap('ll',1,-23,la1,11.2,fx,fy,7);if(!LL||!LL.lost)legMark(lb.ll,1,la1,fx,fy);if(!c.swim&&(!LL||!LL.lost||LL.imp))boot(fx,fy,LL&&LL.imp?'#5a6268':suit?'#444':'#26262a')}
 // голова
 upperPose(X,pose);const hb=pose?(pose.drop-(pose.cdrop||0))*.62:Math.abs(w)*.8;X.translate(0,-hb*.5);X.save();if(pt&&!c.climb){X.translate(0,-40);X.rotate(clamp(pt,-.7,.7)*.75);X.translate(0,40)}if(!rigReady&&!suit){X.translate(0,-42);X.scale(.88,.9);X.translate(0,42)}
 if(suitedArt&&!(rigReady&&helmet14)){hardhat(suit)}else if(rigReady&&!suit){profileHead(c,helmet14)

 if(c.belt&&findItem(c,'hlamp'))pool(X,6,-46,4,3,'#ffecaf',.85)
 if(lb.head.bd>0){X.fillStyle='#d7d1b9';X.fillRect(-2.85,-45,6.8,1.2)}
 if(!c.station&&!c.out&&S.rs[c.room].smoke>.25&&allInv(c).some(q=>q&&q.k==='mask')){if(metal.mask)X.drawImage(metal.mask,.25,-45,5.6,5.5)}
 }else if(suit){const g=X.createRadialGradient(-2,-46,2,0,-43,11);g.addColorStop(0,'#f4f8f8');g.addColorStop(1,'#8a9aa0');X.fillStyle=g;X.beginPath();X.arc(0,-43,10,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1.8;X.stroke();
  X.fillStyle='#14323c';X.beginPath();X.ellipse(3,-43,6,6.5,0,0,7);X.fill();X.fillStyle=c.skin;X.globalAlpha=.6;X.beginPath();X.arc(3,-43,3.5,0,7);X.fill();X.globalAlpha=1;X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.ellipse(1,-46,2,3,.5,0,7);X.fill();
  X.fillStyle='#c9a227';X.fillRect(-9,-35,18,2.5);X.fillStyle='#fff8c0';X.beginPath();X.arc(8,-49,2,0,7);X.fill()}
 else{let sk=c.skin;if(a.blood<55)sk='#d8d0c8';else if(a.pois>30)sk='#a8c890';else if(a.cold>50)sk='#b8c8e0';else if(c.hp<35)sk=shade(c.skin,.85);
  X.fillStyle=sk;X.beginPath();X.arc(0,-41.5,6.5,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1.6;X.stroke();
  X.fillStyle=shade(c.skin,.88);X.beginPath();X.arc(-5,-41,1.8,0,7);X.fill();
  X.fillStyle=c.hair;const hs=c.id%4;X.beginPath();X.arc(-.5,-43,6.6,Math.PI*1.05,Math.PI*2.05);X.fill();X.fillRect(-6.8,-44,3,5);if(hs===1){X.beginPath();X.ellipse(-6,-38,2.5,6,.2,0,7);X.fill()}if(hs===2){X.beginPath();X.arc(-6,-47,3,0,7);X.fill()}if(hs===3){X.fillRect(1,-37,5,2.5)}
  X.fillStyle=shade(c.skin,.8);X.beginPath();X.moveTo(6,-42);X.lineTo(7.6,-39.5);X.lineTo(5.6,-39.3);X.fill();X.strokeStyle=shade(c.hair,1.1);X.lineWidth=1;X.beginPath();X.moveTo(2.2,-44.6);X.lineTo(5.4,-44.9);X.stroke();
  const blink=(t*.7+c.id*.37)%3<.08;X.fillStyle='#fff';if(!blink)X.fillRect(2.5,-43,2.6,2.2);X.fillStyle='#111';X.fillRect(3.6,blink?-42:-42.6,1.3,blink?.6:1.6);
  X.strokeStyle='rgba(60,20,20,.7)';X.lineWidth=1;X.beginPath();if(c.hp<50||fL||armFrac(c)||armSpl(c)){X.moveTo(2.5,-38);X.lineTo(5,-38.8)}else if(c.sayT>0&&Math.sin(t*18)>0){X.ellipse(3.8,-38.3,1.3,1,0,0,7)}else{X.moveTo(2.5,-38.6);X.lineTo(5,-38.3)}X.stroke();if(lb.head.bl>0||lb.head.w>40){X.fillStyle='rgba(150,10,10,.8)';X.fillRect(-2,-46,3,3+lb.head.bl*2)}
  const h=ro.hat;X.lineWidth=1.4;X.strokeStyle=OL;
  if(h==='cap'){X.fillStyle='#1a2a4a';X.beginPath();X.ellipse(0,-47,7.5,3,0,0,7);X.fill();X.stroke();X.fillRect(1,-47,9,2);X.fillStyle='#e0a940';X.fillRect(-1,-48,3,2)}
  if(h==='hard'){X.fillStyle='#ffd02a';X.beginPath();X.arc(0,-45,7,Math.PI,0);X.fill();X.stroke();X.fillRect(-8,-45.5,17,2)}
  if(h==='beanie'){X.fillStyle='#6a2a12';X.beginPath();X.arc(0,-45,6.8,Math.PI,0);X.fill();X.stroke();X.fillRect(-7,-45.5,14,2.5)}
  if(h==='band'){X.fillStyle='#fff';X.fillRect(-6.5,-46.5,13,3);X.fillStyle='#e03a4a';X.fillRect(-1,-46.5,2,3)}
  if(h==='helm'){X.fillStyle='#3a5a22';X.beginPath();X.arc(0,-45,7.5,Math.PI,0);X.fill();X.stroke();X.fillRect(-8.5,-45.5,17,2)}
  if(h==='sec'){X.fillStyle='#262c38';X.beginPath();X.arc(0,-45,7.8,Math.PI,0);X.fill();X.stroke();X.fillStyle='rgba(120,200,255,.55)';X.fillRect(1,-45,7,3);X.strokeRect(1,-45,7,3)}
  if(helmet14&&metal.helmet)X.drawImage(metal.helmet,-4.4,-50.4,9.8,7.7)
  if(lb.head.bd>0){X.fillStyle='#f4f0e8';X.fillRect(-6.5,-44.5,13,2.5)}
  if(c.belt&&sosOf(c)&&(S.t*1.6%1)<.45){X.fillStyle='#ff3a2a';X.beginPath();X.arc(3,-36,2.6,0,7);X.fill();X.fillStyle='rgba(255,60,40,.35)';X.beginPath();X.arc(3,-36,7,0,7);X.fill()}
  if(!suit&&c.belt&&findItem(c,'hlamp')){const q=findItem(c,'hlamp'),on=q.a[q.i].v>0;X.strokeStyle='#3a3026';X.lineWidth=2;X.beginPath();X.moveTo(-8,-46);X.lineTo(8,-48);X.stroke();X.fillStyle='#e0a940';X.beginPath();X.roundRect(5,-51,5,5,1.5);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.fillStyle=on?'#fffbe0':'#556';X.beginPath();X.arc(9.5,-48.5,1.6,0,7);X.fill()}
  if(!c.station&&!c.out&&S.rs[c.room].smoke>.25&&allInv(c).some(q=>q&&q.k==='mask')){X.fillStyle='#3a3e42';X.beginPath();X.roundRect(1,-41,7,6,2);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.fillStyle='#6a7076';X.beginPath();X.arc(7,-37.5,2,0,7);X.fill();X.strokeStyle='#222';X.beginPath();X.moveTo(-5,-41);X.lineTo(1,-39);X.stroke()}}
 if(!suitedArt&&!suit&&c.role==='eng'){X.fillStyle='#334b50';rr(4,-49,5,4,1);X.fill();X.fillStyle='#d5f0df';X.fillRect(6,-48,3,2)}
 X.restore();X.translate(0,hb*.5);
 // передняя рука и предмет
 let a1,a2;
 if(GA){a1=GA[0];a2=GA[1]}
 else if((c.climb||pose&&pose.crawl)&&pose){a1=pose.aa;a2=pose.ab}
 else if(c.swim){a1=1.3+w*.6;a2=.3}
 else if(act&&c.using){const dx=(c.using[0]-c.x)*c.face-2,dy=c.using[1]-c.y+32;a1=Math.atan2(dx,dy);a2=0}
 else if(c.punch>0){a1=1.57;a2=0}
 else if(act){a1=1.25;a2=.25}
 else if(it&&c.look!=null){a1=Math.atan2(ldx,ldy);a2=.05}
 else if(it){a1=.45+br*.03;a2=1.0}
 else{a1=pose?pose.aa:w*.39-.135;a2=pose?pose.ab:.38+br*.05}
 const AF=fractureIn(c,'ra');if(AF){a1*=.6}
 const LRA=c.lb&&c.lb.ra,[hx,hy]=limbX(LRA,-1,-37,a1,8.5,a2,9,suit?5.5:4,arm);if((!pressureArt.gear.naturalWidth||LRA?.imp)&&(!LRA||!LRA.lost||LRA.imp))cap(hx,hy,suit?3:2.5,LRA&&LRA.imp?'#8a949a':suit?'#5a5a5a':c.skin);
 extraWrap('ra',-1,-37,a1,8.5,hx,hy,6);if((lb.ra.fr||lb.ra.bd>0||lb.ra.bl>0)&&!injuryWrap(lb.ra,2+Math.sin(a1)*8,-37+Math.cos(a1)*8.5,hx,hy,6)){X.strokeStyle=lb.ra.fr&&lb.ra.sp?'#e8dcc0':lb.ra.bd>0?'#f4f0e8':'#b02020';X.lineWidth=lb.ra.sp?3:2;X.beginPath();X.moveTo(2+Math.sin(a1)*8,-37+Math.cos(a1)*8.5);X.lineTo(hx,hy);X.stroke()}
 if(it&&!c.climb){const A=a1+a2;X.save();X.translate(hx,hy);
  if(GUN){const z=it.k==='pistol'?10:it.k==='smg'?13:15;X.rotate(Math.PI/2-A);X.drawImage(ICON[it.k],-z*.3,-z*.55,z,z);/* точка дула в координатах лодки — отсюда вылетает пуля */const mp=M0.inverse().transformPoint(X.getTransform().transformPoint(new DOMPoint(z*.72,-z*.18)));c._mz=[mp.x,mp.y,S.t]}else if(it.k==='baton'){X.rotate(Math.PI/2-A+2.36);X.drawImage(ICON[it.k],-13,-13,17,17)}else if(!paintedToolInHand(it,A)){X.rotate(Math.PI/2-A+.78);X.drawImage(handIcon(it.k),-6,-12,18,18)}
  X.restore();
  const tx=hx+Math.sin(A)*12,ty=hy+Math.cos(A)*12;
  if(c.act&&it.k==='weld'&&it.v>0){X.fillStyle='#c6f6ff';X.beginPath();X.arc(tx,ty,1.6,0,7);X.fill();if(c.using)weldArc((c.using[0]-c.x)*c.face,c.using[1]-c.y-crouch,t,c.id)}
  if(it.k==='baton'&&(c.act||c.punch>0)&&it.v>=10){X.strokeStyle='rgba(180,210,255,.95)';X.lineWidth=1.5;X.shadowColor='#9cf';X.shadowBlur=10;X.beginPath();for(let k=0;k<3;k++){X.moveTo(tx,ty);X.lineTo(tx+rnd(-8,8),ty+rnd(-8,8))}X.stroke();X.shadowBlur=0}}
 if(c.stunT>0){X.strokeStyle='rgba(190,225,255,.9)';X.lineWidth=1.3;for(let k=0;k<3;k++){X.beginPath();let px=rnd(-8,8),py=rnd(-48,-10);X.moveTo(px,py);for(let s=0;s<3;s++){px+=rnd(-7,7);py+=rnd(-7,7);X.lineTo(px,py)}X.stroke()}}
 X.restore();
}
/* --- рэгдолл --- */
const RB=[[0,1,7],[1,2,14],[2,3,11],[3,4,11],[2,5,11],[5,6,11],[1,7,8],[7,8,8],[1,9,8],[9,10,8]];
function mkRag(c){const f=c.face,P=[[0,-44],[0,-37],[0,-23],[-2,-12],[-3,0],[2,-12],[3,0],[-2,-24],[-1,-16],[3,-24],[5,-16]];
 return{p:P.map(([x,y])=>({x:c.x+x*f,y:c.y+y,ox:c.x+x*f-c.vx*.016-f*rnd(.5,1.5)*(y<-20?1:.2),oy:c.y+y-c.vy*.016}))}}
function ragStep(c){const R=c.rag,p=R.p;let fl,L0,R0,surf=1e9;if(!c.out){const r=ROOMS[c.room];fl=r.floor;L0=r.L+3;R0=r.R-3;surf=surfAt(c.room,c.x)}else{fl=1e9;L0=-1e9;R0=1e9}
 const g=c.out?20:600*Math.cos(S.sub.p);
 for(const q of p){const vx=(q.x-q.ox)*.985,vy=(q.y-q.oy)*.985;q.ox=q.x;q.oy=q.y;const wet=q.y>surf+2;q.x+=vx;q.y+=vy+(wet?-.004:g*.000278)+(wet?-.0:0);if(wet){q.x+= -vx*.08;q.y+=-vy*.08-.03}
  q.x+=Math.sin(S.sub.p)*(c.out?0:.02);}
 for(let k=0;k<4;k++){for(const[a,b,l]of RB){const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy)||1,df=(d-l)/d*.5;A.x+=dx*df;A.y+=dy*df;B.x-=dx*df;B.y-=dy*df}
  if(c.dragBy){const D=c.dragBy;p[1].x=D.x-D.face*10;p[1].y=D.y-26}
  for(const q of p){if(q.y>fl-1.5){q.y=fl-1.5;q.ox+=(q.x-q.ox)*.35}if(q.x<L0){const v=q.x-q.ox;q.x=L0;q.ox=L0+v*.45}if(q.x>R0){const v=q.x-q.ox;q.x=R0;q.ox=R0+v*.45}if(q.y<(c.out?-1e9:ROOMS[c.room].top+3))q.y=ROOMS[c.room].top+3}}
 const cx=p[2].x,cy=p[2].y;if(hyp(cx-c.x,cy-(c.y-10))>60){c.rag=mkRag(c)}}
function drawRag(c,t){if(!c.rag)c.rag=mkRag(c);ragStep(c);const p=c.rag.p,ro=ROLES[c.role],suit=c.suit,body=suit?'#cf6a1e':ro.c,pants=suit?'#a8551a':shade(ro.c==='#e8eef0'?'#8898a8':ro.c,.55);
 const seg=(a,b,w,col)=>{X.lineCap='round';X.strokeStyle=OL;X.lineWidth=w+2.5;X.beginPath();X.moveTo(p[a].x,p[a].y);X.lineTo(p[b].x,p[b].y);X.stroke();X.strokeStyle=col;X.lineWidth=w;X.stroke()};
 X.save();const h=p[0];if(pressureArt.gear.naturalWidth&&pressureArt.faces.naturalWidth&&crewArt.naturalWidth){fallenRig(c,p)}else{seg(2,3,suit?6:4.5,shade(pants,.8));seg(3,4,suit?6:4.5,shade(pants,.8));seg(1,7,4,shade(body,.75));seg(7,8,4,shade(body,.75));
 seg(1,2,suit?13:11,body);seg(2,5,suit?6:4.5,pants);seg(5,6,suit?6:4.5,pants);seg(1,9,4,body);seg(9,10,4,body);
 X.fillStyle=suit?'#c8d0d4':c.skin;X.beginPath();X.arc(h.x,h.y,suit?9:6.5,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1.6;X.stroke();
 if(!suit){X.fillStyle=c.hair;X.beginPath();X.arc(h.x,h.y-1,6.4,Math.PI*1.1,Math.PI*1.9);X.fill();if(c.dead){X.strokeStyle='#111';X.lineWidth=1;X.beginPath();X.moveTo(h.x+1,h.y-2);X.lineTo(h.x+4,h.y+1);X.moveTo(h.x+4,h.y-2);X.lineTo(h.x+1,h.y+1);X.stroke()}}
 else{X.fillStyle='#14323c';X.beginPath();X.arc(h.x+2,h.y,5,0,7);X.fill()}
 }if(c.lb&&bleedSum(c)>0&&!c.dead&&!c.out){const bs=bleedSum(c);X.fillStyle='rgba(130,10,10,.6)';X.beginPath();X.ellipse(p[2].x,ROOMS[c.room].floor-1,6+bs*4,1.8,0,0,7);X.fill()}
 if(c.uncon&&!c.dead){X.fillStyle='rgba(255,255,255,.7)';X.font='700 9px Inter';X.fillText('z',h.x+6,h.y-10-Math.sin(t*2)*3);X.fillText('z',h.x+11,h.y-17-Math.sin(t*2+1)*3)}
 X.restore();c.x=c.dragBy?c.x:c.x}
let labelBounds=[];
function labels(c){if(document.body.classList.contains('bare'))return;const p=L2W(c.x,c.y),near=!S.P.out&&!c.out&&c.room===S.P.room,detail=cam.z>.85&&!S.view;
 if(c.bot&&!c.uncon&&(!detail||!near))return;
 X.save();X.translate(p[0],p[1]);X.textAlign='center';
 if(!c.bot){X.fillStyle='#b5efde';X.beginPath();X.moveTo(-3,-57);X.lineTo(3,-57);X.lineTo(0,-53);X.fill();X.restore();return}
 const speech=detail&&near&&c.sayT>0&&c.sayS,text=c.uncon?c.name+' · Нужна помощь':speech?c.sayS:c.name;
 X.font=(speech?'500 9px':'600 8px')+' Inter';const width=Math.min(170,X.measureText(text).width+14),hh=speech?18:15;
 // Раскладываем подписи в мировых координатах: они не перекрываются при крене лодки.
 let yy=-65,free=false;for(let row=0;row<3;row++){yy=-65-row*21;const b=[p[0]-width/2,p[1]+yy,width,hh];if(!labelBounds.some(a=>b[0]<a[0]+a[2]+4&&b[0]+b[2]+4>a[0]&&b[1]<a[1]+a[3]+3&&b[1]+b[3]+3>a[1])){labelBounds.push(b);free=true;break}}if(!free){X.restore();return}
 X.fillStyle=c.uncon?'rgba(73,24,26,.95)':'rgba(8,25,32,.92)';rr(-width/2,yy,width,hh,3);X.fill();X.fillStyle=c.uncon?'#ffac96':'#b5c7cc';X.fillRect(-width/2,yy,2,hh);X.fillText(text,0,yy+hh-4,width-10);X.restore()}
function drawIn(m,t){if(m.stun>0){X.strokeStyle='rgba(170,210,255,.9)';X.lineWidth=1.2;for(let k=0;k<3;k++){X.beginPath();let px=m.x+rnd(-12,12),py=m.y-8+rnd(-10,8);X.moveTo(px,py);for(let s=0;s<3;s++){px+=rnd(-8,8);py+=rnd(-8,8);X.lineTo(px,py)}X.stroke()}X.fillStyle='#cfe';X.font='700 9px Inter';X.fillText('✶✶',m.x-8,m.y-24)}if(m.kind==='fish'){drawMon({_src:m,_in:1,t:m.t,x:m.x,y:m.y,ang:m.ang||0,seg:[],flash:m.flash,bite:m.bite||0,ph:m.ph,st:'go',hp:m.hp,mhp:m.mhp,stun:0,zap:0},t);return}if(m.kind==='zom'){const z={role:m.role||'eng',x:m.x,y:m.y,vx:m.vx,vy:0,face:m.vx<0?-1:1,anim:S.t*4,hp:50,ox:100,belt:[null,null,null,null],bag:[],hand:0,suit:null,lb:newBody(),aff:newAff(),skin:'#9ab48a',hair:'#2a2a20',station:true,room:m.room,lying:false};if(MDEAD){z.dead=false}X.save();if(m.flash>0)X.globalAlpha=.6;X.translate(m.x,m.y);X.rotate(.12*z.face);X.translate(-m.x,-m.y);drawChar(z,t);X.restore();X.fillStyle='#ff3030';X.beginPath();X.arc(m.x+z.face*4,m.y-40,1.4,0,7);X.fill();return}if(m.kind==='claw')return drawClaw(m,t);if(m.kind==='crawl'){if(m.hid){X.save();X.globalAlpha=.32+.1*Math.sin(t*2)}drawCrawl(m.x,m.y-9,m.vx<0?Math.PI:0,t,m.flash>0,m.bite||0,1.15,false,true);if(m.hid)X.restore();return}X.save();X.translate(m.x,m.y-7);X.scale(m.vx<0?-1:1,1);X.fillStyle=m.flash>0?'#fff':lg(0,-8,0,8,'#4a3460','#1d1028');X.beginPath();X.ellipse(0,0,14,8,0,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
 X.fillStyle='#c86bff';for(let i=-2;i<=2;i++){X.beginPath();X.moveTo(i*4-2,-6);X.lineTo(i*4,-13-Math.sin(t*10+i)*2);X.lineTo(i*4+2,-6);X.fill()}
 X.strokeStyle='#2d1f3a';X.lineWidth=2;for(let i=0;i<3;i++){X.beginPath();X.moveTo(-5+i*5,6);X.lineTo(-7+i*5+Math.sin(t*16+i)*3,11);X.stroke()}
 const o=(m.bite||0)*20;X.fillStyle='#e8dcc0';X.beginPath();X.moveTo(12,-2);X.lineTo(19,-4-o);X.lineTo(14,0);X.lineTo(19,4+o);X.lineTo(12,2);X.fill();
 X.fillStyle=MDEAD?'#2c2a26':'#d9ff5c';X.shadowColor='#d9ff5c';X.shadowBlur=MDEAD?0:8;X.beginPath();X.arc(9,-3,2,0,7);X.fill();X.shadowBlur=0;X.restore()}
let MDEAD=false;
// Взломщик использует те же физические цепочки снаружи и в отсеке.
const PRY_TINT='hue-rotate(105deg) saturate(.7) brightness(.78)';
function pryLimb(r,w0,fl,st=1){
 const points=st>1?r.p.filter((q,i)=>i%st===0||i===r.p.length-1):r.p;
 if(paintedPryReady()){
  paintedPryLimb(points,w0,fl);
  return;
 }
 if(!paintedGrabReady())return;
 const n=points.length-1;
 X.save();
 X.filter=fl?'brightness(2)':PRY_TINT;
 for(let i=0;i<n;i++)paintedGrabLink(i===n-1?'tip':'tentacle',points[i],points[i+1],w0*(1-.65*i/n));
 X.restore();
}
function drawClaw(m,t){const h=m.h,n=12;
 if(!m.rope)m.rope=ropeMake(m.ax,m.ay,n,4,-h.nx,-h.ny);
 const d=hyp(m.x-m.ax,m.y-m.ay);m.rope.seg=clamp(d/n*1.12,2,16);
 ropeStep(m.rope,m.ax,m.ay,{g:.15,drag:.8,tip:{x:m.x,y:m.y,k:1,pin:true},wave:{nx:h.ny,ny:-h.nx,amp:.9,ph:t*4+m.i*1.3}});
 pryLimb(m.rope,21,m.flash>0);
 if(m.hp<m.mhp){X.fillStyle='rgba(0,0,0,.5)';X.fillRect(m.x-10,m.y-16,20,3);X.fillStyle='#ff6b6b';X.fillRect(m.x-10,m.y-16,20*m.hp/m.mhp,3)}}
function drawPry(m,t,fl){const att=!MDEAD&&(m.st==='pry'||m.st==='reach')&&m.wh,ra=m.ang||0,up=Math.cos(ra)<0?-1:1,cr=Math.cos(ra),sr=Math.sin(ra),H=ropeHost(m),N=4;
 const anc=k=>{const lx=22,ly=(-7+k*4.5)*up;return[m.x+lx*cr-ly*sr,m.y+lx*sr+ly*cr]};
 if(!H.ropes)H.ropes=Array.from({length:N},(_,k)=>{const[ax,ay]=anc(k);return ropeMake(ax,ay,6,11,cr,sr)});
 let wx=0,wy=0;if(att){const h=m.wh;[wx,wy]=L2W((h.x+.5)*T-h.nx*6,(h.y+.5)*T-h.ny*6)}
 H.ropes.forEach((r,k)=>{const[ax,ay]=anc(k);let tip=null;
  r.seg=att?clamp(hyp(wx-ax,wy-ay)/6*1.05,3,11):11;
  if(att){const sp=m.st==='pry'?10+Math.sin(t*7+k*2)*8:4;tip={x:wx+Math.cos(k*1.7+t*(m.st==='pry'?5:1.5))*sp,y:wy+Math.sin(k*2.3+t*(m.st==='pry'?6:1.5))*sp,k:.35,pin:false}}
  ropeStep(r,ax,ay,{g:MDEAD?.4:0,drag:MDEAD?.9:.86,world:!m._in,hull:!m._in&&!att,fx:MDEAD||tip?0:-cr*1.3,fy:MDEAD||tip?0:-sr*1.3,wave:MDEAD?null:{nx:-sr,ny:cr,amp:tip?.5:1.5,ph:t*3+k*.8},tip});
  pryLimb(r,att?10-k*.5:13-k*.5,fl,att?3:1)});
 const painted=typeof paintedGrabReady==='function'&&paintedGrabReady();
 X.save();X.translate(m.x,m.y);X.rotate(ra);X.scale(.72,.72*up);
 if(paintedPryBody(fl,MDEAD,att)){
  X.restore();
  return;
 }
 if(painted){X.filter=fl?'brightness(2)':PRY_TINT;const a=MDEAD?0:Math.sin(t*2)*.02;paintedGrabPart('fin',{x:-20,y:12,a:.1+a*4},-1);paintedGrabPart('head',{x:14,y:0,a:a*2});paintedGrabPart('mantle',{x:0,y:0,a});X.filter='none'}
 else{X.fillStyle=fl?'#fff':'#2f4a44';X.beginPath();X.ellipse(-20,0,46,24,0,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=2;X.stroke()}
 // три глаза в ряд — не как у хватателя; светятся сильнее, когда он ломится
 for(let e=0;e<3;e++){const ex=20+e*5,ey=-6+e*1.2;X.fillStyle=MDEAD?'#222':'#9dffb4';X.shadowColor='#7dffa0';X.shadowBlur=MDEAD?0:(att?14:8);X.beginPath();X.ellipse(ex,ey,2.2-e*.3,1.6,0,0,7);X.fill()}X.shadowBlur=0;
 X.restore()}
function drawMon(m,t){
 const fl=m.flash>0;
 if(m.t==='pry'){drawPry(m,t,fl);if(m.hp<m.mhp&&!MDEAD){X.fillStyle='rgba(0,0,0,.5)';X.fillRect(m.x-20,m.y-48,40,4);X.fillStyle='#ff6b6b';X.fillRect(m.x-20,m.y-48,40*m.hp/m.mhp,4)}return}
 if(m.t==='spine'&&!paintedSmallFish(m,t,fl,MDEAD)){// хребтовик: червь в профиль — шипы по спине, светлое брюхо, челюсти сверху и снизу, один глаз
  for(let i=m.seg.length-1;i>=0;i--){const s=m.seg[i],r=10-i*1.1,pv=i?m.seg[i-1]:m,a=Math.atan2(pv.y-s.y,pv.x-s.x),up=Math.cos(a)<0?-1:1;
   X.save();X.translate(s.x,s.y);X.rotate(a);X.scale(1,up);const g=X.createLinearGradient(0,-r,0,r);g.addColorStop(0,fl?'#fff':'#2a1838');g.addColorStop(.6,fl?'#eee':'#5a4070');g.addColorStop(1,fl?'#ddd':'#8a7090');X.fillStyle=g;X.beginPath();X.ellipse(0,0,r*1.15,r,0,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();
   X.fillStyle=MDEAD?'#3a2a2a':'#c86bff';X.beginPath();X.moveTo(-r*.5,-r*.8);X.lineTo(-r*.1,-r-9);X.lineTo(r*.4,-r*.8);X.fill();X.restore()}
  const up=Math.cos(m.ang)<0?-1:1;X.save();X.translate(m.x,m.y);X.rotate(m.ang);X.scale(1,up);
  const g=X.createLinearGradient(0,-11,0,11);g.addColorStop(0,fl?'#fff':'#2e1a3c');g.addColorStop(.6,fl?'#eee':'#6a4a80');g.addColorStop(1,fl?'#ddd':'#9a80a8');X.fillStyle=g;X.beginPath();X.moveTo(-14,-9);X.quadraticCurveTo(6,-14,16,-4);X.lineTo(17,5);X.quadraticCurveTo(4,12,-14,9);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  const o=Math.abs(Math.sin(t*8))*.35+(m.bite||0)*.8;X.fillStyle='#e8dcc0';
  X.save();X.translate(14,-3);X.rotate(-o);X.beginPath();X.moveTo(0,-2);X.quadraticCurveTo(10,-6,15,1);X.lineTo(9,0);X.lineTo(0,2);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.restore();
  X.save();X.translate(14,4);X.rotate(o);X.beginPath();X.moveTo(0,2);X.quadraticCurveTo(10,6,15,-1);X.lineTo(9,0);X.lineTo(0,-2);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.restore();
  X.fillStyle=MDEAD?'#2c2a26':'#d9ff5c';X.shadowColor='#d9ff5c';X.shadowBlur=MDEAD?0:10;X.beginPath();X.arc(7,-5,2.6,0,7);X.fill();X.shadowBlur=0;
  X.fillStyle=MDEAD?'#2c2a26':'rgba(200,120,255,.5)';for(let k=0;k<3;k++){X.beginPath();X.arc(-4-k*4,3,1.3,0,7);X.fill()}X.restore()}
 if(m.t==='crawl'){let a=m.ang||0;if(MDEAD&&m.rest){const f=Math.cos(a)<0?-1:1;a=Math.atan2(tAt(S.ter.F,m.x+8*f)-tAt(S.ter.F,m.x-8*f),16*f)}drawCrawl(m.x,m.y,a,t,fl,m.bite||0,1,m.st==='latch',false,(m.walk&&!MDEAD)||(MDEAD&&m.rest)?CRAWL_GND:null)}
 if(m.t==='dart'&&!paintedSmallFish(m,t,fl,MDEAD)){// иглорыб в профиль: игла, спинной и грудной плавники, хвост, один глаз, светлое брюхо
  const up=Math.cos(m.ang)<0?-1:1,sw=Math.sin(t*14+m.ph)*(MDEAD?0:3);X.save();X.translate(m.x,m.y);X.rotate(m.ang);X.scale(1,up);
  X.strokeStyle=fl?'#fff':'#c8d0d4';X.lineWidth=1.6;X.beginPath();X.moveTo(30,0);X.lineTo(46,-1);X.stroke();
  X.fillStyle=fl?'#fff':'#1e2e38';X.beginPath();X.moveTo(-22,-2);X.lineTo(-35,-12+sw);X.lineTo(-30,0);X.lineTo(-35,11+sw);X.lineTo(-22,2);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();
  const g=X.createLinearGradient(0,-9,0,8);g.addColorStop(0,fl?'#fff':'#1c2c36');g.addColorStop(.55,fl?'#eee':'#3a5060');g.addColorStop(1,fl?'#ddd':'#9aaab0');X.fillStyle=g;
  X.beginPath();X.moveTo(32,0);X.quadraticCurveTo(18,-10,-4,-8);X.quadraticCurveTo(-16,-6,-23,-2);X.lineTo(-23,2);X.quadraticCurveTo(-8,8,6,7);X.quadraticCurveTo(22,6,32,0);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();
  X.fillStyle=fl?'#fff':'#16242c';X.beginPath();X.moveTo(0,-8);X.lineTo(-9,-17);X.lineTo(-14,-7);X.closePath();X.fill();X.stroke();
  X.fillStyle=fl?'#fff':'#2a3a46';X.beginPath();X.moveTo(9,2);X.lineTo(2,10+sw*.5);X.lineTo(-1,3);X.closePath();X.fill();X.stroke();
  X.strokeStyle=MDEAD?'#3a2a2a':'#ff4f6a';X.shadowColor='#ff4f6a';X.shadowBlur=MDEAD?0:8;X.lineWidth=1.8;X.beginPath();X.moveTo(-18,-1);X.lineTo(22,-2);X.stroke();X.shadowBlur=0;
  X.strokeStyle=OL;X.lineWidth=1;X.beginPath();X.moveTo(31,1);X.lineTo(24,3);X.stroke();
  X.fillStyle=MDEAD?'#2c2a26':'#ffef8a';X.beginPath();X.arc(22,-3,2.2,0,7);X.fill();X.fillStyle='#000';X.beginPath();X.arc(22.6,-3,1,0,7);X.fill();X.restore()}
 if(m.t==='jelly'){const pu=1+Math.sin(m.ph*3)*.12,H=ropeHost(m),inW=!!m._in,painted=smallMonReady('jelly');
  // щупальца — мягкие цепочки: тянутся за куполом, на ударе тянутся к обшивке, у трупа ложатся на дно
  if(!H.ropes)H.ropes=Array.from({length:8},(_,i)=>ropeMake(m.x-18+i*5.2,m.y+4,6,9));
  const zt=m.zap>0&&m.zx?tileW(m.zx):null;
  H.ropes.forEach((r,i)=>{ropeStep(r,m.x-18*pu+i*5.2*pu,m.y+4,{g:MDEAD?.35:.12,drag:MDEAD?.9:.86,world:!inW,hull:!inW,wave:MDEAD?null:{nx:1,ny:0,amp:.5,ph:t*3+i},tip:zt&&i%2?{x:zt[0],y:zt[1],k:.25}:null});
   if(painted)paintedJellyStrand(r,i,MDEAD,m.zap>0);
   else ropeDraw(r,MDEAD?'rgba(90,120,130,.5)':'rgba(120,230,255,.5)',2.2,.4,MDEAD?null:'rgba(220,255,255,.35)',null)});
  if(painted)paintedJellyBell(m,pu,fl,MDEAD);
  else{
  X.save();X.translate(m.x,m.y);
  const g=X.createRadialGradient(0,-6,2,0,-4,28*pu);g.addColorStop(0,fl?'#fff':'rgba(220,255,255,.95)');g.addColorStop(.6,'rgba(90,200,240,.45)');g.addColorStop(1,'rgba(60,160,220,.12)');X.fillStyle=g;X.beginPath();X.ellipse(0,0,26*pu,22/pu,0,Math.PI,0);X.quadraticCurveTo(0,10,-26*pu,0);X.fill();
  X.fillStyle=MDEAD?'#2c2a26':'#e8ff8a';for(let i=0;i<3;i++){X.beginPath();X.arc(-8+i*8,-8+Math.sin(t*5+i)*2,2,0,7);X.fill()}X.strokeStyle='rgba(255,180,255,.55)';X.lineWidth=1;X.beginPath();for(let i=0;i<4;i++){X.moveTo(-10+i*7,-10);X.quadraticCurveTo(-8+i*7+Math.sin(t*4+i)*4,-2,-10+i*7,4)}X.stroke();if(!MDEAD){X.globalCompositeOperation='lighter';const gg=X.createRadialGradient(0,-6,1,0,-6,40);gg.addColorStop(0,`rgba(120,220,255,${.25+.15*Math.sin(t*3+m.ph)})`);gg.addColorStop(1,'rgba(120,220,255,0)');X.fillStyle=gg;X.fillRect(-40,-46,80,80);X.globalCompositeOperation='source-over';}X.restore();
  }
  if(!MDEAD&&m.zap>0&&m.zx){const[zx,zy]=tileW(m.zx);X.strokeStyle='#cfffff';X.lineWidth=2;X.shadowColor='#8ff';X.shadowBlur=MDEAD?0:12;X.beginPath();X.moveTo(m.x,m.y);for(let k=1;k<=6;k++)X.lineTo(m.x+(zx-m.x)*k/6+rnd(-10,10),m.y+(zy-m.y)*k/6+rnd(-10,10));X.stroke();X.shadowBlur=MDEAD?0:0}}
 if(m.t==='levi'&&!paintedLevi(m,t,fl,MDEAD)){// пастырь: змей в профиль — плавники по спине, светлое брюхо, огромная голова с нижней челюстью
  for(let i=m.seg.length-1;i>=0;i--){const s=m.seg[i],r=38*(1-i/m.seg.length*.75),pv=i?m.seg[i-1]:m,a=Math.atan2(pv.y-s.y,pv.x-s.x),up=Math.cos(a)<0?-1:1;
   X.save();X.translate(s.x,s.y);X.rotate(a);X.scale(1,up);const g=X.createLinearGradient(0,-r,0,r);g.addColorStop(0,fl?'#fff':'#141e22');g.addColorStop(.55,fl?'#eee':'#3a4e54');g.addColorStop(1,fl?'#ccc':'#7a8a82');X.fillStyle=g;X.beginPath();X.ellipse(0,0,r*1.1,r,0,0,7);X.fill();
   X.fillStyle='rgba(0,0,0,.25)';for(let k=-1;k<=1;k++){X.beginPath();X.arc(k*r*.4,-r*.45,r*.18,0,7);X.fill()}
   X.fillStyle=MDEAD?'#2c2a26':'rgba(120,255,210,.8)';X.beginPath();X.arc(0,r*.55,2.5,0,7);X.fill();
   if(i%3===1){X.fillStyle='#101a1e';X.beginPath();X.moveTo(-r*.5,-r*.85);X.lineTo(-r*1.1,-r*1.75+Math.sin(t*3+i)*6);X.lineTo(r*.3,-r*.9);X.closePath();X.fill()}X.restore()}
  const up=Math.cos(m.ang)<0?-1:1,o=m.st==='ch'?.35+Math.abs(Math.sin(t*10))*.35:.08+(m.bite||0)*.6;X.save();X.translate(m.x,m.y);X.rotate(m.ang);X.scale(1,up);
  X.save();X.translate(14,14);X.rotate(o);const lj=X.createLinearGradient(0,0,0,20);lj.addColorStop(0,fl?'#fff':'#3a4a50');lj.addColorStop(1,fl?'#ccc':'#7a8a82');X.fillStyle=lj;X.beginPath();X.moveTo(-10,-4);X.quadraticCurveTo(20,12,50,2);X.lineTo(46,-4);X.quadraticCurveTo(18,2,-6,-10);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=2;X.stroke();
  X.fillStyle='#e8dcc0';for(let k=0;k<6;k++){X.beginPath();X.moveTo(6+k*7,-1+k*.6);X.lineTo(9+k*7,-9+k*.6);X.lineTo(12+k*7,0+k*.6);X.fill()}X.restore();
  const g=X.createLinearGradient(0,-38,0,30);g.addColorStop(0,fl?'#fff':'#18242a');g.addColorStop(.6,fl?'#eee':'#4a5e64');g.addColorStop(1,fl?'#ccc':'#8a9a92');X.fillStyle=g;
  X.beginPath();X.moveTo(-40,-26);X.quadraticCurveTo(-6,-46,34,-26);X.quadraticCurveTo(56,-16,60,-2);X.lineTo(56,6);X.quadraticCurveTo(30,4,14,12);X.quadraticCurveTo(-14,30,-40,24);X.quadraticCurveTo(-54,0,-40,-26);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=2;X.stroke();
  X.fillStyle='#e8dcc0';for(let k=0;k<6;k++){X.beginPath();X.moveTo(20+k*6.5,6-k*.7);X.lineTo(23+k*6.5,14-k*.7);X.lineTo(26+k*6.5,5-k*.7);X.fill()}
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.moveTo(-20,-30);X.quadraticCurveTo(0,-38,20,-30);X.lineTo(14,-24);X.quadraticCurveTo(0,-30,-14,-24);X.closePath();X.fill();
  X.fillStyle='#0e161a';X.beginPath();X.moveTo(-26,-36);X.lineTo(-40,-56+Math.sin(t*2)*4);X.lineTo(-8,-40);X.closePath();X.fill();
  X.fillStyle=MDEAD?'#2c2a26':'#ff3a3a';X.shadowColor='#ff3a3a';X.shadowBlur=MDEAD?0:16;X.beginPath();X.arc(26,-16,5,0,7);X.arc(36,-10,3,0,7);X.arc(17,-20,2.2,0,7);X.fill();X.shadowBlur=0;X.restore()}
 if(m.t==='mite'&&!paintedSmallFish(m,t,fl,MDEAD)){const up=Math.cos(m.ang)<0?-1:1;X.save();X.translate(m.x,m.y);X.rotate(m.ang);X.scale(1,up);X.fillStyle=fl?'#fff':lg(0,-4,0,4,'#4a3a2a','#a8805a');X.beginPath();X.moveTo(8,0);X.quadraticCurveTo(2,-5,-5,-2);X.lineTo(-10,-5+Math.sin(t*20+m.ph)*2);X.lineTo(-8,0);X.lineTo(-10,5);X.lineTo(-5,2);X.quadraticCurveTo(2,5,8,0);X.fill();X.fillStyle=MDEAD?'#222':'#ffef6a';X.beginPath();X.arc(4,-1.5,1.2,0,7);X.fill();X.fillStyle='#e8dcc0';X.fillRect(6,0,3,1.2);X.restore()}
 if(m.t==='lurk'&&!(typeof paintedLurk==='function'&&paintedLurk(m,t,fl))){const up=Math.cos(m.ang)<0?-1:1,hid=m.st==='hide';X.save();X.translate(m.x,m.y);X.rotate(hid?(m.hy<m.y?-Math.PI/2:Math.PI/2)*0:m.ang);X.scale(1,up);X.globalAlpha=hid&&!MDEAD?.35:1;
  const g=X.createLinearGradient(0,-20,0,18);g.addColorStop(0,fl?'#fff':'#141a1a');g.addColorStop(1,fl?'#ddd':'#3a4a44');X.fillStyle=g;X.beginPath();X.moveTo(26,-4);X.quadraticCurveTo(10,-24,-14,-14);X.lineTo(-30,-8);X.lineTo(-24,0);X.lineTo(-30,8);X.lineTo(-14,12);X.quadraticCurveTo(10,18,26,8);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  const o2=m.st==='ch'?.5:.12+(m.bite||0);X.fillStyle='#e8dcc0';for(let k=0;k<5;k++){X.beginPath();X.moveTo(10+k*3.4,-4);X.lineTo(11.5+k*3.4,-4+6);X.lineTo(13+k*3.4,-4);X.fill();X.beginPath();X.moveTo(10+k*3.4,8+o2*8);X.lineTo(11.5+k*3.4,2+o2*8);X.lineTo(13+k*3.4,8+o2*8);X.fill()}
  X.globalAlpha=1;X.strokeStyle='#3a4a44';X.lineWidth=1.5;X.beginPath();X.moveTo(8,-18);X.quadraticCurveTo(22,-34,30,-24);X.stroke();if(!MDEAD){const gl=.6+.4*Math.sin(t*3+m.ph);X.fillStyle=`rgba(200,255,220,${gl})`;X.shadowColor='#c8ffdc';X.shadowBlur=16;X.beginPath();X.arc(30,-23,3,0,7);X.fill();X.shadowBlur=0}
  X.fillStyle=MDEAD?'#222':'#ffef6a';X.beginPath();X.arc(14,-10,2,0,7);X.fill();X.restore()}
 if(m.t==='grab'){const ra=m.st==='grab'?Math.atan2(S.sub.y+SCY-m.y,S.sub.x+SCX-m.x):m.ang,up=Math.cos(ra)<0?-1:1,H=ropeHost(m),cr=Math.cos(ra),sr=Math.sin(ra);
  // шесть щупалец — мягкие цепочки: в хвате концы держат плиты обшивки и обтекают корпус, в плавании тянутся назад волной
  const painted=typeof paintedGrabReady==='function'&&paintedGrabReady();
  const anc=k=>{const lx=30,ly=(-10+k*4)*up;return[m.x+lx*cr-ly*sr,m.y+lx*sr+ly*cr]};
  if(!H.ropes)H.ropes=Array.from({length:6},(_,k)=>{const[ax,ay]=anc(k);return ropeMake(ax,ay,10,12,cr,sr)});
  if(m.st==='grab'&&!MDEAD){if(!H.hold)H.hold=grabHoldPoints(m,6,135)}else H.hold=null;
  H.ropes.forEach((r,k)=>{const[ax,ay]=anc(k);let tip=null;
   if(H.hold&&H.hold[k]){const h=H.hold[k],[tx,ty]=L2W((h.x+.5)*T+h.nx*13,(h.y+.5)*T+h.ny*13);tip={x:tx+Math.sin(t*2+k)*3,y:ty+Math.cos(t*2.3+k)*3,k:.3,pin:false}}
   ropeStep(r,ax,ay,{g:MDEAD?.4:0,drag:MDEAD?.9:.87,world:!m._in,hull:!m._in,fx:MDEAD||tip?0:-cr*1.4,fy:MDEAD||tip?0:-sr*1.4,wave:MDEAD?null:{nx:-sr,ny:cr,amp:tip?.7:1.6,ph:t*3+k*.7},tip});
   if(!painted)ropeDraw(r,fl?'#fff':MDEAD?'#5a3844':'#8a4a5a',11-k*.6,.25,'rgba(255,200,210,.4)',MDEAD?null:'rgba(255,215,225,.75)',OL)});
  if(painted)paintedGrab(m,t,fl,ra,H.ropes);else{
  X.save();X.translate(m.x,m.y);X.rotate(ra);X.scale(1,up);
  const g=X.createLinearGradient(0,-40,0,36);g.addColorStop(0,fl?'#fff':'#3a1622');g.addColorStop(1,fl?'#ddd':'#8a4a5a');X.fillStyle=g;X.beginPath();X.moveTo(36,-20);X.quadraticCurveTo(0,-46,-60,-16);X.quadraticCurveTo(-74,0,-60,16);X.quadraticCurveTo(0,40,36,20);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=2;X.stroke();
  X.fillStyle='rgba(0,0,0,.2)';for(let k=0;k<5;k++){X.beginPath();X.arc(-40+k*15,-8+(k%2)*10,4,0,7);X.fill()}X.fillStyle=MDEAD?'#222':'#ffcf3a';X.shadowColor='#ffcf3a';X.shadowBlur=MDEAD?0:12;X.beginPath();X.arc(18,-10,6,0,7);X.fill();X.shadowBlur=0;X.fillStyle='#000';X.fillRect(16,-12,4,4);X.restore()}}
 if(m.stun>0){X.strokeStyle='rgba(170,210,255,.85)';X.lineWidth=1.5;for(let k=0;k<3;k++){X.beginPath();let px=m.x+rnd(-15,15),py=m.y+rnd(-15,15);X.moveTo(px,py);for(let s=0;s<3;s++){px+=rnd(-10,10);py+=rnd(-10,10);X.lineTo(px,py)}X.stroke()}}
 if(m.hp<m.mhp){X.fillStyle='rgba(0,0,0,.5)';X.fillRect(m.x-20,m.y-MT[m.t].r-14,40,4);X.fillStyle='#ff6b6b';X.fillRect(m.x-20,m.y-MT[m.t].r-14,40*m.hp/m.mhp,4)}
}

/* ----- зрение и свет ----- */
let VIS=[];
let DRN=[];
function calcVis(){DRN=ROOMS.map(()=>false);S.dev.forEach(d=>{if(d.k==='pump')d.serve.forEach(i=>DRN[i]=true)});const p=S.P;VIS=ROOMS.map(()=>false);
 if(S.view||S.gun||p.dead){VIS=ROOMS.map(()=>true);return}
 if(p.out){for(const L of S.locks||[{r:0,od:S.doors[0]}])if(L.od.open)VIS[L.r]=true;return}
 VIS[p.room]=true;for(const e of S.adj[p.room])if(e.d.open){VIS[e.to]=true;
  if(!ROOMS[e.to].bal)for(const e2 of S.adj[e.to])if(e2.d.open&&e2.d.v===e.d.v&&e2.d!==e.d&&(e2.d.v?Math.sign(e2.d.x-e.d.x)===Math.sign(e.d.x*T-p.x):true))VIS[e2.to]=true}}
const seen=c=>c.out?true:seeBody(c.x,c.y,c.room);
const LM=document.createElement('canvas'),LG=dynCtx(LM),LS=.5;
function lamp(g,x,y,r,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.55,`rgba(0,0,0,${a*.55})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
const CONE_L=[[.3,.3],[.45,.22],[.6,.2],[.75,.17],[.9,.14],[1.05,.11],[1.2,.08]];
// луч света: вложенные сектора — яркая середина и мягкие края, без резких треугольников
function cone(g,x,y,ang,len,spr,a){const q=g.createRadialGradient(x,y,0,x,y,len);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.55,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;
 const ga=g.globalAlpha;for(const[k,w]of CONE_L){g.globalAlpha=ga*a*w;g.beginPath();g.moveTo(x,y);g.arc(x,y,len*(1.05-k*.15),ang-spr*k,ang+spr*k);g.closePath();g.fill()}g.globalAlpha=ga;lamp(g,x,y,len*.18,a*.8)}
let wallP=null;
function lightPass(t,Z,sx,sy,crab,spiderCrab){
 const w=Math.ceil(W*LS),h=Math.ceil(H*LS),gx=GLX&&X===GLX?GLX:null;if(!gx&&(LM.width!==w||LM.height!==h)){LM.width=w;LM.height=h}
 const g=gx?gx.push('light',w,h):LG,sub=S.sub,pw=sub.pw,pon=pw>.15;
 g.globalCompositeOperation='source-over';g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(1,4,8)';g.globalAlpha=S.view?.72:(!S.gun&&!S.helm&&!S.P.out)?Math.max(.95,biomeAt(sub.x+SCX).amb):biomeAt(sub.x+SCX).amb; /* изнутри снаружи темнее, как у брата */g.fillRect(0,0,w,h);g.globalAlpha=1;
 g.globalCompositeOperation='destination-out';
 g.setTransform(LS*Z,0,0,LS*Z,LS*(W/2-cam.x*Z+sx),LS*(H/2-cam.y*Z+sy));
 {const so=stOff();if(so){const st=so[0],ox=st.ox+so[1],oy=st.oy+so[2];g.save();/* v160: без размытого ореола — корпус в полутени, как у лодки, внутри светло */g.fillStyle='rgba(0,0,0,.42)';g.beginPath();for(const d of st.decks)g.rect(ox+d.x0-T,oy+d.y0-T,d.x1-d.x0+2*T,6*T);for(const l of st.lads)g.rect(ox+l.x-34,oy+st.floors[l.b],68,st.floors[l.a]-st.floors[l.b]);g.fill();g.fillStyle='rgba(0,0,0,.93)';g.beginPath();for(const d of st.decks)g.rect(ox+d.x0,oy+d.y0,d.x1-d.x0,4*T);for(const l of st.lads)g.rect(ox+l.x-22,oy+st.floors[l.b],44,st.floors[l.a]-st.floors[l.b]);g.fill();g.restore();// свет по форме ярусов и шахт, мягкий край
if(S.docked){if(st.dm==='top')g.fillRect(ox+st.hatch-50,oy+st.H,100,-st.oy-st.H+4);else if(st.dm==='bottom')g.fillRect(ox+st.hatch-50,GH*T,100,oy-GH*T+4);else g.fillRect(ox+st.w-4,oy+st.floors[0]-90,164,98)}lamp(g,ox+st.w/2,oy+st.H/2,st.w*.65,st.dead?.05:.08)/* вода вокруг аванпоста темнее (v133) */;if(st.dead&&S.onSt&&st.p){const pf=st.p.tube?st.p.tube.y:(st.pf||st.floors[st.p.f]);lamp(g,ox+st.p.x+st.p.face*30,oy+pf-36,190,.75)}}}
 // снаружи
 const inMode=!S.view&&!S.gun&&!S.helm&&!S.P.out&&!S.P.dead&&!S.onSt;
 if(inMode){for(const h of S.hull){if(h.rear||!h.win||h.room<0||!VIS[h.room])continue;const[wx,wy]=tileW(h),a=Math.atan2(h.ny,h.nx)+sub.p;cone(g,wx,wy,a,230,.45,.24)}}
 else{
 lamp(g,sub.x+SCX,sub.y+SCY,900,.22);
 if(pon){const[nx,ny]=L2W(...(S.shape?skinEnd(false):[NOSE-.4*T,SCY+4]));cone(g,nx,ny,sub.p,950,.42,.85*Math.min(1,pw));const[tx,ty]=L2W(19.5*T,-24);if(!S.shape)lamp(g,tx,ty,130,.5);const[ax,ay]=L2W(...(S.shape?skinEnd(true):[-20,SCY]));lamp(g,ax,ay,110,.35)}
 const vx0=cam.x-W/2/Z-100,vx1=cam.x+W/2/Z+100;
 if(crab&&crab.x>vx0-240&&crab.x<vx1+240&&colossalCrabReady())lamp(g,crab.x+crab.face*60,CRAWL_GND(crab.x)-152,160,.44);
 if(spiderCrab&&spiderCrab.x>vx0-340&&spiderCrab.x<vx1+340&&spiderCrabReady()){
  lamp(g,spiderCrab.x,CRAWL_GND(spiderCrab.x)-192,300,.56);
 }
 bioLights(g,vx0,vx1);for(const v of S.vents||[])lamp(g,v.x,v.y-30,180,.7);for(const w of S.wrecks||[])if(!w.taken)lamp(g,w.x+46,w.y-18,70,.6);
 if(Math.abs(S.L+200-cam.x)<1500){const c=(tAt(S.ter.C,S.L+200)+tAt(S.ter.F,S.L+200))/2;lamp(g,S.L+320,c-60,520,.85)}
 for(const m of S.mons){if(m.t==='jelly')lamp(g,m.x,m.y,140,.7);else lamp(g,m.x,m.y,m.t==='levi'?90:35,.35)}
 for(const s of S.shots)lamp(g,s.x,s.y,50,.7);
 campLights(g);
 for(const tu of S.turs)if(tu.man&&pon)cone(g,tu.pos[0],tu.pos[1],tu.a+sub.p,850,.28,.75);
 for(const c of S.crew)if(c.out&&!c.dead){const[hx,hy]=L2W(c.x+c.face*6,c.y-46);cone(g,hx,hy,sub.p+(c.look!=null?c.look:(c.face>0?0:Math.PI)+.15*c.face),330,.45,.85)}}
 // внутри лодки
 g.save();g.translate(sub.x+SCX,sub.y+SCY);g.rotate(sub.p);g.translate(-SCX,-SCY);
 g.globalCompositeOperation='source-over';g.fillStyle='rgba(1,4,8,.95)';g.beginPath();if(S.shape)skinPath(g);else g.roundRect(HB.cx-HB.hx+14,HB.cy-HB.hy+14,HB.hx*2-28,HB.hy*2-28,HB.r-14);g.fill();g.globalCompositeOperation='destination-out';
 g.fillStyle=LOS?'rgba(0,0,0,.018)':'rgba(0,0,0,.16)';g.beginPath();if(S.shape)skinPath(g);else g.roundRect(HB.cx-HB.hx,HB.cy-HB.hy,HB.hx*2,HB.hy*2,HB.r);g.fill();
 if(LOS){g.fillStyle='rgba(0,0,0,.07)';ROOMS.forEach((r,i)=>{if(!r.bal&&roomLit(i))g.fillRect(r.L-T,r.top-T,r.wd*T+2*T,r.ht*T+2*T)})}if(!S.shape)g.fillRect(18*T,-32,5*T,34);
 if(!wallP){wallP=new Path2D();for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++){const q=S.grid[y][x];if(q===1||q===2)wallP.rect(x*T-1,y*T-1,T+2,T+2)}}
 g.fillStyle=LOS?'rgba(0,0,0,.1)':'rgba(0,0,0,.3)';g.fill(wallP);
 // поле зрения: всё, что вне многоугольника LOS, остаётся в темноте; лампы светят своими многоугольниками (через проёмы дверей)
 const LP=LOS?lampPolys():null;if(LOS){g.save();g.clip(LOS.path);ROOMS.forEach((r,i)=>{if(r.bal)return;g.fillStyle=roomLit(i)?'rgba(0,0,0,.2)':'rgba(0,0,0,0)';g.fillRect(r.L-T*.6,r.top-T*.6,r.wd*T+T*1.2,r.ht*T+T*1.2)})}
 ROOMS.forEach((r,i)=>{if(!onScr(r.L,r.top,r.wd*T,r.ht*T,120))return;const fire=S.rs[i].fire;if(!LOS&&!VIS[i]){if(r.bal)return;if(fire>0){g.save();g.beginPath();g.rect(r.L,r.top,r.wd*T,r.ht*T);g.clip();lamp(g,r.cx,r.floor,r.wd*T*.6,fire*.5);g.restore()}return}
  g.save();if(LP&&LP[i])g.clip(LP[i].path);else{g.beginPath();g.rect(r.L-2,r.top-2,r.wd*T+4,r.ht*T+4);g.clip()}
  if(LP&&LP[i]&&roomLit(i)){const[lx,ly]=(typeof lampPts13==='function'&&lampPts13(i)||[])[0]||lampAt(r),a=Math.min(1,pw*1.1);lamp(g,lx,ly+r.ht*T*.45,r.wd*T*.5+190,.7*a)}
  if(LP&&LP[i]&&fire>0){const[lx]=lampAt(r);lamp(g,lx,r.floor-10,r.wd*T*.6+140,Math.min(.8,fire))}
  if(r.bal){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(r.L,r.top,r.wd*T,r.ht*T)}
  else if(roomLit(i)){const fl=pw<.7?(Math.random()<.15?.35:1):1,a=Math.min(1,pw*1.1)*fl;if(CMP.lamps==='bro'&&r.ht*T>=60){/* свет брата: комната полутёмная, под лампой — яркий объёмный конус */g.fillStyle=`rgba(0,0,0,${.5*a})`;g.fillRect(r.L,r.top,r.wd*T,r.ht*T);const fl=r.floor-3,P=(typeof lampPts13==='function'&&lampPts13(i))||[[r.L+r.wd*T*.5,r.top+16]];/* конус из каждого светильника Codex (v140) */for(const[mx,ly]of P){const sp=(fl-ly)*.79;const q=g.createLinearGradient(0,ly,0,fl);q.addColorStop(0,`rgba(0,0,0,${.95*a})`);q.addColorStop(1,`rgba(0,0,0,${.55*a})`);g.fillStyle=q;g.beginPath();g.moveTo(mx-9,ly);g.lineTo(mx+9,ly);g.lineTo(mx+sp,fl);g.lineTo(mx-sp,fl);g.closePath();g.fill();lamp(g,mx,fl,sp*.9,.35*a)}}
  else{g.fillStyle=`rgba(0,0,0,${.86*a})`;g.fillRect(r.L,r.top,r.wd*T,r.ht*T);for(let x=r.L+T*1.5;x<r.R;x+=T*3)cone(g,x,r.top+12,Math.PI/2,r.ht*T*1.3,1.1,.8*a)}}
  else{if(!LOS){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(r.L,r.top,r.wd*T,r.ht*T)}if(typeof eRoom==='function'&&eRoom(i)){const L=S.elamps[i],fl=.92+.08*Math.sin(t*2.1+i);/* аварийный — тусклый (владелец v132) */lamp(g,L.px,L.py+6,LOS?80:100,(LOS?.26:.32)*fl);lamp(g,L.px-r.wd*T*.35,r.floor-20,r.wd*T*.3,(LOS?.07:.1)*fl)}}
  if(fire>0)lamp(g,r.cx,r.floor-10,r.wd*T*.7,Math.min(.95,fire*1.2));if(typeof alarmLight==='function')alarmLight(g,i,t);
  for(const d of S.dev)if(d.r===i&&ok(d)&&d.box!==undefined)lamp(g,d.px,d.py-44,LOS&&!roomLit(i)?22:34,LOS&&!roomLit(i)?.22:.4);
  if(d_reactor_glow(i))lamp(g,S.D.reactor.px,S.D.reactor.py-40,90,.55);
  for(const b of S.boxes)if(b.r===i&&b.spark>0)lamp(g,b.px,b.py,60,.8);
  for(const q of S.items)if(q.it.k==='glowl'&&q.it.v>0&&S.ra[Math.floor((q.y-6)/T)]?.[Math.floor(q.x/T)]===i){const f=Math.min(1,q.it.v/40);lamp(g,q.x,q.y-8,150*f+30,.8*f)}
  for(const c of S.crew)if(!c.dead&&!c.out&&c.room===i)for(const it of[held(c),c.lh])if(it&&it.k==='glowl'&&it.v>0){const f=Math.min(1,it.v/40);lamp(g,c.x+c.face*10,c.y-30,130*f+30,.75*f)}
  for(const c of S.crew)if(!c.dead&&!c.out&&c.room===i){const it=held(c),lk=lightOf(c);if(lk){const tp=torchPoly(c);if(tp){g.restore();g.save();g.clip(tp)}const hp=c.look!=null?clamp(Math.atan2(Math.sin(c.look),Math.abs(Math.cos(c.look))),-.7,.7)*.75:.1,ha=c.face>0?hp:Math.PI-hp,la=c.look!=null?c.look:c.face>0?.12:Math.PI-.12;if(lk==='head'||lk==='suit')cone(g,c.x+c.face*8,c.y-48,ha,lk==='suit'?260:270,lk==='suit'?.38:.32,.9);else cone(g,c.x+c.face*6,c.y-36,la,300,.4,.9);lamp(g,c.x+c.face*14,c.y-40,40,.35);if(tp){g.restore();g.save();if(LP&&LP[i])g.clip(LP[i].path);else{g.beginPath();g.rect(r.L-2,r.top-2,r.wd*T+4,r.ht*T+4);g.clip()}}}if(c.act&&it&&it.k==='weld'&&it.v>0&&c.using)lamp(g,c.using[0],c.using[1],70,.9)}
  g.restore()});
 if(LOS){g.restore();
  // за спиной видно хуже: мягкое затемнение позади глаза (вперёд — ясно)
  g.globalCompositeOperation='source-over';const la=S.P.look!=null?S.P.look:LOS.face>0?0:Math.PI,cx_=Math.cos(la),cy_=Math.sin(la),bx=LOS.ex-cx_*30,by=LOS.ey-cy_*30,gr=g.createLinearGradient(bx,by,bx-cx_*260,by-cy_*260);gr.addColorStop(0,'rgba(1,4,8,0)');gr.addColorStop(1,'rgba(1,4,8,.55)');
  g.fillStyle=gr;g.beginPath();if(S.shape)skinPath(g);else g.roundRect(HB.cx-HB.hx,HB.cy-HB.hy,HB.hx*2,HB.hy*2,HB.r);g.fill();g.globalCompositeOperation='destination-out'}
 g.restore();
 const lt=gx&&gx.pop();X.setTransform(1,0,0,1,0,0);X.save();X.scale(dpr,dpr);X.imageSmoothingEnabled=true;if(gx)gx.drawTarget(lt,w,h,0,0,W,H);else X.drawImage(LM,0,0,w,h,0,0,W,H);X.restore();
 // цветное свечение поверх
 X.setTransform(dpr*Z,0,0,dpr*Z,dpr*(W/2-cam.x*Z+sx),dpr*(H/2-cam.y*Z+sy));X.globalCompositeOperation='lighter';
 if(pon){const[nx,ny]=L2W(NOSE-.4*T,SCY+4);X.save();X.translate(nx,ny);X.rotate(sub.p);const q=X.createRadialGradient(0,0,0,0,0,900);q.addColorStop(0,'rgba(150,230,220,.16)');q.addColorStop(1,'rgba(150,230,220,0)');X.fillStyle=q;X.beginPath();X.moveTo(0,0);X.arc(0,0,900,-.42,.42);X.fill();for(let k=0;k<6;k++){const a=-.36+k*.14+Math.sin(t*.4+k)*.03;X.fillStyle=`rgba(170,240,230,${.03+.02*Math.sin(t*.7+k*2)})`;X.beginPath();X.moveTo(0,0);X.arc(0,0,820,a-.025,a+.025);X.fill()}X.restore()}
 X.save();X.translate(sub.x+SCX,sub.y+SCY);X.rotate(sub.p);X.translate(-SCX,-SCY);if(LOS)X.clip(LOS.path);
 ROOMS.forEach((r,i)=>{if(!VIS[i]||r.bal||!onScr(r.L,r.top,r.wd*T,r.ht*T,120))return;const fire=S.rs[i].fire;
  if(fire>0){const q=X.createRadialGradient(r.cx,r.floor,4,r.cx,r.floor,r.wd*T*.7);q.addColorStop(0,`rgba(255,110,20,${fire*.45})`);q.addColorStop(1,'rgba(255,110,20,0)');X.fillStyle=q;X.fillRect(r.L,r.top,r.wd*T,r.ht*T)}
  if(!roomLit(i)){if(typeof eRoom==='function'&&eRoom(i)){const L=S.elamps[i],fl=.9+.1*Math.sin(t*2.1+i);X.save();X.beginPath();X.rect(r.L,r.top,r.wd*T,r.ht*T);X.clip();const q=X.createRadialGradient(L.px,L.py,2,L.px,L.py,r.wd*T*.45+50);q.addColorStop(0,`rgba(255,40,24,${.17*fl})`);q.addColorStop(.5,`rgba(200,20,14,${.05*fl})`);q.addColorStop(1,'rgba(200,10,10,0)');X.fillStyle=q;X.fillRect(r.L,r.top,r.wd*T,r.ht*T);X.restore()}}
  else{X.save();X.beginPath();X.rect(r.L,r.top,r.wd*T,r.ht*T);X.clip();const cool=i===9||i===4,col=cool?'140,212,216':'255,209,142';const pool=X.createRadialGradient(r.cx,r.top+16,3,r.cx,r.top+16,r.ht*T*1.15);pool.addColorStop(0,`rgba(${col},.18)`);pool.addColorStop(1,`rgba(${col},0)`);X.fillStyle=pool;X.fillRect(r.L,r.top,r.wd*T,r.ht*T);for(const d of S.dev)if(d.r===i&&ok(d)){const q=X.createRadialGradient(d.px,d.py-40,2,d.px,d.py-40,36);q.addColorStop(0,'rgba(96,218,195,.11)');q.addColorStop(1,'rgba(96,218,195,0)');X.fillStyle=q;X.fillRect(d.px-36,d.py-76,72,72)}X.restore()}});
 if(VIS[6]&&d_reactor_glow(6)){const R=S.D.reactor,h=clamp((sub.temp-40)/120,0,1),q=X.createRadialGradient(R.px,R.py-40,4,R.px,R.py-40,80);q.addColorStop(0,`rgba(${80+h*175|0},${255-h*160|0},120,.22)`);q.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=q;X.fillRect(R.px-80,R.py-120,160,160)}
 for(const c of S.crew){const it=held(c);if(!c.out&&!c.dead&&VIS[c.room]&&c.act&&c.using&&it&&it.k==='weld'&&it.v>0){const[x,y]=c.using;const q=X.createRadialGradient(x,y,2,x,y,62);q.addColorStop(0,`rgba(95,192,255,${.22+.05*Math.sin(t*49+c.id)})`);q.addColorStop(1,'rgba(60,140,255,0)');X.save();const r=ROOMS[c.room];X.beginPath();X.rect(r.L,r.top,r.wd*T,r.ht*T);X.clip();X.fillStyle=q;X.fillRect(x-62,y-62,124,124);X.restore()}}
 X.restore();X.globalCompositeOperation='source-over';X.setTransform(dpr,0,0,dpr,0,0)}
const d_reactor_glow=i=>i===6&&S.sub.out>1&&ok(S.D.reactor)&&S.D.reactor.on!==false;
// дальние слои: сдвиг медленнее камеры (параллакс), и при масштабе колесом увеличиваются слабее — чем дальше, тем меньше
function bgLayers(x0,x1,paintedBack){const BB=biomeAt(cam.x),wz=cam.wz||1;for(const[f,col]of[[.35,BB.bg[0]],[.6,BB.bg[1]]]){X.save();const ox=cam.x*(1-f),oy=cam.y*(1-f)*.6,k=Math.pow(wz,f-1);X.translate(cam.x,cam.y);X.scale(k,k);X.translate(-cam.x,-cam.y);X.translate(ox,oy);x0=cam.x-(cam.x-x0)/k;x1=cam.x+(x1-cam.x)/k;
  if(!paintedBack||f>.5){
   if(paintedBack)X.globalAlpha=.65;
   for(const top of[1,0]){const A=top?S.ter.C:S.ter.F;X.beginPath();const a=x0-ox,b=x1-ox;X.moveTo(a,top?-1e4:1e4);for(let x=Math.floor(a/80)*80;x<=b+80;x+=80){const y=tAt(A,x*1.7+f*900)+(top?-1:1)*(120-f*80)+Math.sin(x*.05+f*7)*18;X.lineTo(x,y-oy*0)}X.lineTo(b+80,top?-1e4:1e4);X.closePath();X.fillStyle=col;X.fill()}
   X.globalAlpha=1;
  }
  if(!S.docked&&f>.5)drawBiomeProps(x0-ox,x1-ox,{oy});
  X.restore();
 }
}
// всё, что снаружи (твари, фон), не должно рисоваться поверх корпуса
function clipOutSub(){X.beginPath();X.rect(cam.x-2e4,cam.y-2e4,4e4,4e4);const P=[[-6,-2],[NOSE+4,-2],[NOSE+4,GH*T+2],[-6,GH*T+2]].map(([x,y])=>L2W(x,y));X.moveTo(P[0][0],P[0][1]);for(let i=P.length-1;i>0;i--)X.lineTo(P[i][0],P[i][1]);X.closePath();X.clip('evenodd')}
function aimMark(t){const p=S.P;if(!p.aimHold||!p.aim)return;const[x,y]=p.aim,it=held(p);X.save();X.strokeStyle=it&&it.k==='weld'?'rgba(140,220,255,.9)':'rgba(255,255,255,.8)';/* кружок прицела не рисуем (владелец: большой и некрасивый) — рука просто целится туда */
 if(it&&it.k==='weld'&&p.using&&it.v>0){const hx=p.x+p.face*16,hy=p.y-30;X.strokeStyle='rgba(160,230,255,.9)';X.lineWidth=2.5;X.shadowColor='#8ff';X.shadowBlur=12;X.beginPath();X.moveTo(hx,hy);const n=5;for(let k=1;k<=n;k++)X.lineTo(hx+(p.using[0]-hx)*k/n+rnd(-2,2),hy+(p.using[1]-hy)*k/n+rnd(-2,2));X.stroke();X.shadowBlur=0}X.restore()}

/* ----- повреждения корпуса ----- */
function srnd(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function jag(cx,cy,rad,seed,n){X.beginPath();for(let k=0;k<n;k++){const a=k/n*6.283,q=rad*(.55+srnd(seed+k)*.7);k?X.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q):X.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}X.closePath()}
// целые плитки корпуса одинаковы — рисуем их один раз в маленькую картинку и потом только копируем (сотни вызовов за кадр меньше)
const TILESPR={};
function tileSpr(win,sm){const key=win*16+(sm||0);if(TILESPR[key])return TILESPR[key];const k=4,c=document.createElement('canvas');c.width=c.height=T*k;const g=c.getContext('2d'),X0=X;g.scale(k,k);X=g;try{drawTile({x:0,y:0,hp:100,win:win===1||win===3,sq:win===3,hv:win===2,sm:sm||0},0,true)}finally{X=X0}return TILESPR[key]=c}
function drawTile(h,t,raw){
 if(h.rear){
  if(h.hp>=100)return;
  const x=(h.x+.5)*T,y=(h.y+.5)*T;
  X.save();X.strokeStyle='#c5f6ff';X.lineWidth=.9;
  if(h.hp<=0){X.fillStyle='#031c29';jag(x,y,T*.48,h.x*17+h.y,10);X.fill();X.stroke()}
  else for(let i=0;i<3+(100-h.hp)/16;i++){
   const a=i*2.4+h.x,r=4+(100-h.hp)*.066;
   X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(a+.3)*r*.6,y+Math.sin(a+.3)*r*.6);X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);X.stroke()
  }
  X.restore();return
 }
if(h.rectWin&&h.hp>=100){rib13(X,h.x*T,h.y*T,'view');return}
 const brotherHull=!raw&&!h.win&&!h.sq&&typeof CMP!=='undefined'&&(CMP.hull==='bro'||CMP.hull==='hybrid'&&h.hv);
 if(h.hp>=100&&brotherHull){rib13(X,h.x*T,h.y*T,h.hv?'armor':'skin',(h.x+3*h.y)%6,Math.abs(h.nx)>Math.abs(h.ny));return}
if(!raw&&h.hp>=100){X.drawImage(tileSpr(h.sq?3:h.win?1:h.hv?2:0,h.sq?h.sm:0),h.x*T,h.y*T,T,T);return}
 const x=h.x*T,y=h.y*T,f=h.hp/100,sd=h.x*13+h.y*7,cx=x+T/2,cy=y+T/2;
 const painted=h.hp>0&&(brotherHull?(rib13(X,x,y,h.hv?'armor':'skin',(h.x+3*h.y)%6,Math.abs(h.nx)>Math.abs(h.ny)),true):hullSurface(X,x,y,h.rectWin?'v':h.sq?'q':h.win?'w':h.hv?'h':'n',h.sq?h.sm:0));
 if(painted){
  if(f===1)return;
  if(!h.win&&!h.sq){
   X.fillStyle='rgba(132,42,18,'+((1-f)*.55)+')';X.fillRect(x,y,T,T)
  }
 }else{
 X.fillStyle=lg(x,y,x+T,y+T,`rgb(${120+(1-f)*50|0},${136-(1-f)*50|0},${142-(1-f)*60|0})`,`rgb(${78+(1-f)*30|0},${92-(1-f)*40|0},${98-(1-f)*50|0})`);X.fillRect(x,y,T,T);
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x+T-1,y,1,T);X.fillRect(x,y+T-1,T,1);X.fillStyle='rgba(255,255,255,.18)';X.fillRect(x,y,T,1);
 const riv=[[4,4],[T-6,4],[4,T-6],[T-6,T-6]];riv.forEach((q,k)=>{if(f<.6&&srnd(sd+k*3)>f+.2)return;X.fillStyle='rgba(255,255,255,.4)';X.fillRect(x+q[0],y+q[1],2,2);X.fillStyle='rgba(0,0,0,.4)';X.fillRect(x+q[0]+1,y+q[1]+1,2,1)});
 }
 if((h.sq||painted&&h.win)&&h.hp>0){if(!painted)qPanel(X,x,y,h.sm||0);if(f<1){X.strokeStyle='rgba(230,250,255,.75)';X.lineWidth=.8;X.beginPath();const n=3+((1-f)*8|0);for(let k=0;k<n;k++){const a=srnd(sd+k)*6.28,l=8*(.4+srnd(sd+k+9)*.6);X.moveTo(cx+Math.cos(a)*1.5,cy+Math.sin(a)*1.5);X.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}X.stroke()}return}
 if(h.win){const wr=h.sq||h.rectWin?9:8.5,P=r=>{X.beginPath();if(h.sq||h.rectWin)X.rect(cx-r,cy-r,r*2,r*2);else X.arc(cx,cy,r,0,7)};X.fillStyle='#2a3438';P(wr+2.5);X.fill();X.strokeStyle='#c39a3a';X.lineWidth=2;X.stroke();
  if(h.hp>0){const g=X.createRadialGradient(cx-3,cy-3,1,cx,cy,wr);g.addColorStop(0,'#3d7a88');g.addColorStop(1,'#0a2028');X.fillStyle=g;P(wr);X.fill();if(h.sq){X.strokeStyle='rgba(195,154,58,.7)';X.lineWidth=1;X.beginPath();X.moveTo(cx,cy-wr);X.lineTo(cx,cy+wr);X.stroke()}X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.ellipse(cx-3,cy-3,2,3.5,.6,0,7);X.fill();
   if(f<1){X.strokeStyle='rgba(230,250,255,.75)';X.lineWidth=.8;X.beginPath();const n=3+((1-f)*8|0);for(let k=0;k<n;k++){const a=srnd(sd+k)*6.28,l=wr*(.4+srnd(sd+k+9)*.6);X.moveTo(cx+Math.cos(a)*1.5,cy+Math.sin(a)*1.5);X.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}X.stroke()}}
  else{X.fillStyle='#02080a';jag(cx,cy,wr,sd,9);X.fill()}return}
 if(!painted&&h.hv&&f>0){X.strokeStyle='rgba(30,24,14,.55)';X.lineWidth=1.6;X.strokeRect(x+2.5,y+2.5,T-5,T-5);X.strokeStyle='rgba(210,170,90,'+(.25+.35*f).toFixed(2)+')';X.lineWidth=.8;X.strokeRect(x+3.5,y+3.5,T-7,T-7);X.fillStyle='rgba(230,200,140,.5)';for(const[a,b]of[[T/2-1,3],[T/2-1,T-5],[3,T/2-1],[T-5,T/2-1]])X.fillRect(x+a,y+b,2,2)}
 if(f<.95){const n=1+((1-f)*3|0);for(let k=0;k<n;k++){const dx=x+5+srnd(sd+k*5)*14,dy=y+5+srnd(sd+k*5+1)*14,rr_=2+(1-f)*4;const g=X.createRadialGradient(dx-1,dy-1,0,dx,dy,rr_);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(dx-rr_,dy-rr_,rr_*2,rr_*2)}}
 if(f<.8){X.lineCap='round';const n=2+((1-f)*6|0);for(const[col,w,o]of[['rgba(255,255,255,.18)',2.2,.6],['#0b0f10',1.2,0]]){X.strokeStyle=col;X.lineWidth=w;X.beginPath();for(let k=0;k<n;k++){let px=cx,py=cy,a=srnd(sd+k*7)*6.28;X.moveTo(px+o,py+o);for(let s=0;s<3;s++){const l=4+srnd(sd+k*7+s)*6*(1.3-f);a+=srnd(sd+k+s*3)-.5;px+=Math.cos(a)*l;py+=Math.sin(a)*l;X.lineTo(clamp(px,x,x+T)+o,clamp(py,y,y+T)+o)}}X.stroke()}X.lineCap='butt'}
 if(f<.5){const rad=h.hp<=0?13:3+(1-f)*16;
  X.fillStyle='#8a9aa0';for(let k=0;k<7;k++){const a=k/7*6.283+srnd(sd+k)*.5,r0=rad*.8,r1=rad+3+srnd(sd+k+2)*4;X.beginPath();X.moveTo(cx+Math.cos(a-.25)*r0,cy+Math.sin(a-.25)*r0);X.lineTo(cx+Math.cos(a)*r1*.55,cy+Math.sin(a)*r1*.55-h.ny*3);X.lineTo(cx+Math.cos(a+.25)*r0,cy+Math.sin(a+.25)*r0);X.fill()}
  const g=X.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,'#02070a');g.addColorStop(.8,'#06161d');g.addColorStop(1,'#1a2a30');X.fillStyle=g;jag(cx,cy,rad,sd,10);X.fill();X.strokeStyle='#b8c4c8';X.lineWidth=1;X.stroke();
  if(h.hp<=0&&Math.random()<.1)S.pl.push({x:cx+rnd(-8,8),y:cy+rnd(-8,8),vx:rnd(-60,60),vy:rnd(-60,20),l:.25,c:'#ffd36b',s:1.5,g:1})}}
function drawDebris(){for(const d of S.debris){X.save();X.translate(d.x,d.y);X.rotate(d.a);X.fillStyle=d.c;X.fillRect(-d.s,-d.s*.35,d.s*2,d.s*.7);X.strokeStyle='rgba(0,0,0,.5)';X.lineWidth=.6;X.strokeRect(-d.s,-d.s*.35,d.s*2,d.s*.7);X.restore()}}

const CRAWL_GND=wx=>tAt(S.ter.F,wx);
function drawCrawl(x,y,ang,t,fl,bite,sc,latch,inside=false,gnd=null){// буравчик в профиль: панцирь-купол, ноги снизу, бур спереди, один глаз
 if(typeof paintedCrawl==='function'&&paintedCrawl(x,y,ang,t,fl,bite,sc,latch,inside,gnd))return;
 const up=Math.cos(ang)<0?-1:1;X.save();X.translate(x,y);X.rotate(ang);X.scale(sc,sc*up);X.lineCap='round';
 for(const[col,dx]of[['#1a100a',2],['#2a1a12',0]]){X.strokeStyle=col;X.lineWidth=2.2;for(let k=0;k<4;k++){const ph=MDEAD?0:Math.sin(t*(latch?4:14)+k*1.3+dx)*3;X.beginPath();X.moveTo(-9+k*5+dx,5);X.lineTo(-11+k*5+ph+dx,11);X.lineTo(-13+k*6+ph+dx,latch?13:16);X.stroke()}}
 const g=X.createLinearGradient(0,-11,0,6);g.addColorStop(0,fl?'#fff':'#9a6a42');g.addColorStop(1,fl?'#ddd':'#3a2214');X.fillStyle=g;X.beginPath();X.moveTo(-16,5);X.quadraticCurveTo(-16,-12,0,-12);X.quadraticCurveTo(14,-12,14,4);X.closePath();X.fill();X.strokeStyle='#120a06';X.lineWidth=1.4;X.stroke();
 X.fillStyle=fl?'#eee':'#5a3a24';X.fillRect(-16,3,30,4);X.strokeStyle='rgba(0,0,0,.45)';X.lineWidth=1;for(let k=0;k<4;k++){X.beginPath();X.moveTo(-12+k*7,-10+Math.abs(k-1.5));X.quadraticCurveTo(-9+k*7,-3,-12+k*7,4);X.stroke()}
 X.fillStyle='#b8b0a0';X.beginPath();X.moveTo(13,-6);X.lineTo(27,0);X.lineTo(13,6);X.closePath();X.fill();X.strokeStyle='#5a5448';X.lineWidth=1;X.stroke();
 X.save();X.beginPath();X.moveTo(13,-6);X.lineTo(27,0);X.lineTo(13,6);X.closePath();X.clip();X.strokeStyle='#6a6458';X.lineWidth=1.4;const sp=MDEAD?0:(t*(latch?60:18))%5;for(let k=-2;k<4;k++){const xx=13+k*5+sp;X.beginPath();X.moveTo(xx,-7);X.lineTo(xx+3,7);X.stroke()}X.restore();
 X.fillStyle=MDEAD?'#2c2a26':'#ffef6a';X.shadowColor='#ffef6a';X.shadowBlur=MDEAD?0:6;X.beginPath();X.arc(9,-4,1.8,0,7);X.fill();X.shadowBlur=0;
 if(!MDEAD&&latch&&Math.random()<.5){X.fillStyle='#ffd36b';for(let k=0;k<3;k++)X.fillRect(27+rnd(0,6),rnd(-6,6),2,2)}
 X.restore()}

/* ----- детальные модели приборов ----- */
function wheel(x,y,r,a,col){X.save();X.translate(x,y);X.rotate(a);X.strokeStyle=OL;X.lineWidth=3.2;X.beginPath();X.arc(0,0,r,0,7);X.stroke();X.strokeStyle=col||'#c8a040';X.lineWidth=1.8;X.stroke();for(let k=0;k<4;k++){X.rotate(Math.PI/2);X.beginPath();X.moveTo(0,0);X.lineTo(r,0);X.stroke()}X.fillStyle='#2a2a2a';X.beginPath();X.arc(0,0,1.8,0,7);X.fill();X.restore()}
function panel(x,y,w,h,c1,c2,r){X.fillStyle=lg(x,y,x,y+h,c1,c2);rr(x,y,w,h,r||3);X.fill();if(typeof paintedSurface==='function')paintedSurface(x,y,w,h,r||3);rr(x,y,w,h,r||3);X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();X.fillStyle='rgba(255,255,255,.12)';X.fillRect(x+2,y+1.5,w-4,1.2)}
function bolt(x,y){X.fillStyle='#8a969c';X.beginPath();X.arc(x,y,1.2,0,7);X.fill()}
function crt(x,y,w,h,on,col,draw){X.fillStyle='#0a0f11';rr(x-2,y-2,w+4,h+4,3);X.fill();X.fillStyle=on?col:'#0d1416';rr(x,y,w,h,2);X.fill();if(on){X.save();X.beginPath();X.rect(x,y,w,h);X.clip();draw&&draw();X.fillStyle='rgba(0,0,0,.18)';for(let k=y;k<y+h;k+=2)X.fillRect(x,k,w,1);X.restore()}X.fillStyle='rgba(255,255,255,.08)';X.fillRect(x+1,y+1,w*.4,h*.3)}
// Анимация оборудования не меняет симуляцию и не создаёт частиц в её массивах.
function machineGauge(x,y,value,col){X.fillStyle='#101e25';rr(x,y,17,6,1);X.fill();X.fillStyle=col;X.fillRect(x+2,y+2,13*clamp(value,0,1),2)}
function machineLamp(x,y,live,bad,t){X.fillStyle=live?(bad&&Math.sin(t*6)<0?'#58352b':bad?'#f49b65':'#9fd5b2'):'#26373b';X.beginPath();X.arc(x,y,1.6,0,7);X.fill()}
function machineWear(d,t,x,y){if(d.cond>=65)return;X.strokeStyle='#1a252a';X.lineWidth=1.6;X.beginPath();X.moveTo(x-8,y-6);X.lineTo(x-2,y-3);X.lineTo(x-5,y+2);X.lineTo(x+3,y+6);X.stroke();if(d.cond<30&&ok(d)&&Math.sin(t*7+d.px)>.82)weldArc(x,y,t,d.px,.45)}
function weldArc(x,y,t,seed,strength=1){X.save();X.translate(x,y);const flicker=.75+.25*Math.sin(t*49+seed);X.globalCompositeOperation='lighter';
 const q=X.createRadialGradient(0,0,1,0,0,18*strength);q.addColorStop(0,`rgba(132,222,255,${.65*flicker})`);q.addColorStop(1,'rgba(70,170,255,0)');X.fillStyle=q;X.fillRect(-20*strength,-20*strength,40*strength,40*strength);
 X.strokeStyle='#ffce87';X.lineWidth=.8;for(let i=0;i<7;i++){const age=(t*(2.7+i*.11)+i*.17+seed*.013)%1,a=-2.9+i*.43,len=(5+age*23)*strength;X.globalAlpha=(1-age)*flicker;X.beginPath();X.moveTo(Math.cos(a)*(len-3),Math.sin(a)*(len-3)+age*age*9);X.lineTo(Math.cos(a)*len,Math.sin(a)*len+age*age*9);X.stroke()}
 X.globalAlpha=1;X.fillStyle='#eaffff';X.beginPath();X.arc(0,0,1.6*flicker*strength,0,7);X.fill();X.restore()}
function machineryArt(d,t,on,e){if(!['reactor','engine','pump'].includes(d.k))return false;
 const live=on&&d.on!==false,damage=d.cond<40;X.save();
 if(d.k==='reactor'){
  const heat=clamp((S.sub.temp-65)/85,0,1),load=live?clamp(S.sub.out/120,0,1):0,active=load>.01,col=heat>.4?'#e99761':'#8ed9be';
  panel(-37,-76,74,76,'#657a7b','#263b43',5);panel(-30,-69,60,59,'#263a40','#172830',3);
  X.strokeStyle='#81928c';X.lineWidth=5;X.beginPath();X.moveTo(-31,-5);X.lineTo(-31,-72);X.lineTo(31,-72);X.lineTo(31,-5);X.stroke();
  X.strokeStyle='#283a40';X.lineWidth=2;X.stroke();for(const x of [-31,31])for(const y of [-69,-45,-8])bolt(x,y);
  panel(-18,-63,36,47,'#142c34','#0a171e',9);X.save();X.beginPath();X.roundRect(-16,-61,32,43,8);X.clip();
  if(active){const q=X.createRadialGradient(-2,-42,2,0,-41,27);q.addColorStop(0,heat>.4?'#f4ca92':'#c4f1d6');q.addColorStop(.42,col);q.addColorStop(1,'#133638');X.globalAlpha=.65+.18*load+.08*Math.sin(t*(3+load*3));X.fillStyle=q;X.fillRect(-17,-62,34,46);X.globalAlpha=1}
  for(let i=0;i<4;i++){const rod=d.cont.items[i],v=rod?clamp(rod.v/100,0,1):0;X.fillStyle='#263a3d';X.fillRect(-12+i*6.5,-57,4,33);X.fillStyle=active?col:'#455854';X.fillRect(-11+i*6.5,-24-v*31,2,v*31)}
  X.strokeStyle='rgba(218,240,224,.4)';X.lineWidth=1;X.beginPath();X.moveTo(-12,-58);X.lineTo(-12,-26);X.moveTo(-9,-58);X.lineTo(-9,-43);X.stroke();X.restore();
  X.strokeStyle='#7d918c';X.lineWidth=2;X.beginPath();X.moveTo(-20,-48);X.lineTo(20,-48);X.moveTo(-20,-31);X.lineTo(20,-31);X.stroke();
  for(const x of [-25,23]){X.fillStyle='#101e24';X.fillRect(x-2,-59,5,36);for(let i=0;i<6;i++){X.fillStyle=active&&load>(5-i)/6?col:'#34474a';X.fillRect(x-1,-57+i*5,3,3)}}
  panel(-24,-12,48,9,'#a08c5e','#5c5948',1);X.fillStyle='#1b2a30';X.font='700 5px Inter';X.textAlign='center';X.fillText('РЕАКТОР / '+Math.round(S.sub.temp)+'°',0,-6);X.textAlign='start';
  machineLamp(25,-66,active,heat>.4||damage,t);X.strokeStyle='#7b7460';X.lineWidth=4;X.beginPath();X.moveTo(-38,-24);X.lineTo(-43,-24);X.lineTo(-43,-67);X.moveTo(37,-53);X.lineTo(44,-53);X.lineTo(44,-78);X.stroke();machineWear(d,t,25,-18);
 }else if(d.k==='engine'){
  const drive=live?Math.abs(S.sub.thr)*e:0,a=t*10*drive,vib=drive*Math.sin(t*43)*.35;X.translate(0,vib);
  panel(-39,-53,78,49,'#647774','#2b4147',4);panel(-34,-45,48,30,'#1b3037','#12252c',2);
  for(let i=0;i<4;i++){const y=-37+Math.sin(a+i*1.57)*3;X.strokeStyle='#71817b';X.lineWidth=2;X.beginPath();X.moveTo(-27+i*11,-22);X.lineTo(-27+i*11,y);X.stroke();panel(-31+i*11,y-7,8,9,'#c0c7b2','#687f7d',1);X.fillStyle='#182d33';X.fillRect(-30+i*11,y-4,6,1)}
  X.fillStyle='#12252c';X.beginPath();X.arc(25,-28,15,0,7);X.fill();wheel(25,-28,12,a,'#a2b2a6');X.fillStyle='#2c4146';X.beginPath();X.arc(25,-28,4,0,7);X.fill();
  X.strokeStyle='#91a299';X.lineWidth=2.5;X.beginPath();X.moveTo(-30,-53);X.lineTo(-30,-65);X.lineTo(-13,-65);X.moveTo(38,-26);X.lineTo(51,-26);X.stroke();
  panel(-40,-8,81,8,'#8b805c','#474d43',1);X.fillStyle='#253a3e';for(let i=0;i<9;i++)X.fillRect(-37+i*9,-7,4,5);machineGauge(-17,-51,drive,'#b4d4aa');machineLamp(6,-48,live,damage,t);machineWear(d,t,-18,-34);
 }else{
  const small=!!d.small,cy=small?-48:-24,r=small?9:13,wet=(d.serve||[]).some(i=>S.rs[i].w>.01),spin=live?t*(wet?10:2.5)*e:0;
  panel(-16,cy-18,32,36,'#6b8183','#304a54',4);X.strokeStyle='#728f8e';X.lineWidth=5;X.beginPath();X.moveTo(-16,cy);X.lineTo(-23,cy);X.lineTo(-23,cy+19);X.moveTo(16,cy);X.lineTo(23,cy);X.lineTo(23,cy-18);X.stroke();
  X.fillStyle='#152f39';X.beginPath();X.arc(0,cy,r+2,0,7);X.fill();wheel(0,cy,r,spin,'#9bbdb3');X.fillStyle='#13282e';X.beginPath();X.arc(0,cy,3,0,7);X.fill();
  if(live&&wet){X.strokeStyle='#83d7dc';X.lineWidth=1.5;X.setLineDash([3,5]);X.lineDashOffset=-t*18;X.beginPath();X.moveTo(-23,cy+18);X.lineTo(-23,cy);X.lineTo(-16,cy);X.moveTo(16,cy);X.lineTo(23,cy);X.lineTo(23,cy-18);X.stroke();X.setLineDash([])}
  machineLamp(-10,cy-12,live,damage,t);machineGauge(-8,cy+12,live?(wet?.9:.15):0,'#87c4cb');for(const x of [-12,12])bolt(x,cy+15);machineWear(d,t,9,cy-6);
 }X.restore();return true}
// терминал управления орудием: корпус — расписная модель шкафа, экран — схема лодки с прицелом; снизу лоток для ящиков снарядов
function ammoTray(n,items,x,y,w){const h=13;X.fillStyle=lg(0,y-h,0,y,'#4a4232','#2a2418');rr(x,y-h,w,h,2);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();
 const cw=(w-4)/n;for(let i=0;i<n;i++){const cx=x+2+i*cw;X.fillStyle='rgba(0,0,0,.45)';X.fillRect(cx+1,y-h+3,cw-2,h-5);if(items[i]){X.fillStyle=lg(0,y-h-2,0,y-2,'#9a8846','#5a4c20');rr(cx+1.5,y-h-1,cw-3,h-2,1.5);X.fill();X.strokeStyle='#1a160c';X.lineWidth=.8;X.stroke();
  X.fillStyle='#e0b840';const nr=Math.max(2,Math.floor((cw-5)/3.4));for(let q=0;q<nr;q++){X.beginPath();X.roundRect(cx+3+q*(cw-6)/nr,y-h-5,(cw-6)/nr-1,5,[1.5,1.5,0,0]);X.fill()}
  X.fillStyle='#211c10';X.fillRect(cx+3,y-h+4,cw-6,1.6)}else{X.strokeStyle='rgba(224,184,64,.35)';X.setLineDash([2,2]);X.strokeRect(cx+2,y-h+2,cw-4,h-6);X.setLineDash([])}}
 X.fillStyle='#e0b840';X.font='600 4px Inter';X.textAlign='center';X.fillText('СНАРЯДЫ',x+w/2,y-1.2);X.textAlign='start'}
function gunTerm(d,t,on){const tu=S.turs[d.ti],im=PAINTED.images.cabinet,ratio=im.naturalHeight/im.naturalWidth,w=34,h=w*ratio,top=-22-h;
 // подставка-лоток: на неё ставятся ящики снарядов
 X.fillStyle='#2c3438';X.fillRect(-23,-22,46,3);X.fillRect(-23,-19,3,19);X.fillRect(20,-19,3,19);
 X.drawImage(im,-w/2,top,w,h);const sx=-w*.29,sy=top+h*.153,sw=w*.59,sh=h*.347;X.save();X.beginPath();X.rect(sx,sy,sw,sh);X.clip();X.fillStyle=on?'#041a12':'#0a0d0c';X.fillRect(sx,sy,sw,sh);
 if(on&&tu){const cx=sx+sw/2,cy=sy+sh/2,sc=sw*.5/(HB.hx*2),col='#6effb0';X.globalAlpha=.25;X.strokeStyle=col;X.lineWidth=.3;for(let g=1;g<4;g++){X.beginPath();X.moveTo(sx+sw*g/4,sy);X.lineTo(sx+sw*g/4,sy+sh);X.moveTo(sx,sy+sh*g/4);X.lineTo(sx+sw,sy+sh*g/4);X.stroke()}X.globalAlpha=1;
  // силуэт лодки (в рамке экрана лодка всегда ровная)
  const ox=cx-HB.cx*sc,oy=cy-HB.cy*sc;X.strokeStyle='rgba(110,255,176,.8)';X.lineWidth=.6;X.beginPath();X.roundRect(ox+(HB.cx-HB.hx)*sc,oy+(HB.cy-HB.hy)*sc,HB.hx*2*sc,HB.hy*2*sc,HB.r*sc);X.stroke();
  X.strokeStyle='rgba(110,255,176,.25)';X.beginPath();X.moveTo(ox+(HB.cx-HB.hx)*sc+2,oy+GH*T*.5*sc);X.lineTo(ox+(HB.cx+HB.hx)*sc-2,oy+GH*T*.5*sc);X.stroke();
  // цели — красные точки (в системе координат лодки), за краем экрана — у края
  X.fillStyle='#ff4a4a';for(const m of S.mons){if(m.dead)continue;const[lx,ly]=W2L(m.x,m.y);let px=cx+(lx-HB.cx)*sc,py=cy+(ly-HB.cy)*sc;const edge=px<sx+1.5||px>sx+sw-1.5||py<sy+1.5||py>sy+sh-1.5;if(edge&&hyp(lx-HB.cx,ly-HB.cy)>4000)continue;px=clamp(px,sx+1.5,sx+sw-1.5);py=clamp(py,sy+1.5,sy+sh-1.5);X.globalAlpha=(edge?.45:.75)+.25*Math.sin(t*6+m.x);X.beginPath();X.arc(px,py,m.t==='levi'?1.8:1.1,0,7);X.fill()}X.globalAlpha=1;
  // это орудие — зелёная точка и сектор прицела
  const gx=ox+tu.lx*sc,gy=oy+tu.ly*sc;X.fillStyle='rgba(110,255,176,.12)';X.beginPath();X.moveTo(gx,gy);X.arc(gx,gy,sw*.45,tu.c-tu.hw,tu.c+tu.hw);X.fill();
  X.strokeStyle='#ffb84a';X.lineWidth=.5;X.beginPath();X.moveTo(gx,gy);X.lineTo(gx+Math.cos(tu.a)*sw*.45,gy+Math.sin(tu.a)*sw*.45);X.stroke();
  const ax=gx+Math.cos(tu.a)*sw*.38,ay=gy+Math.sin(tu.a)*sw*.38;X.beginPath();X.arc(ax,ay,1.6,0,7);X.moveTo(ax-2.6,ay);X.lineTo(ax+2.6,ay);X.moveTo(ax,ay-2.6);X.lineTo(ax,ay+2.6);X.stroke();
  X.fillStyle=col;X.shadowColor=col;X.shadowBlur=4;X.beginPath();X.arc(gx,gy,1.5+.4*Math.sin(t*5),0,7);X.fill();X.shadowBlur=0;
  X.fillStyle='#ffb84a';X.fillRect(sx+1,sy+sh-2,(sw-2)*clamp(tu.ch,0,1),1);
  X.fillStyle='rgba(110,255,176,.05)';for(let y=sy;y<sy+sh;y+=1.2)X.fillRect(sx,y,sw,.4)}
 X.restore();
 // табличка: какое орудие
 X.fillStyle='#1a1e1c';X.fillRect(-w*.2,top+h*.575,w*.4,h*.05);X.fillStyle=on?'#ffb84a':'#665';X.font='700 3.6px Inter';X.textAlign='center';X.fillText(['ВЕРХ','НИЗ','НОС','КОРМА'][d.ti]||'',0,top+h*.618);X.textAlign='start';
 still('tray|'+d.cont.n+'|'+Array.from({length:d.cont.n},(_,i)=>d.cont.items[i]?1:0),-22,-20,44,22,()=>ammoTray(d.cont.n,d.cont.items,-20,0,40))}
const LOCKER_PALETTES={
 1:['#a2aeae','#536267','#6aa19d'],
 16:['#959d82','#546052','#c4aa65'],
 17:['#9b9a89','#555b52','#bb9a6d'],
 18:['#899ba6','#465864','#82a9ba'],
 19:['#a9a69c','#605c56','#c9b49b'],
 20:['#9d9b76','#555a44','#d1ac53']
};
function lockerArt(d){
 const colors=LOCKER_PALETTES[d.r]||LOCKER_PALETTES[1],mark=colors[2];
 const bay=d.r===20&&d.px>55*T?2:1;
 X.fillStyle='rgba(5,12,15,.6)';rr(-14,-47,29,47,3);X.fill();
 X.fillStyle=lg(-13,0,13,0,'#768386','#3c4b4e','#253237');rr(-13,-47,26,46,3);X.fill();
 X.fillStyle='#171f23';rr(-11.5,-44,23,40,1.8);X.fill();
 for(const side of [-1,1]){
  const x=side<0?-10.5:.65;
  X.fillStyle=lg(x,0,x+10,0,colors[0],colors[1]);rr(x,-43,9.9,38,1.2);X.fill();
  X.fillStyle='rgba(228,239,221,.24)';X.fillRect(x+1,-42,7.5,.8);
  X.fillStyle='#273739';
  for(let i=0;i<3;i++)X.fillRect(x+2,-36+i*2.5,5.8,1);
  X.fillStyle='#1a262a';X.fillRect(x+1,-23,8,14);
  X.fillStyle=colors[1];X.fillRect(x+2,-22,6,12);
  X.fillStyle='#202b2d';X.fillRect(side<0?-3.7:1.4,-25,2.5,8);
  X.fillStyle='#c2ad83';X.fillRect(side<0?-3.1:2,-24.5,1.45,5.7);
  X.fillStyle='#38484a';for(const y of [-39,-13])X.fillRect(side<0?-12:10,y,2.5,3.2);
 }
 X.fillStyle=mark;X.fillRect(-8.5,-30.2,5.4,1.9);X.fillRect(3.2,-30.2,5.4,1.9);
 X.fillStyle='#192222';X.fillRect(-10,-4,20,2);
 X.fillStyle='#10181b';X.fillRect(-11,-2,4,2);X.fillRect(7,-2,4,2);
 X.fillStyle='#c5c0a8';X.font='700 4px Inter';X.fillText(String(d.r+1).padStart(2,'0')+'·'+bay,-8.5,-37.5);
}
function trashArt(cont){
 const items=cont.items,n=items.length;
 X.fillStyle='rgba(5,11,13,.6)';X.beginPath();X.ellipse(1,-1,16,2.5,0,0,7);X.fill();
 X.beginPath();X.moveTo(-13,-29);X.lineTo(13,-29);X.lineTo(10,-4);
 X.quadraticCurveTo(9,-1,6,-1);X.lineTo(-6,-1);X.quadraticCurveTo(-10,-1,-10,-4);X.closePath();
 X.fillStyle=lg(-13,0,13,0,'#263c33','#6d8b67','#435a49','#1d302c');
 X.fill();X.strokeStyle=OL;X.lineWidth=1.1;X.stroke();
 X.fillStyle='#20342a';rr(-8.5,-22,17,14,2);X.fill();
 X.fillStyle='#c8cfad';
 X.fillRect(-2.5,-19.5,5,1);
 X.fillRect(-1.1,-21,2.2,1);
 X.fillRect(-2,-18,4,4.6);
 X.fillStyle='#26382d';X.fillRect(-.8,-17.7,.55,3.3);X.fillRect(.45,-17.7,.55,3.3);
 X.fillStyle='#cad0af';X.font='700 4px Inter';X.textAlign='center';X.fillText(n>=cont.n?'ПОЛОН':'УТИЛЬ',0,-9);
 X.fillStyle='#141e20';X.fillRect(-5,-3,10,2);
 X.fillStyle='#a89d6d';X.fillRect(-2.5,-3.3,5,1.3);
 X.fillStyle='#172521';rr(-13.5,-32,27,4,1.4);X.fill();
 for(let i=0;i<Math.min(3,n);i++){
  X.save();X.translate(-8+i*7,-32+(i%2)*1.7);X.rotate(-.38+i*.35);
  X.drawImage(ICON[items[i].k],-4.8,-5,9.6,9.6);X.restore();
 }
 X.save();X.translate(-13,-31);X.rotate(n?-.52:0);
 X.fillStyle=lg(0,-5,0,1,'#a3ab84','#5e755b','#2c4438');rr(0,-4,27,4.8,1.5);X.fill();X.stroke();
 X.fillStyle='#293830';X.fillRect(18,-6,5,2.2);
 X.restore();
}
// Хват и рабочий конец в пикселях исходного WebP (128×128).
let GUNSIDE=1;
const TOOL_GRIP={weld:[38,17,117,23],wrench:[87,88,19,19],screw:[92,92,9,9]};
function paintedToolInHand(it,angle){
 const grip=TOOL_GRIP[it.k];
 if(grip&&paintedReady('item_'+it.k)){
  const [x,y,tx,ty]=grip,dx=tx-x,dy=ty-y;
  // Точка действия экипажа расположена в 12 пикселях от ладони.
  const scale=12/Math.hypot(dx,dy);
  X.rotate(Math.PI/2-angle-Math.atan2(dy,dx));
  X.scale(scale,scale);
  X.drawImage(PAINTED.images['item_'+it.k],-x,-y);
  return true
 }
 if(it.k==='ext')return shipFixture(X,'extinguisher-bottle',-5,-4,10,19);
 if(it.k==='fuel')return drawBattery(-4,-4,8,16,it.v);
 return false;
}
function drawBattery(x,y,w,h,charge){
 if(!shipFixture(X,'battery-cartridge',x,y,w,h))return false;
 const cells=clamp(charge/20,0,5);
 for(let i=0;i<5;i++){
  const left=x+w*.3,top=y+h*(.72-i*.105),width=w*.4,height=h*.076;
  X.fillStyle='#344840';X.fillRect(left,top,width,height);
  X.fillStyle=cells===5?'#8aefab':'#e7c56d';
  const lit=clamp(cells-i,0,1)*height;
  if(lit>0)X.fillRect(left,top+height-lit,width,lit);
 }
 return true;
}
function paintedUtility(d,t,on){
 if(d.k==='fridge'&&shipFixture(X,'fridge',-15,-64,30,64)){
  const items=d.cont.items;
  X.fillStyle=on?'#b8eac8':'#78918f';X.fillRect(-6.2,-55.8,2.4,1.4);
  X.font='700 4.6px Inter';X.textAlign='center';X.fillStyle='#152d37';
  X.fillText(on?'+4°':'—',-.8,-29.4);
  for(let i=0;i<Math.min(4,items.length);i++){
   X.drawImage(ICON[items[i].k],-6.5+i*2.9,-28.8,2.9,2.9);
  }
  return true;
 }
 if(d.k==='stove'&&shipFixture(X,'stove',-15,-43,30,43)){
  const hot=d.job&&on;
  if(hot){
   X.fillStyle=lg(0,-17,0,-8,'#522b19',`rgba(242,130,52,${.42+Math.sin(t*8)*.10})`);
   rr(-8,-16.3,16,7.5,1);X.fill();
  }
  X.fillStyle=hot?'#f4ae6f':on?'#7bd3a2':'#645047';
  X.fillRect(7.4,-24.3,2.7,1.3);
  return true;
 }
 if(d.k==='charger'&&shipFixture(X,'charger',-15,-40,30,40)){
  let ready=0;
  for(let i=0;i<4;i++){
   const it=d.cont.items[i];
   if(!it)continue;
   if(it.v>=100)ready++;
   const x=-11.3+i*6.15;
   if(!drawBattery(x,-30.5,4.8,17,it.v)){
    X.fillStyle='#4a5450';X.fillRect(x,-29,4.8,14);
    const h=12*clamp(it.v/100,0,1);
    X.fillStyle=it.v>=100?'#83d6a0':'#d5bb62';X.fillRect(x+1.2,-16-h,2.4,h);
   }
  }
  X.font='700 3.2px Inter';X.textAlign='center';
  X.fillStyle=on?'#b2edc9':'#839891';X.fillText(ready+'/4',0,-6.6);
  return true;
 }
 return false;
}
function helmScreen(t,on){crt(-22,-66,44,30,on,'#03241a',()=>{const cx=-12,cy=-51;X.strokeStyle='rgba(110,255,176,.5)';X.lineWidth=.8;X.beginPath();X.arc(cx,cy,12,0,7);X.stroke();const a=t*2;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*12,cy+Math.sin(a)*12);X.stroke();X.fillStyle='#6effb0';for(const m of S.mons){const dx=(m.x-S.sub.x-SCX)/220,dy=(m.y-S.sub.y-SCY)/220;if(hyp(dx,dy)<12)X.fillRect(cx+dx-1,cy+dy-1,2,2)}
   X.strokeStyle='#ffb84a';X.beginPath();for(let i=0;i<20;i++){const xx=2+i,yy=-51+Math.sin(t*2+i*.5)*4*(.4+Math.abs(S.sub.thr));i?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke();X.fillStyle='#6effb0';X.font='6px Inter';X.fillText(Math.round(S.sub.depth)+'м',2,-41)});}
function devArt(d,t,on,e){if(typeof broDev==='function'&&broDev(d,t,on,e))return true;if(paintedEngineRoomMachine(d,t,on,e))return true;if(paintedEquipment(d,t,on,e))return true;if(typeof paintedFurniture==='function'&&paintedFurniture(d,t,on))return true;const k=d.k;if((typeof paintedMachine==='function'&&paintedMachine(d,t,on,e))||machineryArt(d,t,on,e)||paintedUtility(d,t,on))return true;
 if(k==='purif'){const C=d.cont.items,f=C.find(q=>q.k==='filter'||q.k==='filtd'),nw=C.reduce((a,q)=>a+(q.k==='water'?q.n:0),0),wk=d.work&&e>0;
  // трубы к потолку и к борту
  X.strokeStyle='#5f7c86';X.lineWidth=3;X.beginPath();X.moveTo(-6,-88);X.lineTo(-6,-96);X.moveTo(8,-80);X.lineTo(8,-96);X.stroke();
  // корпус на стене
  panel(-16,-88,32,40,'#6f8c96','#3a4c54',4);bolt(-13,-85);bolt(13,-85);bolt(-13,-51);bolt(13,-51);
  // прозрачный бак с водой
  X.fillStyle='#0b1a22';rr(-12,-84,11,30,3);X.fill();const lv=clamp(nw/8,0,1);X.fillStyle='rgba(90,176,224,.75)';X.fillRect(-11,-55-27*lv,9,27*lv);if(wk){X.fillStyle='rgba(220,245,255,.8)';for(let i=0;i<3;i++){const ph=(t*.9+i*.33)%1;X.beginPath();X.arc(-6.5+Math.sin(i*2+t*3),-56-ph*26*Math.max(.2,lv),.9,0,7);X.fill()}}
  X.strokeStyle='rgba(200,230,240,.5)';X.lineWidth=.8;X.strokeRect(-11.5,-83.5,10,29);
  // картридж фильтра
  const cl=!f||f.k==='filtd';X.fillStyle=cl?'#6a6254':'#e6dcc0';rr(2,-82,10,22,2);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.fillStyle=cl?'#3a362c':'#8a8264';for(let i=0;i<4;i++)X.fillRect(3,-78+i*4.5,8,1.4);
  X.fillStyle='#0b1418';X.fillRect(2,-57,10,4);X.fillStyle=f&&f.k==='filter'?(f.v>25?'#6effb0':'#ffb84a'):'#ff4a4a';X.fillRect(3,-56,8*(f&&f.k==='filter'?f.v/100:1),2);
  // кран и полка с бутылками
  X.fillStyle='#9aaab0';X.fillRect(-4,-48,8,3);X.fillRect(-1.5,-46,3,4);if(wk&&d.pt>26){X.fillStyle='rgba(120,200,240,.8)';X.fillRect(-.6,-42,1.2,6)}
  // тумба на полу: опреснитель стоит на ней, а не висит в воздухе
  panel(-17,-33,34,33,'#55707a','#2e3e44',3);X.fillStyle='#24323a';X.fillRect(-14,-29,28,1.5);X.fillStyle='#8a9aa0';X.fillRect(-2,-22,4,2);X.fillStyle='#1a2428';X.fillRect(-15,-3,30,3);
  X.fillStyle='#4a5a62';X.fillRect(-18,-36,36,2.5);X.fillStyle='#2c3438';X.fillRect(-16,-34,2,5);X.fillRect(14,-34,2,5);
  for(let i=0;i<Math.min(4,nw);i++){const bx=-15+i*8;X.drawImage(ICON.water,bx-1,-50,10,14)}
  X.fillStyle=on?'#5ab0e0':'#333';X.font='700 4px Inter';X.textAlign='center';X.fillText('H₂O',-6.5,-86.2+30);X.textAlign='start';
  machineLamp(12,-86,on,0,t);return true}
 if(k==='chest'){// ящик: металлический короб с крышкой и ремнями
  const n=d.cont.items.length,op=S.con===d;X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-15,-1,30,2);
  X.fillStyle=lg(0,-20,0,0,'#7a6a4e','#4a3e2c');rr(-14,-19,28,19,2);X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();
  X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-14,-11,28,1.5);X.fillStyle='#2e2a22';X.fillRect(-8,-19,3,19);X.fillRect(5,-19,3,19);X.fillStyle='#c8a050';X.fillRect(-1.5,-15,3,4);
  X.save();X.translate(-14,-19);X.rotate(op?-.5:0);X.fillStyle=lg(0,-4,0,0,'#8a7a5c','#5a4c36');X.fillRect(0,-4,28,4);X.strokeStyle=OL;X.lineWidth=1;X.strokeRect(0,-4,28,4);X.restore();
  if(op)for(let i=0;i<Math.min(3,n);i++)X.drawImage(ICON[d.cont.items[i].k],-10+i*7,-26,8,8);return true}
 if(k==='medkit'){// аптечка: белая коробка на стене с красным крестом
  X.fillStyle='#3a4a52';X.fillRect(-9,-58,2,4);X.fillRect(7,-58,2,4);X.fillStyle=lg(0,-56,0,-36,'#f4f8f8','#c4cfd2');rr(-11,-56,22,20,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();
  X.fillStyle='#d8343e';X.fillRect(-2,-52,4,12);X.fillRect(-6,-48,12,4);X.fillStyle='rgba(0,0,0,.25)';X.fillRect(-11,-39,22,1);
  const n=d.cont.items.length;X.fillStyle=n?'#6effb0':'#ff6a4a';X.fillRect(7,-54,2,2);return true}
 if(k==='trash'){trashArt(d.cont);return true}
 if(k==='magazine'){panel(-26,-66,52,66,'#5a5a48','#2e2e24',4);X.fillStyle='#14191c';X.fillRect(-20,-60,40,44);const n=magRounds();for(let i=0;i<Math.min(10,d.cont.items.length);i++)X.drawImage(ICON.ammo,-20+(i%2)*20,-60+(i/2|0)*8.8,20,10);
  X.fillStyle='#e0a940';X.font='700 7px Inter';X.textAlign='center';X.fillText(n+' сн.',0,-8);X.textAlign='start';X.strokeStyle='#6a6a58';X.lineWidth=5;X.beginPath();X.moveTo(0,-66);X.lineTo(0,-84);X.lineTo(-40,-84);X.stroke();return true}
 if(k==='firectl'){panel(-22,-30,44,30,'#4a4e5a','#262a32');crt(-20,-66,40,30,on,'#1a0a04',()=>{X.strokeStyle='#ff8a3a';X.lineWidth=.8;S.turs.forEach((tu,i)=>{const cx=-12+(i%2)*22,cy=-58+(i/2|0)*14;X.beginPath();X.arc(cx,cy,5,0,7);X.stroke();X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(tu.a)*5,cy+Math.sin(tu.a)*5);X.stroke()})});
  for(let i=0;i<4;i++){X.fillStyle=S.turs[i]&&S.turs[i].man?'#6effb0':'#433';X.fillRect(-16+i*9,-24,5,4)}return true}
 if(k==='nav'){panel(-24,-30,48,30,'#56666e','#2c3a40');X.fillStyle='#222a2e';X.fillRect(-20,-26,40,8);for(let i=0;i<6;i++){X.fillStyle=on?['#6effb0','#ffb84a','#ff6b6b'][i%3]:'#333';X.fillRect(-18+i*6,-24,3,3)}
  X.fillStyle='#3a464c';X.fillRect(-3,-36,6,6);helmScreen(t,on);
  X.strokeStyle='#5a6a70';X.lineWidth=2;X.beginPath();X.moveTo(14,-30);X.lineTo(17,-38);X.stroke();X.fillStyle='#c33';X.beginPath();X.arc(17,-39,2.2,0,7);X.fill();return true}
 if(k==='turret'&&typeof paintedReady==='function'&&paintedReady('cabinet')){gunTerm(d,t,on);return true}
 if(k==='turret'){const tu=S.turs[d.ti];panel(-20,-28,40,28,'#4e5c50','#2a342c');crt(-16,-60,32,24,on,'#2a1a04',()=>{X.strokeStyle='#ffb84a';X.lineWidth=1;X.beginPath();X.arc(0,-48,6,0,7);X.moveTo(-10,-48);X.lineTo(10,-48);X.moveTo(0,-58);X.lineTo(0,-38);X.stroke();X.fillStyle='#ffb84a';X.fillRect(-14,-40,28*tu.ch,2)});
  X.fillStyle='#222';X.fillRect(-2,-30,4,-0);X.strokeStyle='#333';X.lineWidth=3;X.beginPath();X.moveTo(8,-28);X.lineTo(10,-36);X.stroke();X.fillStyle='#c33';X.beginPath();X.arc(10,-37,2.4,0,7);X.fill();
  X.fillStyle='#3a2a20';X.fillRect(-24,-14,8,14);X.fillRect(-26,-18,12,4);d.cont.items.forEach((it,i)=>X.drawImage(ICON.ammo,-17+i*11,-12,11,11));return true}
 if(k==='reactor'){const h=clamp((S.sub.temp-40)/120,0,1),glow=S.sub.out>1;panel(-34,-70,68,70,'#7a8486','#3e484c',6);X.fillStyle='#9a9a8a';X.fillRect(-34,-70,68,6);for(let i=-30;i<34;i+=10){bolt(i,-67);bolt(i,-3)}
  X.fillStyle='#14191c';rr(-18,-60,36,42,12);X.fill();const col=`rgb(${60+h*195|0},${210-h*150|0},${140-h*110|0})`;X.fillStyle=col;X.globalAlpha=glow?.85+.15*Math.sin(t*6):.25;X.shadowColor=col;X.shadowBlur=glow?20:0;rr(-14,-56,28,34,10);X.fill();X.shadowBlur=0;X.globalAlpha=1;
  for(let i=0;i<4;i++){const it=d.cont.items[i],v=it?it.v/100:0;X.fillStyle='#222';X.fillRect(-11+i*6.5,-54,4,30);X.fillStyle=it?(it.v>0?'#9aff7a':'#555'):'#111';X.fillRect(-11+i*6.5,-54+30*(1-v),4,30*v)}
  X.fillStyle='#e0c020';X.beginPath();X.moveTo(0,-12);X.lineTo(6,-4);X.lineTo(-6,-4);X.fill();X.fillStyle='#111';X.font='700 6px Inter';X.textAlign='center';X.fillText('!',0,-5);X.textAlign='start';
  X.strokeStyle='#8a6a3a';X.lineWidth=5;X.beginPath();X.moveTo(34,-50);X.lineTo(44,-50);X.lineTo(44,-80);X.moveTo(-34,-30);X.lineTo(-44,-30);X.lineTo(-44,-80);X.stroke();
  crt(20,-62,12,10,true,h>.6?'#3a0a0a':'#0a2a1a',()=>{X.fillStyle=h>.6?'#ff6b6b':'#6effb0';X.font='6px Inter';X.fillText(Math.round(S.sub.temp),21,-54)});return true}
 if(k==='engine'){const ea=t*9*Math.abs(S.sub.thr)*e;panel(-38,-50,76,50,'#7a6a52','#3e3226',6);X.fillStyle='#2a2018';X.fillRect(-32,-44,44,24);
  for(let i=0;i<4;i++){const py=-38+Math.sin(ea+i*1.6)*4;X.fillStyle='#8a969c';X.fillRect(-30+i*11,py,8,10);X.fillStyle='#5a6266';X.fillRect(-27+i*11,py+10,2,8)}
  X.fillStyle='#1a1a1a';X.beginPath();X.arc(24,-28,15,0,7);X.fill();wheel(24,-28,13,ea,'#9aa8ae');X.fillStyle='#e0a940';for(let i=0;i<9;i++)X.fillRect(-38+i*8.5,-5,5,5);
  X.strokeStyle='#5a5a5a';X.lineWidth=4;X.beginPath();X.moveTo(-24,-50);X.lineTo(-24,-66);X.lineTo(-10,-66);X.stroke();if(e>0&&Math.abs(S.sub.thr)>.1&&Math.random()<.2)S.pl.push({x:d.px-10,y:d.py-68,vx:rnd(-5,5),vy:-rnd(10,20),l:1.2,c:'rgba(80,80,80,.4)',s:4,smoke:1});
  X.fillStyle='#4a4a4a';X.fillRect(38,-30,40,5);return true}
 if(k==='o2'){X.fillStyle=lg(-16,0,16,0,'#3a6a8a','#7ab0d0','#2a5a7a');rr(-16,-62,32,62,12);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();X.fillStyle='#1a2a30';X.beginPath();X.arc(0,-40,10,0,7);X.fill();
  const fa=on&&d.on?t*14:0;X.strokeStyle='#cfe';X.lineWidth=2;for(let i=0;i<3;i++){const a=fa+i*2.09;X.beginPath();X.moveTo(0,-40);X.lineTo(Math.cos(a)*8,-40+Math.sin(a)*8);X.stroke()}
  X.fillStyle='#fff';X.font='700 9px Inter';X.textAlign='center';X.fillText('O₂',0,-14);X.textAlign='start';X.fillStyle=on&&d.on&&Math.sin(t*4)>0?'#6effb0':'#234';X.fillRect(-3,-58,6,4);X.strokeStyle='#5a7480';X.lineWidth=4;X.beginPath();X.moveTo(0,-62);X.lineTo(0,-72);X.stroke();return true}
 if(k==='rack'){// стенд скафандров: рама, крюки, висят до 5 скафандров (вид сбоку, внахлёст)
  X.fillStyle='#2e3a40';X.fillRect(-19,-70,3,70);X.fillRect(16,-70,3,70);X.fillStyle=lg(0,-72,0,-66,'#9aa8ae','#56666c');X.fillRect(-20,-72,40,5);X.strokeStyle=OL;X.lineWidth=1.2;X.strokeRect(-20,-72,40,5);
  X.fillStyle='#3a464c';X.fillRect(-20,-3,40,3);const n=d.cont.items.length;
  for(let i=0;i<5;i++){const sx=-13+i*6.5;X.strokeStyle='#c8a040';X.lineWidth=1.4;X.beginPath();X.moveTo(sx,-67);X.lineTo(sx,-63);X.arc(sx+1.5,-63,1.5,Math.PI,0,true);X.stroke()}
  for(let i=n-1;i>=0;i--){const it=d.cont.items[i],sx=-13+i*6.5,sw=Math.sin(t*1.3+i*1.7)*.6;X.save();X.translate(sx,-62);X.rotate(sw*.03);
   const arm=it.arm||it.hv;X.fillStyle=it.hv?lg(-7,0,7,0,'#8a9098','#3c4249'):arm?lg(-7,0,7,0,'#5a6448','#2e3424'):lg(-7,0,7,0,'#e08848','#9a4a1a');X.beginPath();X.roundRect(-6,8,12,26,4);X.fill();X.strokeStyle=OL;X.lineWidth=1.2;X.stroke();
   X.fillStyle=arm?'#3a4230':'#7a3a14';X.fillRect(-5,34,4,18);X.fillRect(1,34,4,18);X.strokeRect(-5,34,4,18);X.strokeRect(1,34,4,18);X.fillStyle='#333';X.fillRect(-5.5,50,5,4);X.fillRect(.5,50,5,4);
   const hg=X.createRadialGradient(-1,1,1,0,3,7);hg.addColorStop(0,'#f4f8f8');hg.addColorStop(1,'#8a9aa0');X.fillStyle=hg;X.beginPath();X.arc(0,3,6.5,0,7);X.fill();X.stroke();X.fillStyle='rgba(40,70,90,.75)';X.beginPath();X.arc(2,3,3.2,0,7);X.fill();
   X.fillStyle=it.tank?'#6a7a80':'#3a2a2a';X.fillRect(-7.5,10,3,14);X.fillStyle='#ffe9a0';X.fillRect(4,-1,2.4,2);X.restore()}
  X.fillStyle='#14232a';X.fillRect(-9,-80,18,7);X.fillStyle='#e0a940';X.font='700 5px Inter';X.textAlign='center';X.fillText('СКАФ '+n+'/5',0,-74.6);X.textAlign='start';return true}
 if(k==='dive'){// шкаф водолаза: остеклённый, видно реальное снаряжение; табличка со шлемом
  X.fillStyle=lg(-13,0,13,0,'#5d7a84','#33494f');rr(-13,-54,26,54,2);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  X.fillStyle='#16242a';rr(-10,-51,20,7,1.5);X.fill();X.fillStyle='#d9b45a';X.beginPath();X.arc(-7,-47.5,2.3,0,7);X.fill();X.fillStyle='#24404c';X.beginPath();X.arc(-6.6,-47.5,1.1,0,7);X.fill();
  X.fillStyle='#d9b45a';X.font='700 3px Inter';X.textAlign='center';X.fillText('ВОДОЛАЗ',2.5,-46.4);X.textAlign='start';
  X.fillStyle='#0c181c';rr(-10,-41,20,27,1.5);X.fill();const C=d.cont.items;
  for(let i=0;i<Math.min(6,C.length);i++){const im=ICON[C[i].k];if(im)X.drawImage(im,-9+(i%2)*9.5,-40+(i/2|0)*8.6,8,8)}
  X.fillStyle='rgba(200,240,255,.13)';X.beginPath();X.moveTo(-10,-41);X.lineTo(-3,-41);X.lineTo(-10,-30);X.fill();X.strokeStyle='#9fb4ba';X.lineWidth=1;rr(-10,-41,20,27,1.5);X.stroke();
  X.fillStyle='#e0a940';X.fillRect(10.5,-32,1.6,8);X.fillStyle='#1d2b30';X.fillRect(-13,-12,26,2.2);
  X.fillStyle='#e0a940';for(let i=0;i<4;i++)X.fillRect(-13+i*7,-12,3.5,2.2);
  X.fillStyle=lg(0,-9,0,-2,'#4c656c','#2c3c42');rr(-10,-9,20,7,1);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.fillStyle='#9fb4ba';X.fillRect(-3,-6.2,6,1.4);return true}
 if(k==='cargo'){
  if(!interiorCase(X,'cargo',-20,-31,40,23))crate(X,-20,-8,40,23,'#596965');
  X.fillStyle='#13252b';rr(-13,-23,26,9,1.5);X.fill();
  X.fillStyle=d.cont.items.length?'#d8e5ca':'#b9baa3';
  X.font='700 5.5px Inter';X.textAlign='center';
  X.fillText('ГРУЗ '+d.cont.items.length+'/'+d.cont.n,0,-16.4);
  return true;
 }
 if(k==='locker'){lockerArt(d);return true}
 if(k==='med'){X.fillStyle='#e8eef0';rr(-15,-60,30,46,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();X.fillStyle='rgba(160,220,240,.35)';rr(-12,-56,24,30,2);X.fill();
  for(let i=0;i<Math.min(6,d.cont.items.length);i++)X.drawImage(ICON[d.cont.items[i].k],-11+(i%3)*8,-54+(i/3|0)*13,9,9);X.fillStyle='#e03a4a';X.fillRect(-2,-22,4,7);X.fillRect(-5,-20,10,3);return true}
 if(k==='bat'){X.fillStyle='#2a3036';rr(-15,-52,30,52,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();for(let i=0;i<5;i++){const lit=d.charge>(4-i)*20;X.fillStyle=lit?'#4aa83a':'#1a2a20';X.fillRect(-11,-47+i*9,22,6);if(lit){X.fillStyle='rgba(180,255,150,.4)';X.fillRect(-11,-47+i*9,22,1.5)}}
  X.fillStyle='#c33';X.fillRect(-9,-56,5,4);X.fillStyle='#333';X.fillRect(4,-56,5,4);return true}
 if(k==='airlock'){panel(-14,-60,28,34,'#56666e','#2c3a40');crt(-10,-56,20,16,on,'#03241a',()=>{X.fillStyle='#4fd1c5';X.fillRect(-8,-44,16*(S.rs[lockOf(d).r].w/ROOMS[lockOf(d).r].vol),3);X.fillStyle=lockOf(d).od.open?'#ff6b6b':'#6effb0';X.font='5px Inter';X.fillText(lockOf(d).od.open?'ОТКР':'ЗАКР',-8,-48)});
  X.fillStyle=d.drain?'#4fd1c5':'#334';X.beginPath();X.arc(-6,-34,3,0,7);X.fill();X.fillStyle=lockOf(d).od.open?'#ff3030':'#334';X.beginPath();X.arc(6,-34,3,0,7);X.fill();return true}
 if(k==='charger'){X.fillStyle=lg(-15,0,15,0,'#4a565c','#2a3236');rr(-15,-40,30,40,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  for(let i=0;i<4;i++){const it=d.cont.items[i],bx=-12+i*6.2;X.fillStyle='#14191c';X.fillRect(bx,-34,5,20);if(it){X.fillStyle='#3a4448';X.fillRect(bx+.5,-33,4,18);X.fillStyle=it.v>=99?'#6effb0':on?`rgba(255,220,90,${.6+.4*Math.sin(t*4+i)})`:'#5a5a2a';X.fillRect(bx+.5,-15-17*it.v/100,4,17*it.v/100)}}
  X.fillStyle=on?'#6effb0':'#433';X.fillRect(-3,-9,6,3);X.fillStyle='#e0a940';X.font='700 5px Inter';X.textAlign='center';X.fillText('ЗАРЯД',0,-36);X.textAlign='start';return true}
 // пульты кодом: навигация, орудие, управление огнём
 if(k==='nav'){X.fillStyle=lg(0,-14,0,0,'#4a565c','#262e32');X.beginPath();X.moveTo(-30,0);X.lineTo(-26,-16);X.lineTo(26,-16);X.lineTo(30,0);X.closePath();X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  panel(-28,-52,56,36,'#56666e','#2c3a40',4);
  crt(-25,-49,30,28,on,'#021c14',()=>{const cx=-10,cy=-35,r=12;X.strokeStyle='rgba(110,255,176,.35)';X.lineWidth=.6;X.beginPath();X.arc(cx,cy,r,0,7);X.arc(cx,cy,r/2,0,7);X.stroke();const a=t*1.6;X.strokeStyle='rgba(110,255,176,.9)';X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);X.stroke();
   if(S.sonP){const sc=r/2600,ccx=S.sub.x+SCX,ccy=S.sub.y+SCY;for(let i=Math.max(0,S.sonP.length-160);i<S.sonP.length;i+=2){const q=S.sonP[i];if(S.t-q.t>4)continue;const px=cx+(q.x-ccx)*sc,py=cy+(q.y-ccy)*sc;if(hyp(px-cx,py-cy)>r)continue;X.fillStyle=q.k==='rock'?'rgba(110,255,176,.8)':'rgb('+(SONC[q.k]||'255,184,74')+')';X.fillRect(px-.6,py-.6,1.3,1.3)}}});
  crt(8,-49,17,13,on,'#1a1206',()=>{X.fillStyle='#ffd98a';X.font='700 5px Inter';X.fillText(Math.round(S.sub.depth||2600)+'м',9,-41)});
  crt(8,-33,17,10,on,'#06141a',()=>{X.fillStyle='#4fd1c5';X.fillRect(9,-29,15*clamp(Math.abs(S.sub.thr),0,1),2);X.fillStyle='#9ad';X.fillRect(15+S.sub.p*20,-32,2,6)});
  for(let i=0;i<4;i++){X.fillStyle=on&&Math.sin(t*3+i)>.3?['#6effb0','#ffd36b','#ff6b6b','#4fd1c5'][i]:'#233';X.beginPath();X.arc(-22+i*6,-10,1.6,0,7);X.fill()}
  X.strokeStyle='#8a9aa0';X.lineWidth=2.5;X.lineCap='round';X.beginPath();X.moveTo(14,-12);X.lineTo(14+S.sub.thr*6,-22);X.moveTo(22,-12);X.lineTo(22,-20-S.sub.dvy*4);X.stroke();X.fillStyle='#c83a2a';X.beginPath();X.arc(14+S.sub.thr*6,-22,2.2,0,7);X.arc(22,-20-S.sub.dvy*4,2.2,0,7);X.fill();return true}
 if(k==='turret'){const tu=S.turs[d.ti];X.fillStyle='#2a3236';X.fillRect(-4,-10,8,10);X.fillStyle=lg(0,-22,0,-10,'#4a565c','#2c3438');rr(-14,-24,28,14,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.3;X.stroke();
  panel(-16,-50,32,26,'#56666e','#2c3a40',4);crt(-13,-47,26,18,on,'#140806',()=>{const cx=0,cy=-38;X.strokeStyle='rgba(255,120,80,.4)';X.lineWidth=.6;X.beginPath();X.arc(cx,cy,7,0,7);X.moveTo(cx-11,cy);X.lineTo(cx+11,cy);X.moveTo(cx,cy-8);X.lineTo(cx,cy+8);X.stroke();
   if(tu){const a=tu.a;X.strokeStyle='#ff9a6a';X.lineWidth=1.2;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*9,cy+Math.sin(a)*9);X.stroke();X.fillStyle=tu.ch>=1?'#6effb0':'#ffb84a';X.fillRect(-12,-31,24*clamp(tu.ch,0,1),2)}});
  if(tu){const n=Math.min(10,Math.round(turRounds?turRounds(tu)/2:0));for(let i=0;i<5;i++){X.fillStyle=i<n/2?'#e0b840':'#2a2a22';X.fillRect(-12+i*5,-22,3,5)}}
  X.strokeStyle='#1a1e20';X.lineWidth=3;X.beginPath();X.moveTo(8,-16);X.lineTo(11,-22);X.stroke();X.fillStyle='#c83a2a';X.beginPath();X.arc(11,-23,2.2,0,7);X.fill();return true}
 if(k==='firectl'){panel(-22,-46,44,40,'#4a4e5a','#262a32',4);crt(-19,-43,38,24,on,'#1a0a04',()=>{S.turs.forEach((tu,i)=>{const cx=-10+(i%2)*20,cy=-36+(i/2|0)*11;X.strokeStyle=tu.man?'#6effb0':'rgba(255,138,58,.7)';X.lineWidth=.8;X.beginPath();X.arc(cx,cy,4,0,7);X.stroke();X.fillStyle=tu.ch>=1?'#6effb0':'#ff8a3a';X.fillRect(cx-4,cy+5,8*clamp(tu.ch,0,1),1.5)})});
  for(let i=0;i<4;i++){X.fillStyle=on&&S.turs[i]&&S.turs[i].man?'#6effb0':'#2a2a22';X.beginPath();X.arc(-15+i*10,-13,2.2,0,7);X.fill()}return true}
 if(k==='stove'){X.fillStyle=lg(-14,0,14,0,'#5a6266','#2e3438');rr(-14,-30,28,30,3);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();X.fillStyle='#1a1e20';X.fillRect(-11,-26,22,4);
  const hot=d.job&&on;X.fillStyle=hot?`rgba(255,${120+Math.sin(t*9)*40|0},40,.9)`:'#3a2a2a';X.beginPath();X.ellipse(-5,-31,5,1.6,0,0,7);X.ellipse(6,-31,5,1.6,0,0,7);X.fill();
  X.fillStyle='#8a9498';X.beginPath();X.roundRect(-10,-42,13,11,2);X.fill();X.stroke();X.fillStyle='#2a2e30';X.fillRect(-12,-43,17,2);X.fillStyle='#14191c';rr(-9,-18,18,13,2);X.fill();X.fillStyle=hot?'rgba(255,140,40,.6)':'rgba(255,255,255,.06)';rr(-7,-16,14,9,2);X.fill();
  X.fillStyle=on?'#6effb0':'#433';X.fillRect(9,-25,3,3);return true}
 if(k==='fridge'){const n=d.cont.items.reduce((a,q)=>a+(q.n||1),0);X.fillStyle=lg(-15,0,15,0,'#dfe6e8','#9aa6aa');rr(-15,-64,30,64,4);X.fill();X.strokeStyle=OL;X.lineWidth=1.5;X.stroke();
  X.strokeStyle='rgba(0,0,0,.35)';X.lineWidth=1;X.beginPath();X.moveTo(-15,-40);X.lineTo(15,-40);X.stroke();X.fillStyle='#5a666a';X.fillRect(9,-60,2.5,14);X.fillRect(9,-36,2.5,20);
  X.fillStyle='#0b1418';rr(-11,-60,16,9,2);X.fill();X.fillStyle=n?'#6effb0':'#ff6b6b';X.font='700 6px Inter';X.textAlign='center';X.fillText(n?'+4°':'ПУСТ',-3,-53);X.textAlign='start';
  X.fillStyle='rgba(120,200,255,.25)';rr(-11,-34,16,14,2);X.fill();for(let i=0;i<Math.min(4,d.cont.items.length);i++)X.drawImage(ICON[d.cont.items[i].k],-11+(i%2)*8,-34+(i/2|0)*7,8,7);
  X.fillStyle='rgba(0,0,0,.35)';X.fillRect(-13,-4,26,3);return true}
 return false}
/* v195: неподвижные двери, люки и проёмы — готовые картинки. Раньше каждый болт, полоска и обод штурвала рисовались
   заново: около 700 операций за кадр из 1900. Движущиеся створки рисуются по-прежнему. Картинка в полтора раза чётче экрана. */
const STILL=new Map(),STLAST=new Map(),STLN={f:-1,n:0};
function still(key,x,y,w,h,f){const m=X.getTransform(),s=Math.min(4,Math.ceil(Math.hypot(m.a,m.b)*1.5*4)/4),key0=key,keep0=X;key+='|'+s;
 let c=STILL.get(key);
 // v202: пока камера наезжает, старая картинка годится ещё на пару кадров. Новых — не больше трёх за кадр, иначе отплытие дёргается
 if(!c&&GLX&&keep0===GLX){const o=STLAST.get(key0);if(GLX.frame!==STLN.f){STLN.f=GLX.frame;STLN.n=0}if(o&&STLN.n>=3){X.drawImage(o.c,x,y,o.c.width/o.s,o.c.height/o.s);return}if(o)STLN.n++}
 if(!c){if(STILL.size>240){let n=60;for(const k of STILL.keys()){STILL.delete(k);if(!--n)break}if(STLAST.size>400)STLAST.clear()}c=document.createElement('canvas');c.width=Math.ceil(w*s);c.height=Math.ceil(h*s);const keep=X;X=c.getContext('2d');X.scale(s,s);X.translate(-x,-y);try{f()}finally{X=keep}STILL.set(key,c);STLAST.set(key0,{c,s})}
 X.drawImage(c,x,y,c.width/s,c.height/s)}
function drawDoorV(d,x,y,hh){
 if(d.oa===0||d.oa===1)still('d|'+[d.oa,hh,d.oa?0:d.i||0,d.win?1:0,d.outer?1:0,d.tank?1:0,CMP.doors],x-2,y-2,28,hh+4,()=>doorArt(d,x,y,hh));
 else doorArt(d,x,y,hh)}
function doorArt(d,x,y,hh){
 const dh=hh*(1-d.oa),sy=y+dh-hh,w=14;
 X.save();
 X.fillStyle=lg(x,0,x+24,0,'#28363c','#708081','#273339');rr(x+1,y,22,hh,2);X.fill();
 X.fillStyle='#101c22';X.fillRect(x+5,y,w,hh);
 X.fillStyle='#303e42';X.fillRect(x+6,y+hh-3,w-2,3);
 X.fillStyle='#a3a79a';X.fillRect(x+6,y+hh-2,w-2,1);
 for(const dx of [3,20]){
  X.fillStyle='#92a1a0';X.fillRect(x+dx,y+2,1,hh-4);
  for(let k=7;k<hh-3;k+=15)bolt(x+dx+.5,y+k);
 }
 if(dh>0){
  X.save();X.beginPath();X.rect(x+5,y,w,dh);X.clip();
  if(typeof broDoorLeaf==='function'&&broDoorLeaf(x,sy,hh)){X.restore();X.restore();return}
  X.fillStyle=lg(x+5,0,x+19,0,d.tank?'#606551':'#556965',d.outer?'#c7a56a':'#9eaca4','#485a58');X.fillRect(x+5,sy,w,hh);
  X.fillStyle='#26312f';X.fillRect(x+5,sy,1.5,hh);X.fillRect(x+17.5,sy,1.5,hh);
  X.fillStyle='rgba(231,239,218,.24)';X.fillRect(x+7,sy+2,1,hh-4);
  for(const f of [.29,.72]){
   const yy=sy+hh*f;
   X.fillStyle='#4d5a55';X.fillRect(x+6.5,yy,11,2);
   X.fillStyle='#b5bca7';X.fillRect(x+6.5,yy,11,.7);
  }
  X.fillStyle='#2d3939';X.fillRect(x+6,sy+hh-6,12,6);
  X.fillStyle='#c4a259';for(let i=0;i<3;i++)X.fillRect(x+7+4*i,sy+hh-4,2,2);
  if(d.win){
   const w0=sy+hh-DWIN[0],w1=sy+hh-DWIN[1];
   X.fillStyle='#182a30';rr(x+6.5,w0-1,11,w1-w0+2,2);X.fill();
   X.fillStyle=lg(x+7,w0,x+18,w1,'rgba(150,225,255,.58)','rgba(60,110,140,.25)');rr(x+8,w0,8,w1-w0,1);X.fill();
   X.strokeStyle='rgba(240,255,255,.55)';X.lineWidth=.8;X.beginPath();X.moveTo(x+9,w1-3);X.lineTo(x+13,w0+3);X.stroke();
  }else{
   X.fillStyle='#3d4840';rr(x+8,sy+10,8,9,1.5);X.fill();
   X.fillStyle='#bd9d5b';X.fillRect(x+10,sy+13,4,2);
  }
  wheel(x+12,sy+hh*.55,5.5,d.oa*7+(d.i||0),'#d0b060');
  X.restore();
 }
 X.fillStyle='#263237';rr(x+1,y,22,4,1.3);X.fill();
 X.fillStyle='#9aa699';X.fillRect(x+3,y+1,18,.8);
 X.restore();
}
// стыковочные люки лодки: верхний — потолок Коридора, нижний — пол Трюма (оба на лестничной шахте LX)
function drawDockHatches(){const dm=S.docked&&ST?ST.dm:null;let L=[[LX,0,-9,dm==='top',0],[LX,13*T,GH*T,dm==='bottom',1]];
 if(S.shape){const g=dhGeo(ROOMS,shipD());L=g?[[g.x,g.y,g.s<0?g.y-9:g.y+T,dm===(g.s<0?'top':'bottom'),g.s>0]]:[]}
 for(const[hx,y,cy,on,lo]of L){
  X.fillStyle='#2a3236';X.fillRect(hx-22,cy,44,9);X.fillStyle='#e0a940';for(let k=0;k<5;k++)X.fillRect(hx-20+k*9,cy+(lo?6:0),5,3);X.strokeStyle=OL;X.lineWidth=1.2;X.strokeRect(hx-22,cy,44,9);bolt(hx-18,cy+4.5);bolt(hx+18,cy+4.5);
  drawHatch({oa:on?.95:0},hx-T/2,y);X.fillStyle=on?'#6effb0':'#d08020';X.fillRect(hx+T/2+4,y+(lo?2:16),3,3)}}
// люк в перекрытии: закрыт — крышка со штурвалом; открывается — крышка уезжает в паз перекрытия,
// в проёме видно шахту и продолжение лестницы
function hatchLadder(x,y){const cx=x+T/2,L=(typeof S!=='undefined'&&S&&S.lads)||[{x:LX,y0:T,y1:(GH-1)*T},{x:LX2,y0:T,y1:(GH-1)*T}];
 for(const l of L)if(Math.abs(l.x-cx)<T*.6&&l.y0<=y+T&&l.y1>=y)return l;
 return{x:cx,y0:y-T*4,y1:y+T*5}}
function drawHatch(d,x,y){
 const o=d.broken?1:clamp(d.oa||0,0,1);
 if(o===0||o===1||o===.95){const l=o?hatchLadder(x,y):null;still('h|'+[o,d.broken?1:0,CMP.doors,l?[l.x-x,l.y0-y,Math.min(l.y1-y,T*2)]:''],x-5,y-2,T+12,T+4,()=>hatchArt(d,x,y))}
 else hatchArt(d,x,y)}
function hatchArt(d,x,y){
 const o=d.broken?1:clamp(d.oa||0,0,1),gw=T*o;
 X.save();
 if(o>0){// проём: пустота шахты сквозь перекрытие
  X.save();X.beginPath();X.rect(x,y,gw,T);X.clip();
  X.fillStyle=lg(0,y,0,y+T,'#1a2428','#2c393e','#1a2428');X.fillRect(x,y,T,T);
  X.fillStyle=lg(x,0,x+T,0,'rgba(0,0,0,.45)','rgba(0,0,0,0)','rgba(0,0,0,.45)');X.fillRect(x,y,T,T);
  const l=hatchLadder(x,y);drawLadder(X,l.x,l.y0,l.y1);
  X.restore();
 }
 // кромки проёма: срез перекрытия, жёлто-чёрная окантовка
 X.fillStyle='#161d20';X.fillRect(x-1,y,2.5,T);X.fillRect(x+T-1.5,y,2.5,T);
 for(const yy of [y,y+T-3]){X.fillStyle='#1a1f22';X.fillRect(x-3,yy,T+6,3);for(let k=0;k<T+6;k+=6){X.fillStyle='#d9a630';X.fillRect(x-3+k,yy,3,3)}}
 if(d.broken){X.fillStyle='#a65e32';X.fillRect(x+1,y+3,3,6);X.fillRect(x+T-4,y+T-10,3,6)}
 else{// крышка: уезжает вправо, в паз
  X.save();X.beginPath();X.rect(x,y,T,T);X.clip();
  const px=x+gw;
  if(o<1&&typeof broHatchLid==='function'&&broHatchLid(px,y));else if(o<1){X.fillStyle=lg(0,y+3,0,y+T-3,'#c2b180','#86764c','#4c4736');X.fillRect(px,y+3,T,T-6);X.strokeStyle='#312d23';X.lineWidth=1;X.strokeRect(px+.5,y+3.5,T-1,T-7);
   X.fillStyle='#dfc58b';X.fillRect(px+2,y+5,T-4,1);X.fillStyle='#473b2b';X.fillRect(px+1,y+T-6,T-2,1.5);
   X.save();X.translate(px+T/2,y+T/2);X.scale(1,.62);wheel(0,0,5,o*7,'#d2b77e');X.restore()}
  if(o>0){X.fillStyle='rgba(0,0,0,.55)';X.fillRect(px-2,y+3,2,T-6)}
  X.restore();
  // паз в перекрытии справа, куда прячется крышка
  X.fillStyle='#0d1417';X.fillRect(x+T,y+T/2-1.5,5,3);
 }
 X.restore();
}

/* ----- декор биомов ----- */
const BIOME_PROPS={
 shelf:[['kelp',135,[133,.29]],['reef',72,[102,.32]]],
 ice:[['ice-spires',115,[145,.39]],['ice-slab',74,[115,.30]]],
 vent:[['vent-fissure',47,[95,.34]]],
 glow:[['glow-coral',151,[170,.68]],['glow-colony',92,[133,.58]]],
 abyss:[['abyss-rock',126,[110,.22]],['abyss-ribs',108,[126,.25]]]
};
const BIOME_SEABED={
 shelf:[['broken-beacon',46],['old-anchor',60]],
 ice:[['glass-sponges',55]],
 vent:[['broken-pipe',49]],
 glow:[['glowing-mineral-colony',62,[85,.28]]],
 abyss:[['basalt-arch',100],['old-anchor',56]]
};
const BIOME_ROOFS={
 shelf:['roof-cables'],
 ice:['roof-ice'],
 vent:['roof-mineral'],
 glow:['roof-coral','roof-polyps'],
 abyss:['roof-basalt','roof-cables','roof-polyps']
};
function eachBiomeProp(x0,x1,layer,visit){
 const step=layer?390:260;
 for(let i=Math.floor((x0-150)/step);i<=Math.ceil((x1+150)/step);i++){
  const seed=i*13.7+(layer?991:71),x=i*step+(srnd(seed)-.5)*step*.64;
  const worldX=layer?x*1.7+540:x,key=biomeKeyAt(worldX);
  if(key==='vent'&&!layer&&S.vents?.some(v=>Math.abs(v.x-x)<130))continue;
  const choices=BIOME_PROPS[key];
  const [name,base,light]=choices[Math.floor(srnd(seed+4.1)*choices.length)];
  const height=base*(.70+srnd(seed+11.4)*.62)*(layer?1.45:1);
  const flip=srnd(seed+2.4)<.5?-1:1;
  const floor=tAt(S.ter.F,worldX)+(layer?72-layer.oy:5-Math.sin(x*.023)*10);
  const seabed=BIOME_SEABED[key];
  const [prop,propHeight,propLight]=seabed[Math.floor(srnd(seed+61)*seabed.length)];
  if(srnd(seed+54)<.27&&paintedReady('world_'+prop))
   visit(prop,x,floor,propHeight*(layer?1.45:1),flip,false,propLight);
  else visit(name,x,floor,height,flip,false,light);
  const roofs=BIOME_ROOFS[key];
  const roofChance=key==='ice'||key==='abyss' ? .61 : .29;
  if(roofs&&srnd(seed+3.7)<roofChance){
   const roof=tAt(S.ter.C,worldX+(layer?56:33))-(layer?72+layer.oy:5);
   const choice=roofs[Math.floor(srnd(seed+23.1)*roofs.length)];
   const glow=choice==='roof-polyps'?[82,.32]:choice==='roof-ice'?[77,.25]:null;
   const height=Math.min(86,Math.max(28,base*.68))*(.79+srnd(seed+29)*.35);
   if(paintedReady('world_'+choice))visit(choice,x+33,roof,height,-flip,true,glow);
   else if(key==='ice'||key==='abyss')visit(key==='ice'?'ice-spires':'abyss-rock',x+33,roof,height,-flip,true,key==='ice'?[77,.25]:null);
  }
 }
}
function drawBiomeProps(x0,x1,layer=null){
 if(typeof seabedFlora==='function')seabedFlora(X,x0,x1,layer);
 eachBiomeProp(x0,x1,layer,(name,x,y,h,flip,top)=>{
  paintedWorldProp(X,name,x,y,h,{flip,top,alpha:layer ? .32 : 1});
 });
}
function bioLights(g,x0,x1){
 evLights(g);
 eachBiomeProp(x0,x1,null,(name,x,y,h,flip,top,light)=>{
  if(light&&paintedReady('world_'+name))lamp(g,x,y+(top?1:-1)*h*.58,light[0],light[1]);
 });
}

/* ----- эффекты состояния игрока на экране ----- */
let fxHp=100,fxFlash=0,fxBeat=0;
function screenFX(t){const p=S.P;if(!p)return;X.setTransform(dpr,0,0,dpr,0,0);if(p.out&&!p.dead){const tv=p.suit&&p.suit.tank?p.suit.tank.v:0,[ax,ay]=L2W(...lockAnc(p).slice(0,2)),[px,py]=L2W(p.x,p.y-22),dist=Math.round(hyp(px-ax,py-ay)/16),txt=`🤿 Баллон ${Math.round(tv)}% · до шлюза ${dist} м · трос ${Math.round(hyp(px-ax,py-ay)/TETHER*100)}%`;
  X.font='700 13px Inter';X.textAlign='center';const w=X.measureText(txt).width+24;X.fillStyle=tv<25?`rgba(120,20,20,${.75+.2*Math.sin(t*6)})`:'rgba(0,20,26,.78)';rr(W/2-w/2,H-236,w,24,10);X.fill();X.fillStyle=tv<25?'#ffd0d0':'#bff4ff';X.fillText(txt,W/2,H-219);X.textAlign='start';
  const sx=(ax-cam.x)*cam.z+W/2,sy=(ay-cam.y)*cam.z+H/2;if(sx<30||sx>W-30||sy<90||sy>H-150){const a=Math.atan2(sy-H/2,sx-W/2),k=Math.min((W/2-40)/Math.abs(Math.cos(a)||1e-6),(H/2-90)/Math.abs(Math.sin(a)||1e-6)),ex=W/2+Math.cos(a)*k,ey=H/2+Math.sin(a)*k;X.save();X.translate(ex,ey);X.fillStyle='rgba(0,0,0,.6)';X.beginPath();X.arc(0,0,16,0,7);X.fill();X.strokeStyle='#e0b030';X.lineWidth=2;X.stroke();X.rotate(a);X.fillStyle='#e0b030';X.beginPath();X.moveTo(25,0);X.lineTo(16,-6);X.lineTo(16,6);X.fill();X.rotate(-a);X.font='12px sans-serif';X.textAlign='center';X.fillText('⚓',0,4);X.restore()}
  if(tv<25&&tv>0){S._tb=(S._tb||0)-.016;if(S._tb<=0){S._tb=tv<10?.5:1;if(typeof tone==='function')tone('square',880,860,.08,.12)}}}
if(!S.gun&&!S.helm&&!S.view&&!p.dead)edgeArrows(t);
 if(p.hp<fxHp-2)fxFlash=Math.min(1,fxFlash+(fxHp-p.hp)/18);fxHp=p.hp;fxFlash=Math.max(0,fxFlash-.03);
 const air=p.dead?0:clamp((80-p.ox)/75,0,1),hurtv=p.dead?0:clamp((55-p.hp)/55,0,1),bl=bleedSum(p)>0?.25:0,R=Math.max(W,H)*.75;
 if(air>0){const pulse=.85+.15*Math.sin(t*(3+air*4)),g=X.createRadialGradient(W/2,H/2,R*(.75-air*.55),W/2,H/2,R);g.addColorStop(0,'rgba(0,4,12,0)');g.addColorStop(1,`rgba(0,4,14,${Math.min(.97,air*1.05*pulse)})`);X.fillStyle=g;X.fillRect(0,0,W,H);
  X.fillStyle=`rgba(40,20,90,${air*.22})`;X.fillRect(0,0,W,H);if(air>.6){X.fillStyle=`rgba(0,0,0,${(air-.6)*1.3*(.8+.2*Math.sin(t*2))})`;X.fillRect(0,0,W,H)}}
 {const cold=p.dead?0:clamp(((p.aff&&p.aff.cold)||0)/100,0,1);if(cold>.12){const k=(cold-.12)/.88,g=X.createRadialGradient(W/2,H/2,R*(.85-k*.5),W/2,H/2,R*1.05);g.addColorStop(0,'rgba(200,240,255,0)');g.addColorStop(1,`rgba(215,245,255,${Math.min(.8,k*.85)})`);X.fillStyle=g;X.fillRect(0,0,W,H);
  X.fillStyle=`rgba(120,190,255,${k*.12})`;X.fillRect(0,0,W,H);X.strokeStyle=`rgba(240,252,255,${.35+k*.45})`;X.lineWidth=1.4;X.lineCap='round';
  for(let i=0;i<Math.round(6+k*18);i++){const side=i%4,u=srnd(i*7.3),L=(20+srnd(i*3.1)*60)*k;let x=side===0?u*W:side===1?W:side===2?u*W:0,y=side===0?0:side===1?u*H:side===2?H:u*H;const a=Math.atan2(H/2-y,W/2-x)+(srnd(i)-.5)*.9;
   X.beginPath();X.moveTo(x,y);const ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L;X.lineTo(ex,ey);for(const b of[-.7,.7]){X.moveTo(x+Math.cos(a)*L*.55,y+Math.sin(a)*L*.55);X.lineTo(x+Math.cos(a)*L*.55+Math.cos(a+b)*L*.3,y+Math.sin(a)*L*.55+Math.sin(a+b)*L*.3)}X.stroke()}
  if(cold>.5)shake=Math.max(shake,(cold-.5)*.08)}}
 const red=Math.max(hurtv*(.75+.25*Math.sin(t*(4+hurtv*5))),bl*(.6+.4*Math.sin(t*3)),fxFlash);
 if(bl>0&&!p.dead){X.fillStyle='rgba(150,0,10,.55)';for(let i=0;i<6;i++){const x=srnd(i*5.1)*W,len=((t*30+srnd(i)*200)%(H*.35));X.beginPath();X.ellipse(x,len*.5,3,len*.5+4,0,0,7);X.fill()}}
 if(red>0){const g=X.createRadialGradient(W/2,H/2,R*(.6-red*.3),W/2,H/2,R);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,`rgba(150,0,0,${Math.min(.85,red*.8)})`);X.fillStyle=g;X.fillRect(0,0,W,H);if(fxFlash>.05){X.fillStyle=`rgba(200,0,0,${fxFlash*.18})`;X.fillRect(0,0,W,H)}}
 if(!p.dead&&!p.uncon){let msg='';if(air>.15){const w=airWhy(p);msg='🫁 Задыхаешься'+(w?': '+w:'')}else if(hurtv>.3)msg=bleedSum(p)>0?'🩸 Кровотечение — перевяжи рану':'❤ Тяжело ранен — лечись';
  if(msg&&S.t%8<3){const parts=msg.split(': ');X.font='700 15px Oswald,Inter';X.textAlign='center';const y=H-118,lines=parts.length>1?[parts[0],parts.slice(1).join(': ')]:[msg];X.font='600 13px Inter';const w=Math.min(W-16,Math.max(...lines.map(l=>X.measureText(l).width))+28);X.fillStyle=`rgba(0,0,0,${.55+.2*Math.sin(t*5)})`;rr(W/2-w/2,y-20,w,lines.length*20+14,10);X.fill();X.fillStyle=air>.15?'#9ad8ff':'#ff8a8a';lines.forEach((l,i)=>{X.font=i?'600 13px Inter':'700 15px Oswald,Inter';X.fillText(l,W/2,y+i*20)});X.textAlign='start'}}
 if((air>.5||hurtv>.5)&&!p.dead){fxBeat-=.016;if(fxBeat<=0){fxBeat=Math.max(.45,1.1-Math.max(air,hurtv)*.6);if(typeof tone==='function'){tone('sine',58,40,.18,.35);tone('sine',52,38,.16,.25,.16)}}}}

function edgeArrows(t){const L=[],Z=cam.z,sc=(wx,wy)=>[(wx-cam.x)*Z+W/2,(wy-cam.y)*Z+H/2];
 for(const h of S.hull)if(h.leak>0&&h.room>=0&&!ROOMS[h.room].bal){const[wx,wy]=tileW(h);L.push([wx,wy,'#5ab8ff','💧'])}
 ROOMS.forEach((r,i)=>{if(S.rs[i].fire>.08){const[wx,wy]=L2W(r.cx,r.floor-20);L.push([wx,wy,'#ff8a3a','🔥'])}});
 for(const m of S.inside){const[wx,wy]=L2W(m.x,m.y);L.push([wx,wy,'#ff4040','☠'])}
 const[pxw,pyw]=L2W(p_x(),p_y());L.sort((a,b)=>hyp(a[0]-pxw,a[1]-pyw)-hyp(b[0]-pxw,b[1]-pyw));const seenDir=[];let n=0;
 for(const[wx,wy,col,ic]of L){if(n>=7)break;const[sx,sy]=sc(wx,wy);const m=36;if(sx>m&&sx<W-m&&sy>90&&sy<H-170)continue;
  const dx=sx-W/2,dy=sy-H/2,a=Math.atan2(dy,dx);if(seenDir.some(q=>Math.abs(Math.atan2(Math.sin(q-a),Math.cos(q-a)))<.18))continue;seenDir.push(a);n++;
  const k=Math.min((W/2-m)/Math.abs(Math.cos(a)||1e-6),(H/2-m-40)/Math.abs(Math.sin(a)||1e-6)),ex=W/2+Math.cos(a)*k,ey=H/2+Math.sin(a)*k,pul=.75+.25*Math.sin(t*6);
  X.save();X.translate(ex,ey);X.globalAlpha=pul;X.fillStyle='rgba(0,0,0,.6)';X.beginPath();X.arc(0,0,15,0,7);X.fill();X.strokeStyle=col;X.lineWidth=2;X.stroke();X.rotate(a);X.fillStyle=col;X.beginPath();X.moveTo(23,0);X.lineTo(15,-6);X.lineTo(15,6);X.fill();X.rotate(-a);X.font='13px sans-serif';X.textAlign='center';X.fillText(ic,0,5);X.restore()}}
const p_x=()=>S.P.x,p_y=()=>S.P.y-20;
