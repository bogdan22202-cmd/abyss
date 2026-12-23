// Проводка в конструкторе: шаги, галочки, список приборов. node tools/wire-smoke.js [каталог снимков]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href,dir=process.argv[2];
async function check(b,w,h,d){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(20000);
 const run=(f,a)=>p.evaluate(f,a),tap=s=>p.tap(s),snap=n=>dir?p.screenshot({path:path.join(dir,n+w+'.png')}):0,guide=re=>p.waitForFunction(s=>new RegExp(s).test(document.getElementById('wguide').innerText),re.source).catch(async()=>assert.match(await p.innerText('#wguide'),re));
 await p.goto(url);await run(()=>freeOpen(-1,false));assert.equal(await p.isVisible('#wguide'),false);await tap('[data-g=wires]');
 await guide(/Шаг 1 из 2/);await p.waitForTimeout(300);await snap('w1-');
 // список → прибор → щит кнопкой → отмена действия
 await tap('[data-w=list]');await snap('w2-');const i=await run(()=>PE.devs.findIndex(d=>d.k==='stove'));await tap('.wlist [data-line="'+i+'"]');
 const old=await run(i=>peBox(PE.devs[i]),i),to=old===2?3:2;await guide(/Шаг 2 из 2[^]*Плита/);await p.waitForTimeout(300);await snap('w3-');
 await tap('#wguide [data-to="'+to+'"]');assert.equal(await run(i=>peBox(PE.devs[i]),i),to);assert.ok(Object.values(await run(()=>PE.D.wr)).includes(to));await guide(/Шаг 1/);
 await tap('#planundo');assert.equal(await run(()=>peBox(PE.devs.find(d=>d.k==='stove'))),old);await tap('#planredo');assert.equal(await run(()=>peBox(PE.devs.find(d=>d.k==='stove'))),to);
 await tap('[data-w=auto]');assert.equal(await run(()=>peBox(PE.devs.find(d=>d.k==='stove'))),old);
 // нажатие по чертежу: прибор, затем щит
 await tap('[data-view=fit]');const xy=await run(()=>{const v=peV(),b=$('planc').getBoundingClientRect(),q=([x,y])=>[b.left+(v.ox+x*v.z)/PE.k,b.top+(v.oy+y*v.z)/PE.k];return[q(peSock(PE.devs.findIndex(d=>d.k==='stove'))),q(peBoxXY(peBoxes()[2]))]});
 await p.touchscreen.tap(...xy[0]);await guide(/Шаг 2 из 2/);const sel=await run(()=>PE.wsel);await p.touchscreen.tap(...xy[1]);assert.equal(await run(i=>peBox(PE.devs[i]),sel),2);await tap('#planundo');
 // галочки: один щит, все, слои
 const hid=()=>run(()=>[...(PE.wf||[])]);await tap('[data-circuit="1"]');assert.deepEqual(await hid(),[1]);assert.equal(await p.getAttribute('[data-circuit="1"]','aria-checked'),'false');await tap('[data-circuit="1"]');assert.deepEqual(await hid(),[]);
 await tap('[data-all]');assert.equal((await hid()).length,6);await tap('[data-circuit="2"]');assert.equal((await hid()).length,5);await p.waitForTimeout(300);await snap('w4-');await tap('[data-all]');assert.deepEqual(await hid(),[]);
 for(const k of['feed','dev']){const px=()=>run(()=>{const c=document.createElement('canvas');c.width=(GW+1)*T;c.height=GH*T;const g=c.getContext('2d');peRuns(g,0,null);const a=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n});const a=await px();await tap('[data-layer='+k+']');const z=await px();assert.ok(z<a&&z>0,k+' '+a+' '+z);await tap('[data-layer='+k+']');assert.equal(await px(),a)}
 // отказ, управление пушками, другой инструмент, пустая лодка
 await run(()=>{PE.cut=2;peCatUI()});await p.waitForTimeout(200);await guide(/Проверка отказа/);await tap('[data-w=uncut]');assert.equal(await run(()=>PE.cut),null);
 await tap('[data-t=ctl]');await guide(/Управление/);await run(()=>{PE.wsel=PE.devs.findIndex(d=>d.k==='turret');wGuide()});await tap('#wguide [data-to="2"]');assert.ok(await run(()=>PE.devs.filter(d=>d.k==='turret').some(d=>peTi(d)===2)));
 await tap('[data-g=furn]');assert.equal(await p.isVisible('#wguide'),false);
 await run(()=>{PE=null;$('plan').hidden=true;sbxLeave();freeOpen(-1,true);peTool('wire')});await guide(/Нет реактора/);
 assert.deepEqual(errs,[]);await p.close();console.log(w+'×'+h+' OK')}
(async()=>{const b=await chromium.launch();try{await Promise.all([[390,844,2],[844,390,2],[1280,720,1]].map(a=>check(b,...a)))}finally{await b.close()}})().catch(e=>{console.error(e.message,e.stack?.split('\n').filter(l=>/wire-smoke/.test(l))[0]);process.exit(1)});
