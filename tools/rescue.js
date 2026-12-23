'use strict';
// node tools/rescue.js — игровые сценарии в изолированном профиле Chromium.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [width,height] of [[844,390],[1440,900],[390,844]]){
   const mobile=width<1000,p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
   await p.addInitScript(()=>{let s=2480;Math.random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}});
   await p.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
   const press=sel=>p.locator(sel)[mobile?'tap':'click']();
   const shot=async name=>{
    await p.waitForTimeout(200);if(process.env.RESCUE_SHOTS)await p.screenshot({path:path.join(process.env.RESCUE_SHOTS,width+'-'+name+'.png')})
   };
   await p.evaluate(async()=>{
    await document.fonts.ready;SAVE=freshSave('med');SAVE.tut=-1;startRun();paused=true;
    window.check=(v,msg)=>{if(!v)throw Error(msg)};
    const o=S.crew.find(q=>q!==S.P&&q.role==='mech');
    o.x=S.P.x;o.y=S.P.y;o.room=S.P.room;o.hp=0;o.aff.blood=52;o.lb.la.bl=.9;
    criticalStep(o,.05);openHealth(o);
    check(critical(o)&&o.uncon&&!arrested(o)&&defibUnit(S.P),'старт');
   });
   await p.evaluate(async()=>{
    await PAINTED.itemsLoaded;
    check(!document.querySelector('.rescueClock,.rescueTrack')&&!/\d+ с(?![а-я])/.test(document.querySelector('.scanBag').innerText),'скрытый таймер');
    check(document.querySelectorAll('.scanBag [data-drug]').length===14&&document.querySelector('[data-defib]'),'набор');
    check(getComputedStyle($('sheet')).backgroundColor==='rgba(0, 0, 0, 0)','вид на отсек');
    check(new Set(S.crew.map(c=>scanPortrait(c))).size>=5,'портреты экипажа');
    check([...document.querySelectorAll('[data-drug] img')].every(im=>im.src===ICONURL[im.closest('button').dataset.drug]),'единые значки');
   });
   await press('[data-background]');assert.ok(await p.locator('#sheet').evaluate(e=>e.classList.contains('opaqueScan')));
   await press('[data-background]');
   await press('[data-cpr]');
   await p.evaluate(()=>{for(let i=0;i<48;i++){criticalStep(HPC,.05);tickECG(.05)}renderHealth();check(HPC.cpr>2,'СЛР')});
   await shot('cpr');
   await p.evaluate(()=>{
    const o=HPC;
    closeAll();check(!o.cpr,'отмена');
    openHealth(o);startCPR(S.P,o);o.x+=120;criticalStep(o,.1);check(!o.cpr,'расстояние');o.x-=120;
    criticalStep(o,11);renderHealth();check(arrested(o)&&!hpRhythm(o).pulse,'остановка');
    snapRun();check(resumeRun(),'загрузка');const q=S.crew.find(c=>c.id===o.id);
    check(q.aff.critical===o.aff.critical&&arrested(q),'таймер');openHealth(q)
   });
   await shot('arrest');await press('[data-shock]');
   await p.evaluate(()=>{
    const o=HPC;
    check(!critical(o)&&!o.dead&&!o.uncon&&o.hp===24&&o.lb.la.bl&&defibUnit(S.P).v===50,'разряд')
   });
   await p.evaluate(()=>{for(let i=0;i<55;i++)tickECG(.05)});await shot('pulse');
   await p.evaluate(()=>{
    const o=HPC,actor=S.P;
    o.hp=0;criticalStep(o,.01);startCPR(actor,o);criticalStep(o,5);
    check(!critical(o)&&o.hp===24,'ручная СЛР');
    o.hp=0;criticalStep(o,.01);criticalStep(o,11);
    check(revivePatient(actor,o,true)&&!defibUnit(actor),'второй разряд');
    o.hp=0;criticalStep(o,.01);criticalStep(o,11);
    check(!revivePatient(actor,o,true),'пустой прибор');
    actor.uncon=true;renderHealth();check(!startCPR(actor,o)&&document.querySelector('[data-cpr]').disabled,'помощь без сознания');
    actor.lb.la.bl=1;openHealth(actor);check(document.querySelector('.scanApply').disabled,'самолечение');
    actor.uncon=false;closeAll();o.aff.critical=.01;update(.02);check(o.dead,'смерть по таймеру');
   });
   assert.deepEqual(errors,[]);console.log(width,'OK');await p.close()
  }
  const page=await browser.newPage();
  await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
  await page.evaluate(()=>{
   SAVE=freshSave('eng');SAVE.tut=-1;startRun();paused=true;
   const m=S.crew.find(c=>c.role==='med'),p=S.P,other=S.crew.find(o=>o!==m&&o!==p);
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   for(const o of [p,other]){o.room=m.room;o.y=m.y;o.x=m.x+(o===p?10:1);o.lb.la.bl=1}
   m.task={t:'heal',c:p};toHand(m,'band');action(m,.016);
   check(!p.lb.la.bl&&other.lb.la.bl===1,'цель бота');
   other.lb.la.bl=0;p.hp=0;
   for(let i=0;i<430;i++)update(1/60);
   check(!p.dead&&!critical(p)&&!p.uncon&&p.hp>0,'автоспасение '+JSON.stringify([p.hp,p.aff.critical,p.cpr,m.st,m.room,p.room]));
   p.hp=0;criticalStep(p,.01);criticalStep(p,11);
   for(let i=0;i<100;i++)update(1/60);
   check(!critical(p)&&defibUnit(m)?.v===50,'разряд бота '+JSON.stringify([p.hp,m.st,defibUnit(m)]))
  });
  console.log('Медик OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
