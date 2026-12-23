'use strict';
/* ===== состояние и симуляция ===== */
let S=null,lvl=1,role='mech',shake=0;
try{lvl=+localStorage.getItem('abyss3-lvl')||1}catch(e){}

function genTerrain(L){
 const C=[],F=[],p=[rnd(0,6),rnd(0,6),rnd(0,6),rnd(0,6),rnd(0,6)];
 for(let i=0;i<=(L+5000)/100;i++){const x=i*100-2000;
  const c=Math.sin(x/1500+p[0])*300+Math.sin(x/530+p[1])*110,h=760+Math.sin(x/900+p[2])*170+Math.sin(x/333+p[3])*60+Math.max(0,Math.sin(x/2600+p[4]))*380;
  C.push(c-h);F.push(c+h)}
 for(let k=0;k<L/650;k++){const i=rnd(35,(L+2000)/100)|0,top=Math.random()<.5,a=rnd(110,300),w=rnd(1.5,4.5);
  for(let j=-8;j<=8;j++){const q=i+j;if(q<0||q>=C.length)continue;const e=a*Math.exp(-(j*j)/(w*w));if(top)C[q]+=e;else F[q]-=e}}
 for(let i=0;i<C.length;i++){if(F[i]-C[i]<760){const m=(F[i]+C[i])/2;C[i]=m-380;F[i]=m+380}}caveFit(C,F,GH*T+190,9);
 return{C,F};
}
function caveFit(C,F,need,win){for(let pass=0;pass<2;pass++)for(let i=0;i<C.length;i++){let hi=-1e9,lo=1e9;const a=Math.max(0,i-win),b=Math.min(C.length-1,i+win);for(let j=a;j<=b;j++){if(C[j]>hi)hi=C[j];if(F[j]<lo)lo=F[j]}const g=lo-hi;if(g<need){const d=(need-g)/2+1;for(let j=a;j<=b;j++){if(C[j]>hi-d)C[j]=hi-d;if(F[j]<lo+d)F[j]=lo+d}}}}
const tAt=(A,x)=>{const f=(x+2000)/100,i=clamp(Math.floor(f),0,A.length-2),t=clamp(f-i,0,1);return A[i]*(1-t)+A[i+1]*t};

const WINS0=['N,2','N,7','42,0','49,0','11,0','24,0','35,0','1,7','20,13','25,13','14,13','31,13','N,3','4,0','54,0','54,13'],WINS=[HR+',2',HR+',7','42,0','49,0','11,0','24,0','35,0','1,7','20,13','25,13','14,13','31,13',HR+',3','4,0','54,0','54,13'];
const UP=k=>(S&&S.up&&S.up[k])||0;
const TURP=[{n:'Верхнее орудие',lx:26.5*T,ly:-6,c:-Math.PI/2,hw:Math.PI/2-.06},{n:'Нижнее орудие',lx:24.5*T,ly:GH*T+6,c:Math.PI/2,hw:Math.PI/2-.06},{n:'Носовое орудие',lx:NOSE+8,ly:SCY+60,c:0,hw:1.35},{n:'Кормовое орудие',lx:-8,ly:SCY+96,c:Math.PI,hw:1.35}];
const START={cap:[['light'],['pistol'],['rounds',12]],eng:[['screw'],['wrench'],['wire',2],['tst']],mech:[['weld'],['wrench'],['fuel']],med:[['med',2],['band',3],['splint'],['defib']],gun:[['baton'],['smg'],['rounds',30],['ammo']],sec:[['baton'],['smg'],['rounds',30],['band',2]]};
// броня охраны — в рюкзаке с начала рейса
function flatTer(L){const N=Math.ceil((L+5000)/100)+1;return{C:new Array(N).fill(-4000),F:new Array(N).fill(4000),chunks:[]}}
function genSpawns(){const L=S.L,dg=RUN.dg*DF().m;S.spawns=[];for(let x=2600;x<L-900;x+=rnd(1050,1700)/dg){const g=[],n=1+Math.random()*(1+dg*.8)|0,mw0=BIO[x<L*.5?RUN.b[0]:RUN.b[1]].mon,dp=RUN.deep||0,mw=Object.assign({},mw0,{levi:(mw0.levi||0)+(dp>.6?(dp-.6)*1.6:0)});for(let k=0;k<n;k++){const t=wpick(mw);g.push(t==='levi'&&k>0?'dart':t)}
  if(dp>.45&&Math.random()<.1+dp*.2){const m=5+Math.round(Math.random()*5);for(let k=0;k<m;k++)g.push('mite')}
  if(dp>.45&&Math.random()<(dp-.45)*.9){const sw=pick(['dart','spine','jelly']),m=3+Math.round(dp*4*Math.random());for(let k=0;k<m;k++)g.push(sw)}S.spawns.push({x,g})}
 S.evT=rnd(30,45);if(dg>1.45||Math.random()<.35+(RUN.deep||0)*.4)S.spawns.push({x:L*rnd(.45,.65),g:['levi']});if((RUN.deep||0)>.8&&Math.random()<.6)S.spawns.push({x:L*rnd(.7,.85),g:['levi']});if((RUN.deep||0)>.7&&Math.random()<.5)S.spawns.push({x:L*rnd(.4,.8),g:['grab']});{const nl=(RUN.deep||0)>.35?Math.round((RUN.deep||0)*3):0;for(let k=0;k<nl;k++)S.lurkers=(S.lurkers||[]).concat([rnd(L*.15,L*.9)])}
 worldFeatures();S.spawns.sort((a,b)=>a.x-b.x)}
function shipBlankG(){return typeof shipBlank==='function'&&shipBlank()}
function newGame(opt){const dock=!!(opt&&opt.dock);if(typeof holdSnap==='function')holdSnap();
 if(typeof shipApply==='function')shipApply();
 const grid=[],ra=[],da=[];
 for(let y=0;y<GH;y++){grid.push(new Array(GW).fill(0));ra.push(new Array(GW).fill(-1));da.push(new Array(GW).fill(-1))}
 for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++)grid[y][x]=(y===0||y===GH-1||x===1||x===HR)?1:2;
 ROOMS.forEach((r,i)=>{for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){grid[y][x]=3;ra[y][x]=i}});
 const shape=customHull();
 if(shape){const mask=skinMask(ra);for(let y=0;y<GH;y++)grid[y]=mask[y]}
 const doors=[],vd=(x,y0,a,b,o)=>doors.push({x,y0,y1:y0+2,v:true,a,b,open:false,outer:!!o,flow:0});
 vd(1,2,0,-1,1);vd(7,2,0,1);vd(16,2,1,2);vd(22,2,2,3);vd(30,2,3,16);vd(8,7,5,6);vd(17,7,6,7);vd(22,7,7,8);vd(30,7,8,9);
 doors.push({x:19,y0:5,y1:5,v:false,a:2,b:7,open:false,flow:0},{x:19,y0:10,y1:10,v:false,a:7,b:11,open:false,flow:0},{x:17,y0:11,y1:12,v:true,a:13,b:11,open:false,flow:0},{x:22,y0:11,y1:12,v:true,a:11,b:17,open:false,flow:0},{x:28,y0:11,y1:12,v:true,a:17,b:14,open:false,flow:0},{x:39,y0:11,y1:12,v:true,a:14,b:12,open:false,flow:0,tank:1},{x:10,y0:11,y1:12,v:true,a:10,b:13,open:false,flow:0,tank:1});
 vd(37,7,9,15);vd(39,2,16,4);vd(44,7,15,18);vd(46,2,4,19);vd(51,7,18,21);
 doors.push({x:55,y0:5,y1:5,v:false,a:20,b:21,open:false,flow:0},{x:55,y0:10,y1:10,v:false,a:21,b:22,open:false,flow:0});
 doors.forEach(d=>{if(d.v&&d.x===46&&d.y0===2)d.lock='cap';if(d.v&&d.x===51&&d.y0===7)d.lock='gun';if(!d.v&&d.x===55)d.lock=d.y0===5?'gun':'sec'});
 // двери с окном: сквозь стекло видно (только верхнюю часть соседнего отсека)
 doors.forEach(d=>{if(d.v&&!d.outer&&!d.lock&&[16,30,8,37,44].includes(d.x))d.win=1});
 if(typeof shipDoors==='function')shipDoors(doors);
 doors.forEach((d,i)=>{d.i=i;d.hp=100;d.broken=false;for(let y=d.y0;y<=d.y1;y++)da[y][d.x]=i});
 const hull=[],design=shipD();
 for(let y=0;y<GH;y++)for(let x=1;x<=HR;x++)if(grid[y][x]===1&&da[y][x]<0){
  let room=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=ra[y+dy]&&ra[y+dy][x+dx];if(q>=0){room=q;break}}
  const hb=hullMaterial(design,x,y);
  hull.push({x,y,hp:100,room,rectWin:hb==='v',win:hb==='w'||hb==='q'||hb==='v',sq:hb==='q',hv:hb==='h',...(shape?skinVector(grid,x,y):{nx:x===1?-1:x===HR?1:0,ny:y===0?-1:y===GH-1?1:0}),id:'h'+x+'_'+y});
 }
 {const sq=new Set(hull.filter(h=>h.sq).map(h=>h.x+','+h.y)),q=(a,b)=>sq.has(a+','+b);for(const h of hull)if(h.sq)h.sm=(q(h.x-1,h.y)?1:0)|(q(h.x+1,h.y)?2:0)|(q(h.x,h.y-1)?4:0)|(q(h.x,h.y+1)?8:0)}
 // Задняя стенка не занимает проход. Панели ремонтируются по отдельности.
 for(const [key,q] of panoramaCells(shipD(),ROOMS))hull.push({...q,hp:100,win:true,rear:true,nx:0,ny:0,id:'pg'+key});
 const dv=(k,r,x,o)=>Object.assign({k,r,x,cond:100,on:true,px:(x+.5)*T,py:ROOMS[r].floor,need:0,pw:0},o||{});
 const rodA=mk('rod'),rodB=mk('rod');rodA.v=70;rodB.v=70;
 const devList=()=>[
  dv('rack',0,2,{px:ROOMS[0].L+19,cont:{n:5,acc:['suit'],items:[mk('suit'),mk('suit'),mk('suit'),mk('suit'),mk('suit')]}}),
  dv('o2fill',0,4,{box:0,tool:'e',cont:{n:2,acc:['tank'],items:[mk('tank'),mk('tank')]}}),
  dv('airlock',0,6,{px:ROOMS[0].R-17,box:0,tool:'e',drain:false}),
  dv('dive',1,8,{px:ROOMS[1].L+13,cont:{n:8,items:[mk('hsonar'),mk('tank'),mk('tank'),mk('light'),mk('hlamp'),mk('hlamp'),mk('sos')]}}),
  dv('locker',1,9,{px:ROOMS[1].L+52,cont:{n:20,items:[mk('mask'),mk('mask'),mk('weld'),mk('wrench'),mk('screw'),mk('ext'),mk('ext'),mk('fuel'),mk('fuel'),mk('wire',4),mk('med',2),mk('band',6),mk('rod'),mk('rod'),mk('ammo'),mk('ammo'),mk('harp'),mk('spear',12),mk('tank')]}}),
  dv('turret',3,26,{box:1,tool:'e',ti:0,cont:{n:3,acc:['ammo'],items:[mk('ammo'),mk('ammo')]}}),
  dv('turret',17,24,{box:3,tool:'e',ti:1,cont:{n:2,acc:['ammo'],items:[mk('ammo')]}}),
  dv('turret',4,45,{px:ROOMS[4].R-24,box:4,tool:'e',ti:2,cont:{n:2,acc:['ammo'],items:[mk('ammo')]}}),
  dv('turret',1,13,{box:0,tool:'e',ti:3,cont:{n:2,acc:['ammo'],items:[mk('ammo')]}}),
  dv('nav',4,41,{box:4,tool:'e'}),
  dv('cargo',11,21,{px:ROOMS[11].R-22,cont:{n:16,items:[]}}),
  dv('bilge',13,16,{px:ROOMS[13].R-35,box:2,tool:'m'}),
  dv('engine',5,3,{box:2,tool:'m',px:ROOMS[5].L+41}),
  dv('bat',6,10,{box:-1,tool:'e',charge:60,rate:10}),
  dv('charger',6,15,{px:ROOMS[6].R-16,box:2,tool:'e',cont:{n:4,acc:['fuel','defib'],items:[mk('fuel'),Object.assign(mk('fuel'),{v:40})]}}),
  dv('reactor',6,13,{tool:'m',cont:{n:4,acc:['rod'],items:[rodA,rodB]}}),
  dv('o2',8,24,{box:3,tool:'e'}),
  dv('pump',13,12,{px:ROOMS[13].L+30,box:2,tool:'m',serve:[13,11,6,7]}),dv('pump',14,31,{box:3,tool:'m',serve:[14,17,8]}),
  dv('pump',5,7,{box:2,tool:'m',serve:[5],small:1,px:ROOMS[5].R-30}),dv('pump',2,17,{px:ROOMS[2].L+18,box:0,tool:'m',serve:[2,1,3],small:1}),dv('pump',15,39,{box:5,tool:'m',serve:[15,18],small:1}),
  dv('med',9,35,{cont:{n:16,items:[mk('tourn',3),mk('hemo',2),mk('med',3),mk('band',6),mk('suture',3),mk('splint',3),mk('gel',2),mk('anti',2),mk('abx',2),mk('plasma',2),mk('morph',2),mk('adr',2),mk('heat',2),mk('defib')]}}),
  dv('balA',10,5,{box:2,tool:'m'}),dv('balB',12,45,{box:5,tool:'m'}),
  dv('fab',15,41,{box:5,tool:'e',cont:{n:4,items:[]},job:null}),
  dv('stove',16,33,{px:ROOMS[16].L+46,box:1,tool:'e',job:null}),
  dv('fridge',16,31,{px:ROOMS[16].L+18,cont:{n:16,acc:['ration','can','meal','water','bread','flask'],items:[mk('ration',5),mk('ration',5),mk('ration',5),mk('bread',3),mk('can',5),mk('can',3),mk('water',4),mk('water',4)]}}),
  dv('purif',16,34,{px:ROOMS[16].L+72,box:1,tool:'m',pt:0,cont:{n:5,acc:['filter','filtd','water','flask'],items:[mk('filter'),mk('filter'),mk('water',2)]}}),
  dv('trash',15,43,{px:ROOMS[15].R-14,cont:{n:10,acc:JUNK,items:[]}}),
  dv('locker',16,38,{px:ROOMS[16].R-24,cont:{n:14,items:[mk('ext'),mk('wire',4),mk('fuel'),mk('fuel'),mk('tank'),mk('tank'),mk('spear',12),mk('ammo'),mk('band',6),mk('light'),mk('jug'),mk('jug'),mk('mask'),mk('mask'),mk('mask')]}}),
  dv('locker',18,46,{cont:{n:16,items:[Object.assign(mk('suit'),{arm:1}),Object.assign(mk('suit'),{hv:1}),mk('vest'),mk('helmet'),mk('mask'),mk('baton'),mk('baton'),mk('harp'),mk('harp'),mk('spear',12),mk('spear',12),mk('band',6),mk('morph',2),mk('splint',2),mk('light')]}}),
  dv('locker',19,50,{px:ROOMS[19].R-24,cont:{n:8,items:[mk('adr'),mk('med',2),mk('light'),mk('anti'),mk('gel')]}}),
  dv('magazine',21,53,{px:ROOMS[21].L+44,box:5,tool:'m',cont:{n:10,acc:['ammo'],items:[mk('ammo'),mk('ammo'),mk('ammo'),mk('ammo')]}}),
  dv('firectl',21,58,{px:ROOMS[21].R-24,box:5,tool:'e'}),
  dv('pump',22,58,{px:ROOMS[22].R-18,box:5,tool:'m',serve:[22,21,20],small:1}),
  dv('locker',20,53,{cont:{n:14,items:[mk('ammo'),mk('ammo'),mk('ammo'),mk('ammo'),mk('shells',12),mk('shells',12),mk('rounds',30),mk('rounds',30),mk('spear',12),mk('spear',12)]}}),
  dv('locker',20,57,{cont:{n:10,items:[mk('ammo'),mk('ammo'),mk('shotgun'),mk('smg'),mk('pistol'),mk('harp'),mk('baton')]}}),
  dv('locker',17,27,{px:ROOMS[17].R-24,cont:{n:12,items:[mk('rod'),mk('ammo'),mk('ammo'),mk('med',2),mk('weld'),mk('wrench'),mk('screw'),mk('cutter'),mk('oxy'),mk('pipe')]}}),
  dv('ebox',6,11,{tool:'e'})];
 if(typeof shipStock==='function')shipStock(devList);const dev=typeof shipBlank==='function'&&shipBlank()?blankDevs(dv):devList();if(typeof shipExtra==='function')shipExtra(dev,dv);
 if(typeof shipRI==='function')shipRI(dev,doors);
 const boxes=(typeof shipBlank==='function'&&shipBlank()?[]:[['Щит А',1,14],['Щит Б',3,29],['Щит В',7,21],['Щит Г',8,29],['Щит Д',4,43],['Щит Е',18,45]]).map((b,i)=>({k:'box',i,n:b[0],r:b[1],x:b[2],px:(b[2]+.5)*T,py:panelY(ROOMS[b[1]]),cond:100,wet:false,spark:0,tool:'e',main:true,offBot:null,wires:[]}));
 if(boxes.length){boxes[0].px=ROOMS[1].R-18;boxes[2].px=ROOMS[7].R-16;boxes[3].px=ROOMS[8].R-16;boxes[4].px=ROOMS[4].R-62;boxes[5].px=ROOMS[18].L+16}boxes.forEach(b=>{const r=ROOMS[b.r];b.px=clamp(b.px,r.L+14,r.R-14)});if(typeof shipBoxes==='function')shipBoxes(boxes);if(typeof shipFeeds==='function')shipFeeds(boxes);
 if(!RUN&&!dock)RUN={b:['shelf','shelf'],len:19000+lvl*2500,dg:1+lvl*.12,dest:-1};
 const L=dock?4000:RUN.len,ter=dock?flatTer(L):routeCave(L,RUN),cy0=dock?SCY:(tAt(ter.C,0)+tAt(ter.F,0))/2;
 const start=START;
 const skins=['#e8c39e','#c99a6e','#f1d2b4','#8d5a3b','#e0b48c','#d8a880','#f0c8a8','#a06a48','#e2bc94'],hairs=['#2a1a10','#6a3a1a','#d8b060','#111','#8a2a1a','#3a2a1a','#c0a070','#222','#5a3018'];
 const me=(typeof SAVE!=='undefined'&&SAVE&&SAVE.slot&&SAVE.crew[SAVE.slot]&&SAVE.crew[SAVE.slot].alive!==0)?SAVE.slot:(role==='gun'?'g0':role);
 const sp=(ro,pr,ti)=>typeof slotPost==='function'?slotPost(ro,pr,ti,dev):pr;
 const crew=(ROOMS.length?SLOTS:[]).map(([sl,ro,pr0,ti],i)=>{const pr=sp(ro,pr0,ti),r=ROOMS[pr],group=SLOTS.filter(q=>sp(q[1],q[2],q[3])===pr),gi=group.findIndex(q=>q[0]===sl),spawnX=group.length>1?r.L+40+gi*(r.wd*T-80)/Math.max(1,group.length-1):r.cx+rnd(-12,12),belt=[null,null,null,null],bag=[null,null,null,null,null,null,null,null];start[ro].forEach((a,j)=>belt[j]=mk(a[0],a[1]));const gear={h:null,v:null,f:null,k:null};if(ro==='eng')gear.k=mk('gloves');if(ro==='gun'||ro==='sec'){gear.h=mk('helmet');gear.v=mk('vest')}if(ro==='gun')bag[3]=mk('band',2);if(ro==='cap'){bag[0]=mk('card_cap');bag[1]=mk('flask')}if(ro==='sec'){bag[0]=mk('card_sec');bag[1]=mk('shotgun');bag[2]=mk('shells',12);bag[3]=mk('vest');bag[4]=mk('helmet')}if(ro==='gun')bag[0]=mk('card_gun');
  return{id:i,slot:sl,role:ro,ti:ti===undefined?-1:ti,post:pr,name:sl===me?'Ты':DEFN[i],bot:sl!==me,x:spawnX,y:r.floor,vx:0,vy:0,hp:100,ox:100,belt,bag,gear,hand:0,suit:null,out:false,room:pr,inp:{mx:0,my:0},act:false,face:1,anim:0,order:null,think:Math.random(),task:null,dclose:null,climb:false,cd:0,dead:false,uncon:false,skin:skins[i%skins.length],hair:hairs[(i*5)%hairs.length],sayT:0,sayS:'',st:'',drag:null,dragBy:null,swim:false,under:false,ground:true,lb:newBody(),aff:newAff()}});
 if(typeof crewSpawn==='function')crewSpawn(crew);
 const balanceX=shape&&ROOMS.length?ROOMS.reduce((v,r)=>v+r.cx*r.vol,0)/ROOMS.reduce((v,r)=>v+r.vol,0):SCX;
 const balanceY=shape&&ROOMS.length?ROOMS.reduce((v,r)=>v+(r.top+r.floor)*.5*r.vol,0)/ROOMS.reduce((v,r)=>v+r.vol,0):SCY;
 S={lvl,L,ter,grid,shape,cornerRadius:shape&&!shipD().square?T+7:0,balanceX,balanceY,tanks:dev.filter(d=>d.k==="balA"||d.k==="balB"),ra,da,doors,hull,dev,boxes,crew,P:crew.find(c=>!c.bot),
  rs:ROOMS.map(r=>({w:r.bal?r.vol*.5:0,o2:100,fire:0,soot:0,smoke:0,off:new Float32Array(r.nc),vel:new Float32Array(r.nc)})),
  sub:{x:dock?0:-SCX,y:cy0-SCY,vx:0,vy:0,p:0,thr:0,dvy:0,auto:false,balMan:false,balSet:[.5,.5],trimSet:0,out:45,set:40,autoR:true,temp:50,load:0,pw:1,ping:-99,hitCd:0,sinkT:0,over:0,depth:2600},
  gi:-1,bilge:{w:0,cap:36,dump:false,val:ROOMS.map(()=>false)},extStand:mk('ext'),
  mons:[],corpses:[],gibs:[],inside:[],debris:[],shots:[],lshots:[],pw:[],pl:[],items:[],msgs:[],spawns:[],con:null,view:false,gun:false,t:0,over:false,capOff:false,tasks:[]};
 if(dock){S.evT=1e9;S.vents=[];S.wrecks=[];S.mines=[];S.rocks=[];S.falls=[];S.currents=[];S.pod=null;S.samples=[];S.presT=1e9}else genSpawns();
 if(typeof applyPlan==='function')applyPlan(dev);if(typeof applyWires==='function')applyWires(dev,boxes.length);
 S.pfs=typeof shipPfs==='function'?shipPfs():[];S.lads=typeof shipLads==='function'?shipLads(doors):[{x:LX,y0:T,y1:(GH-1)*T},{x:LX2,y0:T,y1:(GH-1)*T}];
 S.D={};dev.forEach(d=>{if(!S.D[d.k])S.D[d.k]=d});S.locks=typeof shipLocks==='function'?shipLocks():[{r:0,od:S.doors[0],id:S.doors[1],dev:S.D.airlock}];
 boxes.forEach(b=>{b.wires=[{d:-1,hp:100,cl:0}];dev.forEach((d,k)=>{if(d.box===b.i){d.wi=b.wires.length;b.wires.push({d:k,hp:100,cl:b.wires.length})}})});
 S.turs=(typeof turList==='function'?turList(dev):TURP.map((q,i)=>({q,oi:i}))).map((e,i)=>Object.assign({},e.q,{type:(typeof shipD==='function'&&shipD()?.gt?.[e.oi])||(e.oi<4&&typeof SAVE!=='undefined'&&SAVE&&SAVE.tt&&SAVE.tt[e.oi])||'std',i,oi:e.oi,a:e.q.c,ch:1,bcd:0,man:null,aim:null,trig:false,pos:[0,0],dev:dev.find(d=>d.k==='turret'&&d.ti===i)}));S.D.lockerA=dev[0];S.D.lockerB=dev[3];
 S.adj=ROOMS.map(()=>[]);doors.forEach(d=>{if(d.outer)return;S.adj[d.a].push({d,to:d.b});S.adj[d.b].push({d,to:d.a})});
 S.seen={};S.up=(typeof SAVE!=='undefined'&&SAVE)?SAVE.up:{};
 if(typeof SAVE!=='undefined'&&SAVE){S.crew=S.crew.filter(c=>!c.bot||(SAVE.crew[c.slot]&&SAVE.crew[c.slot].alive));S.crew.forEach(c=>{if(c.bot&&SAVE.crew[c.slot])c.name=SAVE.crew[c.slot].n})}
 if(typeof holdApply==='function')holdApply();
 if(dock){S.docked=true;S.onSt=true;if(S.doors[0])S.doors[0].open=!ST||!ST.dm||ST.dm==='side';S.mis=[];if(!SAVE?.sbx&&typeof campCrew==='function')campCrew()}else if(typeof campSetup==='function')campSetup();
}

/* ===== утилиты ===== */
const lvlT=i=>S.rs[i].w/ROOMS[i].wd;
const EXT_STAND_ROOM=2;
function hasFactoryProps(i){
 return (typeof roomSi!=='function'||roomSi(i)===i)&&
        (typeof propsOff!=='function'||!propsOff(i));
}
function extStandPos(r=ROOMS[EXT_STAND_ROOM]){return [r.R-24,r.floor-32]}
function bilgeValvePos(i,r=ROOMS[i]){
 return [r.R-14,r.floor-((i===13||i===14)&&hasFactoryProps(i)?26:7)];
}
function surfAt(i,x){const r=ROOMS[i],base=r.floor-lvlT(i)*T,y=base-(x-r.cx)*Math.tan(S.sub.p);return clamp(y,r.top-2,r.floor)}
function waveAt(i,x){const r=ROOMS[i],rs=S.rs[i],c=clamp(((x-r.L)/6)|0,0,r.nc-1);return rs.off[c]}
function disturb(i,x,a){if(i<0)return;const r=ROOMS[i],rs=S.rs[i];if(rs.w<.05)return;const c=clamp(((x-r.L)/6)|0,0,r.nc-1);rs.vel[c]+=a;if(c>0)rs.vel[c-1]+=a*.5;if(c<r.nc-1)rs.vel[c+1]+=a*.5}
const TALL={purif:3.2,trash:1.4,bilge:2.2,reactor:2.2,engine:1.7,locker:2,rack:2.2,dive:2,o2:1.8,med:1.9,fab:2,balA:99,balB:99,airlock:99};// v146: насос шлюза герметичный — работает и не портится под водой (иначе шлюз не откачать после выхода)
const subm=d=>lvlT(d.r)>(TALL[d.k]||1.25);
const boxLive=(b,n=0)=>!!b&&b.cond>0&&b.main&&!b.wet&&(!(b.feed>=0)||n>16||boxLive(S.boxes[b.feed],n+1));
const SHED=['fab','charger','o2fill'],NOML={stove:10,engine:40,pump:12,o2:21,balA:8,balB:8,turret:14,nav:16,airlock:8,fab:22,bilge:20,o2fill:5,charger:8,bat:10};
function lineRating(d){return d.k==='pump'&&d.small?7:(NOML[d.k]||4)}
function panelRating(n){return Math.max(30,n*.9)}
function boxCap(i){let n=ROOMS.filter(r=>r.box===i&&!r.bal).length*1.5;for(const d of S.dev)if(d.box===i)n+=lineRating(d);return panelRating(n)}
function powered(d){if(d.box===undefined)return true;if(d.shed)return false;if(d.box===-1)return S.sub.pw>0;const b=S.boxes[d.box];return boxLive(b)&&d.on&&wOk(b.wires[d.wi])}
const WN=(b,w)=>w.d<0?'Освещение':DN[S.dev[w.d].k];
function wireDmg(b,a){const L=b.wires.filter(w=>w.hp>0);if(!L.length)return;const w=pick(L);const was=w.hp;w.hp=Math.max(0,w.hp-a);b.spark=Math.max(b.spark,.3);if(was>0&&w.hp<=0){toast(b.n+': сгорел провод — '+WN(b,w),'wb'+b.i+w.d);S.rs[b.r].smoke=Math.min(1,(S.rs[b.r].smoke||0)+.15);sfx('zap')}}
const hasMask=c=>!!c.suit||allInv(c).some(t=>t&&t.k==='mask');
function shockHit(c,why){hurt(c,14,{part:pick(['ra','la']),burn:28});c.stunT=1.8;c.act=false;burst(S.pl,c.x,c.y-30,'#bfe0ff',18,160);sfx('zap');toast((c.bot?c.name:'Ты')+': удар током!'+(why?' '+why:''),'shk'+c.id);if(c.bot)say(c,pick(['Ай! Током!','А-а-а! Ток!','Обесточьте щит!']))}
function shockP(c,wet){return(c.role==='eng'?(wet?.3:.05):(wet?.95:.6))*gloveK(c,wet)*(1-.1*lvOf(c,'e'))}
// резиновые перчатки (v143): сухие — почти не бьёт, мокрый щит — бьёт втрое реже
function gloveK(c,wet){return c&&worn(c,'gloves')?(wet?.3:.04):1}
const ok=d=>d.cond>0&&!subm(d)&&powered(d)&&!(d.gl>0);
const eff=d=>ok(d)?(d.box===undefined?1:S.sub.pw):0;
// рация экипажа: короткие сообщения в углу экрана (кто, где, что)
// помехи: далеко или за бортом — слова рвутся (на будущее: сигналы SOS аванпостов и обломков тоже через garble)
function radioNoise(c){const P=S.P;const[ax,ay]=c.out?L2W(c.x,c.y):L2W(c.x,c.y),[bx,by]=L2W(P.x,P.y);let d=hyp(ax-bx,ay-by);if(c.out!==P.out)d+=700;return clamp((d-450)/1400,0,.85)}
function garble(s,q){const N='▒░·—';let o='';for(const ch of s)o+=ch!==' '&&Math.random()<q?N[(Math.random()*4)|0]:ch;return o}
const TETHER=1700;
function radio(c,txt,key,cd){if(!S)return;if(!S.rseen)S.rseen={};if(key){if(S.rseen[key]&&S.t-S.rseen[key]<(cd||20))return;S.rseen[key]=S.t}if(!S.radio)S.radio=[];
 if(!c){toast(txt);return}// v160: «Тревога» без говорящего — не переговоры, а сообщение игры
 const q=c&&S.P&&c!==S.P?radioNoise(c):0;S.radio.push({id:S.radC=(S.radC||0)+1,n:c?c.name:'Тревога',col:c?ROLES[c.role].c:'#ff6b6b',txt:q>0?garble(txt,q):txt,t:S.t,q});if(S.radio.length>40)S.radio.shift();glog((c?c.name:'Тревога')+': '+txt,'РАЦИЯ');if(typeof sfx==='function')sfx('radio')}
// сообщения игры: все уходят в рацию строкой «система»; на экране — одна строка внизу (важное красным и дольше), одинаковые не повторяются
const TOAST_BAD=/!|погиб|Пробоина|Перегрев|пожар|Тварь|Буравчик|затоп|Мина/i;
// технические сообщения (замыкания, двери, гибель ботов) — только в консоль (Ё), не на экран и не в рацию
const TOAST_TECH=/опытнее|замыкан|[Дд]вер[ьиейюя]|погиб\(ла\)/;
function toast(s,key){if(TOAST_TECH.test(s)){if(key){if(S.seen[key]&&S.t-S.seen[key]<8)return;S.seen[key]=S.t}glog(s,'ТЕХ');if(typeof clog==='function')clog(s);return}if(key){if(S.seen[key]&&S.t-S.seen[key]<8)return;S.seen[key]=S.t}const bad=TOAST_BAD.test(s)&&!/уничтож|заделан|потушен/i.test(s);if(!S.radio)S.radio=[];
 // v160: рация — только переговоры людей; сообщения игры — всплывающая строка и журнал (Ё)
 glog(s);if(typeof clog==='function')clog(s);
 S.msgs=[{s,t:bad?3.2:2.2,bad}]}
function L2W(lx,ly){const c=Math.cos(S.sub.p),s=Math.sin(S.sub.p),dx=lx-SCX,dy=ly-SCY;return[S.sub.x+SCX+dx*c-dy*s,S.sub.y+SCY+dx*s+dy*c]}
function W2L(wx,wy){const c=Math.cos(S.sub.p),s=Math.sin(S.sub.p),dx=wx-S.sub.x-SCX,dy=wy-S.sub.y-SCY;return[SCX+dx*c+dy*s,SCY-dx*s+dy*c]}
function solidIn(tx,ty){if(ty<0||ty>=GH||tx<0||tx>=GW)return false;const g=S.grid[ty][tx];if(g===2&&S.brkP&&S.brkP.size&&S.brkP.has(ty*GW+tx))return false;if(g===1||g===2){const d=S.da[ty][tx];return!(d>=0&&S.doors[d].open)}return false}
function solidOut(tx,ty){if(ty<0||ty>=GH||tx<0||tx>=GW)return false;const g=S.grid[ty][tx];if(g===0)return false;const d=S.da[ty][tx];return!(d>=0&&S.doors[d].open)}
function hitBox(x0,y0,x1,y1,sol){for(let ty=Math.floor(y0/T);ty<=Math.floor(y1/T);ty++)for(let tx=Math.floor(x0/T);tx<=Math.floor(x1/T);tx++)if(sol(tx,ty))return true;return false}
function mv(o,dt,sol,hw,hh){
 o.ground=false;let nx=o.x+o.vx*dt;
 if(hitBox(nx-hw,o.y-hh,nx+hw,o.y-.01,sol)){nx=o.vx>0?Math.floor((nx+hw)/T)*T-hw-.01:Math.ceil((nx-hw)/T)*T+hw+.01;if(hitBox(nx-hw,o.y-hh,nx+hw,o.y-.01,sol))nx=o.x;if(o.knock>0){if(Math.abs(o.vx)>120&&typeof sfx==='function')sfx('thud',.4);o.vx=-o.vx*.45}else o.vx=0}
 o.x=nx;let ny=o.y+o.vy*dt;
 if(hitBox(o.x-hw,ny-hh,o.x+hw,ny-.01,sol)){if(o.vy>0){ny=Math.floor(ny/T)*T;o.ground=true}else ny=Math.ceil((ny-hh)/T)*T+hh+.01;if(hitBox(o.x-hw,ny-hh,o.x+hw,ny-.01,sol))ny=o.y;o.vy=0}
 o.y=ny;
}
function doorFree(d){const x0=d.x*T,x1=x0+T,y0=d.y0*T,y1=(d.y1+1)*T;
 for(const c of S.crew)if(!c.dead&&!c.out&&c.x+7>x0&&c.x-7<x1&&c.y>y0&&c.y-38<y1)return false;
 for(const m of S.inside)if(m.x+8>x0&&m.x-8<x1&&m.y>y0&&m.y-14<y1)return false;return true}
function setDoor(d,open){if(d.open===open)return true;if(!open&&d.broken){if(!d.bt||S.t-d.bt>3){d.bt=S.t;toast('Дверь выломана — сначала завари её')}return false}if(!open&&!doorFree(d))return false;d.open=open;if(typeof sfxAt==='function')sfxAt(open?'door':'doorc',(d.x+.5)*T,d.v?(d.y1+1)*T-30:(d.y0+.5)*T,d.a);return true}
// точка крепления троса — у наружной двери шлюза, через который вышел
function lockAnc(c){const L=(S.locks||[])[c.lk||0]||{od:S.doors[0],r:0},d=L.od,lf=d.x<ROOMS[L.r].x0;return[lf?d.x*T-30:(d.x+1)*T+30,(d.y0+1)*T+10,L,lf]}
function lockOf(d){return(S.locks&&S.locks.find(L=>L.dev===d))||{r:0,od:S.doors[0],id:S.doors[1],dev:d}}
function canOpen(c,d){if(c&&c.bot&&!c.pris&&!d.open&&S.locks&&S.locks.some(L=>d===L.id&&c.room!==L.r&&(L.od.open||S.rs[L.r].w>ROOMS[L.r].vol*.3)))return false;return!c||!d.lock||d.open||d.broken||c.escort||(!c.pris&&(doorEmerg(d.a)||doorEmerg(d.b)))||hasKey(c,d)}
// аварийная разблокировка: вода, пожар или тварь в одной из комнат у двери — запертая дверь открывается всем, кроме заключённых
function doorEmerg(i){const r=S.rs[i];return!!r&&(r.w>2||r.fire>.15||S.inside.some(m=>m.room===i&&m.hp>0&&!m.rm))}
const hasKey=(c,d)=>!d.lock||allInv(c).some(t=>t&&LOCKS[d.lock].includes(t.k));
// «Попросить открыть»: ближайший член экипажа с нужной ключ-картой идёт к двери и открывает
function askOpen(d){const P=S.P;if(S.reqOpen&&S.reqOpen.d===d&&S.t-S.reqOpen.t<25&&S.reqOpen.b&&!S.reqOpen.b.dead){toast('Уже попросил — '+S.reqOpen.b.name+' идёт открывать','ask');return}
 const L=S.crew.filter(c=>c.bot&&!c.dead&&!c.uncon&&!c.pris&&!c.out&&c.order!=='fight'&&hasKey(c,d));
 if(!L.length){toast('Ни у кого на борту нет ключ-карты '+LOCKN[d.lock],'askn');sfx('deny');d.deny=1.2;return}
 const dx=(d.x+.5)*T,b=L.sort((a,q)=>Math.abs(a.x-dx)+(a.room===P.room?0:200)-Math.abs(q.x-dx)-(q.room===P.room?0:200))[0];
 const R=d.a===P.room||d.b===P.room?P.room:d.a;b.openReq={d,t:S.t,r:R};S.reqOpen={d,t:S.t,b};
 radio(P,b.name+', открой '+(d.v?'дверь':'люк')+' в «'+ROOMS[d.a===R?d.b:d.a].n+'»');radio(b,'Понял, иду открывать.');sfx('click')}
function bfs(a,b,c){if(a===b)return[];const prev=new Array(ROOMS.length).fill(null),q=[a],vis={[a]:1};
 while(q.length){const r=q.shift();if(r===b)break;for(const e of S.adj[r])if(!vis[e.to]&&canOpen(c,e.d)){vis[e.to]=1;prev[e.to]={from:r,e};q.push(e.to)}}
 if(!prev[b])return null;const p=[];let r=b;while(r!==a){p.unshift(prev[r].e);r=prev[r].from}return p}
function nearestRoom(from,f){const q=[from],vis={[from]:1};while(q.length){const r=q.shift();if(f(r))return r;for(const e of S.adj[r])if(!vis[e.to]){vis[e.to]=1;q.push(e.to)}}return-1}
function boxDist(c,px,py){const dx=Math.max(c.x-7-px,0,px-(c.x+7)),dy=Math.max(c.y-38-py,0,py-c.y);return hyp(dx,dy)}
function tileW(h){return L2W((h.x+.5)*T,(h.y+.5)*T)}
// автоматика дифферента: заранее перекачивает баки против веса воды в отсеках (до предела баков)
// цели баков: сохраняем разницу (дифферент) важнее средней глубины, если один бак упёрся
function balTarget(bt,trim,sg){let a=bt+trim,b=bt-trim;const o=Math.max(0,Math.max(a,b)-1);a-=o;b-=o;const u=Math.max(0,-Math.min(a,b));a+=u;b+=u;return clamp(sg>0?a:b,0,1)}
function waterMoment(tanks){
 const x=S.balanceX;
 let m=S.bilge.w*((S.shape?S.D.bilge.px:16.5*T)-x)/T;
 ROOMS.forEach((r,i)=>{if(tanks||!r.bal)m+=S.rs[i].w*(S.shape?tankArm(r):(r.cx-x)/T)});
 return m
}
function trimFF(){return clamp(waterMoment(false)/700,-.5,.5)}
function floodFrac(){let w=0,v=0;ROOMS.forEach((r,i)=>{if(!r.bal){w+=S.rs[i].w;v+=r.vol}});return w/v}
const safeRoom=i=>!ROOMS[i].bal&&lvlT(i)/ROOMS[i].ht<.45&&S.rs[i].o2>30&&S.rs[i].fire<.15&&S.rs[i].smoke<.4;
/* форма корпуса для столкновений (в координатах лодки) */
const HB={cx:NOSE/2,hx:NOSE/2+12,cy:SCY,hy:SCY+12,r:62};
function lenSync(){WINS.length=0;for(const w of WINS0)WINS.push(w.replace('N',HR));TURP[2].lx=NOSE+8;HB.cx=NOSE/2;HB.hx=NOSE/2+12}
function sdSub(lx,ly){if(S?.shape)return skinDistance(lx,ly);
 let qx=Math.abs(lx-HB.cx)-HB.hx+HB.r,qy=Math.abs(ly-HB.cy)-HB.hy+HB.r;
 const a=hyp(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-HB.r;
 qx=Math.abs(lx-20.5*T)-2.5*T+6;qy=Math.abs(ly+16)-16+6;
 const b=hyp(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-6;
 return Math.min(a,b)}
function pushOut(p,rad){const[lx,ly]=W2L(p.x,p.y),d=sdSub(lx,ly);if(d>=rad)return d;
 const gx=sdSub(lx+1,ly)-sdSub(lx-1,ly),gy=sdSub(lx,ly+1)-sdSub(lx,ly-1),gl=hyp(gx,gy)||1,nx=gx/gl,ny=gy/gl;
 const[wx,wy]=L2W(lx+nx*(rad-d),ly+ny*(rad-d));p.x=wx;p.y=wy;
 if(p.vx!==undefined){const c=Math.cos(S.sub.p),s=Math.sin(S.sub.p),wnx=nx*c-ny*s,wny=nx*s+ny*c,vn=p.vx*wnx+p.vy*wny;if(vn<0){p.vx-=vn*wnx*1.3;p.vy-=vn*wny*1.3}}
 return d}
// только внешняя обшивка (у внутренних стен нормаль нулевая — за них твари цепляться не должны)
// тварь заплывает внутрь через пробоину: короткий рывок от наружной стороны обшивки в отсек
function swimIn(h,o){const cx=(h.x+.5)*T,cy=(h.y+.5)*T,sx=cx+h.nx*T*.6,sy=cy+h.ny*T*.6+10,R=ROOMS[h.room],tx=clamp(cx-h.nx*T*1.2,R.L+12,R.R-12),ty=h.ny>0?R.floor:h.ny<0?R.top+30:clamp(cy+12,R.top+20,R.floor);
 burst(S.pl,cx,cy,'#9fd8ff',14,120);sfx('breach');return Object.assign({x:sx,y:sy,vx:(tx-sx)/.45,vy:(ty-sy)/.45,enterT:.45,room:h.room,cd:.5,flash:0,ph:0},o)}
// взрывоопасные баллоны (кислород для резака сильнее, воздушные слабее) рвутся в огне
const BOOMK={oxy:1,tank:.55};
// пожар в пространстве: очаг fx, пламя охватывает отсек по мере силы огня; дым — слой под потолком
function fireSpan(i){const rs=S.rs[i],r=ROOMS[i];if(rs.fx===undefined)rs.fx=r.cx+rnd(-r.wd*T*.3,r.wd*T*.3);const w=r.wd*T*(.12+rs.fire*.95);return[Math.max(r.L,rs.fx-w/2),Math.min(r.R,rs.fx+w/2)]}
function inFire(c){const rs=S.rs[c.room];if(!rs||rs.fire<=0)return 0;const[a,b]=fireSpan(c.room);return c.x>a-8&&c.x<b+8?1:0}
function smokeY(i){const r=ROOMS[i];return r.top+r.ht*T*Math.min(1,S.rs[i].smoke*1.25)}
function ignite(i,x,a){const rs=S.rs[i];if(rs.fire<=0||rs.fx===undefined)rs.fx=x;rs.fire=Math.max(rs.fire,a)}
// плита: 2 пайка из холодильника → горячий обед; пайки портятся, если вода в отсеке выше трети
function cookStart(){const SV=S.dev.find(d=>d.k==='stove'),fr=S.dev.find(d=>d.k==='fridge');if(!SV||SV.job||!fr)return false;let n=fr.cont.items.reduce((a,q)=>a+(q.k==='ration'?q.n:0),0);if(n<1)return false;
 let need=1;for(let i=fr.cont.items.length-1;i>=0&&need>0;i--){const q=fr.cont.items[i];if(q.k!=='ration')continue;const m=Math.min(need,q.n);q.n-=m;need-=m;if(q.n<=0)fr.cont.items.splice(i,1)}SV.job={t:20};sfx('switch');return true}
function spoilFood(){let lost=0;for(const d of S.dev){if(!d.cont||ROOMS[d.r].bal)continue;if(lvlT(d.r)/ROOMS[d.r].ht<.33)continue;const b=d.cont.items.length;d.cont.items=d.cont.items.filter(q=>{if(q.k==='ration'){lost+=q.n;return false}return true});}
 S.items=S.items.filter(q=>{if(q.it.k!=='ration')return true;const r=S.ra[Math.floor((q.y-4)/T)]&&S.ra[Math.floor((q.y-4)/T)][Math.floor(q.x/T)];if(r>=0&&surfAt(r,q.x)<q.y-4){lost+=q.it.n;return false}return true});
 if(lost)toast('Вода испортила пайки: −'+lost,'spoil')}
// разрыв тяжёлого снаряда: урон по площади тварям и трупам
function heavyBoom(s){if(s.boomed)return;s.boomed=1;s.l=0;burst(S.pw,s.x,s.y,'#ffb050',40,240);burst(S.pw,s.x,s.y,'#fff4c0',14,140);sfx('boom',.9);shake=Math.max(shake,.35);
 for(const m of S.mons){const d=hyp(m.x-s.x,m.y-s.y);if(d<130){m.hp-=60*(1-d/150);m.flash=1;if(m.hp<=0)m.gib=1}}
 if(S.corpses)for(const c of S.corpses)if(hyp(c.x-s.x,c.y-s.y)<130){c.dead=1;gibBody(c.t,c.x,c.y,c.ang,0,0,c.seg,c.big)}if(S.corpses)S.corpses=S.corpses.filter(c=>!c.dead)}
function boomCheck(){ROOMS.forEach((r,i)=>{const f=S.rs[i].fire;if(f<.25)return;const C=[];
  for(const d of S.dev)if(d.r===i&&d.cont)d.cont.items.forEach(it=>{if(BOOMK[it.k])C.push({ci:d.cont.items,it,x:d.px,y:d.py-30})});
  for(const c of S.crew)if(!c.dead&&!c.out&&c.room===i){for(const a of[c.belt,c.bag])a.forEach((it,j)=>{if(it&&BOOMK[it.k])C.push({a,j,it,x:c.x,y:c.y-24})});if(c.suit&&c.suit.tank&&c.suit.tank.v>5&&f>.6)C.push({suit:c.suit,it:c.suit.tank,x:c.x,y:c.y-24})}
  for(const q of S.items){const rr=S.ra[Math.floor((q.y-4)/T)]&&S.ra[Math.floor((q.y-4)/T)][Math.floor(q.x/T)];if(rr===i&&BOOMK[q.it.k])C.push({item:q,it:q.it,x:q.x,y:q.y})}
  for(const e of C){if(Math.random()>f*.09*(e.it.v>10?1:.3))continue;const pw=BOOMK[e.it.k]*(.4+e.it.v/170);if(e.suit)e.suit.tank=null;else if(e.item)e.item.dead=1;else if(e.ci)e.ci.splice(e.ci.indexOf(e.it),1);else e.a[e.j]=null;explode(i,e.x,e.y,pw);invDirty=1;break}});
 S.items=S.items.filter(q=>!q.dead)}
function explode(room,x,y,pw){sfx('boom',1);if(S.rs[room].fire<=0)S.rs[room].fx=x;shake=Math.max(shake,.5+pw*.6);burst(S.pl,x,y,'#ffb050',50,260*pw);burst(S.pl,x,y,'#fff4c0',20,160);S.rs[room].fire=Math.min(1,S.rs[room].fire+.3*pw);S.rs[room].smoke=Math.min(1,(S.rs[room].smoke||0)+.4);
 for(const c of S.crew)if(!c.dead&&!c.out){const d=hyp(c.x-x,c.y-24-y);if(d<110*pw+30)hurt(c,(55*pw)*(1-d/(110*pw+40)),{burn:30*pw,bleed:.6,kx:c.x-x,kind:'blast',sever:d<60?.15*pw:0})}
 for(const h of S.hull){const d=hyp((h.x+.5)*T-x,(h.y+.5)*T-y);if(d<70*pw+20)dmgTile(h,60*pw*(1-d/(70*pw+40)))}
 for(const d of S.dev)if(d.r===room&&hyp(d.px-x,d.py-30-y)<90*pw+20)d.cond=Math.max(0,d.cond-40*pw);
 for(const d of S.doors){const dx=(d.x+.5)*T,dy=d.v?(d.y0+d.y1+1)/2*T:(d.y0+.5)*T;if(hyp(dx-x,dy-y)<80*pw+20){d.hp=Math.max(0,d.hp-60*pw);if(d.hp<=0){d.broken=true;d.open=true}}}
 for(const m of S.inside)if(hyp(m.x-x,m.y-y)<100*pw+20)m.hp-=80*pw;
 if(typeof brkBlast==='function')brkBlast(x,y,70*pw+30,60*pw);
 toast('Взрыв баллона: '+ROOMS[room].n+'!');radio(null,'Взрыв в отсеке «'+ROOMS[room].n+'»!','boom'+room,5)}
// большие пробоины: малёк пролезает в 1 пробитую клетку, иглорыб и хребтовик — от 2 соседних; нужна вода в отсеке
const HOLEN={mite:1,dart:2,spine:2};
function breachFor(lx,ly,need){for(const h of S.hull){if(h.hp>0||(!h.nx&&!h.ny)||h.room<0||ROOMS[h.room].bal)continue;if(hyp(lx-(h.x+.5)*T,ly-(h.y+.5)*T)>70)continue;
  if(S.rs[h.room].w/ROOMS[h.room].vol<.35)continue;let n=1;if(need>1)for(const q of S.hull)if(q!==h&&q.hp<=0&&Math.abs(q.x-h.x)+Math.abs(q.y-h.y)===1)n++;if(n>=need)return h}return null}
function nearHullL(lx,ly){let best=null,bd=1e9;for(const h of S.hull){if(!h.nx&&!h.ny)continue;const d=hyp(lx-(h.x+.5)*T,ly-(h.y+.5)*T);if(d<bd){bd=d;best=h}}return best}
// наружные узлы: гребной винт (корма) и купол сонара (нос); чинятся только снаружи сваркой
function extParts(){if(S.shape&&!S.ext){
 const part=(left,n)=>{const [x,y]=skinEnd(left),nx=left?-1:1;return {n,x:x/T-.5+nx*.55,y:y/T-.5,nx,ny:0,hp:100,ext:1}};
 S.ext={prop:part(true,'Гребной винт'),sonar:part(false,'Купол сонара')}
}if(!S.ext)S.ext={prop:{n:'Гребной винт',x:-1,y:7,nx:-1,ny:0,hp:100,ext:1},sonar:{n:'Купол сонара',x:GW,y:7,nx:1,ny:0,hp:100,ext:1}};return S.ext}
function extHit(h,a){const E=extParts();for(const[k,cond]of[['prop',h.x<=3],['sonar',h.x>=HR-2]]){if(!cond)continue;if(a<10)continue;const q=E[k],was=q.hp;q.hp=Math.max(0,q.hp-a*.06);if(was>=50&&q.hp<50)radio(null,q.n+' повреждён'+(k==='prop'?' — тяга падает':' — сонар видит хуже')+'. Нужен ремонт снаружи','ext'+k,30)}}
function pfShake(ch){for(const c of S.crew)if(c.onPf&&!c.dead&&Math.random()<ch){c.dropT=.5;c.vx+=rnd(-90,90);if(c===S.P)toast('Тряхнуло — слетел с платформы!','pfs')}}
function dmgTile(h,a){if(typeof eHit==='function')eHit(h,a);if(typeof ventHit==='function')ventHit(h,a);if(a>=15&&S.pfs&&S.pfs.length)pfShake(.5);if(h.nx||h.ny)extHit(h,a);if(S.P&&(S.P.out||S.P.room===h.room||a>=15))sfx(a>=15?'boom':'hit',Math.min(1,a/30));a*=(h.win?1.4:h.hv?.55:1)*(1-.15*UP('hull'))*DF().d;const was=h.hp;h.hp=Math.max(0,h.hp-a);const[wx,wy]=tileW(h);
 for(let i=0;i<8;i++)S.pw.push({x:wx,y:wy,vx:rnd(-80,80),vy:rnd(-80,80),l:.6,c:'#c8d4d8',s:2});
 if(h.room>=0){const ix=(h.x+.5)*T-h.nx*10,iy=(h.y+.5)*T-h.ny*10;S.pl.push({x:ix,y:iy,vx:-h.nx*80,vy:-h.ny*80,l:.4,c:'#e8f0f0',s:3,g:1});
  const n=Math.min(10,a/3|0);for(let k=0;k<n;k++)S.pl.push({x:ix,y:iy,vx:-h.nx*rnd(60,220)+rnd(-90,90),vy:-h.ny*rnd(60,220)+rnd(-120,40),l:rnd(.4,.9),c:'#9aa8ae',s:rnd(1.5,3.5),g:1,shard:1});
  for(let k=0;k<6;k++)S.pl.push({x:ix,y:iy,vx:rnd(-160,160),vy:rnd(-160,60),l:.25,c:'#ffd36b',s:1.6,g:1});
  if(a>=12)for(const c of S.crew)if(!c.dead&&!c.out&&c.room===h.room&&hyp(c.x-ix,c.y-20-iy)<70)hurt(c,a*.25,{bleed:.5,frac:a>=20?.2:0});
  if((was>=50&&h.hp<50)||(was>0&&h.hp<=0)){for(let k=0;k<3+(h.hp<=0?3:0);k++)S.debris.push({x:ix,y:iy,vx:-h.nx*rnd(50,180)+rnd(-60,60),vy:-h.ny*rnd(50,160)-rnd(20,120),a:rnd(0,6),va:rnd(-12,12),s:rnd(2.5,5),c:pick(['#7a8a90','#5a6a70','#9aa8ae','#4a565c'])});if(S.debris.length>90)S.debris.splice(0,S.debris.length-90)}}
 shake=Math.max(shake,!S.P.out&&S.P.room===h.room?.4:.15);
 if(was>=60&&h.hp<60&&h.room>=0){toast('Пробоина: '+ROOMS[h.room].n,'br'+h.room);shout(h.room,'breach');sfx('alarm')}
 try{if(!S.P.out&&S.P.room===h.room&&navigator.vibrate)navigator.vibrate(40)}catch(e){}}
const allInv=c=>[...c.belt,...c.bag,c.lh||null,...(c.gear?[c.gear.h,c.gear.v,c.gear.f,c.gear.k]:[])];
// надето ли (ячейки снаряжения «голова / тело / ноги»); боты по-старому — достаточно иметь при себе
function worn(c,k){const g=c.gear;return!!g&&[g.h,g.v,g.f,g.k].some(q=>q&&q.k===k)||!!c.bot&&!!findItem(c,k)}
// аварийный маяк: включённый в поясе, рюкзаке или левой руке
function sosOf(c){for(const it of[...c.belt,...c.bag,c.lh])if(it&&it.k==='sos'&&it.on&&it.v>0)return it;return null}
function sosToggle(c,it){if(!it.on&&it.v<=0){if(!c.bot)toast('Маяк разряжен — перетащи на него аккумулятор','sos0');sfx('deny');return}it.on=!it.on;sfxC('beep',c);if(!c.bot){toast(it.on?'Маяк SOS включён: сонары видят, где ты':'Маяк SOS выключен','sost');invDirty=1}}
// пенный пистолет: залп заделывает все повреждения корпуса вокруг точки прицела
function foamShot(c,it){if(it.v<25){if(!c.bot)toast('Баллон пуст — перетащи на пистолет новый баллон с пеной','fm0');sfx('deny');return}
 let ax=c.aim?c.aim[0]:c.x+c.face*44,ay=c.aim?c.aim[1]:c.y-30;const dx=ax-c.x,dy=ay-(c.y-30),dl=hyp(dx,dy);if(dl>140){ax=c.x+dx/dl*140;ay=c.y-30+dy/dl*140}
 let n=0;for(const h of S.hull){if(h.hp>=100)continue;if(!c.out&&h.room!==c.room)continue;if(hyp((h.x+.5)*T-ax,(h.y+.5)*T-ay)<68){h.hp=100;n++}}
 it.v=Math.max(0,it.v-25);c.using=[ax,ay];const vx=ax-c.x,vy=ay-(c.y-30),vl=hyp(vx,vy)||1;
 for(let i=0;i<26;i++){const s=rnd(170,280);S.pl.push({x:c.x+c.face*14,y:c.y-30,vx:vx/vl*s+rnd(-40,40),vy:vy/vl*s+rnd(-40,40),l:rnd(.35,.7),c:i%3?'#f2e8bc':'#fffbe8',s:rnd(4,7)})}
 burst(S.pl,ax,ay,'#f4ecc8',22,90);sfxC('fill',c);if(n)gain(c,'w',2);
 if(!c.bot)toast(n?'Пена схватилась: заделано повреждений — '+n+(it.v<25?'. Баллон пуст':''):'Пена ушла впустую — целься в трещину или пробоину','fmr')}
// дуло оружия: точка из отрисовки (c._mz), если свежая; иначе у груди
function muzzleAt(c,a0){const ok=c._mz&&S.t-c._mz[2]<.25&&hyp(c._mz[0]-c.x,c._mz[1]-c.y+30)<40;return ok?[c._mz[0],c._mz[1]]:[c.x+c.face*3+Math.cos(a0)*17,c.y-33+Math.sin(a0)*17]}
function findItem(c,k){for(let i=0;i<4;i++)if(c.belt[i]&&c.belt[i].k===k)return{a:c.belt,i};for(let i=0;i<8;i++)if(c.bag[i]&&c.bag[i].k===k)return{a:c.bag,i};if(c.lh&&c.lh.k===k)return{a:c,i:'lh'};return null}
// левая рука: c.lh — отдельная ячейка; правая — выбранная ячейка пояса (held). Фонарь светит из любой руки, налобник — из инвентаря.
const inHands=(c,k)=>{const r=held(c);return r&&r.k===k&&r||c.lh&&c.lh.k===k&&c.lh||null};
const lightOf=c=>{if(c.dead)return null;if(c.suit)return'suit';const L=inHands(c,'light');if(L&&L.v>0)return'hand';const h=findItem(c,'hlamp');if(h&&h.a[h.i].v>0)return'head';return null};
const has=(c,k)=>!!findItem(c,k);
function give(c,it){
 if(IT[it.k].st)for(const a of[c.belt,c.bag])for(const s of a)if(s&&s.k===it.k&&s.n<IT[it.k].st){const m=Math.min(it.n,IT[it.k].st-s.n);s.n+=m;it.n-=m;if(it.n<=0)return true}
 for(const a of[c.belt,c.bag]){const j=a.findIndex(s=>!s);if(j>=0){a[j]=it;return true}}return false}
function takeOne(c,k){const f=findItem(c,k);if(!f)return null;const it=f.a[f.i];if(it.n>1){it.n--;return mk(k)}f.a[f.i]=null;return it}
function toHand(c,k){for(let i=0;i<4;i++)if(c.belt[i]&&c.belt[i].k===k){c.hand=i;return true}
 const f=findItem(c,k);if(!f)return false;let j=c.belt.findIndex(s=>!s);if(j<0)j=c.hand;const t=c.belt[j];c.belt[j]=f.a[f.i];f.a[f.i]=t;c.hand=j;return true}
const held=c=>c.belt[c.hand];
function useExtStand(c){
 if(!S.extStand){
  if(held(c)?.k==='ext'){S.extStand=held(c);c.belt[c.hand]=null}
  else if(c.lh?.k==='ext'){S.extStand=c.lh;c.lh=null}
  else{toast('Возьми огнетушитель в руку, чтобы поставить его на стойку');return}
 }else{
  let slot=c.hand>=0&&!held(c)?c.hand:c.belt.findIndex(item=>!item);
  if(slot<0){
   const space=c.bag.findIndex(item=>!item);
   if(space<0){toast('Инвентарь полон');return}
   slot=Math.max(0,c.hand);
   c.bag[space]=c.belt[slot];
  }
  c.belt[slot]=S.extStand;
  c.hand=slot;
  S.extStand=null;
 }
 sfx('pick');
 invDirty=1;
 toast(S.extStand?'Огнетушитель на стойке':'Огнетушитель в правой руке');
}

/* ===== главный шаг ===== */
function update(dt){
 S.t+=dt;const sub=S.sub,D=S.D;hoseTick(dt);
 // --- электросеть
 const boxLoad=S.boxes.map(()=>0);
 for(const d of S.dev){d.need=0;if(d.box===undefined||!d.on||d.cond<=0||subm(d)||d.shed)continue;
  if(d.box>=0){const b=S.boxes[d.box];if(!boxLive(b)||!wOk(b.wires[d.wi]))continue}
  switch(d.k){case'engine':d.need=Math.abs(sub.thr)*40;break;case'pump':d.need=d.work?(d.small?7:12):.5;break;case'o2':d.need=15+(d.vent!==false?6:0);break;case'balA':case'balB':d.need=d.mv?8:0;break;
   case'turret':d.need=S.turs[d.ti].ch<1?14:1;break;case'nav':d.need=6+(S.t-sub.ping<1?10:0);break;case'airlock':d.need=d.drain?8:1;break;
   case'fab':d.need=d.job?22:0;break;case'stove':d.need=d.job?10:0;break;case'purif':d.need=d.work?6:0;break;case'charger':d.need=d.cont.items.some(t=>t.v<100)?8:0;break;case'bilge':d.need=S.bilge.dump?20:.5;break;case'o2fill':d.need=d.cont.items.some(t=>t.v<100)?5:0;break;case'bat':d.need=d.charge<100?d.rate:0;break}
  if(d.box>=0)boxLoad[d.box]+=d.need}
 S.boxes.forEach((b,i)=>{b.lights=boxLive(b)&&wOk(b.wires[0])?ROOMS.filter(r=>r.box===i&&!r.bal).length*1.5*(sub.shed?.35:1):0;boxLoad[i]+=b.lights});
 // перегрузка щита: больше BOXCAP — греется, на пределе выбивает автомат
 if(typeof boxShorts==='function')boxShorts(dt);if(typeof cabStep==='function'){cabStep();tstStep(dt)}S.boxes.forEach((b,i)=>{const L=boxLoad[i];b.load=L;if(!b.cap)b.cap=boxCap(i);b.heat=clamp((b.heat||0)+(L>b.cap?(L-b.cap)*.025:-.08)*dt,0,1.05);if(b.heat>.6&&Math.random()<dt*.5&&!(typeof boxTripLoad==='function'&&boxTripLoad(b)))wireDmg(b,2*dt);
  if(b.heat>=1&&b.main){b.main=false;b.heat=.7;b.spark=1;sfx('switch');toast(b.n+': перегрузка — выбило автомат','ovb'+i);radio(null,b.n+' перегружен, автомат выбило. Отключи лишние линии и включи рубильник','ovb'+i,20)}});
 let load=S.dev.reduce((a,d)=>a+d.need,0)+boxLoad.reduce((a,b,i)=>a+S.boxes[i].lights,0);sub.load=load;
 // несколько машин одного вида: главной считается исправная и сухая, реакторы и аккумуляторы складывают мощность
 const RS=S.dev.filter(d=>d.k==='reactor'),BS=S.dev.filter(d=>d.k==='bat');
 for(const k of MULTI){const L=S.dev.filter(d=>d.k===k);if(L.length>1)D[k]=L.find(d=>d.cond>0&&!subm(d)&&d.on!==false)||L[0]}
 const R=D.reactor,rods=RS.flatMap(q=>q.cont.items.filter(r=>r.k==='rod')),live=rods.filter(r=>r.v>0).length;
 const rok=RS.some(q=>q.cond>0&&!subm(q)),maxOut=RS.reduce((a,q)=>{if(q.cond<=0||subm(q))return a;const n=q.cont.items.filter(r=>r.k==='rod'&&r.v>0).length;return a+Math.min(140+20*UP('reac'),n*60)*(.5+.5*q.cond/100)},0);
 const tgt=sub.autoR&&rok?load*1.03+1:sub.set*1.2;
 const rate=sub.autoR?80:30;sub.out+=clamp(tgt-sub.out,-rate*dt,rate*dt);sub.out=clamp(sub.out,0,maxOut);
 if(BS.length>1)D.bat=BS.filter(q=>q.cond>0&&!subm(q)).sort((a,b)=>b.charge-a.charge)[0]||BS[0];const B=D.bat;let avail=sub.out;
 for(const q of BS){if(avail>=load)break;if(q.cond>0&&!subm(q)&&q.charge>0){const dis=Math.min(load-avail,30);avail+=dis;q.charge=Math.max(0,q.charge-dis*.08*dt*(1-.2*UP('bat')))}}
 const pw=sub.pw=load>0?Math.min(1,avail/load):1;
 {const cap=maxOut+BS.reduce((a,q)=>a+(q.cond>0&&q.charge>2?30:0),0);sub.shT=load>cap*1.05&&load>10?(sub.shT||0)+dt:0;if(!sub.shed&&sub.shT>3){sub.shed=true;for(const d of S.dev)if(SHED.includes(d.k))d.shed=true;toast('Не хватает мощности — отключено второстепенное: фабрикатор, зарядка, свет приглушён','shd');radio(null,'Мало тока: автоматика отключила второстепенное','shd',30)}
  else if(sub.shed&&cap>load*1.35+20){sub.shed=false;for(const d of S.dev)d.shed=false;toast('Мощности хватает — второстепенное снова включено','shd2')}}
 if(pw>.95)for(const q of BS)if(q.need>0)q.charge=Math.min(100,q.charge+q.rate*.12*dt);
 const ovl=18+load*.15;sub.over=sub.out-load;
 if(sub.over>ovl){S.boxes.forEach(b=>{if(boxLive(b)){b.cond=Math.max(0,b.cond-(sub.over-ovl)*.02*dt);wireDmg(b,(sub.over-ovl)*.25*dt)}});toast('Перенапряжение! Щиты горят — снизь мощность реактора','ovv')}
 const eq=Math.max(32,45+(sub.out-load)*3.5/Math.max(1,RS.filter(q=>q.cond>0).length)+S.rs[R.r].fire*40);sub.temp+=(eq-sub.temp)*.25*dt;
 if(live){const burn=sub.out*.0028*dt/live;rods.forEach(r=>{if(r.v>0)r.v=Math.max(0,r.v-burn)})}
 if(live===0)toast('Реактор без топлива! Нужны стержни','fuel');
 if(sub.temp>115){for(const q of RS){S.rs[q.r].fire=Math.min(1,S.rs[q.r].fire+.07*dt);q.cond=Math.max(0,q.cond-1.5*dt)}toast('Перегрев реактора!','heat')}
 if(typeof reactorWarn==='function')reactorWarn(sub,dt);
 if(sub.temp>175){if(typeof reactorBlast==='function')reactorBlast();else return end(false,'Реактор взорвался')}
 if(typeof eStep==='function')eStep(dt);if(typeof ventStep==='function')ventStep(dt);if(typeof alarmStep==='function')alarmStep(dt);
 // щиты: вода и искры
 S.boxes.forEach(b=>{const s=surfAt(b.r,b.px)+waveAt(b.r,b.px);b.wet=s<b.py+6;b.spark=Math.max(0,b.spark-dt);
  if(b.wet&&b.cond>0){b.cond=Math.max(0,b.cond-2*dt);if(b.main)wireDmg(b,10*dt);b.spark=.3;toast('Короткое замыкание: '+b.n,'sc'+b.i)}
  if(boxLive(b))for(const w of b.wires)if(w.hp>0&&w.hp<30&&Math.random()<dt*.012){ignite(b.r,b.px,.15);b.spark=.5;toast('Искрит проводка — пожар: '+ROOMS[b.r].n,'bwf'+b.i)}
  if(!b.main&&b.offBot!=null){const o=S.crew.find(q=>q.id===b.offBot);if(!o||o.dead||o.uncon||!o.task||o.task.d!==b){b.main=true;b.offBot=null}}
  if(b.spark>0&&Math.random()<.5)S.pl.push({x:b.px+rnd(-6,6),y:b.py+rnd(-6,6),vx:rnd(-90,90),vy:rnd(-90,20),l:.3,c:'#ffe066',s:2,g:1});
  if(b.cond>0&&b.cond<20&&Math.random()<dt*.04){ignite(b.r,b.px,.15);toast('Искрит '+b.n+' — пожар!','bf'+b.i)}});
 // --- навигация и движение
 const N=D.nav,cx=sub.x+SCX,cy=sub.y+SCY;
 if(sub.auto&&ok(N)){let tgt=0,wsum=0,gmin=1e9;
  // v171: смотрим по всей длине корпуса с учётом дифферента — нос и корма при крене опускаются/поднимаются
  const sp_=Math.sin(sub.p);for(const la of[0,250,550,900,1300]){let hi=-1e9,lo=1e9;for(let q=-HB.hx;q<=HB.hx;q+=HB.hx/6){const x=cx+la+q,k=q*sp_;hi=Math.max(hi,tAt(S.ter.C,x)-k);lo=Math.min(lo,tAt(S.ter.F,x)-k)}
   const w=la===0?2:1;tgt+=((hi+lo)/2+10)*w;wsum+=w;gmin=Math.min(gmin,lo-hi)}
  tgt/=wsum;let slow=1;
  // крутой спуск или подъём впереди (v164): сбавляем ход, чтобы балласт успел
  {let hi=-1e9,lo=1e9;for(let q=-640;q<=640;q+=128){const x=cx+1500+q;hi=Math.max(hi,tAt(S.ter.C,x));lo=Math.min(lo,tAt(S.ter.F,x))}const dv=Math.abs(Math.max(Math.abs((hi+lo)/2-cy),Math.abs(tgt-cy)));slow=clamp(1-(dv-500)/1600,.7,1);if(dv>500&&!sub.steepW){sub.steepW=1;capSay(((hi+lo)/2>cy?'Впереди спуск':'Впереди подъём')+' — сбавляю ход, работаю балластом.','steep',40)}else if(dv<250)sub.steepW=0}
  // мины: известные после пинга (или видимые рядом) обходим сверху или снизу, у большой сбавляем ход
  {let bm=null,bd=1e9;for(const m of S.mines||[]){if(m.dead)continue;const dx=m.x-cx;if(dx<-HB.hx-60||dx>HB.hx+1300)continue;if(!m.known&&hyp(dx,m.y-cy)>450)continue;const M=MINE[m.s||2],clr=HB.hy+M.r+(M.prox||0)+150;if(Math.abs(m.y-cy)>clr*1.3)continue;if(m.s===3&&dx<HB.hx+600&&Math.abs(m.y-cy)<clr)slow=Math.min(slow,.55);if(dx<bd){bd=dx;bm=[m,clr]}}
   if(bm){const[m,clr]=bm,up=m.y-tAt(S.ter.C,m.x),dn=tAt(S.ter.F,m.x)-m.y,need=clr+HB.hy*.6;let sd=m.y>cy?-1:1;if(sd<0&&up<need&&dn>up)sd=1;else if(sd>0&&dn<need&&up>dn)sd=-1;tgt=m.y+sd*clr;if(!m.avoid){m.avoid=1;capSay((m.s===3?'Большая мина по курсу! Сбавляю ход, обходим ':'Мина по курсу — обходим ')+(sd<0?'сверху.':'снизу.'),'mineav'+Math.round(m.x),30)}}}
  // вертикальное течение: балласт заранее работает против сноса
  let cvy=0;if(typeof curAt==='function'){const c0=curAt(cx)[1],c1=curAt(cx+HB.hx+500)[1];cvy=Math.abs(c1)>Math.abs(c0)?c1:c0}
  sub.dvy=clamp((tgt-cy)/90-sub.vy/120-cvy/150*.8,-1,1);sub.thr=(gmin<600?.5:gmin<780?.75:.95)*slow;
  // аномалия: проходим зону на полном ходу, если позволяет проход
  if(S.anomIn&&gmin>=600&&slow===1)sub.thr=1;
  if(S.anomIn&&!sub.anomWas)capSay('Входим в аномалию: приборы будут сбоить. Идём полным ходом, держитесь.','anomr',60);if(!S.anomIn&&sub.anomWas)capSay('Вышли из аномалии, приборы в норме.','anomr2',60);sub.anomWas=S.anomIn;
  {const[chx]=typeof curAt==='function'?curAt(cx):[0];if(cvy>60)capSay('Течение тянет ко дну — продуваю балласт.','curd',45);else if(cvy<-60)capSay('Течение несёт к потолку — принимаю балласт.','curu',45);else if(chx<-60)capSay('Встречное течение — даю полный ход.','curh',45)}}
 if(sub.hold&&!sub.auto){
  // Координаты при включении. Противодействуем сносу только штатными приводами.
  sub.holdX??=sub.x;sub.holdY??=sub.y;
  if(ok(N)&&S.hijack==null&&!S.docked){
   sub.thr=clamp((sub.holdX-sub.x)/65-sub.vx/47,-1,1);
   sub.dvy=clamp((sub.holdY-sub.y)/90-sub.vy/110,-1,1)
  }else{sub.thr=sub.dvy=0}
 }
 {let w='';const dir=sub.vx>=0?1:-1;for(const la of[150,350,650]){const x=cx+dir*(HB.hx+la)*.9;const top=cy-HB.hy-34-tAt(S.ter.C,x),bot=tAt(S.ter.F,x)-(cy+HB.hy);if(top<50&&!w)w='⚠ СКАЛА СВЕРХУ ВПЕРЕДИ — опустись';if(bot<50&&!w)w='⚠ СКАЛА СНИЗУ ВПЕРЕДИ — поднимись'}sub.warn=Math.abs(sub.vx)>8?w:''}
 const E=D.engine,ef=eff(E)*(.35+.65*E.cond/100);
 if(ok(E))E.cond=Math.max(0,E.cond-Math.abs(sub.thr)*.04*dt);
 const CT=S.ctl||(S.ctl=typeof shipCtl==='function'?shipCtl():{engine:true,balA:true,balB:true});
 const ax=(CT.engine?sub.thr:0)*55*ef*(1+.15*UP('eng'))*(.7+.3*extParts().prop.hp/100);sub.vx+=ax*dt;sub.vx-=sub.vx*.7*dt;
 const ff=floodFrac(),dvp=sub.dvy*40,bt=clamp(.5+(dvp-sub.vy)*.025+dvp*.004-ff*1.6,0,1),trim=clamp(sub.p*2.5+trimFF()+(sub.trimSet||0)*.3,-.5,.5);
 if(S.shape)tankPlan(bt);
 for(const d of S.tanks){const k=d.k,ri=d.r,r=ROOMS[ri],rs=S.rs[ri],sg=k==='balA'?1:-1;
  if(!S.shape)d.goal=(sub[tankKey(d)]??(sub.balMan?sub.balSet[sg>0?0:1]:balTarget(bt,trim,sg)))*r.vol;d.mv=0;const e=eff(d);
  if(e>.1&&CT[k]){const df=d.goal-rs.w;d.dir=Math.sign(df);if(Math.abs(df)>.2){d.mv=1;rs.w+=clamp(df,-4*e*dt,4*e*dt)}}}
 const bf=tankFraction();
 const ay=70*(bf-.5)+110*ff;sub.vy+=ay*dt;sub.vy-=sub.vy*.8*dt;
 const tp=clamp(waterMoment(true)*.0005,-.2,.2);if(!sub.onFloor)sub.p+=(tp-sub.p)*.5*dt;
 if(S.docked){sub.vx=0;sub.vy=0}else{sub.x+=sub.vx*dt;sub.y+=sub.vy*dt}
 if(sub.x+SCX<-500){sub.x=-500-SCX;sub.vx=Math.max(0,sub.vx)}
 for(const c of S.crew)if(c.out){c.x-=sub.vx*dt*.3;c.y-=sub.vy*dt*.3}
 // трос водолаза: от шлюза, длина TETHER; «Вытянуть трос» (c.reel) подтягивает к шлюзу
 for(const c of S.crew){if(!c.out||c.dead)continue;const[ax,ay,LK,lf]=lockAnc(c),dx=c.x-ax,dy=c.y-20-ay,d=hyp(dx,dy)||1;
  if(c.reel>0){c.reel-=dt;c.x-=dx/d*130*dt;c.y-=dy/d*130*dt;c.vx*=.9;c.vy*=.9;if(d<40&&LK.od.open){const o=LK.od;c.out=false;c.room=LK.r;c.x=lf?o.x*T+16:(o.x+1)*T-16;c.y=(o.y1+1)*T;c.reel=0}}
  else if(d>TETHER){const k=(d-TETHER);c.x-=dx/d*k;c.y-=dy/d*k;const vr=(c.vx*dx+c.vy*dy)/d;if(vr>0){c.vx-=dx/d*vr;c.vy-=dy/d*vr}if(!c.bot)toast('Трос натянут — дальше не уплыть','teth')}
  if(c.suit&&c.suit.tank&&c.suit.tank.v<25&&c.bot)radio(c,'Воздух на исходе, возвращаюсь!','air'+c.id,40);
  if(S.gibs){const[wx,wy]=L2W(c.x,c.y-20);for(const g of S.gibs)if(g.loot&&hyp(g.x-wx,g.y-wy)<55){if(give(c,mk(typeof trKey==='function'?trKey(g.t):'trophy',1))){g.loot=0;g.taken=1;sfx('pick');if(!c.bot)toast('Подобрано: '+IT[typeof trKey==='function'?trKey(g.t):'trophy'].n);invDirty=1}break}S.gibs=S.gibs.filter(g=>!g.taken)}
  if(typeof trophyDive==='function')trophyDive(c);
  if(S.ores){const[wx,wy]=L2W(c.x,c.y-20);for(const o of S.ores)if(o.n>0&&hyp(o.x-wx,o.y-wy)<60){const it=mk('ore',1);if(give(c,it)){o.n--;sfx('pick');burst(S.pw,o.x,o.y,'#7ae0c8',8,60);if(!c.bot)toast('Собраны кристаллы руды');invDirty=1}break}}}
 // плескание воды при ускорении
 S.rs.forEach((rs,i)=>{if(rs.w<.05)return;const r=ROOMS[i];for(let c=0;c<r.nc;c++)rs.vel[c]+=(c/r.nc-.5)*(ax*.03+(tp-sub.p)*40)*dt*10})
 // --- скалы
 sub.hitCd-=dt;let pu=0,pd=0,vn=0;const hitT=[];
 for(const h of S.hull){if(h.rear)continue;const[wx,wy]=tileW(h),c=tAt(S.ter.C,wx),f=tAt(S.ter.F,wx);
  if(wy-12<c){pd=Math.max(pd,c-(wy-12));hitT.push(h);const k=(tAt(S.ter.C,wx+50)-tAt(S.ter.C,wx-50))/100;vn=Math.max(vn,(-sub.vy+sub.vx*k)/Math.sqrt(1+k*k))}
  if(wy+12>f){pu=Math.max(pu,wy+12-f);hitT.push(h);const k=(tAt(S.ter.F,wx+50)-tAt(S.ter.F,wx-50))/100;vn=Math.max(vn,(sub.vy-sub.vx*k)/Math.sqrt(1+k*k))}}
 sub.onFloor=false;if(pu>0&&sub.vy>=-5&&Math.abs(sub.vx)<60){const xs=sub.x+SCX-SCX*.8,xn=sub.x+SCX+SCX*.8,sl=clamp(Math.atan2(tAt(S.ter.F,xn)-tAt(S.ter.F,xs),xn-xs),-.5,.5);sub.p+=(sl-sub.p)*Math.min(1,1.2*dt);sub.onFloor=true}
 if(hitT.length){const sp=hyp(sub.vx,sub.vy);
  // v171: удар считаем по скорости навстречу скале (поперёк склона). Лодка, скользящая вдоль дна, только скрежещет;
  // раньше она получала урон по полной скорости и сотни «ударов» за рейс
  if(vn<=10&&sp>4&&sub.hitCd<=0){sub.hitCd=1.2;sfx('rock',.25);toast('Скрежет о скалу — выровняй глубину','scrape')}
  if(sub.hitCd<=0&&vn>10){const sp=vn;sub.hitCd=.6;S.rockN=(S.rockN||0)+1;if(sp>40&&S.pfs&&S.pfs.length)pfShake(Math.min(.9,sp/120));if(sp>40)for(const c of S.crew)if(!c.dead&&!c.out&&!c.climb){const f=Math.min(1,sp/160);if(c.rag){for(const q of c.rag.p)q.ox+=Math.sign(sub.vx||1)*f*6}else{c.vx-=Math.sign(sub.vx||1)*f*220;c.vy=Math.min(c.vy,-f*120);c.knock=.2+f*.3;if(f>.6){c.downT=1;c.rag=null}}}hitT.slice(0,6).forEach(h=>dmgTile(h,sp*.45));shake=.5;S.noise=Math.max(S.noise||0,1);toast('Удар о скалу!','rock');sfx('rock')}
  sub.y+=pd-pu;if(pd>0&&sub.vy<0)sub.vy=-sub.vy*.3;if(pu>0&&sub.vy>0)sub.vy=-sub.vy*.3;sub.vx*=1-1.5*dt}
 // --- вода
 const depth=sub.depth=2600+(sub.y+SCY)/16,pf=1+Math.max(0,depth-2600)/500;
 for(const h of S.hull){h.leak=0;if(h.hp>=100||h.room<0)continue;const rs=S.rs[h.room],r=ROOMS[h.room];
  const q=Math.pow(1-h.hp/100,1.3)*(h.hp<=0?2.3:h.hp<30?1.35:.9)*pf*(r.bal?.45:1);h.leak=q;rs.w=Math.min(r.vol,rs.w+q*dt);
  const ix=(h.x+.5)*T-h.nx*12,iy=(h.y+.5)*T-h.ny*12;
  if(Math.random()<dt*14*q){S.pl.push({x:ix,y:iy,vx:-h.nx*rnd(80,180)+rnd(-30,30),vy:-h.ny*rnd(80,180)+rnd(-30,10),l:.6,c:'#9ad8ff',s:2.5,g:1,drop:1})}
  if(!r.bal){const sx=h.nx?ix-h.nx*60:ix;disturb(h.room,sx,-q*30*dt*20)}}
 for(const d of S.doors){d.flow=0;if(d.deny>0)d.deny-=dt;if(!d.open)continue;
  if(d.outer){if(S.docked){d.flow=0;continue}const r=ROOMS[d.a],rs=S.rs[d.a];const m=(r.vol-rs.w)*1.2*dt+.5*dt;rs.w=Math.min(r.vol,rs.w+m);d.flow=-m/dt;disturb(d.a,d.x<r.x0?r.L+4:r.R-4,-m*20);continue}
  const A=S.rs[d.a],Bq=S.rs[d.b],ra=ROOMS[d.a],rb=ROOMS[d.b];
  if(d.v){const dx=(d.x+.5)*T,df=(surfAt(d.b,dx)-surfAt(d.a,dx))/T;let m=df*3*dt*Math.min(ra.wd,rb.wd)/2;m=clamp(m,-Bq.w,A.w);if(m>0)m=Math.min(m,rb.vol-Bq.w);else m=Math.max(m,-(ra.vol-A.w));A.w-=m;Bq.w+=m;d.flow=m/dt;
   if(Math.abs(d.flow)>.1){disturb(d.a,ra.R-4,-d.flow*.6);disturb(d.b,rb.L+4,d.flow*.6);if(m<0){disturb(d.a,ra.L+4,d.flow*.6);disturb(d.b,rb.R-4,-d.flow*.6)}}}
  else{const m=Math.min(A.w,rb.vol-Bq.w,5*dt);A.w-=m;Bq.w+=m;d.flow=m/dt;if(m>0)disturb(d.b,(d.x+.5)*T,m*60)}}
 {const B=S.bilge,bd=D.bilge;for(let i=0;i<ROOMS.length;i++){if(!B.val[i]||ROOMS[i].bal)continue;const m=Math.min(S.rs[i].w,.7*dt,B.cap-B.w);if(m>0){S.rs[i].w-=m;B.w+=m}}
  if(B.dump){const e=eff(bd)*bd.cond/100;B.w=Math.max(0,B.w-6*e*dt);if(B.w<=0)B.dump=false}}
 for(const pm of S.dev)if(pm.k==='pump'&&pm.on){const e=eff(pm)*pm.cond/100*(1+.25*UP('pump'));pm.work=0;if(e>0)for(const i of pm.serve)if(S.rs[i].w>0){S.rs[i].w=Math.max(0,S.rs[i].w-(pm.small?.7:1)*e*dt);pm.work=1}}
 waterTick(dt);
 {const f=D.fab;if(f&&f.job&&eff(f)>0){f.job.t+=eff(f)*dt;if(f.job.t>=f.job.T&&f.cont.items.length<f.cont.n){if(f.job.out){for(const[k,n]of f.job.out){const st=IT[k].st&&f.cont.items.find(q=>q.k===k&&q.n+n<=IT[k].st);if(st)st.n+=n;else if(f.cont.items.length<f.cont.n)f.cont.items.push(mk(k,n));else S.items.push({it:mk(k,n),x:f.px,y:f.py-10,vx:0,vy:0})}toast('Фабрикатор: разобрано — '+f.job.out.map(([k,n])=>IT[k].s+' ×'+n).join(', '))}else{f.cont.items.push(mk(f.job.k,f.job.n));toast('Фабрикатор: готово — '+IT[f.job.k].s)}f.job=null}}}
 for(const L of S.locks){const dv=L.dev;if(dv&&(dv.drain||S.rs[L.r].w>.3)&&!L.od.open)S.rs[L.r].w=Math.max(0,S.rs[L.r].w-3*eff(dv)*dt)}
 ROOMS.forEach((r,i)=>{const rs=S.rs[i];rs.w=clamp(rs.w,0,r.vol);
  const o=rs.off,v=rs.vel,n=r.nc;for(let c=0;c<n;c++){v[c]+=(-30*o[c]-2.2*v[c])*dt}
  for(let p=0;p<2;p++)for(let c=0;c<n;c++){if(c>0){const q=.18*(o[c]-o[c-1]);v[c-1]+=q;v[c]-=q}}
  for(let c=0;c<n;c++){o[c]=clamp(o[c]+v[c]*dt,-14,14)}});
 if(ff>.82){sub.sinkT+=dt;toast('Лодка теряет плавучесть!','sink');if(sub.sinkT>8&&!sub.sunk){sub.sunk=1;radio(null,'Лодка легла на дно! Откачивайте воду и латайте пробоины — рейс не окончен, пока жив хоть кто-то','sunk',30)}}else{sub.sinkT=Math.max(0,sub.sinkT-dt);if(sub.sunk&&ff<.6){sub.sunk=0;toast('Лодка снова держится на плаву')}} /* v133: поражение только когда погибнут все */
 // --- кислород и огонь
 const gen=2.6*eff(D.o2)*D.o2.cond/100;
 S.rs.forEach((rs,i)=>{if(ROOMS[i].bal)return;rs.o2=Math.min(100,rs.o2+gen*dt*VK(i)-rs.fire*6*dt)});
 // дышат тем, что над водой; дверь выравнивает воздух с учётом объёмов (v137)
 for(const c of S.crew)if(!c.dead&&!c.out)S.rs[c.room].o2-=8/AV(c.room)*dt;
 for(const d of S.doors)if(d.open&&!d.outer){const A=S.rs[d.a],Bq=S.rs[d.b],va=AV(d.a),vb=AV(d.b),m=(A.o2-Bq.o2)*.6*dt*Math.min(va,vb);A.o2-=m/va;Bq.o2+=m/vb;
  if(A.fire>.5)Bq.fire=Math.min(1,Bq.fire+.02*dt);if(Bq.fire>.5)A.fire=Math.min(1,A.fire+.02*dt)}
 for(const d of S.doors)if(!d.open&&!d.outer&&d.b!==undefined){const A=S.rs[d.a],Bq=S.rs[d.b];if(!A||!Bq)continue;const dx=(d.x+.5)*T;if(A.fire>.85&&Bq.o2>20){if(Bq.fire<=0)Bq.fx=dx;Bq.fire=Math.min(1,Bq.fire+.004*dt)}if(Bq.fire>.85&&A.o2>20){if(A.fire<=0)A.fx=dx;A.fire=Math.min(1,A.fire+.004*dt)}}
 if(typeof brkStep==='function')brkStep(dt);
 S.rs.forEach((rs,i)=>{rs.o2=clamp(rs.o2,0,100);if(rs.fire>0){
  if(lvlT(i)>.5)rs.fire-=.6*dt;else if(rs.o2<15)rs.fire-=.3*dt;else rs.fire+=.025*dt;rs.fire=clamp(rs.fire,0,1);if(rs.fire<=0)rs.fx=undefined;
  for(const d of S.dev)if(d.r===i&&!(d.k==='bat'&&S.blastT!==undefined&&S.t-S.blastT<120))d.cond=Math.max(0,d.cond-rs.fire*4*dt);// v149: после взрыва реактора аккумулятор в бронекожухе 2 мин не горит
  for(const b of S.boxes)if(b.r===i){b.cond=Math.max(0,b.cond-rs.fire*3*dt);if(Math.random()<dt*rs.fire)wireDmg(b,rs.fire*6)}
  for(const c of S.crew)if(!c.dead&&!c.out&&c.room===i){const f=inFire(c)?rs.fire:rs.fire*.15;c.hp-=f*(c.suit?4:12)*dt;burnBody(c,f*(c.suit?1:5)*dt)}
  if(Math.random()<rs.fire*dt*20){const r=ROOMS[i];S.pl.push({x:rnd(r.L,r.R),y:r.floor-rnd(0,10),vx:rnd(-10,10),vy:-rnd(30,70),l:1,c:'#555',s:5,smoke:1})}}});
 for(const d of S.dev){if(d.tool==='e'&&d.k!=='airlock'&&lvlT(d.r)>.9)d.cond=Math.max(0,d.cond-1.2*dt);
  if(d.tool==='e'&&d.box>=0&&d.cond<20&&powered(d)&&Math.random()<dt*.006){ignite(d.r,d.px,.15);toast('Замыкание в приборе — пожар: '+DN[d.k],'df'+d.k)}
  if(!d.on&&d.offBot!=null){const o=S.crew.find(q=>q.id===d.offBot);if(!o||o.dead||o.uncon||!o.task||o.task.d!==d){d.on=true;d.offBot=null}}}
 // заправщик O2
 {const f=D.o2fill,e=f?eff(f):0;if(e>0)f.cont.items.forEach(t=>{if(t.k==='tank')t.v=Math.min(100,t.v+5*e*dt)})}
 // --- экипаж
 S.tasks=buildTasks();chatter(dt);if(typeof fearStep==='function')fearStep(dt);// v157: страх и паника
 for(const c of S.crew){if(c.dead)continue;
  c.sayT-=dt;
  if(c.bot&&!c.uncon&&!c.dragBy&&!(c.stunT>0))bot(c,dt);if(c.bot&&typeof botLook==='function')botLook(c,dt);
  if(c.bot&&!c.out&&!c.uncon&&!c.climb&&c.ground&&!c.inp.mx&&!c.act&&!c.pris&&!c.bed){for(const o of S.crew)if(o!==c&&!o.dead&&!o.out&&o.room===c.room&&Math.abs(o.x-c.x)<11&&Math.abs(o.y-c.y)<10){c.inp.mx=(Math.sign(c.x-o.x)||(c.id>o.id?1:-1))*.55;break}}
  if(!c.bot){c.inp.mx=J.mx;c.inp.my=J.my}
  if(c.uncon){c.inp.mx=c.inp.my=0;c.act=false}
  if(c.downT>0){c.downT-=dt;c.inp.mx=c.inp.my=0;c.act=false;if(c.downT<=0){c.rag=null;if(!c.bot)toast('Поднимаешься на ноги','up')}}
  if(c.dragBy){const b=c.dragBy;if(b.dead||b.uncon||!c.uncon||b.drag!==c){c.dragBy=null;if(b.drag===c)b.drag=null}else{c.x=b.x-b.face*16;c.y=b.y;c.room=b.room;c.out=b.out;c.vx=c.vy=0}}
  if(c.clawBy){const k=c.clawBy;if(k.hp<=0||k.rm||k.hold!==c)c.clawBy=null;else{c.x=k.x;c.y=k.y+22;c.room=k.room;c.vx=c.vy=0;c.inp.mx=c.inp.my=0}}
  if(typeof restTick==='function')restTick(c,dt);
  if(!c.dragBy&&!c.clawBy&&!c.bed)phys(c,dt);
  breathe(c,dt);
  hunger(c,dt);
  afflict(c,dt);if(c.stimT>0)c.stimT-=dt;for(const it of c.belt)if(it&&it.k==='baton'&&it.v<100)it.v=Math.min(100,it.v+3*dt);
  c.cd-=dt;if(c.act&&!c.uncon&&!(c.stunT>0))action(c,dt);
  if(criticalStep(c,dt)){c.dead=true;sfx('death');c.hp=0;if(typeof fearDeath==='function')fearDeath(c);if(c.drag){c.drag.dragBy=null;c.drag=null}toast(c.bot?c.name+' погиб(ла)':'Ты погиб');if(!c.bot){const al=S.crew.filter(q=>!q.dead&&!q.pris);if(!al.length)return end(false,'Весь экипаж погиб');S.pick=true;if(typeof showPick==='function')showPick()}else if(S.P.dead&&!S.crew.some(q=>!q.dead&&!q.pris))return end(false,'Весь экипаж погиб')}
 }
 if(S.docked&&typeof ST!=='undefined'&&ST&&ST.drain>0)stDrainTick(dt);
  for(const d of S.dev)if(d.k==='charger'){const e=eff(d);if(e>0)for(const q of d.cont.items)q.v=Math.min(100,q.v+4*e*dt)}
 for(const q of S.items)if(q.it.k==='glowl'&&q.it.v>0)q.it.v=Math.max(0,q.it.v-dt);
 for(const c of S.crew){if(c.dead)continue;const s=sosOf(c);if(s){s.v=Math.max(0,s.v-.12*dt);if(s.v<=0){s.on=false;if(!c.bot)toast('Маяк SOS разрядился','sos0')}}else if(c.bot&&(c.hp<35||c.uncon)){const q=findItem(c,'sos');if(q){const m=q.a[q.i];if(m.v>5&&!m.on){m.on=true;say(c,'Включаю маяк SOS!')}}}}
 for(const c of S.crew){if(c.dead)continue;for(const it of[held(c),c.lh])if(it&&it.k==='glowl'&&it.v>0)it.v=Math.max(0,it.v-dt);for(const it of[held(c),c.lh])if(it&&it.k==='light'&&it.v>0)it.v=Math.max(0,it.v-.3*dt);if(!c.suit&&!inHands(c,'light')){const h=findItem(c,'hlamp');if(h){const q=h.a[h.i];if(q.v>0)q.v=Math.max(0,q.v-.15*dt)}}}
 S.boomT=(S.boomT||0)-dt;if(S.boomT<=0){S.boomT=.5;boomCheck()}
 if(S.hijack!==undefined&&S.hijack!==null){const h=S.crew.find(c=>c.id===S.hijack);if(!h||h.dead||h.uncon||h.pst!=='esc'||h.room!==RI.bridge){S.hijack=null;for(const d of S.doors)if(d.lock==='pris')d.lock=null;radio(null,'Рубка снова наша!','hij2',10)}else{S.sub.thr=0;S.sub.auto=false;S.sub.dvy=0}}
 if(typeof sosTick==='function')sosTick(dt);
 if(!S.seenR)S.seenR=ROOMS.map(()=>false);if(typeof VIS!=='undefined'&&VIS.length)VIS.forEach((v,i)=>{if(v&&!S.view&&!S.helm&&!S.gun)S.seenR[i]=true});{const P=S.P;if(P&&!P.out&&P.room>=0)S.seenR[P.room]=true}
 {const SV=S.dev.find(d=>d.k==='stove');if(SV&&SV.job){const e=eff(SV);SV.job.t-=dt*e;if(e>0&&Math.random()<dt*3)S.pl.push({x:SV.px+rnd(-6,6),y:SV.py-40,vx:rnd(-4,4),vy:-rnd(14,26),l:1.4,c:'rgba(230,230,230,.35)',s:4,smoke:1});
  if(SV.job.t<=0){SV.job=null;const fr=S.dev.find(d=>d.k==='fridge');const st=fr&&fr.cont.items.find(q=>q.k==='meal'&&q.n<IT.meal.st);if(st)st.n++;else if(fr&&fr.cont.items.length<fr.cont.n)fr.cont.items.push(mk('meal'));else S.items.push({it:mk('meal'),x:SV.px,y:SV.py-10,vx:0,vy:0});sfx('pick');toast('Обед готов — в холодильнике','meal')}}}
 S.spoilT=(S.spoilT||0)-dt;if(S.spoilT<=0){S.spoilT=1;spoilFood()}
 // --- твари
 if(S.lurkers&&S.lurkers.length){S.lurkers=S.lurkers.filter(x=>{if(cx>x-1600){spawnLurker(x);return false}return true})}
 S.noise=Math.max(0,(S.noise||0)-dt*.25);
 // стаи появляются у своего логова заранее (за 3400 по курсу) и ждут; цель охоты — как раньше, идёт навстречу
 while(S.spawns.length&&cx>S.spawns[0].x-(S.spawns[0].boss?1700:3400)){const s=S.spawns.shift();
  if(!s.boss){placeGroup(s);continue}
  s.g.forEach(t=>{const x=cx+1500,c=tAt(S.ter.C,x),f=tAt(S.ter.F,x);spawnMon('levi',x,(c+f)/2);const m=S.mons[S.mons.length-1];m.boss=true;m.qboss=!!s.qboss;m.hp=m.mhp=m.hp*1.7;toast('Сонар: цель охоты — Матёрый Пастырь!')});
  shout(4,'leviathan');sfx('roar',1)}
 S.evT-=dt;if(!S.docked&&S.evT<=0&&cx>800&&cx<S.L-600){S.evT=rnd(40,65)/((RUN?RUN.dg:1)*DF().m);monEvent()}
 for(const m of S.mons)mon(m,dt);
 for(const m of S.mons)if(m.boss&&m.hp<=0){S.bossDead=true;if(m.qboss)S.qbossDead=true}
 for(const m of S.mons)if(m.hp<=0&&!m.gone)makeCorpse(m,m.gib);
 S.mons=S.mons.filter(m=>m.hp>0&&(m.boss||m.x>cx-3000));
 for(const m of S.inside)monIn(m,dt);
 for(const m of S.inside)if(m.hp<=0&&m.kind==='claw'){clawFree(m);if(m.host)m.host.hp-=35;burst(S.pl,m.x,m.y,'#7a3fb0',16,120);toast('Клешня отрублена!','clawx');sfx('bite')}
 for(const m of S.inside)if(m.hp<=0&&m.kind!=='claw'){if(!S.inC)S.inC=[];S.kills=(S.kills||0)+1;S.inC.push({kind:m.kind,t:m.t||(m.kind==='crawl'?'crawl':undefined),x:m.x,y:m.y,room:m.room,f:m.vx<0?-1:1});if(S.inC.length>14)S.inC.shift()}
 S.inside=S.inside.filter(m=>m.hp>0&&!m.rm);
 turret(dt);
 for(const s of S.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;if(s.heavy){s.vy+=40*dt;if(s.l<=0&&!s.boomed)heavyBoom(s);else if(Math.random()<.6)S.pw.push({x:s.x,y:s.y,vx:rnd(-12,12),vy:rnd(-12,12),l:.5,c:'#8a8070',s:2.5})}
  if(s.y<tAt(S.ter.C,s.x)||s.y>tAt(S.ter.F,s.x)){s.l=0;burst(S.pw,s.x,s.y,'#aab',8);if(s.heavy)heavyBoom(s)}
  for(const m of S.mons){if(s.l<=0)break;const pts=[m,...m.seg];for(let i=0;i<pts.length;i++){const r=i?Math.max(8,MT[m.t].r*(1-i/pts.length)):MT[m.t].r;
   if(hyp(pts[i].x-s.x,pts[i].y-s.y)<r+4){m.hp-=s.dmg;m.flash=1;if(s.pierce>0&&s.hitm!==m){s.pierce--;s.hitm=m}else s.l=0;burst(S.pw,s.x,s.y,'#c86bff',10);if(s.heavy&&!s.boomed)heavyBoom(s);if(m.hp<=0){if(s.dmg>=GIB_DMG&&(m.hp<-m.mhp*.25||s.heavy))m.gib=1;if(s.by!==undefined)gain(S.crew.find(q=>q.id===s.by),'g',6);burst(S.pw,m.x,m.y,'#c86bff',40,220);toast(MN[m.t]+(m.t==='jelly'?' уничтожена':' уничтожен'))}break}}}}
 for(const s of S.shots)if(s.l>0&&s.dmg>=GIB_DMG)corpseShot(s);
 updCorpses(dt);
 S.shots=S.shots.filter(s=>s.l>0);
 for(const s of S.lshots){const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;if(solidIn(Math.floor(s.x/T),Math.floor(s.y/T))){s.l=0;burst(S.pl,ox,oy,'#ccd',5)}
  for(const q of S.crew)if(s.l>0&&q.pris&&q.pst==='esc'&&!q.dead&&!q.out&&Math.abs(q.x-s.x)<9&&s.y<q.y&&s.y>q.y-46){s.l=0;hurt(q,s.dmg*.5,{bleed:.4});q.will=(q.will||100)-25}
  for(const m of S.inside)if(s.l>0&&hyp(m.x-s.x,m.y-7-s.y)<14){m.hp-=s.dmg;if(s.by!==undefined)gain(S.crew.find(q=>q.id===s.by),'f',m.hp<=0?6:1);m.flash=1;s.l=0;burst(S.pl,s.x,s.y,'#c86bff',8)}}
 S.lshots=S.lshots.filter(s=>s.l>0);
 for(const A of[S.pw,S.pl]){for(const p of A){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.g)p.vy+=500*dt;if(p.bub)p.vy-=40*dt;p.vx*=.97;
  if(p.drop&&A===S.pl){const r=S.ra[Math.floor(p.y/T)]?.[Math.floor(p.x/T)];if(r>=0&&p.y>surfAt(r,p.x)){p.l=0;disturb(r,p.x,p.vy*.05)}}}}
 S.pw=S.pw.filter(p=>p.l>0);S.pl=S.pl.filter(p=>p.l>0);if(S.pl.length>500)S.pl.splice(0,150);if(S.pw.length>500)S.pw.splice(0,150);
 for(const it of S.items){const r=S.ra[Math.floor((it.y-6)/T)]?.[Math.floor(it.x/T)];const o={x:it.x,y:it.y,vx:it.vx||0,vy:it.vy||0};
  if(r>=0&&surfAt(r,it.x)<it.y-4&&it.it.k!=='rod'&&it.it.k!=='ammo'&&it.it.k!=='crate'){o.vy+=(-500-o.vy*2)*dt;it.wet=1}else{o.vy=Math.min(400,o.vy+600*dt);it.wet=0}
  if(it.it.k==='crate'&&r>=0&&surfAt(r,it.x)<it.y-8){it.it.v=Math.max(0,it.it.v-2.5*dt);if(it.it.v<40)toast('Груз портится в воде!','cratew')}
  o.vx*=.95;mv(o,dt,solidIn,6,10);it.x=o.x;it.y=o.y;it.vx=o.vx;it.vy=o.vy;
  if(r>=0&&it.wet&&it.y-4<surfAt(r,it.x)+2){it.y=surfAt(r,it.x)+4+Math.sin(S.t*3+it.x)*1.5;it.vy=0}}
 for(const d of S.debris){if(d.rest)continue;const o={x:d.x,y:d.y,vx:d.vx,vy:d.vy};const r=S.ra[Math.floor((d.y-2)/T)]?.[Math.floor(d.x/T)];const wet=r>=0&&surfAt(r,d.x)<d.y;o.vy+=(wet?160:700)*dt;o.vx*=wet?.96:.99;mv(o,dt,solidIn,2,2);d.x=o.x;d.y=o.y;d.vx=o.vx;d.vy=o.vy;d.a+=d.va*dt;if(o.ground){d.va*=.7;d.vx*=.8;if(Math.abs(d.vx)<5&&Math.abs(d.vy)<5){d.rest=1;d.a=Math.round(d.a/Math.PI)*Math.PI+rnd(-.2,.2)}}}
 S.rs.forEach(rs=>{if(rs.fire>0)rs.soot=Math.min(1,rs.soot+rs.fire*.04*dt)});
 {const O=S.D.o2,ve=O.vent!==false?eff(O):0;S.rs.forEach((rs,i)=>{if(ROOMS[i].bal)return;rs.smoke=clamp(rs.smoke+rs.fire*.2*dt-.004*dt-ve*VK(i)*.022*dt,0,1);rs.o2=Math.max(0,rs.o2-rs.smoke*1.2*dt);
  if(rs.smoke>.2&&Math.random()<rs.smoke*dt*6){const r=ROOMS[i];S.pl.push({x:rnd(r.L,r.R),y:r.top+rnd(10,40),vx:rnd(-12,12),vy:rnd(-4,6),l:2.5,c:'rgba(60,60,60,.45)',s:7,smoke:1})}});
  for(const d of S.doors)if(d.open&&!d.outer){const A=S.rs[d.a],B=S.rs[d.b],m=(A.smoke-B.smoke)*.5*dt;A.smoke-=m;B.smoke+=m}}
 if(!S.docked){if(typeof campTick==='function')campTick(dt);worldTick(dt);if(typeof rescueTick==='function')rescueTick(dt)}
 S.msgs.forEach(m=>m.t-=dt);S.msgs=S.msgs.filter(m=>m.t>0);
 if(!S.docked&&cx>S.L)end(true);
}
function burst(A,x,y,c,n,sp=120){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(20,sp);A.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.8),c,s:2.5})}}

/* ===== персонаж ===== */
function phys(c,dt){const startX=c.x;
 if(c.stunT>0){c.stunT-=dt;c.inp.mx=c.inp.my=0}
 const i=c.inp,inside=!c.out,sol=inside?solidIn:solidOut;
 let swim=!inside,wade=0;
 if(inside){const s=surfAt(c.room,c.x)+waveAt(c.room,c.x),cy=ROOMS[c.room]?Math.min(c.y,ROOMS[c.room].floor):c.y;swim=s<cy-18;c.under=s<cy-44;wade=s<cy-2?1:0;
  if(!c.wasWet&&s<c.y-4&&c.vy>120){disturb(c.room,c.x,c.vy*.25);if(c===S.P)sfx('splash')}c.wasWet=s<c.y-4;
  if(wade&&Math.abs(c.vx)>20&&Math.random()<dt*6)disturb(c.room,c.x,(Math.random()-.5)*20)}else c.under=true;
 c.swim=swim;
 let lx=LX,onL=false;if(inside)for(const l of S.lads||[]){if(Math.abs(c.x-l.x)<12&&c.y>l.y0+2&&c.y-20<l.y1){lx=l.x;onL=true;break}}
 if(!onL)c.climb=false;
 // присесть: C, или вниз (S, джойстик), когда рядом нет лестницы и под ногами не решётка
 c.crouch=!c.bot&&inside&&!swim&&!c.climb&&c.ground&&!(c.knock>0)&&typeof keys!=='undefined'&&(keys.KeyC||i.my>.6&&!onL&&!c.onPf);c.crouchK=(c.crouchK||0)+((c.crouch?1:0)-(c.crouchK||0))*Math.min(1,10*dt);
 if(swim){c.climb=false;const sp=c.suit?(c.suit.hv?60:95):110;c.vx+=(i.mx*sp-c.vx)*Math.min(1,5*dt);c.vy+=(i.my*sp-c.vy)*Math.min(1,5*dt);c.vy+=(c.suit?(c.suit.hv?45:25):8)*dt}
 else if(onL&&!(c.knock>0)&&(c.climb||Math.abs(i.my)>.35)){c.climb=true;c.vx=i.mx*55;c.vy=i.my*95;if(Math.abs(i.mx)<.3)c.x+=(lx-c.x)*Math.min(1,10*dt);else{const ft=Math.round(c.y/T)*T;if(c.y>ft&&c.y-ft<10&&!hitBox(c.x-7,ft-38,c.x+7,ft-.01,sol)){c.y=ft;c.vy=0}}}
 else{const sp=(wade?75:c.crouch?45:!c.bot&&typeof keys!=='undefined'&&(keys.ShiftLeft||keys.ShiftRight)?55:115)*slowF(c)*(c.suit&&c.suit.hv?.6:1)*(c.ox<60?.55+.45*c.ox/60:1);if(c.knock>0){c.knock-=dt;c.vx+=(0-c.vx)*Math.min(1,(c.ground?7:.6)*dt)}else c.vx+=(i.mx*sp-c.vx)*Math.min(1,12*dt);c.vy=Math.min(c.vy+900*dt,600)}
 // струи из пробоин
 if(inside)for(const h of S.hull){if(!h.leak||h.room!==c.room)continue;const ix=(h.x+.5)*T,iy=(h.y+.5)*T,d=hyp(ix-c.x,iy-(c.y-20));if(d<70){const f=h.leak*(1-d/70)*900*(c.suit?(c.suit.hv?.15:.5):1);c.vx-=h.nx*f*dt;c.vy-=h.ny*f*dt}}
 if(c.onPf&&i.my>.5&&!onL&&!swim)c.dropT=.3;if(c.dropT>0)c.dropT-=dt;
 const vy0=c.vy,y0=c.y;mv(c,dt,sol,7,38);c.onPf=null;
 // платформа-решётка: держит только сверху, сквозь неё проходят по лестнице или спрыгивают
 if(inside&&!swim&&!c.climb&&!(c.dropT>0)&&c.vy>=0&&S.pfs&&S.pfs.length)for(const p of S.pfs)if(p.r===c.room&&c.x>p.L-5&&c.x<p.R+5&&y0<=p.y+1&&c.y>=p.y){c.y=p.y;c.vy=0;c.ground=true;c.onPf=p;break}
 // v160: открытый люк с лестницей держит, как пол: мимо проходят, вниз — только по «вниз» (спуск по лестнице),
 // от удара/отброса или без сознания
 if(inside&&!swim&&!c.climb&&!(c.dropT>0)&&!(c.knock>0)&&!c.uncon&&c.vy>=0&&!(i.my>.5))for(const d of S.doors){if(d.v||d.outer)continue;const hy=d.y0*T;
  if(y0<=hy+1&&c.y>=hy&&Math.abs(c.x-(d.x+.5)*T)<T*.5+8){c.y=hy;c.vy=0;c.ground=true;break}}
 if(c.ground&&vy0>540&&!c.swim&&!c.climb){hurt(c,15,{kind:'fall',frac:.6})}
 if(c.drag&&Math.abs(c.vx)>60)c.vx*=.85;
 if(c.look!=null&&!c.bot){const f=Math.cos(c.look);if(Math.abs(f)>.05)c.face=Math.sign(f)}else if(Math.abs(i.mx)>.2)c.face=Math.sign(i.mx);
 c.anim+=(Math.abs(c.vx)+(c.climb||swim?Math.abs(c.vy):0))*dt*.11;
 if(typeof motionStep==='function')motionStep(c,c.x-startX,dt,c.climb?c.y:null);
 if(inside){const tx=Math.floor(c.x/T),ty=Math.floor((c.y-20)/T),r=S.ra[ty]&&S.ra[ty][tx];if(r>=0)c.room=r;
  if(!c.bot&&S.docked&&typeof ST!=='undefined'&&ST&&ST.dm&&ST.dm!=='side'&&typeof enterSt==='function'){const h=dockH(ST.dm),R=ROOMS[h.r];
   if(R&&c.room===h.r&&Math.abs(c.x-h.x)<(S.shape?16:12)){
   if(ST.dm==='top'&&(S.shape||c.y<T+48)&&i.my<-.5)enterSt();
   else if(ST.dm==='bottom'&&c.y>=R.floor-3&&i.my>.5)enterSt()}}
  for(let k=0;k<S.locks.length;k++){
   const L=S.locks[k],d=L.od;if(!d.open||c.room!==L.r)continue;
   const lf=d.x<ROOMS[L.r].x0;
   if(lf?c.x<d.x*T+6:c.x>(d.x+1)*T-6){
    if(S.docked){c.x=lf?d.x*T+8:(d.x+1)*T-8;c.vx=0;if(!k&&!c.bot&&typeof enterSt==='function')enterSt();break}
    c.out=true;c.lk=k;c.climb=false;if(!c.bot)toast('Ты снаружи. Следи за баллоном!');break
   }
  }
 }else{
  for(let k=0;k<S.locks.length;k++){
   const L=S.locks[k],d=L.od;if(!d.open||c.y<d.y0*T+30||c.y>(d.y1+1)*T+4)continue;
   const lf=d.x<ROOMS[L.r].x0,a=lf?d.x*T+10:(d.x+1)*T-26;
   if(c.x>a&&c.x<a+16){c.out=false;c.room=L.r;c.lk=k;break}
  }
  const[wx,wy]=L2W(c.x,c.y),ce=tAt(S.ter.C,wx)+40,fl=tAt(S.ter.F,wx);if(wy<ce){c.y+=ce-wy;c.vy=0}if(wy>fl){c.y-=wy-fl;c.vy=0}}
}
function breathe(c,dt){
 if(!c.out){const sm=S.rs[c.room].smoke;if(sm>.12&&c.y-40<smokeY(c.room)&&!hasMask(c)){c.ox-=(sm-.25)*30*dt;if(sm>.7)c.hp-=.6*dt;if(Math.random()<dt*.5){if(c.bot)say(c,pick(['Кха-кха!','Дым! Нечем дышать!','Кха!']));else toast('Дым! Нужна маска или выйди из отсека','smk')}}}
 const air=!c.out&&!c.under&&S.rs[c.room].o2>15;
 if(c.out&&!c.suit){c.hp-=35*dt;toast('Давление! Без скафандра снаружи смерть','press'+c.id)}
 const tk=c.suit&&c.suit.tank;
 if(!air){if(tk&&tk.v>0){tk.v=Math.max(0,tk.v-1.1*dt*(typeof hvAirK==='function'?hvAirK(c):1));c.ox=Math.min(100,c.ox+20*dt)}else c.ox-=9*dt}
 else{/* мало воздуха в отсеке: ниже 40% не надышаться вдоволь (v137) */const o2=c.out?100:S.rs[c.room].o2,cap=o2>=40?100:40+(o2-15)*2.4;if(c.ox<cap)c.ox=Math.min(cap,c.ox+18*dt);else c.ox=Math.max(cap,c.ox-4*dt)}
 if(c.suit&&!c.bot&&(!tk||tk.v<20))toast(tk?'Баллон скафандра почти пуст':'В скафандре нет баллона!','tank');
 if(c.ox<=0){c.ox=0;if(!c.uncon){c.uncon=true;c.koWhy=airWhy(c)||'нехватка воздуха';sfxC('thud',c);toast((c.bot?c.name:'Ты')+' без сознания');if(c.bot)say(c,'…')}c.hp-=5*dt}
 else if(c.uncon&&!critical(c)&&c.ox>35&&c.hp>15&&c.aff.blood>=30&&c.aff.conc<65)c.uncon=false;
 if(!c.uncon&&c.ox>60&&c.hp>0&&c.hp<100&&!c.out)c.hp=Math.min(100,c.hp+.4*dt);
}
function skill(c,k){return armF(c)*skill0(c,k)*(typeof sleepK==='function'?sleepK(c):1)*(typeof fearK==='function'?fearK(c):1)}
function skill0(c,k){return(typeof CHEER!=='undefined'&&CHEER?1.15:1)*skill00(c,k)}
const XLV=v=>Math.min(5,Math.floor(Math.sqrt((v||0)/40)));const XMAP={weld:'w',m:'r',e:'e',med:'m'};
function lvOf(c,k){return c.xp?XLV(c.xp[k]):0}
function gain(c,k,v){if(!c||!c.xp)return;const b=XLV(c.xp[k]);c.xp[k]=(c.xp[k]||0)+v;const a=XLV(c.xp[k]);if(a>b){const nm={w:'сварка',r:'ремонт',e:'электрика',m:'медицина',g:'стрельба',f:'бой'}[k];if(typeof skillLog==='function')skillLog(c,k,a);if(c.bot){toast(c.name+' стал(а) опытнее: '+nm+' '+'★'.repeat(a));say(c,'Набиваю руку!')}else toast('Ты стал опытнее: '+nm+' '+'★'.repeat(a)+' — подробности: пауза → «Экипаж»','lvup')}}
function skill00(c,k){return(1+.08*lvOf(c,XMAP[k]||'r'))*skill000(c,k)}
function skill000(c,k){if(k==='weld'||k==='m')return c.role==='mech'?1.7:1;if(k==='e')return c.role==='eng'?1.7:1;if(k==='med')return c.role==='med'?1.8:1;return 1}
const VK=i=>typeof ventK==='function'?ventK(i):1,AV=i=>typeof airVol==='function'?airVol(i):ROOMS[i].vol;
function nearFix(c,reach,tool){let b=null,bd=reach;if(c.out)return null;
 if(tool==='m')for(const x of (S.airv||[]))if(x&&x.cond<100){const q=boxDist(c,x.px,x.py+10);if(q<bd){bd=q;b=x}}
 for(const d of S.dev){if(d.tool!==tool||d.cond>=100)continue;const q=boxDist(c,d.px,d.py-20);if(q<bd){bd=q;b=d}}
 if(tool==='e')for(const x of S.boxes.concat((S.elamps||[]).filter(Boolean))){if(x.cond>=100)continue;const q=boxDist(c,x.px,x.py);if(q<bd){bd=q;b=x}}return b}
function nearTile(c,reach){let b=null,bd=reach;for(const h of S.hull){if(h.hp>=100)continue;if(!c.out&&h.room!==c.room)continue;const q=boxDist(c,(h.x+.5)*T,(h.y+.5)*T)-12;if(q<bd){bd=q;b=h}}return b}
function spark(c,x,y,col){(c.out?S.pw:S.pl).push(c.out?(()=>{const[wx,wy]=L2W(x,y);return{x:wx,y:wy,vx:rnd(-90,90),vy:rnd(-90,30),l:.3,c:col,s:2}})():{x,y,vx:rnd(-90,90),vy:rnd(-90,30),l:.3,c:col,s:2,g:1})}
function action(c,dt){
 const it=held(c),k=it&&it.k;c.using=null;
 if(k==='cutter'){if(c.out){if(!c.bot)toast('Под водой резак не горит','cto');c.act=false;return}if(it.v<=0){if(!c.bot)toast('Резак пуст — перетащи на него баллон сжатого кислорода','ct0');c.act=false;return}
  const ax=c.aim?c.aim[0]:c.x+c.face*30,ay=c.aim?c.aim[1]:c.y-24;c.using=[ax,ay];it.v=Math.max(0,it.v-3*dt);if(Math.random()<.9)spark(c,ax+rnd(-4,4),ay+rnd(-6,6),'#ffb050');
  for(const m of S.inside)if(hyp(m.x-ax,m.y-8-ay)<26){m.hp-=26*dt;m.flash=1}for(const q of S.crew)if(q!==c&&!q.dead&&!q.out&&hyp(q.x-ax,q.y-24-ay)<20)hurt(q,14*dt,{burn:20*dt});
  let dr=null,bd2=40;for(const d of S.doors){if(d.broken||d.outer||c.out)continue;const dx=(d.x+.5)*T,dy=d.v?(d.y0+d.y1+1)/2*T:(d.y0+.5)*T;const q=hyp(dx-ax,dy-ay);if(q<bd2&&boxDist(c,dx,dy)<60){bd2=q;dr=d}}
  if(dr){dr.hp=Math.max(0,dr.hp-12*dt);c.using=[(dr.x+.5)*T,dr.v?(dr.y0+dr.y1+1)/2*T:(dr.y0+.5)*T];if(dr.hp<=0){dr.broken=true;dr.open=true;dr.lock=null;toast('Дверь прорезана');sfx('slam')}}return}
 if(k==='weld'&&it.v>0&&!c.bot&&typeof TUTF!=='undefined')TUTF.weld=TUTF.weld||(c.using?1:0);
 if(k==='weld'&&it.v>0&&!c.out){const ax=c.aim?c.aim[0]:c.x+c.face*24,ay=c.aim?c.aim[1]:c.y-20;for(const m of S.inside)if(hyp(m.x-ax,m.y-8-ay)<24){m.hp-=16*dt;m.flash=1}}
 if(k==='weld'){if(it.v<=0){if(!c.bot)toast('Аккумулятор сварки сел — перетащи на неё заряженный аккумулятор','wf');return}
  if(typeof brkWeld==='function'&&brkWeld(c,it,dt))return;
  {let dr=null,bd2=c.aim?26:40;for(const d of S.doors){if(d.hp>=100||c.out)continue;const dx=(d.x+.5)*T,dy=(d.y0+d.y1+1)/2*T;const q=c.aim?hyp(dx-c.aim[0],dy-c.aim[1]):boxDist(c,dx,dy);if(q<bd2&&boxDist(c,dx,dy)<50){bd2=q;dr=d}}
   if(dr&&(c.aim||!nearTile(c,66))){dr.hp=Math.min(100,dr.hp+22*skill(c,'weld')*dt);it.v=Math.max(0,it.v-1.2*dt);c.using=[(dr.x+.5)*T,(dr.y0+dr.y1+1)/2*T];if(Math.random()<.7)spark(c,c.using[0]+rnd(-6,6),c.using[1]+rnd(-20,20),'#ffd36b');if(dr.hp>=100&&dr.broken){dr.broken=false;toast('Дверь заварена и снова закрывается')}return}}
  if(c.out){const E=extParts();for(const k in E){const q=E[k];if(q.hp<100&&hyp((q.x+.5)*T-c.x,(q.y+.5)*T-(c.y-20))<70){q.hp=Math.min(100,q.hp+14*skill(c,'weld')*dt);it.v=Math.max(0,it.v-1*dt);c.using=[(q.x+.5)*T,(q.y+.5)*T];if(Math.random()<.6)spark(c,c.using[0]+rnd(-8,8),c.using[1]+rnd(-8,8),'#ffd36b');if(q.hp>=100&&!c.bot)toast(q.n+' починен');return}}}
  let h;if(c.aim){h=null;let bd=30;for(const q of S.hull){if(q.hp>=100)continue;const qx=(q.x+.5)*T,qy=(q.y+.5)*T,da=hyp(qx-c.aim[0],qy-c.aim[1]);if(da<bd&&boxDist(c,qx,qy)-12<(c.out?44:66)){bd=da;h=q}}
   if(!h){c.using=c.aim;if(Math.random()<.4)spark(c,c.aim[0],c.aim[1],'#9fdcff');it.v=Math.max(0,it.v-.3*dt);toast('Наведи сварку на трещину или пробоину рядом','aimw');return}}else h=nearTile(c,c.out?34:66);if(h){h.hp=Math.min(100,h.hp+22*skill(c,'weld')*dt);gain(c,'w',dt*1.2);it.v=Math.max(0,it.v-1.5*dt);c.using=[(h.x+.5)*T-h.nx*10,(h.y+.5)*T-h.ny*10];if(Math.random()<.7)spark(c,c.using[0],c.using[1],'#ffd36b');if(h.hp>=100&&!c.bot)toast('Корпус заварен')}else if(!c.bot)toast('Рядом нет пробоин','nowe');return}
 if(k==='wrench'||k==='screw'){const tool=k==='wrench'?'m':'e',d=nearFix(c,42,tool);
  if(d){const live=d.k==='box'?boxLive(d)&&S.sub.out>1:(tool==='e'&&powered(d)&&S.sub.out>1);if(live&&tool==='e'&&Math.random()<shockP(c,d.wet)*dt*(d.k==='box'?1:.35)){shockHit(c,c.role==='eng'?'':'Ты не электрик — сначала обесточь');return}
   if(d.k==='box'&&d.cond<=0){const w=takeOne(c,'wire');if(!w){if(!c.bot)toast('Корпус щита сгорел — нужен провод','nw');return}d.cond=25;toast(d.n+': корпус щита восстановлен')}
   d.cond=Math.min(100,d.cond+14*skill(c,tool)*dt);gain(c,tool==='e'?'e':'r',dt*1.2);c.using=[d.px,d.k==='box'||d.k==='elamp'||d.k==='vent'?d.py:d.k==='ebox'?d.py-44:d.py-26];if(Math.random()<.3)spark(c,c.using[0],c.using[1],'#fff3a0')}
  else if(!c.bot&&!S.inside.length)toast(k==='wrench'?'Рядом нет механики для ремонта':'Рядом нет электрики для ремонта','nofx'+k);
  if(!d)melee(c,14);return}
 if(k==='sos'){c.act=false;sosToggle(c,it);return}
 if(k==='foamg'){c.act=false;foamShot(c,it);return}
 if(k==='glow'){c.act=false;if(c.out){if(!c.bot)toast('Снаружи химсвет унесёт течением','glo');return}const g={k:'glowl',v:240,n:1};if(it.n>1)it.n--;else{if(c.belt[c.hand]===it)c.belt[c.hand]=null;else if(c.lh===it)c.lh=null}
  const ax=c.aim?c.aim[0]-c.x:c.face*60,ay=c.aim?c.aim[1]-(c.y-30):-20,al=Math.max(1,hyp(ax,ay));S.items.push({it:g,x:c.x+c.face*10,y:c.y-30,vx:ax/al*160,vy:ay/al*160-60});sfx('latch');if(!c.bot){toast('Химсвет горит — около четырёх минут','glw');invDirty=1}return}
 if(k==='hose'){hoseUse(c,it,dt);return}
 if(k==='ext'){if(!c.out&&it.v>0){S.rs[c.room].fire=Math.max(0,S.rs[c.room].fire-.45*dt);it.v=Math.max(0,it.v-7*dt);c.using=c.aim||[c.x+c.face*40,c.y-24];{const ax=c.using[0]-c.x,ay=c.using[1]-c.y+26,al=hyp(ax,ay)||1;S.pl.push({x:c.x+c.face*14,y:c.y-26,vx:ax/al*rnd(90,190),vy:ay/al*rnd(90,190)+rnd(-20,20),l:.5,c:'#e8f4ff',s:4})}}else if(!c.bot)toast('Огнетушитель пуст','extE');return}
 if(k==='defib'){c.act=false;if(!c.bot)toast('Открой осмотр пострадавшего → Разряд');return}
 if(k==='implant'&&lvOf(c,'m')<3){if(!c.bot)toast('Протез ставит только хирург — медик с навыком медицины ★★★ (или госпиталь на станции)','imp');c.act=false;return}
 if(armsLost(c)>=2&&k&&!FOOD[k]){if(!c.bot)toast('Без рук инструмент не удержать','noarm');c.act=false;return}
 if(MEDK.includes(k)){let tg=null,bd=50;
  const assigned=c.bot&&c.task?.t==='heal'?c.task.c:null;
  if(assigned){if(!canAid(c,assigned)||!needs(assigned,k)||critical(assigned)){c.act=false;c.think=0;return}tg=assigned}
  else for(const o of S.crew)if(o!==c&&canAid(c,o)&&needs(o,k)){const q=hyp(o.x-c.x,o.y-c.y);if(q<bd){bd=q;tg=o}}if(!tg&&needs(c,k))tg=c;
  if(!tg){if(!c.bot)toast('Сейчас это лекарство никому рядом не нужно','medn');c.act=false;return}
  applyMed(c,tg,k);if(it.n>1)it.n--;else c.belt[c.hand]=null;c.act=false;burst(S.pl,tg.x,tg.y-26,'#ff5c7a',10,60);if(c.bot&&tg!==c)say(c,pick(['Держись, ','Сейчас подлатаю, ','Терпи, '])+tg.name);return}
 if(k==='baton'){melee(c,12,true);return}
 if(k==='shotgun'){if(c.cd>0)return;if(it.v<=0){if(!c.bot)toast('Дробовик пуст — перетащи на него патроны','sg0');c.act=false;return}c.cd=.9;it.v--;sfxC('gun',c);let a0=c.face>0?0:Math.PI;if(c.aim){a0=Math.atan2(c.aim[1]-(c.y-33),c.aim[0]-c.x);c.face=Math.cos(a0)>=0?1:-1}
  const[mx,my]=muzzleAt(c,a0);for(let k2=0;k2<6;k2++){const a=a0+rnd(-.22,.22),sp=rnd(500,650);S.lshots.push({x:mx,y:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:.32,dmg:13,by:c.id})}burst(S.pl,mx,my,'#ffd080',8,80);shake=Math.max(shake,c===S.P?.2:0);if(!c.bot)c.act=false;return}
 if(FA[k]){const f=FA[k];if(c.out){if(!c.bot)toast('Под водой огнестрел не стреляет','faout');c.act=false;return}if(c.cd>0)return;
  if(it.v<=0){if(!c.bot)toast(IT[k].n+' пуст — перетащи на него патроны 9 мм','fa0');c.act=false;return}
  c.cd=f.cd;it.v--;sfxC('gun',c);let a0=c.face>0?0:Math.PI;if(c.aim){a0=Math.atan2(c.aim[1]-(c.y-33),c.aim[0]-c.x);c.face=Math.cos(a0)>=0?1:-1}
  // из дула: оружие у груди (см. GA в drawChar)
  const a=a0+rnd(-f.spr,f.spr),[mx,my]=muzzleAt(c,a0);S.lshots.push({x:mx,y:my,vx:Math.cos(a)*f.sp,vy:Math.sin(a)*f.sp,l:.6,dmg:f.dmg,by:c.id,fa:1});
  burst(S.pl,mx,my,'#ffe0a0',4,60);shake=Math.max(shake,c===S.P?f.sh:0);if(c.bot)c.aim=null;if(!c.bot&&!f.auto)c.act=false;return}
 if(k==='spoil'){c.food=Math.min(100,(c.food===undefined?100:c.food)+10);c.hp-=8;if(it.n>1)it.n--;else c.belt[c.hand]=null;sfx('pick');if(!c.bot)toast('Фу… испорченная еда: тошнит (−8 здоровья)');c.act=false;return}
 if(k==='flask'){if(it.v<1){if(!c.bot)toast('Фляга пуста — наполни у опреснителя','fl0');c.act=false;return}c.drink=Math.min(100,(c.drink===undefined?100:c.drink)+40);it.v=Math.max(0,it.v-100/3);sfx('pick');if(!c.bot){toast('Глоток из фляги: жажда '+Math.round(100-c.drink)+'%');invDirty=1}c.act=false;return}
 if(DRINK[k]){c.drink=Math.min(100,(c.drink===undefined?100:c.drink)+DRINK[k]);if(it.n>1)it.n--;else c.belt[c.hand]=null;sfx('pick');if(!c.bot)toast('Попил: жажда '+Math.round(100-c.drink)+'%');c.act=false;return}
 if(FOOD[k]){c.food=Math.min(100,(c.food===undefined?100:c.food)+FOOD[k]);if(it.n>1)it.n--;else c.belt[c.hand]=null;sfx('pick');if(!c.bot)toast('Поел: сытость '+Math.round(c.food)+'%');c.act=false;return}
 if(k==='hullkit'){const h=nearTile(c,c.out?40:60);if(h){h.hp=100;burst(c.out?S.pw:S.pl,(h.x+.5)*T,(h.y+.5)*T,'#9fe8ff',20,120);sfx('switch');toast('Ремкомплект: пробоина заделана');c.belt[c.hand]=null}else if(!c.bot)toast('Рядом нет пробоины','hk');c.act=false;return}
 if(k==='stim'){c.stimT=60;c.aff.morph=Math.max(c.aff.morph,60);if(it.n>1)it.n--;else c.belt[c.hand]=null;toast((c.bot?c.name:'Ты')+': стимулятор — минуту быстрее и без боли');sfx('vial');c.act=false;return}
 if(k==='jug'){const B=S.bilge,nearB=!c.out&&boxDist(c,S.D.bilge.px,S.D.bilge.py-30)<40,drn=!c.out&&S.dev.some(d=>d.k==='pump'&&d.serve.includes(c.room)),depth=c.out?0:c.y-(surfAt(c.room,c.x)+waveAt(c.room,c.x));
  const canFill=!c.out&&depth>3&&it.v<100;
  if(it.v>0&&!canFill&&(nearB||drn||c.out||S.locks.some(l=>c.room===l.r&&l.od.open))){const m=Math.min(it.v,100*6*dt/8);it.v-=m;if(nearB)B.w=Math.min(B.cap,B.w+m*8/100);sfx('empty');c.using=[c.x+c.face*14,c.y-6];if(Math.random()<.8)(c.out?S.pw:S.pl).push(c.out?{x:L2W(c.x,c.y)[0],y:L2W(c.x,c.y)[1],vx:rnd(-30,30),vy:-rnd(10,30),l:.6,c:'rgba(200,240,255,.6)',s:2,bub:1}:{x:c.x+c.face*14,y:c.y-14,vx:c.face*rnd(20,60),vy:rnd(0,40),l:.4,c:'#8ac8f0',s:3,g:1});if(it.v<=0&&!c.bot)toast(nearB?'Вылито в цистерну':'Водосборник пуст');return}
  if(!c.out&&depth>3&&it.v<100){const r=S.rs[c.room],m=Math.min(r.w,.9*dt,(100-it.v)/100*8);r.w-=m;it.v=Math.min(100,it.v+m/8*100);sfx('fill');c.using=[c.x+c.face*10,c.y-2];disturb(c.room,c.x+c.face*10,-6);if(it.v>=100&&!c.bot)toast('Водосборник полон — слей его у решётки насоса, у цистерны или в шлюзе');return}
  if(!c.bot)toast(it.v>=100?'Водосборник полон — неси к решётке насоса, цистерне или в шлюз':'Здесь нет воды, чтобы набрать','jugh');c.act=false;return}
 if(k==='harp'){if(c.cd>0)return;if(it.v<=0){if(!c.bot)toast('Ружьё пустое — перетащи на него гарпуны','hp0');c.act=false;return}
  c.cd=.8;it.v--;sfx('harp');let ax=c.face,ay=0;
  if(c.out){let t=null,bd=600;const[wx,wy]=L2W(c.x,c.y-22);for(const m of S.mons){const q=hyp(m.x-wx,m.y-wy);if(q<bd){bd=q;t=m}}
   if(t){const q=hyp(t.x-wx,t.y-wy);ax=(t.x-wx)/q;ay=(t.y-wy)/q}else{const q=hyp(c.inp.mx,c.inp.my);if(q>.2){ax=c.inp.mx/q;ay=c.inp.my/q}}
   S.shots.push({x:wx,y:wy,vx:ax*650,vy:ay*650,l:1,dmg:25,harp:1})}
  else if(c.aim){const q=hyp(c.aim[0]-c.x,c.aim[1]-(c.y-24))||1;ax=(c.aim[0]-c.x)/q;ay=(c.aim[1]-(c.y-24))/q;c.face=Math.sign(ax)||c.face;S.lshots.push({x:c.x+c.face*12,y:c.y-24,vx:ax*600,vy:ay*600,l:.8,dmg:25})}
  else{let t=null,bd=400;for(const m of S.inside){const q=hyp(m.x-c.x,m.y-c.y);if(q<bd&&Math.sign(m.x-c.x)===c.face){bd=q;t=m}}if(t){const q=hyp(t.x-c.x,t.y-7-(c.y-24))||1;ax=(t.x-c.x)/q;ay=(t.y-7-(c.y-24))/q}
   S.lshots.push({x:c.x+c.face*12,y:c.y-24,vx:ax*600,vy:ay*600,l:.8,dmg:25,by:c.id})}
  if(!c.bot)c.act=false;return}
 if(k==='suit'){wear(c,c.hand);c.act=false;return}
 if(k==='hsonar'){c.act=false;if(!c.out){if(!c.bot)toast('Ручной сонар работает снаружи');return}if(S.t-(S.hsPing||-9)<2)return;S.hsPing=S.t;sfx('ping');const[wx,wy]=L2W(c.x,c.y-30);for(const m of S.mons)if(hyp(m.x-wx,m.y-wy)<1400){m.life=Math.max(m.life||0,30);if(m.st==='leave'&&m.hp>m.mhp*.3)m.st='go'}if(!c.bot)toast('Пинг! Эхо видно дальше — но твари услышали');return}
 if(k&&!c.bot&&['tank','fuel','oxy','spear','rod','ammo','wire'].includes(k)){toast({tank:'Перетащи баллон на скафандр в инвентаре',fuel:'Перетащи аккумулятор на сварку или фонарь в инвентаре',oxy:'Перетащи баллон кислорода на резак в инвентаре',spear:'Перетащи гарпуны на ружьё в инвентаре',rod:'Стержень кладут в гнездо реактора',ammo:'Снаряды кладут в заряжатель в орудийной',wire:'Провод нужен для ремонта сгоревшего щита'}[k],'hint'+k);c.act=false;return}
 melee(c,k==='pipe'?16:8);
}
// стук по металлу: дверь или стена рядом — звон (труба, дубинка, ключ) или глухой стук рукой
function knockMetal(c){const it=held(c),hard=it&&['pipe','baton','wrench','weld','cutter','harp','shotgun','pistol','smg'].includes(it.k);let near=false;
 for(const d of S.doors){const dx=(d.x+.5)*T,dy=d.v?(d.y0+d.y1+1)/2*T:(d.y0+.5)*T;if(Math.abs(dx-c.x)<30&&Math.abs(dy-(c.y-24))<50){near=true;d.knock=S.t;break}}
 if(!near){const tx=Math.floor((c.x+c.face*14)/T),ty=Math.floor((c.y-24)/T);near=solidIn(tx,ty)}
 if(near){sfx(hard?'clang':'thud',hard?.7:.4);spark(c,c.x+c.face*14,c.y-26,hard?'#ffe0a0':'#c8c8c8');S.noise=Math.max(S.noise||0,hard?1:.5)}}
function melee(c,dmg,stun){if(c.cd>0)return;c.cd=stun?.6:.5;let b=null,bd=48;for(const m of S.inside){const q=hyp(m.x-c.x,m.y-7-(c.y-22));if(q<bd){bd=q;b=m}}
 for(const q of S.crew)if(q.pris&&!q.dead&&q.pst==='esc'&&!c.pris&&!c.out&&!q.out){const dd=hyp(q.x-c.x,q.y-c.y);if(dd<44){c.punch=.2;hurt(q,dmg*.6,{kind:'bite'});const it=held(c);if(stun&&it&&it.v>=10){it.v-=10;q.stunT=2.5;q.will=(q.will||100)-40;burst(S.pl,q.x,q.y-30,'#a8c8ff',14,140);sfx('zap')}else{q.will=(q.will||100)-12;sfx('hit')}if(c.bot)say(c,pick(['Стоять!','На место!','Лежать!']));return}}
 if(c.out){const[wx,wy]=L2W(c.x,c.y-22);for(const m of S.mons){const q=hyp(m.x-wx,m.y-wy);if(q<bd+MT[m.t].r){bd=q;b=m}}}
 c.punch=.2;if(!b&&!c.out)knockMetal(c);if(b){dmg*=1+.1*lvOf(c,'f');b.hp-=dmg;gain(c,'f',b.hp<=0?6:1);b.flash=1;burst(c.out?S.pw:S.pl,b.x,b.y,'#c86bff',6,80);const it=held(c);if(stun&&it&&it.v>=10){it.v-=10;b.stun=b.kind===undefined&&b.t?1.3:b.kind==='crawl'?1.8:3.2;b.zapfx=.4;burst(c.out?S.pw:S.pl,b.x,b.y-6,'#a8c8ff',14,140);sfx('zap')}else sfx('hit')}}
const MULTI=['engine','nav','o2','bilge','fab','stove','purif','magazine'];
function hullZap(){const sub=S.sub,B=S.D.bat;if(S.t<(sub.zapT||0)){toast('Разрядник заряжается: '+Math.ceil(sub.zapT-S.t)+' с');return false}if(B.charge<20||B.cond<=0){toast('Мало заряда в аккумуляторе для разряда');return false}
 B.charge-=20;sub.zapT=S.t+20;S.zapFx=.6;S.noise=Math.max(S.noise||0,1);shake=Math.max(shake,.35);sfx('discharge');let n=0;
 for(const m of S.mons){const[lx,ly]=W2L(m.x,m.y);if(sdSub(lx,ly)<MT[m.t].r+80){m.hp-=m.t==='levi'?25:40;m.stun=2.5;m.flash=1;n++;if(m.st==='latch'){m.st='go';m.life=-1;m.vx=(m.x-sub.x-SCX)*.5;m.vy=(m.y-sub.y-SCY)*.5}if(m.st==='grab'){m.st='bk';m.stT=6}}}
 for(const c of S.crew)if(c.out&&!c.dead)hurt(c,25,{burn:20,all:1});toast(n?'Разряд по корпусу! Задето тварей: '+n:'Разряд по корпусу');return true}

/* голод: сытость падает медленно (≈100% за 35 мин рейса), у причала не падает */
function hunger(c,dt){if(c.food===undefined)c.food=100;if(c.drink===undefined)c.drink=100;if(S.docked||c.dead)return;const nf=typeof needOn!=='function'||needOn('food'),nw=typeof needOn!=='function'||needOn('water');if(!nf)c.food=100;if(!nw)c.drink=100;const hk=typeof hvNeedK==='function'?hvNeedK(c):1;c.food=Math.max(0,c.food-(nf?dt/21*hk:0));c.drink=Math.max(0,c.drink-(nw?dt/15*hk:0));
 if(c.drink<=0){c.hp-=dt*.12;if(!c.bot)toast('Обезвоживание! Выпей воды — холодильник или опреснитель столовой','thr0')}else if(c.drink<20&&!c.bot)toast('Хочется пить: бутылка воды — в холодильнике или опреснителе','thr1');
 if(c.food<=0){c.hp-=dt*.1;if(!c.bot)toast('Ты голодаешь! Поешь в столовой (холодильник)','hung0')}
 else if(c.food<20&&!c.bot)toast('Ты голоден: возьми паёк в холодильнике столовой','hung1')}
function wear(c,i){const it=c.belt[i];if(!it||it.k!=='suit')return;const old=c.suit;c.suit=it;c.belt[i]=old;if(!c.bot)toast('Скафандр надет')}
function unwear(c){if(!c.suit)return false;if(c.out){toast('Снаружи снимать нельзя');return false}const s=c.suit;c.suit=null;if(!give(c,s)){c.suit=s;toast('Нет места');return false}return true}

/* ===== твари ===== */
function spawnLurker(x){const top=Math.random()<.5,y=top?tAt(S.ter.C,x)+28:tAt(S.ter.F,x)-28;spawnMon('lurk',x,y);const m=S.mons[S.mons.length-1];m.hx=x;m.hy=y;m.st='hide';m.life=1e9;m.stT=0}
function spawnMon(t,x,y){const m={t,x,y,vx:0,vy:0,hp:MT[t].hp*(1+S.lvl*.15),cd:rnd(0,1),ph:rnd(0,6),st:'go',stT:rnd(0,2),seg:[],flash:0,dir:[0,0],zap:0,td:rnd(-1,1),life:t==='levi'?rnd(60,90):t==='crawl'?140:t==='pry'?rnd(110,140):rnd(50,85)};
 m.mhp=m.hp;const n=t==='levi'?16:t==='spine'?6:0;for(let i=0;i<n;i++)m.seg.push({x:x+i*10,y});S.mons.push(m)}
function mon(m,dt){
 const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY,mt=MT[m.t];let tx=cx,ty=cy,tc=null;
 for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-m.x,wy-m.y)<520){tx=wx;ty=wy;tc=c;break}}
 m.cd-=dt;m.ph+=dt;m.stT-=dt;m.flash=Math.max(0,m.flash-dt*3);m.zap=Math.max(0,m.zap-dt);if(m.aggro||m.boss||!m.lair)m.life-=dt;
 if(m.stun>0&&(m.st==='pry'||m.st==='reach')){m.st='bk';m.stT=5;toast('Разряд! Взломщик отпустил иллюминатор','pryz')}
 if(m.stun>0&&m.st!=='latch'){m.stun-=dt;m.zapfx=Math.max(0,(m.zapfx||0)-dt);m.vx*=1-2*dt;m.vy*=1-2*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;pushOut(m,MT[m.t].r);return}
 const[lx,ly]=W2L(m.x,m.y),sd=sdSub(lx,ly),touch=sd<mt.r+8,th=touch?nearHullL(lx,ly):null;
 const dx=tx-m.x,dy=ty-m.y,dd=hyp(dx,dy)||1;let vx=dx/dd*mt.sp,vy=dy/dd*mt.sp,k=2.5;
 if(HOLEN[m.t]&&sd<mt.r+30&&m.st!=='latch'&&m.st!=='leave'&&!m.boss){const h=breachFor(lx,ly,HOLEN[m.t]);if(h){const hp0=Math.max(8,m.hp);m.hp=0;m.gone=1;S.inside.push(swimIn(h,{kind:'fish',t:m.t,hp:hp0,mhp:m.mhp,ang:0}));toast(MN[m.t]+' заплыл в пробоину: '+ROOMS[h.room].n+'!','fish'+h.room);radio(null,MN[m.t]+' в затопленном отсеке «'+ROOMS[h.room].n+'»!','fish'+h.room,15);return}}
 // слух и тревога — lair.js (v164): спокойная тварь бродит у логова или проверяет шум, атакует только заметив лодку
 let quiet=false;if(!m.boss&&!tc&&m.st!=='latch'&&m.st!=='grab'&&m.st!=='pry'&&m.st!=='reach'&&m.t!=='lurk'){const q=monSense(m,dt,dd,mt);if(q){vx=q[0];vy=q[1];quiet=true}}
 if(quiet){}
 else if(!m.boss&&(m.life<0||m.hp<m.mhp*.3)){if(dd>1800){m.hp=0;return}m.st='leave';vx=-dx/dd*mt.sp*.8;vy=-dy/dd*mt.sp*.8}
 else if(m.t==='crawl'){
  if(m.st==='latch'){const h=m.lh;const[wx,wy]=L2W((h.x+.5)*T+h.nx*24,(h.y+.5)*T+h.ny*24);m.x=wx;m.y=wy;m.vx=sub.vx;m.vy=sub.vy;m.ang=Math.atan2(-h.ny,-h.nx)+sub.p;m.ph+=dt*6;
   m.lt=(m.lt||0)+dt;S.attackT=S.t;if(m.cd<=0){m.cd=.45;dmgTile(h,4.5);m.bite=.2}
   if(m.lt>22&&h.hp>0){m.st='go';m.lh=null;m.lt=0;m.cd=3;m.vx=-h.nx*60;m.vy=-h.ny*60;return}
   if(h.hp<=0){m.hp=0;m.gone=1;S.inside.push(swimIn(h,{kind:'crawl',t:'crawl',hp:60,mhp:60}));toast('Буравчик пробрался внутрь: '+ROOMS[h.room].n+'!');radio(null,'Буравчик внутри — '+ROOMS[h.room].n+'! Охрана, на зачистку','in'+h.room,10);shout(h.room,'mon');shake=.5}
   if(m.hp<m.mhp*.3){m.st='go';m.life=-1}
   m.bite=Math.max(0,(m.bite||0)-dt);return}
  if(th&&!tc){let h=th;if(h.room<0||ROOMS[h.room].bal){let bd=90;h=null;for(const q of S.hull){if(q.room<0||ROOMS[q.room].bal||!q.nx&&!q.ny)continue;const dq=hyp(lx-(q.x+.5)*T,ly-(q.y+.5)*T);if(dq<bd){bd=dq;h=q}}}
   if(h){m.st='latch';m.lh=h;m.cd=.8;toast('Что-то вцепилось в корпус: '+ROOMS[h.room].n,'latch'+h.room)}}}
 else if(m.t==='pry'){
  if((m.st==='pry'||m.st==='reach')&&m.wh){const h=m.wh;const[wx,wy]=L2W((h.x+.5)*T+h.nx*(mt.r+20),(h.y+.5)*T+h.ny*(mt.r+20));m.x=wx;m.y=wy;m.vx=sub.vx;m.vy=sub.vy;m.ang=Math.atan2(-h.ny,-h.nx)+sub.p;S.attackT=S.t;m.life=Math.max(m.life,10);m.bite=Math.max(0,(m.bite||0)-dt);
   if(m.st==='pry'){m.lt=(m.lt||0)+dt;if(m.cd<=0&&h.hp>0){m.cd=.9;dmgTile(h,14);m.bite=.3;shake=Math.max(shake,.15);sfx('creak')}
    if(h.hp<=0)pryBreach(m,h);else if(m.lt>35){m.st='bk';m.stT=4;m.wh=null}}
   else{if(m.cl>0&&m.cd<=0){m.cl--;m.cd=1.1;S.inside.push(newClaw(m,h))}
    if(m.cl<=0&&!S.inside.some(k=>k.kind==='claw'&&k.host===m&&k.hp>0&&!k.rm)){m.st='bk';m.stT=6;m.wh=null;toast('Взломщик лишился клешней и отступил','pryx')}}
   return}
  if(m.st==='bk'){vx=-dx/dd*130;vy=-dy/dd*90;if(m.stT<=0){m.st='go';m.stT=rnd(4,8)}}
  else{if(!m.wh||S.t>(m.wpT||0)){const nb=pryTarget(),cr=r=>S.crew.filter(c=>!c.dead&&!c.out&&c.room===r).length;if(nb&&(!m.wh||cr(nb.room)>cr(m.wh.room)&&hyp(...tileW(m.wh).map((v,i)=>v-(i?m.y:m.x)))>450))m.wh=nb;m.wpT=S.t+3}
   if(m.wh){const h=m.wh,gl=(h.x+.5)*T+h.nx*(mt.r+20),gk=(h.y+.5)*T+h.ny*(mt.r+20),ex=gl-lx,ey=gk-ly,ed=hyp(ex,ey)||1;
    // вдоль корпуса — по касательной, не упираясь в обшивку; у самого окна — прямо
    if(ed<1400){let ux=ex,uy=ey;if(ed>90&&sd<mt.r+80){const nx=sdSub(lx+2,ly)-sdSub(lx-2,ly),ny=sdSub(lx,ly+2)-sdSub(lx,ly-2),nl=hyp(nx,ny)||1;let ta=-ny/nl,tb=nx/nl;if(ta*ex+tb*ey<0){ta=-ta;tb=-tb}const pl=clamp((mt.r+26-sd)/30,-1,1);ux=ta+nx/nl*pl;uy=tb+ny/nl*pl}
     const ul=hyp(ux,uy)||1,s2=ed<120?Math.max(40,ed*1.5):mt.sp,c0=Math.cos(sub.p),s0=Math.sin(sub.p);ux/=ul;uy/=ul;vx=(ux*c0-uy*s0)*s2+sub.vx;vy=(ux*s0+uy*c0)*s2+sub.vy;k=4}
    if(ed<30){m.st='pry';m.cd=.5;m.lt=0;toast('Что-то ломится в иллюминатор: '+ROOMS[h.room].n+'!','pry'+h.room);radio(null,'Тварь у иллюминатора — '+ROOMS[h.room].n+'! Отойдите от окна!','pry'+h.room,15);sfx('roar',2);shout(h.room,'mon')}}}}
 else if(m.t==='mite'){vx+=Math.sin(m.ph*6+m.td*9)*90;vy+=Math.cos(m.ph*5+m.td*7)*90;if(th&&m.cd<=0&&!tc){m.cd=.7;S.attackT=S.t;dmgTile(th,2.2);m.bite=.2}}
 else if(m.t==='lurk'){if(m.st==='go'||m.st==='hide'){m.st='hide';vx=0;vy=0;m.x+=(m.hx-m.x)*Math.min(1,2*dt);m.y+=(m.hy-m.y)*Math.min(1,2*dt);if(dd<430&&m.stT<=0){m.st='ch';m.dir=[dx/dd,dy/dd];m.stT=1.6;sfx('roar',1.6);toast('Из расщелины бросается засадник!','lurk')}}
  else if(m.st==='ch'){vx=m.dir[0]*mt.sp;vy=m.dir[1]*mt.sp;k=7;if(th&&!tc){const hs=S.hull.filter(h=>h.nx||h.ny).sort((a,b)=>hyp(lx-(a.x+.5)*T,ly-(a.y+.5)*T)-hyp(lx-(b.x+.5)*T,ly-(b.y+.5)*T)).slice(0,2);hs.forEach(h=>dmgTile(h,34));S.attackT=S.t;shake=.6;sfx('ram');m.bite=.5;m.st='bk';m.stT=2}if(m.stT<=0){m.st='bk';m.stT=2}}
  else{vx=(m.hx-m.x)*2;vy=(m.hy-m.y)*2;if(hyp(m.hx-m.x,m.hy-m.y)<20&&m.stT<=0){m.st='hide';m.stT=rnd(5,9)}}}
 else if(m.t==='grab'){if(m.st==='grab'){vx=sub.vx;vy=sub.vy;m.x=cx+m.gx;m.y=cy+m.gy;sub.vx*=1-1.6*dt;S.attackT=S.t;if(m.cd<=0){m.cd=1.4;const hs=S.hull.filter(h=>h.nx||h.ny).sort(()=>Math.random()-.5).slice(0,2);hs.forEach(h=>dmgTile(h,10));shake=Math.max(shake,.3);sfx('creak')}
   if(m.hp<m.mhp*.6||m.stun>0){m.st='bk';m.stT=6;toast('Хвататель отпустил лодку');}k=20}
  else if(m.st==='bk'){vx=-dx/dd*120;vy=-dy/dd*80;if(m.stT<=0)m.st='go'}
  else if(sd<mt.r+30){m.st='grab';m.gx=m.x-cx;m.gy=m.y-cy;m.cd=.5;toast('Хвататель обвил лодку щупальцами! Разряд по корпусу или орудия!');radio(null,'Нас схватили! Бейте разрядом!','grab',20);sfx('roar',3)}}
 else if(m.t==='spine'){if(sd<60){vx=vx*.2+m.td*70;vy=vy*.2+Math.sin(m.ph*2)*60;if(m.ph%1.5<dt)m.td=rnd(-1,1)}
  if(th&&m.cd<=0&&!tc){m.cd=1.2;S.attackT=S.t;dmgTile(th,8);m.bite=.3;
   if(th.hp<=0&&th.room>=0&&!ROOMS[th.room].bal&&Math.random()<.35){m.hp=0;m.gone=1;S.inside.push(swimIn(th,{hp:35,mhp:35,t:m.t}));toast('Тварь проникла в отсек: '+ROOMS[th.room].n);radio(null,'Тварь внутри — '+ROOMS[th.room].n+'! Охрана, на зачистку','in'+th.room,10)}}}
 else if(m.t==='dart'){if(m.st==='go'){if(dd<650){vx=-dy/dd*120;vy=dx/dd*120}if(m.stT<=0&&dd<900){m.st='ch';m.dir=[dx/dd,dy/dd];m.stT=2.5}}
  else if(m.st==='ch'){vx=m.dir[0]*mt.sp;vy=m.dir[1]*mt.sp;k=6;if(th&&!tc){dmgTile(th,30);m.st='bk';m.stT=1.6;m.vx*=-.5;m.vy*=-.5}if(m.stT<=0){m.st='go';m.stT=rnd(2,4)}}
  else{vx=-m.dir[0]*200;vy=-m.dir[1]*200;if(m.stT<=0){m.st='go';m.stT=rnd(2,4)}}}
 else if(m.t==='jelly'){vy+=Math.sin(m.ph*1.4)*30;if(th&&m.cd<=0){m.cd=5;m.life-=8;m.zap=.5;m.zx=th;const ri=th.room>=0?th.room:nearestRoomTo(th);
   S.dev.forEach(d=>{if(d.r===ri&&d.tool==='e')d.cond=Math.max(0,d.cond-25)});S.boxes.forEach(b=>{if(ROOMS[b.r].box===ROOMS[ri].box){b.cond=Math.max(0,b.cond-10);wireDmg(b,35);b.spark=.6}});
   S.crew.forEach(c=>{if(!c.dead&&!c.out&&c.room===ri)hurt(c,7,{burn:12,all:1})});toast('Электроудар: '+ROOMS[ri].n,'zap'+ri)}}
 else if(m.t==='levi'){if(m.st==='go'){if(dd<700&&m.stT<=0){m.st='ch';m.stT=3}}
  else if(m.st==='ch'){vx=dx/dd*240;vy=dy/dd*240;if(th&&!tc){const hs=S.hull.slice().sort((a,b)=>hyp(lx-(a.x+.5)*T,ly-(a.y+.5)*T)-hyp(lx-(b.x+.5)*T,ly-(b.y+.5)*T)).slice(0,3);hs.forEach(h=>dmgTile(h,22));sub.vx+=dx/dd*30;sub.vy+=dy/dd*30;shake=.9;sfx('ram');m.st='bk';m.stT=rnd(5,8);m.bite=.5;toast('Пастырь таранит лодку!')}if(m.stT<=0){m.st='bk';m.stT=2}}
  else{vx=-dx/dd*120;vy=-dy/dd*90+Math.sin(m.ph)*40;if(m.stT<=0){m.st='go';m.stT=rnd(1,3)}}}
 if(tc&&dd<28&&m.cd<=0){m.cd=1;hurt(tc,m.t==='levi'?40:12,{kind:'bite',bleed:.8,pois:m.t==='spine'?15:0,frac:m.t==='levi'?.5:0,sever:m.t==='levi'?.45:m.t==='lurk'?.35:m.t==='grab'?.3:.04});toast(tc.bot?tc.name+' атакован снаружи!':'На тебя напали!','atk'+tc.id);if(tc.bot)say(tc,'Ай! Тварь!')}
 // буравчик у дна ползёт по нему на лапах; к лодке подплывает. На крутых склонах — плывёт
 if(m.t==='crawl'&&m.st!=='latch'&&m.st!=='leave'&&!tc){const fy=tAt(S.ter.F,m.x),sl=Math.abs(tAt(S.ter.F,m.x+20)-tAt(S.ter.F,m.x-20))/40;m.walk=sl<.9&&fy-m.y<(m.walk?70:110)&&(quiet||Math.abs(dx)>(m.walk?220:300))?1:0;if(m.walk){m.wd=quiet?(Math.cos(m.ph*.3+m.td)<0?-1:1):dx<0?-1:1;vx=m.wd*(quiet?30:mt.sp*.55);vy=(fy-16-m.y)*4;k=4}}else m.walk=0;
 m.bite=Math.max(0,(m.bite||0)-dt);
 m.vx+=(vx-m.vx)*Math.min(1,k*dt);m.vy+=(vy-m.vy)*Math.min(1,k*dt);m.x+=m.vx*dt;m.y+=m.vy*dt;
 const c0=tAt(S.ter.C,m.x)+mt.r,f0=tAt(S.ter.F,m.x)-mt.r;if(m.y<c0){m.y=c0;m.vy=Math.abs(m.vy)}if(m.y>f0){m.y=f0;m.vy=-Math.abs(m.vy)}
 pushOut(m,mt.r);
 m.ang=Math.atan2(m.vy,m.vx);
 if(m.walk){const a=tAt(S.ter.F,m.x-10*m.wd),b=tAt(S.ter.F,m.x+10*m.wd);m.y+=((a+b)/2-16-m.y)*Math.min(1,8*dt);m.ang=Math.atan2(b-a,20*m.wd)}
 let px=m.x,py=m.y;const sp=m.t==='levi'?30:10,n=m.seg.length;
 m.seg.forEach((s,i)=>{const a=Math.atan2(s.y-py,s.x-px);s.x=px+Math.cos(a)*sp;s.y=py+Math.sin(a)*sp;pushOut(s,m.t==='levi'?Math.max(10,38*(1-i/n*.75)):Math.max(4,10-i*1.1));px=s.x;py=s.y});
 if(Math.random()<dt*.06&&m.st!=='leave'&&hyp(m.x-cx,m.y-cy)<1200)sfx(m.t==='dart'?'screech':'roar',{levi:3,jelly:1.4,spine:1,crawl:.8,dart:1,mite:.6,lurk:1.6,grab:3,pry:2}[m.t]||1);
 if(Math.random()<dt*2)S.pw.push({x:m.x,y:m.y,vx:rnd(-10,10),vy:-rnd(10,30),l:1.5,c:'rgba(160,230,255,.6)',s:1.5,bub:1});
}
function nearestRoomTo(h){let b=0,bd=1e9;ROOMS.forEach((r,i)=>{const d=hyp(r.cx-(h.x+.5)*T,(r.y0+r.y1)/2*T-h.y*T);if(d<bd){bd=d;b=i}});return b}
/* ===== взломщик: пробивает иллюминатор у людного отсека и шарит клешнями внутри ===== */
function pryTarget(){const cnt={};for(const c of S.crew)if(!c.dead&&!c.out)cnt[c.room]=(cnt[c.room]||0)+1;let b=null,bs=-1;
 for(const h of S.hull){if(!h.win||h.room<0||ROOMS[h.room].bal||!(h.nx||h.ny))continue;const s=(cnt[h.room]||0)+Math.random()*.6;if(s>bs){bs=s;b=h}}return b}
function pryBreach(m,h){m.st='reach';m.cl=3+(Math.random()<.5?1:0);m.cd=.3;shake=.5;sfx('ram');burst(S.pl,(h.x+.5)*T-h.nx*10,(h.y+.5)*T-h.ny*10,'#bfe8ff',14,140);
 toast('Взломщик пробил иллюминатор — клешни в отсеке «'+ROOMS[h.room].n+'»!');radio(null,'Клешни в отсеке «'+ROOMS[h.room].n+'»! Рубите их, разряд по корпусу — он отпустит!','pryin'+h.room,10);shout(h.room,'mon')}
function newClaw(m,h){const ax=(h.x+.5)*T-h.nx*T*.55,ay=(h.y+.5)*T-h.ny*T*.55,i=S.inside.filter(k=>k.kind==='claw'&&k.host===m).length;
 return{kind:'claw',host:m,h,room:h.room,ax,ay,x:ax-h.nx*8,y:ay-h.ny*8,vx:-h.nx*120,vy:-h.ny*120,hp:40,mhp:40,cd:rnd(.4,1.2),flash:0,ph:rnd(0,6),i}}
const CLAW_REACH=175;
function clawFree(m){const c=m.hold;if(c){c.clawBy=null;m.hold=null}}
function clawIn(m,dt){const R=ROOMS[m.room],H=m.host;m.cd-=dt;m.ph+=dt;m.flash=Math.max(0,m.flash-dt*3);m.bite=Math.max(0,(m.bite||0)-dt);
 if(m.stun>0){m.stun-=dt;clawFree(m)}
 const back=!H||H.hp<=0||H.st!=='reach';let tx,ty,sp=170;
 if(back){clawFree(m);tx=m.ax;ty=m.ay;sp=230;if(hyp(m.x-m.ax,m.y-m.ay)<12){m.rm=1;return}}
 else if(m.hold){const c=m.hold;if(c.dead&&!c.out){clawFree(m);return}tx=m.ax;ty=m.ay;m.hT=(m.hT||0)-dt;sp=m.stun>0||m.hT>0?0:24;if(hyp(m.x-m.ax,m.y-m.ay)<14){clawYank(m,c);return}}
 else{let t=null,bd=CLAW_REACH;for(const c of S.crew)if(!c.dead&&!c.out&&c.room===m.room&&!c.clawBy){const d=hyp(c.x-m.ax,c.y-22-m.ay);if(d<bd){bd=d;t=c}}
  if(t&&!(m.stun>0)){tx=t.x+Math.sin(m.ph*2+m.i)*6;ty=t.y-22+Math.cos(m.ph*1.7+m.i)*6;
   if(hyp(t.x-m.x,t.y-22-m.y)<20&&m.cd<=0){
    if(!S.inside.some(k=>k!==m&&k.kind==='claw'&&k.hold)&&Math.random()<.35){m.hold=t;t.clawBy=m;t.climb=false;t.rag=null;m.cd=1;m.hT=1.2;sfxAt('bite',m.x,m.y-14,m.room);shake=Math.max(shake,.3);
     toast(t.bot?t.name+' в клешне! Рубите клешню, пока не вытащило!':'Тебя схватила клешня! Её надо рубить — иначе вытащит за борт!','clawg'+t.id);if(t.bot)say(t,'Помогите! Оно тащит меня к окну!')}
    else{m.cd=1.1;m.bite=.3;sfxAt('bite',m.x,m.y-14,m.room);hurt(t,12,{kind:'bite',bleed:.5,kx:t.x-m.x,lv:1});t.vx+=Math.sign(t.x-m.x||1)*160;t.knock=.25;burst(S.pl,t.x,t.y-22,'#c33',6,60);if(t===S.P){toast('Клешня бьёт тебя!','clawh');shake=Math.max(shake,.25)}else say(t,'Ай! Клешня!')}}}
  else{tx=m.ax-m.h.nx*60+Math.cos(m.ph*.7+m.i*2.1)*80;ty=m.ay-m.h.ny*40+Math.sin(m.ph*.9+m.i*1.7)*45;sp=90}}
 const dx=tx-m.x,dy=ty-m.y,d=hyp(dx,dy)||1,v=Math.min(sp,d*6);m.vx+=(dx/d*v-m.vx)*Math.min(1,6*dt);m.vy+=(dy/d*v-m.vy)*Math.min(1,6*dt);m.x+=m.vx*dt;m.y+=m.vy*dt;
 const ex=m.x-m.ax,ey=m.y-m.ay,el=hyp(ex,ey);if(el>CLAW_REACH){m.x=m.ax+ex/el*CLAW_REACH;m.y=m.ay+ey/el*CLAW_REACH}
 if(R){m.x=clamp(m.x,R.L+4,R.R-4);m.y=clamp(m.y,R.top+4,R.floor-2)}}
// клешня дотащила человека до пробитого окна: наружу, а здоровый взломщик может и сожрать
function clawYank(m,c){const h=m.h,H=m.host;clawFree(m);m.cd=2;c.out=true;c.climb=false;c.x=(h.x+.5)*T+h.nx*T*1.6;c.y=(h.y+.5)*T+h.ny*T*1.6+20;c.vx=h.nx*120;c.vy=h.ny*120;
 const nm=c.bot?c.name:'тебя';
 if(!c.dead&&H&&H.hp>H.mhp*.5&&Math.random()<.55){c.hp=0;c.eaten=1;H.hp=Math.min(H.mhp,H.hp+60);toast('Взломщик утащил '+nm+' за борт и сожрал…');radio(null,'Его… утащило в окно. Его больше нет','eat'+c.id,5)}
 else{toast(c.bot?c.name+' вытащен(а) за борт!':'Тебя вытащило за борт! Скорее к шлюзу!','yank'+c.id);radio(null,'Клешня вытащила за борт через окно: '+(c.bot?c.name:'человека')+'!','yank'+c.id,5)}}
// рыба/тварь в затопленном отсеке: плавает в воде, кусает тех, кто в воде; без воды бьётся и дохнет
function fishIn(m,dt){const R=ROOMS[m.room],mt=MT[m.t];m.cd-=dt;m.ph+=dt;m.flash=Math.max(0,m.flash-dt*3);const surf=surfAt(m.room,m.x),deep=R.floor-surf;
 if(deep<14){m.vy=Math.min(m.vy+600*dt,400);m.x+=m.vx*dt;m.y=Math.min(R.floor-4,m.y+m.vy*dt);m.vx*=.9;m.hp-=12*dt;if(Math.random()<dt*4){m.vy=-rnd(80,160);m.vx=rnd(-60,60)}m.ang=Math.sin(m.ph*12)*.6;return}
 let t=null,bd=1e9;for(const c of S.crew)if(!c.dead&&!c.out&&c.room===m.room&&c.y-14>surf){const d=hyp(c.x-m.x,c.y-20-m.y);if(d<bd){bd=d;t=c}}
 let tx,ty;if(t){tx=t.x;ty=t.y-20}else{if(!m.wx||Math.abs(m.wx-m.x)<10){m.wx=rnd(R.L+14,R.R-14);m.wy=rnd(surf+10,R.floor-8)}tx=m.wx;ty=m.wy}
 const dx=tx-m.x,dy=ty-m.y,d=hyp(dx,dy)||1,sp=mt.sp*.45;m.vx+=(dx/d*sp-m.vx)*Math.min(1,3*dt);m.vy+=(dy/d*sp-m.vy)*Math.min(1,3*dt);m.x=clamp(m.x+m.vx*dt,R.L+8,R.R-8);m.y=clamp(m.y+m.vy*dt,surf+6,R.floor-6);m.ang=Math.atan2(m.vy,m.vx);
 if(t&&bd<22&&m.cd<=0){m.cd=m.t==='mite'?.7:1;m.bite=.3;hurt(t,m.t==='mite'?4:10,{kind:'bite',bleed:.5,pois:m.t==='spine'?12:0,kx:t.x-m.x});sfxAt('bite',m.x,m.y-14,m.room);if(t===S.P)toast('Тебя кусают в воде!','fbite')}m.bite=Math.max(0,(m.bite||0)-dt)}
// Буравчик внутри: засада у шкафа на одиночку, бегство раненым через пробоину (или в дальний отсек — отлежаться)
function crawlHideX(r,x){let best=null,bd=1e9;for(const d of S.dev)if(d.r===r&&d.px!==undefined&&!['pump','balA','balB'].includes(d.k)){const q=Math.abs(d.px-x);if(q<bd){bd=q;best=d.px+(d.px<ROOMS[r].cx?14:-14)}}return best===null?(x<ROOMS[r].cx?ROOMS[r].L+16:ROOMS[r].R-16):clamp(best,ROOMS[r].L+14,ROOMS[r].R-14)}
function crawlMind(m,dt){
 if(m.ambT===undefined){m.ambT=Math.random()<.55?S.t+rnd(25,45):0;m.noAmb=0}
 const crewIn=S.crew.filter(c=>!c.dead&&!c.out&&c.room===m.room);
 if(m.flash>.5&&m.hid){m.hid=0;m.noAmb=S.t+10}
 // ранен — удирает
 if(!m.fl&&m.hp<m.mhp*.35){m.fl=1;m.hid=0;m.esc=null;toast('Буравчик ранен и удирает!','crfl');radio(null,'Буравчик ранен, удирает — не упустите!','crfl',15)}
 if(m.fl){
  if(m.hp>=m.mhp*.6&&!m.esc){m.fl=0;m.hid=0;return null}
  if(m.esc===null||m.esc===undefined||m.esc.hp>0){let best=null,bl=1e9;for(const h of S.hull){if(h.hp>0||h.room<0||ROOMS[h.room].bal)continue;const p=h.room===m.room?[]:bfs(m.room,h.room);if(!p)continue;if(p.length<bl){bl=p.length;best=h}}m.esc=best||false}
  if(m.esc){const h=m.esc,hx=(h.x+.5)*T,hy=(h.y+.5)*T;
   if(m.room===h.room&&Math.abs(m.x-hx)<26){m.rm=1;const[wx,wy]=L2W(hx+h.nx*30,hy+h.ny*30);spawnMon('crawl',wx,wy);const o=S.mons[S.mons.length-1];o.hp=m.hp;o.st='leave';o.life=20;o.vx=h.nx*120;o.vy=h.ny*120;
    burst(S.pl,hx,hy,'#c86bff',10,90);toast('Буравчик удрал через пробоину в «'+ROOMS[h.room].n+'»','crout');return'done'}
   return{fake:1,room:h.room,x:clamp(hx,ROOMS[h.room].L+12,ROOMS[h.room].R-12),y:ROOMS[h.room].floor}}
  // пробоин нет — уходит подальше от людей и отлёживается за шкафом
  if(!m.lair||S.t>m.lairT){let best=m.room,bs=-1;ROOMS.forEach((R,i)=>{if(R.bal)return;const p=i===m.room?[]:bfs(m.room,i);if(!p)return;let near=1e9;for(const c of S.crew)if(!c.dead&&!c.out){const q=c.room===i?[]:bfs(c.room,i);if(q)near=Math.min(near,q.length)}const sc=Math.min(near,6)*3-p.length;if(sc>bs){bs=sc;best=i}});m.lair=best;m.lairT=S.t+8;m.esc=null}
  if(m.room===m.lair){const hx=crawlHideX(m.room,m.x);if(Math.abs(m.x-hx)<10){m.hid=1;m.hp=Math.min(m.mhp*.6,m.hp+2*dt)}return{fake:1,room:m.room,x:hx,y:ROOMS[m.room].floor}}
  m.hid=0;return{fake:1,room:m.lair,x:ROOMS[m.lair].cx,y:ROOMS[m.lair].floor}}
 // засада: в отсеке много людей или кто-то с оружием — прячется; одиночка без оружия рядом — бросок
 const lone=crewIn.length===1&&!armed(crewIn[0])?crewIn[0]:null;
 if(m.hid&&lone&&Math.abs(lone.x-m.x)<160&&Math.abs(lone.y-m.y)<60){m.hid=0;m.noAmb=S.t+12;m.lunge=.5;m.vx=clamp((lone.x-m.x)*2.3,-420,420);if(!(surfAt(m.room,m.x)<m.y-6))m.vy=-220;m.cd=0;sfx('screech');
  if(lone===S.P){toast('Из-за укрытия выскочил Буравчик!','crjump');shake=Math.max(shake,.3)}else{say(lone,pick(['А-а! Откуда он?!','Он прятался!','Помогите!']));radio(lone,'Буравчик прятался в «'+ROOMS[m.room].n+'» и прыгнул на меня! Помогите!','cramb'+m.room,20)}return null}
 if(m.lunge>0)return null;
 if(m.hid&&lone){if(!m.hw)m.hw=S.t+rnd(6,10);if(S.t<m.hw)return{fake:1,room:m.room,x:m.x,y:m.y}}else m.hw=0;
 const crowd=crewIn.length>=2||crewIn.some(c=>armed(c)),wait=S.t<m.ambT&&!crewIn.length;
 if(S.t>m.noAmb&&(wait||crowd&&!crewIn.some(c=>hyp(c.x-m.x,c.y-m.y)<50))){const hx=crawlHideX(m.room,m.x);m.hid=Math.abs(m.x-hx)<10?1:0;return{fake:1,room:m.room,x:hx,y:ROOMS[m.room].floor}}
 m.hid=0;return null}
function monIn(m,dt){if(m.enterT>0){m.enterT-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.enterT<=0){m.vx=0;m.vy=0}return}if(m.kind==='fish')return fishIn(m,dt);if(m.kind==='claw')return clawIn(m,dt);if(solidIn(Math.floor(m.x/T),Math.floor((m.y-8)/T))){const R=ROOMS[m.room];if(R){m.x=clamp(m.x,R.L+14,R.R-14);m.y=R.floor;if(solidIn(Math.floor(m.x/T),Math.floor((m.y-8)/T)))m.x=R.cx}}
 m.cd-=dt;m.ph+=dt;m.flash=Math.max(0,m.flash-dt*3);m.zapfx=Math.max(0,(m.zapfx||0)-dt);
 if(m.stun>0){m.stun-=dt;m.vx*=.85;const sw=surfAt(m.room,m.x)<m.y-6;if(!sw)m.vy=Math.min(m.vy+700*dt,500);else m.vy*=.9;mv(m,dt,solidIn,8,14);if(m.hp<=0){burst(S.pl,m.x,m.y,'#c86bff',20,120);toast('Тварь убита')}return}const big=m.kind==='crawl',sp=big?100:m.kind==='zom'?62:90;
 const sw=surfAt(m.room,m.x)<m.y-6;let t=null,bd=1e9,tr=null;
 if(big){const r=crawlMind(m,dt);if(r==='done')return;if(r)t=r}
 if(!t)for(const c of S.crew)if(!c.dead&&!c.out){let d;if(c.room===m.room)d=hyp(c.x-m.x,c.y-m.y);else{const p=bfs(m.room,c.room);if(!p)continue;d=300+p.length*250}if(d<bd){bd=d;t=c}}
 let gx=null,climb=false;
 if(t&&t.room!==m.room){const p=bfs(m.room,t.room),e=p[0].d,nx=p[0].to;
  if(e.v){const dx=(e.x+.5)*T;gx=dx+(e.open?Math.sign(ROOMS[nx].cx-ROOMS[m.room].cx)*30:0);if(!e.open&&Math.abs(m.x-dx)<22){gx=null;m.vx*=.8;if(m.cd<=0){m.cd=.35;e.hp=Math.max(0,e.hp-(big?9:6));m.bite=.25;burst(S.pl,dx+(m.x<dx?-10:10),m.y-10,'#ffd36b',5,90);if(!VIS||!VIS[m.room])toast('Что-то ломится в дверь: '+ROOMS[m.room].n,'dbang'+e.i);if(e.hp<=0){e.broken=true;e.open=true;toast('Тварь выломала дверь!');shake=.3}}}}
  else{const down=ROOMS[nx].y0>ROOMS[m.room].y0,hx=(e.x+.5)*T;gx=hx;if(Math.abs(m.x-hx)<14){if(e.open){climb=true;m.vy=down?110:-110;m.vx=(hx-m.x)*4}else if(m.cd<=0&&(down?m.y>ROOMS[m.room].floor-6:true)){m.cd=.35;e.hp=Math.max(0,e.hp-(big?9:6));if(e.hp<=0){e.broken=true;e.open=true;toast('Тварь выломала люк!')}}
    else if(!down&&!e.open){m.vy=Math.min(m.vy,-60)}}}}
 else if(t&&t.fake){gx=Math.abs(t.x-m.x)>6?t.x:null;if(gx===null)m.vx*=.7}
 else if(t){gx=t.x;const dy=t.y-10-m.y;if(sw)m.vy+=(clamp(dy,-1,1)*100-m.vy)*4*dt;
  if(Math.abs(t.x-m.x)<(big?30:26)&&Math.abs(t.y-m.y)<40&&m.cd<=0){m.cd=big?.8:.9;sfxAt('bite',m.x,m.y-14,m.room);hurt(t,big?14:10,m.kind==='zom'?{kind:'bite',bleed:.4,zom:18,kx:t.x-m.x,sever:.04,lv:1}:{kind:'bite',bleed:.6,pois:big?12:18,kx:t.x-m.x,sever:big?.03:0,lv:1});m.bite=.3;burst(S.pl,t.x,t.y-20,'#c33',6,60);if(t===S.P){toast('Тебя кусают!','bite');shake=Math.max(shake,.25)}else say(t,'Ай! Помогите!')}}
 else{let dv=null,dd=1e9;for(const d of S.dev)if(d.r===m.room&&d.cond>0&&d.tool){const q=Math.abs(d.px-m.x);if(q<dd){dd=q;dv=d}}if(dv){gx=dv.px;if(dd<24&&m.cd<=0){m.cd=.6;dv.cond=Math.max(0,dv.cond-6);m.bite=.3;spark({out:false},dv.px,dv.py-20,'#ffd36b')}}}
 if(m.lunge>0){m.lunge-=dt;gx=null}
 if(gx!==null&&!climb){const dx=gx-m.x;m.vx+=((Math.abs(dx)>4?Math.sign(dx):0)*(sw?120:sp)-m.vx)*4*dt}
 m.bite=Math.max(0,(m.bite||0)-dt);
 if(!sw&&!climb)m.vy=Math.min(m.vy+700*dt,500);
 m.climb=climb;mv(m,dt,solidIn,8,14);const r=S.ra[Math.floor((m.y-7)/T)]?.[Math.floor(m.x/T)];if(r>=0)m.room=r;
 if(m.hp<=0){burst(S.pl,m.x,m.y,'#c86bff',20,120);toast(big?'Буравчик убит':'Тварь убита')}}

/* ===== орудия ===== */
const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function turRounds(tu){return tu.dev.cont.items.reduce((a,t)=>a+(t.k==='ammo'?t.v:0),0)}
function magRounds(){const M=S.D.magazine;return M?M.cont.items.reduce((a,t)=>a+(t.k==='ammo'?t.v:0),0):0}
function allRounds(){return S.turs.reduce((a,tu)=>a+turRounds(tu),0)}
function useRound(tu){if(!tu.dev.cont.items.some(t=>t.k==='ammo'&&t.v>0)){const M=S.D.magazine;if(M&&ok(M)){const t=M.cont.items.find(t=>t.k==='ammo'&&t.v>0);if(t){t.v--;if(t.v<=0)M.cont.items.splice(M.cont.items.indexOf(t),1);return true}}}const L=tu.dev.cont.items;const t=L.find(t=>t.k==='ammo'&&t.v>0);if(!t)return false;t.v--;if(t.v<=0)L.splice(L.indexOf(t),1);return true}
function inArc(tu,wx,wy){const[ax,ay]=W2L(wx,wy);return Math.abs(angD(Math.atan2(ay-tu.ly,ax-tu.lx),tu.c))<tu.hw+.05}
function turret(dt){const sub=S.sub;
 for(const tu of S.turs){const d=tu.dev,mine=S.gun&&S.gi===tu.i;
  if(tu.man&&(tu.man.dead||tu.man.uncon||tu.man.room!==d.r||Math.abs(tu.man.x-d.px)>44||(!tu.man.bot&&!mine)))tu.man=null;
  if(mine)tu.man=S.P;
  const e=eff(d);if(tu.ch<1&&e>0)tu.ch=Math.min(1,tu.ch+.45*e*dt*(1+.2*UP('gun')));
  tu.bcd-=dt;const[bx,by]=L2W(tu.lx,tu.ly);tu.pos=[bx,by];
  if(tu.man&&tu.man.bot){let best=null,bd=tu.type==='flak'?480:820;for(const m of(S.mines||[])){if(m.dead)continue;const q=hyp(m.x-bx,m.y-by),B=MINE[m.s||2].blast,[mlx,mly]=W2L(m.x,m.y);if(sdSub(mlx,mly)<B+50)continue;if(q<Math.max(520,B+340)&&q<bd&&inArc(tu,m.x,m.y)){bd=q;best={x:m.x,y:m.y,vx:sub.vx,vy:sub.vy}}}for(const m of S.mons){if(m.st==='leave')continue;const q=hyp(m.x-bx,m.y-by);if(q<bd&&inArc(tu,m.x,m.y)){bd=q;best=m}}
   if(best){const lt=bd/900,j=(5-lvOf(tu.man,'g'))*9;if(!tu.jit||Math.random()<.03)tu.jit=[rnd(-j,j),rnd(-j,j)];tu.aim=[best.x+(best.vx-sub.vx)*lt+tu.jit[0],best.y+(best.vy-sub.vy)*lt+tu.jit[1]];tu.trig=tu.bcd<=0}else{tu.trig=false;tu.aim=null}}
  if(!tu.man)tu.trig=false;
  if(!tu.aim)continue;
  const[ax,ay]=W2L(tu.aim[0],tu.aim[1]);let a=tu.c+clamp(angD(Math.atan2(ay-tu.ly,ax-tu.lx),tu.c),-tu.hw,tu.hw);
  const df=angD(a,tu.a);tu.a+=clamp(df,-3.2*dt,3.2*dt);
  tu.heat=Math.max(0,(tu.heat||0)-.22*dt);if(tu.over&&tu.heat<.35)tu.over=false;
  if(tu.trig&&!tu.over&&Math.abs(df)<.08&&e>0&&tu.ch>=.3&&tu.bcd<=0){if(!useRound(tu)){if(!tu.man.bot)toast('Орудие пустое — положи ящик снарядов в его пульт','ammo');tu.bcd=.5;continue}
   tu.firedAt=S.t; // только отрисовка отдачи и вспышки
   const ty=tu.type,wa=tu.a+sub.p,ca=Math.cos(wa),sa=Math.sin(wa),by_=tu.man.id;
   S.noise=Math.max(S.noise||0,ty==='rail'||ty==='heavy'?.9:.6);
   if(ty==='rail'){tu.ch-=.6;tu.bcd=1.6;tu.heat+=.18;S.shots.push({x:bx+ca*30,y:by+sa*30,vx:ca*1700+sub.vx,vy:sa*1700+sub.vy,l:.9,dmg:95*(1+.2*UP('gun')),by:by_,rail:1,pierce:3});burst(S.pw,bx+ca*30,by+sa*30,'#9ae8ff',14,160);sfx('zap')}
   else if(ty==='heavy'){tu.ch-=.5;tu.bcd=2.2;tu.heat+=.2;S.shots.push({x:bx+ca*30,y:by+sa*30,vx:ca*760+sub.vx,vy:sa*760+sub.vy,l:1.8,dmg:90*(1+.2*UP('gun')),by:by_,heavy:1});burst(S.pw,bx+ca*30,by+sa*30,'#ffb050',16,180);sfx('boom',.6);shake=Math.max(shake,.25)}
   else if(ty==='flak'){tu.ch-=.15;tu.bcd=tu.man.bot?.45:.22;tu.heat+=.07;tu.alt=-(tu.alt||1);const ox=-sa*5*tu.alt,oy=ca*5*tu.alt; // два ствола — бьют по очереди
    for(let k=0;k<6;k++){const a2=wa+rnd(-.16,.16),sp=rnd(700,900);S.shots.push({x:bx+ox+Math.cos(a2)*26,y:by+oy+Math.sin(a2)*26,vx:Math.cos(a2)*sp+sub.vx,vy:Math.sin(a2)*sp+sub.vy,l:.45,dmg:13*(1+.2*UP('gun')),by:by_,flak:1})}burst(S.pw,bx+ox+ca*28,by+oy+sa*28,'#ffd090',10,120);sfx('gun')}
   else{tu.ch-=.3;tu.bcd=tu.man.bot?1-.08*lvOf(tu.man,'g'):.35;tu.heat+=.085;S.shots.push({x:bx+ca*26,y:by+sa*26,vx:ca*900+sub.vx,vy:sa*900+sub.vy,l:1.4,dmg:34*(1+.2*UP('gun')),by:by_});burst(S.pw,bx+ca*28,by+sa*28,'#ffe9a8',8,90);sfx('gun')}
   gain(tu.man,'g',.6);shake=Math.max(shake,.12);if(tu.heat>=1){tu.over=true;if(!tu.man.bot)toast('Орудие перегрелось — подожди','ovh')}}}}


/* ===== внезапные атаки ===== */
function spawnAt(t,ang,dist){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;let x=cx+Math.cos(ang)*dist,y=cy+Math.sin(ang)*dist;const c=tAt(S.ter.C,x)+60,f=tAt(S.ter.F,x)-60;y=clamp(y,c,Math.max(c,f));spawnMon(t,x,y);const m=S.mons[S.mons.length-1];m.life+=30;m.stT=0;if(t==='crawl'&&Math.random()<.45)m.y=tAt(S.ter.F,x)-16;return m}
// встреча в пути (v164): стая приходит издалека (2200–2800, спереди или сзади) и сначала проверяет шум
function monEvent(){if(S.mons.filter(m=>!m.lair&&!m.boss).length>=8)return;const L=Math.max(0,Math.round(((RUN?RUN.dg:1)-1)*4)),r=Math.random(),fr=Math.random()<.65,wh=fr?'спереди':'сзади';
 if(r<.28){farGroup('dart',3+(Math.random()*(2+L))|0,fr,.5);toast('Сонар: стая иглорыбов '+wh+', далеко');sfx('tension')}
 else if(r<.5){farGroup('crawl',2+(Math.random()*(1+L*.6))|0,fr,.4);toast('Сонар: мелкие цели '+wh+' — что-то ползёт по дну');sfx('tension')}
 else if(r<.68){farGroup('spine',3+L,fr,.5);toast('Сонар: стая хребтовиков '+wh+'!');sfx('tension')}
 else if(r<.82){farGroup('jelly',2+(L>1?1:0),true,0);toast('Сонар: скопление разрядниц по курсу — тише ход, обойди');sfx('tension')}
 else if(Math.random()<.45){farGroup('pry',1,fr,.6);toast('Сонар: крупная цель '+wh+', ищет окна…');sfx('big')}
 else{farGroup('levi',1,fr,.6);toast('Сонар: огромная цель '+wh+'!');sfx('big')}}
function attractPing(){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;
 const beam=S.helm&&S.son?.n?.mode==='sector'?S.son.n.bearing:null;
 const inScan=m=>beam==null||Math.cos(Math.atan2(m.y-cy,m.x-cx)-beam)>=Math.cos(SON_HALF);
 let n=0;{let nw=0,big=0;for(const m of S.mines||[])if(!m.dead&&inScan(m)&&hyp(m.x-cx,m.y-cy)<2600*(1+.3*UP('sonar'))){if(!m.known){nw++;if(m.s===3)big++}m.known=1;m.kt=S.t}if(nw)capSay('Сонар: '+nw+' '+(nw===1?'мина':nw<5?'мины':'мин')+' рядом'+(big?', среди них большая':'')+'. Отметил на экране.','minep',10,'')}for(const m of S.mons){if(hyp(m.x-cx,m.y-cy)<5200){m.life=Math.max(m.life,40);if(m.st==='leave'&&m.hp>m.mhp*.3)m.st='go';n++}}
 if(Math.random()<.12&&cx>800){farGroup(pick(['spine','dart','crawl']),2,Math.random()<.6,.7);toast('Пинг привлёк внимание…','pinga')}}

/* ===== замена проводов ===== */
function rewire(c,b,wi){const w=b.wires[wi];if(!w||w.hp>=100)return false;if(!has(c,'screw')){if(!c.bot)toast('Нужна отвёртка');return false}if(!has(c,'wire')){if(!c.bot)toast('Нужен провод в инвентаре');return false}
 if(boxLive(b)&&S.sub.out>1&&Math.random()<shockP(c,b.wet)*(c.role==='eng'?2.4:1.4)){shockHit(c,c.role==='eng'?'Щит под напряжением':'Не электрик под напряжением! Выключи рубильник');return false}
 takeOne(c,'wire');w.hp=100;b.spark=0;toast(b.n+': заменён провод — '+WN(b,w));sfx('switch');return true}

/* причина удушья — для подсказки игроку */
function airWhy(c){if(c.out){const tk=c.suit&&c.suit.tank;if(!c.suit)return'снаружи без скафандра';if(!tk)return'в скафандре нет баллона';if(tk.v<=0)return'баллон скафандра пуст';return''}
 const rs=S.rs[c.room];if(c.under&&!(c.suit&&c.suit.tank&&c.suit.tank.v>0))return'голова под водой — всплыви или надень скафандр';if(rs.smoke>.32&&!hasMask(c))return'дым в отсеке — нужна маска или выйди';if(rs.o2<=15)return'в отсеке кончился кислород';return''}

function newCrewObj(o){const r=ROOMS[o.room];return Object.assign({id:o.id,slot:o.slot||'x',role:o.role,ti:-1,post:o.room,name:o.name,bot:true,x:o.x!==undefined?o.x:r.cx+rnd(-20,20),y:r.floor,vx:0,vy:0,hp:100,ox:100,belt:[null,null,null,null],bag:[null,null,null,null,null,null,null,null],hand:0,suit:null,out:false,room:o.room,inp:{mx:0,my:0},act:false,face:1,anim:0,order:null,think:Math.random(),task:null,dclose:null,climb:false,cd:0,dead:false,uncon:false,skin:pick(['#e8c39e','#c99a6e','#f1d2b4','#8d5a3b']),hair:pick(['#2a1a10','#111','#6a3a1a']),sayT:0,sayS:'',st:'',drag:null,dragBy:null,swim:false,under:false,ground:true,lb:newBody(),aff:newAff(),xp:{w:0,r:0,m:0,g:0,f:0}},o)}

// опреснитель: с фильтром и током наливает бутылку раз в 30 с (до 8 в лотке); фильтр на 8 бутылок, потом забит
// еда в воде: паёк и обед на полу под водой размокают за 25 с; в затопленном холодильнике портится по пайку раз в 20 с (консервы и бутылки герметичны)
const SPOILK=['ration','meal','bread'],WETK=['ration','meal','bread','fuel'];
function spoilTick(dt){for(const i of S.items){if(!WETK.includes(i.it.k))continue;const r=S.ra[Math.floor((i.y-4)/T)]?.[Math.floor(i.x/T)];if(r===undefined||r<0)continue;if(i.y>surfAt(r,i.x)+2){i.it.wet=(i.it.wet||0)+dt;if(i.it.wet>25){i.it.k=i.it.k==='fuel'?'batd':'spoil';i.it.v=0;i.it.wet=0}}}
 const fr=S.dev.find(d=>d.k==='fridge');if(fr&&lvlT(fr.r)>1.6){fr.wet=(fr.wet||0)+dt;if(fr.wet>20){fr.wet=0;const it=fr.cont.items.find(q=>SPOILK.includes(q.k));if(it){if(it.n>1){it.n--;const sp=fr.cont.items.find(q=>q.k==='spoil'&&q.n<IT.spoil.st);if(sp)sp.n++;else if(fr.cont.items.length<fr.cont.n)fr.cont.items.push(mk('spoil'))}else it.k='spoil';toast('Холодильник затоплен — еда портится!','frsp')}}}}
// v144: опреснитель копит воду в баке (PTANK порций = бутылок); в лоток сам разливает только до 2 бутылок, остальное — вручную
const PTANK=6;
function purifBottle(P){const C=P.cont.items;if((P.tank||0)<1)return false;const st=C.find(q=>q.k==='water'&&q.n<IT.water.st);if(st)st.n++;else if(C.length<P.cont.n)C.push(mk('water'));else return false;P.tank--;return true}
function waterTick(dt){spoilTick(dt);const P=S.dev.find(d=>d.k==='purif');if(P){const C=P.cont.items,f=C.find(q=>q.k==='filter'&&q.v>0);P.tank=P.tank||0;
  if(C.reduce((a,q)=>a+(q.k==='water'?q.n:0),0)<2)purifBottle(P);
  P.work=!!f&&P.tank<PTANK;const e=eff(P);if(P.work&&e>0){P.pt+=dt*e;if(P.pt>=30){P.pt=0;P.tank++;f.v-=12.5;sfx('pick',.4);
   if(f.v<=0){f.k='filtd';f.v=0;toast('Опреснитель: фильтр забит солью — поставь новый, старый — в мусорку','filt')}}}}}
// сырьё для рецепта фабрикатора: из лотка фабрикатора и инвентаря того, кто запускает
function matHave(c,F,m){if(!m)return true;return Object.entries(m).every(([k,n])=>F.cont.items.concat(c?allInv(c):[]).reduce((a,q)=>a+(q&&q.k===k?q.n:0),0)>=n)}
function matTake(c,F,m){if(!m)return true;if(!matHave(c,F,m))return false;for(const[k,n0]of Object.entries(m)){let n=n0;const take=(arr,i)=>{const q=arr[i];const d=Math.min(n,q.n);q.n-=d;n-=d;if(q.n<=0)arr[i]=null};
  for(let i=0;i<F.cont.items.length&&n>0;i++)if(F.cont.items[i]&&F.cont.items[i].k===k)take(F.cont.items,i);F.cont.items=F.cont.items.filter(Boolean);
  if(c)for(const a of[c.belt,c.bag])for(let i=0;i<a.length&&n>0;i++)if(a[i]&&a[i].k===k)take(a,i)}return true}
