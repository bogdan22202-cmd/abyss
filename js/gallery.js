// Ресурсы игры: справочник тварей, предметов, орудий, мира и оборудования.
// Живые модели рисуются теми же функциями, что и в рейсе; X, S и MDEAD подменяются только на время кадра.
const GAL={tab:'mon',raf:0,cards:[],t:0,last:0,grab:null};
const GAL_TABS=[['mon','🐙 Твари'],['item','🎒 Предметы'],['gun','🎯 Орудия'],['world','🌊 Мир'],['fix','🛠 Оборудование']];
const GAL_MON=[
 {k:'spine',d:'Червь с ядовитыми шипами. Кружит у лодки и грызёт обшивку, укус отравляет.',w:'Почти все маршруты',z:2.5,y:4},
 {k:'dart',d:'Быстрая рыба. Заходит по кругу и с разгона бьёт иглой в корпус.',w:'Всюду, стаи в вулканических жерлах',z:3,y:2},
 {k:'jelly',d:'Медуза-разрядница. Разряд бьёт по обшивке и выжигает щитки в отсеке.',w:'Светящийся лес, шельф',z:1.55,y:-4},
 {k:'mite',d:'Мелкая рыба, приходит стаей по 5–10. Грызёт обшивку.',w:'Только на глубине',z:4.5,y:0},
 {k:'crawl',d:'Цепляется к корпусу и сверлит его. Пробравшись внутрь, хватает людей клешнями.',w:'Ледяные каньоны, жерла, Бездна',z:2.5,y:50},
 {k:'lurk',d:'Прячется в расщелине и бросается на лодку, когда та подходит близко.',w:'Глубокие маршруты, у стен пещеры',z:2,y:10},
 {k:'levi',d:'Огромный змей. Таранит лодку; укус ломает кости и отрывает конечности.',w:'Бездна и глубокие маршруты',z:.5,y:0},
 {k:'grab',d:'Обвивает лодку щупальцами, тормозит её и мнёт корпус.',w:'Глубокие маршруты',z:1.6,y:0},
 {k:'pry',d:'Осьминогоподобный. Выдавливает иллюминатор и лезет клешнями в отсек.',w:'Глубокие маршруты',z:1.9,y:0},
 {k:'crab',n:'Исполинский краб',d:'Мирный великан. Бродит по дну и не трогает лодку.',w:'Светящийся лес, Бездна',z:.42,y:0},
 {k:'spider',n:'Краб-паук',d:'Мирный: высокий шипастый панцирь, восемь длинных ног. Встречается отдельно от Исполинского краба.',w:'Бездна',z:.3,y:0}
];
const GAL_FIX={
 helm:'Штурвал','airlock-panel':'Пульт шлюза','dive-locker':'Шкаф водолаза','medical-locker':'Медицинский шкаф','aid-case':'Аптечка',
 'oxygen-fill':'Заправщик O₂',fabricator:'Фабрикатор','small-pump':'Насос','breaker-plate':'Автомат',
 'relay-plate':'Реле','toggle-plate':'Тумблер','battery-cartridge':'Аккумулятор',bunk:'Койка','medical-cot':'Медицинская койка',
 workbench:'Верстак','mess-table':'Стол',fridge:'Холодильник',stove:'Плита',charger:'Зарядная станция',lamp:'Лампа',
 'tool-rack':'Стойка инструментов','extinguisher-bracket':'Стойка огнетушителя','extinguisher-bottle':'Огнетушитель',
 'gauge-panel':'Манометры','valve-body':'Клапан','valve-wheel':'Маховик','straight-pipe':'Труба',cylinder:'Баллон',drum:'Бочка',
 bookshelf:'Книжная полка',schematic:'Схема лодки','air-vent':'Вентиляция',intercom:'Интерком','hose-reel':'Пожарный рукав','first-aid':'Настенная аптечка'
};
const GAL_PROPS={kelp:'Водоросли',reef:'Риф','ice-spires':'Ледяные шпили','ice-slab':'Льдина','vent-chimney':'Дымящая труба','vent-fissure':'Трещина с паром',
 'glow-coral':'Светящийся коралл','glow-colony':'Светящаяся колония','abyss-ribs':'Рёбра в бездне','abyss-rock':'Скала бездны',wreck:'Обломки судна',pod:'Спасательная капсула',mine:'Старая мина',rock:'Валун'};
const galWave=x=>Math.sin(x/90)*10+Math.cos(x/47)*5;

function galCard(name,sub,desc,media){return`<div class="galc">${media}<div class="galt"><b>${esc(name)}</b>${sub?`<small>${sub}</small>`:''}${desc?`<p>${esc(desc)}</p>`:''}</div></div>`}
function galImg(src){return`<div class="galm"><img src="${src}" alt="" loading="lazy"></div>`}
function galCv(i){return`<div class="galm"><canvas data-gi="${i}" width="320" height="200"></canvas></div>`}

function galRender(){
 $('galtabs').innerHTML=GAL_TABS.map(([k,n])=>`<button data-gt="${k}" class="${GAL.tab===k?'on':''}">${n}</button>`).join('');
 const box=$('galbox');GAL.cards=[];let h='';
 if(GAL.tab==='mon'){
  h=GAL_MON.map((q,i)=>{GAL.cards.push({kind:'mon',q});const mt=MT[q.k];
   const sub=mt?`прочность ${mt.hp} · скорость ${mt.sp} · ${q.w}`:`мирный · ${q.w}`;
   return galCard(q.n||MN[q.k],sub,q.d,galCv(i))}).join('')
 }else if(GAL.tab==='item'){
  const seen=new Set();
  for(const [,n,keys] of SCAT){h+=`<h3 class="galh">${n}</h3>`;for(const k of keys){if(!IT[k]||seen.has(k))continue;seen.add(k);h+=galCard(IT[k].n,'',IT[k].d,galImg(ICONURL[k]))}}
  const rest=Object.keys(IT).filter(k=>!seen.has(k));
  if(rest.length){h+='<h3 class="galh">📦 Прочее и находки</h3>';for(const k of rest)h+=galCard(IT[k].n,'',IT[k].d,galImg(ICONURL[k]))}
 }else if(GAL.tab==='gun'){
  h=Object.entries(TTYPE).map(([k,v],i)=>{GAL.cards.push({kind:'gun',k});return galCard(v.n,v.p?`на верфи: ${v.p} кр`:'стоит на лодке с начала',v.d,galCv(i))}).join('');
  const hand=SCAT.find(q=>q[0]==='arms');if(hand)h+='<h3 class="galh">Ручное оружие</h3>'+hand[2].filter(k=>IT[k]).map(k=>galCard(IT[k].n,'',IT[k].d,galImg(ICONURL[k]))).join('');
 }else if(GAL.tab==='world'){
  h='<h3 class="galh">Биомы</h3>'+Object.entries(BIO).map(([k,b])=>galCard(b.ic+' '+b.n,'',b.d,`<div class="galm wide"><img src="assets/painted/biomes/${k}.webp" alt="" loading="lazy"></div>`)).join('');
  const FIND={wreck:'Можно обыскать — лежат ящики и детали.',pod:'Внутри могут быть выжившие.',mine:'Взрывается от удара. Видна на сонаре.'};
  h+='<h3 class="galh">На дне и сводах</h3>'+Object.entries(GAL_PROPS).filter(([k])=>!FIND[k]).map(([k,n])=>galCard(n,'','',galImg('assets/painted/world-props/'+k+'.webp'))).join('');
  h+='<h3 class="galh">Находки и угрозы в пути</h3>'+Object.keys(FIND).map(k=>galCard(GAL_PROPS[k],'',FIND[k],galImg('assets/painted/world-props/'+k+'.webp'))).join('');
 }else{
  // по назначению; переносная аптечка — это предмет (вкладка «Предметы»), здесь её нет
  const G=[['🧭 Управление и шлюз',['helm','airlock-panel','schematic','intercom','gauge-panel']],['✚ Медицина',['medical-locker','medical-cot','first-aid']],['🍲 Кухня и отдых',['fridge','stove','mess-table','bunk','bookshelf','lamp']],
   ['🤿 Водолаз и воздух',['dive-locker','oxygen-fill','cylinder','air-vent']],['🔧 Мастерская',['fabricator','workbench','tool-rack','charger','battery-cartridge']],['⚡ Электрика',['breaker-plate','relay-plate','toggle-plate']],
   ['💧 Трубы и насосы',['small-pump','straight-pipe','valve-body','valve-wheel','drum']],['🧯 Пожар',['extinguisher-bracket','extinguisher-bottle','hose-reel']]];
  const seen=new Set(['aid-case']);for(const[n,ks]of G){const v=ks.filter(k=>GAL_FIX[k]);if(!v.length)continue;h+=`<h3 class="galh">${n}</h3>`;for(const k of v){seen.add(k);h+=galCard(GAL_FIX[k],'','',galImg('assets/painted/ship-fixtures/'+k+'.webp'))}}
  const rest=Object.keys(GAL_FIX).filter(k=>!seen.has(k));if(rest.length){h+='<h3 class="galh">Прочее</h3>';for(const k of rest)h+=galCard(GAL_FIX[k],'','',galImg('assets/painted/ship-fixtures/'+k+'.webp'))}
 }
 box.innerHTML=h;box.scrollTop=0;
 if(GAL.cards.length&&!GAL.raf){GAL.last=0;GAL.raf=requestAnimationFrame(galFrame)}
}

function galGrabRopes(){
 if(GAL.grab)return GAL.grab;
 const m={x:70,y:80},ropes=Array.from({length:6},(_,k)=>ropeMake(m.x+30,m.y-10+k*4,9,11,1,0));
 return GAL.grab={m,ropes};
}
function galDrawMon(q,g,t){
 g.save();g.translate(160,100);g.scale(q.z,q.z);
 const k=q.k;
 if(k==='crab'){g.translate(0,10/q.z);const x=Math.sin(t*.4)*60;g.translate(-x,0);paintedColossalCrab(x,t,Math.cos(t*.4)>=0?1:-1,xx=>110+galWave(xx),0)}
 else if(k==='spider'){g.translate(0,0);const x=Math.sin(t*.3)*90;g.translate(-x,0);paintedSpiderCrab(x,t,Math.cos(t*.3)>=0?1:-1,xx=>330+galWave(xx),0)}
 else if(k==='crawl'){const x=-30+(t*12)%60;drawCrawl(x,0,0,t,false,0,1,false,true)}
 else if(k==='lurk')paintedLurk({x:0,y:q.y,ang:0,st:'go',bite:.2+Math.sin(t*3)*.15,ph:0},t,false);
 else if(k==='pry'){const m=GAL.pry||(GAL.pry={x:0,y:0,ang:Math.PI,_in:1});m.y=Math.sin(t*1.6)*8;drawPry(m,t,false)}
 else if(k==='grab'){const G=galGrabRopes();g.translate(-55,-80);
  G.ropes.forEach((r,j)=>ropeStep(r,G.m.x+30,G.m.y-10+j*4,{drag:.88,g:0,world:false,hull:false,fx:-.5,wave:{nx:0,ny:1,amp:.7,ph:t*3+j*.7}}));
  paintedGrab(G.m,t,false,0,G.ropes)}
 else if(k==='levi'){const m={t:'levi',x:200,y:0,ang:0,st:'go',bite:0,hp:300,mhp:300,flash:0};
  m.seg=Array.from({length:14},(_,j)=>({x:m.x-(j+1)*30,y:(Math.sin((j+1)*.29-t*2)-Math.sin(-t*2))*(j+1)*2.4}));g.translate(-30,0);drawMon(m,t)}
 else if(k==='jelly'){const m=GAL.jelly||(GAL.jelly={t:'jelly',x:0,y:-17,ph:0,ang:0,_in:1,hp:24,mhp:24,zx:{x:1,y:1}});m.ph=t*2;m.zap=0;drawMon(m,t)}
 else if(k==='mite'){for(let i=0;i<3;i++)drawMon({t:'mite',x:(i-1)*16+Math.sin(t*2+i)*3,y:(i%2)*9-4,ang:0,ph:i*2.1,hp:8,mhp:8},t)}
 else{const m={t:k,x:k==='spine'?22:0,y:q.y,ang:0,ph:0,st:'go',bite:0,hp:30,mhp:30};
  if(k==='spine')m.seg=Array.from({length:6},(_,j)=>({x:m.x-(j+1)*10,y:q.y+Math.sin(j*.57-t*4)*(j+1)*1.6}));drawMon(m,t)}
 g.restore();
}
function galDrawGun(k,g,t){
 g.save();g.translate(115,100);g.scale(2.3,2.3);
 g.fillStyle='#32464c';g.fillRect(-36,-36,27,72);g.fillStyle='#71858a';g.fillRect(-13,-36,4,72);
 const tu={...TURP[2],type:k,lx:0,ly:0,c:0,hw:1.2,man:true,a:Math.sin(t*.8)*.6,ch:(Math.sin(t*1.3)+1)/2};
 drawTurret(tu,t);g.restore();
}
function galFrame(now){
 GAL.raf=0;
 if($('mres').hidden||$('menu').hidden||!GAL.cards.length)return;
 const dt=GAL.last?Math.min(.05,(now-GAL.last)/1000):0;GAL.last=now;GAL.t+=dt;
 const oX=X,oS=typeof S==='undefined'?undefined:S,oD=MDEAD;
 try{
  S={sub:{x:-10,y:7,p:0,vx:0,vy:0}};MDEAD=false;
  for(const cv of $('galbox').querySelectorAll('canvas[data-gi]')){
   const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;
   const c=GAL.cards[+cv.dataset.gi],g=cv.getContext('2d');X=g;
   g.setTransform(1,0,0,1,0,0);const bg=g.createRadialGradient(160,90,8,160,90,240);bg.addColorStop(0,'#24444f');bg.addColorStop(1,'#0b1922');g.fillStyle=bg;g.fillRect(0,0,320,200);
   try{c.kind==='mon'?galDrawMon(c.q,g,GAL.t):galDrawGun(c.k,g,GAL.t)}catch(e){g.setTransform(1,0,0,1,0,0);g.fillStyle='#8aa';g.font='14px sans-serif';g.fillText('модель загружается…',90,105)}
  }
 }finally{X=oX;S=oS;MDEAD=oD}
 GAL.raf=requestAnimationFrame(galFrame);
}

(function(){
 const ms=document.createElement('div');ms.className='mscreen wide';ms.id='mres';ms.hidden=true;
 ms.innerHTML='<div class="mhead"><button class="mbtn sm" id="back4">← Назад</button><h2>Ресурсы игры</h2></div><div class="galtabs" id="galtabs"></div><div class="galbox" id="galbox"></div>';
 const ho=$('mhow');ho.parentNode.insertBefore(ms,ho.nextSibling);
 const b=document.createElement('button');b.className='mbtn';b.id='resb';b.textContent='📖 Ресурсы игры';$('howb').parentNode.insertBefore(b,$('howb').nextSibling);
 b.addEventListener('click',()=>{mscreen('mres');galRender()});
 $('back4').addEventListener('click',()=>mscreen('mhome'));
 $('galtabs').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;GAL.tab=t.dataset.gt;galRender()});
})();
