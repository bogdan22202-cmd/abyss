'use strict';
/* ===== твари живут в пещере (v164) =====
   Раньше стая появлялась в 1200–1600 от лодки (иногда сзади) и сразу бросалась: слух был больше этого расстояния.
   Теперь:
   - стая стоит на своём месте в пещере (логово) и появляется заранее, за 3400 по курсу — её видно на сонаре;
   - пока не слышит лодку — бродит у логова;
   - слух зависит от шума: тяга винта, пинг, стрельба, удары о скалы и по корпусу. Тихий ход — 250, полный — около 1300;
   - услышала — настораживается (aw растёт) и медленно плывёт к месту, откуда шёл звук. Набрала aw=1 — атакует;
   - вблизи (480) лодку замечают и без шума; одна заметила — стая поднимается вместе;
   - потеряла лодку надолго — успокаивается и остаётся там, где была;
   - случайные встречи в пути и «пинг привлёк внимание» приходят издалека (2200–2800), а не из-под корпуса;
     у стаи из логова время атаки отсчитывается с начала атаки (35–60 с, у крупных дольше);
     пришлые со временем уплывают, а новых не зовём, пока вокруг уже 8 пришлых. */
let LAIRG=0;
// шум лодки 0..1 и радиус слуха
function subNoise(){const sub=S.sub;return Math.min(1,Math.abs(sub.thr)*.7+(S.t-sub.ping<4?.8:0)+(S.noise||0)*.6)}
const hearR=n=>250+1500*n;
// поставить стаю у логова: x — место в пещере, y — случайная точка в проходе
function placeGroup(s){const x=s.x,c=tAt(S.ter.C,x),f=tAt(S.ter.F,x),gid=++LAIRG,hy=rnd(c+Math.min(220,(f-c)/3),f-Math.min(220,(f-c)/3));
 s.g.forEach(t=>{const mx=x+rnd(-220,220),c2=tAt(S.ter.C,mx)+70,f2=tAt(S.ter.F,mx)-70,my=clamp(hy+rnd(-160,160),c2,Math.max(c2,f2));spawnMon(t,mx,my);const m=S.mons[S.mons.length-1];m.gid=gid;m.hx=mx;m.hy=my;m.aw=0;m.lair=1});
 return gid}
// тревога: стая поднимается, капитан/сонар сообщает один раз на стаю
function monAlert(m){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY;
 for(const q of S.mons)if(q!==m&&!q.aggro&&q.gid&&q.gid===m.gid&&hyp(q.x-m.x,q.y-m.y)<900){q.aw=Math.max(q.aw||0,.85);q.lh=[cx,cy]}
 const k='alert'+(m.gid||Math.round(m.x/500));if(S.alerts&&S.alerts[k])return;(S.alerts||(S.alerts={}))[k]=1;
 const back=m.x<cx-HB.hx,where=back?'сзади':m.y<cy-300?'сверху':m.y>cy+300?'снизу':'спереди';
 if(m.t==='levi'){toast('Сонар: что-то огромное идёт на нас '+where+'!');shout(4,'leviathan');sfx('roar',1)}
 else if(typeof capSay==='function')capSay('Нас услышали: '+MN[m.t].toLowerCase()+' '+where+' — идёт на нас!',k,5);
 sfx('tension')}
// чувства твари. Возвращает [vx,vy] для спокойного поведения или null, если она атакует
function monSense(m,dt,dd,mt){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY,hear=hearR(subNoise());
 // пришлые (встречи в пути) со временем уплывают, если так и не нашли лодку
 if(!m.lair&&m.life<0&&!m.aggro)return null;
 if(m.aggro){if(dd>Math.max(1500,hear*1.6)){m.lost=(m.lost||0)+dt;if(m.lost>14){m.aggro=0;m.aw=.5;m.lost=0;m.st='go';m.lh=null;m.hx=m.x;m.hy=m.y}}else m.lost=0;return m.aggro?null:[0,0]}
 const ear=dd<hear?.15+.6*(1-dd/hear):0,eye=dd<480?1.5:0;
 if(ear||eye){m.aw=Math.min(1,(m.aw||0)+dt*(ear+eye));m.lh=[cx,cy]}else m.aw=Math.max(0,(m.aw||0)-dt*.04);
 if(m.aw>=1){m.aggro=1;m.st='go';if(m.lair&&!m.boss)m.life=m.t==='levi'?rnd(60,90):m.t==='pry'?rnd(90,120):m.t==='crawl'?rnd(90,120):rnd(35,60);monAlert(m);return null}
 if(m.aw>.35&&m.lh){const ex=m.lh[0]-m.x,ey=m.lh[1]-m.y,ed=hyp(ex,ey)||1;if(ed<140){m.lh=null;m.hx=m.x;m.hy=m.y}return[ex/ed*mt.sp*.4,ey/ed*mt.sp*.4]}
 const hx=m.hx??m.x,hy=m.hy??m.y;return[Math.cos(m.ph*.3+m.td)*mt.sp*.18+clamp(hx-m.x,-200,200)*.2,Math.sin(m.ph*.4+m.td)*mt.sp*.1+clamp(hy-m.y,-200,200)*.2]}
// встреча в пути: стая издалека, спереди или сзади; aw — насколько уже насторожена
function farGroup(t,n,front,aw){const sub=S.sub,cx=sub.x+SCX,cy=sub.y+SCY,x=cx+(front?1:-1)*rnd(2200,2800),c=tAt(S.ter.C,x),f=tAt(S.ter.F,x),hy=clamp(cy+rnd(-300,300),c+120,Math.max(c+120,f-120)),gid=++LAIRG;
 for(let k=0;k<n;k++){const mx=x+rnd(-200,200),c2=tAt(S.ter.C,mx)+70,f2=tAt(S.ter.F,mx)-70;spawnMon(t,mx,clamp(hy+rnd(-150,150),c2,Math.max(c2,f2)));const m=S.mons[S.mons.length-1];m.gid=gid;m.hx=m.x;m.hy=m.y;m.aw=aw;m.lh=aw>.35?[cx,cy]:null;m.lair=0}}
