const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch();
try{for(const [width,height] of [[844,390],[320,568],[568,320],[390,844],[1366,768],[768,1024]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true}),err=[];
 page.on('pageerror',e=>{if(!err.length)console.error(e.stack);err.push(e.message)});
 const run=f=>page.evaluate(f),tap=q=>page.tap(q),shot=async k=>{if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],width+k+'.png')})};
 page.setDefaultTimeout(3500);
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await tap('#newc');await tap('[data-r=cap]');await tap('#go');await page.waitForTimeout(450);
 await run(()=>{SAVE.tut=-1;$('tut').hidden=true;boardSub();RUN=routeOf(nextNodes()[0]);undock();const d=S.D.nav;Object.assign(S.P,{x:d.px,y:ROOMS[d.r].floor,room:d.r});S.capOff=true;S.sub.auto=false;openCon(d)});
 const rect=await page.locator('#son2').boundingBox();
 await tap('[data-scan=sector]');
 const old=await run(()=>[S.sub.thr,S.sub.dvy]);
 await page.touchscreen.tap(rect.x+.82*rect.width,rect.y+rect.height*.18);
 await page.waitForTimeout(300);
 assert.deepEqual(await run(()=>[S.sub.thr,S.sub.dvy]),old);
 assert.ok(await run(()=>Math.abs(sonSrc('n').bearing+Math.PI/4)<.04));
 await tap('[data-scan=active]');
 assert.equal(await run(()=>sonSrc('n').mode),'active');
 await tap('[data-scan=listen]');
 assert.equal(await run(()=>sonSrc('n').mode),'listen');
 const data=await run(()=>{
  paused=true;$('toast').innerHTML='';
  const s=S.sub,x=s.x+SCX,y=s.y+SCY;
  s.thr=0;s.ping=-40;S.son={};S.t+=8;
  const a={x:x+950,y,t:'crawl',vx:145,vy:0,hp:50,mhp:50,life:10},b={...a,x:x-870,vx:0};
  S.mons=[a,b];S.mines=[];
  S.wrecks=[{x:x+7400,y:y+900},{x:x+12000,y:y+2300},{x:x+6000,y:y-1500,sos:true}];const src=sonSrc('n');
  helmHud();
  const first=src.tracks.get(a)?.name,silent=!src.tracks.has(b);
  for(let i=0;i<4;i++){S.t+=1.1;helmHud()}
  const passive=s.ping===-40&&src.W.length===0,known=src.tracks.get(a)?.name;
  const low=sonarNoise();s.thr=1;const high=sonarNoise();s.thr=0;
  const nav=S.helmNav;nav.cond=50;const broken=sonarNoise();nav.cond=100;
  sonarMode('sector');src.bearing=0;
  S.t+=.1;helmHud();const ray=src.W[0],sector=ray.d[0]>0&&ray.d[ray.N/2]===-1;
  S.t+=.65;helmHud();
  return {first,silent,passive,known,sector,noise:high>low&&broken>low,back:src.tracks.has(b)}
 });
 assert.deepEqual(data,{first:'?',silent:true,passive:true,known:'Буравчик',sector:true,noise:true,back:false});
 assert.deepEqual(await run(()=>[...document.querySelectorAll('.scanModes .lit')].map(e=>e.dataset.scan)),['sector']);
 await shot('sector');
 await run(()=>{sonSrc('n').bearing=-.55;S.sub.thr=-.5;S.sub.dvy=-.45;helmHud()});
 await shot('diagonal');
 const size=await run(()=>{const r=$('son2').getBoundingClientRect();return [Math.round(r.width),[...document.querySelectorAll('#helm button,#helm input,#contacts')].filter(el=>{const b=el.getBoundingClientRect();return b.top<0||b.bottom>innerHeight+1||b.left<0||b.right>innerWidth+1||(b.right>r.left+1&&b.left<r.right-1&&b.bottom>r.top+1&&b.top<r.bottom-1)}).map(e=>e.id||e.textContent)]});
 console.log(width,size);assert.deepEqual(size[1],[]);if(width===844)assert.ok(size[0]>350);
 assert.ok(await run(()=>$('contacts').textContent.includes('Буравчик')));
 assert.ok(await run(()=>{
  const src=sonSrc('n');sonarMode('active');S.t+=2;helmHud();
  const first=S.sub.ping,all=src.W[0].d.every(n=>n>=0);
  S.t+=4.1;helmHud();
  return all&&S.sub.ping>first&&src.tracks.has(S.mons[1])
 }));
 assert.deepEqual(err,[]);console.log(width,'OK');await page.close()
}}finally{await browser.close()}})()