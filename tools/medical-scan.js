'use strict';
// Из корня проекта: node tools/medical-scan.js
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [width,height] of [[1440,900],[844,390],[390,844]]){
   const mobile=width<1000,p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(2400);
   await p.addInitScript(()=>{let s=2480;Math.random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}});
   await p.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
   const parts=await p.evaluate(async()=>{
    await document.fonts.ready;SAVE=freshSave('med');SAVE.tut=-1;startRun();paused=true;
    const c=S.P;c.bag=[];c.belt=[mk('band',16),mk('splint',12),null,null];
    for(const [k] of LIMBS)hurt(c,1,{part:k,bleed:.1,frac:1});
    openHealth(c);return LIMBS.map(([k])=>k)
   });
   assert.equal(parts.length,16);
   const press=sel=>p.locator(sel)[mobile?'tap':'click']();
   for(const k of parts){
    await press('.bodyTarget[data-p="'+k+'"]');
    assert.equal(await p.evaluate(()=>HPP),k);
    await press('.scanApply');
    assert.ok(await p.evaluate(k=>S.P.lb[k].bd>0&&!S.P.lb[k].bl,k),k);
    if(!['head','torso','abd','pel'].includes(k)){
     await press('.scanApply');
     assert.ok(await p.evaluate(k=>S.P.lb[k].sp,k),k)
    }
   }
   await p.evaluate(()=>{
    function check(ok,label){if(!ok)throw Error(label)}
    const c=S.P;check(!c.belt[0]&&!c.belt[1]&&!bleedSum(c)&&legSpl(c)&&armSpl(c),'расход');
    check(document.querySelectorAll('.scanBody image[href$="bandage.webp"]').length===16,'бинты');
    check(document.querySelectorAll('.scanBody image[href$="splint.webp"]').length===12,'шины');
    closeAll();snapRun();check(resumeRun()&&S.P.lb.lh.sp&&S.P.lb.rf.bd>0,'возобновить');
    const save=JSON.parse(localStorage.getItem(RKEY));
    for(const q of save.crew)for(const k in q.lb)if(!BODY_GROUPS[k])delete q.lb[k];
    localStorage.setItem(RKEY,JSON.stringify(save));check(resumeRun()&&S.P.lb.rl.sp&&!S.P.lb.rf.sp&&Number.isFinite(bleedSum(S.P)),'миграция');
    const o=S.crew.find(q=>q!==S.P);o.lb=newBody();o.out=S.P.out;o.x=S.P.x+200;o.y=S.P.y;
    hurt(o,1,{part:'lt',bleed:1});S.P.belt[0]=mk('band');openHealth(o);
    const apply=()=>document.querySelector('.scanApply');
    check(apply().disabled,'дальность');o.x=S.P.x;renderHealth();if(o.room!==S.P.room)check(apply().disabled,'переборка');o.room=S.P.room;o.dead=true;renderHealth();check(apply().disabled,'смерть');
    o.dead=false;renderHealth();apply().click();check(!o.lb.lt.bl&&o.lb.lt.bd&&!S.P.belt[0],'помощь');
    hurt(o,1,{part:'rh',sever:1,lv:2});check(limbLost(o,'ra')===2&&bestPart(o,'tourn')==='ra','ампутация');
    applyMed(S.P,o,'tourn','ra');check(!bleedSum(o),'жгут')
   });
   assert.deepEqual(errors,[]);console.log(width,height,'OK');await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
