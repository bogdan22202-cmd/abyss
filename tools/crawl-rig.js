// Геометрия суставов: node tools/crawl-rig.js (без зависимостей).
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx=vm.createContext({Image:class{}});
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../js/painted.js'),'utf8'),ctx);
const rig=vm.runInContext('crawlRig',ctx),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7,msg+': '+a+' != '+b);
for(const latch of [false,true])for(const inside of [false,true])for(const dead of [false,true])for(const ang of [0,Math.PI])for(let i=0;i<120;i++){
 const r=rig(i*.2,20,ang,i/20,1,latch,inside,dead,.2);
 for(const leg of r.legs){near(dist(leg.a,leg.b),11,'бедро не растягивается');near(dist(leg.b,leg.c),12,'голень не растягивается');if(latch)near(dist(leg.c,leg.target),0,'лапа держит поверхность корпуса')}
 for(const c of r.claws){near(dist(c.a,c.b),7,'плечо клешни');near(dist(c.b,c.c),8,'предплечье клешни')}
 if(dead)assert.deepStrictEqual(r,rig(i*.2,20,ang,10+i,1,latch,inside,true,1),'труп неподвижен');
}
for(const ang of [0,Math.PI]){
 const x=3.4*Math.cos(ang),a=rig(x,0,ang,.4,1,false,true,false,0),b=rig(x+.01*Math.cos(ang),0,ang,.41,1,false,true,false,0);
 a.legs.forEach((leg,i)=>{if(leg.stance&&b.legs[i].stance){const worldA=x+leg.c.x*Math.cos(ang),worldB=x+.01*Math.cos(ang)+b.legs[i].c.x*Math.cos(ang);near(worldA,worldB,'стопа не скользит в фазе упора');near(leg.c.y,a.ground,'стопа стоит на палубе')}});
}
console.log('OK: суставы, постоянные длины, упор лап, неподвижный труп');
