'use strict';
/* v153: пейзажи брата — дальний фон моря (из его сборки: assets/expedition/scene0–9, js/expedition.js).
   Файлы: assets/bro/biomes/sceneN.webp, список и как убрать — assets/bro/biomes/README.md.
   У каждого биома по два пейзажа (как у брата), в рейсе берётся один из пары по маршруту:
   первая половина пути — пейзаж первого биома, вторая — второго, со сменой посередине.
   Убрать один: меню N → «Пейзажи брата» (запоминается в localStorage 'abyss-bsoff').
   Убрать насовсем: удалить строку здесь и файл. Если у биома пейзажей не осталось — наш фон. */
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
 const first=broSceneImg(ia)||PAINTED.images['biome_'+a],second=broSceneImg(ib)||PAINTED.images['biome_'+b];
 const same=first===second,fade=same?0:clamp((x-length/2+480)/960,0,1);
 const withSecond=fade>0&&second&&second.complete&&second.naturalWidth;
 const nextAlpha=withSecond?fade*.9:0,baseAlpha=.9*(1-fade)/(1-nextAlpha);
 BS_NOW.length=0;if(baseAlpha>0&&broSceneImg(ia))BS_NOW.push(ia);if(nextAlpha>0&&broSceneImg(ib)&&ib!==ia)BS_NOW.push(ib);
 const p=paintedBiomeStrip(g,first,w,h,x,y,zoom,baseAlpha),q=paintedBiomeStrip(g,second,w,h,x,y,zoom,nextAlpha);
 return p||q}
function bsName(i){const s=BRO_SCENES[i];return '№'+i+' «'+s.n+'» ('+(BIO[s.b]?BIO[s.b].n:s.b)+', '+s.f+'.webp)'}
// подпись на экране (включается в меню N)
function broSceneLabel(){if(!BSLAB||CMP.scene!=='bro'||!BS_NOW.length)return;X.save();X.setTransform(dpr,0,0,dpr,0,0);X.font='600 11px Inter,sans-serif';
 const s='Пейзаж брата: '+BS_NOW.map(bsName).join(' → ');const w=X.measureText(s).width;X.fillStyle='rgba(0,0,0,.55)';X.fillRect(8,H-58,w+12,18);X.fillStyle="#e0a940";X.fillText(s,14,H-45);X.restore()}
// раздел в меню сравнения
function broScenePanel(){const cur=BS_NOW.length?BS_NOW.map(bsName).join(' → '):(CMP.scene==='bro'?'наш фон (у биома пейзажи брата убраны или на станции свой фон)':'выбраны наши фоны');
 return '<div style="margin:14px 0 4px;color:#e0a940;font-weight:600">Пейзажи брата</div><div style="font-size:12px;opacity:.85;margin-bottom:6px">Сейчас на фоне: '+cur+'</div>'+
 '<button data-bsl="1" style="margin:0 0 8px;padding:4px 10px;border-radius:6px;border:1px solid #3a5058;background:'+(BSLAB?'#2f6a4a':'#18242a')+';color:#eee">Подпись на экране: '+(BSLAB?'вкл':'выкл')+'</button>'+
 BRO_SCENES.map((s,i)=>{const off=BSOFF.includes(i);return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0;opacity:'+(off?.5:1)+'"><img src="assets/bro/biomes/'+s.f+'.webp" alt="" style="width:84px;height:38px;object-fit:cover;border-radius:4px"><div style="flex:1;font-size:12px">№'+i+' '+s.n+'<br><span style="opacity:.7">'+(BIO[s.b]?BIO[s.b].n:s.b)+' · '+s.f+'.webp</span></div><button data-bs="'+i+'" style="padding:4px 8px;border-radius:6px;border:1px solid #3a5058;background:'+(off?'#5a2a2a':'#18242a')+';color:#eee;font-size:12px">'+(off?'Убран':'Показан')+'</button></div>'}).join('')}
function broSceneClick(b){if(b.dataset.bsl){BSLAB=!BSLAB;try{localStorage.setItem('abyss-bslab',BSLAB?'1':'0')}catch(e){}return true}
 if(b.dataset.bs===undefined)return false;const i=+b.dataset.bs,k=BSOFF.indexOf(i);if(k>=0)BSOFF.splice(k,1);else BSOFF.push(i);try{localStorage.setItem('abyss-bsoff',JSON.stringify(BSOFF))}catch(e){}return true}
