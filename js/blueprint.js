// Навигация чертежа и проверка цепей. Камера, фильтр и имитация отказа остаются в PE.
function peNavigator(){
 const canvas=$('planc');
 if(!$('peNav')){
  ($('planwrap')||canvas).insertAdjacentHTML('beforebegin','<nav id="peNav"></nav><canvas id="peMini"></canvas><dialog id="peSheet"></dialog>');
  $('peNav').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const k=b.dataset.view;
   if(k==='check')return shipChecklist();
   if(k==='list')return peDirectory();
   if(k==='test')return pePanel(PE.cut??0);
   if(k==='clean'){PE.clean=!PE.clean;peNavUpdate();return}
   if(k==='fit')peFit();else peFocus((GW+1)*T*(+k+.5)/3,GH*T/2,(GW+1)*T*.36,GH*T);
  };
  $('peMini').onclick=e=>{
   const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*(GW+1)*T,y=(e.clientY-b.top)/b.height*GH*T;
   const i=roomAt(x,y);if(i>=0)peRoomFocus(i);else peFocus(x,y,12*T,8*T)
  };
  $('peSheet').onclick=peSheetClick;
 }
 peNavUpdate();planResize();peFit();
 // На узком экране показываем корму в рабочем масштабе и оставляем весь план над ней.
 if($('peMini').clientHeight&&canvas.clientWidth<480)peFocus(PE.D.shape?(PE.rooms[0]?.cx??GW*T/2):10*T,GH*T/2,21*T,GH*T)
}
function peNavUpdate(){
 const nav=$('peNav');if(!nav)return;
 const sig=[PE.tool,PE.rooms.length,PE.cut,PE.clean,PE.D.bx.length].join('/');
 if(PE.navSig===sig)return;PE.navSig=sig;
 const wire=PE.tool==='wire',items=[['fit','Вся лодка'],[0,'Корма'],[1,'Центр'],[2,'Нос'],['list','Отсеки · '+PE.rooms.length]];
 if(wire&&peBoxes().length)items.push(['test',PE.cut!=null?'Отказ · '+peBoxes()[PE.cut]?.n:'Проверка сети']);
 else if(PE.D.shape&&PE.grp==='rooms')items.push(['check','К рейсу']);
 else items.push(['clean',PE.clean?'С мебелью':'Без мебели']);
 nav.innerHTML=items.map(([k,n])=>'<button data-view="'+k+'" class="'+(k==='test'&&PE.cut!=null?'danger':'')+'">'+n+'</button>').join('')
}
function peFocus(cx,cy,w,h){
 const c=$('planc'),v=PE.vw;
 v.z=clamp(Math.min((c.width-16*PE.k)/w,(c.height-16*PE.k)/h),v.z0,Math.max(3*PE.k,5*v.z0));
 v.cx=cx;v.cy=cy;peScale()
}
function peRoomFocus(i){
 const r=PE.rooms[i];if(!r)return;
 peFocus((r.L+r.R)/2,(r.top+r.floor)/2,(r.wd+2)*T,(r.ht+2)*T);
 if(PE.tool==='wall'){PE.sel=i;peCatUI()}
 peMsg(r.n+' · '+r.wd+' × '+r.ht+' блоков')
}
function peOverview(){
 const c=$('peMini');if(!c||!c.clientHeight)return;
 const v=peV(),a=$('planc'),key=[PE.ver,v.z,v.ox,v.oy,a.width,a.height,PE.sel,PE.tool].join('/');
 if(PE.miniKey===key)return;PE.miniKey=key;
 c.width=(GW+1)*T;c.height=GH*T;const g=c.getContext('2d');
 g.drawImage(peArmor(),0,0,c.width,c.height);
 for(const [i,r] of PE.rooms.entries()){
  g.fillStyle=i===PE.sel?'#f4ba60':r.bal?'#28506b':r.user?'#36998e':'#426271';
  g.fillRect(r.L+2,r.top+2,r.wd*T-4,r.ht*T-4)
 }
 const x=Math.max(3,-v.ox/v.z),y=Math.max(3,-v.oy/v.z),w=Math.min(c.width-3,(a.width-v.ox)/v.z)-x,h=Math.min(c.height-3,(a.height-v.oy)/v.z)-y;
 if(w>0&&h>0){g.fillStyle='#68ffd02a';g.fillRect(x,y,w,h);g.lineWidth=7;g.strokeStyle='#8dffda';g.strokeRect(x,y,w,h)}
}
function peDialog(title,html){
 const d=$('peSheet');PE.keys.clear();
 d.innerHTML='<header><strong>'+esc(title)+'</strong><button data-close>Закрыть</button></header><section>'+html+'</section>';
 if(!d.open)d.showModal()
}
function peDirectory(){
 const sorted=PE.rooms.map((r,i)=>({r,i})).sort((a,b)=>a.r.top-b.r.top||a.r.L-b.r.L);
 peDialog('Перейти в отсек','<div class="peRooms">'+sorted.map(({r,i})=>'<button data-room="'+i+'">'+esc(r.n)+'<small>'+r.wd+' × '+r.ht+' · '+PE.pos.filter(p=>p.r===i).length+' приб.</small></button>').join('')+'</div>')
}
function peCircuitTabs(){
 const C=PEBC();
 return '<button data-all class="'+(!PE.wf?.size?'on':'')+'">Все</button>'+peBoxes().map((b,i)=>
 '<button data-circuit="'+i+'" style="--phase:'+C[i%C.length]+'" class="'+(peLost(i)?'danger':'')+'">'+b.n+'</button>').join('')
}
function peCircuitClick(d){
 if(d.all!=null){PE.wf=null;PE.cut=null;PE.wsel=null;peCatUI();peMsg('Все цепи · проверка отключения завершена')}
 else if(d.circuit!=null)pePanel(+d.circuit);
 else if(d.control){if(!peNavSock()||!PE.devs.some(q=>q.k===d.control))peMsg('Нужны штурвал и прибор',1);else peSetCl(d.control,!peCl(d.control));peCatUI()}
 else return false;
 return true
}
function peLost(i){
 if(PE.cut==null)return false;
 for(let n=0;i>=0&&n<=PE.D.bx.length+S.boxes.length;n++,i=peFeed(i))if(i===PE.cut)return true;
 return false
}
function peSignalPath(g,a,b,lane){
 const y=Math.min(a[1],b[1])-13-lane*4;
 g.moveTo(...a);g.lineTo(a[0],y);g.lineTo(b[0],y);g.lineTo(...b)
}
function peRuns(g,t,drag,onlyTrays=false){
 const boxes=peBoxes(),colors=PEBC(),rc={},R=peReac(),ri=PE.devs.findIndex(d=>d.k==='reactor');
 if(PE.trayRoutes?.dc!==PE.D.dc||PE.trayRoutes.rooms!==PE.rooms)
  PE.trayRoutes={dc:PE.D.dc,rooms:PE.rooms,net:trayNetwork(PE.D,PE.rooms,PE.doors),mask:wireRoomMask(PE.rooms),paths:new Map()};
 const {net,paths}=PE.trayRoutes;
 function trace(a,r,b,s,h,color,main,off,selected,route){
  const points=route||wirePath(...a,r,...b,s,h,()=>{
   const sh=Math.abs(b[0]-LX)<Math.abs(b[0]-LX2)?LX:LX2;
   rc[sh]=(rc[sh]||0)+1;return sh+12+rc[sh]*3.2
  },PE.rooms);
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
  const w=selected?4:main?3:2;
  g.strokeStyle='#061018';g.lineWidth=w+1.6;g.stroke();
  g.strokeStyle=off?'#ff7064':color;g.lineWidth=w;
  if(main||off){g.setLineDash(off?[4,6]:[10,5]);g.lineDashOffset=off?0:-t*16}
  g.stroke();g.setLineDash([])
 }
 g.save();g.clip(PE.trayRoutes.mask);g.lineJoin='round';
 boxes.forEach((b,i)=>{
  const p=peBoxXY(b),f=peFeed(i),src=boxes[f],q=src?peBoxXY(src):R;
  if(!p||PE.wf?.has(i))return;
  const off=peLost(i),color=colors[i%colors.length];
  if(!onlyTrays&&!PE.wl?.feed&&q&&!(PE.drag?.t==='feed'&&PE.drag.b===i&&PE.drag.mv))
   trace([q[0]+(src?8:20-i*3),q[1]],src?src.r:PE.pos[ri].r,[p[0]+5,p[1]-10],b.r,4+i*2.8,color,true,off);
  let lane=0;
  PE.devs.forEach((d,j)=>{
   if(peBox(d)!==i||drag?.i===j&&drag.mv)return;
   const s=peSock(j);if(!s)return;
   const pose=peDevicePose(j),r=PE.rooms[pose.r],box={px:p[0],py:p[1]},from=branchStart(box,s);
   const tray=net.has(b.r)&&net.has(pose.r),key=[b.r,pose.r,...from,...s].join(',');
   if(tray&&!paths.has(key))paths.set(key,trayRoute(net,b.r,pose.r,from,s));
   const covered=tray&&paths.get(key);
   const bridge=pose.r===b.r&&PE.devs.some((v,k)=>v.k==='nav'&&PE.pos[k].r===pose.r)&&consoleCablePort(pose,r);
   if(onlyTrays?covered:!PE.wl?.dev)trace([p[0]-6+lane*3,p[1]],b.r,s,pose.r,22+lane*2.8,color,false,off,PE.wsel===j,
    covered||(bridge&&bridgeBranch(box,s,r,lane)));
   lane++
  })
 });
 g.restore()
}
function pePanelMark(g,b,i,x,y){
 const C=PEBC(),off=peLost(i),s=clamp(10*PE.k/PE.vw.z,10,22);
 g.save();g.fillStyle=off?'#ff7064':C[i%C.length];g.strokeStyle='#07131b';g.lineWidth=2;
 g.beginPath();g.roundRect(x-s,y-s,s*2,s*2,4);g.fill();g.stroke();
 g.fillStyle='#06111a';g.font='900 '+s*1.35+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(b.n.replace('Щит ',''),x,y+1);
 if(off){g.beginPath();g.moveTo(x-s,y+s);g.lineTo(x+s,y-s);g.stroke()}g.restore()
}
function pePanel(i){
 const boxes=peBoxes(),b=boxes[i];if(!b)return;
 const keys=wireKeys(PE.devs),ids=PE.devs.map((_,j)=>j).filter(j=>peBox(PE.devs[j])===i);
 const lights=PE.rooms.filter(r=>r.box===i&&!r.bal).length*1.5;
 const peak=ids.reduce((a,j)=>a+lineRating(PE.devs[j]),lights),cap=panelRating(peak);
 const tabs=boxes.map((q,j)=>'<button data-panel="'+j+'" class="'+(i===j?'active':'')+'">'+q.n+'</button>').join('');
 const options=(sel,feed)=>boxes.map((q,j)=>'<option value="'+j+'" '+(sel===j?'selected':'')+(feed&&(i===j||!feedOk({...PE.D.bf,[i]:j},boxes.length))?' disabled':'')+'>'+q.n+'</option>').join('');
 const lines=ids.map(j=>{
  const d=PE.devs[j],r=PE.rooms[PE.pos[j].r],rule=PE.D.rel[keys[j]];
  const mode=rule?relayLabel({md:rule[0],second:rule[1],or:rule[2]}):'Реле';
  return '<div class="peLine"><input type="checkbox" aria-label="Включить в расчёт" checked data-demand="'+lineRating(d)+'"><button data-line="'+j+'">'+esc(DN[d.k]||d.k)+' · '+lineRating(d)+'<small>'+esc(r?.n||'')+'</small></button><select aria-label="Питание прибора" data-patch="'+j+'">'+options(i,false)+'</select><button data-relay="'+j+'" class="'+(rule?'active':'')+'">'+mode+'</button></div>'
 }).join('');
 const affected=boxes.filter((q,j)=>peLost(j)).map(q=>q.n).join(', ');
 peDialog(b.n+' · '+(PE.rooms[b.r]?.n||''),'<div class="peTabs">'+tabs+'</div>'+
 '<div class="peTabs"><label>Ввод <select id="peInput"><option value="-1">Реактор</option>'+options(peFeed(i),true)+'</select></label><button data-isolate="'+i+'">Только эта ветвь</button><button class="danger" data-cut="'+i+'">'+(PE.cut!=null?'Вернуть питание':'Проверить отказ')+'</button></div>'+
 (affected?'<p class="danger">Тест · без питания — '+affected+'</p>':'')+
 '<p id="peWatts"></p><div class="peMeter"><div id="peFill"></div></div>'+
 '<small>Тест нагрузки · отметь работающие приборы. Свет — '+lights.toFixed(1)+'.</small>'+lines+
 '<small>Расчёт по местным линиям при пиковой мощности. Галочки действуют только в этом окне. Нажми на прибор для перехода к нему.</small>');
 function measure(){
  const load=Array.from($('peSheet').querySelectorAll('[data-demand]:checked')).reduce((a,q)=>a+Number(q.dataset.demand),lights);
  $('peWatts').innerHTML='Нагрузка <b>'+load.toFixed(1)+'</b> / предел '+cap.toFixed(1)+(load>cap?' · <b class="danger">перегрузка +'+(load-cap).toFixed(1)+'</b>':' · запас '+(cap-load).toFixed(1));
  $('peFill').style.width=Math.min(100,load/cap*100)+'%';
  $('peFill').style.background=load>cap?'#ffac65':'#59dac4'
 }
 measure();
 $('peSheet').onchange=e=>{
  if(e.target.dataset.demand!=null)return measure();
  const v=+e.target.value;
  if(e.target.id==='peInput')peSetFeed(i,v);
  else if(e.target.dataset.patch!=null)peLink(+e.target.dataset.patch,v);
  else return;
  PE.wf=null;peRecord();peCatUI();pePanel(i)
 }
}
function peRelay(j){
 const d=PE.devs[j],r=PE.D.rel[wireKeys(PE.devs)[j]]||[d.k==='pump'?'w':d.k==='o2'?'o':'p'];
 const modes=k=>RELM.map(([id,,label])=>'<option value="'+id+'" '+(id===k?'selected':'')+'>'+label+'</option>').join('');
 peDialog('Реле · '+(DN[d.k]||d.k),'<p>После установки реле линия включится при выполнении условия. Датчики следят за отсеком прибора или зоной насоса.</p>'+
 '<div class="peTabs"><select aria-label="Датчик 1" id="peFirst">'+modes(r[0])+'</select><select id="peOp" aria-label="Логика"><option>И</option><option '+(r[2]?'selected':'')+'>ИЛИ</option></select><select aria-label="Датчик 2" id="peSecond"><option value="">Без второго датчика</option>'+modes(r[1])+'</select></div>'+
 '<p>Вода — включение выше 8%, сброс ниже 2%. Кислород — включение ниже 70%, сброс выше 90%.</p>'+
 '<div class="peTabs"><button class="active" data-apply="'+j+'">Записать</button><button data-default="'+j+'">По умолчанию</button><button data-panel="'+peBox(d)+'">Назад</button></div>');
 $('peSheet').onchange=null
}
function peSheetClick(e){
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,s=$('peSheet');
 if(d.panel!=null)return pePanel(+d.panel);
 if(d.relay!=null)return peRelay(+d.relay);
 if(d.apply!=null||d.default!=null){
  const j=+(d.apply??d.default),key=wireKeys(PE.devs)[j];
  if(d.apply!=null)PE.D.rel[key]=[$('peFirst').value,$('peSecond').value,$('peOp').selectedIndex];
  else delete PE.D.rel[key];
  peRecord();return pePanel(peBox(PE.devs[j]))
 }
 s.close();
 if(d.build){peTool(d.build);if(d.build==='buyc')PE.buy='lockc';if(d.build==='buy')PE.buy='rack';peCatUI();return}
 if(d.room!=null)peRoomFocus(+d.room);
 if(d.line!=null){const j=+d.line;peRoomFocus(PE.pos[j].r);PE.wsel=j;peMsg('Выбран прибор · нажми на щит для подключения')}
 if(d.isolate!=null){
  PE.cut=null;PE.wsel=null;PE.wf=new Set(peBoxes().map((_,i)=>i).filter(i=>i!==+d.isolate));
  peMsg('Показана одна ветвь. «Все» вернёт полную схему.');peCatUI()
 }
 if(d.cut!=null){
  PE.wf=null;PE.wsel=null;PE.cut=PE.cut==null?+d.cut:null;
  const count=PE.devs.filter(q=>peLost(peBox(q))).length;
  peMsg(PE.cut==null?'Проверка завершена':'Тест · без питания щитов '+peBoxes().filter((q,i)=>peLost(i)).length+', приборов '+count+'. «Все» — сброс',PE.cut!=null);peCatUI()
 }
}
