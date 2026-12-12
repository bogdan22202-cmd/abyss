// Лодки свободной формы. Индексы отсеков не задают их назначение.
function customHull(){return !!shipD()?.shape}
// Стыковочный люк в верхней или нижней обшивке: D.dh=[клетка x, клетка y (ряд обшивки), -1 верх / 1 низ, 1 — стыковаться через него].
function dhGeo(rs,D){const q=D&&D.dh;if(!q)return null;const[cx,cy,s]=q,i=rs.findIndex(r=>!r.bal&&cx>=r.x0&&cx<=r.x1&&(s<0?r.y0-1===cy:r.y1+1===cy));if(i<0)return null;
 const a=s<0?cy-1:cy,b=s<0?cy:cy+1;if(rs.some((r,j)=>j!==i&&cx>=r.x0&&cx<=r.x1&&r.y0-1<=b&&r.y1+1>=a))return null;return{x:(cx+.5)*T,y:cy*T,r:i,s}}
// как станция стыкуется к лодке свободной постройки: сбоку (шлюз ⚓) или через люк
function freeDockMode(D,rs){D=D||shipD();const g=D&&D.dh&&D.dh[3]&&dhGeo(rs||shipRooms(D),D);return g?(g.s<0?'top':'bottom'):'side'}
// люк стыковки (сверху/снизу) в координатах лодки: x, y — верх клетки люка, r — отсек под/над ним
function dockH(dm,rs){if(customHull()){const g=dhGeo(rs||ROOMS,shipD());if(g)return g}return dm==='top'?{x:LX,y:0,r:RI.dockT,s:-1}:{x:LX,y:13*T,r:RI.dockB,s:1}}
function skinMask(ra){
 const at=(x,y)=>ra[y]?.[x]>=0;
 const mask=ra.map(row=>row.map(v=>v>=0?3:0));
 for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++){
  if(at(x,y))continue;
  let n=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(at(x+i,y+j))n++;
  if(n)mask[y][x]=2
 }
 const sea=(x,y)=>!mask[y]?.[x];
 for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++)if(mask[y][x]===2&&
  (sea(x-1,y)||sea(x+1,y)||sea(x,y-1)||sea(x,y+1)))mask[y][x]=1;
 return mask
}
function skinVector(grid,x,y){
 const sea=(a,b)=>!grid[b]?.[a];
 return {nx:sea(x-1,y)?-1:sea(x+1,y)?1:0,ny:sea(x,y-1)?-1:sea(x,y+1)?1:0}
}
function freeSide(rs,i,s){
 const r=rs[i];
 return r&&!rs.some((q,j)=>j!==i&&q.y0<=r.y1+1&&q.y1>=r.y1-3&&(s<0?q.x1<r.x0:q.x0>r.x1))
}
function freeRoles(dev,doors){
 const first=doors.find(d=>d.outer)?.a??0;
 const entry=doors.find(d=>!d.outer&&(d.a===first||d.b===first));
 const air=entry?(entry.a===first?entry.b:entry.a):first;
 const room=(...ks)=>dev.find(d=>ks.includes(d.k))?.r??air;
 const dry=ROOMS.map((r,i)=>i).filter(i=>!ROOMS[i].bal);
 const dock=sign=>dry.slice().sort((a,b)=>sign*(ROOMS[a].top-ROOMS[b].top))[0]??air;
 const bal=['balA','balB'].map(k=>dev.find(d=>d.k===k)?.r??-1);
 const bridge=room('nav'),sec=dev.find(d=>d.wpn)?.r??bridge;
 RI={bal,air,bridge,sec,cargo:room('cargo','chest'),med:room('med','medkit'),
  cell:dry.find(i=>/тюрьм|камер|карцер/i.test(ROOMS[i].n))??sec,dockT:dock(1),dockB:dock(-1)}
}
function tankFraction(k){
 let w=0,v=0;
 for(const d of S.tanks)if(!k||d.k===k){w+=S.rs[d.r].w;v+=ROOMS[d.r].vol}
 return v?w/v:0
}
function peTank(i,kind){
 const r=PE.rooms[i];if(!r||!PE.D.shape)return;
 const old=PE.devs.findIndex((d,j)=>PE.pos[j].r===i&&d.tank);
 if(old<0&&(PE.pos.some(p=>p.r===i)||PE.doors.some(d=>d.a===i||d.b===i)||PE.D.bx.some(q=>q[0]===i)||PE.D.lad.some(q=>q.r===i)||PE.D.dc.some(q=>q[1]===i))){
  peMsg('Выбери пустой отсек без дверей, приборов и лестниц',1);return
 }
 if(kind&&r.wd<3){peMsg('Цистерне нужно минимум 3 блока в ширину',1);return}
 if(old>=0)peRemoveExtra(old);
 PE.D.add[i][5]=kind;
 if(kind){
  PE.devs.push(exMk(kind,i,r.cx,r));PE.pos.push({r:i,px:r.cx})
 }
 peBuild();peEx();peCatUI();peMsg(kind?'Насос установлен. Канал '+(kind==='balA'?'1':'2')+' подключается в разделе «Управление»':'Цистерна снова стала отсеком')
}
function shapeCheck(){
 const {rooms,devs,doors,D}=PE;
 if(!rooms.length)return 'Создай первый отсек на сетке';
 if(!D.ol.length)return 'Назначь бортовой отсек шлюзом в разделе «Проходы»';
 if(!D.bx.length)return 'Нужен хотя бы один щиток в разделе «Проводка»';
 for(const k of ['balA','balB'])if(!devs.some(d=>d.k===k))return 'Выбери пустой отсек и назначь «Балласт '+(k==='balA'?1:2)+'»';
 if(D.ol.some(q=>!olGeo(rooms,q,true)))return 'Выход шлюза перекрыт другим отсеком';
 if(D.ol.some(q=>devs.filter((d,i)=>d.k==='airlock'&&PE.pos[i].r===q[0]).length!==1))return 'В каждом шлюзе нужен один пульт';
 if(devs.some((d,i)=>d.k==='airlock'&&!D.ol.some(q=>q[0]===PE.pos[i].r)))return 'Перенеси пульт шлюза в отсек с наружной дверью';
 if(doors.some(d=>!d.outer&&(rooms[d.a]?.bal||rooms[d.b]?.bal)))return 'В цистерну ведёт дверь';
 const seen=new Set([D.ol[0][0]]),todo=[...seen];
 while(todo.length){
  const i=todo.pop();
  for(let j=0;j<rooms.length;j++)if(!seen.has(j)&&touch(i,j)){seen.add(j);todo.push(j)}
 }
 function touch(i,j){
  const a=rooms[i],b=rooms[j];
  const x=Math.max(a.x0-b.x1,b.x0-a.x1),y=Math.max(a.y0-b.y1,b.y0-a.y1);
  return x<=2&&y<=2&&(x<=0||y<=0)
 }
 if(seen.size!==rooms.length)return 'Есть отсеки вне корпуса. Оставь одну клетку переборки между соседями';
 return ''
}

function skinDistance(x,y){
 let best=Infinity;
 for(const r of ROOMS){
  const a=Math.max(r.L-T-x,x-r.R-T),b=Math.max(r.top-T-y,y-r.floor-T);
  const rad=S.cornerRadius;
  best=Math.min(best,hyp(Math.max(a+rad,0),Math.max(b+rad,0))+Math.min(Math.max(a,b)+rad,0)-rad)
 }
 return best
}

// Наружные точки для оборудования и световых эффектов.
// Винт ставим на заднюю стенку: не у наружной двери и не там, где к шлюзу подходит стыковочная труба.
function sternMount(rs,doors,preferred){
 const minL=Math.min(...rs.map(r=>r.L)),inSkin=(x,y)=>rs.some(r=>x>r.L-T&&x<r.R+T&&y>r.top-T&&y<r.floor+T);
 let best=null,score=Infinity;
 for(const r of rs){
  const x=r.L-T;
  for(let p=r.top-10;p<=r.floor+10;p+=4){
   if(inSkin(x-T*.6,p))continue;
   if(doors.some(d=>d.outer&&d.x*T===x&&p>=(d.y1+1)*T-112&&p<=(d.y1+1)*T+16))continue;
   const cost=Math.abs(p-preferred)+(p<r.top||p>r.floor?200:0)+(x-minL+T)*1.5;
   if(cost<score){score=cost;best=[x,p]}
  }
 }
 return best||[minL-T,preferred]
}
function shaftMount(g,x,y){
 g.save();g.translate(x,y);
 const m=g.createLinearGradient(0,-10,0,10);
 for(const [p,c] of [[0,'#304450'],[.28,'#acbfbe'],[.46,'#5b777b'],[.77,'#30434c'],[1,'#0e1923']])m.addColorStop(p,c);
 g.fillStyle=m;g.strokeStyle='#0b171b';g.lineWidth=1.5;
 g.beginPath();g.moveTo(-21,-5);g.lineTo(3,-10);g.lineTo(19,-10);g.lineTo(19,10);g.lineTo(3,10);g.lineTo(-21,5);g.closePath();g.fill();g.stroke();
 for(const i of [-17,-6,9]){g.fillRect(i,-8,5,16);g.strokeRect(i,-8,5,16)}
 g.fillStyle='#d9b56d';for(const a of [-6,6])g.fillRect(10,a-1,3,2);
 g.restore()
}
function skinEnd(left){
 if(left)return S.stern||(S.stern=sternMount(ROOMS,S.doors,S.D.engine.py-36));
 const r=ROOMS.reduce((a,b)=>left?(a.L<=b.L?a:b):(a.R>=b.R?a:b));
 return [left?r.L-T:r.R+T,(r.top+r.floor)/2]
}
function skinSurface(rooms,side,k){
 const vertical=side==='t'||side==='b',at=(k+.5)*T;
 const edges=rooms.filter(r=>vertical?k>=r.x0&&k<=r.x1:k>=r.y0&&k<=r.y1);
 if(!edges.length)return null;
 switch(side){
  case 't':return [at,Math.min(...edges.map(r=>r.top))-T];
  case 'b':return [at,Math.max(...edges.map(r=>r.floor))+T];
  case 's':return [Math.min(...edges.map(r=>r.L))-T,at];
  case 'n':return [Math.max(...edges.map(r=>r.R))+T,at]
 }
}
function skinSpot(x,y){
 let point=null,dist=T*2;
 for(const side of ['t','b','s','n']){
  const k=Math.floor(('tb'.includes(side)?x:y)/T),p=skinSurface(PE.rooms,side,k);
  if(!p)continue;
  const d=hyp(x-p[0],y-p[1]);
  if(d<dist){dist=d;point=[side,k]}
 }
 return point
}
// Скругляем только наружные углы: где к углу примыкает соседний отсек, обшивка идёт ровно.
function skinPath(g,rooms=ROOMS,radius=S.cornerRadius){
 const box=r=>[r.L-T,r.top-T,r.R+T,r.floor+T],B=rooms.map(box);
 const inside=(x,y,k)=>B.some((b,j)=>j!==k&&x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
 B.forEach((b,k)=>{
  const [x0,y0,x1,y1]=b,e=3,rad=(x,y,sx,sy)=>radius&&!inside(x+sx*e,y-sy*e,k)&&!inside(x-sx*e,y+sy*e,k)&&!inside(x+sx*e,y+sy*e,k)?radius:0;
  g.roundRect(x0,y0,x1-x0,y1-y0,[rad(x0,y0,-1,-1),rad(x1,y0,1,-1),rad(x1,y1,1,1),rad(x0,y1,-1,1)])
 })
}
// Путь снаружи ищем по воде с запасом под высоту водолаза. Пересчёт только при смене цели.
function swimRoute(b,tx,ty){
 const x=b.x,y=b.y-20;
 if(hyp(tx-x,ty-y)<T*2){b.swimPlan=null;return [tx,ty]}
 if(b.swimPlan?.tx!==tx||b.swimPlan.ty!==ty){
  const q=[],seen=new Set();
  function push(i,j,prev){
   if(i< -2||i>GW+2||j< -2||j>GH+2)return;
   const key=(i+2)*(GH+5)+j+2;
   if(seen.has(key))return;
   seen.add(key);
   if(prev&&(S.grid[j]?.[i]||S.grid[j-1]?.[i]))return;
   const u=(i+.5)*T,v=j*T;
   q.push({i,j,u,v,prev,d:hyp(tx-u,ty-v)})
  }
  push(Math.floor(x/T),Math.round(y/T),null);
  let best=q[0];
  for(let n=0;n<q.length;n++){
   const a=q[n];
   if(a.d<best.d)best=a;
   if(a.d<T*.8)break;
   push(a.i-1,a.j,a);push(a.i+1,a.j,a);push(a.i,a.j-1,a);push(a.i,a.j+1,a)
  }
  const path=[];
  while(best?.prev){path.push([best.u,best.v]);best=best.prev}
  b.swimPlan={tx,ty,path}
 }
 const path=b.swimPlan.path;
 while(path.length&&hyp(path.at(-1)[0]-x,path.at(-1)[1]-y)<11)path.pop();
 return path.at(-1)||[tx,ty]
}

// Кабель проходит только по занятым клеткам. Кэш принадлежит конкретному контуру.
const skinRoutes=new WeakMap();
function skinWire(grid,fx,fy,tx,ty,lane){
 let cache=skinRoutes.get(grid);
 if(!cache){cache=new Map();skinRoutes.set(grid,cache)}
 const key=[fx,fy,tx,ty,lane].join('/');
 if(cache.has(key))return cache.get(key);
 const start=Math.floor(fy/T)*GW+Math.floor(fx/T),goal=Math.floor(ty/T)*GW+Math.floor(tx/T);
 const prev=new Map([[start,null]]),queue=[start];
 for(let j=0;j<queue.length&&!prev.has(goal);j++){
  const k=queue[j];
  for(const v of [k-1,k+1,k-GW,k+GW]){
   if(prev.has(v)||!grid[Math.floor(v/GW)]?.[v%GW])continue;
   prev.set(v,k);queue.push(v)
  }
 }
 const result=[[fx,fy]];
 if(prev.has(goal)){
  const cells=[];for(let i=goal;i!=null;i=prev.get(i))cells.push(i);
  const off=3+(lane%18);
  for(let i=cells.length-1;i>=0;i--){
   const k=cells[i],x=k%GW*T+off,y=Math.floor(k/GW)*T+off;
   if(i===cells.length-1)result.push([fx,y]);
   if(!i||i===cells.length-1||cells[i+1]-k!==k-cells[i-1])result.push([x,y])
  }
  result.push([tx,result.at(-1)[1]],[tx,ty])
 }
 cache.set(key,result);return result
}

function shipChecklist(){
 const {rooms,devs,D}=PE;
 const check=shapeCheck()||peLockCheck()||peBlankCheck()||peGunCheck();
 const rows=[
  ['room','Отсеки',rooms.length,'Создай отсеки на сетке. Между соседями нужна одна клетка.'],
  ['wall','Балласт',new Set(devs.filter(d=>d.tank).map(d=>d.k)).size+'/2','Выбери пустой отсек и назначь канал 1 или 2. Для разделения верни обычный отсек.'],
  ['olock','Наружные шлюзы',D.ol.length,'Нажми у левой или правой стены отсека. Шлюз с ⚓ служит для стыковки — любой борт.'],
  ['door','Внутренние проходы',D.dr.length,'Каждому шлюзу нужен один проход внутрь.'],
  ['buyc','Пульты шлюзов',devs.filter(d=>d.k==='airlock').length+'/'+D.ol.length,'Поставь по одному в каждый шлюз.'],
  ['buym','Машины',NEED.filter(k=>devs.some(d=>d.k===k)).length+'/'+NEED.length,NEED.filter(k=>!devs.some(d=>d.k===k)).map(k=>EXK[k].n).join(', ')||'Все обязательные машины на месте.'],
  ['bx','Щитки',D.bx.length,'Размести щиток, затем проверь питание приборов.'],
  ['ctl','Рубка',CTLK.filter(peCl).length+'/3','Подключи двигатель и оба канала балласта.'],
  ['buy','Стойки скафандров',devs.filter(d=>d.k==='rack').length,'Для выхода за борт в рейсе нужен скафандр с воздухом.']
 ];
 peDialog('Подготовка к рейсу','<p class="'+(check?'danger':'')+'">'+esc(check||'Лодку можно сохранить и выбрать для рейса')+'</p>'+rows.map(([k,n,count,help])=>'<button style="text-align:left" data-build="'+k+'">'+n+' · '+count+'<small>'+esc(help)+'</small></button>').join(''))
}
