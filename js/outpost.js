'use strict';
/* ===== Аванпосты и сигналы бедствия =====
   Типы точек карты: outpost — рабочий аванпост (маленькая лавка: кислород, резак, еда, патроны);
   sos — сигнал бедствия. Что там на самом деле (n.sos.kind), узнаёшь только на месте:
     dead — экипаж погиб, много добычи; infected — заражённые; survivor — выживший (спасти: в экипаж или награда).
   На SOS-станции: темно, аварийный свет, тела, ящики с добычей, журналы, заражённые нападают.
   В рейсе к SOS рация ловит обрывки сигнала — чем ближе, тем разборчивее. */

const SOSK=['dead','infected','survivor'];
const SOSMSG={
 dead:['Автоматический сигнал бедствия. Станция разгерметизирована. Экипаж не отвечает.','…маяк станции… повторяю… экипаж не выходит на связь…'],
 infected:['Не подходите! Они больше не люди… они ломают двери…','…заражение… изолируйте станцию… не открывайте шлюз…'],
 survivor:['Помогите! Я один остался… заперся… воздух кончается…','Кто-нибудь слышит? Я жив! Стыкуйтесь, прошу…']};
const SOSREPLY={
 dead:'…сигнал автоматический, ответа нет. Только треск.',
 infected:'«…уходите… они слышат вас… если всё же придёте — берите оружие…»',
 survivor:'«Вы меня слышите?! Я в дальнем отсеке! Только быстрее, тут кто-то ходит…»'};

function sosNode(n){return n&&n.type==='sos'&&n.sos&&!n.sos.done}
function newSos(y){const k=y>.6?pick(['infected','infected','survivor','dead']):pick(SOSK);return{kind:k,msg:pick(SOSMSG[k])}}

/* --- рация: обрывки SOS в рейсе --- */
function radioRaw(name,col,txt,q,key,cd){if(!S)return;if(!S.rseen)S.rseen={};if(key){if(S.rseen[key]&&S.t-S.rseen[key]<(cd||20))return;S.rseen[key]=S.t}if(!S.radio)S.radio=[];
 S.radio.push({id:S.radC=(S.radC||0)+1,n:name,col,txt:q>0?garble(txt,q):txt,t:S.t,q});if(S.radio.length>40)S.radio.shift();glog(name+': '+txt,'РАЦИЯ');sfx('radio')}
function sosTick(dt){if(!S||S.docked||!RUN||!SAVE)return;const n=SAVE.map.nodes[RUN.dest];if(!sosNode(n))return;
 const prog=clamp((S.sub.x+SCX)/Math.max(1,S.L),0,1);if(prog<.25)return;S.sosT=(S.sosT||8)-dt;if(S.sosT>0)return;S.sosT=rnd(22,34);
 radioRaw('SOS','#ff5a5a',pick(SOSMSG[n.sos.kind]),clamp(1.05-prog,.1,.9),null)}

/* --- терминал связи на пульте навигации --- */
function commHTML(){if(!SAVE)return'';const n=RUN&&!S.docked?SAVE.map.nodes[RUN.dest]:curNode();const can=sosNode(n);
 const L=(S.radio||[]).filter(r=>!r.sy).slice(-3).map(r=>`<div class="cmm"><b style="color:${r.col}">${esc(r.n)}:</b> ${esc(r.txt)}</div>`).join('')||'<p class="note">Эфир пуст.</p>';
 return`<div class="sec">📻 Связь</div>${L}<div class="mr2">${can?'<button data-a="sosr">Ответить на сигнал SOS</button>':''}${n&&n.type!=='sos'?'<button data-a="dockq">Запросить стыковку</button>':''}</div>`}
function commAct(a){if(!SAVE)return;const n=RUN&&!S.docked?SAVE.map.nodes[RUN.dest]:curNode(),prog=S.docked?1:clamp((S.sub.x+SCX)/Math.max(1,S.L),0,1);
 if(a==='sosr'&&sosNode(n)){radioRaw(S.P.name==='Ты'?'Мы':S.P.name,'#6effb0','Слышим вас. Идём на помощь, держитесь.',0,null);setTimeout(()=>radioRaw('SOS','#ff5a5a',SOSREPLY[n.sos.kind],clamp(1-prog,.05,.8),null),1400);n.sos.asked=1}
 if(a==='dockq'&&n){radioRaw(S.P.name==='Ты'?'Мы':S.P.name,'#6effb0','Станция «'+n.name+'», просим стыковку.',0,null);setTimeout(()=>radioRaw(n.name,'#ffd98a',prog>.85||S.docked?'Стыковку разрешаем, причал свободен. Добро пожаловать.':'Слышим вас плохо… подходите ближе.',clamp(.9-prog,0,.7),null),1200)}}

/* --- заброшенная станция --- */
function outpostSetup(){const n=ST.n;if(n.type!=='sos')return;ST.dead=true;ST.kind=n.sos.done?'cleared':n.sos.kind;ST.npcs=[];ST.inf=[];ST.crates=[];ST.bodies=[];ST.surv=null;
 const secs=ST.secs.filter(s=>s.k!=='shaft'&&s.k!=='dock');
 for(const s of secs){if(Math.random()<.75)ST.crates.push({x:s.x0+rnd(30,s.x1-s.x0-30),f:s.f,done:ST.kind==='cleared'});if(Math.random()<.55)ST.bodies.push({x:s.x0+rnd(24,s.x1-s.x0-24),f:s.f,r:Math.random()<.5?1:-1,role:pick(['eng','mech','med','sec','cap'])})}
 if(ST.kind==='infected'||ST.kind==='survivor'){const k=ST.kind==='infected'?4+Math.floor(Math.random()*3)+Math.min(3,n.layer>>1):1+Math.floor(Math.random()*2);
  for(let i=0;i<k;i++){const s=pick(secs),c=mkNPC(pick(['eng','mech','med','sec']),s.x0+rnd(30,s.x1-s.x0-30),'Заражённый',null);c.f=s.f;c.inf=true;c.hp=70;c.skin=pick(['#9ab48a','#8aa47a','#a8b898']);c.hair='#2a2a20';c.cd=0;c.tx=c.x;ST.inf.push(c)}}
 if(ST.kind!=='cleared'){ST.traps=[];for(const s of secs)if(Math.random()<.4)ST.traps.push({x:s.x0+rnd(40,s.x1-s.x0-40),f:s.f,cd:0,t:rnd(0,3)})}
 if(ST.kind==='survivor'){const s=secs.reduce((a,b)=>Math.abs(b.x0-ST.hatch)>Math.abs(a.x0-ST.hatch)?b:a),c=mkNPC(pick(['eng','med','mech']),s.x0+(s.x1-s.x0)*.5,'Выживший','surv');c.f=s.f;c.fixed=true;ST.surv=c;ST.npcs.push(c)}}

// ремонт карты после визита: сигнал отработан
function sosDone(){if(ST&&ST.dead&&ST.n&&ST.n.sos)ST.n.sos.done=1;if(typeof store==='function')store()}

// пол бьёт током с перерывами: 1,5 с искрит, 1,5 с безопасен
const trapOn=tr=>(tr.t||0)<1.5;
function infTick(dt){if(!ST||!ST.dead||!ST.inf)return;const p=ST.p;
 for(const tr of ST.traps||[]){tr.cd-=dt;tr.t=((tr.t||0)+dt)%3;if(trapOn(tr)&&tr.f===p.f&&Math.abs(tr.x-p.x)<16&&!p.tube&&tr.cd<=0){tr.cd=1;hurt(S.P,7,{burn:10,all:1});sfx('zap');shake=Math.max(shake,.2);toast('Под током! Проходи, когда пол не искрит','trap')}}
 for(const c of ST.inf){if(c.hp<=0){if(!c.down){c.down=1;c.dt=0;sfx('thud');toast('Заражённый упал');S.kills=(S.kills||0)+1}c.dt+=dt;continue}
  c.cd-=dt;c.sayT-=dt;c.flash=Math.max(0,(c.flash||0)-dt*3);if(c.cl){stNpcClimbTick(c,dt,40);continue}const same=c.f===p.f&&!p.tube&&!p.lad;
  if(same&&Math.abs(p.x-c.x)<420){const d=p.x-c.x;c.face=Math.sign(d)||c.face;if(Math.abs(d)>22){c.vx=Math.sign(d)*58}else{c.vx=0;if(c.cd<=0){c.cd=1.1;c.punch=.25;hurt(S.P,9,{kind:'bite',bleed:.5,zom:14,kx:d,sever:.03,lv:1});sfx('bite');shake=Math.max(shake,.25);toast('Заражённый кусает!','ibite')}}}
  else{// на другом ярусе: идёт к лестнице в сторону игрока и перелезает
   const L=c.f!==p.f?ST.lads.find(l=>l.a===c.f&&p.f>c.f||l.b===c.f&&p.f<c.f):null;if(L)c.tx=L.x;
   if(Math.abs(c.tx-c.x)<6){if(L&&Math.random()<dt*.5)stNpcClimb(c,L);else if(!L&&Math.random()<dt*.4)c.tx=rnd(...stSpan(c.f));c.vx=0}else c.vx=Math.sign(c.tx-c.x)*28;c.face=Math.sign(c.vx)||c.face}
  c.x=clamp(c.x+c.vx*dt,...stSpan(c.f));c.anim+=Math.abs(c.vx)*dt*.11;if(c.sayT<-5&&Math.random()<dt*.15){c.sayS=pick(['Грр…','Хрр…','…ммм…']);c.sayT=2;sfx('groan',Math.abs(c.x-ST.p.x)<300?1:.4)}}}

// бой на станции: оружие из руки игрока
function stAttack(){const p=ST.p,P=S.P;if(!ST.dead||!ST.inf||(P.cd||0)>0)return;const it=held(P),k=it&&it.k;let rng=40,dmg=8,cd=.5,n=1,spr=0;
 if(FA[k]){if(it.v<=0){toast(IT[k].n+' пуст — перетащи на него патроны 9 мм','fa0');return}it.v--;rng=420;dmg=FA[k].dmg;cd=FA[k].cd;sfx('gun')}
 else if(k==='shotgun'){if(it.v<=0){toast('Дробовик пуст','sg0');return}it.v--;rng=200;dmg=13;n=6;cd=.9;spr=1;sfx('gun')}
 else if(k==='pipe'){dmg=18}else if(k==='baton'){dmg=14}else if(k==='wrench'){dmg=12}else if(k==='cutter'&&it.v>0){dmg=26;it.v=Math.max(0,it.v-2);rng=34}
 P.cd=cd;p.punch=.2;invDirty=1;
 for(let q=0;q<n;q++){let best=null,bd=rng+(spr?rnd(-30,0):0);for(const c of ST.inf){if(c.hp<=0||c.f!==p.f||c.cl)continue;const d=(c.x-p.x)*p.face;if(d>-6&&d<bd){bd=d;best=c}}
  if(best){best.hp-=dmg*(1+.1*lvOf(P,'f'));best.flash=1;best.x+=p.face*(rng>60?3:8);burst(S.pl,ST.ox+best.x,ST.oy+ST.floors[best.f]-26,'#7a2a2a',6,70);gain(P,'f',best.hp<=0?6:1)}}
 if(rng<=40&&!ST.inf.some(c=>c.hp>0&&c.f===p.f&&Math.abs(c.x-p.x)<rng))sfx(k==='pipe'||k==='baton'||k==='wrench'?'clang':'thud',.35)}

const LOOTP=['tourn','hemo','med','band','fuel','rounds','ammo','valu','ration','can','wire','brk','rod','oxy','plasma','suture','shells','tank'];
function outpostTarget(){if(!ST.dead)return null;const p=ST.p;
 for(const c of ST.crates)if(!c.done&&c.f===p.f&&Math.abs(c.x-p.x)<28)return{lab:'Обыскать ящик',f:()=>{c.done=true;let got=0;const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++){const k=pick(LOOTP),it=mk(k,IT[k].st?Math.ceil(IT[k].st/2):1);if(give(S.P,it))got++}
  if(SAVE&&Math.random()<.4){const fr=LOGS.map((_,i)=>i).filter(i=>!SAVE.logs.includes(i));if(fr.length){const li=pick(fr);SAVE.logs.push(li);toast('📖 Найден журнал: «'+LOGS[li][0]+'»')}}
  sfx('pick');toast(got?'Найдено предметов: '+got:'Пусто — или некуда положить');invDirty=1}};
 const s=ST.surv;if(s&&!s.saved&&s.f===p.f&&Math.abs(s.x-p.x)<40)return{lab:'Говорить: '+s.name,f:()=>rescueSurv(s)};
 return null}
function rescueSurv(s){s.saved=true;say(s,'Спасибо! Я думал, мне конец…');sosDone();const free=SLOTS.find(([sl])=>SAVE.crew[sl]&&!SAVE.crew[sl].alive&&sl!==mySlot(SAVE.role));
 if(free){const cs=SAVE.crew[free[0]];cs.alive=1;cs.st=null;cs.n=pick(['Семён','Арина','Дина','Лев','Кира','Олег','Нина']);toast('Выживший '+cs.n+' займёт свободное место: '+ROLES[free[1]].n.toLowerCase());glog('Спасён выживший → экипаж: '+cs.n,'SOS')}
 else{const pay=150+(ST.n.layer||0)*25;SAVE.money+=pay;toast('Спасён выживший — станция заплатит: +'+pay+' кр');glog('Спасён выживший: +'+pay,'SOS')}
 store();ST.npcs=ST.npcs.filter(c=>c!==s)}

function outpostTick(dt){if(!ST||!ST.dead)return;infTick(dt);
 if(ST.surv&&!ST.surv.saved){ST.survT=(ST.survT||3)-dt;if(ST.survT<=0){ST.survT=rnd(18,28);const d=Math.abs(ST.surv.x-ST.p.x)+(ST.surv.f!==ST.p.f?300:0);radioRaw('Выживший','#ffd98a',pick(['Я здесь! Дальний отсек!','Вы на станции? Сюда!','Они ходят по коридору… осторожно…']),clamp((d-200)/900,0,.6),null)}}
 if(ST.kind==='dead'||ST.kind==='infected'){if(!ST.inf.some(c=>c.hp>0)&&ST.crates.every(c=>c.done))sosDone()}}

/* рисунок: тела, ящики, заражённые, аварийный свет */
function outpostDraw(t){if(!ST||!ST.dead)return;const fl=f=>ST.floors[f];
 for(const tr of ST.traps||[]){const y=fl(tr.f);const on=trapOn(tr);X.fillStyle=on?'rgba(120,180,255,.3)':'rgba(120,180,255,.1)';X.fillRect(tr.x-18,y-3,36,3);if(on&&Math.random()<.35){X.strokeStyle='rgba(180,220,255,.9)';X.lineWidth=1.2;X.beginPath();let px=tr.x+rnd(-16,16),py=y-1;X.moveTo(px,py);for(let k=0;k<3;k++){px+=rnd(-6,6);py-=rnd(3,8);X.lineTo(px,py)}X.stroke()}}
 for(const b of ST.bodies){const y=fl(b.f);X.save();X.translate(b.x,y);X.scale(b.r,1);X.fillStyle='rgba(80,10,10,.6)';X.beginPath();X.ellipse(0,-1,22,3,0,0,7);X.fill();
  X.fillStyle=ROLES[b.role].c;X.beginPath();X.roundRect(-14,-9,22,8,3);X.fill();X.fillStyle='#3a3a3a';X.fillRect(8,-6,12,5);X.fillStyle='#c8b8a0';X.beginPath();X.arc(-17,-6,5,0,7);X.fill();X.strokeStyle=OL;X.lineWidth=1;X.stroke();X.restore()}
 for(const c of ST.crates){const y=fl(c.f);X.fillStyle=c.done?'#4a3e2a':'#7a6a4a';X.fillRect(c.x-11,y-16,22,16);X.strokeStyle=OL;X.lineWidth=1.2;X.strokeRect(c.x-11,y-16,22,16);X.beginPath();X.moveTo(c.x-11,y-16);X.lineTo(c.x+11,y);X.stroke();
  if(!c.done){X.fillStyle=`rgba(255,220,120,${.4+.3*Math.sin(t*3+c.x)})`;X.beginPath();X.arc(c.x,y-20,2.2,0,7);X.fill()}else{X.fillStyle='#2a2216';X.fillRect(c.x-10,y-17,20,3)}}
 for(const s of ST.secs){const a=Math.sin(t*2.2+s.x0)>.2?.5:.15;X.fillStyle=`rgba(255,40,30,${a*.18})`;X.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0);X.fillStyle=`rgba(255,60,40,${a})`;X.beginPath();X.arc(s.x0+18,s.y0+20,3,0,7);X.fill()}
 for(const c of ST.inf){const y=stNpcY(c);if(c.hp<=0){X.save();X.translate(c.x,y);X.fillStyle='rgba(60,80,40,.55)';X.beginPath();X.ellipse(0,-1,20,3,0,0,7);X.fill();X.fillStyle='#4a5a3a';X.beginPath();X.roundRect(-16,-8,24,7,3);X.fill();X.fillStyle=c.skin;X.beginPath();X.arc(12,-5,5,0,7);X.fill();X.restore();continue}
  c.y=y;X.save();if(c.flash>0)X.globalAlpha=.6;X.translate(c.x,y);if(!c.cl)X.rotate(Math.sin(t*3+c.x)*.06+.1*c.face);X.translate(-c.x,-y);drawChar(c,t);X.restore();
  X.fillStyle='#ff3030';X.beginPath();X.arc(c.x+c.face*4,y-40,1.4,0,7);X.fill();
  if(c.hp<70){X.fillStyle='rgba(0,0,0,.5)';X.fillRect(c.x-14,y-60,28,3);X.fillStyle='#8ac850';X.fillRect(c.x-14,y-60,28*c.hp/70,3)}
  if(c.sayT>0&&c.sayS){X.font='600 9px Inter';X.textAlign='center';X.fillStyle='rgba(200,255,180,.85)';X.fillText(c.sayS,c.x,y-66);X.textAlign='start'}}}

// разрушения в статичном буфере станции
function stDecay(g){const st=ST;for(const s of st.secs){g.fillStyle='rgba(0,0,0,.38)';g.fillRect(s.x0,s.y0,s.x1-s.x0,s.fl-s.y0);
  for(let k=0;k<5;k++){const x=s.x0+sr(s.x0+k)*(s.x1-s.x0),y=s.y0+16+sr(s.x0*2+k)*(s.fl-s.y0-30);g.strokeStyle='rgba(10,10,10,.6)';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-14,14),y+rnd(6,18));g.lineTo(x+rnd(-20,20),y+rnd(14,30));g.stroke()}
  g.fillStyle='rgba(30,20,10,.5)';for(let k=0;k<4;k++){const x=s.x0+sr(s.x0*3+k)*(s.x1-s.x0);g.fillRect(x,s.fl-5,rnd(6,16),4)}
  g.fillStyle='rgba(120,20,20,.35)';if(sr(s.x0)>.5){const x=s.x0+sr(s.x0*5)*(s.x1-s.x0);g.beginPath();g.ellipse(x,s.fl-2,14,2.5,0,0,7);g.fill();g.fillRect(x-1,s.y0+40,2,s.fl-s.y0-44)}}}
