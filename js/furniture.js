'use strict';
// Рисованные корпуса и отдельные створки; состояние инвентаря не меняется.
const FURNITURE={images:{},doors:new WeakMap(),loaded:null};
FURNITURE.loaded=Promise.all(['locker-frame-v1','locker-door-v1','weapon-frame-v1','weapon-door-v1','suit-rack-frame-v1','utility-suit-v1','armored-suit-v1'].map(k=>new Promise(resolve=>{
 const im=new Image();FURNITURE.images[k]=im;im.onload=im.onerror=()=>resolve();im.src='assets/painted/furniture/'+k+'.webp';
})));
function furnitureReady(k){const im=FURNITURE.images[k];return !!(im&&im.complete&&im.naturalWidth)}
function furnitureWeaponLocker(d){return d.k==='locker'&&(d.wpn!==undefined?!!d.wpn:/Арсенал|Орудийная|Склад боеприпасов/.test(ROOMS[d.r].n))}
function furnitureOpening(d,t){
 const target=S.con===d?1:0,old=FURNITURE.doors.get(d)||{v:0,t:t-.016};
 const dt=Math.max(0,Math.min(.05,t-old.t));old.v+=(target-old.v)*Math.min(1,dt*14);old.t=t;FURNITURE.doors.set(d,old);return old.v;
}
function furnitureDoor(im,x,y,w,h,open,flip){
 // Одна створка; flip — петли справа (зеркальная дверца второй секции).
 const angle=open*1.95,sx=Math.cos(angle),edge=Math.sin(angle)*1.5;
 X.save();if(flip){X.translate(x+w,y);X.scale(-1,1)}else X.translate(x,y);X.transform(sx,open*.055,0,1,0,0);X.drawImage(im,0,0,w,h);X.restore();
 if(open>.03){X.fillStyle='#a0aaa7';X.fillRect(flip?x+w+1-Math.max(.5,edge):x-1,y,Math.max(.5,edge),h)}
}
function furnitureItems(items,x,y,w,n,weapon){
 for(let i=0;i<n;i++){
  const it=items[i],im=ICON[it.k];if(!im)continue;
  if(weapon&&/shotgun|smg|pistol|harp|baton/.test(it.k)){X.save();X.translate(x+6+(i%4)*4.5,y+13);X.rotate(-Math.PI/2);X.drawImage(im,-9,-3,18,6);X.restore()}
  else{const sz=weapon?6:5.8;X.drawImage(im,x+5+(i%3)*5.5,y+9+Math.floor(i/3)*12,sz,sz)}
 }
}
function paintedFurniture(d,t,on){
 if(d.k==='rack')return paintedSuitRack(d,t);
 if(d.k!=='locker')return false;
 const weapon=furnitureWeaponLocker(d),key=weapon?'weapon':'locker',frame=key+'-frame-v1',door=key+'-door-v1';
 if(!furnitureReady(frame)||!furnitureReady(door))return false;
 const open=furnitureOpening(d,t),items=d.cont?d.cont.items:[],h=46,y=-h;
 X.save();
 if(weapon){
  const w=26,x=-w/2;X.drawImage(FURNITURE.images[frame],x,y,w,h);
  X.save();X.beginPath();X.rect(x+3,y+4,w-6,h-8);X.clip();furnitureItems(items,x,y,w,Math.min(items.length,5),true);X.restore();
  furnitureDoor(FURNITURE.images[door],x+2,y+1.5,w-4,h-4,open);
  if(d.lock&&open<.2){X.fillStyle='#d0a354';X.fillRect(6,y+25,2,3)}
 }else{
  // Обычный шкаф — две секции впритык, левая дверца на левых петлях, правая — зеркальная.
  const w=22,n=Math.min(items.length,18);
  for(let s=0;s<2;s++){const x=-w+s*w;X.drawImage(FURNITURE.images[frame],x,y,w,h);
   X.save();X.beginPath();X.rect(x+2.5,y+4,w-5,h-8);X.clip();X.translate(x,y);X.scale(w/26,1);X.translate(-x,-y);
   const part=items.slice(s*9,s*9+9);furnitureItems(part,x,y,26,Math.min(part.length,Math.max(0,n-s*9)),false);X.restore()}
  furnitureDoor(FURNITURE.images[door],-w+2,y+1.5,w-4,h-4,open,false);
  furnitureDoor(FURNITURE.images[door],2,y+1.5,w-4,h-4,open,true);
  if(d.lock&&open<.2){X.fillStyle='#d0a354';X.fillRect(-2,y+25,1.5,3);X.fillRect(.5,y+25,1.5,3)}
 }
 X.restore();return true;
}
function paintedSuitRack(d,t){
 const items=d.cont?d.cont.items:[];
 if(!furnitureReady('suit-rack-frame-v1')||!furnitureReady('utility-suit-v1')||(items.some(it=>it.arm||it.hv)&&!furnitureReady('armored-suit-v1')))return false;
 X.save();X.drawImage(FURNITURE.images['suit-rack-frame-v1'],-20,-72,40,72);
 const n=Math.min(items.length,5);
 for(let i=n-1;i>=0;i--){const it=items[i],sx=-10.7+i*5.35,im=FURNITURE.images[it.arm||it.hv?'armored-suit-v1':'utility-suit-v1'];
  X.save();X.translate(sx,-57);X.rotate(Math.sin(t*1.3+i*1.7)*.015);X.drawImage(im,-7,0,14,52);X.restore();
 }
 X.fillStyle='#14232b';X.fillRect(11,-68,5,4);X.fillStyle='#f0d294';X.font='600 3.5px sans-serif';X.textAlign='center';X.fillText(String(items.length),13.5,-64.8);
 X.restore();return true;
}
