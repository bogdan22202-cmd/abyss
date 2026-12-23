// node tools/editor-smoke.js — отдельный контекст Chromium на каждый экран.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;

async function check(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=fn=>page.evaluate(fn),tap=s=>page.tap(s,{timeout:20000});
 // заводская лодка уже несёт декор (STOCK_TRAYS, v176) — считаем только добавленное тестом
 const count=()=>run(()=>PE.D.dc.length-STOCK_TRAYS.length);
 await page.goto(url);
 await run(()=>freeOpen(-1,false));
 await tap('[data-g=furn]');
 await tap('[data-t=deco]');
 await tap('[data-dk=pipeCross]');
 const pt=await run(()=>{
  const v=peV(),r=PE.rooms[1],b=$('planc').getBoundingClientRect();
  return [b.left+(v.ox+(r.L+24)*v.z)/PE.k,b.top+(v.oy+(r.floor-26)*v.z)/PE.k]
 });
 await page.touchscreen.tap(...pt);
 assert.equal(await count(),1);
 await tap('#planundo');
 assert.equal(await count(),0);
 assert.equal(await run(()=>peDraftList().length),0);
 await page.keyboard.press('Control+Shift+z');
 assert.equal(await count(),1);
 await tap('#planr');
 assert.equal(await count(),0);
 await page.keyboard.press('Control+z');
 assert.equal(await count(),1);
 await tap('#planredo');
 assert.equal(await count(),0);
 await tap('#planundo');
 await tap('[data-z=in]');
 await tap('#planfit');

 // Изменение брони на первом касании не должно пережить отмену или щипок.
 await tap('[data-g=hull]');
 const rollback=await run(()=>{
  const v=peV(),c=$('planc'),r=c.getBoundingClientRect();
  const send=(type,id)=>c.dispatchEvent(new PointerEvent(type,{pointerId:id,
   clientX:r.left+(v.ox+(5.5+id)*T*v.z)/PE.k,clientY:r.top+(v.oy+T*.5*v.z)/PE.k}));
  PE.mat=peHullType(6,0)==='h'?'n':'h';
  const size=()=>Object.keys(PE.D.hb).length;
  send('pointerdown',1);const changed=size();send('pointercancel',1);const canceled=size();
  send('pointerdown',1);send('pointerdown',2);send('pointerup',2);send('pointerup',1);
  return [changed,canceled,size()]
 });
 assert.deepEqual(rollback,[1,0,0]);
 await page.reload();
 await run(()=>{mscreen('mships');renderShips()});
 await tap('[data-sa=resume]');
 assert.equal(await count(),1);
 assert.equal(await run(()=>shipLib().length),0);
 await run(()=>{window.originalPut=shipLibPut;shipLibPut=()=>false});
 await tap('#plano');
 assert.equal(await count(),1);
 assert.match(await page.innerText('#planh'),/Не удалось/);
 await run(()=>{shipLibPut=window.originalPut});
 await tap('#plano');
 assert.equal(await run(()=>peDraftList().length),0);
 await run(()=>freeOpen(0));
 assert.equal(await count(),1);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(width+'×'+height+' OK')
}
(async()=>{
 const browser=await chromium.launch();
 try{for(const [w,h] of [[390,844],[844,390],[1280,720],[320,568]])await check(browser,w,h)}
 finally{await browser.close()}
})();
