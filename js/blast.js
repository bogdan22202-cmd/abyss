'use strict';
/* ===== взрыв реактора по-настоящему (v149) =====
   Раньше перегрев выше 175° сразу заканчивал рейс. Теперь реактор взрывается:
   ударная волна рвёт корпус и бьёт двери, крушит приборы, поджигает
   соседние отсеки, калечит людей. Реакторы уничтожены, стержни сгорают — дальше только аккумуляторы.
   Рейс идёт, пока кто-то жив. Перед взрывом — предупреждения по рации.
   v151: ломает и внутренние переборки и палубы (js/bulkhead.js). На будущее (с Codex): лодку разрывает на куски. */
const BLAST_R=300;
function reactorWarn(sub,dt){if(S.blastFx>0)S.blastFx-=dt;if(sub.blown&&!S.dev.some(d=>d.k==='reactor'&&d.cond>0))return;
 if(sub.temp>150)radio(null,'Реактор вот-вот рванёт! Глушите стержни или уходите из реакторного!','rblast',12);
 else if(sub.temp>135)radio(null,'Реактор перегрет: '+Math.round(sub.temp)+'°. Снизьте мощность!','rwarn',25)}
function reactorBlast(){const sub=S.sub,RS=S.dev.filter(d=>d.k==='reactor');if(!RS.length)return;
 const R=RS.find(d=>d.cond>0)||RS[0],x=R.px,y=R.py-30;sub.blown=(sub.blown||0)+1;
 explode(R.r,x,y,1.6);
 // корпус в большом радиусе (explode берёт ~130 px) — дальше слабее
 for(const h of S.hull){if(h.rear)continue;const d=hyp((h.x+.5)*T-x,(h.y+.5)*T-y);if(d<BLAST_R)dmgTile(h,d<130?70:80*(1-d/BLAST_R))}
 if(typeof brkBlast==='function')brkBlast(x,y,200,100);// v151: переборки и палубы вокруг реакторного
 // двери держат (только побиты): выбитые двери пускали огонь по всей лодке — гибли все
 // приборы — сквозь стены
 for(const d of S.dev){const q=hyp(d.px-x,d.py-30-y);if(q<BLAST_R)d.cond=Math.max(d.k==='bat'?Math.min(d.cond,35):0,d.cond-(d.r===R.r?110:45)*(1-q/BLAST_R))}// аккумулятор в бронекожухе — выживает побитым, на нём держится воздух
 for(const q of RS){q.cond=0;for(const it of q.cont.items)if(it.k==='rod')it.v=0}
 // пожар в реакторном, дым — по отсекам рядом (двери рядом выбивает сам explode)
 ROOMS.forEach((r,i)=>{if(r.bal)return;const q=hyp(r.cx-x,(r.top+r.floor)/2-y);if(q<BLAST_R+r.wd*T*.3){const k=1-q/(BLAST_R+r.wd*T*.3);S.rs[i].smoke=Math.min(1,(S.rs[i].smoke||0)+.6*k);if(S.rs[i].fire>0&&!S.rs[i].fx)S.rs[i].fx=r.cx}});
 sub.temp=70;sub.out=0;S.blastT=S.t;shake=Math.max(shake,2.4);S.blastFx=1.2;
 burst(S.pl,x,y,'#ffffff',60,420);burst(S.pl,x,y,'#ff7a30',80,380);
 radio(null,'РЕАКТОР ВЗОРВАЛСЯ! Пробоины и пожар — заделывайте, тушите, спасайтесь!','rboom',5);
 toast('Реактор взорвался! Почините реактор и заправьте новые стержни — пока энергия только от аккумуляторов','rboomt')}
// белая вспышка на весь экран
function blastFlash(){if(!(S.blastFx>0))return;const g=X;g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(255,240,210,${Math.min(.85,S.blastFx*.8)})`;g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()}
