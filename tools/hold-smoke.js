const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch();
try{for(const [width,height] of [[844,390]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true}),err=[];
 page.on('pageerror',e=>{if(!err.length)console.error(e.stack);err.push(e.message)});
 const run=f=>page.evaluate(f),tap=q=>page.tap(q),shot=async k=>{if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],width+k+'.png')})};
 page.setDefaultTimeout(3500);
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await tap('#newc');await tap('[data-r=cap]');await tap('#go');await page.waitForTimeout(450);
 await run(()=>{SAVE.tut=-1;$('tut').hidden=true;boardSub();RUN=routeOf(nextNodes()[0]);undock();const d=S.D.nav;Object.assign(S.P,{x:d.px,y:ROOMS[d.r].floor,room:d.r});S.capOff=true;S.sub.auto=false;openCon(d)});
 const r=await page.locator('#son2').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,R=r.width/2;
 await tap('[data-scan=sector]');
 await page.mouse.move(x+.91*R,y);await page.mouse.down();await page.mouse.move(x,y-R*.9,{steps:6});await page.mouse.up();
 assert.ok(await run(()=>Math.abs(sonSrc('n').bearing+Math.PI/2)<.03&&S.sub.thr===0));
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-R*.24,y-R*.24);
 const low=await run(()=>S.sub.thr);
 await page.mouse.move(x-R*.62,y-R*.62);await page.mouse.up();
 assert.ok(await run(()=>S.sub.thr<-.68&&S.sub.dvy<-.68&&Math.abs(sonSrc('n').bearing+Math.PI/2)<.03));
 assert.ok(low<0&&low>-.4);
 assert.equal(await page.locator('#hstop').count(),0);
 await page.mouse.move(x-R*.51,y-R*.51);await page.mouse.down();
 await page.mouse.move(x+6,y-5,{steps:5});await page.mouse.up();
 assert.ok(await run(()=>!S.sub.hold&&!S.sub.thr&&!S.sub.dvy));
 const result=await run(()=>{
  const s=S.sub;
  S.crew=S.crew.filter(c=>!c.bot);S.mons=[];S.evT=200;
  s.vx=32;s.vy=0;$('hhold').click();
  const x=s.x,y=s.y;
  s.x+=65;s.y+=34;
  for(let i=0;i<60*24;i++)update(1/60);
  const offset=[s.x-x,s.y-y],hold=s.hold;
  helmCommand(-.5,null);
  return {offset,hold,released:!s.hold,engine:eff(S.D.engine)}
 });
 console.log(result);
 assert.ok(result.hold&&result.released&&result.offset.every(d=>Math.abs(d)<16));
 assert.deepEqual(err,[]);console.log(width,'OK');await page.close()
}}finally{await browser.close()}})()