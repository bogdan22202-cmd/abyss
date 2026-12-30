// node tools/grid-smoke.js [папка снимков]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{for(const [width,height] of [[844,390],[390,844],[320,568],[1280,720]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true}),errors=[];
  p.setDefaultTimeout(4000);
  const tap=s=>p.tap(s),run=f=>p.evaluate(f),shot=async k=>{
   if(process.argv[2])await p.screenshot({path:path.join(process.argv[2],width+k+'.png')})
  };
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await run(()=>freeOpen(-1,false));
  await tap('[data-view=list]');await tap('[data-room="5"]');
  assert.equal(await run(()=>PE.sel),5);
  await tap('[data-view=fit]');await tap('[data-g=wires]');
  // окно щита открывают касанием щита на схеме или кнопкой «Нагрузка щитов»
  const panel=i=>p.evaluate(i=>pePanel(i),i);
  await panel(2);await shot('panel');
  await p.locator('[data-demand]').first().tap();assert.match(await run(()=>$('peWatts').textContent),/запас/);
  await shot('light');
  const engine=await run(()=>PE.devs.findIndex(d=>d.k==='engine'));
  await tap('[data-relay="'+engine+'"]');
  await p.selectOption('#peFirst','w');await p.selectOption('#peSecond','f');await shot('relay');
  await tap('[data-apply]');await tap('[data-close]');
  await tap('#planundo');assert.equal(await run(()=>Object.keys(PE.D.rel).length),0);
  await tap('#planredo');assert.equal(await run(()=>Object.keys(PE.D.rel).length),1);
  await panel(2);await p.selectOption('#peInput','0');
  await tap('[data-panel="0"]');assert.equal(await run(()=>$('peInput').querySelector('[value="2"]').disabled),true);
  await tap('[data-cut]');await p.waitForTimeout(120);await shot('failure');
  assert.deepEqual(await run(()=>[peLost(0),peLost(2),peLost(1)]),[true,true,false]);
  await tap('[data-all]');assert.equal(await run(()=>PE.cut),null);
  // эта же галочка прячет провода всех щитов — показываем их снова
  await tap('[data-all]');assert.equal(await run(()=>!PE.wf?.size),true);
  await tap('[data-view=fit]');
  // Один и тот же двигатель имеет силовой кабель и сигнал штурвала.
  assert.deepEqual(await run(()=>{
   const c=$('planc'),b=c.getBoundingClientRect(),v=peV(),i=PE.devs.findIndex(d=>d.k==='engine');
   const send=(type,[x,y])=>c.dispatchEvent(new PointerEvent(type,{pointerId:81,clientX:b.left+(v.ox+x*v.z)/PE.k,clientY:b.top+(v.oy+y*v.z)/PE.k}));
   const q=peBoxXY(peBoxes()[1]);send('pointerdown',peSock(i));send('pointermove',q);send('pointerup',q);
   return [peBox(PE.devs[i]),peCl('engine')]
  }),[1,true]);
  await tap('[data-t=ctl]');await tap('[data-control=engine]');assert.equal(await run(()=>peCl('engine')),false);
  await tap('#planundo');await run(()=>freeClose(true));
  await run(()=>freeOpen(0));assert.deepEqual(await run(()=>[S.D.engine.box,S.D.engine.relay,S.boxes[2].feed]),[1,['w','f',0],0]);
  await run(()=>freeClose(false));
  await tap('#newc');await tap('[data-r=eng]');await tap('#go');await p.waitForTimeout(500);
  assert.deepEqual(await run(()=>{
   SAVE.ship=shipLib()[0].ship;shipReload();boardSub();RUN=routeOf(nextNodes()[0]);undock();
   const d=S.D.engine,b=S.boxes[d.box],w=b.wires[d.wi],r=S.rs[d.r],m=w.m={k:'rel',on:true};
   relayPreset(m,d,false);
   function test(water,fire){r.w=water*ROOMS[d.r].vol;r.fire=fire;relTick();return m.c}
   const values=[test(0,0),test(.1,0),test(.05,.2),test(.05,0),test(.01,0)];
   m.or=true;values.push(test(0,0),test(0,.2));snapRun();resumeRun();
   const q=S.boxes[S.D.engine.box].wires[S.D.engine.wi].m;
   return [...values,q.md,q.second,q.or,unpackModule(['rel',1,0]).md]
  }),[false,true,false,true,false,true,false,'w','f',true,'w']);
  assert.deepEqual(errors,[]);await p.close();console.log(width+'×'+height+' OK')
 }}finally{await browser.close()}
})()
