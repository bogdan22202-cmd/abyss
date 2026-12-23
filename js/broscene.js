'use strict';
/* v154: пейзажи брата (из его сборки: assets/expedition/scene0–9, js/expedition.js).
   Решение владельца: это заставка главного меню — пейзажи сменяют друг друга и медленно наплывают,
   внизу подпись (номер, название, файл). В игре по умолчанию наш фон; пейзажи брата как дальний
   фон моря можно включить в меню N («Пейзажи дна вдали» → «Брата»), по паре на биом, как у него.
   Файлы: assets/bro/biomes/sceneN.webp, список и как убрать — assets/bro/biomes/README.md.
   Убрать один: меню N → «Пейзажи брата» (и из заставки, и из игры; localStorage 'abyss-bsoff').
   Убрать насовсем: удалить строку здесь и файл. */
const BRO_SCENES=[
 {f:'scene0',n:'Базальтовые врата',b:'abyss'},
 {f:'scene1',n:'Подлёдный собор',b:'ice'},
 {f:'scene2',n:'Огненный разлом',b:'vent'},
 {f:'scene3',n:'Лес ламинарии',b:'shelf'},
 {f:'scene4',n:'Свечение медуз',b:'glow'},
 {f:'scene5',n:'Затонувший флот',b:'shelf'},
 {f:'scene6',n:'Каменный город',b:'glow'},
 {f:'scene7',n:'Озеро рассола',b:'ice'},
 {f:'scene8',n:'Серные башни',b:'vent'},
 {f:'scene9',n:'Тень исполина',b:'abyss'}];
let BSOFF=[];try{BSOFF=JSON.parse(localStorage.getItem('abyss-bsoff')||'[]')}catch(e){}
let BSLAB=true;try{BSLAB=localStorage.getItem('abyss-bslab')!=='0'}catch(e){}
const BS_NOW=[];// номера пейзажей, что сейчас на экране
// номер пейзажа брата для биома (half 0 — начало пути, 1 — конец), или -1
function broSceneFor(biome,half,route){const c=[];BRO_SCENES.forEach((s,i)=>{if(s.b===biome&&!BSOFF.includes(i))c.push(i)});if(!c.length)return-1;
 const n=Math.round((route&&route.dg||0)*9+String(route&&route.to||'').length);return c[(n+half)%c.length]}
function broSceneImg(i){return i>=0?broImg('biomes/'+BRO_SCENES[i].f):null}
// как paintedBiomeBack (painted.js), только картинки — брата; нет картинки — наш фон этого биома
function broBiomeBack(g,w,h,x,y,zoom,route,length){
 const [a,b]=route&&route.b||['shelf','shelf'],ia=broSceneFor(a,0,route),ib=broSceneFor(b,1,route);
 const first=broSceneImg(ia)||biomeBackImage(a),second=broSceneImg(ib)||biomeBackImage(b);
 const same=first===second,fade=same?0:clamp((x-length/2+480)/960,0,1);
 const withSecond=fade>0&&second&&second.complete&&second.naturalWidth;
 const nextAlpha=withSecond?fade*.9:0,baseAlpha=withSecond ? .9*(1-fade)/(1-nextAlpha) : .9;
 BS_NOW.length=0;if(baseAlpha>0&&broSceneImg(ia))BS_NOW.push(ia);if(nextAlpha>0&&broSceneImg(ib)&&ib!==ia)BS_NOW.push(ib);
 const p=paintedBiomeStrip(g,first,w,h,x,y,zoom,baseAlpha),q=paintedBiomeStrip(g,second,w,h,x,y,zoom,nextAlpha);
 return p||q}
function bsName(i){const s=BRO_SCENES[i];return '№'+i+' «'+s.n+'» ('+(BIO[s.b]?BIO[s.b].n:s.b)+', '+s.f+'.webp)'}
// подпись на экране (включается в меню N)
function broSceneLabel(){if(!BSLAB||CMP.scene!=='bro'||!BS_NOW.length||state!=='play')return;X.save();X.setTransform(dpr,0,0,dpr,0,0);X.font='600 11px Inter,sans-serif';
 const s='Пейзаж брата: '+BS_NOW.map(bsName).join(' → ');const w=X.measureText(s).width;X.fillStyle='rgba(0,0,0,.55)';X.fillRect(8,H-58,w+12,18);X.fillStyle="#e0a940";X.fillText(s,14,H-45);X.restore()}
// раздел в меню сравнения
function broScenePanel(){const inMenu=typeof state!=='undefined'&&state!=='play',cur=inMenu?(BSM>=0?'заставка меню — '+bsName(BSM):'заставка меню — все убраны'):BS_NOW.length?BS_NOW.map(bsName).join(' → '):(CMP.scene==='bro'?'наш фон (у биома пейзажи брата убраны)':'в игре наши фоны (брата — в заставке меню)');
 return '<div style="margin:14px 0 4px;color:#e0a940;font-weight:600">Пейзажи брата</div><div style="font-size:12px;opacity:.85;margin-bottom:6px">Сейчас на фоне: '+cur+'</div>'+
 '<div style="font-size:12px;opacity:.7;margin-bottom:6px">Кнопка у пейзажа убирает его и из заставки меню, и из игры.</div><button data-bsl="1" style="margin:0 0 8px;padding:4px 10px;border-radius:6px;border:1px solid #3a5058;background:'+(BSLAB?'#2f6a4a':'#18242a')+';color:#eee">Подписи: '+(BSLAB?'вкл':'выкл')+'</button>'+
 BRO_SCENES.map((s,i)=>{const off=BSOFF.includes(i);return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0;opacity:'+(off?.5:1)+'"><img src="assets/bro/biomes/'+s.f+'.webp" alt="" style="width:84px;height:38px;object-fit:cover;border-radius:4px"><div style="flex:1;font-size:12px">№'+i+' '+s.n+'<br><span style="opacity:.7">'+(BIO[s.b]?BIO[s.b].n:s.b)+' · '+s.f+'.webp</span></div><button data-bs="'+i+'" style="padding:4px 8px;border-radius:6px;border:1px solid #3a5058;background:'+(off?'#5a2a2a':'#18242a')+';color:#eee;font-size:12px">'+(off?'Убран':'Показан')+'</button></div>'}).join('')}
function broSceneClick(b){if(b.dataset.bsl){BSLAB=!BSLAB;try{localStorage.setItem('abyss-bslab',BSLAB?'1':'0')}catch(e){}bsMenuCap();return true}
 if(b.dataset.bs===undefined)return false;const i=+b.dataset.bs,k=BSOFF.indexOf(i);if(k>=0)BSOFF.splice(k,1);else BSOFF.push(i);try{localStorage.setItem('abyss-bsoff',JSON.stringify(BSOFF))}catch(e){}if(BSM<0||BSOFF.includes(BSM))bsMenuNext();return true}

// ===== заставка главного меню =====
let BSM=-1,BSL=0;
function bsMenuCap(){const c=document.getElementById('mscap');if(!c)return;c.hidden=!BSLAB||BSM<0;if(BSM>=0)c.textContent=BRO_SCENES[BSM].n+' · Бездна'}
function bsMenuNext(preferGates=false){const a=document.getElementById('msc0');if(!a)return;const on=BRO_SCENES.map((s,i)=>i).filter(i=>!BSOFF.includes(i));
 if(!on.length){BSM=-1;for(const k of[0,1])document.getElementById('msc'+k).style.opacity=0;bsMenuCap();return}
 const choices=on.length>1?on.filter(n=>n!==BSM):on;
 const i=preferGates&&on.includes(0)?0:choices[Math.floor(Math.random()*choices.length)];
 BSM=i;BSL=1-BSL;const el=document.getElementById('msc'+BSL),old=document.getElementById('msc'+(1-BSL));
 const name=i===0?'basalt-gates':BRO_SCENES[i].f;
 el.style.setProperty('--scene-pc','url(assets/painted/menu/'+name+'-3840.webp)');
 el.style.setProperty('--scene-phone','url(assets/painted/menu/'+name+'-1920.webp)');
 el.classList.remove('kb');void el.offsetWidth;el.classList.add('kb');
 el.style.opacity=1;old.style.opacity=0;bsMenuCap()}
function bsMenuInit(){const m=document.getElementById('menu'),bg=m&&m.querySelector('.mbg');if(!bg||document.getElementById('msc0'))return;
 const st=document.createElement('style');st.textContent='.msc{position:absolute;inset:-6%;background:center/cover no-repeat;opacity:0;transition:opacity 2.8s ease}'+
  '.msc{background-image:var(--scene-pc)}'+
  '@media(max-width:1000px),(pointer:coarse) and (max-width:1400px),(max-width:1500px) and (max-resolution:1.1dppx){.msc{background-image:var(--scene-phone)}}'+
  '.msc.kb{animation:bskb 18s linear forwards}@keyframes bskb{from{transform:scale(1.02) translateX(-1.8%)}to{transform:scale(1.12) translateX(1.8%)}}'+
  '.mscdim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,rgba(1,12,16,.08),rgba(1,8,12,.55) 78%),linear-gradient(rgba(1,8,12,.15),rgba(1,8,12,.02) 40%,rgba(1,8,12,.45))}'+
  '#mscap{position:fixed;left:10px;bottom:8px;z-index:2;font:600 11px Inter,sans-serif;color:rgba(224,169,64,.85);text-shadow:0 1px 3px #000;pointer-events:none}';
 document.head.appendChild(st);
 bg.insertAdjacentHTML('afterbegin','<div class="msc" id="msc0"></div><div class="msc" id="msc1"></div><div class="mscdim"></div>');
 m.insertAdjacentHTML('beforeend','<div id="mscap" hidden></div>');
 bsMenuNext(true);setInterval(()=>{if(!m.hidden&&!document.hidden)bsMenuNext()},14000)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',bsMenuInit);else bsMenuInit();
