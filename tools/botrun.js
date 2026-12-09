// Рейс, где весь экипаж — боты. node tools/botrun.js [роль=eng] [секунд=600]
// Печатает состояние каждые 30 с и итог. Хорошая проверка баланса и ИИ ботов.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const url='file://'+path.resolve(__dirname,'..','index.html');const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+e.stack));
await p.goto(url);await p.waitForTimeout(400);
await p.click('#newc');await p.click('[data-r='+(process.argv[2]||'eng')+']');await p.click('#go');await p.evaluate(()=>{RUN=routeOf(nextNodes()[0]);startRun()});await p.waitForTimeout(300);
const r=await p.evaluate((T)=>{const A=window.__abyss,S=A.S;S.P.bot=true;const log=[];
for(let i=0;i<60*T;i++){A.update(1/60);if(S.over)break;
 if(i%(60*30)===0)log.push([Math.round(S.t)+'с','путь',Math.round((S.sub.x+SCX)/S.L*100)+'%','вода',Math.round(floodFrac()*100)+'%','пробоин',S.hull.filter(h=>h.hp<100).length,'тварей',S.mons.length,'живых',S.crew.filter(c=>!c.dead).length].join(' '))}
return{log,res:(typeof REPORT!=='undefined'&&REPORT)?REPORT.title+' — '+REPORT.lines.join('; '):'не закончен за отведённое время'}},+(process.argv[3]||600));
console.log(r.log.join('\n'));console.log('ИТОГ:',r.res);if(errs.length)console.log('ОШИБКИ:\n'+errs.slice(0,5).join('\n'));await b.close()})();
