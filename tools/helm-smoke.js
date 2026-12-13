const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch();
try{for(const [width,height] of [[844,390],[390,844],[1366,768],[320,568]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000}),err=[];
 page.on('pageerror',e=>{if(!err.length)console.error(e.stack);err.push(e.message)});
 const run=f=>page.evaluate(f),tap=q=>width<1000?page.tap(q):page.click(q),shot=async k=>{if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],width+k+'.png')})};
 page.setDefaultTimeout(3500);
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await tap('#newc');await tap('[data-r=cap]');await tap('#go');await page.waitForTimeout(450);
 await run(()=>{SAVE.tut=-1;$('tut').hidden=true;boardSub();RUN=routeOf(nextNodes()[0]);undock();const d=S.D.nav;Object.assign(S.P,{x:d.px,y:ROOMS[d.r].floor,room:d.r});S.capOff=true;S.sub.auto=false;useBtn()});
 await page.waitForTimeout(750);
 await page.waitForFunction(()=>!$('toast').childElementCount,null,{timeout:8000});
 await shot('helm');
 assert.ok(await run(()=>S.helm&&!S.view));
 await run(()=>S.capOff=false);
 const r=await page.locator('#son2').boundingBox();
 if(width<1000)await page.touchscreen.tap(r.x+.78*r.width,r.y+.3*r.height);
 else await page.mouse.click(r.x+.78*r.width,r.y+.3*r.height);
 await page.waitForTimeout(220);
 await shot('steering');await page.keyboard.press('o');
 assert.ok(await run(()=>S.sub.thr>.6&&S.sub.dvy<-.4&&!S.view&&!S.sub.auto));
 if(width<1000)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await page.keyboard.press('Space');assert.ok(await run(()=>!S.sub.thr&&!S.sub.dvy));await page.keyboard.press('a');
 assert.ok(await run(()=>S.sub.thr<0&&S.sub.dvy===0));
 await tap('#hzin');assert.equal(await run(()=>S.sonZ),1);
 await tap('#hzout');await tap('#hhold');assert.ok(await run(()=>S.sub.hold));
 await tap('#hauto');assert.ok(await run(()=>S.sub.auto&&!S.sub.hold));
 await tap('#hping');assert.ok(await run(()=>S.t-S.sub.ping<1));
 await tap('#hpanel');await tap('[data-a=toTanks]');await tap('#toNav');
 assert.ok(await run(()=>S.helm));
 await tap('#hpanel');await tap('[data-a=helm]');
 await page.keyboard.press('Escape');assert.ok(await run(()=>!S.helm&&!S.view));
 await run(()=>{openCon(S.D.nav);S.D.nav.cond=0});
 await page.waitForTimeout(220);assert.ok(await run(()=>!S.helm));
 await run(()=>freeOpen(-1,false));
 await tap('[data-g=hull]');
 await page.waitForFunction(()=>document.querySelectorAll('.pmat').length===5&&[...document.querySelectorAll('.pmat')].every(i=>i.naturalWidth>0));
 for(const mat of ['h','n','w','q','v']){await tap('[data-mat='+mat+']');assert.equal(await run(()=>PE.mat),mat)}
 await shot('materials');
 assert.deepEqual(err,[]);console.log(width,'OK');await page.close()
}}finally{await browser.close()}})()