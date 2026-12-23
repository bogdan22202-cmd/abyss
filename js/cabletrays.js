'use strict';
// Секции в D.dc: [вид, отсек, x, 0, 0, высота от потолка, dx, dy].
const TRAY_TOOLS={
 trayStraight:['━','Прямая','Тяни вдоль стены.'],
 trayCorner:['┓','Угол','Тяни по диагонали. Сначала идёт горизонталь, затем вертикаль.'],
 trayDrop:['╿','Спуск','Тяни вниз к прибору.']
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

function trayPoints([kind,,x,,,height,dx,dy],r){
 if(!r||r.bal||![x,height,dx,dy].every(Number.isFinite))return null;
 const y=r.top+height,tx=x+dx,ty=y+dy;
 if(x<r.L||x>r.R||tx<r.L||tx>r.R||Math.min(y,ty)<r.top||Math.max(y,ty)>r.floor)return null;
 return kind==='trayCorner'?[[x,y],[tx,y],[tx,ty]]:[[x,y],[tx,ty]]
}

// Узлы — стыки секций. Ответвление может упираться в середину прямого лотка.
function trayNetwork(D,rooms){
 const nets=new Map();
 for(const part of shipDecor(D)){
  if(!isTray(part[0]))continue;
  const i=part[1],pts=trayPoints(part,rooms[i]);
  if(!pts)continue;
  if(!nets.has(i))nets.set(i,{nodes:new Map(),segments:[]});
  const net=nets.get(i);
  const ends=pts.map(p=>{
   const key=p.join(',');
   if(!net.nodes.has(key))net.nodes.set(key,{p,links:new Map()});
   return net.nodes.get(key)
  });
  ends.slice(1).forEach((b,j)=>net.segments.push([ends[j],b]))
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
 return nets
}

// Короткие открытые подводы допустимы только у щита и клеммы, не между секциями.
function trayRoute(net,start,end){
 if(!net)return null;
 const reach=18,lead=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
 const entries=[...net.nodes.values()].filter(n=>lead(start,n.p)<=reach);
 const exits=new Map([...net.nodes.values()].map(n=>[n,lead(end,n.p)]).filter(([,d])=>d<=reach));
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

function peTrayRemove(x,y){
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
