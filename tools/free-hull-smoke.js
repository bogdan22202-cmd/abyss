const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{for(const [width,height] of [[1280,720],[844,390],[390,844]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true}),errors=[];
 p.setDefaultTimeout(4000);p.on('pageerror',e=>{errors.push(e.message);if(errors.length===1)console.error(e.stack)});
 const run=f=>p.evaluate(f),shot=async name=>{if(process.argv[2])await p.screenshot({path:path.join(process.argv[2],width+name+'.png')})};
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
 await run(()=>{mscreen('mships');renderShips()});await p.tap('[data-sa=blank]');
 assert.deepEqual(await run(()=>[PE.rooms.length,PE.devs.length,PE.doors.length]),[0,0,0]);
 await shot('blank');
 await p.tap('[data-view=check]');await p.tap('[data-build=room]');
 await run(()=>{
  peFit();
  function room(x,y,u,v){
   peTool('room');const c=$('planc'),b=c.getBoundingClientRect(),V=peV(),n=PE.rooms.length;
   function send(type,a,d){c.dispatchEvent(new PointerEvent(type,{pointerId:37,clientX:b.left+(V.ox+(a+.5)*T*V.z)/PE.k,clientY:b.top+(V.oy+(d+.5)*T*V.z)/PE.k}))}
   // рамка — внешний габарит с обшивкой: тянем на клетку шире внутренности
   send('pointerdown',x-1,y-1);send('pointermove',u+1,v+1);send('pointerup',u+1,v+1);
   if(PE.rooms.length!==n+1)throw Error($('planh').textContent)
  }
  room(12,4,46,9);room(6,6,10,9);room(48,6,53,9);room(13,11,19,12);room(37,11,45,12);room(22,11,28,12)
 });
 await p.tap('[data-tank="balA"]');await p.tap('#planundo');assert.equal(await run(()=>PE.rooms[5].bal),false);
 await p.tap('#planredo');
 await run(()=>{
  peTank(3,'balA');peTank(4,'balB');
  peDoorTap(11.5*T,8*T);peDoorTap(47.5*T,8*T);
  peOlTap(7*T,8*T);peOlTap(51*T,8*T);
  peBxTap(23*T,6*T);
  for(const [key,x] of [['lockc',8],['lockc',50],['engine',15],['reactor',21],['nav',27],['bat',31],['o2',36],['bilge',42]]){
   PE.buy=key;peBuyTap(x*T,8*T)
  }
  for(const k of CTLK)peSetCl(k,true);
  PE.free.n='Ступень';PE.D.add.forEach((a,i)=>a[0]=['Машинное','Шлюз кормы','Шлюз носа','Цистерна А','Цистерна Б','Цистерна В'][i]);
  peBuild();peTool('wall');peRecord();peFit();
  const fail=peBlankCheck()||peLockCheck()||peGunCheck();if(fail)throw Error(fail);
 });
 await p.waitForTimeout(250);await shot('shape');
 await run(()=>{closePlan(true);
  freeOpen(-1,false,{n:'Старый проект',ship:{blank:1,tx:[0,1,2,3],cl:{}},key:'old'});
  if(PE.rooms.length!==3||PE.devs.length!==3)throw Error('legacy');freeClose(false);
  freeOpen(0);if(!S.shape||S.locks.length!==2||S.tanks.length!==3)throw Error('reload');freeClose(false)});
 if(process.argv[2]&&width===1280){
  const file=await run(()=>{const {ship,plan,n}=shipLib()[0];return {abyss:'ship',v:1,n,ship,plan}});
  require('fs').writeFileSync(path.join(process.argv[2],'step.abyss.json'),JSON.stringify(file))
 }
 await p.reload();await p.tap('#newc');await p.tap('[data-r=eng]');await p.tap('[data-sh="0"]');await p.tap('#go');await p.waitForTimeout(500);
 await run(()=>{
  if(!S.shape)throw Error("ship selection");boardSub();
  if(S.P.room!==1)throw Error('board '+S.P.room);
  RUN=routeOf(nextNodes()[0]);undock();paused=true;
  S.sub.balMan=true;S.sub.balSet=[.85,.15];
  for(let i=0;i<100;i++)update(1/60);draw(1);
  for(const w of wires()){
   if(w.p.length<2)throw Error('disconnected cable');
   for(const [x,y] of w.p)if(!S.grid[Math.floor(y/T)]?.[Math.floor(x/T)])throw Error('cable outside hull')
  }
  if(!(tankFraction('balA')>.5&&tankFraction('balB')<.5))throw Error('ballast');
  const c=S.crew.find(c=>c.bot&&c.role==='mech'),h={x:54,y:8,nx:1,ny:0};
  for(const q of S.crew)if(q!==c)Object.assign(q,{room:0,x:24*T,y:10*T});
  Object.assign(c,{room:0,x:45*T,y:10*T,suit:mk('suit'),out:false,vx:0,vy:0});
  if(botLock(c,h)?.r!==2)throw Error('wrong lock');
  for(let i=0;i<420&&!c.out;i++){c.inp={mx:0,my:0};exExec(c,h);phys(c,1/60)}
  if(!c.out||c.lk!==1||S.locks[1].id.open)throw Error('exit '+[c.room,c.x,c.y,c.lk,JSON.stringify(S.locks[1].id),JSON.stringify(c.inp),botLock(c,h)?.r]);
  for(let i=0;i<300&&c.out;i++){c.inp={mx:0,my:0};botReturn(c);phys(c,1/60)}
  if(c.out||c.room!==2)throw Error('return '+[c.room,c.x,c.y]);
  S.rs[2].w=6;c.think=0;c.task=null;
  for(let i=0;i<260;i++){bot(c,1/60);phys(c,1/60)}
  if(S.locks[1].od.open||!S.locks[1].dev.drain||S.locks[0].dev.drain)throw Error('drain '+[c.room,c.task?.t,c.x]);
  for(let i=0;i<100;i++)update(1/60);
  if(S.rs[2].w>=6)throw Error('water');
  S.locks[1].dev.cond=0;c.room=0;c.x=26*T;if(botLock(c,h)?.r!==1)throw Error('alternative lock');
 });
 await run(()=>{SAVE.tut=-1;$('tut').hidden=true;S.view=true;cam.x=S.sub.x+SCX;cam.y=S.sub.y+SCY;for(let i=0;i<30;i++)draw(i/30)});await shot("voyage");
 assert.deepEqual(errors,[]);console.log(width,'OK');await p.close()
 }}finally{await b.close()}
})()
