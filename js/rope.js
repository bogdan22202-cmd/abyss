'use strict';
/* ===== мягкие конечности тварей (щупальца) =====
   Цепочка точек (verlet) в мировых координатах: корень держится за тело, остальное
   тянется за ним, тонет, ложится на дно/потолок пещеры и обтекает корпус лодки.
   Только визуал: ИИ, урон и столкновения тварей не меняются. Состояние живёт
   на самой твари (или трупе) в поле ropes; сохранять его не нужно. */
function ropeHost(m){return m._src||m}
function ropeMake(x,y,n,seg,dx=0,dy=1){const p=[];for(let i=0;i<=n;i++)p.push({x:x+dx*i*seg,y:y+dy*i*seg,px:x+dx*i*seg,py:y+dy*i*seg});return{p,seg}}
// o: g — тяга вниз за кадр, drag — сохранение скорости, fx/fy — постоянный снос (течение от плывущего тела),
// wave {nx,ny,amp,ph} — бегущая волна поперёк, tip {x,y,k,pin} — конец тянется к точке (хват),
// world — касаться дна/потолка, hull — обтекать корпус лодки.
function ropeStep(r,ax,ay,o){
 const p=r.p,n=p.length-1;
 if(Math.hypot(p[0].x-ax,p[0].y-ay)>240){for(const q of p){q.x+=ax-p[0].x;q.y+=ay-p[0].y;q.px=q.x;q.py=q.y}}
 p[0].x=p[0].px=ax;p[0].y=p[0].py=ay;
 for(let i=1;i<=n;i++){const q=p[i],vx=(q.x-q.px)*o.drag,vy=(q.y-q.py)*o.drag;q.px=q.x;q.py=q.y;q.x+=vx+(o.fx||0)*i/n;q.y+=vy+(o.g||0)+(o.fy||0)*i/n;
  if(o.wave){const w=o.wave,s=Math.sin(w.ph-i*.9)*w.amp*i/n;q.x+=w.nx*s;q.y+=w.ny*s}}
 const tip=o.tip,tq=p[n];if(tip){tq.x+=(tip.x-tq.x)*tip.k;tq.y+=(tip.y-tq.y)*tip.k}
 for(let it=0;it<4;it++){
  for(let i=1;i<=n;i++){const A=p[i-1],B=p[i],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,k=(d-r.seg)/d;
   if(i===1){B.x-=dx*k;B.y-=dy*k}else{A.x+=dx*k*.5;A.y+=dy*k*.5;B.x-=dx*k*.5;B.y-=dy*k*.5}}
  if(tip&&tip.pin){tq.x=tip.x;tq.y=tip.y}
  for(let i=1;i<=n;i++){const q=p[i];
   if(o.world){const f=tAt(S.ter.F,q.x)-2;if(q.y>f){q.y=f;q.px+=(q.x-q.px)*.5}const c=tAt(S.ter.C,q.x)+2;if(q.y<c)q.y=c}
   if(o.hull&&!(tip&&tip.pin&&i===n))pushOut(q,3)}}
}
// Рисует сужающееся щупальце: толщина w0 у корня → w0*tipW на конце; dots — присоски снизу.
function ropeDraw(r,col,w0,tipW=.3,hi=null,dots=null,ol=null){
 const p=r.p,n=p.length-1;X.lineCap='round';X.lineJoin='round';
 // сглаженно: каждый кусок — от середины до середины звеньев с вершиной цепочки как контрольной точкой
 const mid=i=>i<=0?p[0]:i>=n?p[n]:{x:(p[i].x+p[i+1].x)/2,y:(p[i].y+p[i+1].y)/2};
 const pass=(c,add)=>{X.strokeStyle=c;for(let i=0;i<n;i++){const a=i?mid(i-1):p[0],b=mid(i);X.lineWidth=w0*(1-(1-tipW)*i/n)+add;X.beginPath();X.moveTo(a.x,a.y);if(i)X.quadraticCurveTo(p[i].x,p[i].y,b.x,b.y);else X.lineTo(b.x,b.y);X.stroke()}};
 if(ol)pass(ol,2);pass(col,0);
 if(hi){X.strokeStyle=hi;X.lineWidth=Math.max(.8,w0*.25);X.beginPath();X.moveTo(p[0].x,p[0].y);for(let i=1;i<n;i++)X.quadraticCurveTo(p[i].x,p[i].y,(p[i].x+p[i+1].x)/2,(p[i].y+p[i+1].y)/2);X.lineTo(p[n].x,p[n].y);X.stroke()}
 if(dots){X.fillStyle=dots;for(let i=2;i<n;i++){const A=p[i-1],B=p[i],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,w=w0*(1-(1-tipW)*i/n)*.45;X.beginPath();X.arc(B.x-dy/d*w,B.y+dx/d*w,Math.max(.7,w*.45),0,7);X.fill()}}
}
// Щупальца хвататель держит на лодке: концы на внешних плитах обшивки, по веерy от ближайшей.
function grabHoldPoints(m,k,reach){const out=[],hs=S.hull.filter(h=>h.nx||h.ny).map(h=>{const[wx,wy]=tileW(h);return{h,d:Math.hypot(wx-m.x,wy-m.y)}}).filter(q=>q.d<reach).sort((a,b)=>a.d-b.d);
 for(let i=0;i<k&&hs.length;i++)out.push(hs[Math.min(hs.length-1,Math.round(i*(hs.length-1)/Math.max(1,k-1)))].h);return out}
