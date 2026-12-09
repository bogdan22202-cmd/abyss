'use strict';
/* ===== мир: биомы, пещеры, карта маршрутов, станции ===== */
const BIO={
 shelf:{amb:.7,n:'Шельф',d:'Светлее, водоросли и кораллы. Мелкие твари.',rock:['#1d3e46','#05141a'],edge:'#3f7a80',bg:['#06252c','#0a2e36'],sky:[18,60,70],mon:{spine:3,dart:2,jelly:1,crawl:1},dg:0,ic:'🌿'},
 ice:{amb:.76,n:'Ледяные каньоны',d:'Лёд и кристаллы. Вода обжигает холодом водолазов, много буравчиков.',rock:['#5a7888','#0f1e28'],edge:'#b8e0f0',bg:['#0e2834','#14323e'],sky:[30,60,80],mon:{spine:2,crawl:3,dart:1},dg:.15,ic:'❄'},
 vent:{amb:.84,n:'Вулканические жерла',d:'Горячие гейзеры толкают лодку и обжигают водолазов. Стаи иглорыбов.',rock:['#3a2420','#0c0604'],edge:'#c8502a',bg:['#1a0e0c','#24120e'],sky:[40,18,12],mon:{dart:3,crawl:2,spine:1},dg:.25,ic:'🌋'},
 glow:{amb:.84,n:'Светящийся лес',d:'Биолюминесценция и тучи медуз-разрядниц — береги электрощиты.',rock:['#2e1e44','#0a0614'],edge:'#9a6ad8',bg:['#140c22','#1c1030'],sky:[30,16,50],mon:{jelly:4,spine:1,dart:1},dg:.2,ic:'🍄'},
 abyss:{amb:.96,n:'Бездна',d:'Темнота и давление: корпус трещит сам. Крупные хищники.',rock:['#141a1e','#020304'],edge:'#2e3e44',bg:['#03070a','#060c10'],sky:[4,8,12],mon:{dart:2,spine:2,crawl:2,levi:.6},dg:.45,ic:'🕳'}};
const BKEYS=Object.keys(BIO);
const STYPE={trade:{n:'Торговая станция',ic:'🛒',d:'Полный магазин, скупка ценностей.'},yard:{n:'Верфь',ic:'⚙',d:'Улучшения лодки.'},hosp:{n:'Госпиталь',ic:'✚',d:'Дешёвые медикаменты и найм.'},mine:{n:'Шахтёрская станция',ic:'⛏',d:'Дешёвые стержни, провод, снаряды.'},sci:{n:'Научная станция',ic:'🔬',d:'Дорого покупает артефакты.'}};
let RUN=null;
const EVN={mines:'💣 минное поле',rockfall:'🪨 обвалы',current:'🌊 течение',distress:'🆘 сигнал бедствия',wreck:'⚓ обломки судов'};
const wpick=o=>{let s=0;for(const k in o)s+=o[k];let r=Math.random()*s;for(const k in o){r-=o[k];if(r<=0)return k}return Object.keys(o)[0]};
function biomeAt(x){if(!RUN||!S)return BIO.shelf;const L=S.L,b=RUN.b;return BIO[x<L*.5?b[0]:b[1]]}
function biomeKeyAt(x){if(!RUN||!S)return'shelf';return x<S.L*.5?RUN.b[0]:RUN.b[1]}
/* --- генерация пещеры кусками --- */
function genCave(L,run){const C=[],F=[],N=Math.ceil((L+5000)/100)+1;let c=0,h=420;const pts=[];let x=-2000;
 while(x<L+3500){const bk=run&&x>L*.5?run.b[1]:run?run.b[0]:'shelf';const lv=Math.min(8,(typeof lvl!=='undefined'&&lvl)||1),w={bend:.8+lv*.25,tunnel:4,hall:bk==='abyss'||bk==='glow'?3:1.5,narrow:bk==='ice'?3:1.2,shaft:bk==='vent'?2.5:1}; const t=x<600?'tunnel':wpick(w);
  const len=t==='bend'?rnd(2700,3600):t==='hall'?rnd(1400,2400):t==='narrow'?rnd(900,1500):rnd(1200,2200);
  let tc=c,th;const amp=220+lv*20;if(t==='shaft')tc=c+(Math.random()<.5?-1:1)*rnd(400,700);else if(t==='bend')tc=c+(Math.random()<.5?-1:1)*rnd(350,480+lv*25);else tc=c+rnd(-amp,amp);if(t!=='tunnel'||x>600)tc=clamp(tc,-1800-lv*150,1800+lv*150);
  th=t==='bend'?rnd(650,770):t==='hall'?rnd(750,930):t==='narrow'?rnd(380,410):rnd(450,570);pts.push({x,t,c:tc,h:th,len});c=tc;h=th;x+=len}
 const at=xx=>{let i=0;while(i<pts.length-1&&pts[i+1].x<=xx)i++;const a=pts[i],b=pts[Math.min(i+1,pts.length-1)];const f=b===a?0:clamp((xx-a.x)/(b.x-a.x),0,1),s=(1-Math.cos(f*Math.PI))/2;return[a.c+(b.c-a.c)*s,a.h+(b.h-a.h)*s]};
 const p=[rnd(0,6),rnd(0,6),rnd(0,6)];
 for(let i=0;i<N;i++){const xx=i*100-2000,[cc,hh]=at(xx);const n=Math.sin(xx/530+p[0])*90+Math.sin(xx/233+p[1])*35,m=Math.sin(xx/410+p[2])*70;C.push(cc-hh+n);F.push(cc+hh+m)}
 for(let k=0;k<L/700;k++){const i=rnd(35,(L+2000)/100)|0,top=Math.random()<.5,a=rnd(90,240),w=rnd(1.5,4);for(let j=-8;j<=8;j++){const q=i+j;if(q<0||q>=C.length)continue;const e=a*Math.exp(-(j*j)/(w*w));if(top)C[q]+=e;else F[q]-=e}}
 for(let i=0;i<C.length;i++){if(F[i]-C[i]<760){const m=(F[i]+C[i])/2;C[i]=m-380;F[i]=m+380}}caveFit(C,F,GH*T+190,9);
 const ter={C,F,chunks:pts};return ter}
function worldFeatures(){S.vents=[];S.wrecks=[];const L=S.L;
 for(let x=2200;x<L-1500;x+=rnd(900,1800)){if(biomeKeyAt(x)==='vent')S.vents.push({x,y:tAt(S.ter.F,x)})}
 const EV=(RUN&&RUN.ev)||[];S.mines=[];S.rocks=[];S.falls=[];S.currents=[];S.pod=null;S.samples=[];
 const nw=(EV.includes('wreck')?2:0)+(Math.random()<.45?1:0);for(let k=0;k<nw;k++){const x=rnd(L*.2,L*.85);const loot=[mk('valu')];for(let q=0;q<2;q++)loot.push(mk(pick(['med','band','tank','fuel','wire','ammo','spear','rod','plasma','suture','mask'])));if(Math.random()<.5)loot.push(mk('valu'));S.wrecks.push({x,y:tAt(S.ter.F,x)-8,loot,taken:false,a:rnd(-.25,.25)})}
 if(EV.includes('mines')){const mx=rnd(L*.3,L*.65);for(let k=0;k<9;k++){const x=mx+rnd(-500,500),c=tAt(S.ter.C,x),f=tAt(S.ter.F,x);S.mines.push({x,y:rnd(c+60,f-60),fy:f,ph:rnd(0,6),hp:15})}}
 if(EV.includes('rockfall')){const x=rnd(L*.25,L*.75);S.falls.push({x0:x,x1:x+700,t:0})}
 if(EV.includes('current')){const x=rnd(L*.2,L*.7);S.currents.push({x0:x,x1:x+1600,dir:Math.random()<.55?-1:1})}
 if(EV.includes('distress')){const x=rnd(L*.3,L*.8),c=tAt(S.ter.C,x),f=tAt(S.ter.F,x);S.pod={x,y:rnd(c+120,f-120),got:false}}
 if(RUN&&(RUN.b[0]==='ice'||RUN.b[1]==='ice')&&SAVE&&qStep()&&qStep().t==='samples'){for(let x=1500;x<L-500;x+=rnd(500,900))if(biomeKeyAt(x)==='ice')S.samples.push({x,y:tAt(S.ter.F,x)-10,got:false})}
 if(SAVE&&qStep()&&qStep().t==='bbox'){const x=rnd(L*.4,L*.85);S.wrecks.push({x,y:tAt(S.ter.F,x)-8,loot:[mk('bbox'),mk('valu')],taken:false,a:rnd(-.2,.2),quest:1})}
 S.presT=25}
function worldTick(dt){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;
 for(const v of S.vents){const top=v.y-650;if(Math.abs(cx-v.x)<HB.hx*.8&&cy>top&&cy<v.y){sub.vy-=55*dt;if(Math.random()<dt*.5)toast('Горячий гейзер толкает лодку вверх!','vent')}
  if(Math.random()<dt*8)S.pw.push({x:v.x+rnd(-20,20),y:v.y-rnd(0,20),vx:rnd(-10,10),vy:-rnd(80,160),l:3,c:'rgba(255,200,150,.5)',s:rnd(2,4),bub:1});
  for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(Math.abs(wx-v.x)<70&&wy>v.y-650&&wy<v.y)hurt(c,6*dt,{burn:10*dt,all:1})}}
 for(const w of S.wrecks){if(w.taken)continue;for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-w.x,wy-w.y)<80){let n=0;w.loot=w.loot.filter(it=>{if(give(c,it)){n++;return false}return true});if(n){toast((c.bot?c.name:'Ты')+': добыча с обломков ('+n+')');if(SAVE&&!w.logd&&Math.random()<.65){w.logd=1;const fr=LOGS.map((_,i)=>i).filter(i=>!SAVE.logs.includes(i));if(fr.length){const li=pick(fr);SAVE.logs.push(li);store();toast('📖 Найден журнал: «'+LOGS[li][0]+'»')}}}if(!w.loot.length)w.taken=true;else toast('Инвентарь полон — часть добычи осталась','wrf');invDirty=1;break}}}
 for(const m of S.mines){if(m.dead)continue;m.ph+=dt;const[lx,ly]=W2L(m.x,m.y);let boom=sdSub(lx,ly)<16;for(const s of S.shots)if(s.l>0&&hyp(s.x-m.x,s.y-m.y)<16){s.l=0;m.hp-=s.dmg}if(m.hp<=0)boom=true;
  if(boom){m.dead=true;burst(S.pw,m.x,m.y,'#ffb050',50,260);burst(S.pw,m.x,m.y,'#fff',20,160);sfx('boom',1);shake=.8;if(sdSub(lx,ly)<160){const hs=S.hull.slice().sort((a,b)=>hyp(lx-(a.x+.5)*T,ly-(a.y+.5)*T)-hyp(lx-(b.x+.5)*T,ly-(b.y+.5)*T)).slice(0,4);hs.forEach(h=>dmgTile(h,28));toast('Взрыв мины у корпуса!')}}}
 for(const f of S.falls){if(cx>f.x0-200&&cx<f.x1+200){f.t-=dt;if(f.t<=0){f.t=rnd(.4,.9);const x=cx+rnd(-HB.hx,HB.hx)+sub.vx*.6;S.rocks.push({x,y:tAt(S.ter.C,x)+10,vx:0,vy:0,r:rnd(8,16),a:0});if(!f.warn){f.warn=1;toast('Обвал! Камни падают с потолка!');shake=.4;sfx('rock')}}}}
 for(const r of S.rocks){r.vy+=420*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=dt*3;const[lx,ly]=W2L(r.x,r.y);if(sdSub(lx,ly)<r.r){r.dead=1;const h=nearHullL(lx,ly);dmgTile(h,r.r*.9);burst(S.pw,r.x,r.y,'#8a8070',10,120)}else if(r.y>tAt(S.ter.F,r.x))r.dead=1}S.rocks=S.rocks.filter(r=>!r.dead);
 for(const c of S.currents)if(cx>c.x0&&cx<c.x1){sub.vx+=c.dir*14*dt;if(c.dir<0&&sub.auto)sub.thr=Math.max(sub.thr,.95);if(!c.warn){c.warn=1;toast(c.dir<0?'Встречное течение — тяга нужна сильнее':'Попутное течение подгоняет лодку')}if(Math.random()<dt*20){const y=cy+rnd(-400,400);S.pw.push({x:cx+rnd(-600,600),y,vx:c.dir*rnd(150,260),vy:0,l:1.2,c:'rgba(180,230,240,.35)',s:2})}}
 if(S.pod&&!S.pod.got&&hyp(S.pod.x-cx,S.pod.y-cy)<HB.hx+120){S.pod.got=true;toast('Спасательная капсула подобрана! Выжившие на борту');sfx('pup')}
 for(const s of S.samples){if(s.got)continue;for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-s.x,wy-s.y)<60&&give(c,mk('sample'))){s.got=true;toast((c.bot?c.name:'Ты')+': образец кристалла собран');invDirty=1;break}}}
 const bk=biomeKeyAt(cx);if(bk==='ice')for(const c of S.crew)if(c.out&&!c.dead)c.aff.cold=Math.min(100,c.aff.cold+2.5*dt);
 if(bk==='abyss'){S.presT-=dt;if(S.presT<=0){S.presT=rnd(18,30);if(UP('hull')<2){const h=pick(S.hull);dmgTile(h,7);toast('Давление глубины давит на корпус','press')}}}}
function worldMarkers(){const L=[];for(const w of S.wrecks||[])if(!w.taken)L.push({x:w.x,y:w.y,c:w.quest?'#ff8a3a':'#e0a940',lab:w.quest?'чёрный ящик':'обломки'});if(S.pod&&!S.pod.got)L.push({x:S.pod.x,y:S.pod.y,c:'#ff4060',lab:'SOS'});for(const s of S.samples||[])if(!s.got)L.push({x:s.x,y:s.y,c:'#9ae0ff',lab:'образец'});if(S.t-S.sub.ping<6)for(const m of S.mines||[])if(!m.dead)L.push({x:m.x,y:m.y,c:'#ff3030',lab:''});return L}
function drawWorldFeat(t){
 for(const m of S.mines||[]){if(m.dead)continue;X.strokeStyle='#3a3a30';X.lineWidth=1.5;X.beginPath();X.moveTo(m.x,m.y+12);X.lineTo(m.x+Math.sin(m.ph)*4,m.fy);X.stroke();X.fillStyle=lg(m.x-10,m.y-10,m.x+10,m.y+10,'#6a6a58','#24241c');X.beginPath();X.arc(m.x,m.y,11,0,7);X.fill();X.strokeStyle='#0b1215';X.stroke();
  X.strokeStyle='#4a4a3a';X.lineWidth=2.5;for(let k=0;k<8;k++){const a=k*.785;X.beginPath();X.moveTo(m.x+Math.cos(a)*10,m.y+Math.sin(a)*10);X.lineTo(m.x+Math.cos(a)*16,m.y+Math.sin(a)*16);X.stroke()}X.fillStyle=Math.sin(m.ph*4)>0?'#ff3030':'#401010';X.beginPath();X.arc(m.x,m.y-4,2.5,0,7);X.fill()}
 for(const r of S.rocks||[]){X.save();X.translate(r.x,r.y);X.rotate(r.a);X.fillStyle='#5a5246';X.beginPath();for(let k=0;k<6;k++){const a=k*1.05,q=r.r*(.7+srnd(k+r.r)*.4);k?X.lineTo(Math.cos(a)*q,Math.sin(a)*q):X.moveTo(Math.cos(a)*q,Math.sin(a)*q)}X.closePath();X.fill();X.strokeStyle='#2a2620';X.stroke();X.restore()}
 if(S.pod&&!S.pod.got){const p=S.pod;X.save();X.translate(p.x,p.y+Math.sin(t)*4);X.fillStyle=lg(0,-14,0,14,'#e8e0c8','#9a8a6a');X.beginPath();X.ellipse(0,0,26,14,0,0,7);X.fill();X.strokeStyle='#0b1215';X.lineWidth=2;X.stroke();X.fillStyle='#14323c';X.beginPath();X.arc(10,-2,5,0,7);X.fill();X.fillStyle=Math.sin(t*6)>0?'#ff4060':'#401018';X.shadowColor='#ff4060';X.shadowBlur=Math.sin(t*6)>0?16:0;X.beginPath();X.arc(-6,-14,3.5,0,7);X.fill();X.shadowBlur=0;X.fillStyle='#c33';X.font='700 8px Inter';X.fillText('SOS',-14,4);X.restore()}
 for(const s of S.samples||[]){if(s.got)continue;X.save();X.translate(s.x,s.y);X.drawImage(ICON.sample,-12,-24,24,24);X.restore()}
 for(const c of S.currents||[]){if(Math.abs(cam.x-(c.x0+c.x1)/2)>2500)continue}for(const v of S.vents||[]){const g=X.createLinearGradient(0,v.y,0,v.y-500);g.addColorStop(0,'rgba(255,140,60,.25)');g.addColorStop(1,'rgba(255,140,60,0)');X.fillStyle=g;X.fillRect(v.x-60,v.y-500,120,500);
  X.fillStyle='#2a1410';X.beginPath();X.moveTo(v.x-40,v.y+6);X.lineTo(v.x-12,v.y-26);X.lineTo(v.x+12,v.y-26);X.lineTo(v.x+40,v.y+6);X.fill();X.fillStyle='#ff8a3a';X.shadowColor='#ff8a3a';X.shadowBlur=14;X.fillRect(v.x-8,v.y-28,16,4);X.shadowBlur=0}
 for(const w of S.wrecks||[]){X.save();X.translate(w.x,w.y);X.rotate(w.a);X.fillStyle=lg(0,-40,0,0,'#4a4a3e','#1e1e18');X.beginPath();X.moveTo(-90,0);X.lineTo(-70,-36);X.lineTo(60,-36);X.lineTo(95,0);X.closePath();X.fill();X.strokeStyle='#0b1215';X.lineWidth=2;X.stroke();
  X.fillStyle='rgba(120,60,20,.5)';for(let k=0;k<8;k++)X.fillRect(-60+k*16,-34,3,30);X.fillStyle='#14191b';X.beginPath();X.arc(-20,-18,6,0,7);X.arc(10,-18,6,0,7);X.fill();X.fillStyle='#3a3a30';X.fillRect(20,-60,8,26);
  if(!w.taken){X.fillStyle='#a8803a';X.fillRect(36,-14,20,14);X.strokeStyle='#4a3010';X.strokeRect(36,-14,20,14);X.fillStyle=`rgba(255,220,120,${.5+.4*Math.sin(t*3)})`;X.beginPath();X.arc(46,-18,3,0,7);X.fill()}X.restore()}}
/* --- карта мира --- */
function nodeName(){const A=['Глубь','Риф','Колония','Шахта','Маяк','Купол','Застава','Кратер','Пост','Причал','Ковчег','Узел'],B=['Скорби','Ирида','Тихая','Хадаль','Вега','Мрак','Лиры','Предел','Сирена','Кобальт','Глас','Норд','Янтарь','Омега','Прилив','Кальдера'];return pick(A)+' '+pick(B)}
function genMap(){const M={nodes:[],edges:[],pos:0};M.nodes.push({id:0,layer:0,y:.5,type:'trade',name:'Глубь-1',biome:'shelf'});extendMap(M,6);return M}
function extendMap(M,upto){let maxL=Math.max(...M.nodes.map(n=>n.layer));while(maxL<upto){const prev=M.nodes.filter(n=>n.layer===maxL),L=maxL+1,cnt=2+(Math.random()<.5?1:0),bpool=L<2?['shelf','shelf','ice','glow']:L<4?BKEYS.filter(k=>k!=='abyss'):BKEYS;
  const cur=[];for(let i=0;i<cnt;i++){const ty=pick(['trade','trade','yard','hosp','mine','sci']);cur.push({id:M.nodes.length+i,layer:L,y:(i+.5)/cnt+rnd(-.08,.08),type:ty,name:nodeName(),biome:pick(bpool),len:rnd(.75,1.35),ev:['mines','rockfall','current','distress','wreck'].filter(()=>Math.random()<.35),known:false})}
  if(!cur.some(n=>n.type==='yard')&&L%2===0)cur[0].type='yard';M.nodes.push(...cur);
  for(const p of prev){const s=cur.slice().sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));M.edges.push([p.id,s[0].id]);if(s[1]&&Math.random()<.6)M.edges.push([p.id,s[1].id])}
  for(const n of cur)if(!M.edges.some(e=>e[1]===n.id)){const p=prev.slice().sort((a,b)=>Math.abs(a.y-n.y)-Math.abs(b.y-n.y))[0];M.edges.push([p.id,n.id])}maxL=L}}
const curNode=()=>SAVE&&SAVE.map?SAVE.map.nodes[SAVE.map.pos]:{name:'Глубь-1',type:'trade',biome:'shelf',layer:0};
function nextNodes(){const M=SAVE.map;return M.edges.filter(e=>e[0]===M.pos).map(e=>M.nodes[e[1]])}
function routeOf(n){const c=curNode(),dg=.95+n.layer*.09+BIO[n.biome].dg*.6;return{b:[c.biome||'shelf',n.biome],len:Math.round((17000+n.layer*2000)*n.len),dg,dest:n.id,ev:n.ev||[]}}
let MSEL=null;
function openMap(){$('station').hidden=true;$('wmap').hidden=false;MSEL=null;drawMap();mapInfo()}
function drawMap(){const c=$('mapc'),M=SAVE.map,dpr2=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;c.width=w*dpr2;c.height=h*dpr2;const g=c.getContext('2d');g.scale(dpr2,dpr2);
 const cl=curNode().layer,L0=Math.max(0,cl-1),L1=L0+5,X_=l=>((l-L0)+.5)/(L1-L0+1)*w,Y_=y=>30+y*(h-60);
 g.fillStyle='#03141a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(79,209,197,.06)';for(let x=0;x<w;x+=30){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=30){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 const nx=nextNodes().map(n=>n.id),vis=n=>n.layer>=L0&&n.layer<=L1;
 for(const[a,b]of M.edges){const A=M.nodes[a],B=M.nodes[b];if(!vis(A)||!vis(B))continue;const act=a===M.pos;g.strokeStyle=act?'rgba(224,169,64,.9)':'rgba(140,180,190,.25)';g.lineWidth=act?3:1.5;g.setLineDash(act?[]:[5,6]);g.beginPath();g.moveTo(X_(A.layer),Y_(A.y));g.lineTo(X_(B.layer),Y_(B.y));g.stroke();g.setLineDash([])}
 const t=performance.now()/1000;for(const n of M.nodes){if(!vis(n))continue;const x=X_(n.layer),y=Y_(n.y),B=BIO[n.biome],cur=n.id===M.pos,can=nx.includes(n.id),sel=MSEL===n.id;
  g.fillStyle=`rgb(${B.sky.join(',')})`;g.strokeStyle=cur?'#6effb0':sel?'#fff':can?'#e0a940':'rgba(255,255,255,.25)';g.lineWidth=cur||sel?4:can?3:1.5;const r=can?22+Math.sin(t*3)*2:18;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
  g.font='18px sans-serif';g.textAlign='center';g.fillText(STYPE[n.type].ic,x,y+6);g.font='10px Inter';g.fillStyle=n.layer<cl?'rgba(255,255,255,.3)':'rgba(230,244,241,.85)';g.fillText(n.name,x,y+r+13);g.fillStyle='rgba(255,255,255,.5)';g.fillText(B.ic,x+r-2,y-r+4)}
 c.onclick=e=>{const R=c.getBoundingClientRect(),px=e.clientX-R.left,py=e.clientY-R.top;for(const n of M.nodes){if(!vis(n))continue;if(hyp(px-X_(n.layer),py-Y_(n.y))<28){if(nx.includes(n.id)){MSEL=n.id;drawMap();mapInfo()}else if(n.id===M.pos){MSEL=null;mapInfo('Ты здесь: '+n.name)}else mapInfo('Туда не доплыть отсюда — выбери узел, связанный с текущей станцией');return}}}}
function mapInfo(msg){const el=$('minfo');if(msg){el.innerHTML=`<p class="note">${esc(msg)}</p>`;return}
 if(MSEL===null){el.innerHTML=`<p class="note">Выбери следующую станцию — пульсирующие узлы. Маршрут проходит через биом станции назначения.</p>`;$('mgo').disabled=true;return}
 const n=SAVE.map.nodes[MSEL],r=routeOf(n),B=BIO[n.biome],S_=STYPE[n.type];$('mgo').disabled=false;
 el.innerHTML=`<div class="mi"><b>${S_.ic} ${esc(n.name)}</b><span>${S_.n} — ${S_.d}</span><span>${B.ic} Биом: <b>${B.n}</b>. ${B.d}</span><span>${n.known?'События: '+(n.ev.length?n.ev.map(e=>EVN[e]).join(', '):'спокойно'):'События: неизвестно — спроси в баре'}</span><span>Путь: ~${Math.round(r.len/16)} м · Опасность: <span class="stars">${'★'.repeat(Math.min(5,Math.round(r.dg*2-1)))}</span></span></div>`}
/* --- станция, по которой можно ходить --- */
let ST=null;
const NPCL=['Слышал, в Бездне пропал ещё один бот…','Цены на стержни опять выросли.','Говорят, у жерл видели огромную тень.','Береги щиты в светящемся лесу.','Моему брату буравчик прогрыз каюту.','Хорошая у вас лодка!','Нужен экипаж — заходи к вербовщику.','Обломки на дне — лёгкие деньги, если не боишься.'];
function mkNPC(role,x,name,job){return{id:1000+Math.random()*1000|0,role,x,y:0,vx:0,vy:0,face:Math.random()<.5?1:-1,anim:0,hp:100,ox:100,belt:[null,null,null,null],bag:[],hand:0,suit:null,lb:newBody(),aff:newAff(),skin:pick(['#e8c39e','#c99a6e','#f1d2b4','#8d5a3b','#e0b48c']),hair:pick(['#2a1a10','#6a3a1a','#d8b060','#111','#8a2a1a']),sayT:0,sayS:'',name,job,station:true,tx:x,bot:true,st:''}}
function buildStation(){const n=curNode(),ty=n.type;
 const f1=[['board','Диспетчерская'],['shop','Лавка'],['liftup','Лифт'],['crew','Вербовщик']];
 if(ty==='yard')f1.push(['yard','Сухой док']);if(ty==='sci')f1.push(['sci','Лаборатория']);if(ty==='mine')f1.push(['mine','Склад руды']);if(ty==='trade')f1.push(['trade','Торговые ряды']);
 const f0=[['med',ty==='hosp'?'Госпиталь':'Медпункт'],['bar','Бар'],['hall','Холл']];while(f0.length<f1.length-1)f0.push(['wait','Зал ожидания']);f0.push(['dock','Стыковочный шлюз']);
 const SW=260,FH=150,fl0=300,fl1=fl0-FH;ST={n,ty,secs:[],floors:[fl0,fl1],floor:fl0,p:mkNPC(SAVE.role==='gun'?'gun':SAVE.role,110,'Ты'),npcs:[],t:0,lift:SW*2+SW/2};ST.p.bot=false;ST.p.f=0;
 f0.forEach((s,i)=>ST.secs.push({k:s[0],n:s[1],f:0,x0:i*SW,x1:(i+1)*SW}));f1.forEach((s,i)=>ST.secs.push({k:s[0],n:s[1],f:1,x0:i*SW,x1:(i+1)*SW}));
 ST.w=Math.max(...ST.secs.map(s=>s.x1));
 const jobs={bar:['med','Бармен','bar'],board:['cap','Диспетчер','mis'],shop:['eng','Торговец','shop'],crew:['sec','Вербовщик','crew'],yard:['mech','Мастер верфи','yard'],med:['med','Доктор','heal'],sci:['eng','Учёный','sell'],mine:['mech','Кладовщик','shop'],trade:['eng','Скупщик','sell']};
 for(const s of ST.secs){if(jobs[s.k]){const j=jobs[s.k],c=mkNPC(j[0],s.x0+s.x1>>1,j[1],j[2]);c.face=-1;c.fixed=true;c.f=s.f;ST.npcs.push(c)}}
 {const bs=ST.secs.find(s=>s.k==='bar');const q=mkNPC('sec',bs.x0+50,'Незнакомец','quest');q.fixed=true;q.hair='#222';q.f=0;ST.npcs.push(q)}
 for(let k=0;k<5;k++){const f=k%2,c=mkNPC(pick(['eng','mech','med','gun','sec','cap']),rnd(300,ST.w-60),pick(['Житель','Шахтёр','Техник','Рабочий','Путник']),null);c.f=f;c.tx=c.x;ST.npcs.push(c)}
 const ds=ST.secs.find(s=>s.k==='dock');ST.dock={x:ds.x0+90};ST.p.x=ds.x0+140;ST.ox=-(ST.w+152);ST.oy=5*T-fl0}
function stationTarget(){const p=ST.p;if(p.climbT>0)return null;
 if(Math.abs(p.x-ST.lift)<34)return{lab:p.f?'Лифт ↓ вниз':'Лифт ↑ наверх',f:()=>{p.climbT=.9;p.climbTo=1-p.f;sfx('door')}};
 let b=null,bd=75;for(const c of ST.npcs)if(c.job&&c.f===p.f){const d=Math.abs(c.x-p.x);if(d<bd){bd=d;b=c}}
 if(p.f===0&&p.x>ST.w+60)return{lab:'⚓ На борт',f:()=>boardSub()};
 if(p.f===0&&Math.abs(p.x-ST.dock.x)<45&&(!b||Math.abs(p.x-ST.dock.x)<bd))return{lab:'🗺 Карта маршрутов',f:()=>openMap()};
 if(b)return{lab:b.name,f:()=>{say(b,pick(['Чем помочь?','Заходи, смотри.','Есть работа.','Слушаю.']));stationPanel(b.job)}};return null}
function updateStation(dt){const p=ST.p;ST.t+=dt;
 ST.pf=p.climbT>0?lerp(ST.floors[p.climbTo],ST.floors[p.f],clamp(p.climbT/.9,0,1)):ST.floors[p.f];
 if(p.climbT>0){p.climbT-=dt;p.vx=0;if(p.climbT<=0){p.f=p.climbTo}return}
 const mx=J.mx;p.vx+=(mx*130-p.vx)*Math.min(1,10*dt);const xmin=20,xmax=p.f===0&&S&&S.docked?ST.w+130:ST.secs.filter(s=>s.f===p.f).reduce((a,s)=>Math.max(a,s.x1),0)-20;
 p.x=clamp(p.x+p.vx*dt,xmin,xmax);if(p.f===0&&p.x>=ST.w+126&&mx>.3&&S&&S.docked){boardSub();return}if(Math.abs(mx)>.2)p.face=Math.sign(mx);p.anim+=Math.abs(p.vx)*dt*.11;
 if(Math.abs(p.x-ST.lift)<34&&Math.abs(J.my)>.6&&!p.climbT){const to=J.my<0?1:0;if(to!==p.f){p.climbT=.9;p.climbTo=to;sfx('door')}}
 for(const c of ST.npcs){c.sayT-=dt;if(c.fixed){if(c.f===p.f)c.face=Math.sign(p.x-c.x)||c.face;if(c.f===p.f&&Math.abs(p.x-c.x)<60&&c.sayT<-6&&Math.random()<dt)say(c,pick(['Привет, моряк!','Подходи!','Есть дело.']));continue}
  const lo=30,hi=ST.secs.filter(s=>s.f===c.f).reduce((a,s)=>Math.max(a,s.x1),0)-30;
  if(Math.abs(c.tx-c.x)<5){if(Math.random()<dt*.4)c.tx=rnd(lo,hi);c.vx=0}else{c.vx=Math.sign(c.tx-c.x)*45;c.face=Math.sign(c.vx)}c.x+=c.vx*dt;c.anim+=Math.abs(c.vx)*dt*.11;
  if(Math.random()<dt*.05&&c.sayT<-4)say(c,pick(NPCL))}}
function drawStationScene(t,showP,tube){const p=ST.p,FH=150,fl0=ST.floors[0],fl1=ST.floors[1],pf=ST.pf||fl0;
 const L=-60,R=ST.w+40,top=fl1-FH-10,bot=fl0+40;
 for(let k=0;k<10;k++){const fx=((t*18+k*170)%(ST.w+900))-300,fy=top-140+k*37%300+(k%3)*130;X.fillStyle='rgba(120,200,210,.25)';X.beginPath();X.ellipse(fx,fy,7,2.5,0,0,7);X.moveTo(fx-7,fy);X.lineTo(fx-12,fy-3);X.lineTo(fx-12,fy+3);X.fill()}
 // фермы и опоры станции
 X.fillStyle='#1c262b';X.fillRect(L+60,bot-6,26,420);X.fillRect(R-120,bot-6,26,420);X.strokeStyle='#2a363c';X.lineWidth=3;X.beginPath();for(let y=bot;y<bot+400;y+=40){X.moveTo(L+73,y);X.lineTo(R-107,y+40);X.moveTo(R-107,y);X.lineTo(L+73,y+40)}X.stroke();
 // стыковочный переход к лодке
 if(tube){const tx=R-12,tw=128;X.fillStyle=lg(0,fl0-88,0,fl0+8,'#7a8a92','#2e3a40');X.beginPath();X.roundRect(tx,fl0-90,tw,98,10);X.fill();X.strokeStyle='#0b1215';X.lineWidth=2.5;X.stroke();
  X.fillStyle=lg(0,fl0-78,0,fl0,'#3a464c','#232c30');X.fillRect(tx+4,fl0-80,tw-8,80);for(let x=tx+10;x<tx+tw-6;x+=14){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x,fl0-80,3,80);X.fillStyle='rgba(255,255,255,.06)';X.fillRect(x+3,fl0-80,1,80)}
  X.fillStyle='#5a5446';X.fillRect(tx+4,fl0-5,tw-8,5);X.fillStyle='rgba(255,240,200,.5)';X.fillRect(tx+30,fl0-78,30,2);X.fillRect(tx+80,fl0-78,30,2);
  X.fillStyle='#c9a227';for(let k=0;k<3;k++){X.fillRect(tx+tw-10,fl0-86+k*30,8,8)}}
 // корпус станции
 X.fillStyle=lg(0,top,0,bot,'#6a7a82','#2e3a40');X.beginPath();X.roundRect(L,top,R-L,bot-top,40);X.fill();X.strokeStyle='#0b1215';X.lineWidth=4;X.stroke();
 for(let x=L+20;x<R;x+=14){rivet2(x,top+8);rivet2(x,bot-8)}X.fillStyle='#e0a940';X.font='700 22px Oswald,Inter';X.fillText(ST.n.name.toUpperCase(),L+40,top-12);
 X.strokeStyle='#8a9aa0';X.lineWidth=3;X.beginPath();X.moveTo(R-80,top);X.lineTo(R-80,top-50);X.moveTo(R-100,top-30);X.lineTo(R-60,top-30);X.stroke();X.fillStyle=Math.sin(t*3)>0?'#ff4040':'#401010';X.beginPath();X.arc(R-80,top-52,4,0,7);X.fill();
 // этажи и комнаты
 for(const s of ST.secs){const fl=ST.floors[s.f],tp=fl-FH+16,x0=s.x0,x1=s.x1,w=x1-x0;
  X.fillStyle=lg(0,tp,0,fl,s.k==='med'?'#c8d4d8':'#3e4c54',s.k==='med'?'#98a8ae':'#26323a');X.fillRect(x0,tp,w,fl-tp);
  for(let x=x0+10;x<x1;x+=48){X.fillStyle='rgba(255,255,255,.05)';X.fillRect(x,tp+10,1.5,fl-tp-20)}
  if(s.k==='hall'||s.k==='liftup'){X.fillStyle=lg(0,tp+14,0,fl-40,'#0a3a4a','#04161e');rr(x0+24,tp+16,w-48,fl-tp-60,12);X.fill();X.strokeStyle='#8a9aa0';X.lineWidth=3;X.stroke();for(let k=0;k<3;k++){const fx=x0+40+((t*20+k*70+x0)%(w-80)),fy=tp+34+k*14;X.fillStyle='rgba(150,220,220,.35)';X.beginPath();X.ellipse(fx,fy,6,2.5,0,0,7);X.fill()}}
  if(s.k==='dock'){X.fillStyle='#232c30';X.fillRect(x1-6,fl-80,52,80);X.strokeStyle='#c8a040';X.lineWidth=5;X.beginPath();X.roundRect(x1-8,fl-84,56,84,[12,12,0,0]);X.stroke();X.fillStyle=S&&S.docked?'#6effb0':'#ff5040';X.beginPath();X.arc(x1-20,fl-96,4,0,7);X.fill();X.fillStyle='#14191c';X.beginPath();X.arc(x0+60,fl-50,22,0,7);X.fill();X.strokeStyle='#8a9aa0';X.lineWidth=3;X.stroke();wheel(x0+60,fl-50,10,t*.3,'#d0b060');X.fillStyle='#1a1a1a';for(let k=0;k<w/12;k++){X.fillStyle=k%2?'#1a1a1a':'#c9a227';X.fillRect(x0+k*12,fl-12,12,4)}X.fillStyle='#6effb0';X.font='700 10px Inter';X.fillText('ШЛЮЗ ⚓',x0+40,tp+30)}
  X.fillStyle='#1e262a';X.fillRect(x0,tp,w,8);X.fillStyle='#fff4d8';X.fillRect(x0+w/2-18,tp+8,36,3);const g2=X.createRadialGradient(x0+w/2,tp+12,2,x0+w/2,tp+12,140);g2.addColorStop(0,'rgba(255,240,200,.16)');g2.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=g2;X.fillRect(x0,tp,w,fl-tp);
  X.fillStyle='#5a5446';X.fillRect(x0,fl-6,w,6);X.fillStyle='rgba(224,169,64,.85)';X.font='700 12px Oswald,Inter';X.fillText(s.n.toUpperCase(),x0+12,tp+26);
  X.fillStyle='#4a565c';X.fillRect(x1-4,tp,8,fl-tp-58);X.fillStyle='#2a3236';X.fillRect(x1-4,fl-58,8,4);
  propsStation(s,x0,x1,tp,fl,t)}
 // перекрытие между этажами
 X.fillStyle=lg(0,fl1,0,fl1+16,'#5a6a72','#2a363c');X.fillRect(L+20,fl1,R-L-40,16);for(let x=L+30;x<R-20;x+=24)rivet2(x,fl1+8);
 // лифт
 const lx=ST.lift;X.fillStyle='rgba(10,20,24,.7)';X.fillRect(lx-24,fl1-FH+16,48,FH*2-16);X.strokeStyle='#8a9aa0';X.lineWidth=2;X.strokeRect(lx-24,fl1-FH+16,48,FH*2-16);X.strokeStyle='#5a6a70';X.beginPath();X.moveTo(lx-14,fl1-FH+16);X.lineTo(lx-14,fl0);X.moveTo(lx+14,fl1-FH+16);X.lineTo(lx+14,fl0);X.stroke();
 const cy=pf;X.fillStyle=lg(lx-20,0,lx+20,0,'#6a7a82','#3a4a52');X.fillRect(lx-20,cy-62,40,62);X.strokeStyle='#0b1215';X.strokeRect(lx-20,cy-62,40,62);X.fillStyle='#e0a940';X.font='700 9px Inter';X.textAlign='center';X.fillText('ЛИФТ',lx,fl1-FH+30);X.fillText('ЛИФТ',lx,fl0-FH+30);X.textAlign='start';
 // люди
 const all=showP?[...ST.npcs,ST.p]:ST.npcs;for(const c of all){c.y=c===ST.p?pf:ST.floors[c.f];if(c===ST.p&&p.climbT>0)continue;drawChar(c,t)}if(showP&&p.climbT>0){p.y=pf;drawChar(p,t)}
 X.font='600 9px Inter';X.textAlign='center';for(const c of ST.npcs){const fy=ST.floors[c.f];X.fillStyle=c.job?'#ffd98a':'rgba(220,240,240,.7)';X.fillText(c.name,c.x,fy-58);if(c.sayT>0&&c.sayS){X.font='600 10px Inter';const w=X.measureText(c.sayS).width+12;X.fillStyle='rgba(255,255,255,.95)';rr(c.x-w/2,fy-96,w,18,8);X.fill();X.fillStyle='#10202a';X.fillText(c.sayS,c.x,fy-83);X.font='600 9px Inter'}}
 if(showP){X.fillStyle='#fff';X.fillText('▼',p.x,pf-56)}X.textAlign='start'}
function rivet2(x,y){X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.arc(x+.6,y+.6,1.3,0,7);X.fill();X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.arc(x,y,1,0,7);X.fill()}
function propsStation(s,x0,x1,tp,fl,t){const w=x1-x0;
 if(s.k==='shop'||s.k==='mine'||s.k==='trade'){X.fillStyle='#5a4a3a';X.fillRect(x0+60,fl-34,140,6);X.fillStyle='#3a3026';X.fillRect(x0+64,fl-28,132,28);const L=['med','band','rod','wire','tank','fuel','ammo','mask','plasma','shells'];for(let k=0;k<5;k++)X.drawImage(ICON[L[(k*3+(x0/10|0))%L.length]],x0+70+k*26,fl-58,22,22);X.fillStyle='#4a3f30';X.fillRect(x0+40,tp+40,180,4);X.fillRect(x0+40,tp+70,180,4);for(let k=0;k<7;k++){X.fillStyle=['#7a6a4a','#5a6a7a','#6a8a4a','#8a4a3a'][k%4];X.fillRect(x0+46+k*24,tp+48,16,20);X.fillRect(x0+50+k*24,tp+76,14,14)}}
 if(s.k==='sci'){for(let k=0;k<4;k++){X.fillStyle='rgba(120,220,255,.35)';X.beginPath();X.roundRect(x0+40+k*44,fl-60,26,54,10);X.fill();X.strokeStyle='#9ad';X.stroke();X.fillStyle=`rgba(150,240,255,${.4+.3*Math.sin(t*2+k)})`;X.beginPath();X.arc(x0+53+k*44,fl-30,6,0,7);X.fill()}}
 if(s.k==='med'){X.fillStyle='#e8eef0';X.fillRect(x0+40,fl-22,70,6);X.fillStyle='#8a9aa0';X.fillRect(x0+44,fl-16,3,16);X.fillRect(x0+104,fl-16,3,16);X.fillStyle='#e03a4a';X.fillRect(x0+w-60,tp+40,8,24);X.fillRect(x0+w-68,tp+48,24,8)}
 if(s.k==='board'){X.fillStyle='#3a2e20';X.fillRect(x0+40,tp+36,170,66);X.fillStyle='#d8c8a0';for(let k=0;k<6;k++)X.fillRect(x0+48+(k%3)*54,tp+42+(k/3|0)*30,44,24);X.fillStyle='#14191c';X.fillRect(x0+60,fl-40,60,34);X.fillStyle='#0a3a2a';X.fillRect(x0+64,fl-36,52,22)}
 if(s.k==='crew'){X.fillStyle='#4a3a2a';X.fillRect(x0+70,fl-30,110,5);X.fillRect(x0+76,fl-25,4,25);X.fillRect(x0+170,fl-25,4,25);X.fillStyle='#d8d0b0';X.fillRect(x0+90,fl-34,30,4)}
 if(s.k==='yard'){X.strokeStyle='#e0a940';X.lineWidth=4;X.beginPath();X.moveTo(x0+30,fl);X.lineTo(x0+30,tp+16);X.lineTo(x0+w-20,tp+16);X.stroke();X.strokeStyle='#888';X.lineWidth=1.5;X.beginPath();X.moveTo(x0+150,tp+16);X.lineTo(x0+150,tp+60);X.stroke();X.fillStyle='#5a6a72';X.fillRect(x0+135,tp+60,30,22);wheel(x0+80,fl-26,12,t,'#9aa8ae');X.fillStyle='rgba(60,80,90,.8)';X.beginPath();X.roundRect(x0+60,fl-34,140,20,10);X.fill()}
 if(s.k==='bar'){X.fillStyle='#4a2e1e';X.fillRect(x0+110,fl-36,130,8);X.fillStyle='#2e1c12';X.fillRect(x0+114,fl-28,122,28);X.fillStyle='#3a2a1e';X.fillRect(x0+100,tp+40,150,5);for(let k=0;k<9;k++){X.fillStyle=['#6a9a5a','#9a4a3a','#c8a040','#5a6a9a'][k%4];X.fillRect(x0+106+k*16,tp+22,7,18)}for(const sx of[x0+30,x0+70]){X.fillStyle='#3a2a1e';X.fillRect(sx-12,fl-24,24,4);X.fillRect(sx-2,fl-20,4,20)}X.fillStyle=`rgba(255,180,90,${.1+.04*Math.sin(t*2)})`;X.fillRect(x0,tp,w,fl-tp)}}

function evLights(g){for(const m of S.mines||[])if(!m.dead&&Math.sin(m.ph*4)>0)lamp(g,m.x,m.y,40,.5);if(S.pod&&!S.pod.got)lamp(g,S.pod.x,S.pod.y,120,.7);for(const s of S.samples||[])if(!s.got)lamp(g,s.x,s.y-12,60,.6)}
