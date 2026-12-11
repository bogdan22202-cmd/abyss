'use strict';
/* ===== поле зрения и тени внутри лодки =====
   Препятствия — стены (клетки 1/2 без дверей), полотна дверей по их текущему подъёму (d.oa),
   створки люков по раскрытию. У двери с окном (d.win) стекло пропускает взгляд, полотно — нет.
   Из глаза строится многоугольник видимости: лучи к концам всех отрезков (±ε), ближайшее
   пересечение. Тот же расчёт — для ламп комнат: свет проходит в соседнюю комнату только
   через открытый проём (и окно двери), по мере подъёма двери полоса света растёт.
   Всё в координатах лодки; только визуал (ИИ и боты видят как раньше). */
const DWIN=[46,22];// окно двери: верх и низ стекла — расстояние от низа полотна, px (глаза ≈34 px над полом)
let OCC_W=null,LAMPC={key:'',p:[]};
function occWalls(){
 if(OCC_W&&OCC_W.g===S.grid)return OCC_W.s;
 const G=S.grid,D=S.da,sol=(x,y)=>y>=0&&y<GH&&x>=0&&x<GW&&(G[y][x]===1||G[y][x]===2)&&D[y][x]<0,s=[];
 for(let y=0;y<=GH;y++){let run=null;for(let x=0;x<=GW;x++){const e=x<GW&&sol(x,y-1)!==sol(x,y);if(e&&run===null)run=x;else if(!e&&run!==null){s.push([run*T,y*T,x*T,y*T]);run=null}}}
 for(let x=0;x<=GW;x++){let run=null;for(let y=0;y<=GH;y++){const e=y<GH&&sol(x-1,y)!==sol(x,y);if(e&&run===null)run=y;else if(!e&&run!==null){s.push([x*T,run*T,x*T,y*T]);run=null}}}
 OCC_W={g:S.grid,s};return s}
function occDoors(){const s=[];for(const d of S.doors){if(d.broken)continue;const o=d.oa||0;
 if(d.v){const x=d.x*T+12,y=d.y0*T,hh=(d.y1-d.y0+1)*T,dh=hh*(1-o);if(dh<1)continue;
  if(d.win){const sy=y+dh-hh,w0=sy+hh-DWIN[0],w1=sy+hh-DWIN[1];if(w0>y)s.push([x,y,x,Math.min(w0,y+dh)]);if(y+dh>w1)s.push([x,Math.max(y,w1),x,y+dh])}
  else s.push([x,y,x,y+dh])}
 else{const cx=d.x*T+T/2,w=T*(1-o*.85)/2+1,y=d.y0*T+12;s.push([cx-w,y,cx+w,y])}}return s}
function occAll(){return occWalls().concat(occDoors())}
// многоугольник видимости из (ex,ey) в квадрате радиуса R: плоский массив [x0,y0,x1,y1,…]
function visPoly(ex,ey,R,segs){
 const L=ex-R,Rr=ex+R,U=ey-R,Dn=ey+R,S2=[[L,U,Rr,U],[Rr,U,Rr,Dn],[Rr,Dn,L,Dn],[L,Dn,L,U]];
 for(const s of segs)if(Math.max(s[0],s[2])>=L&&Math.min(s[0],s[2])<=Rr&&Math.max(s[1],s[3])>=U&&Math.min(s[1],s[3])<=Dn)S2.push(s);
 const angs=[];for(const s of S2){const a=Math.atan2(s[1]-ey,s[0]-ex),b=Math.atan2(s[3]-ey,s[2]-ex);angs.push(a-1e-4,a,a+1e-4,b-1e-4,b,b+1e-4)}
 angs.sort((a,b)=>a-b);const pts=[];let px=1e9,py=1e9;
 for(const a of angs){const dx=Math.cos(a),dy=Math.sin(a);let best=R*3;
  for(const s of S2){const sx=s[2]-s[0],sy=s[3]-s[1],den=dx*sy-dy*sx;if(den>-1e-9&&den<1e-9)continue;
   const qx=s[0]-ex,qy=s[1]-ey,t=(qx*sy-qy*sx)/den;if(t<=0||t>=best)continue;const u=(qx*dy-qy*dx)/den;if(u>=-1e-6&&u<=1+1e-6)best=t}
  const x=ex+dx*best,y=ey+dy*best;if(Math.abs(x-px)+Math.abs(y-py)>.3){pts.push(x,y);px=x;py=y}}
 return pts}
function polyPath(p){const P=new Path2D();P.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)P.lineTo(p[i],p[i+1]);P.closePath();return P}
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
// глаз персонажа и центр света комнаты
function eyeOf(c){return[c.x+(c.face||1)*3,c.y-34]}
function lampAt(r){return[r.cx,r.top+Math.min(r.ht*T*.35,30)]}
// многоугольники света всех комнат; пересчёт только когда двери сдвинулись
function lampPolys(){const key=S.doors.map(d=>d.broken?'b':Math.round((d.oa||0)*40)).join(',');
 if(LAMPC.key!==key||LAMPC.g!==S.grid){const segs=occAll();LAMPC={key,g:S.grid,p:ROOMS.map(r=>{if(r.bal)return null;const[x,y]=lampAt(r);const p=visPoly(x,y,Math.max(360,r.wd*T),segs);return{p,path:polyPath(p)}})}}
 return LAMPC.p}
// поле зрения игрока на этот кадр (null — видно всё: обзор, пульт, турель, снаружи, на станции)
let LOS=null;
function calcLOS(){LOS=null;const p=S.P;if(!p||p.dead||p.out||S.view||S.gun||S.helm||S.onSt)return;
 const[ex,ey]=eyeOf(p),segs=occAll(),pts=visPoly(ex,ey,1500,segs);LOS={ex,ey,face:p.face||1,p:pts,path:polyPath(pts),segs,lit:new Map()};
 VIS=ROOMS.map(r=>{for(let i=0;i<pts.length;i+=2){const x=pts[i],y=pts[i+1];if(x>=r.L-3&&x<=r.R+3&&y>=r.top-3&&y<=r.floor+3)return true}return false});
 if(p.room>=0)VIS[p.room]=true}
// видна ли точка игроку (с запасом: тело персонажа — несколько точек)
function seeAt(x,y,room){if(!LOS)return room===undefined||room<0||!!VIS[room];return inPoly(LOS.p,x,y)}
function seeBody(x,y,room){return seeAt(x,y-8,room)||seeAt(x,y-26,room)||seeAt(x,y-42,room)}
// фонарь члена экипажа: свой многоугольник (кэш на кадр)
function torchPoly(c){if(!LOS)return null;let q=LOS.lit.get(c);if(!q){const[ex,ey]=eyeOf(c);q=polyPath(visPoly(ex,ey,c.suit?260:320,LOS.segs));LOS.lit.set(c,q)}return q}
// «слышно через стену»: то, что за пределами поля зрения, но шумит — волны звука на месте источника.
// Тварь внутри — красные, пробоина — синие (шипение воды), пожар — оранжевые. Чем ближе, тем ярче.
function hearMarks(t){if(!LOS)return;const p=S.P,src=[];
 for(const m of S.inside)if(m.hp>0&&!m.rm&&!seeBody(m.x,m.y,m.room))src.push([m.x,m.y-14,'255,70,70',1]);
 for(const h of S.hull)if(h.hp<=0&&h.room>=0&&!ROOMS[h.room].bal&&!VIS[h.room])src.push([h.x*T+T/2,h.y*T+T/2,'90,170,255',.8]);
 ROOMS.forEach((r,i)=>{if(!r.bal&&!VIS[i]&&S.rs[i].fire>.15)src.push([r.cx,r.floor-20,'255,150,50',.9])});
 X.save();X.lineCap='round';
 for(const [x,y,c,k] of src){const d=Math.hypot(x-p.x,y-p.y);if(d>620)continue;const a=k*(1-d/620);
  for(let j=0;j<3;j++){const ph=(t*.9+j/3+x*.001)%1,rr=8+ph*26;X.strokeStyle=`rgba(${c},${(a*(1-ph)*.8).toFixed(3)})`;X.lineWidth=2.2-ph*1.4;
   X.beginPath();X.arc(x,y,rr,-.9,.9);X.stroke();X.beginPath();X.arc(x,y,rr,Math.PI-.9,Math.PI+.9);X.stroke()}}
 X.restore()}
