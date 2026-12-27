'use strict';
/* ===== меню сравнения (клавиша N) =====
   Наше или из сборки брата — переключается на лету, выбор запоминается.
   Фон моря/станции, фоны трёх отсеков лодки (кубрик, реактор, рубка), помещения станции. */
// решено владельцем (v123): фон — наш нарисованный; кубрик, реактор и помещения станции — брата; рубка брата не подошла
const CMP={bg:'ours',rooms:'bro',st:'bro',hull:'hybrid',walls:'hybrid',lamps:'bro',gun:'alt',flora:'on',doors:'ours',suit:'ours',scene:'ours'};
// здесь только текущие сравнения (решённые убираются): [ключ, название, [[значение, подпись]...]]
const CMP_OPT=[
 ['hull','Корпус снаружи',[['hybrid','Гибрид'],['ours','Наш'],['bro','Брата']]],
 ['walls','Переборки внутри',[['hybrid','Гибрид'],['ours','Наши'],['bro','Брата']]],
 ['flora','Растения и декор на дне (брата)',[['on','Есть'],['off','Нет']]],
 ['doors','Двери и люки (проба)',[['ours','Наши'],['bro','Брата']]],
 ['suit','Скафандр в инвентаре (проба)',[['ours','Наш'],['bro','Брата']]],
 ['scene','Пейзажи дна вдали в игре (брата — в заставке меню)',[['ours','Наши'],['bro','Брата']]]];
// решено владельцем (v133): пушки брата (с кронштейном) и свет брата (конус и пыль) — всегда
const CMP_KEY='abyss-visual-style';
try{
 const saved=JSON.parse(localStorage.getItem(CMP_KEY)||'{}');
 for(const [key,,choices] of CMP_OPT)if(choices.some(([value])=>value===saved?.[key]))CMP[key]=saved[key]
}catch(e){}
function cmpSave(){
 try{localStorage.setItem(CMP_KEY,JSON.stringify(Object.fromEntries(CMP_OPT.map(([key])=>[key,CMP[key]]))))}catch(e){}
}
const BRO={};
function broImg(p){let i=BRO[p];if(!i){i=BRO[p]=new Image();i.onload=()=>{if(!p.startsWith('rooms/'))return;
  // распаковываем сразу (на экране загрузки), иначе телефон распаковывал все комнаты разом в первом кадре станции
  const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);i.cv=c;artDirty()};i.src='assets/bro/'+p+'.webp'}
 return i.complete&&i.naturalWidth?i.cv||i:null}
// Границы цельных секций по ширине в тысячных долях исходного фона.
// У узкого отсека оставляем целую секцию, у широкого продолжаем стальную стену.
const BRO_SECTIONS={
 bar:[[485,1000],[0,485]],store:[[70,309],[309,563],[563,790],[309,790],[70,563],[309,1000],[70,790]],
 trade:[[0,410],[590,1000],[0,590],[410,1000]],shop:[[645,1000],[0,430],[430,1000],[0,645]],
 dock:[[0,245],[246,475],[475,730],[0,475],[246,730],[0,730]],
 bunks:[[0,340],[340,675],[0,675]],board:[[350,810],[250,810],[250,1000]],
 med:[[260,830],[260,1000]],ward:[[0,410],[0,630]],mine:[[240,780],[0,780]],
 sci:[[0,320],[320,796],[320,1000]],yard:[[408,726],[210,726],[210,1000]],
 crew:[[380,830],[0,830]],hall:[[236,777]],motor:[[250,710]],atomic:[[283,716]]
};
// v195: фоны комнат загружаются на экране загрузки. Раньше они приходили по одной уже на станции, и всё перерисовывалось по нескольку раз
if(CMP.st==='bro'||CMP.rooms==='bro')for(const id of[...Object.keys(BRO_SECTIONS),'shaft','wall'])broImg('rooms/'+id);
function broPlate(g,id,x,y,w,h){
 const im=broImg('rooms/'+id);
 if(!im||w<=0||h<=0)return false;
 const W0=im.naturalWidth||im.width,H0=im.naturalHeight||im.height,a=w/h;
 let l=0,r=1000;
 for(const [u,v] of BRO_SECTIONS[id]||[]){
  const width=(v-u)*W0/1000;
  if(Math.abs(Math.log(width/H0/a))<Math.abs(Math.log((r-l)*W0/1000/H0/a))) {l=u;r=v}
 }
 const sw=(r-l)*W0/1000,ratio=sw/H0;
 const dw=Math.min(w,h*ratio*1.12),dh=Math.min(h,w/ratio*1.14);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(dw<w||dh<h){
  const wall=broImg('rooms/wall');
  g.fillStyle='#38424a';g.fillRect(x,y,w,h);
  if(wall)g.drawImage(wall,x,y,w,h)
 }
 // Шахта заполняется непрерывной связкой кабелей.
 if(id==='shaft'){
  const cw=Math.min(W0,a*H0);
  g.drawImage(im,(W0-cw)/2,0,cw,H0,x,y,w,h)
 }else g.drawImage(im,l*W0/1000,0,sw,H0,x+(w-dw)/2,y+h-dh,dw,dh);
 g.restore();return true
}
// отсеки лодки (по названию)
const BRO_BOAT={'Кубрик':'bunks','Реактор':'atomic'};
function cmpRooms(g){if(CMP.rooms!=='bro')return;for(const r of ROOMS){const id=!r.bal&&BRO_BOAT[r.n];if(id)broPlate(g,id,r.L,r.top,r.wd*T,r.ht*T)}}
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
 const rt=st?{b:[nb(),nb()],to:typeof curNode==='function'?curNode().n:''}:RUN;
 if(CMP.scene==='bro'&&typeof broBiomeBack==='function')return broBiomeBack(X,W,H,x,y,z,rt,st?0:S.L);
 return paintedBiomeBack(X,W,H,x,y,z,rt,st?0:S.L)}
function cmpPanel(){let p=$('cmp');if(p){p.remove();return}
 p=document.createElement('div');p.id='cmp';
 p.style.cssText='position:fixed;left:50%;top:10%;transform:translateX(-50%);z-index:80;background:rgba(10,16,20,.95);border:1px solid #3a5058;border-radius:12px;padding:14px 18px;color:#dfe6e8;font:14px Inter,sans-serif;min-width:330px;max-height:84vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.5)';
 const draw=()=>{p.innerHTML='<div style="font:600 16px Oswald,Inter;color:#e0a940;margin-bottom:8px">Стиль графики</div>'+(CMP_OPT.length?'':'<div style="opacity:.8">Сейчас сравнивать нечего — всё решено. Новое сравнение появится здесь.</div>')+CMP_OPT.map(([k,n,vs])=>'<div style="margin:9px 0 4px">'+n+'</div><div>'+vs.map(([v,l])=>`<button data-k="${k}" data-v="${v}" style="margin:0 6px 0 0;padding:6px 12px;border-radius:7px;border:1px solid ${CMP[k]===v?'#e0a940':'#3a5058'};background:${CMP[k]===v?'#4a3a1a':'#18242a'};color:#eee;font:13px Inter;cursor:pointer">${l}</button>`).join('')+'</div>').join('')+'<div style="margin-top:12px;opacity:.6;font-size:12px">N — закрыть.</div><button onclick="this.parentNode.remove()" style="margin-top:8px;padding:6px 14px;border-radius:7px;border:1px solid #3a5058;background:#18242a;color:#eee">Закрыть</button>';
  if(typeof broScenePanel==='function')p.insertAdjacentHTML('beforeend',broScenePanel());
  p.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(typeof broSceneClick==='function'&&broSceneClick(b)){draw();return}if(!b.dataset.k){p.remove();return}CMP[b.dataset.k]=b.dataset.v;cmpSave();if(b.dataset.k==='st')STBUF=null;if(b.dataset.k==='hull'||b.dataset.k==='walls'){INT=EXT=null;if(typeof PE!=='undefined'&&PE)PE.cache=null}if(b.dataset.k==='suit')cmpSuit();draw()})};
 draw();document.body.appendChild(p)}
addEventListener('keydown',e=>{if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();cmpPanel()});

// пушки: какой набор деталей
function cmpGunParts(tu){return CMP.gun==='old'?null:CMP.gun==='std'?TURRET_PARTS[tu.type]:undefined}
// свет брата: конус под потолочной лампой каждого отсека
const CMP_ZONE={'Реактор':'atomic','Медпункт':'med','Лазарет':'med','Рубка':'bridge','Машинное':'motor','Шлюз':'lock','Стыковочный':'dock'};
function cmpLamps(t){if(CMP.lamps!=='bro'||typeof volume13!=='function')return;const pw=S.sub.pw;
 ROOMS.forEach((r,i)=>{if(r.bal||typeof onScr==='function'&&!onScr(r.L,r.top,r.wd*T,r.ht*T))return;const p=r._v13||(r._v13={lights:[],room:i});p.x=r.L;p.y=r.top;p.w=r.wd*T;p.h=r.ht*T;p.id=CMP_ZONE[r.n]||'';p.visible=true;
  volume13(p,t,S.crew,roomLit(i)?Math.min(1,pw*1.2):0,S.rs[i].smoke||0)})}
