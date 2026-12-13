'use strict';
/* ===== меню сравнения (клавиша N) =====
   Наше или из сборки брата — переключается на лету, выбор запоминается.
   Фон моря/станции, фоны трёх отсеков лодки (кубрик, реактор, рубка), помещения станции. */
// решено владельцем (v123): фон — наш нарисованный; кубрик, реактор и помещения станции — брата; рубка брата не подошла
const CMP={bg:'ours',rooms:'bro',st:'bro',hull:'ours',walls:'ours',lamps:'bro',gun:'alt',flora:'on',doors:'ours',suit:'ours'};
// здесь только текущие сравнения (решённые убираются): [ключ, название, [[значение, подпись]...]]
const CMP_OPT=[
 ['hull','Корпус снаружи',[['ours','Наш'],['bro','Брата']]],
 ['walls','Переборки внутри',[['ours','Наши'],['bro','Брата']]],
 ['flora','Растения и декор на дне (брата)',[['on','Есть'],['off','Нет']]],
 ['doors','Двери и люки (проба)',[['ours','Наши'],['bro','Брата']]],
 ['suit','Скафандр в инвентаре (проба)',[['ours','Наш'],['bro','Брата']]]];
// решено владельцем (v133): пушки брата (с кронштейном) и свет брата (конус и пыль) — всегда
const BRO={};
function broImg(p){let i=BRO[p];if(!i){i=BRO[p]=new Image();i.onload=()=>{if(p.startsWith('rooms/'))STBUF=null};i.src='assets/bro/'+p+'.webp'}return i.complete&&i.naturalWidth?i:null}
// картинка помещения: вырезаем кусок по пропорциям отсека (без растяжения); фокус — где на широкой картинке главное
const BRO_FOCUS={bunks:.02,dock:.36,board:.24,ward:.35,motor:.12,bridge:.5,atomic:.5};
function broPlate(g,id,x,y,w,h){const im=broImg('rooms/'+id);if(!im)return false;const W0=im.naturalWidth,H0=im.naturalHeight,a=w/h;
 let sw=W0,sh=W0/a;if(sh>H0){sh=H0;sw=H0*a}g.drawImage(im,(W0-sw)*(BRO_FOCUS[id]??.5),(H0-sh)*.75,sw,sh,x,y,w,h);return true}
// отсеки лодки (по названию)
const BRO_BOAT={'Кубрик':'bunks','Реактор':'atomic'};
function cmpRooms(){if(CMP.rooms!=='bro')return;for(const r of ROOMS){const id=!r.bal&&BRO_BOAT[r.n];if(id)broPlate(X,id,r.L,r.top,r.wd*T,r.ht*T)}}
// помещения станции: те же виды, что у брата; склады — его склад, генераторная — машинное
const BRO_ST={food:'store',parts:'store',arms:'store',fuel:'store',gen:'motor',quarters:'bunks',lab:'sci'};
function broStRoom(g,s,x0,y0,w,h,fl){if(CMP.st!=='bro')return false;const id=s.k in BRO_ST?BRO_ST[s.k]:'board shop crew med bar hall dock yard sci mine trade ward store shaft'.split(' ').includes(s.k)?s.k:null;
 if(!id||!broPlate(g,id,x0,y0,w,h))return false;
 if(s.k==='dock'){const f=fl-8;stPanel(g,x0+32,f-52,34,52,'#56666e','#2c3a40');g.fillStyle='#14191c';g.fillRect(x0+36,f-48,26,18);g.fillStyle='#0a3a2a';g.fillRect(x0+38,f-46,22,14);g.strokeStyle='#6effb0';g.lineWidth=.8;g.beginPath();g.moveTo(x0+40,f-36);g.lineTo(x0+46,f-41);g.lineTo(x0+52,f-38);g.lineTo(x0+58,f-44);g.stroke();g.fillStyle='#c8a040';g.font='700 6px Inter';g.fillText('КАРТА',x0+40,f-24)}// только пульт карты: костюмы и шлюз уже нарисованы на фоне
 if(s.k!=='shaft'){g.font='600 10px Oswald,Inter,sans-serif';g.fillStyle='rgba(0,0,0,.5)';g.fillText(s.n,x0+9,y0+29);g.fillStyle='rgba(236,190,90,.95)';g.fillText(s.n,x0+8,y0+28)}
 return true}
// дальний фон: при масштабе колесом не уползает; у станции медленно плывёт и покачивается
function cmpBack(Z){if(CMP.bg==='old')return false;const st=!!S.docked,z=Z/(cam.wz||1),x=cam.x+(st?S.t*9:0),y=cam.y+(st?Math.sin(S.t*.11)*30:0);
 const nb=()=>(typeof curNode==='function'&&curNode().biome)||'shelf';
 return paintedBiomeBack(X,W,H,x,y,z,st?{b:[nb(),nb()]}:RUN,st?0:S.L)}
function cmpPanel(){let p=$('cmp');if(p){p.remove();return}
 p=document.createElement('div');p.id='cmp';
 p.style.cssText='position:fixed;left:50%;top:10%;transform:translateX(-50%);z-index:80;background:rgba(10,16,20,.95);border:1px solid #3a5058;border-radius:12px;padding:14px 18px;color:#dfe6e8;font:14px Inter,sans-serif;min-width:330px;box-shadow:0 8px 30px rgba(0,0,0,.5)';
 const draw=()=>{p.innerHTML='<div style="font:600 16px Oswald,Inter;color:#e0a940;margin-bottom:8px">Сравнение: наше или брата</div>'+(CMP_OPT.length?'':'<div style="opacity:.8">Сейчас сравнивать нечего — всё решено. Новое сравнение появится здесь.</div>')+CMP_OPT.map(([k,n,vs])=>'<div style="margin:9px 0 4px">'+n+'</div><div>'+vs.map(([v,l])=>`<button data-k="${k}" data-v="${v}" style="margin:0 6px 0 0;padding:6px 12px;border-radius:7px;border:1px solid ${CMP[k]===v?'#e0a940':'#3a5058'};background:${CMP[k]===v?'#4a3a1a':'#18242a'};color:#eee;font:13px Inter;cursor:pointer">${l}</button>`).join('')+'</div>').join('')+'<div style="margin-top:12px;opacity:.6;font-size:12px">N — закрыть.</div><button onclick="this.parentNode.remove()" style="margin-top:8px;padding:6px 14px;border-radius:7px;border:1px solid #3a5058;background:#18242a;color:#eee">Закрыть</button>';
  p.querySelectorAll('button').forEach(b=>b.onclick=()=>{CMP[b.dataset.k]=b.dataset.v;if(b.dataset.k==='st')STBUF=null;if(b.dataset.k==='hull'||b.dataset.k==='walls'){INT=EXT=null}if(b.dataset.k==='suit')cmpSuit();draw()})};
 draw();document.body.appendChild(p)}
addEventListener('keydown',e=>{if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();cmpPanel()});

// пушки: какой набор деталей
function cmpGunParts(tu){return CMP.gun==='old'?null:CMP.gun==='std'?TURRET_PARTS[tu.type]:undefined}
// свет брата: конус под потолочной лампой каждого отсека
const CMP_ZONE={'Реактор':'atomic','Медпункт':'med','Лазарет':'med','Рубка':'bridge','Машинное':'motor','Шлюз':'lock','Стыковочный':'dock'};
function cmpLamps(t){if(CMP.lamps!=='bro'||typeof volume13!=='function')return;const pw=S.sub.pw;
 ROOMS.forEach((r,i)=>{if(r.bal)return;const p=r._v13||(r._v13={lights:[],room:i});p.x=r.L;p.y=r.top;p.w=r.wd*T;p.h=r.ht*T;p.id=CMP_ZONE[r.n]||'';p.visible=true;
  volume13(p,t,S.crew,roomLit(i)?Math.min(1,pw*1.2):0,S.rs[i].smoke||0)})}
