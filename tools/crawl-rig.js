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
// по неровному дну: опорная стопа достаёт до рельефа (если хватает длины ноги), плавание не рвёт суставы
const gnd=wx=>40-6*Math.sin(wx*.05)-3*Math.sin(wx*.17);
for(const ang of [.2,Math.PI-.2])for(let i=0;i<80;i++){
 const x=i*1.3*Math.cos(ang),y=gnd(x)-16-2,r=rig(x,y,ang,i/20,1,false,false,false,0,gnd),c=Math.cos(ang),s=Math.sin(ang),up=c<0?-1:1;
 for(const leg of r.legs){near(dist(leg.a,leg.b),11,'бедро на рельефе');near(dist(leg.b,leg.c),12,'голень на рельефе');
  if(leg.stance&&dist(leg.a,leg.target)<22.9){const px=leg.c.x,py=leg.c.y*up,wx=x+px*c-py*s,wy=y+px*s+py*c;assert(Math.abs(wy-gnd(wx))<.6,'стопа на дне: '+wy+' vs '+gnd(wx))}}
 const w=rig(0,0,0,i/20,1,false,false,false,0);assert(w.swim,'вдали от дна плывёт');for(const leg of w.legs){near(dist(leg.a,leg.b),11,'бедро в плавании');near(dist(leg.b,leg.c),12,'голень в плавании')}
}
console.log('OK: суставы, постоянные длины, упор лап, неподвижный труп, стопы на рельефе, плавание');
