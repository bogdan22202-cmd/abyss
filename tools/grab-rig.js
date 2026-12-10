const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const ctx=vm.createContext({Image:class{}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/painted.js'),'utf8'),ctx);
const rig=vm.runInContext('grabRig',ctx),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(const ang of [0,.6,Math.PI,Math.PI*1.6])for(const dead of [false,true]){
 const m={x:120,y:150},ropes=Array.from({length:6},(_,k)=>({seg:11,p:Array.from({length:10},(_,i)=>({x:m.x+30+i*10,y:m.y-10+k*4+Math.sin(i*.5+k)*3}))}));
 const before=JSON.stringify({m,ropes}),r=rig(m,1,ang,ropes,dead);assert.equal(JSON.stringify({m,ropes}),before,'rig must be pure');
 assert.equal(r.chains.length,6);for(const ch of r.chains){for(let i=1;i<ch.points.length;i++)assert(Math.abs(distance(ch.points[i-1],ch.points[i])-11)<1e-7,'fixed segment length')}
 if(dead)assert.deepStrictEqual(r,rig(m,20,ang,ropes,true),'no idle movement after death');
 assert.equal(r.up,Math.cos(ang)<0?-1:1,'dorsal flip');
}
// Прямая цепочка с достижимой конечной точкой сохраняет контакт.
const chain=vm.runInContext('grabChain',ctx),points=Array.from({length:10},(_,i)=>({x:i*10,y:Math.sin(i*.6)*4})),p=chain(points,11);
assert(distance(p.at(-1),points.at(-1))<1e-7,'IK grip endpoint');
console.log('OK: grab — чистая поза, шесть цепочек, длины звеньев, IK хвата, MDEAD, поворот');
