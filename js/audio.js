'use strict';
/* ===== звук: записи CC0 (SFX Kit by Wyzowl) + синтез сонара ===== */
let AC=null,MG=null,NB=null,DLY=null,LOOP={},BUF={},sndOn=true,creakT=10,stepT=0,lastPw=1,bubT=3;
let MUSG=null;
function setVol(){if(!SET.vol)stopECGSound();if(MG)MG.gain.value=sndOn?.9*SET.vol:0;if(MUSG)MUSG.gain.value=SET.mus}
try{sndOn=localStorage.getItem('abyss-snd')!=='0'}catch(e){}
const SNDS=['battle','hullhit','clang','ram','rock','breach','door','lock','switch','latch','click','gun','harp','zap','static','pdown','pup','splash','drip','fill','empty','bub1','bub2','bub3','rumble','rumbleL','subdrop','riser','death','fabric','glass','clip','pick','step','thud','stretch','deflate','bite','slam','thunder','zipin'];
// Звуки скачиваются и раскодируются на экране загрузки. Раньше это начиналось с первого касания: 41 файл сразу, рывок и тишина.
// Стык петли сводится плавно: mp3 добавляет в начало и конец тишину, на повторе был щелчок.
function loopBuf(b,sec){const r=b.sampleRate,f=Math.min(b.length>>2,Math.round(sec*r)),n=b.length-f,o=new AudioBuffer({numberOfChannels:b.numberOfChannels,length:n,sampleRate:r});
 for(let c=0;c<b.numberOfChannels;c++){const s=b.getChannelData(c),q=o.getChannelData(c);q.set(s.subarray(0,n));for(let i=0;i<f;i++){const k=i/f;q[i]=s[i]*Math.sqrt(k)+s[n+i]*Math.sqrt(1-k)}}return o}
const SLOOP={rumbleL:['amb',.55,.25],static:['weld',1.6,.05],battle:['bat',1,.05]};
function loopsUp(){if(!AC)return;for(const k in SLOOP){const[n,rate]=SLOOP[k];if(LOOP[n]||!BUF[k+'~'])continue;LOOP[n]=sloop(k+'~',rate);if(n==='bat'){LOOP.bat.g.disconnect();LOOP.bat.g.connect(MUSG)}}}
const SNDP=(()=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O||location.protocol==='file:')return null;let dc;try{dc=new O(1,1,48000)}catch(e){return null}
 const one=k=>fetch('snd/'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>dc.decodeAudioData(a,ok,no))).then(b=>{BUF[k]=b;if(SLOOP[k]){BUF[k+'~']=loopBuf(b,SLOOP[k][2]);loopsUp()}}).catch(()=>{});
 // по четыре за раз, музыка последней
 const L=SNDS.filter(k=>k!=='battle').concat('battle'),run=()=>L.length?one(L.shift()).then(run):0;return Promise.all([run(),run(),run(),run()])})();
if(SNDP)(window.BOOTP=window.BOOTP||[]).push(SNDP);
function audioInit(){if(AC){if(AC.state!=='running'&&AC.state!=='closed')AC.resume().catch(()=>{});return}
 // запас буфера: при занятом процессоре звук трещал
 try{AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:matchMedia('(pointer:coarse)').matches?.08:'interactive'})}catch(e){return}
 MG=AC.createGain();MG.gain.value=sndOn?.9*SET.vol:0;MUSG=AC.createGain();MUSG.gain.value=SET.mus;MUSG.connect(MG);const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;UWF=AC.createBiquadFilter();UWF.type='lowpass';UWF.frequency.value=20000;UWF.Q.value=.7;MG.connect(UWF);UWF.connect(comp);comp.connect(AC.destination);
 NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=i%2?w:b*3.5}
 DLY=AC.createDelay(1);DLY.delayTime.value=.32;const fb=AC.createGain();fb.gain.value=.38;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;DLY.connect(lp);lp.connect(fb);fb.connect(DLY);const wet=AC.createGain();wet.gain.value=.5;lp.connect(wet);wet.connect(MG);
 const loop=(type,f,filt,fq)=>{const g=AC.createGain();g.gain.value=0;let src;if(type==='noise'){src=AC.createBufferSource();src.buffer=NB;src.loop=true}else{src=AC.createOscillator();src.type=type;src.frequency.value=f}
  let n=src;if(filt){const fl=AC.createBiquadFilter();fl.type=filt;fl.frequency.value=fq;if(filt==='bandpass')fl.Q.value=1.2;src.connect(fl);n=fl}n.connect(g);let pn=null;if(AC.createStereoPanner){pn=AC.createStereoPanner();g.connect(pn);pn.connect(MG)}else g.connect(MG);src.start();return{g,src,pn}};
 LOOP.hum=loop('sawtooth',55,'lowpass',180);LOOP.eng=loop('triangle',42,'lowpass',160);LOOP.leak=loop('noise',0,'bandpass',900);LOOP.fire=loop('noise',0,'lowpass',500);LOOP.water=loop('noise',0,'lowpass',300);
 // то же из соседних отсеков — глухо, через стену
 LOOP.leakM=loop('noise',0,'lowpass',380);LOOP.fireM=loop('noise',0,'lowpass',240);LOOP.pumpM=loop('sawtooth',72,'lowpass',120);
 // глубина: толща воды (низкий гул с медленной волной), обтекание корпуса, лопасти винта, течение, гул аномалии
 LOOP.sea=loop('noise',0,'lowpass',140);LOOP.flow=loop('noise',0,'bandpass',520);LOOP.cur=loop('noise',0,'bandpass',260);
 {const g=AC.createGain();g.gain.value=0;const n=AC.createBufferSource();n.buffer=NB;n.loop=true;n.playbackRate.value=.6;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=150;f.Q.value=2;const am=AC.createGain();am.gain.value=.5;const lfo=AC.createOscillator();lfo.frequency.value=4;const lg_=AC.createGain();lg_.gain.value=.5;lfo.connect(lg_);lg_.connect(am.gain);n.connect(f);f.connect(am);am.connect(g);g.connect(MG);n.start();lfo.start();LOOP.prop={g,src:lfo}}
 {const g=AC.createGain();g.gain.value=0;const o=AC.createOscillator();o.type='sine';o.frequency.value=310;const fm=AC.createOscillator();fm.frequency.value=5.3;const fg=AC.createGain();fg.gain.value=60;fm.connect(fg);fg.connect(o.frequency);const o2=AC.createOscillator();o2.type='triangle';o2.frequency.value=93;o.connect(g);o2.connect(g);g.connect(DLY);g.connect(MG);o.start();o2.start();fm.start();LOOP.anom={g,src:o}}
 loopsUp()}
function sloop(k,rate){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[k];s.loop=true;s.playbackRate.value=rate;g.gain.value=0;s.connect(g);g.connect(MG);s.start();return{g,src:s}}
function setSnd(on){if(!on)stopECGSound();sndOn=on;try{localStorage.setItem('abyss-snd',on?'1':'0')}catch(e){}if(MG)MG.gain.value=on?.9*SET.vol:0}
addEventListener('pointerdown',audioInit,{passive:true});addEventListener('keydown',audioInit);
function play(k,vol,rate,pan,delay){if(!AC||!sndOn||!BUF[k])return;const t=AC.currentTime+(delay||0),s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[k];s.playbackRate.value=rate||1;g.gain.value=(vol===undefined?1:vol)*(POS?POS.v:1);s.connect(g);let n=g;
 if(POS){pan=POS.pan;if(POS.m){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=POS.m;g.connect(f);n=f}}
 if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);n.connect(p);n=p}n.connect(MG);s.start(t)}
// Независимый от позиционного звука сигнал медотсека, без реверберации.
let ecgVoice=null;
function stopECGSound(){
 if(!ecgVoice)return;
 const {osc,level}=ecgVoice,now=AC.currentTime;
 ecgVoice=null;
 level.gain.cancelScheduledValues(now);
 level.gain.setTargetAtTime(0,now,.002);
 osc.stop(now+.012)
}
function playECGSound(flat){
 stopECGSound();
 if(!AC||AC.state!=='running'||!MG||!sndOn||!SET.vol||paused||document.hidden||
    !HPC||$('sheet').hidden||!$('sheet').classList.contains('healthSheet'))return;
 const osc=AC.createOscillator(),level=AC.createGain(),now=AC.currentTime;
 const duration=flat ? 1.65:.083,peak=flat ? .062:.085;
 osc.frequency.value=flat ? 780:960;
 level.gain.setValueAtTime(0,now);
 level.gain.linearRampToValueAtTime(peak,now+.006);
 level.gain.setValueAtTime(peak,now+duration-(flat ? .09:.029));
 level.gain.linearRampToValueAtTime(0,now+duration);
 osc.connect(level);level.connect(MG);
 ecgVoice={osc,level};
 osc.onended=()=>{if(ecgVoice?.osc===osc)ecgVoice=null;osc.disconnect();level.disconnect()};
 osc.start(now);osc.stop(now+duration)
}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+dec)}
function tone(type,f0,f1,dur,vol,delay,toDly,pan){if(!AC||!sndOn)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,.008,vol*(POS?POS.v:1),dur);
 let n=g;if(POS){pan=POS.pan;if(POS.m){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=POS.m;g.connect(f);n=f}}if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);n.connect(p);n=p}o.connect(g);n.connect(MG);if(toDly)n.connect(DLY);o.start(t);o.stop(t+dur+.1)}
const lastS={},R=()=>rnd(.9,1.1);
/* ===== звук в пространстве лодки =====
   Слушатель — твой персонаж. Источник в точке (x,y) лодки: громкость падает с расстоянием,
   стерео — по смещению влево/вправо, а если источник вне поля зрения (за стеной, закрытой дверью),
   звук идёт глухо: низкочастотный фильтр и тише. Свои звуки (шаги, лестница, дыхание) — по центру. */
let POS=null;const HEAR_R=760;
function hearAt(x,y,room){if(!S||state!=='play'||S.onSt)return null;const p=S.P;if(!p)return null;
 const d=hyp(x-p.x,y-p.y);if(d>HEAR_R)return null;
 const clr=!p.out&&(typeof LOS!=='undefined'&&LOS?inPoly(LOS.p,x,y)||inPoly(LOS.p,x,y-22):room===undefined||room<0||!!(typeof VIS!=='undefined'&&VIS[room]));
 const k=Math.pow(1-d/HEAR_R,1.4);return{v:clr?k:k*.55,pan:clamp((x-p.x)/360,-1,1)*.85,m:clr?0:p.out?260:520}}
function sfxAt(k,x,y,room,a){if(!AC||!sndOn)return;const h=hearAt(x,y,room);if(!h||h.v<.01)return;POS=h;try{sfx(k,a)}finally{POS=null}}
function playAt(k,vol,rate,x,y,room){if(!AC||!sndOn)return;const h=hearAt(x,y,room);if(!h||h.v<.01)return;POS=h;try{play(k,vol,rate)}finally{POS=null}}
// звук от персонажа: свой — как есть, чужой — из его точки
function sfxC(k,c,a){if(!c||c===S.P)sfx(k,a);else sfxAt(k,c.x,c.y-20,c.room,a)}
function sfx(k,a,pan){if(!AC||!sndOn)return;const now=AC.currentTime;if(lastS[k]&&now-lastS[k]<.06)return;lastS[k]=now;a=a===undefined?1:a;
 switch(k){
  case'ping':tone('sine',1560,1480,1.4,.5,0,true);tone('sine',3120,3000,.4,.07,0,true);break;
  case'zap':play('zap',.55,R()*1.3);play('bite',.35,R());break;
  case'discharge':play('zap',1,.7);play('thunder',.6,1.2);break;
  case'hit':play('hullhit',.45*a+.15,R(),pan);break;
  case'boom':play('clang',.6*a+.3,R()*.9,pan);play('rumble',.25*a,1.2);break;
  case'ram':play('ram',1,.9);play('rumble',.6,.9);break;
  case'rock':play('rock',.9,R()*.8);play('clang',.4,.7);break;
  case'creak':play('stretch',.22,rnd(.22,.32),rnd(-.6,.6));break;
  case'gun':play('gun',.75,R()*1.15,pan);play('hullhit',.25,1.3,pan);break;
  case'harp':play('harp',.5,R());break;
  case'door':play('door',.45,R()*1.2);break;
  case'doorc':play('lock',.5,R());break;
  case'switch':play('switch',.5,R());break;
  case'deny':{play('latch',.5,.7);if(AC){const t=AC.currentTime;for(let k=0;k<2;k++){const o2=AC.createOscillator(),g=AC.createGain();o2.type='square';o2.frequency.value=180;g.gain.setValueAtTime(0,t+k*.17);g.gain.linearRampToValueAtTime(.12,t+k*.17+.01);g.gain.linearRampToValueAtTime(0,t+k*.17+.12);o2.connect(g);g.connect(MG);o2.start(t+k*.17);o2.stop(t+k*.17+.14)}}break}
  case'heal':play('fabric',.6,R());break;
  case'vial':play('glass',.5,R()*1.3);break;
  case'splint':play('clip',.6,R()*.8);play('fabric',.4);break;
  case'alarm':play('breach',.45);break;
  case'roar':{const s=a;play('deflate',.55,.22/Math.pow(s,.35),pan);play('rumble',.18*s,.9,pan);break}
  case'screech':play('stretch',.3,rnd(1.4,1.8),pan);break;
  case'bite':play('bite',.6,R());play('stretch',.2,2.2);break;
  case'splash':play('splash',.5,R());break;
  case'click':play('click',.6);break;
  case'pick':play('pick',.6,R());break;
  case'fill':play('fill',.6,.8);break;
  case'empty':play('empty',.7,1);play('splash',.4,.8);break;
  case'death':play('death',.7);break;
  case'thud':play('thud',.6,.8);break;
  case'tension':play('riser',.45);break;
  case'big':play('subdrop',.8);play('rumble',.5,.8);break;
  case'pdown':play('pdown',.6);break;
  case'pup':play('pup',.5);break;
  case'bub':play(pick(['bub1','bub2','bub3']),.25,rnd(.7,1.2),pan);break;
  case'radio':play('static',.18,2.2);tone('square',1250,1250,.05,.05);tone('square',1650,1650,.05,.04,.07);break;
  case'groan':tone('sawtooth',rnd(70,95),rnd(50,60),.9,.07*a);play('stretch',.12,.4);break;
  case'breach':play('breach',.7,R(),pan);play('splash',.5,.8,pan);break;
  case'klaxon':tone('sawtooth',420,420,.35,.06);tone('sawtooth',320,320,.35,.06,.4);break;
  case'tst':tone('square',1900,1900,.045,.05);break;
  case'beep':tone('sine',990,990,.12,.06);break;
  case'rung':play('clang',.07,rnd(1.6,2),pan);break;
  default:if(BUF[k])play(k,.45*a+.1,R(),pan)}}
// сонар: пинг и эхо целей
function doPing(){const sub=S.sub;if(S.t-sub.ping<1.5)return;sub.ping=S.t;sfx('ping');attractPing();if(!AC||!sndOn)return;
 const cx=sub.x+SCX,cy=sub.y+SCY,rng=2600*(1+.3*UP('sonar'));
 for(const m of S.mons){const d=hyp(m.x-cx,m.y-cy);if(d>rng)continue;if(m.t==='lurk'&&hyp(m.vx||0,m.vy||0)<25)continue;const big={levi:3,grab:1.8,jelly:1.6,lurk:1.4,spine:1,dart:.8,crawl:.9,mite:.4}[m.t]||1,del=.35+d/1600,v=clamp((1-d/rng)*.12*big,.015,.3),f=1900/Math.sqrt(big);
  tone('sine',f,f*.96,.18+big*.08,v,del,false,(m.x-cx)/rng);if(big>2)tone('sine',f/2,f/2.1,.5,v*.7,del+.03)}
 if(S.npc&&S.npc.st!=='aboard'){const d=hyp(S.npc.x-cx,S.npc.y-cy);if(d<rng*1.5){tone('sine',2400,2400,.12,.08,.35+d/1600);tone('sine',2400,2400,.12,.08,.55+d/1600)}}}
function audioTick(dt){musicTick(dt);if(!AC||!sndOn||!S)return;const t=AC.currentTime,set=(L,v,f)=>{if(!L)return;L.g.gain.setTargetAtTime(v,t,.25);if(f&&L.src.frequency)L.src.frequency.setTargetAtTime(f,t,.3)};
 const play_=state==='play',p=S.P,inside=play_&&!p.out,sub=S.sub;
 set(LOOP.amb,play_?(p.out?.6:.35):0);
 set(LOOP.hum,inside?.02+.04*clamp(sub.out/120,0,1):0,46+sub.out*.12);
 set(LOOP.eng,play_?.08*Math.abs(sub.thr)*eff(S.D.engine):0,38+Math.abs(sub.thr)*22);
 const near=(lp,lm,list,cap)=>{let a=0,b=0,pa=0,pb=0;for(const[x,y,room,v]of list){const h=hearAt(x,y,room);if(!h)continue;if(h.m){b+=v*h.v;pb+=v*h.v*h.pan}else{a+=v*h.v;pa+=v*h.v*h.pan}}
  set(lp,Math.min(cap,a));set(lm,Math.min(cap*.8,b*1.3));if(lp&&lp.pn&&a>0)lp.pn.pan.setTargetAtTime(clamp(pa/a,-1,1),t,.2);if(lm&&lm.pn&&b>0)lm.pn.pan.setTargetAtTime(clamp(pb/b,-1,1),t,.2)};
 {const L=[];if(play_)for(const h of S.hull)if(h.leak&&h.room>=0)L.push([(h.x+.5)*T,(h.y+.5)*T,h.room,h.leak*.22]);near(LOOP.leak,LOOP.leakM,L,.3)}
 const w=held(p);set(LOOP.weld,play_&&p.act&&w&&w.k==='weld'&&w.v>0&&p.using?.35:0);
 {const L=[];if(play_)ROOMS.forEach((r,i)=>{const f=S.rs[i].fire;if(f>.02&&!r.bal)L.push([r.cx,r.floor-20,i,f*.45])});near(LOOP.fire,LOOP.fireM,L,.35)}
 if(!LOOP.pump&&AC){const g=AC.createGain();g.gain.value=0;const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=72;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=220;o.connect(f);f.connect(g);g.connect(MG);o.start();LOOP.pump={g,src:o}}
 {const L=[];if(play_)for(const d of S.dev)if(d.k==='pump'&&d.work&&eff(d)>0)L.push([d.px,d.py-20,d.r,.06]);near(LOOP.pump,LOOP.pumpM,L,.06)}
 if(LOOP.weld&&play_&&p.act&&w&&w.k==='cutter'&&w.v>0)set(LOOP.weld,.45);set(LOOP.water,inside&&p.swim?.2:0);
 {const sea=play_&&!S.docked?(p.out?.16:.07):0;set(LOOP.sea,sea*(.75+.25*Math.sin(t*.23)*Math.sin(t*.071)));
  const spd=hyp(sub.vx,sub.vy);set(LOOP.flow,play_&&!S.docked?Math.min(.12,spd/900)*(p.out?1.6:.6):0);
  const th=play_&&!S.docked?Math.abs(sub.thr)*eff(S.D.engine):0;set(LOOP.prop,th*(p.out?.22:.1));if(LOOP.prop)LOOP.prop.src.frequency.setTargetAtTime(2.5+th*8,t,.4);
  let cv=0;if(play_&&!S.docked&&typeof curAt==='function'){const[a,b]=curAt(sub.x+SCX);cv=Math.min(.2,hyp(a,b)/1100)}set(LOOP.cur,cv*(p.out?1.4:.7));
  const an=play_&&!S.docked&&typeof anomNear==='function'?anomNear(sub.x+SCX):0;set(LOOP.anom,an*.035,280+Math.sin(t*.7)*40)}
 if(!play_)return;
 // давление: щелчки и стоны металла тем чаще, чем глубже; изредка — далёкий зов из темноты
 if(!S.docked){const dp=clamp(((sub.depth||2600)-2200)/1200,0,1);S._tick=(S._tick||rnd(2,5))-dt;if(S._tick<=0){S._tick=rnd(2.5,7)*(1-.5*dp);play('clang',.03+.04*dp,rnd(2.4,3.4),rnd(-.8,.8))}
  S._grn=(S._grn||rnd(15,30))-dt;if(S._grn<=0){S._grn=rnd(18,40)*(1-.4*dp);sfx('groan',.6+dp*.6);if(Math.random()<.5)play('stretch',.1,rnd(.18,.26),rnd(-.7,.7),.5)}
  S._far=(S._far||rnd(40,80))-dt;if(S._far<=0){S._far=rnd(60,140);const f=rnd(120,170);tone('sine',f,f*.62,3.2,.03,0,true,rnd(-.8,.8));tone('sine',f*1.5,f*.9,2.6,.012,.3,true)}
  if(S.anomIn&&Math.random()<dt*.8)play('static',.08,rnd(.6,1.6),rnd(-.6,.6))}
 if(!S.docked){S._klx=(S._klx||0)-dt;const ff=typeof floodFrac==='function'?floodFrac():0;const sir=S.alarms&&S.alarms.some(A=>A&&A.on);if(S._klx<=0&&(!sir&&(ff>.18||S.inside.length)||S.hijack!=null&&S.hijack!==undefined)){S._klx=ff>.35?3.5:6;sfx('klaxon')}}
 if(inside&&S.rs[p.room].o2<30){S._o2b=(S._o2b||0)-dt;if(S._o2b<=0){S._o2b=1.2;sfx('beep')}}
 
 for(const c of S.crew){if(c===p||c.dead||c.out)continue;c._st=(c._st||rnd(0,.4))-dt;if(c._st>0)continue;
  if(c.act&&c.using){const it=held(c);if(it&&(it.k==='weld'||it.k==='cutter')&&it.v>0){c._st=rnd(.15,.35);playAt('static',.1,rnd(1.4,1.9),c.using[0],c.using[1],c.room)}}}
 for(const m of S.inside){if(m.hp<=0||m.rm)continue;m._st=(m._st||rnd(0,.5))-dt;if(m._st>0)continue;const sp=hyp(m.vx||0,m.vy||0);
  if(sp>30){m._st=m.big?.34:.22;playAt('step',m.big?.16:.09,m.big?rnd(.55,.7):rnd(1.5,1.9),m.x,m.y,m.room)}else m._st=.3;
  if(Math.random()<.04){POS=hearAt(m.x,m.y-10,m.room);if(POS)play('stretch',.25,rnd(1.4,1.8));POS=null}}
  creakT-=dt;if(creakT<=0){creakT=rnd(7,18)*(1-.5*clamp((sub.depth-2600)/400,0,1));sfx('creak')}
 
 if(p.swim||p.out){bubT-=dt;if(bubT<=0){bubT=rnd(1.5,4);sfx('bub')}}
 if(lastPw>.3&&sub.pw<=.3)sfx('pdown');if(lastPw<.5&&sub.pw>=.5&&S.t>2)sfx('pup');lastPw=sub.pw}

/* ===== музыка: спокойная генеративная тема + боевой трек (Battle Theme A, cynicmusic, CC0) ===== */
let musT=2,musI=0,threatS=0;const CHORDS=[[110,130.8,164.8],[87.3,110,130.8],[73.4,87.3,110],[82.4,98,123.5],[110,130.8,164.8],[98,123.5,146.8]],PENTA=[440,523.3,587.3,659.3,784,880,1046.5];
function pad(f,t,vol){if(!AC)return;const o1=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o1.type='triangle';o2.type='sine';o1.frequency.value=f;o2.frequency.value=f*1.004;lp.type='lowpass';lp.frequency.value=650;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+2.6);g.gain.setValueAtTime(vol,t+4);g.gain.exponentialRampToValueAtTime(.0005,t+9.5);o1.connect(lp);o2.connect(lp);lp.connect(g);g.connect(MUSG);{const e=AC.createGain();e.gain.value=SET.mus;g.connect(e);e.connect(DLY)}o1.start(t);o2.start(t);o1.stop(t+10);o2.stop(t+10)}
// под водой (плывёшь в затопленном отсеке или снаружи): звук глухой, всплеск при нырке, пузыри дыхания
let UWF=null,uwOn=false,uwB=0;
function underTick(dt,play_){if(!UWF)return;const P=play_&&S.P,uw=!!(P&&!P.dead&&(P.swim||P.out));
 if(uw!==uwOn){uwOn=uw;UWF.frequency.setTargetAtTime(uw?520:20000,AC.currentTime,uw?.08:.25);if(P&&!S.onSt)sfx('splash',uw?.8:.5)}
 if(uw){uwB-=dt;if(uwB<=0){uwB=rnd(2.2,4.2);sfx(pick(['bub1','bub2','bub3']),.35)}}}
function musicTick(dt){if(!AC||!sndOn)return;const play_=state==='play'&&S;underTick(dt,play_);let th=0;
 if(play_){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;if(S.inside.length)th=1;for(const m of S.mons)if(m.st!=='leave'&&hyp(m.x-cx,m.y-cy)<1000){th=1;break}}
 threatS+=((th?1:0)-threatS)*Math.min(1,dt*(th?.8:.25));if(LOOP.bat)LOOP.bat.g.gain.setTargetAtTime(play_?threatS*.3*SET.mus:0,AC.currentTime,.4);
 musT-=dt;if(musT<=0){musT=rnd(5.5,8);const calm=1-threatS;if(calm>.15&&state!=='over'){const t=AC.currentTime+.05,ch=CHORDS[musI++%CHORDS.length];ch.forEach((f,i)=>pad(f,t+i*.25,.035*calm));
  if(Math.random()<.45){const f=pick(PENTA);tone('sine',f,f,3.2,.025*calm*SET.mus,rnd(1,3),true)}}}}
