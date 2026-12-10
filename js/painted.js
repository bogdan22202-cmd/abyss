'use strict';
/* Оригинальные растровые материалы; до загрузки работают прежние модели Canvas. */
const PAINTED={images:{},loaded:null};
// Пиксельные pivots частей: локальная ось +X направлена к голове/концу сегмента.
const CRAWL_PARTS={
 body:{file:'body',pivot:[64,36],scale:[.25,.32]},
 drill:{file:'drill',pivot:[4,16],scale:[.25,.35]},
 leg:{file:'leg',pivot:[7,10],tip:[58,10]}
};
PAINTED.crawlLoaded=Promise.all(Object.values(CRAWL_PARTS).map(part=>new Promise(resolve=>{
 const img=new Image();PAINTED.images['crawl_'+part.file]=img;
 img.onload=()=>resolve();img.onerror=()=>resolve();img.src='assets/painted/creatures/crawl/'+part.file+'.webp';
})));
PAINTED.loaded=Promise.all(['engine','wall','battery','pump','reactor','cabinet','console','oxygen'].map(name=>new Promise(resolve=>{
 const img=new Image();PAINTED.images[name]=img;img.onload=()=>resolve();img.onerror=()=>resolve();img.src='assets/painted/'+name+'.webp';
}))).then(()=>{if(typeof buildArt==='function'){INT=null;EXT=null}if(typeof S!=='undefined'&&S)S.wires=null});
function paintedReady(name){const image=PAINTED.images[name];return image&&image.complete&&image.naturalWidth>0}
function paintedCrawlPart(part){const im=PAINTED.images['crawl_'+part.file],sx=part.scale[0],sy=part.scale[1];X.drawImage(im,-part.pivot[0]*sx,-part.pivot[1]*sy,im.naturalWidth*sx,im.naturalHeight*sy)}
function paintedCrawlLeg(ax,ay,bx,by,width){
 const p=CRAWL_PARTS.leg,im=PAINTED.images.crawl_leg,len=Math.hypot(bx-ax,by-ay),unit=p.tip[0]-p.pivot[0];
 X.save();X.translate(ax,ay);X.rotate(Math.atan2(by-ay,bx-ax));X.scale(len/unit,width/im.naturalHeight);
 X.drawImage(im,-p.pivot[0],-p.pivot[1]);X.restore();
}
function paintedCrawl(x,y,ang,t,fl,bite,sc,latch){
 // Только полный комплект: при загрузке/ошибке любой части остаётся старый drawCrawl.
 if(!['body','drill','leg'].every(k=>paintedReady('crawl_'+k)))return false;
 const dead=MDEAD,up=Math.cos(ang)<0?-1:1;
 X.save();X.translate(x,y);X.rotate(ang);X.scale(sc,sc*up);
 if(fl&&!dead)X.filter='brightness(2)';
 // Те же восемь двухзвенных ног и координаты суставов, что у Canvas-модели.
 for(const dx of [2,0]){
  X.save();if(dx)X.globalAlpha*=.65;
  for(let k=0;k<4;k++){
   const ph=dead?0:Math.sin(t*(latch?4:14)+k*1.3+dx)*3;
   const ax=-9+k*5+dx,bx=-11+k*5+ph+dx,cx=-13+k*6+ph+dx;
   paintedCrawlLeg(ax,5,bx,11,4.3);paintedCrawlLeg(bx,11,cx,latch?13:16,3.5);
  }X.restore();
 }
 paintedCrawlPart(CRAWL_PARTS.body);
 // Вращение вокруг продольной оси: остриё всегда вперёд, не «стрелкой часов».
 const phase=dead?0:t*(latch?60:18),roll=dead?0:(1-Math.cos(phase))*.5;
 X.save();X.translate(13,0);paintedCrawlPart(CRAWL_PARTS.drill);
 if(roll>0){X.save();X.globalAlpha*=roll;X.scale(1,-1);paintedCrawlPart(CRAWL_PARTS.drill);X.restore()}
 if(!dead){
  X.beginPath();X.moveTo(0,-5);X.lineTo(14,0);X.lineTo(0,5);X.closePath();X.clip();
  X.strokeStyle='rgba(238,225,198,.55)';X.lineWidth=.7;X.beginPath();
  for(let i=0;i<=28;i++){const xx=i*.5,yy=Math.sin(phase-xx*1.3)*(1-xx/14)*4.8;i?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke();
 }X.restore();
 X.fillStyle=dead?'#25232b':'#ffdf8a';X.shadowColor='#ffcd66';X.shadowBlur=dead?0:4;
 X.beginPath();X.ellipse(10.5,-4.6,1.1,.65,-.1,0,7);X.fill();X.shadowBlur=0;
 if(!dead&&latch&&Math.random()<.5){X.fillStyle='#ffd36b';for(let k=0;k<3;k++)X.fillRect(27+rnd(0,6),rnd(-6,6),2,2)}
 X.restore();return true;
}
function paintedWall(g,r,i){if(!paintedReady('wall')||![5,6,8,13,14,15,21].includes(i))return;
 g.save();g.globalAlpha=.32;const im=PAINTED.images.wall,unit=128;
 for(let y=r.top;y<r.floor;y+=unit)for(let x=r.L;x<r.R;x+=unit)g.drawImage(im,x,y,unit,unit);g.restore();
}
function paintedSurface(x,y,w,h,r=3){if(!paintedReady('wall'))return;X.save();X.beginPath();X.roundRect(x,y,w,h,r);X.clip();X.globalAlpha=.19;X.drawImage(PAINTED.images.wall,x,y,w,h);X.restore()}
function paintedCabinet(d,t,on){if(!['locker','med','magazine','fab','o2fill'].includes(d.k)||!paintedReady('cabinet'))return false;const im=PAINTED.images.cabinet,ratio=im.naturalHeight/im.naturalWidth,w=Math.min(d.k==='fab'?42:d.k==='magazine'?39:28,(ROOMS[d.r].ht*T-12)/ratio),h=w*ratio,top=-8-h;
 X.save();const tint={locker:'sepia(.25) hue-rotate(165deg) saturate(.55) brightness(.78)',magazine:'sepia(.55) hue-rotate(35deg) saturate(.8) brightness(.72)',fab:'sepia(.4) saturate(.7) brightness(.84)',o2fill:'hue-rotate(185deg) sepia(.15) saturate(.8) brightness(.88)'}[d.k];if(tint)X.filter=tint;X.drawImage(im,-w/2,top,w,h);X.filter='none';const items=d.cont?d.cont.items:[],count=Math.min(items.length,6),sz=w*.19;
 if(d.k==='fab'){if(d.job){X.drawImage(ICON[d.job.k],-sz,top+h*.23,sz*2,sz*2);X.fillStyle='#c6b57e';X.fillRect(-w*.26,top+h*.48,w*.52*clamp(d.job.t/d.job.T,0,1),1.5)}}else for(let i=0;i<count;i++)X.drawImage(ICON[items[i].k],-w*.27+(i%3)*sz,top+h*.21+(i/3|0)*sz,sz,sz);
 if(d.k==='med'){X.fillStyle='#a74e39';X.fillRect(-1.2,top+h*.59,2.4,8);X.fillRect(-4,top+h*.59+3,8,2.4)}
 if(d.k==='magazine'){X.fillStyle='#e0c082';X.font='600 4.5px Inter';X.textAlign='center';X.fillText(magRounds()+' сн.',0,top+h*.64)}X.restore();return true}
function paintedConsole(d,t,on){if(!['airlock'].includes(d.k)||!paintedReady('console'))return false;const im=PAINTED.images.console,w=d.k==='nav'?44:d.k==='firectl'?42:d.k==='airlock'?26:36,h=w*im.naturalHeight/im.naturalWidth,top=-8-h;
 X.save();X.drawImage(im,-w/2,top,w,h);const x=-w*.32,y=top+h*.145,sw=w*.64,sh=h*.265;X.beginPath();X.rect(x,y,sw,sh);X.clip();X.fillStyle=on?'#26362a':'#191e19';X.fillRect(x,y,sw,sh);
 if(on){X.strokeStyle='#b5c196';X.lineWidth=.65;if(d.k==='nav'){const cx=x+sw*.27,cy=y+sh*.5,r=sh*.38;X.beginPath();X.arc(cx,cy,r,0,7);X.moveTo(cx,cy);X.lineTo(cx+Math.cos(t*1.6)*r,cy+Math.sin(t*1.6)*r);X.stroke();X.beginPath();for(let i=0;i<13;i++){const px=x+sw*.58+i*sw*.032,py=cy+Math.sin(t*2+i*.6)*sh*.21;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke()}
 else if(d.k==='airlock'){X.fillStyle=S.doors[0].open?'#db9b6e':'#b6c099';X.fillRect(x+2,y+2,sw-4,2);X.strokeRect(x+2,y+5,sw-4,sh-7)}
 else{const tu=d.k==='turret'?S.turs[d.ti]:null;const n=tu?1:4;for(let i=0;i<n;i++){const cx=x+sw*(tu?.5:(i%2?.73:.27)),cy=y+sh*(tu?.5:(i<2?.28:.73));X.beginPath();X.arc(cx,cy,sh*(tu?.3:.15),0,7);X.moveTo(cx-3,cy);X.lineTo(cx+3,cy);X.moveTo(cx,cy-3);X.lineTo(cx,cy+3);X.stroke()}if(tu){X.fillStyle='#d7bd7f';X.fillRect(x,y+sh-1,sw*tu.ch,1)}}}X.restore();return true}
// Шкафы (шкафчик, медшкаф, магазин, фабрикатор, заправщик) рисуются кодом в render.js — растровый cabinet.webp не используется.
function paintedMachine(d,t,on,e){if(paintedConsole(d,t,on))return true;if(d.k==='o2'&&paintedReady('oxygen')){const im=PAINTED.images.oxygen,w=32,h=w*im.naturalHeight/im.naturalWidth;X.save();if(!on)X.filter='brightness(.68)';X.drawImage(im,-w/2,-8-h,w,h);X.fillStyle=on&&d.on?'#c8c397':'#4e4632';X.fillRect(-9,-8-h+h*.18,3,1);X.restore();return true}if(d.k==='cargo'){
 X.save();X.fillStyle=lg(0,-35,0,-8,'#827054','#4a4031');rr(-18,-35,36,27,2);X.fill();X.strokeStyle='#28291f';X.lineWidth=1;X.stroke();
 for(const x of [-12,10]){X.fillStyle='#b0a58a';X.fillRect(x,-34,2,25)}X.fillStyle='#262c27';X.fillRect(-16,-20,32,1);X.fillStyle='#d1b17b';X.font='600 5px Inter';X.textAlign='center';X.fillText('ГРУЗ '+d.cont.items.length+'/'+d.cont.n,0,-25);X.restore();return true}
 const type=d.k==='bat'?'battery':d.k;if(!['engine','battery','reactor','pump'].includes(type)||!paintedReady(type))return false;
 const img=PAINTED.images[type],live=on&&d.on!==false;X.save();if(!live)X.filter='brightness(.68) saturate(.6)';
 if(type==='engine'){
  const load=live?Math.abs(S.sub.thr)*e:0,a=t*10*load,vib=load*Math.sin(t*43)*.18;
  X.translate(0,vib);X.drawImage(img,-45,-64.25,90,56.25);
  // Только подвижные внутренности рисуются поверх пустых проёмов спрайта.
  X.save();X.beginPath();X.rect(-34,-43,44,20);X.clip();
  for(let i=0;i<4;i++){const y=-37+Math.sin(a+i*1.57)*3;X.strokeStyle='#88704b';X.lineWidth=2.3;X.beginPath();X.moveTo(-28+i*10,-24);X.lineTo(-28+i*10,y);X.stroke();X.fillStyle=lg(-32,0,-26,0,'#4e493c','#beb69b','#696653');rr(-32+i*10,y-6,7,8,1);X.fill();X.fillStyle='#332e25';X.fillRect(-31+i*10,y-3,5,1)}X.restore();
  X.save();X.translate(27,-32);X.rotate(a);X.strokeStyle='#493c2c';X.lineWidth=4;X.beginPath();X.arc(0,0,10.5,0,7);X.stroke();X.strokeStyle='#b59a63';X.lineWidth=2.2;X.stroke();for(let i=0;i<5;i++){X.rotate(Math.PI*2/5);X.beginPath();X.moveTo(2,0);X.lineTo(10,0);X.stroke()}X.fillStyle='#64573e';X.beginPath();X.arc(0,0,2.6,0,7);X.fill();X.restore();
  // Маленькая сервисная лампа зажигается только при питании.
  if(live){X.fillStyle='rgba(255,205,116,.7)';X.beginPath();X.ellipse(40,-57,2.2,3.8,0,0,7);X.fill()}
  machineWear(d,t,-9,-32);
 }else if(type==='battery'){
  const w=29,h=w*img.naturalHeight/img.naturalWidth;X.drawImage(img,-w/2,-8-h,w,h);
  const charge=clamp(d.charge/100,0,1);X.fillStyle='#281f16';X.fillRect(1,-h+2,7,3);X.fillStyle=d.cond>0?'#d9af61':'#58412e';X.fillRect(1,-h+2,7*charge,2);machineWear(d,t,7,-27);
 }else if(type==='reactor'){
  const w=73,h=w*img.naturalHeight/img.naturalWidth,top=-8-h,heat=clamp((S.sub.temp-65)/85,0,1),load=live?clamp(S.sub.out/120,0,1):0;
  X.drawImage(img,-w/2,top,w,h);
  // Овальная камера и стержни остаются динамическими, рама — нарисованный материал.
  X.save();X.beginPath();X.ellipse(0,top+h*.46,w*.145,h*.22,0,0,7);X.clip();
  if(load>.01){const q=X.createRadialGradient(0,top+h*.46,1,0,top+h*.46,23);q.addColorStop(0,heat>.4?'#f9ca84':'#e2d7a2');q.addColorStop(.5,heat>.4?'#b77938':'#81976b');q.addColorStop(1,'#23291e');X.globalAlpha=.55+load*.25+.05*Math.sin(t*4);X.fillStyle=q;X.fillRect(-15,top+15,30,50);X.globalAlpha=1}
  for(let i=0;i<4;i++){const rod=d.cont.items[i],v=rod?clamp(rod.v/100,0,1):0;X.fillStyle='#312f22';X.fillRect(-8+i*4.5,top+25,2.8,27);X.fillStyle=load>.01?(heat>.4?'#f3bd73':'#d2d9a2'):'#5c6450';X.fillRect(-8+i*4.5,top+52-v*27,2,27*v)}
  X.strokeStyle='#735332';X.lineWidth=1.5;X.beginPath();X.moveTo(-12,top+h*.34);X.lineTo(12,top+h*.34);X.moveTo(-12,top+h*.55);X.lineTo(12,top+h*.55);X.stroke();X.restore();
  for(let i=0;i<5;i++){X.fillStyle=load>(4-i)/5?(heat>.4?'#efb773':'#b3bd83'):'#493f2c';X.fillRect(-22,top+31+i*3,2,1.6);X.fillRect(20,top+31+i*3,2,1.6)}machineWear(d,t,26,-28);
 }else{
  const w=d.small?34:40,h=w*img.naturalHeight/img.naturalWidth,top=-8-h;
  // Ножки, основание и водозаборная решётка стоят на палубе, не на стене.
  const pipeX=-w*.47,pipeTop=ROOMS[d.r].top-d.py+(ROOMS[d.r].ht<3?4:27);X.strokeStyle='#493421';X.lineWidth=3.5;X.beginPath();X.moveTo(pipeX,top+2);X.lineTo(pipeX,pipeTop);X.stroke();X.strokeStyle='#a47c46';X.lineWidth=1.8;X.stroke();X.fillStyle='#574b35';X.fillRect(pipeX-2,pipeTop+2,4,2);
  X.fillStyle='rgba(27,23,15,.45)';X.beginPath();X.ellipse(0,-7.5,w*.47,1.4,0,0,7);X.fill();X.drawImage(img,-w/2,top,w,h);const cx=w*.06,cy=top+h*.60,r=w*.087,a=live?t*(d.serve.some(i=>S.rs[i].w>.01)?9:2)*e:0;
  X.save();X.translate(cx,cy);X.rotate(a);X.strokeStyle='#c1a674';X.lineWidth=.8;for(let i=0;i<4;i++){X.rotate(Math.PI/2);X.beginPath();X.moveTo(0,0);X.lineTo(r,0);X.stroke()}X.restore();machineWear(d,t,w*.2,top+h*.5);
 }
 X.restore();return true;
}
