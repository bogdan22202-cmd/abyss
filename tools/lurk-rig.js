const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const ctx=vm.createContext({Image:class{}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/painted.js'),'utf8'),ctx);const rig=vm.runInContext('lurkRig',ctx);
for(const ang of [0,Math.PI,.8])for(const st of ['go','hide','ch'])for(const dead of [false,true])for(let i=0;i<80;i++){
 const m={ang,st,bite:i/80},before=JSON.stringify(m),r=rig(m,i/10,dead);assert.equal(JSON.stringify(m),before,'pure pose');
 assert.equal(r.stalk.length,8);for(let k=1;k<r.stalk.length;k++)assert(Math.abs(Math.hypot(r.stalk[k].x-r.stalk[k-1].x,r.stalk[k].y-r.stalk[k-1].y)-5)<1e-8,'fixed lure link');
 assert.equal(r.jaw.x,-6);assert.equal(r.jaw.y,9);assert.equal(r.up,Math.cos(ang)<0?-1:1);if(dead)assert.deepStrictEqual(r,rig({...m,bite:1},40,true),'dead idle stops');
}
console.log('OK: lurk — чистая поза, шарнир челюсти, постоянная длина удочки, MDEAD и повороты');
