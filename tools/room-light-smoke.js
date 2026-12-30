// node tools/room-light-smoke.js [папка для снимков]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await p.evaluate(()=>freeOpen(-1,false));
  // в заводской лодке уже есть предметы — считаем от них
  const base=await p.evaluate(()=>PE.D.dc.length);
  await p.tap('[data-g=furn]');await p.tap('[data-t=deco]');
  for(const [i,k] of ['lampCage','lampDome','lampStrip','cableLoop'].entries()){
   await p.tap('[data-dk='+k+']');
   const xy=await p.evaluate(i=>{
    const v=peV(),r=i===3?PE.rooms.find(q=>q.y1===GH-2&&q.wd>=3):PE.rooms[1],b=$('planc').getBoundingClientRect();
    return [b.left+(v.ox+(i===3?r.cx:r.L+24+i*48)*v.z)/PE.k,b.top+(v.oy+(i===3?r.top+15:r.top+20)*v.z)/PE.k]
   },i);
   await p.touchscreen.tap(...xy);
   assert.equal(await p.evaluate(()=>PE.D.dc.at(-1)?.[0]),k)
  }
  await p.tap('#planundo');assert.equal(await p.evaluate(()=>PE.D.dc.length),base+3);
  await p.tap('#planredo');await p.tap('[data-g=hull]');await p.tap('[data-mat=v]');
  await p.evaluate(()=>{peArmTap(ROOMS[1].cx,10);peTest()});
  await p.waitForFunction(()=>PE?.test&&S.hull.some(h=>h.rectWin),null,{timeout:3500});
  await p.evaluate(async()=>{
   paused=true;
   const ids=['bar','store','shop','dock','ward','bunks','wall','atomic','board','crew','hall','med','mine','motor','sci','shaft','trade','yard'];
   for(const id of ids)broImg('rooms/'+id);
   await Promise.all([PAINTED.shipFixturesLoaded,PAINTED.alternateTurretsLoaded,...ids.map(id=>BRO['rooms/'+id].decode())]);
   for(const name of SHIP_FIXTURE_FILES.slice(0,8))if(!paintedReady('ship_'+name))throw Error(name);
   buildArt();
   const r=ROOMS[1],b=S.boxes[r.box];
   if(r.fixtures.length!==3||S.cableLoops.length!==1)throw Error('Потеряны объекты после запуска');
   for(const room of ROOMS)for(const f of room.fixtures){
    if(lampSlot(room,f.k,f.x)!==f.x)throw Error('Лампа закрыла вентиляцию в '+room.n)
   }
   const c=document.createElement('canvas');c.width=984;c.height=640;const g=c.getContext('2d');
   g.fillStyle='#091720';g.fillRect(0,0,c.width,c.height);
   for(let i=0;i<6;i++){
    const w=i%2?345:600,x=i%2?627:12,y=10+Math.floor(i/2)*140;
    broPlate(g,ids[i],x,y,w,132)
   }
   const old=X;X=g;
   S.sub.pw=1;b.main=true;
   for(let j=0;j<2;j++){
    b.main=!j;
    if(roomLit(1)!==!j)throw Error('Неверное состояние питания');
    g.save();g.translate(10,435+j*98);g.scale(2.7,2.7);g.translate(-r.L,-r.top);
    g.fillStyle='#38434b';g.fillRect(r.L,r.top,156,35);drawRoomLamps(g,r,roomLit(1));g.restore()
   }
   b.main=true;
   g.save();g.translate(490,489);g.scale(2.6,2.6);
   drawBox({...b,px:0,py:0},0);g.translate(37,44);eBoxDraw({cond:100,on:true},0);g.restore();
   g.save();g.translate(645,445);g.scale(3,3);
   interiorPanel(g,0,0,false);interiorPanel(g,26,0,true);hullSurface(g,52,0,'v');drawCable(g,90,{floor:-22});g.restore();
   for(const [i,q] of Object.values(ALT_TURRET_PARTS).entries()){
    g.save();g.translate(500+i*132,585);g.scale(3,3);turretPart(q.mount);g.restore()
   }
   X=old;
   c.id='fixture-proof';c.style.cssText='position:fixed;inset:0;z-index:999999';document.body.append(c)
  });
  if(process.argv[2]){
   await p.setViewportSize({width:984,height:640});
   await p.locator('#fixture-proof').screenshot({path:path.join(process.argv[2],'room-light.png')})
  }
  assert.deepEqual(errors,[]);console.log('OK: лампы, щитки, окно, подвес, отмена и повтор')
 }finally{await browser.close()}
})()