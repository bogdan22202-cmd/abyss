'use strict';
/* ===== модели брата для машин и предметов (v136) =====
   Решено владельцем по листам сравнения: часть наших рисунков кодом заменяется картинками
   из сборки брата (assets/metal). Надписи, счётчики и огоньки остаются нашими — рисуются поверх. */
const METAL={};
function metalImg(k){let i=METAL[k];if(!i){i=METAL[k]=new Image();if(k==='ladder')i.onload=()=>{if(typeof artDirty==='function')artDirty()};i.src='assets/metal/'+k+'.webp'}return i.complete&&i.naturalWidth?i:null}
metalImg('ladder');metalImg('purif');// v195: нужны в первом же кадре лодки
// картинка по ширине w, низом на y (пропорции сохраняются)
function metalAt(k,cx,y,w){const im=metalImg(k);if(!im)return 0;const h=w*im.naturalHeight/im.naturalWidth;X.drawImage(im,cx-w/2,y-h,w,h);return h}

// ---------- машины ----------
function broDev(d,t,on,e){const k=d.k;
 if(k==='balA'||k==='balB'){const detailed=paintedReady('room_ballast-pump');if(!detailed&&!metalImg('smallpump'))return false;
  // drawDev уже сжал насос под старый рисунок — возвращаем обычный масштаб
  X.scale(1/.9,1/.65);X.translate(0,8);
  const fy=GH*T-T-d.py;X.fillStyle='#3a4a52';X.fillRect(-4,-4,8,fy+T*.6+4);X.fillStyle='#22292c';X.fillRect(-7,fy+T*.4,14,6);
  const h=detailed?24:metalAt('smallpump',0,-2,40);
  if(detailed)engineRoomSprite(X,'ballast-pump',-20,-h-2,40,h);
  X.fillStyle=d.mv?(d.dir>0?'#4fd1c5':'#ffb84a'):'#334';X.fillRect(-12,-3,24,3);
  X.fillStyle='#e0a940';X.font='700 6px Inter';X.textAlign='center';X.fillText(d.mv?(d.dir>0?'НАБОР':'СБРОС'):'СТОП',0,-h-5);X.textAlign='start';
  if(d.mv&&Math.random()<.6)S.pl.push(d.dir>0?{x:d.px+rnd(-5,5),y:d.py+fy+T*.3,vx:rnd(-20,20),vy:-rnd(40,90),l:.5,c:'rgba(200,240,255,.7)',s:2,bub:1}:{x:d.px+rnd(-4,4),y:d.py-h,vx:rnd(-30,30),vy:-rnd(10,40),l:.6,c:'rgba(200,240,255,.6)',s:1.5,bub:1});
  return true}
 if(k==='purif'){if(!metalImg('purif'))return false;
  const C=d.cont.items,f=C.find(q=>q.k==='filter'||q.k==='filtd'),nw=Math.floor(d.tank||0),PT=typeof PTANK!=='undefined'?PTANK:8,wk=d.work&&e>0,lv=clamp((d.tank||0)/PT,0,1);
  X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-24,-1,48,2);
  const h=metalAt('purif',-4,0,46);
  // мерное стекло: вода в баке опреснителя (порций из PTANK)
  const gx=21,gy=-h+4,gh=h-8;X.fillStyle='#2a3438';rr(gx-4,gy-2,10,gh+4,2);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();
  X.fillStyle='#0b1a22';X.fillRect(gx-2,gy,6,gh);X.fillStyle='rgba(90,176,224,.85)';X.fillRect(gx-2,gy+gh*(1-lv),6,gh*lv);
  X.fillStyle='rgba(255,255,255,.35)';X.fillRect(gx-2,gy+gh*(1-lv),6,.8);
  X.strokeStyle='#e0a940';X.lineWidth=.6;for(let i=1;i<PT;i++){const yy=gy+gh*i/PT;X.beginPath();X.moveTo(gx-2,yy);X.lineTo(gx,yy);X.stroke()}
  if(wk){X.fillStyle='rgba(220,245,255,.8)';for(let i=0;i<2;i++){const ph=(t*.9+i*.5)%1;X.fillRect(gx+.5,gy+gh-ph*gh*Math.max(lv,.2),1.2,1.2)}}
  X.fillStyle='#0b1418';rr(gx-6,gy-11,14,8,1.5);X.fill();X.fillStyle=on?'#8fd0f0':'#556';X.font='700 5px Inter';X.textAlign='center';X.fillText(nw+'/'+PT,gx+1,gy-5);
  // фильтр: зелёный — чистый, жёлтый — на исходе, красный — забит или нет
  X.fillStyle='#0b1418';X.fillRect(-22,-h-5,22,3);X.fillStyle=f&&f.k==='filter'?(f.v>25?'#6effb0':'#ffb84a'):'#ff4a4a';X.fillRect(-21.5,-h-4.5,21*(f&&f.k==='filter'?f.v/100:1),2);
  X.fillStyle=on?'#5ab0e0':'#333';X.font='700 4px Inter';X.fillText('H₂O',-11,-h-7);X.textAlign='start';
  return true}
 if(k==='trash'){if(!metalImg('trash'))return false;const items=d.cont.items,n=items.length;
  X.fillStyle='rgba(5,11,13,.6)';X.beginPath();X.ellipse(0,-1,14,2.5,0,0,7);X.fill();
  const h=metalAt('trash',0,0,24);
  for(let i=0;i<Math.min(3,n);i++){X.save();X.translate(-6+i*6,-h+1+(i%2)*1.5);X.rotate(-.38+i*.35);X.drawImage(ICON[items[i].k],-4,-4,8,8);X.restore()}
  X.fillStyle='rgba(0,0,0,.55)';rr(-9,-h*.45-4,18,7,1.5);X.fill();X.fillStyle=n>=d.cont.n?'#ff8a6a':'#cad0af';X.font='700 4px Inter';X.textAlign='center';X.fillText(n>=d.cont.n?'ПОЛОН':'УТИЛЬ',0,-h*.45+1.2);X.textAlign='start';
  return true}
 if(k==='magazine'){if(!metalImg('weapons'))return false;
  const h=metalAt('weapons',0,0,30);X.fillStyle='rgba(0,0,0,.6)';rr(-11,-h*.42-5,22,8,1.5);X.fill();
  X.fillStyle='#e0c082';X.font='700 5px Inter';X.textAlign='center';X.fillText(magRounds()+' сн.',0,-h*.42+1);X.textAlign='start';return true}
 if(k==='chest'){if(!metalImg('supplyBox'))return false;const n=d.cont.items.length,op=S.con===d;
  X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-16,-1,32,2);const h=metalAt('supplyBox',0,0,32);
  if(op)for(let i=0;i<Math.min(3,n);i++)X.drawImage(ICON[d.cont.items[i].k],-10+i*7,-h-8,8,8);return true}
 return false}

// ---------- лестница: секция брата повторяется по высоте ----------
function broLadder(g,x,top,bottom){const im=metalImg('ladder');if(!im)return false;
 const W=im.naturalWidth,H=im.naturalHeight,w=22,s=w/W,P=250,cap=15,tile=P*s;
 g.save();g.fillStyle='rgba(8,14,17,.42)';g.fillRect(x-13,top,26,bottom-top);
 g.beginPath();g.rect(x-w/2-1,top,w+2,bottom-top);g.clip();
 for(let y=top;y<bottom;y+=tile)g.drawImage(im,0,cap,W,P,x-w/2,y,w,tile);
 g.restore();return true}

// ---------- проба (N): двери и люки брата ----------
function broDoorLeaf(x,sy,hh){if(CMP.doors!=='bro')return false;const im=metalImg('airlock');if(!im)return false;X.drawImage(im,x+3,sy,18,hh);return true}
function broHatchLid(px,y){if(CMP.doors!=='bro')return false;const im=metalImg('hatch');if(!im)return false;X.drawImage(im,px,y+2,T,T-4);return true}

// ---------- предметы: значки брата ----------
// у этих в инвентаре — картинка брата; в руках остаётся наш рисунок (у брата не вид сбоку)
const BRO_IT=['hose','rod','med','tst','rel','tgl','jug','sample','stim','card_cap','card_sec','card_gun','hlamp','hsonar',
 'oxy','ore','trophy','vest','helmet','spoil','filtd','salt','scrap','meal','can'];
const BRO_HAND_OURS=['meal','hlamp','helmet'];
const ICON0={};// наши значки до замены — для рук и для пробы
const HAND_ART={};for(const [k,file] of [['hose','hose_hand'],['can','can_side']]){const im=new Image();HAND_ART[k]=im;im.src='assets/painted/items/'+file+'.webp'}
function handIcon(k){const p=HAND_ART[k];return p&&p.complete&&p.naturalWidth?p:ICON0[k]&&BRO_HAND_OURS.includes(k)?ICON0[k]:ICON[k]}
function keepOurs(k){if(ICON0[k])return;const c=document.createElement('canvas');c.width=c.height=ICON[k].width;c.getContext('2d').drawImage(ICON[k],0,0);c._url=ICONURL[k];ICON0[k]=c}
function setIcon(k,im){keepOurs(k);installItemIcon(k,im)}
function ourIcon(k){const o=ICON0[k];if(!o)return;const g=ICON[k].getContext('2d');g.clearRect(0,0,ICON[k].width,ICON[k].height);g.drawImage(o,0,0);
 const old=ICONURL[k];ICONURL[k]=o._url;for(const img of document.images)if(img.getAttribute('src')===old)img.src=o._url;if(typeof invDirty!=='undefined')invDirty=1}
const CREW_CLOUD_ICONS={hlamp:'headlamp',helmet:'security-helmet',vest:'armor-vest'};
function broIcon(k){const im=new Image();im.onload=()=>setIcon(k,im);const file=CREW_CLOUD_ICONS[k];
 if(file)im.onerror=()=>{im.onerror=null;im.src='assets/metal/'+k+'.webp'};
 im.src=file?'assets/painted/cloud-v152/crew/'+file+'.webp':'assets/metal/'+k+'.webp';
 METAL['it_'+k]=im}
// скафандр — на пробу через N
function cmpSuit(){if(CMP.suit==='bro'){const im=METAL.it_suit;if(im&&im.complete&&im.naturalWidth)setIcon('suit',im);else broIcon('suit')}else ourIcon('suit')}
(PAINTED.itemsLoaded||Promise.resolve()).then(()=>{for(const k of BRO_IT)broIcon(k);if(CMP.suit==='bro')cmpSuit()});

// v143: рисунок резиновых перчаток (Codex, assets/painted/items/gloves.webp) — ставим значок сами, painted.js не трогаем
(PAINTED.itemsLoaded||Promise.resolve()).then(()=>{if(typeof installItemIcon!=='function')return;for(const k of['gloves','bread','flask'])if(IT[k]){const im=new Image();im.onload=()=>installItemIcon(k,im);im.src='assets/painted/items/'+k+'.webp'}});
