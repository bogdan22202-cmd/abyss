'use strict';
/* ===== трупы тварей и обломки =====
   Убитая тварь не исчезает: тело тонет до дна без принудительного переворота.
   Мощный выстрел (урон ≥ GIB_DMG, сейчас — рельсотрон) разрывает тело на части:
   голова, клешни, челюсти, плавники, сегменты, щупальца. Части тоже тонут и лежат на дне. */
const GIB_DMG=80,MAXCORPSE=30,MAXGIB=90;
const GIBS={
 dart:['dhead','dtail','fin','fin','chunk'],
 spine:['shead','mand','mand','seg','seg','seg','chunk'],
 crawl:['shell','claw','claw','leg','leg','leg','chunk'],
 jelly:['bell','tent','tent','tent','goo','goo'],
 levi:['lhead','jaw','jaw','lfin','lfin','lfin','lseg','lseg','lseg','lseg','lseg','chunk','chunk','chunk']};

function makeCorpse(m,gib){
 if(!S.corpses)S.corpses=[];S.kills=(S.kills||0)+1;
 const ang=m.ang!==undefined?m.ang:(m.t==='jelly'?0:Math.atan2(m.vy||0,m.vx||1));
 if(gib)return gibBody(m.t,m.x,m.y,ang,m.vx||0,m.vy||0,m.seg,!!m.boss);
 S.corpses.push({ropes:m.ropes,t:m.t,x:m.x,y:m.y,ang,seg:m.seg.map(s=>({x:s.x,y:s.y})),vx:(m.vx||0)*.3,vy:(m.vy||0)*.3,
  hp:m.mhp*1.2,ph:m.ph||0,t0:rnd(0,9),roll:0,rest:0,big:!!m.boss,bl:2});
 if(S.corpses.length>MAXCORPSE)S.corpses.shift()}

function gibBody(t,x,y,ang,vx,vy,seg,big){
 if(!S.gibs)S.gibs=[];
 const sc=big?1.4:1,ks=GIBS[t]||['chunk','chunk'];
 ks.forEach((k,i)=>{let px=x,py=y;
  if((k==='lseg'||k==='seg')&&seg&&seg.length){const s=seg[Math.floor((i/ks.length)*seg.length)];px=s.x;py=s.y}
  const a=rnd(0,6.28),sp=rnd(40,160);
  S.gibs.push({loot:i%2===0&&!['goo','tent','leg'].includes(k),t,k,x:px+rnd(-8,8),y:py+rnd(-8,8),vx:vx*.3+Math.cos(a)*sp,vy:vy*.3+Math.sin(a)*sp,a:ang+rnd(-1,1),va:rnd(-3,3),s:sc*rnd(.9,1.1),rest:0})});
 burst(S.pw,x,y,'#6a1e2c',big?60:28,big?260:170);burst(S.pw,x,y,'#d8c9a8',big?20:8,120);
 while(S.gibs.length>MAXGIB)S.gibs.shift()}

function corpseR(t){return MT[t]?MT[t].r:14}

function pushFromSub(o,r){const[lx,ly]=W2L(o.x,o.y),d=sdSub(lx,ly);if(d>=r)return false;const cx=S.sub.x+SCX,cy=S.sub.y+SCY,dx=o.x-cx,dy=o.y-cy,q=hyp(dx,dy)||1;
 const ny=Math.abs(dy/q)>.25?Math.sign(dy):0,nx=ny?0:Math.sign(dx)||1;o.x+=nx*(r-d+1);o.y+=ny*(r-d+1);if(ny<0){o.vy=Math.min(o.vy||0,0);o.vx=(S.sub.vx||0)*.6;o.rest=0}return true}
function updCorpses(dt){
 if(!S.corpses)S.corpses=[];if(!S.gibs)S.gibs=[];updInC(dt);
 const cx=S.sub.x+SCX;
 for(const c of S.corpses){const r=corpseR(c.t);
  if(c.bl>0){c.bl-=dt;if(Math.random()<dt*6)S.pw.push({x:c.x+rnd(-r,r)*.5,y:c.y,vx:rnd(-10,10),vy:rnd(-14,-4),l:rnd(.6,1.2),c:'#5a1a26',s:3})}
  if(c.rest)restSlide(c,r*.55,dt);
  if(!c.rest){
   c.vy=Math.min(c.vy+(c.t==='jelly'?12:34)*dt,c.t==='jelly'?24:55);c.vx*=1-1.4*dt;
   c.x+=c.vx*dt;c.y+=c.vy*dt;
   const f=tAt(S.ter.F,c.x)-r*.55;if(c.y>=f){c.y=f;c.vx=0;c.vy=0;c.rest=1}
   const ce=tAt(S.ter.C,c.x)+r;if(c.y<ce)c.y=ce}
  pushFromSub(c,r*.8);for(const sg of c.seg)pushFromSub(sg,8);
  if(c.seg.length){// тело — цепочка: каждый сегмент тонет сам, связи держат длину, всё ложится на дно и на корпус
   const sp=c.t==='levi'?30:10,n=c.seg.length,pts=[c,...c.seg],rad=i=>i===0?r*.55:c.t==='levi'?Math.max(10,38*(1-(i-1)/n*.75))*.6:6;
   for(let i=1;i<pts.length;i++){const q=pts[i];if(q.y<tAt(S.ter.F,q.x)-rad(i)-1)q.y+=(c.t==='levi'?30:22)*dt}
   for(let it=0;it<3;it++){for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i],dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy)||1;if(d>sp||d<sp*.6){const k=(d-sp)/d*.5,wa=i===1&&c.rest?.25:.5,wb=1-wa;A.x+=dx*k*2*wa;A.y+=dy*k*2*wa;B.x-=dx*k*2*wb;B.y-=dy*k*2*wb}}
    for(let i=0;i<pts.length;i++){const q=pts[i],fl=tAt(S.ter.F,q.x)-rad(i);if(q.y>fl)q.y=fl;const ce=tAt(S.ter.C,q.x)+rad(i);if(q.y<ce)q.y=ce;if(i)pushFromSub(q,rad(i)+4)}}}}
 S.corpses=S.corpses.filter(c=>c.big||c.x>cx-4500);
 for(const g of S.gibs){if(g.rest){restSlide(g,5*g.s,dt);if(g.rest)continue}
  g.vy=Math.min(g.vy+60*dt,70);g.vx*=1-1.6*dt;g.va*=1-1.2*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.a+=g.va*dt;
  const f=tAt(S.ter.F,g.x)-5*g.s;if(g.y>=f){g.y=f;g.rest=1;g.va=0}
  const ce=tAt(S.ter.C,g.x)+6;if(g.y<ce){g.y=ce;g.vy=Math.abs(g.vy)*.3}}
 for(const g of S.gibs)pushFromSub(g,6);
 S.gibs=S.gibs.filter(g=>g.x>cx-4500)}

/* v147: лежащее тело снова падает, если опора ушла (лодка отплыла, рельеф ниже),
   и медленно сползает по крутому склону. Позу и лапы не трогаем — это рисунок. */
function restSlide(o,h,dt){const f=tAt(S.ter.F,o.x)-h;
 if(o.y<f-3){o.rest=0;o.vy=o.vy||0;return}
 const s=(tAt(S.ter.F,o.x+10)-tAt(S.ter.F,o.x-10))/20;
 if(Math.abs(s)>.45){o.x+=Math.sign(s)*Math.min(28,(Math.abs(s)-.45)*60)*dt;o.y=tAt(S.ter.F,o.x)-h}}
/* v147: тела убитых тварей внутри лодки падают на пол; в воде — медленно */
function updInC(dt){if(!S.inC)return;for(const c of S.inC){const R=ROOMS[c.room];if(!R)continue;
 const fl=R.floor;if(c.y>=fl){c.y=fl;c.vy=0;continue}
 const wet=c.y>surfAt(c.room,c.x);c.vy=Math.min((c.vy||0)+(wet?60:700)*dt,wet?40:500);c.y=Math.min(fl,c.y+c.vy*dt)}}

/* мощный выстрел попал в тело — рвём на части */
function corpseShot(s){
 if(!S.corpses||s.dmg<GIB_DMG)return;
 for(const c of S.corpses){if(s.l<=0)return;if(c.hit===s)continue;
  const pts=[c,...c.seg],r0=corpseR(c.t);let hit=false;
  for(let i=0;i<pts.length&&!hit;i++){const r=i?Math.max(8,r0*(1-i/pts.length)):r0;if(hyp(pts[i].x-s.x,pts[i].y-s.y)<r+5)hit=true}
  if(!hit)continue;c.hit=s;c.hp-=s.dmg;burst(S.pw,s.x,s.y,'#6a1e2c',12,140);
  if(c.hp<=0){c.dead=1;gibBody(c.t,c.x,c.y,c.ang,s.vx*.15,s.vy*.15,c.seg,c.big);sfx('thud')}
  if(s.pierce>0)s.pierce--;else s.l=0}
 S.corpses=S.corpses.filter(c=>!c.dead)}

function drawCorpses(t,vx0,vx1){
 if(!S.corpses)return;
 MDEAD=true;
 for(const c of S.corpses){if(c.x<vx0-400||c.x>vx1+400)continue;
  const m={t:c.t,x:c.x,y:c.y,ang:c.ang,seg:c.seg,flash:0,bite:0,ph:c.ph,st:'dead',hp:1,mhp:1,stun:0,zap:0,rest:c.rest,_src:c};
  X.save();X.globalAlpha=.82;X.translate(c.x,c.y);
  X.translate(-c.x,-c.y);
  drawMon(m,c.t0);X.restore()}
 MDEAD=false;
 if(S.gibs)for(const g of S.gibs)if(g.x>vx0-100&&g.x<vx1+100)drawGib(g);
 X.globalAlpha=1}

function drawGib(g){if(g.loot){const a=.35+.25*Math.sin(performance.now()/300+g.x);X.fillStyle=`rgba(255,200,240,${a})`;X.beginPath();X.arc(g.x,g.y,10*g.s,0,7);X.fill()}
 X.save();X.translate(g.x,g.y);X.rotate(g.a);X.scale(g.s,g.s);X.globalAlpha=.9;X.strokeStyle=OL;X.lineWidth=1.2;
 const meat='#6a2430',bone='#cfc2a2';
 const ell=(x,y,rx,ry,c)=>{X.fillStyle=c;X.beginPath();X.ellipse(x,y,rx,ry,0,0,7);X.fill();X.stroke()};
 const wound=(x,y,r)=>{X.fillStyle=meat;X.beginPath();X.ellipse(x,y,r*.45,r,0,0,7);X.fill()};
 switch(g.k){
  case'dhead':X.fillStyle='#2c3e4a';X.beginPath();X.moveTo(20,0);X.lineTo(-6,-7);X.lineTo(-8,7);X.closePath();X.fill();X.stroke();wound(-7,0,6);break;
  case'dtail':X.fillStyle='#22323c';X.beginPath();X.moveTo(6,-4);X.lineTo(-8,-2);X.lineTo(-16,-10);X.lineTo(-12,0);X.lineTo(-16,10);X.lineTo(-8,2);X.lineTo(6,4);X.closePath();X.fill();X.stroke();wound(6,0,4);break;
  case'fin':X.fillStyle='#2a3a44';X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(6,-12,14,-14);X.lineTo(10,0);X.closePath();X.fill();X.stroke();break;
  case'shead':ell(0,0,11,8,'#3a2a48');X.strokeStyle='#cfc2a2';X.lineWidth=2;X.beginPath();X.moveTo(6,-3);X.lineTo(14,-1);X.stroke();wound(-9,0,5);break;
  case'mand':X.strokeStyle=bone;X.lineWidth=2.6;X.lineCap='round';X.beginPath();X.moveTo(-6,2);X.quadraticCurveTo(2,-6,8,0);X.stroke();break;
  case'seg':ell(0,0,7,6,'#2e1e3a');X.fillStyle='#5a3a6a';X.beginPath();X.moveTo(-4,-5);X.lineTo(0,-11);X.lineTo(4,-5);X.fill();break;
  case'shell':X.fillStyle='#6a4430';X.beginPath();X.ellipse(0,0,12,7,0,Math.PI,0);X.closePath();X.fill();X.stroke();X.strokeStyle='rgba(0,0,0,.4)';for(let k=0;k<3;k++){X.beginPath();X.arc(-6+k*6,0,6,-2.4,-.7);X.stroke()}break;
  case'claw':X.fillStyle='#8a6a52';X.beginPath();X.moveTo(-8,0);X.lineTo(4,-4);X.lineTo(10,-1);X.lineTo(4,0);X.lineTo(10,2);X.lineTo(4,4);X.closePath();X.fill();X.stroke();break;
  case'leg':X.strokeStyle='#2a1a12';X.lineWidth=2;X.lineCap='round';X.beginPath();X.moveTo(-5,0);X.lineTo(1,-3);X.lineTo(6,2);X.stroke();break;
  case'bell':X.fillStyle='rgba(120,190,220,.55)';X.beginPath();X.ellipse(0,0,14,9,0,Math.PI,0);X.quadraticCurveTo(0,5,-14,0);X.fill();break;
  case'tent':X.strokeStyle='rgba(120,200,230,.5)';X.lineWidth=1.6;X.beginPath();X.moveTo(0,0);for(let k=1;k<6;k++)X.lineTo(Math.sin(k)*3,k*5);X.stroke();break;
  case'goo':X.fillStyle='rgba(150,220,240,.35)';X.beginPath();X.arc(0,0,5,0,7);X.fill();break;
  case'lhead':ell(0,0,30,22,'#22303a');X.fillStyle=bone;for(let k=0;k<5;k++){X.beginPath();X.moveTo(18+k*2,-6+k*3);X.lineTo(28+k*2,-4+k*3);X.lineTo(20+k*2,-2+k*3);X.fill()}wound(-26,0,14);X.fillStyle='#3a1a1a';X.beginPath();X.arc(14,-10,4,0,7);X.fill();break;
  case'jaw':X.fillStyle=bone;X.beginPath();X.moveTo(-14,0);X.quadraticCurveTo(6,-4,20,-14);X.quadraticCurveTo(8,6,-14,8);X.closePath();X.fill();X.stroke();break;
  case'lfin':X.fillStyle='#152024';X.beginPath();X.moveTo(-10,4);X.lineTo(-2,-20);X.lineTo(10,4);X.closePath();X.fill();X.stroke();break;
  case'lseg':ell(0,0,20,17,'#1c282e');X.fillStyle='#34484f';X.beginPath();X.ellipse(-3,-6,15,8,0,Math.PI,0);X.fill();wound(-18,0,10);wound(18,0,10);break;
  default:X.fillStyle=meat;X.beginPath();X.moveTo(-6,-3);X.lineTo(2,-6);X.lineTo(7,-1);X.lineTo(3,5);X.lineTo(-5,4);X.closePath();X.fill();X.stroke();X.fillStyle=bone;X.fillRect(-2,-1,5,2)}
 X.restore()}
