'use strict';
// Из корня проекта: node tools/ecg.js
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
  const d=await p.evaluate(()=>{
   SAVE=freshSave('med');SAVE.tut=-1;startRun();openHealth(S.P);
   return document.querySelector('.ecg path').getAttribute('d')
  });
  await p.waitForFunction(old=>document.querySelector('.ecg path')?.getAttribute('d')!==old,d,{timeout:5000});
  await p.evaluate(()=>{
   paused=true;
   function check(ok,k){if(!ok)throw Error(k)}
   const c=S.P;
   check(document.querySelector('.ecg').clientHeight>0,'portrait');
   const calm=hpRhythm(c);
   function peaks(r){
    const t={samples:new Uint8Array(300),cursor:0,phase:0};
    advanceTrace(t,r,300);
    const threshold=49-18*r.gain;
    return t.samples.filter((v,i,a)=>v<threshold&&a[i-1]>=threshold).length
   }
   check(calm.pulse===72&&peaks(calm)===3,'покой');
   c.aff.blood=31;c.lb.la.bl=3;
   const bleed=hpRhythm(c);
   check(bleed.pulse>calm.pulse&&peaks(bleed)>peaks(calm),'кровопотеря');
   for(let i=0;i<60;i++)afflict(c,1/60);
   const ko=hpRhythm(c);
   check(c.uncon&&ko.gain<bleed.gain&&ko.color!==bleed.color&&peaks(ko)>0,'без сознания');
   applyMed(c,c,'band','la');applyMed(c,c,'plasma');breathe(c,.05);
   check(!c.uncon&&hpRhythm(c).pulse<ko.pulse,'лечение');
   const saved=hpTrace;renderHealth();check(saved===hpTrace,'история');
   c.dead=true;for(let i=0;i<60;i++)tickECG(.05);
   check(hpTrace.samples.every(y=>y===49),'после смерти');
   openHealth(S.crew.find(o=>o!==c));check(hpTrace!==saved,'другой пациент');
   closeAll();check(!hpTrace,'закрытие')
  });
  await p.touchscreen.tap(2,2);
  await p.evaluate(async()=>{
   await AC.resume();setSnd(true);paused=false;
   const patient=S.crew.find(o=>o!==S.P);
   patient.hp=patient.ox=patient.aff.blood=100;
   openHealth(patient);
   if(ecgVoice)throw Error('сигнал на начальной истории');
   let beats=0;
   for(let i=0;i<150;i++){
    const previous=ecgVoice;tickECG(1/60);
    if(previous!==ecgVoice){
     if(hpTrace.phase<.32||hpTrace.phase>.37)throw Error('сигнал мимо пика');
     beats++
    }
   }
   if(beats!==3)throw Error('число сигналов при 72 уд/мин: '+beats);
   setSnd(false);for(let i=0;i<30;i++)tickECG(.05);
   if(ecgVoice)throw Error('звук выключен');
   setSnd(true);patient.dead=true;tickECG(.05);const flat=ecgVoice;
   if(!flat||flat.osc.frequency.value!==780)throw Error('длинный сигнал');
   for(let i=0;i<60;i++)tickECG(.05);
   renderHealth();if(ecgVoice!==flat)throw Error('повтор сигнала');
   closeAll();if(ecgVoice)throw Error('остался звук после закрытия');
   openHealth(patient);tickECG(.05);if(ecgVoice)throw Error('повтор при осмотре погибшего');
   closeAll();playECGSound(false);if(ecgVoice)throw Error('звук вне меню')
  });
  assert.deepEqual(errors,[]);console.log('ЭКГ OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
