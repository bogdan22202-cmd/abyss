'use strict';
/* ===== меню сравнения (клавиша N) =====
   Наше или из сборки брата — переключается на лету, выбор запоминается.
   Фон моря/станции, фоны трёх отсеков лодки (кубрик, реактор, рубка), помещения станции. */
const CMP=Object.assign({bg:'ours',rooms:'ours',st:'ours'},(()=>{try{return JSON.parse(localStorage.getItem('abyss-cmp')||'{}')}catch(e){return{}}})());
const CMP_OPT=[
 ['bg','Фон моря и за станцией',[['ours','наш'],['bro','брата'],['old','простой']]],
 ['rooms','Фоны отсеков: кубрик, реактор, рубка',[['ours','наши'],['bro','брата']]],
 ['st','Помещения станции',[['ours','наши'],['bro','брата']]]];
const BRO={};
function broImg(p){let i=BRO[p];if(!i){i=BRO[p]=new Image();i.onload=()=>{if(p.startsWith('rooms/'))STBUF=null};i.src='assets/bro/'+p+'.webp'}return i.complete&&i.naturalWidth?i:null}
// картинка помещения: вырезаем кусок по пропорциям отсека (без растяжения); фокус — где на широкой картинке главное
const BRO_FOCUS={bunks:.02,dock:.36,board:.24,ward:.35,motor:.12,bridge:.5,atomic:.5};
function broPlate(g,id,x,y,w,h){const im=broImg('rooms/'+id);if(!im)return false;const W0=im.naturalWidth,H0=im.naturalHeight,a=w/h;
 let sw=W0,sh=W0/a;if(sh>H0){sh=H0;sw=H0*a}g.drawImage(im,(W0-sw)*(BRO_FOCUS[id]??.5),(H0-sh)*.75,sw,sh,x,y,w,h);return true}
// отсеки лодки (по названию)
const BRO_BOAT={'Кубрик':'bunks','Реактор':'atomic','Рубка':'bridge'};
function cmpRooms(){if(CMP.rooms!=='bro')return;for(const r of ROOMS){const id=!r.bal&&BRO_BOAT[r.n];if(id)broPlate(X,id,r.L,r.top,r.wd*T,r.ht*T)}}
// помещения станции: те же виды, что у брата; склады — его склад, генераторная — машинное
const BRO_ST={food:'store',parts:'store',arms:'store',fuel:'store',gen:'motor',quarters:'bunks',lab:'sci'};
function broStRoom(g,s,x0,y0,w,h,fl){if(CMP.st!=='bro')return false;const id=s.k in BRO_ST?BRO_ST[s.k]:'board shop crew med bar hall dock yard sci mine trade ward store shaft'.split(' ').includes(s.k)?s.k:null;
 if(!id||!broPlate(g,id,x0,y0,w,h))return false;
 if(s.k==='dock')stProps(g,s,x0,y0,w,h,fl-8);
 if(s.k!=='shaft'){g.font='600 10px Oswald,Inter,sans-serif';g.fillStyle='rgba(0,0,0,.5)';g.fillText(s.n,x0+9,y0+29);g.fillStyle='rgba(236,190,90,.95)';g.fillText(s.n,x0+8,y0+28)}
 return true}
// дальний фон: при масштабе колесом не уползает; у станции медленно плывёт и покачивается
function cmpBack(Z){if(CMP.bg==='old')return false;const st=!!S.docked,z=Z/(cam.wz||1),x=cam.x+(st?S.t*9:0),y=cam.y+(st?Math.sin(S.t*.11)*30:0);
 const nb=()=>(typeof curNode==='function'&&curNode().biome)||'shelf';
 if(CMP.bg==='bro'){const k=st?nb():RUN&&RUN.b?RUN.b[cam.x<S.L*.5?0:1]:'shelf',im=broImg('scenes/'+k);return!!im&&paintedBiomeStrip(X,im,W,H,x,y,z,.9)}
 return paintedBiomeBack(X,W,H,x,y,z,st?{b:[nb(),nb()]}:RUN,st?0:S.L)}
function cmpPanel(){let p=$('cmp');if(p){p.remove();return}
 p=document.createElement('div');p.id='cmp';
 p.style.cssText='position:fixed;left:50%;top:10%;transform:translateX(-50%);z-index:80;background:rgba(10,16,20,.95);border:1px solid #3a5058;border-radius:12px;padding:14px 18px;color:#dfe6e8;font:14px Inter,sans-serif;min-width:330px;box-shadow:0 8px 30px rgba(0,0,0,.5)';
 const draw=()=>{p.innerHTML='<div style="font:600 16px Oswald,Inter;color:#e0a940;margin-bottom:8px">Сравнение: наше или брата</div>'+CMP_OPT.map(([k,n,vs])=>'<div style="margin:9px 0 4px">'+n+'</div><div>'+vs.map(([v,l])=>`<button data-k="${k}" data-v="${v}" style="margin:0 6px 0 0;padding:6px 12px;border-radius:7px;border:1px solid ${CMP[k]===v?'#e0a940':'#3a5058'};background:${CMP[k]===v?'#4a3a1a':'#18242a'};color:#eee;font:13px Inter;cursor:pointer">${l}</button>`).join('')+'</div>').join('')+'<div style="margin-top:12px;opacity:.6;font-size:12px">N — закрыть. Выбор запоминается.</div>';
  p.querySelectorAll('button').forEach(b=>b.onclick=()=>{CMP[b.dataset.k]=b.dataset.v;try{localStorage.setItem('abyss-cmp',JSON.stringify(CMP))}catch(e){}if(b.dataset.k==='st')STBUF=null;draw()})};
 draw();document.body.appendChild(p)}
addEventListener('keydown',e=>{if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();cmpPanel()});
