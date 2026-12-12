// Пожарный рукав: катушка на стене, шланг тянется к руке. Тушит сильнее огнетушителя, но заливает отсек водой.
const HOSE_LEN=230;
function hoseReels(){
 const L=[],D=shipD();
 if(!S.shape&&!(D&&D.blank)&&ROOMS[7]&&hasFactoryProps(7)){const r=ROOMS[7];L.push({r:7,x:r.R-18,stock:1})}
 ((D&&D.dc)||[]).forEach(q=>{if(q[0]!=='hoseReel')return;const r=ROOMS[q[1]];if(r&&!r.bal)L.push({r:q[1],x:q[2]})});
 for(const h of L){const r=ROOMS[h.r],fl=r.floor-8,wy=Math.max(r.top+6,Math.min(r.top+30,fl-40));h.y=wy+17}
 return L
}
function hoseOwner(){return S.hose?S.crew.find(c=>c.id===S.hose.c):null}
function hoseHas(c){return c&&(c.belt.some(i=>i&&i.k==='hose')||c.lh?.k==='hose')}
// убрать шланг отовсюду (с экипажа, из ящиков, с пола)
function hoseStrip(){
 for(const c of S.crew){c.belt=c.belt.map(i=>i&&i.k==='hose'?null:i);if(c.lh?.k==='hose')c.lh=null;if(c.bag)c.bag=c.bag.map(i=>i&&i.k==='hose'?null:i)}
 for(const d of S.dev)if(d.cont)d.cont.items=d.cont.items.filter(i=>!i||i.k!=='hose');
 if(S.items)S.items=S.items.filter(q=>q.it?.k!=='hose');
 invDirty=1
}
function hoseBack(msg){S.hose=null;hoseStrip();sfx('pick');if(msg)toast(msg,'hose')}
function hoseTake(c,h){
 if(S.hose){if(S.hose.c===c.id)hoseBack('Шланг смотан на катушку');else toast('Шланг уже взял '+(hoseOwner()?.name||'кто-то'),'hose');return}
 let slot=c.hand>=0&&!held(c)?c.hand:c.belt.findIndex(i=>!i);
 if(slot<0){const space=c.bag.findIndex(i=>!i);if(space<0){toast('Руки и сумка заняты');return}slot=Math.max(0,c.hand);c.bag[space]=c.belt[slot]}
 c.belt[slot]=mk('hose');c.hand=slot;S.hose={c:c.id,r:h.r,x:h.x,y:h.y};sfx('pick');invDirty=1;
 toast('Шланг в руке. Держи «Действие» — тушит пожар, но в отсек набирается вода. Далеко не уйти','hoset')
}
function hoseTick(dt){
 if(!S.hose){if(S.crew.some(hoseHas))hoseStrip();return}
 const c=hoseOwner();
 if(!c||c.dead||c.uncon||c.out||!hoseHas(c)){hoseBack(c&&!c.dead&&!c.uncon&&!c.out?'':'Шланг смотался на катушку');return}
 if(hyp(c.x-S.hose.x,c.y-24-S.hose.y)>HOSE_LEN)hoseBack('Шланг натянулся и смотался на катушку')
}
function hoseUse(c,it,dt){
 if(c.out)return;const rs=S.rs[c.room],R=ROOMS[c.room];
 rs.fire=Math.max(0,rs.fire-1.3*dt);rs.w=Math.min(R.vol,rs.w+.35*dt);
 c.using=c.aim||[c.x+c.face*60,c.y-24];
 const ax=c.using[0]-c.x,ay=c.using[1]-c.y+26,al=hyp(ax,ay)||1;
 for(let k=0;k<2;k++)S.pl.push({x:c.x+c.face*14,y:c.y-26,vx:ax/al*rnd(180,300),vy:ay/al*rnd(180,300)+rnd(-25,25),l:.45,c:'#9fd4ff',s:4})
}
function hoseReelDraw(i,r){for(const h of hoseReels())if(h.r===i&&h.stock)decoDraw(X,'hoseReel',h.x,r)}
function hoseDraw(){
 const c=hoseOwner();if(!c||!S.hose)return;
 const x0=S.hose.x,y0=S.hose.y+8,x1=c.x+c.face*12,y1=c.y-26,d=hyp(x1-x0,y1-y0),sag=Math.max(4,70-d*.3);
 X.save();X.lineCap='round';
 for(const [w,col] of [[5,'#3a0f0c'],[3,'#c23a2c']]){X.strokeStyle=col;X.lineWidth=w;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+sag,x1,y1);X.stroke()}
 X.restore()
}
function hoseTargets(p,L){
 for(const h of hoseReels()){if(h.r!==p.room)continue;const q=boxDist(p,h.x,h.y);if(q>30)continue;
  if(S.hose&&S.hose.c!==p.id)continue;L.push({d:q,lab:S.hose?'Смотать шланг':'Взять шланг',f:()=>hoseTake(p,h)})}
}
function hoseTap(p,lx,ly){
 for(const h of hoseReels()){if(h.r!==p.room||Math.abs(lx-h.x)>17||Math.abs(ly-h.y)>19)continue;
  if(boxDist(p,h.x,h.y)<40)hoseTake(p,h);else toast('Подойди ближе','far');return true}
 return false
}
