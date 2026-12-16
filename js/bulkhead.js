/* v151: внутренние переборки и палубы ломаются.
   Клетка стены между двумя отсеками (grid 2, не дверь) получает урон от взрывов: баллона,
   мины внутри, реактора. Запись S.brk: {x,y,v,a,b,hp}. v — вертикальная переборка
   (a слева, b справа), иначе палуба (a сверху, b снизу). hp<100 — трещины; hp≤40 — пролом:
   через него идут вода, воздух, дым и огонь. hp=0 — большой пролом (v158): клетка больше не стена,
   сквозь неё проходят люди, твари, предметы и пули (S.brkP — набор открытых клеток, его читает solidIn).
   Человеку в рост нужны две выбитые клетки одна над другой; через палубу можно провалиться/спрыгнуть.
   Чинится сваркой, как корпус (и ботами — задачей «Варю переборку»). Балластные цистерны
   не трогаем: их стенки — часть балластной системы. Рисунок трещин — кодом; нарисованный
   пролом позже может сделать Codex. */
const BRK_HOLE=40;
function brkCells(){if(S._bwc)return S._bwc;const L=[],R=S.ra,G=S.grid,ok=i=>i>=0&&!ROOMS[i].bal;
 for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){if(G[y][x]!==2||S.da[y][x]>=0)continue;
  const l=R[y][x-1],r=R[y][x+1],u=R[y-1]&&R[y-1][x],d=R[y+1]&&R[y+1][x];
  if(ok(l)&&ok(r)&&l!==r)L.push({x,y,v:true,a:l,b:r});else if(ok(u)&&ok(d)&&u!==d)L.push({x,y,v:false,a:u,b:d})}
 return S._bwc=L}
function brkHit(w,dmg){if(dmg<=0)return;S.brk=S.brk||[];let q=S.brk.find(o=>o.x===w.x&&o.y===w.y);
 if(!q){q={x:w.x,y:w.y,v:w.v,a:w.a,b:w.b,hp:100};S.brk.push(q)}const was=q.hp;q.hp=Math.max(0,q.hp-dmg);
 if(was>0&&q.hp<=0){brkPass();if(brkWalk(q))radio(null,(q.v?'Переборка выбита насквозь — можно пролезть':'Палуба выбита — дыра в полу')+': «'+ROOMS[q.a].n+'» — «'+ROOMS[q.b].n+'»','brkw'+q.a+'_'+q.b,20)}
 if(was>BRK_HOLE&&q.hp<=BRK_HOLE){burst(S.pl,(q.x+.5)*T,(q.y+.5)*T,'#9a9a90',14,140);radio(null,(q.v?'Пробита переборка':'Пробита палуба')+': «'+ROOMS[q.a].n+'» — «'+ROOMS[q.b].n+'». Заварите!','brk'+q.a+'_'+q.b,20)}}
// взрыв в точке (x,y) лодки: r — радиус, k — сила у центра
function brkBlast(x,y,r,k){for(const w of brkCells()){const d=hyp((w.x+.5)*T-x,(w.y+.5)*T-y);if(d<r)brkHit(w,k*(1-d/r))}}
function brkOpen(q){return q.hp<=BRK_HOLE}
// пролом, через который проходит человек: палуба — сразу; переборка — если выбита и клетка над/под ней
function brkWalk(q){if(q.hp>0)return false;if(!q.v)return true;const P=S.brkP||new Set();return P.has((q.y-1)*GW+q.x)||P.has((q.y+1)*GW+q.x)}
function brkK(q){return q.hp<=0?1:.4+.6*(BRK_HOLE-q.hp)/BRK_HOLE}
function brkPass(){const P=new Set();for(const q of S.brk||[])if(q.hp<=0)P.add(q.y*GW+q.x);S.brkP=P}
// кто-то (человек, тварь) занимает клетку — заваривать нельзя, иначе застрянет в стене
function brkBusy(q){const x0=q.x*T,x1=x0+T,y0=q.y*T,y1=y0+T,in_=(L,R,U,D)=>R>x0&&L<x1&&D>y0&&U<y1;
 return S.crew.some(c=>!c.dead&&!c.out&&in_(c.x-7,c.x+7,c.y-38,c.y))||S.inside.some(m=>m.hp>0&&in_(m.x-8,m.x+8,m.y-14,m.y))}
function brkStep(dt){if(!S.brk||!S.brk.length){S.brkP=null;return}brkPass();
 for(const q of S.brk){if(!brkOpen(q))continue;const A=S.rs[q.a],B=S.rs[q.b],ra=ROOMS[q.a],rb=ROOMS[q.b],k=brkK(q);
  if(q.v){const dx=(q.x+.5)*T,hb=(q.y+1)*T,ea=Math.min(surfAt(q.a,dx),hb),eb=Math.min(surfAt(q.b,dx),hb);
   let m=(eb-ea)/T*1.2*k*dt*Math.min(ra.wd,rb.wd)/2;m=clamp(m,-B.w,A.w);if(m>0)m=Math.min(m,rb.vol-B.w);else m=Math.max(m,-(ra.vol-A.w));A.w-=m;B.w+=m;q.flow=m/dt;
   if(Math.abs(q.flow)>.05&&Math.random()<dt*10)S.pl.push({x:dx+Math.sign(m)*8,y:(q.y+.5)*T,vx:Math.sign(m)*rnd(60,120),vy:rnd(-10,20),l:.5,c:'#9ad8ff',s:2.2,g:1,drop:1})}
  else{const m=Math.min(A.w,rb.vol-B.w,2*k*dt);A.w-=m;B.w+=m;q.flow=m/dt;if(m>0&&Math.random()<dt*12)S.pl.push({x:(q.x+.5)*T+rnd(-6,6),y:(q.y+1)*T,vx:rnd(-10,10),vy:rnd(40,90),l:.5,c:'#9ad8ff',s:2.2,g:1,drop:1})}
  const va=AV(q.a),vb=AV(q.b),o=(A.o2-B.o2)*.3*k*dt*Math.min(va,vb);A.o2-=o/va;B.o2+=o/vb;
  const s=(A.smoke-B.smoke)*.25*k*dt;A.smoke-=s;B.smoke+=s;
  if(A.fire>.5&&B.o2>15){if(B.fire<=0)B.fx=(q.x+.5)*T;B.fire=Math.min(1,B.fire+.012*k*dt)}
  if(B.fire>.5&&A.o2>15){if(A.fire<=0)A.fx=(q.x+.5)*T;A.fire=Math.min(1,A.fire+.012*k*dt)}}}
// сварка: true — варили переборку (взяли действие на себя)
function brkWeld(c,it,dt){if(c.out||!S.brk||!S.brk.length)return false;let best=null,bd=c.aim?26:50;
 for(const q of S.brk){const qx=(q.x+.5)*T,qy=(q.y+.5)*T,bx=boxDist(c,qx,qy);if(bx>60)continue;const d=c.aim?hyp(qx-c.aim[0],qy-c.aim[1]):bx;if(d<bd){bd=d;best=q}}
 // бот с задачей на этот пролом дотягивается дальше: к переборке над дверью встаёт сбоку
 const tq=c.bot&&c.task&&S.brk.includes(c.task.door)?c.task.door:null;if(tq&&boxDist(c,(tq.x+.5)*T,(tq.y+.5)*T)<90)best=tq;
 if(!best||!c.aim&&!tq&&nearTile(c,66))return false;
 if(best.hp<=0&&brkBusy(best)){if(!c.bot&&(!c._bbT||S.t-c._bbT>3)){c._bbT=S.t;toast('В проломе кто-то есть — заварить нельзя')}return true}
 best.hp=Math.min(100,best.hp+20*skill(c,'weld')*dt);gain(c,'w',dt);it.v=Math.max(0,it.v-1.3*dt);c.using=[(best.x+.5)*T,(best.y+.5)*T];
 if(Math.random()<.7)spark(c,c.using[0]+rnd(-6,6),c.using[1]+rnd(-6,6),'#ffd36b');
 if(best.hp>=100){S.brk.splice(S.brk.indexOf(best),1);if(!c.bot)toast(best.v?'Переборка заварена':'Палуба заварена')}return true}
// задачи ботам — как дверь («weldd»): бот подходит и варит, brkWeld сам находит пролом
function brkTasks(add){for(const q of S.brk||[]){const fa=S.rs[q.a].w/ROOMS[q.a].vol,fb=S.rs[q.b].w/ROOMS[q.b].vol,r=fa>.6&&fb<fa?q.b:q.a,R=ROOMS[r];
 add({t:'weldd',id:'bk'+q.x+'_'+q.y,door:q,r,x:clamp(q.v?(r===q.a?q.x*T-6:(q.x+1)*T+6):(q.x+.5)*T,R.L+5,R.R-5),pr:brkOpen(q)?52:22,max:1,need:'weld',txt:q.v?'Варю переборку':'Варю палубу'})}}
function brkDraw(t){if(!S.brk)return;for(const q of S.brk){const x=q.x*T,y=q.y*T,cx=x+T/2,cy=y+T/2,sd=q.x*7.1+q.y*3.3;
 X.save();X.strokeStyle='rgba(20,14,10,.85)';X.lineWidth=1.3;const n=2+Math.round((100-q.hp)/20);
 for(let i=0;i<n;i++){const a=srnd(sd+i)*6.28,l=6+srnd(sd+i*2.7)*9;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*l*.5+srnd(sd+i*5)*3,cy+Math.sin(a)*l*.5);X.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);X.stroke()}
 if(brkOpen(q)){const big=q.hp<=0,r=big?T*.62:(q.v?5:7)+7*brkK(q);X.fillStyle='#07090b';X.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28,rr=r*(.65+.5*srnd(sd+i*1.9));const px=cx+Math.cos(a)*rr*(big?1:q.v?.7:1.2),py=cy+Math.sin(a)*rr*(big?1:q.v?1.2:.6);i?X.lineTo(px,py):X.moveTo(px,py)}X.closePath();X.fill();
  X.strokeStyle='#8a5a34';X.lineWidth=1.2;X.stroke();if(Math.abs(q.flow||0)>.05){X.fillStyle='rgba(120,200,255,.5)';X.fillRect(cx-2,cy-r*.6,4,r*1.2)}}
 X.restore()}}
