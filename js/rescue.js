'use strict';
/* ===== живые обломки: выжившие и ловушки на маяках SOS =====
   Часть обломков с маяком SOS (w.sos) при первом приближении получает судьбу:
   'surv' — внутри выживший в скафандре с остатком воздуха: водолаз подплывает, выживший цепляется
            и плывёт за ним; завёл в шлюз — спасён (на станции займёт пустое место в экипаже или станция заплатит).
   'trap' — маяк крутит одну и ту же фразу: на сигнал собрались твари; при подходе водолаза из обломков
            выскакивает хищник. Остальные — как раньше, просто груз.
   Выжившие живут в координатах лодки (как водолазы на тросе), рисуются тем же drawChar. */
const RSV_NAMES=['Семён','Арина','Дина','Лев','Кира','Олег','Нина','Тимур','Вера','Глеб'];
const RSV_MSG=['…здесь живой… воздух на исходе… кто-нибудь…','Говорит выживший с «Кита-3». Я в скафандре у обломков, баллон почти пуст…','…слышите стук? Я заперт в корме… подойдите к обломкам…'];
const TRAP_MSG=['…помогите… помогите… помогите… помогите…','…мы на дне… мы на дне… мы на дне…'];
function rescueRoll(w){if(w.fate!==undefined)return;const r=Math.random();
 w.fate=w.quest?'':r<.38?'surv':r<.58?'trap':'';
 if(w.fate==='surv'){w.msg=pick(RSV_MSG);w.air=rnd(150,220)}
 else if(w.fate==='trap')w.msg=pick(TRAP_MSG)}
function rescueTick(dt){if(!S||S.docked||!S.wrecks)return;const sub=S.sub,cx=sub.x+SCX;
 if(!S.survs)S.survs=[];
 for(const w of S.wrecks){if(!w.sos)continue;if(Math.abs(cx-w.x)<5200)rescueRoll(w);
  if(w.fate==='surv'&&!w.out){w.air-=dt;if(w.air<=0){w.fate='';w.msg='Маяк обломков. Ответа нет.';if(Math.abs(cx-w.x)<4200)radioRaw('SOS','#ff5a5a','…воздух… кончился…',.4,null);continue}
   for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-w.x,wy-w.y)<110){w.out=1;const[lx,ly]=W2L(w.x,w.y-30);
    const s=newCrewObj({id:900+S.survs.length,role:pick(['eng','mech','sec']),room:0,name:pick(RSV_NAMES),x:lx});Object.assign(s,{y:ly,out:true,swim:true,bot:true,suit:mk('suit'),air:w.air,f:c,rsv:1});
    S.survs.push(s);say(s,'Вы пришли! Держусь за тобой…');toast('Выживший '+s.name+' плывёт за тобой — веди к шлюзу, у него воздуха на '+Math.ceil(s.air)+' с','rsv');sfx('pup');break}}}
  if(w.fate==='trap'&&!w.sprung){for(const c of S.crew)if(c.out&&!c.dead){const[wx,wy]=L2W(c.x,c.y-20);if(hyp(wx-w.x,wy-w.y)<260){w.sprung=1;
    spawnMon(pick(['grab','spine','crawl']),w.x+rnd(-30,30),w.y-40);const m=S.mons[S.mons.length-1];if(m){m.st='go';m.stT=0}
    toast('Это ловушка! Из обломков что-то лезет','trap');radioRaw('Капитан','#2f5fb8','Маяк — приманка! Водолаз, назад к лодке!',.05,null);sfx('tension');shake=Math.max(shake,.3);break}}}}
 for(const s of S.survs){if(s.dead||s.saved)continue;s.air-=dt;
  if(s.air<=0){s.dead=true;s.uncon=true;toast('Выживший '+s.name+' задохнулся…','rsvd');typeof glog==='function'&&glog('Выживший '+s.name+' погиб: кончился воздух','SOS');continue}
  if(s.f&&s.f.dead)s.f=null;
  if(!s.f)for(const c of S.crew)if(c.out&&!c.dead&&hyp(c.x-s.x,c.y-s.y)<70){s.f=c;say(s,'Не бросай меня!');break}
  let tx=s.x,ty=s.y;if(s.f){if(s.f.out){tx=s.f.x-s.f.face*26;ty=s.f.y+4}else{tx=40;ty=5*T}}
  const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),sp=d>40?110:d>14?50:0;s.vx=d>1?dx/d*sp:0;s.vy=d>1?dy/d*sp:0;s.x+=s.vx*dt;s.y+=s.vy*dt+Math.sin(S.t*1.7+s.id)*4*dt;if(Math.abs(s.vx)>4)s.face=Math.sign(s.vx);s.anim+=dt*6;
  if(s.sayT>0)s.sayT-=dt;
  if(s.air<30&&!s.warn){s.warn=1;toast(s.name+': воздуха почти нет! Быстрее!','rsvw')}
  if(hyp(s.x-40,s.y-5*T)<26){s.saved=true;S.rescued=(S.rescued||[]);S.rescued.push(s.name);toast('Выживший '+s.name+' на борту!');sfx('pup');radioRaw(s.name,'#8ad0ff','Спасибо… я думал, это конец. Чем смогу — помогу.',0,null);typeof glog==='function'&&glog('Спасён выживший с обломков: '+s.name,'SOS')}}
 S.survs=S.survs.filter(s=>!s.saved&&!(s.dead&&s.air<-20));for(const s of S.survs)if(s.dead)s.air-=dt}
function rescueDraw(t){if(!S||!S.survs)return;for(const s of S.survs){if(s.dead)continue;drawChar(s,t);
 const k=clamp(s.air/120,0,1);X.fillStyle='rgba(0,0,0,.55)';X.fillRect(s.x-12,s.y-62,24,4);X.fillStyle=k>.35?'#6effd0':Math.sin(t*8)>0?'#ff5040':'#802018';X.fillRect(s.x-11.5,s.y-61.5,23*k,3);
 if(Math.random()<.05){const[wx,wy]=L2W(s.x,s.y-42);S.pw.push({x:wx,y:wy,vx:rnd(-5,5),vy:-rnd(20,40),l:2,c:'rgba(200,240,255,.7)',s:2,bub:1})}}}
// на станции: спасённые занимают пустые места в экипаже, остальным платит станция
function rescueReport(rep){if(!S||!S.rescued||!S.rescued.length||!SAVE)return;
 for(const n of S.rescued){const free=SLOTS.find(([sl])=>SAVE.crew[sl]&&!SAVE.crew[sl].alive&&sl!==mySlot(SAVE.role));
  if(free){const cs=SAVE.crew[free[0]];cs.alive=1;cs.st=null;cs.n=n;rep.lines.push('✔ Спасённый '+n+' вступил в экипаж: '+ROLES[free[1]].n.toLowerCase())}
  else{const pp=120+(curNode().layer||0)*20;rep.sum+=pp;rep.lines.push('✔ Спасённый с обломков '+n+' — +'+pp+' кр')}}
 S.rescued=[]}
