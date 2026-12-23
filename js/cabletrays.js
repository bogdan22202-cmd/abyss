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
  for(const point of trayPoints(part,r)||[]){
   const d=hyp(x-point[0],y-point[1]);if(d<dist){best=point;dist=d}
  }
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
  PE.D.dc.splice(i,1);peCostUI();peMsg('Секция лотка убрана');return
 }
 peMsg('Нажми на секцию лотка',1)
}
