'use strict';
/* ===== медицина: части тела, травмы, препараты ===== */
const LIMBS=[['head','Голова'],['torso','Грудь'],['abd','Живот'],['pel','Таз'],
 ['lua','Левое плечо'],['la','Левое предплечье'],['lh','Левая кисть'],
 ['rua','Правое плечо'],['ra','Правое предплечье'],['rh','Правая кисть'],
 ['lt','Левое бедро'],['ll','Левая голень'],['lf','Левая стопа'],
 ['rt','Правое бедро'],['rl','Правая голень'],['rf','Правая стопа']];
// Порядок от дистального конца. Старые ключи остаются носителями данных об ампутациях.
const BODY_GROUPS={head:['head'],torso:['torso','abd','pel'],la:['lh','la','lua'],ra:['rh','ra','rua'],ll:['lf','ll','lt'],rl:['rf','rl','rt']};
const ROOT_PART=Object.fromEntries(Object.entries(BODY_GROUPS).flatMap(([root,keys])=>keys.map(k=>[k,root])));
function restoreBody(lb){return Object.assign(newBody(),lb)}
function missingPart(c,k){const root=ROOT_PART[k];return BODY_GROUPS[root].indexOf(k)<limbLost(c,root)}
function fractureIn(c,root,fixed=false){return BODY_GROUPS[root].some(k=>c.lb[k].fr&&!!c.lb[k].sp===fixed)}
const LN=Object.fromEntries(LIMBS);
function newBody(){const b={};for(const[k]of LIMBS)b[k]={w:0,bl:0,bu:0,fr:0,sp:0,bd:0,lost:0,imp:0,tq:0};return b}
// потеря конечности: 1 — кисть/стопа, 2 — до локтя/колена, 3 — вся; imp — бионический протез
const LOSTN={la:['','кисть','предплечье','вся левая рука'],ra:['','кисть','предплечье','вся правая рука'],ll:['','стопа','голень','вся левая нога'],rl:['','стопа','голень','вся правая нога']};
const limbLost=(c,k)=>c.lb[k]&&c.lb[k].lost&&!c.lb[k].imp?c.lb[k].lost:0;
const armsLost=c=>(limbLost(c,'la')?1:0)+(limbLost(c,'ra')?1:0);
function newAff(){return{pois:0,cold:0,morph:0,inf:0,blood:100,conc:0}}
const bleedSum=c=>LIMBS.reduce((a,[k])=>a+c.lb[k].bl,0);
const legFrac=c=>fractureIn(c,'ll')||fractureIn(c,'rl'),legSpl=c=>fractureIn(c,'ll',true)||fractureIn(c,'rl',true);
const armFrac=c=>fractureIn(c,'la')||fractureIn(c,'ra'),armSpl=c=>fractureIn(c,'la',true)||fractureIn(c,'ra',true);
const burnMax=c=>Math.max(...LIMBS.map(([k])=>c.lb[k].bu));
function pickGroup(kind){const r=Math.random();if(kind==='fall')return r<.5?'ll':'rl';if(kind==='bite')return r<.2?'la':r<.4?'ra':r<.6?'ll':r<.8?'rl':'torso';return r<.1?'head':r<.45?'torso':r<.6?'la':r<.75?'ra':r<.88?'ll':'rl'}
function pickPart(kind){const keys=BODY_GROUPS[pickGroup(kind)];return keys[Math.floor(Math.random()*keys.length)]}
// Общий ожог по-прежнему приходится на шесть областей.
function burnBody(c,amount){for(const [root,keys] of Object.entries(BODY_GROUPS)){
 const k=missingPart(c,root)?keys.find(p=>!missingPart(c,p)):root;
 if(k)c.lb[k].bu=Math.min(100,c.lb[k].bu+amount)
}}
// отбрасывание: от сильного удара персонаж отлетает, отскакивает от стен; лежачее тело толкает как куклу
function knock(c,dmg,kx,kind){if(c.out||kind==='fall'||dmg<5)return;const dir=kx!==undefined&&kx!==0?Math.sign(kx):(Math.random()<.5?-1:1),f=Math.min(1,dmg/30);
 if(c.rag){for(const q of c.rag.p){q.ox-=dir*(2+f*5);q.oy+=1+f*3}return}
 c.vx=dir*(90+f*200);c.vy=Math.min(c.vy,-(60+f*170));c.knock=.25+f*.35;c.climb=false;if(f>.55&&!c.dead){c.downT=.9+f*.6;c.rag=null}}
// защита: скафандр (боевой — сильнее), бронежилет и каска в инвентаре
function armorK(c,part,o){let k=1;if(o&&(o.kind==='fall'||o.all&&o.burn&&!o.kind))return k;if(c.suit)k*=c.suit.hv?.3:c.suit.arm?.5:.8;
 if(typeof findItem==='function'){if(part==='head'){if(worn(c,'helmet'))k*=.5}else if(worn(c,'vest'))k*=.66}return k}
function hurt(c,dmg,o){if(c.dead)return;o=o||{};dmg*=DF().d;let part=o.part||pickPart(o.kind);const root=ROOT_PART[part];
 if(missingPart(c,part))part=BODY_GROUPS[root].find(k=>!missingPart(c,k))||'torso';dmg*=armorK(c,part,o);c.hp-=dmg;knock(c,dmg,o.kx,o.kind);const a=c.aff;let L=c.lb[part];
 L.w=Math.min(100,L.w+dmg*1.6);if(o.bleed)L.bl=Math.min(3,L.bl+o.bleed);
 if(o.sever&&LOSTN[root]&&!c.lb[root].lost&&!c.dead&&Math.random()<o.sever*(L.w>60?1.6:1)){const lv=o.lv||(Math.random()<.5?1:Math.random()<.6?2:3);
 const wound=L.w;part=root;L=c.lb[root];
 for(const k of BODY_GROUPS[root].slice(0,lv))if(k!==root)c.lb[k]=newBody()[k];
 L.w=Math.max(L.w,wound);L.bd=0;L.lost=lv;L.imp=0;L.tq=0;L.fr=0;L.sp=0;L.bl=3;c.hp-=8;toast((c.bot?c.name:'Ты')+': откушена '+LOSTN[root][lv]+'!');sfx('bite');if(typeof radio==='function'&&c.bot)radio(c,'Мне оторвало '+LOSTN[root][lv]+'! Нужен жгут!','lost'+c.id,10)}
 if(o.pois)a.pois=Math.min(100,a.pois+o.pois);if(o.zom)a.zom=Math.min(100,(a.zom||0)+o.zom);
 if(o.burn){if(o.all)burnBody(c,o.burn*.6);else L.bu=Math.min(100,L.bu+o.burn)}
 if(o.frac&&LOSTN[ROOT_PART[part]]&&!missingPart(c,part)&&!L.lost&&!L.fr&&Math.random()<o.frac){L.fr=1;L.sp=0;toast((c.bot?c.name:'Ты')+': перелом — '+LN[part].toLowerCase()+'!');sfx('thud')}
 if(part==='head'&&dmg>7)a.conc=Math.min(100,a.conc+dmg*2.5);
 if(c.bot&&dmg>6&&Math.random()<.5)say(c,pick(['А-а!','Чёрт!','Больно!','Меня ранило!','Кровь!']));
 if(c===S.P){shake=Math.max(shake,.25);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}}
function turnZombie(c){c.dead=true;c.hp=0;c.turned=true;if(typeof fearDeath==='function')fearDeath(c);toast((c.bot?c.name:'Ты')+' обращается!');if(typeof radio==='function')radio(null,c.name+' обратился! Это больше не человек','turn'+c.id,5);sfx('groan');
 if(!c.out)S.inside.push({kind:'zom',x:c.x,y:c.y,vx:0,vy:0,hp:90,mhp:90,room:c.room,cd:1,flash:0,ph:0,skin:c.skin,role:c.role});
 if(!c.bot){const al=S.crew.filter(q=>!q.dead&&!q.pris);if(!al.length)end(false,'Ты обратился');else{S.pick=true;if(typeof showPick==='function')showPick()}}}
function afflict(c,dt){const a=c.aff,bl=bleedSum(c);
 // заражение от укусов заражённых: растёт само, при 100 — человек обращается
 if(a.zom>0&&!c.dead){a.zom=Math.min(100,a.zom+.32*dt);if(a.zom>50){c.hp-=.12*dt;if(c===S.P)toast('Заражение распространяется — нужен антитоксин!','zom')}if(a.zom>40&&c.bot&&Math.random()<dt*.02)say(c,pick(['Мне плохо…','Голова кружится…','Кожа горит…']));if(a.zom>=100)turnZombie(c)}
 if(bl>0){a.blood=Math.max(0,a.blood-bl*.8*dt);c.hp-=bl*.35*dt;if(Math.random()<bl*dt*3){if(c.out){const[wx,wy]=L2W(c.x,c.y-20);S.pw.push({x:wx,y:wy,vx:rnd(-10,10),vy:-rnd(5,20),l:1.5,c:'rgba(170,20,20,.8)',s:3,smoke:1})}else S.pl.push({x:c.x+rnd(-4,4),y:c.y-rnd(10,30),vx:rnd(-20,20),vy:0,l:.8,c:'#a01818',s:2.5,g:1})}}
 else a.blood=Math.min(100,a.blood+.06*dt);
 if(a.blood<55)c.hp-=(55-a.blood)*.015*dt;
 if(a.blood<30&&!c.uncon){c.uncon=true;c.koWhy='потеря крови — нужна плазма и перевязка';toast((c.bot?c.name:'Ты')+': потеря крови, без сознания!');sfx('thud')}
 for(const[k]of LIMBS){const L=c.lb[k];if(L.bl>0)L.bl=Math.max(0,L.bl-.006*dt);if(L.bd>0)L.bd-=dt;L.w=Math.max(0,L.w-(L.bd>0?.22:.04)*dt);if(L.w>35&&L.bd<=0&&L.bl===0)a.inf=Math.min(100,a.inf+.06*dt);if(L.bu>0){if(L.bu>50)c.hp-=.01*L.bu*dt;L.bu=Math.max(0,L.bu-.03*dt)}}
 if(a.inf>40)c.hp-=(a.inf-40)*.015*dt;
 if(a.pois>0){c.hp-=a.pois*.03*dt;a.pois=Math.max(0,a.pois-.2*dt)}
 if(a.conc>0){a.conc=Math.max(0,a.conc-.35*dt);if(a.conc>65&&!c.uncon&&Math.random()<dt*.05){c.uncon=true;c.koWhy='сотрясение после удара по голове';c.ox=Math.min(c.ox,30);toast((c.bot?c.name:'Ты')+' теряет сознание: сотрясение')}}
 if(a.morph>0)a.morph-=dt;
 const wet=c.out?!c.suit:c.swim&&!c.suit;a.cold=clamp(a.cold+(wet?3:-2.5)*dt,0,100);if(a.cold>80)c.hp-=.8*dt;
 if(c===S.P){if(bl>.3)toast('Кровотечение! Перевяжи рану (бинт)','bl');if(a.blood<50)toast('Большая кровопотеря — нужна плазма','bld');if(a.pois>40)toast('Отравление — нужен антитоксин','po');if(legFrac(c))toast('Перелом ноги — нужна шина','fr');if(a.inf>40)toast('Инфекция в ране — нужен антибиотик','inf');if(a.cold>60)toast('Переохлаждение! Выбирайся из воды','cold')}}
function slowF(c){const a=c.aff;let f=c.stimT>0?1.3:1;if(c.stimT>0)return f;{const l1=limbLost(c,'ll'),l2=limbLost(c,'rl'),k=[1,.82,.62,.48];f*=k[l1]*k[l2];if(l1&&l2)f=Math.min(f,.32);if(c.lb.ll.imp||c.lb.rl.imp)f*=.97}if(legFrac(c))f*=a.morph>0?.85:.5;else if(legSpl(c))f*=.85;if(a.cold>50)f*=.8;if(a.blood<50)f*=.8;return f}
function armF(c){const al=armsLost(c);if(al)return al>=2?.15:.6;if(armFrac(c))return c.aff.morph>0?.8:.55;if(armSpl(c))return .85;return 1}
// Игровые параметры реанимации. Таймер сохраняется вместе с aff.
// Действие спасателя локально для текущего сеанса, ссылок на экипаж в сейве нет.
const RESCUE_TIME=35,ARREST_LEFT=25,CPR_TIME=5;
const critical=c=>!!c?.aff?.critical&&!c.dead;
const arrested=c=>critical(c)&&c.aff.critical<=ARREST_LEFT;
function canAid(actor,patient){
 return !actor.dead&&!actor.uncon&&!(actor.stunT>0)&&!(actor.downT>0)&&armsLost(actor)<2&&
  !patient.dead&&actor.out===patient.out&&(actor.out||actor.room===patient.room)&&hyp(actor.x-patient.x,actor.y-patient.y)<=80
}
function defibUnit(c){
 return allInv(c).find(it=>it?.k==='defib'&&it.v>=50)
}
function cancelCPR(c){
 if(c?.cpr){delete c.cpr;delete c.rescuer}
}
function revivePatient(actor,c,shock){
 if(!critical(c)||!canAid(actor,c))return false;
 if(shock){
  const it=defibUnit(actor);
  if(!arrested(c)||!it)return false;
  it.v-=50;invDirty=1;sfxC('zap',actor)
 }else if(c.cpr<CPR_TIME||c.rescuer!==actor.id)return false;
 delete c.aff.critical;cancelCPR(c);
 c.hp=Math.max(24,c.hp);
 c.uncon=c.ox<=35||c.aff.blood<30||c.aff.conc>=65;
 c.koWhy=!c.uncon?'':c.ox<=35?'нехватка воздуха':c.aff.blood<30?'потеря крови':'сотрясение';
 toast((c===S.P?'Ты':c.name)+' · пульс восстановлен'+(c.uncon?' · без сознания':''));
 return true
}
function startCPR(actor,c){
 if(!critical(c)||!canAid(actor,c)||c.cpr)return false;
 c.rescuer=actor.id;c.cpr=.001;return true
}
function criticalStep(c,dt){
 if(c.dead)return false;
 if(!critical(c)){
  if(c.hp>0)return false;
  c.aff.critical=RESCUE_TIME;c.uncon=true;c.act=false;c.task=null;
  c.koWhy='критическое состояние';
  if(c.drag){c.drag.dragBy=null;c.drag=null}
  radio(null,(c===S.P?'Ты':c.name)+' · нужна реанимация · '+ROOMS[c.room].n,'critical'+c.id,2);
  for(const b of S.crew)if(b.bot&&b.role==='med')b.think=0
 }
 c.uncon=true;c.hp=Math.max(0,c.hp);
 const prev=c.aff.critical;
 c.aff.critical=Math.max(0,prev-dt);
 if(!c.aff.critical){cancelCPR(c);delete c.aff.critical;return true}
 if(prev>ARREST_LEFT&&arrested(c)){c.koWhy='остановка сердца';toast((c===S.P?'Ты':c.name)+' · остановка сердца')}
 if(c.cpr){
  const b=S.crew.find(o=>o.id===c.rescuer);
  if(!b||!canAid(b,c)||(b.bot?b.task?.t!=='heal'||b.task.c!==c:HPC!==c))cancelCPR(c);
  else if((c.cpr+=dt)>=CPR_TIME)revivePatient(b,c,false)
 }
 return false
}
/* препараты */
const MEDK=['band','tourn','hemo','suture','splint','gel','med','anti','abx','plasma','morph','adr','heat','implant'];
const MEDG={anti:1,abx:1,plasma:1,morph:1,adr:1,heat:1,hemo:1};
function partNeed(L,k){switch(k){case'tourn':return L.lost&&!L.imp&&L.bl>0?95:0;case'implant':return L.lost&&!L.imp&&L.bl<=0?60:0;case'band':return L.bl>0?50+L.bl*20:L.w>20&&L.bd<=0?20:0;case'suture':return L.w>40?L.w:0;case'splint':return L.fr&&!L.sp?80:0;case'gel':return L.bu>10?L.bu:0;case'med':return L.w>12?L.w*.6+L.bl*10:0}return 0}
function bestPart(o,k){let b=null,bs=0;for(const[p]of LIMBS){const s=partNeed(o.lb[p],k);if(s>bs){bs=s;b=p}}return b}
function needs(o,k){if(critical(o))return false;const a=o.aff;if(MEDG[k])switch(k){case'anti':return a.pois>8||(a.zom||0)>4;case'abx':return a.inf>8;case'plasma':return a.blood<85;case'morph':return(legFrac(o)||armFrac(o)||o.hp<50)&&a.morph<=0;case'adr':return o.uncon&&!critical(o);case'heat':return a.cold>25;case'hemo':return bleedSum(o)>1.4}
 if(k==='med'&&(o.hp<85||o.uncon))return true;return!!bestPart(o,k)}
function applyMed(c,o,k,part){const a=o.aff,sk=skill0(c,'med');if(typeof gain==='function')gain(c,'m',4);part=part||bestPart(o,k)||'torso';const L=o.lb[part];let msg='';
 switch(k){case'band':if(L.lost&&!L.imp&&!L.tq){L.bl=Math.max(1,L.bl-1.4);L.bd=70;msg='культя перевязана, но кровит — нужен жгут'}else{L.bl=0;L.bd=70;msg='перевязка: '+LN[part].toLowerCase()}o.hp=Math.min(100,o.hp+5);sfx('heal');break;
  case'tourn':if(L.lost){L.bl=0;L.tq=1;L.bd=90;msg='жгут наложен: '+LN[part].toLowerCase()}else{L.bl=Math.max(0,L.bl-2);msg='жгут: кровь остановлена'}sfx('splint');break;
  case'hemo':for(const[kk]of LIMBS)o.lb[kk].bl=Math.max(0,o.lb[kk].bl-1.2);a.blood=Math.min(100,a.blood+8);msg='кровоостанавливающее';sfx('vial');break;
  case'implant':if(L.lost&&!L.imp){if(c!==o&&lvOf(c,'m')<3&&!(c.station)){msg='ставить протез может только хирург (медицина ★★★)';break}L.imp=1;L.bl=0;L.w=Math.max(L.w,20);o.hp=Math.max(10,o.hp-10);msg='установлен протез: '+LN[part].toLowerCase();sfx('switch')}else msg='протез здесь не нужен';break;
  case'suture':L.w=Math.max(0,L.w-55*sk);L.bl=Math.max(0,L.bl-1.5);L.bd=Math.max(L.bd,30);msg='рана зашита: '+LN[part].toLowerCase();sfx('heal');break;
  case'splint':if(L.fr){L.sp=1;msg='шина: '+LN[part].toLowerCase()}else msg='перелома тут нет';sfx('splint');break;
  case'gel':L.bu=Math.max(0,L.bu-65);msg='ожог обработан';sfx('vial');break;
  case'med':L.w=Math.max(0,L.w-25*sk);L.bl=Math.max(0,L.bl-1);o.hp=Math.min(100,o.hp+25*sk);o.ox=Math.max(o.ox,40);msg='+здоровье';sfx('heal');break;
  case'anti':a.pois=0;if(a.zom>0){a.zom=Math.max(0,a.zom-70);msg=a.zom>0?'заражение отступает — нужна ещё доза':'заражение остановлено'}else msg='яд выведен';sfx('vial');break;case'abx':a.inf=0;msg='инфекция подавлена';sfx('vial');break;
  case'plasma':a.blood=Math.min(100,a.blood+45);o.hp=Math.min(100,o.hp+10);msg='переливание плазмы';sfx('vial');break;
  case'morph':a.morph=90;o.hp=Math.min(100,o.hp+5);msg='боль снята';sfx('vial');break;
  case'adr':o.uncon=false;o.ox=Math.max(o.ox,70);o.hp=Math.min(100,o.hp+15);a.blood=Math.max(a.blood,32);msg='пришёл(ла) в себя';sfx('vial');break;
  case'heat':a.cold=0;msg='согрет(а)';sfx('heal');break}
 if(c===S.P||o===S.P)toast((o===S.P?'Ты':o.name)+': '+msg)}
function treatPlan(c){if(critical(c))return[null,240,'Реанимирую '];const a=c.aff,bl=bleedSum(c);
 if(LIMBS.some(([k])=>c.lb[k].lost&&!c.lb[k].imp&&c.lb[k].bl>0))return['tourn|band',90,'Накладываю жгут ']; if(c.uncon&&bl>.2)return['band|med',88,'Перевязываю '];if(c.uncon&&a.blood<30)return['plasma',86,'Переливаю плазму '];if(c.uncon)return['adr|med',82,'Привожу в чувство '];if(bl>.2)return['band|med',55+bl*12,'Перевязываю '];if(a.blood<55)return['plasma',52,'Переливаю плазму '];
 if((a.zom||0)>8)return['anti',78,'Колю антитоксин от заражения '];if(a.pois>35)return['anti',50,'Даю антитоксин '];if(legFrac(c)||armFrac(c))return['splint',42,'Накладываю шину '];if(a.inf>35)return['abx',40,'Даю антибиотик '];
 if(burnMax(c)>40)return['gel',38,'Обрабатываю ожоги '];if(LIMBS.some(([k])=>c.lb[k].w>55))return['suture|med',36,'Зашиваю рану '];if(a.cold>60)return['heat',30,'Согреваю '];
 if(c.hp<60)return['med|band',30+(100-c.hp)*.5,'Лечу '];return null}
function affList(c){const a=c.aff,L=[],bl=bleedSum(c);if(critical(c))L.push(['♥', (arrested(c)?'Остановка сердца':'Критическое состояние')+' · '+Math.ceil(c.aff.critical)+' с','']);else if(c.uncon)L.push(['💤','Без сознания','adr']);if(bl>.05)L.push(['🩸','Кровотечение','band']);if(a.blood<70)L.push(['🫀','Кровопотеря '+Math.round(100-a.blood)+'%','plasma']);
 if(legFrac(c)||armFrac(c))L.push(['🦴','Перелом','splint']);if(burnMax(c)>15)L.push(['🔥','Ожоги','gel']);if(a.pois>10)L.push(['☠','Отравление','anti']);if(a.inf>15)L.push(['🦠','Инфекция','abx']);
 if(a.conc>30)L.push(['💫','Сотрясение','']);if(a.cold>40)L.push(['❄','Переохлаждение','heat']);if((a.zom||0)>4)L.push(['☣','Заражение','anti']);if(a.morph>0)L.push(['💊','Обезболен','']);if(typeof fearAff==='function'&&S){const f=fearAff(c);if(f)L.push(f)};return L}
function partSev(L){return Math.min(100,Math.max(L.w,L.bl*33,L.bu,L.fr&&!L.sp?75:L.fr?35:0))}
