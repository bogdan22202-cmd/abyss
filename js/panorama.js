'use strict';
// Заводской чертёж остекления. Копия в редакторе хранит обычные клетки pg.
const STOCK_PANORAMA={
 '40,1':1,'41,1':1,'42,1':1,'43,1':1,'44,1':1,
 '40,2':1,'41,2':1,'42,2':1,'43,2':1,'44,2':1,
 '10,6':1,'11,6':1,'12,6':1,'13,6':1,'14,6':1,'15,6':1,
 '10,7':1,'11,7':1,'12,7':1,'13,7':1,'14,7':1,'15,7':1
};
const shipPanorama=D=>D==null?STOCK_PANORAMA:D.pg||{};
// Адрес панели — клетка на задней стенке. Соседи через переборку не соединяются.
function panoramaCells(D,rooms){
 const cells=new Map();
 for(const key of Object.keys(shipPanorama(D))){
  const [x,y]=key.split(',').map(Number);
  if(!Number.isInteger(x)||!Number.isInteger(y)||key!==x+','+y)continue;
  const room=rooms.findIndex(r=>!r.bal&&x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1);
  if(room>=0)cells.set(key,{x,y,room})
 }
 return cells
}
function panoramaGroups(D,rooms){
 const cells=panoramaCells(D,rooms),pg=shipPanorama(D),groups=[];
 for(const [key,first] of cells){
  const r=rooms[first.room],list=[first],path=new Path2D(),rim=new Path2D();
  let left=Infinity,top=Infinity,right=0,bottom=0;
  cells.delete(key);
  for(const {x,y} of list){
   const a=Math.max(r.L+3,x*T),b=Math.max(r.top+4,y*T);
   const c=Math.min(r.R-3,(x+1)*T),d=Math.min(r.floor-9,(y+1)*T);
   left=Math.min(left,a);top=Math.min(top,b);right=Math.max(right,c);bottom=Math.max(bottom,d);
   path.rect(a,b,c-a,d-b);
   for(const [u,v,x1,y1,x2,y2] of [[x-1,y,a,b,a,d],[x+1,y,c,b,c,d],[x,y-1,a,b,c,b],[x,y+1,a,d,c,d]]){
    const k=u+','+v,q=cells.get(k);
    if(q&&q.room===first.room){cells.delete(k);list.push(q)}
    if(!pg[k]||u<r.x0||u>r.x1||v<r.y0||v>r.y1){rim.moveTo(x1,y1);rim.lineTo(x2,y2)}
   }
  }
  const w=right-left,h=bottom-top;
  const rectangular=list.length===(Math.ceil(right/T)-Math.floor(left/T))*(Math.ceil(bottom/T)-Math.floor(top/T));
  if(rectangular){
   const outline=new Path2D();outline.roundRect(left,top,w,h,Math.min(7,h/3,w/3));
   groups.push({path:outline,rim:outline,rectangular,left,top,w,h})
  }else groups.push({path,rim,left,top,w,h})
 }
 return groups
}
function paintPanoramas(g,groups,mode){
 for(const {path,rim,rectangular,left:x,top:y,w,h} of groups){
  g.save();
  if(mode!=='plan'){
   g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill(path);
   g.globalCompositeOperation='source-over'
  }
  if(mode!=='outer'){
   g.save();g.clip(path);
   const glass=g.createLinearGradient(x,y,x+w*.25,y+h);
   glass.addColorStop(0,mode==='plan'?'#42bacb':'rgba(80,218,239,.28)');
   glass.addColorStop(1,mode==='plan'?'#07344a':'rgba(4,54,80,.14)');
   g.fillStyle=glass;g.fillRect(x,y,w,h);
   g.fillStyle='rgba(185,244,255,.16)';
   for(const [f,width] of [[.24,.09],[.36,.026]]){
    const a=x+w*f,b=a+w*width;
    g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.lineTo(b-h*.52,y+h);g.lineTo(a-h*.52,y+h);g.fill()
   }
   g.restore();g.lineJoin=g.lineCap='round';
   for(const [size,color] of [[6,'#0a1218'],[4.5,'#56371d'],[3.8,'#ad7941'],[2.8,'#926034'],[1.8,'#bd9156']]){
    g.lineWidth=size;g.strokeStyle=color;g.stroke(rim)
   }
   if(rectangular){
    for(let i=9;i<=w-8;i+=16){rivet(g,x+i,y,1);rivet(g,x+i,y+h,1)}
    for(let i=9;i<=h-8;i+=16){rivet(g,x,y+i,1);rivet(g,x+w,y+i,1)}
   }
  }
  g.restore()
 }
}
// Протяжка задаёт прямоугольник. Начало на стекле включает ластик.
function pePanorama(x,y){
 const d=PE.drag,r=PE.rooms[d.room];
 const [tx,ty]=peTile(x,y),u=clamp(tx,r.x0,r.x1),v=clamp(ty,r.y0,r.y1);
 if(d.u===u&&d.v===v)return;
 d.u=u;d.v=v;
 const pg=PE.D.pg={...d.base};
 for(let i=Math.min(u,d.x);i<=Math.max(u,d.x);i++)
  for(let j=Math.min(v,d.y);j<=Math.max(v,d.y);j++){
   const key=i+','+j;
   if(d.erase)delete pg[key];else pg[key]=1
  }
 PE.ver++;peCostUI();
 peMsg((d.erase?'Убрать стекло ':'Панорама ')+(Math.abs(u-d.x)+1)+'×'+(Math.abs(v-d.y)+1)+' · '+r.n)
}
