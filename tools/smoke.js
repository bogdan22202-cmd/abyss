// Быстрая проверка: страница грузится, новая кампания стартует, станция и рейс без ошибок.
// Запуск: node tools/smoke.js   (нужен playwright с chromium)
const {chromium}=require('playwright');const path=require('path');
console.log(require('./files.js')());// список файлов для обновления на телефонах
(async()=>{const url='file://'+path.resolve(__dirname,'..','index.html');const b=await chromium.launch();
 const errs=[];for(const [W,H] of [[390,844],[1280,720]]){const p=await b.newPage({viewport:{width:W,height:H}});
  p.on('pageerror',e=>errs.push(`${W}x${H}: ${e.message}\n${e.stack}`));
  await p.goto(url);await p.waitForTimeout(400);await p.click('#newc');await p.click('[data-r=eng]');await p.click('#go');await p.waitForTimeout(800);
  await p.evaluate(()=>{boardSub();RUN=routeOf(nextNodes()[0]);undock();const A=window.__abyss;for(let i=0;i<60*20;i++)A.update(1/60)});
  await p.waitForTimeout(300);await p.close()}
 await b.close();if(errs.length){console.log('ОШИБКИ:\n'+errs.join('\n'));process.exit(1)}console.log('OK: ошибок нет')})();
