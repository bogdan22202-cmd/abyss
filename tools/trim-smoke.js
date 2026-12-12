// node tools/trim-smoke.js [папка для чертежа и снимков]
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{for(const [width,height] of [[844,390],[390,844],[1280,720],[320,568]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true}),errors=[];
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
  const run=f=>p.evaluate(f),shot=async k=>{if(process.argv[2])await p.screenshot({path:path.join(process.argv[2],width+k+'.png')})};
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  const file=await run(()=>{
   freeOpen(-1,true);PE.free.n='Четыре цистерны';
   PE.D.add=[['Машинное',12,46,4,9],['Шлюз',6,10,6,9],['Рубка',48,52,6,9],
    ['Корма низ',14,21,11,12],['Нос низ',37,44,11,12],['Корма верх',13,22,1,2],['Нос верх',36,45,1,2]];
   peBuild();peTank(3,'balA');peTank(4,'balB');peTank(5,'balA');peTank(6,'balB');
   peDoorTap(11.5*T,8*T);peDoorTap(47.5*T,8*T);peOlTap(7*T,8*T);
   peBxTap(24*T,4.5*T);peBxTap(33*T,9*T);
   for(const [key,x] of [['lockc',8],['engine',15],['reactor',21],['nav',50],['bat',28],['o2',36],['bilge',42]]){
    PE.buy=key;peBuyTap(x*T,8*T)
   }
   for(const k of CTLK)peSetCl(k,true);
   peTool('wall');peRecord();peFit();
   const why=peBlankCheck()||peLockCheck();if(why)throw Error(why);
   closePlan(true);const {ship,plan,n}=shipLib()[0];return {abyss:'ship',v:1,n,ship,plan}
  });
  if(process.argv[2]&&width===844)require('fs').writeFileSync(path.join(process.argv[2],'four.abyss.json'),JSON.stringify(file));
  await p.reload();await p.tap('#newc');await p.tap('[data-r=eng]');await p.tap('[data-sh="0"]');await p.tap('#go');
  await p.waitForTimeout(450);
  const values=await run(()=>{
   SAVE.tut=-1;$('tut').hidden=true;boardSub();RUN=routeOf(nextNodes()[0]);undock();paused=true;S.capOff=true;S.sub.auto=false;S.sub.dvy=0;S.sub.hold=false;S.crew=S.crew.filter(c=>!c.bot);
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   const [a,b]=S.boxes;
   check(a.py!==b.py&&S.boxes.every(q=>boxDist({x:q.px,y:ROOMS[q.r].floor},q.px,q.py)<26),'reach');
   const [x,y]=skinEnd(true);
   check(skinDistance(x+18,y)<0&&!S.locks.some(l=>y>l.od.y0*T&&y<(l.od.y1+1)*T),'shaft');
   const [l,r,u,v]=S.tanks;
   l.cond=0;r.cond=0;S.rs[l.r].w=12;S.rs[r.r].w=4;
   const before=waterMoment(true);
   tankPlan(.5);
   const goals=S.tanks.map(d=>d.goal);
   check(goals[0]===12&&goals[1]===4&&goals[2]<goals[3],'failed tanks');
   check(Math.abs(goals.reduce((a,v)=>a+v,0)-36)<.001,'volume');
   for(let i=0;i<210;i++)update(1/60);
   check(S.rs[l.r].w===12&&S.rs[r.r].w===4&&Math.abs(waterMoment(true))<15,'trim');
   const after=waterMoment(true);
   for(const d of S.tanks)d.cond=0;
   tankPlan(.95);check(!!S.trimWarning,'saturation');u.cond=v.cond=100;tankPlan(.5);
   S.view=true;cam.x=S.sub.x+SCX;cam.y=S.sub.y+SCY;draw(1);
   openCon(S.D.nav,true);
   return {goals,before,after}
  });
  await p.tap('[data-a=toTanks]');await run(()=>updCon(true));await shot('trim');
  assert.equal(await p.locator('.tankRow input:disabled').count(),2);
  await p.locator('.tankRow input').nth(2).fill('21');
  await run(()=>{if(S.sub.level_5!==.21||S.sub.level_6!=null)throw Error('individual');snapRun();resumeRun();if(S.sub.level_5!==.21)throw Error('save');openCon(S.tanks[2])});
  await p.tap('#bm0');await run(()=>{if(S.sub.level_5!=null)throw Error('auto');closeAll()});
  assert.deepEqual(errors,[]);console.log(width,JSON.stringify(values));await p.close()
 }}finally{await browser.close()}
})()
