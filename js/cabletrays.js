'use strict';
// Секции в D.dc: [вид, отсек, x, 0, 0, высота от потолка, dx, dy].
const TRAY_TOOLS={
 trayStraight:['━','Прямая','Тяни вдоль стены.'],
 trayCorner:['┓','Угол','Тяни по диагонали. Сначала идёт горизонталь, затем вертикаль.'],
 trayDrop:['╿','Спуск','Тяни вниз к прибору.'],
 trayPass:['⇥','Проходка','Нажми на общую переборку между отсеками, выше или ниже двери.']
};
// Две ветки от Щита Д до клемм носового пульта и штурвала.
const STOCK_TRAYS=[
 ['trayCorner',4,1056,0,0,12,-8,9],
 ['trayStraight',4,1056,0,0,12,25,0],
 ['trayCorner',4,1081,0,0,12,8,4],
 ['trayDrop',4,1089,0,0,16,0,6],
 ['trayCorner',4,1028,0,0,16,8,5],
 ['trayStraight',4,1028,0,0,16,-33,0],
 ['trayCorner',4,995,0,0,16,-8,5],
 ['trayDrop',4,987,0,0,21,0,6]
];
const isTray=k=>Object.hasOwn(TRAY_TOOLS,k);
const shipDecor=D=>D==null?STOCK_TRAYS:D.dc||[];

// Проходка хранится со стороны левого отсека. Правая сторона ищется по стене.
function trayPassage(part,rooms,doors){
 const [,i,x,,,height]=part,left=rooms[i];
 if(!left||left.bal||x!==left.R+T/2||!Number.isFinite(height))return null;
 const y=left.top+height;
 if(y<left.top+4||y>left.floor-4)return null;
 const j=rooms.findIndex(r=>!r.bal&&r.L===left.R+T&&y>=r.top+4&&y<=r.floor-4);
 if(j<0||doors.some(d=>d.v&&d.x*T===left.R&&y+6>d.y0*T&&y-6<(d.y1+1)*T))return null;
 return {i,j,x,y,a:[left.R-4,y],b:[rooms[j].L+4,y]}
}

function drawTrayPassages(g,D,rooms,doors){
 for(const part of shipDecor(D)){
  if(part[0]!=='trayPass')continue;
  const slot=trayPassage(part,rooms,doors);if(!slot)continue;
  const {x,y,a,b}=slot,w=b[0]-a[0];
  g.save();
  g.fillStyle='#142029';g.fillRect(a[0]-2,y-5,w+4,10);
  g.fillStyle='#83979b';g.fillRect(a[0],y-4,w,8);
  g.fillStyle='#4c606c';g.fillRect(a[0],y-2.8,w,5.6);
  for(const collar of [x-T/2+3,x+T/2-3]){
   g.fillStyle='#17212a';g.fillRect(collar-2.5,y-6,5,12);
   g.fillStyle='#ad9364';g.fillRect(collar-1.4,y-5,2.8,10)
  }
  g.restore()
 }
}

function trayPoints([kind,,x,,,height,dx,dy],r){
 if(!r||r.bal||![x,height,dx,dy].every(Number.isFinite))return null;
 const y=r.top+height,tx=x+dx,ty=y+dy;
 if(x<r.L||x>r.R||tx<r.L||tx>r.R||Math.min(y,ty)<r.top||Math.max(y,ty)>r.floor)return null;
 return kind==='trayCorner'?[[x,y],[tx,y],[tx,ty]]:[[x,y],[tx,ty]]
}

// Узлы — стыки секций. Ответвление может упираться в середину прямого лотка.
function trayNetwork(D,rooms,doors){
 const nets=new Map(),passes=[];
 function node(i,p){
  if(!nets.has(i))nets.set(i,{nodes:new Map(),segments:[]});
  const nodes=nets.get(i).nodes,key=p.join(',');
  if(!nodes.has(key))nodes.set(key,{p,links:new Map()});
  return nodes.get(key)
 }
 for(const part of shipDecor(D)){
  if(part[0]!=='trayPass')continue;
  const slot=trayPassage(part,rooms,doors);
  if(slot)passes.push([node(slot.i,slot.a),node(slot.j,slot.b)])
 }
 for(const part of shipDecor(D)){
  if(!isTray(part[0]))continue;
  const i=part[1],pts=trayPoints(part,rooms[i]);
  if(!pts)continue;
  const ends=pts.map(p=>node(i,p));
  ends.slice(1).forEach((b,j)=>nets.get(i).segments.push([ends[j],b]))
 }
 for(const {nodes,segments} of nets.values()){
  for(const [a,b] of segments){
   const [ax,ay]=a.p,[bx,by]=b.p,coord=ax===bx?1:0;
   const line=[...nodes.values()].filter(({p:[x,y]})=>
    x>=Math.min(ax,bx)&&x<=Math.max(ax,bx)&&y>=Math.min(ay,by)&&y<=Math.max(ay,by)
   ).sort((u,v)=>u.p[coord]-v.p[coord]);
   line.slice(1).forEach((v,j)=>{
    const u=line[j],len=v.p[coord]-u.p[coord];
    u.links.set(v,len);v.links.set(u,len)
   })
  }
 }
 for(const [a,b] of passes){
  if(!a.links.size||!b.links.size)continue;
  const len=b.p[0]-a.p[0];a.links.set(b,len);b.links.set(a,len)
 }
 return nets
}

// Короткие открытые подводы допустимы только у щита и клеммы, не между секциями.
function trayRoute(nets,from,to,start,end){
 const source=nets.get(from),target=nets.get(to);
 if(!source||!target)return null;
 const reach=18,lead=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
 const entries=[...source.nodes.values()].filter(n=>lead(start,n.p)<=reach);
 const exits=new Map([...target.nodes.values()].map(n=>[n,lead(end,n.p)]).filter(([,d])=>d<=reach));
 if(!entries.length||!exits.size)return null;
 const cost=new Map(entries.map(n=>[n,4*lead(start,n.p)])),prev=new Map(),pending=new Set(entries);
 let last=null,best=Infinity;
 while(pending.size){
  let u=null;
  for(const v of pending)if(!u||cost.get(v)<cost.get(u))u=v;
  const c=cost.get(u);if(c>=best)break;
  pending.delete(u);
  const total=c+4*(exits.get(u)??Infinity);
  if(prev.has(u)&&total<best){last=u;best=total}
  for(const [v,len] of u.links){
   const d=c+len;
   if(d>=(cost.get(v)??Infinity))continue;
   cost.set(v,d);prev.set(v,u);pending.add(v)
  }
 }
 if(!last)return null;
 const path=[];
 for(let n=last;n;n=prev.get(n))path.unshift(n.p);
 const first=path[0],finish=path.at(-1);
 return [start,[first[0],start[1]],...path,[finish[0],end[1]],end]
  .filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1])
}

function drawCableTray(g,part,r){
 const pts=trayPoints(part,r);if(!pts)return;
 g.save();g.lineCap='square';g.lineJoin='round';
 g.beginPath();g.moveTo(...pts[0]);for(const point of pts.slice(1))g.lineTo(...point);
 for(const [width,color] of [[6.4,'#121921'],[4.8,'#7b8d8e'],[3.4,'#495965']]){
  g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 if(part[0]==='trayDrop'){
  const [x,y]=pts.at(-1);
  g.fillStyle='#17252a';g.fillRect(x-3,y-1.5,6,3);
  g.fillStyle='#8e9d9a';g.fillRect(x-2,y-.9,4,1.8)
 }
 g.restore()
}

function peTrayPoint(r,i,x,y){
 const px=clamp(Math.round(x/2)*2,r.L+4,r.R-4),py=clamp(Math.round(y/2)*2,r.top+4,r.floor-4);
 let best=[px,py],dist=5;
 for(const part of PE.D.dc){
  if(part[0]==='trayPass'){
   const slot=trayPassage(part,PE.rooms,PE.doors);
   const point=slot&&(slot.i===i?slot.a:slot.j===i?slot.b:null);
   if(point){
    const d=hyp(x-point[0],y-point[1]);if(d<dist){best=point;dist=d}
   }
   continue
  }
  if(part[1]!==i||!isTray(part[0]))continue;
  const points=trayPoints(part,r)||[];
  for(const point of points){
   const d=hyp(x-point[0],y-point[1]);if(d<dist){best=point;dist=d}
  }
  points.slice(1).forEach(([bx,by],j)=>{
   const [ax,ay]=points[j];
   const point=[clamp(px,Math.min(ax,bx),Math.max(ax,bx)),clamp(py,Math.min(ay,by),Math.max(ay,by))];
   const d=hyp(x-point[0],y-point[1]);if(d<dist){best=point;dist=d}
  })
 }
 return best
}

function peTrayDrag(d,x,y){
 const r=PE.rooms[d.r];
 const [tx,ty]=peTrayPoint(r,d.r,x,y);
 const dx=d.k==='trayDrop'?0:tx-d.x,dy=d.k==='trayStraight'?0:ty-d.y;
 const longEnough=d.k==='trayCorner'?Math.abs(dx)>=4&&Math.abs(dy)>=4:Math.abs(dx||dy)>=4;
 return longEnough?[d.k,d.r,d.x,0,0,d.y-r.top,dx,dy]:null
}

function peTrayPassTap(x,y){
 for(let i=0;i<PE.rooms.length;i++){
  const r=PE.rooms[i],mid=r.R+T/2;
  if(Math.abs(x-mid)>T/2)continue;
  const part=['trayPass',i,mid,0,0,Math.round(y/2)*2-r.top];
  const slot=trayPassage(part,PE.rooms,PE.doors);
  if(!slot)continue;
  if(PE.D.dc.some(q=>q[0]==='trayPass'&&q[1]===i&&q[2]===mid&&Math.abs(q[5]-part[5])<10)){
   peMsg('Здесь уже стоит проходка',1);return
  }
  PE.D.dc=[...PE.D.dc,part];peCostUI();
  peMsg('Проходка установлена. Подведи лотки к обоим концам.');return
 }
 peMsg('Нужна общая переборка, свободная от двери',1)
}

function peTrayRemove(x,y){
 const pass=PE.D.dc.findIndex(part=>{
  if(part[0]!=='trayPass')return false;
  const r=PE.rooms[part[1]];
  return r&&Math.abs(x-part[2])<=T/2&&Math.abs(y-r.top-part[5])<=6
 });
 if(pass>=0){
  PE.D.dc=PE.D.dc.filter((_,i)=>i!==pass);peCostUI();peMsg('Кабельная проходка убрана');return
 }
 const room=roomAt(x,y),r=PE.rooms[room];
 for(let i=PE.D.dc.length-1;i>=0;i--){
  const part=PE.D.dc[i];
  if(part[1]!==room||!isTray(part[0]))continue;
  const pts=trayPoints(part,r);
  if(!pts||!pts.slice(1).some(([bx,by],j)=>{
   const [ax,ay]=pts[j];
   return hyp(x-clamp(x,Math.min(ax,bx),Math.max(ax,bx)),y-clamp(y,Math.min(ay,by),Math.max(ay,by)))<=5
  }))continue;
  PE.D.dc=PE.D.dc.filter((_,j)=>i!==j);peCostUI();peMsg('Секция лотка убрана');return
 }
 peMsg('Нажми на секцию лотка',1)
}
