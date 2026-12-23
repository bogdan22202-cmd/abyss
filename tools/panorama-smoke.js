// node tools/panorama-smoke.js — установка, история, сохранение, протечка и сварка.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();try{
for(const [width,height] of [[390,844],[844,390],[1280,720]]){
const p=await b.newPage({viewport:{width,height},hasTouch:true});
const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);await p.evaluate(()=>freeOpen(-1,false));
await p.tap('[data-g=hull]');await p.tap('[data-t=pano]');
await p.evaluate(()=>{
 const stock=panoramaGroups(PE.D,PE.rooms);
 if(stock.length!==2||stock.some(g=>!g.rectangular)||S.hull.filter(h=>h.rear).length!==22)throw Error('stock panoramas');
 if(shipPay(PE.D,null)!==0||panoramaCells(BLANKD(),PE.rooms).size)throw Error('stock baseline');
 PE.D.pg={};peStart();
 const r=PE.rooms[4];Object.assign(PE.vw,{cx:r.cx,cy:r.top+48,z:PE.k*1.8});
 const c=$('planc'),b=c.getBoundingClientRect(),v=peV();
 function drag(x,y,u,w){
  const send=(type,i,j)=>c.dispatchEvent(new PointerEvent(type,{pointerId:77,clientX:b.left+(v.ox+(i+.5)*T*v.z)/PE.k,clientY:b.top+(v.oy+(j+.5)*T*v.z)/PE.k}));
  send('pointerdown',x,y);send('pointermove',u,w);send('pointerup',u,w)
 }
 function check(n,g=1){if(Object.keys(PE.D.pg).length!==n||panoramaGroups(PE.D,PE.rooms).length!==g)throw Error(n+' '+JSON.stringify(PE.D.pg))}
 drag(40,1,41,2);check(4);drag(42,1,42,2);check(6);drag(41,1,41,2);check(4,2);peStep(-1);check(6);drag(41,1,41,1);check(5);peStep(-1);check(6);
 freeClose(true);freeOpen(0);check(6);if(S.hull.filter(h=>h.rear).length!==6)throw Error('hull');freeClose(false);
});
await p.click('#newc');await p.click('[data-r=eng]');await p.click('#go');await p.waitForTimeout(600);
await p.evaluate(()=>{
 SAVE.ship=shipLib()[0].ship;shipReload();boardSub();RUN=routeOf(nextNodes()[0]);undock();
 const panes=S.hull.filter(h=>h.rear),h=panes[0];dmgTile(h,500);update(1/60);
 if(h.hp||!h.leak||panes.some(q=>q!==h&&q.hp!==100))throw Error('breach');
 const c=S.P,x=(h.x+.5)*T,y=(h.y+.5)*T;
 Object.assign(c,{room:h.room,x,y:y+20,aim:[x,y],hand:0,belt:[Object.assign(mk('weld'),{v:100})],act:true});
 for(let i=0;i<200&&h.hp<100;i++)action(c,.1);
 if(h.hp!==100)throw Error('repair '+h.hp);
 update(1/60);if(h.leak)throw Error('leak');draw(1)
});
if(err.length)throw Error(err.join());console.log(width,'OK');await p.close()
}
}finally{await b.close()}})()
