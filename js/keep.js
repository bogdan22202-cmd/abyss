'use strict';
/* ===== вещи на борту между рейсами =====
   Раньше по прибытии лодка собиралась заново с заводским набором, и всё, что лежало в сумке и шкафах, пропадало.
   Теперь вещи живут в SAVE.hold:
   • crew  — пояс, сумка, одежда, скафандр каждого по его месту в экипаже (n — имя: новичок чужое не получает);
   • dev   — содержимое шкафов и машин [тип, номер среди таких же, предметы];
   • items — лежит на полу; ext — огнетушитель на стене; sup=1 — после рейса ещё не пополняли припасы.
   Снимок делается по прибытии, у причала (раз в 5 с и при уходе со страницы) и перед отплытием.
   Пополнение на аванпосте: недостающее добавляется до заводского запаса лодки, лишнее не трогается. Копий не появляется:
   считаем всё, что есть на борту. Боты перед рейсом получают свой рабочий набор. */
const HFOOD=['ration','can','meal','water','bread','flask'];
// это сдаётся на станции или относится к одному рейсу
const hGone=k=>['crate','pkg','valu','ore','art','trophy','bbox','sample','hose'].includes(k)||k.startsWith('tr_');
const hCopy=o=>JSON.parse(JSON.stringify(o));
const hSt=k=>IT[k]&&IT[k].st||1;
let HOLDRAW=null,holdT=5;
function holdName(c){const cs=SAVE.crew[c.slot];return cs?cs.n:c.name}
function holdOrd(){const n={};return S.dev.map(d=>{n[d.k]=(n[d.k]||0)+1;return n[d.k]-1})}
function holdOf(c){return{n:holdName(c),belt:c.belt,bag:c.bag,gear:c.gear||null,lh:c.lh||null,suit:c.suit||null,hand:c.hand||0}}
function holdBuild(){const ord=holdOrd(),h={v:1,crew:{},dev:[],items:S.items.filter(q=>q&&q.it&&!q.dead).map(q=>({it:q.it,x:Math.round(q.x),y:Math.round(q.y)})),ext:S.extStand||null};
 for(const c of S.crew)if(!c.pris&&!c.dead&&SAVE.crew[c.slot])h.crew[c.slot]=holdOf(c);
 S.dev.forEach((d,i)=>{if(d.cont)h.dev.push([d.k,ord[i],d.cont.items])});return h}
function holdFilter(h,ok){const f=t=>t&&IT[t.k]&&ok(t)?t:null;
 for(const s in h.crew){const c=h.crew[s];c.belt=c.belt.map(f);c.bag=c.bag.map(f);c.lh=f(c.lh);c.suit=f(c.suit);if(c.gear)for(const k in c.gear)c.gear[k]=f(c.gear[k])}
 for(const d of h.dev)d[2]=d[2].filter(f);h.items=h.items.filter(q=>f(q.it));return h}
// у причала: запомнить всё как есть
function holdSnap(){if(!S||!SAVE||SAVE.sbx||!S.docked||S.over||S.holdOf!==SAVE)return false;
 SAVE.hold=holdFilter(hCopy(holdBuild()),t=>t.k!=='hose');return true}
// конец рейса
function holdEnd(win){if(!SAVE||SAVE.sbx)return;const h=holdBuild(),P=S.P;
 if(P&&SAVE.crew[P.slot])h.crew[P.slot]=holdOf(P);
 // вещи погибших внутри лодки остаются на полу, где они лежат
 for(const c of S.crew)if(c.dead&&!c.out&&!c.pris&&c!==P)for(const it of[...allInv(c),c.suit])if(it)h.items.push({it,x:c.x,y:c.y});
 const o=holdFilter(hCopy(h),t=>!hGone(t.k));
 o.items=o.items.filter(q=>!JUNK.includes(q.it.k));for(const d of o.dev)if(d[0]==='trash')d[2]=[];
 // после провала провизия, как и раньше, возвращается к запасу до рейса (SAVE.food)
 if(!win){o.dev=o.dev.filter(d=>d[0]!=='fridge');for(const d of o.dev)d[2]=d[2].filter(t=>!HFOOD.includes(t.k));o.items=o.items.filter(q=>!HFOOD.includes(q.it.k))}
 o.sup=1;SAVE.hold=o}
const hFits=(d,it)=>d.cont&&(!d.cont.acc||d.cont.acc.includes(it.k))&&d.k!=='trash'&&d.k!=='fab';
// положить: к таким же, в подходящую машину, в шкаф, на пол
function holdPut(it,first){const L=[...(first?[first]:[]),...S.dev.filter(d=>hFits(d,it)&&d.cont.acc),...S.dev.filter(d=>hFits(d,it)&&!d.cont.acc)],st=hSt(it.k);
 if(st>1)for(const d of L)for(const q of d.cont.items)if(q.k===it.k&&q.n<st){const m=Math.min(it.n,st-q.n);q.n+=m;it.n-=m;if(it.n<=0)return}
 for(const d of L)if(d.cont.items.length<d.cont.n){d.cont.items.push(it);return}
 const i=RI&&ROOMS[RI.cargo]&&!ROOMS[RI.cargo].bal?RI.cargo:ROOMS.findIndex(r=>!r.bal),r=ROOMS[i];if(r)S.items.push({it,x:rnd(r.L+10,r.R-10),y:r.floor,vx:0,vy:0})}
// вызывается из newGame, когда лодка собрана с заводским набором
function holdApply(){S.holdOf=SAVE;S.holdF=false;const h0=typeof SAVE!=='undefined'&&SAVE&&!SAVE.sbx&&SAVE.hold;if(!h0||h0.v!==1)return;
 const h=holdFilter(hCopy(h0),()=>true),ord=holdOrd(),std=hCopy({dev:S.dev.map(d=>d.cont?d.cont.items:null),crew:S.crew.map(c=>holdOf(c))}),left=[];
 S.dev.forEach((d,i)=>{if(!d.cont)return;const j=h.dev.findIndex(q=>q[0]===d.k&&q[1]===ord[i]);if(j<0)return;
  const L=h.dev.splice(j,1)[0][2];d.cont.items=[];if(d.k==='fridge')S.holdF=true;
  for(const it of L)if(d.cont.items.length<d.cont.n&&(!d.cont.acc||d.cont.acc.includes(it.k)))d.cont.items.push(it);else left.push(it)});
 for(const d of h.dev)left.push(...d[2]);
 S.items=[];for(const q of h.items){const r=ROOMS.findIndex(o=>q.x>o.L&&q.x<o.R&&q.y>o.top&&q.y<=o.floor+2);if(r>=0&&!ROOMS[r].bal)S.items.push({it:q.it,x:q.x,y:q.y,vx:0,vy:0});else left.push(q.it)}
 S.extStand=h.ext;
 for(const c of S.crew){const q=h.crew[c.slot];if(!q||q.n!==holdName(c))continue;
  c.belt=c.belt.map((_,i)=>q.belt[i]||null);c.bag=c.bag.map((_,i)=>q.bag[i]||null);c.gear=Object.assign({h:null,v:null,f:null,k:null},q.gear);c.lh=q.lh;c.suit=q.suit;c.hand=q.hand}
 for(const it of left)holdPut(it);
 if(h0.sup){holdSupply(std);delete h0.sup;SAVE.hold=hCopy(holdBuild())}}
function hAll(){const L=[];for(const c of S.crew)for(const it of[...allInv(c),c.suit])if(it)L.push(it);for(const d of S.dev)if(d.cont)L.push(...d.cont.items);for(const q of S.items)L.push(q.it);if(S.extStand)L.push(S.extStand);return L}
const hCount=(L,k)=>L.reduce((a,i)=>a+(i.k===k?i.n||1:0),0);
// взять n штук из шкафов или с пола
function hPull(k,n){let got=null;const add=(it,m)=>{if(!got){got=hCopy(it);got.n=0}got.n+=m;it.n=(it.n||1)-m};
 for(const d of S.dev)if(d.cont&&!d.cont.acc){for(const it of d.cont.items)if(it.k===k&&(!got||got.n<n))add(it,Math.min(it.n||1,n-(got?got.n:0)));d.cont.items=d.cont.items.filter(i=>i.n!==0)}
 for(const q of S.items)if(q.it.k===k&&(!got||got.n<n))add(q.it,Math.min(q.it.n||1,n-(got?got.n:0)));S.items=S.items.filter(q=>q.it.n!==0);return got}
function holdSupply(std){const L0=[mk('ext')];std.dev.forEach((q,i)=>{if(q&&S.dev[i].k!=='fridge')L0.push(...q)});for(const c of std.crew)for(const it of[...allInv(c),c.suit])if(it)L0.push(it);
 if(!S.extStand)S.extStand=hPull('ext',1)||mk('ext');
 // боты: рабочий набор на пояс, лишнее с пояса в сумку, набитая сумка и скафандр — в шкафы
 S.crew.forEach((c,ci)=>{if(!c.bot||c.pris)return;const f=std.crew[ci],own=[...c.belt,...c.bag,c.lh].filter(Boolean),take=q=>{const i=own.findIndex(o=>o.k===q.k);let it=i>=0?own.splice(i,1)[0]:hPull(q.k,q.n)||mk(q.k,q.n);if((it.n||1)<q.n)it.n=q.n;return it};
  c.belt=f.belt.map(q=>q?take(q):null);const bag=f.bag.filter(Boolean).map(take);
  for(const it of own)if(bag.length<5&&!JUNK.includes(it.k)&&!HFOOD.includes(it.k))bag.push(it);else holdPut(it);
  c.bag=c.bag.map((_,i)=>bag[i]||null);c.lh=null;c.hand=0;if(c.suit){holdPut(c.suit);c.suit=null}
  for(const k in f.gear)if(f.gear[k]&&!c.gear[k])c.gear[k]=hPull(f.gear[k].k,1)||f.gear[k]});
 // машины и стойки: вернуть недостающее на место
 std.dev.forEach((q,i)=>{const d=S.dev[i];if(!q||!d.cont.acc||d.k==='fridge'||d.k==='trash')return;const need={};q.forEach(t=>need[t.k]=(need[t.k]||0)+(t.n||1));
  for(const k in need){let n=need[k]-hCount(d.cont.items,k);while(n>0&&d.cont.items.length<d.cont.n){const m=Math.min(n,hSt(k));let it=hPull(k,m);if(!it){if(!HFOOD.includes(k)&&hCount(hAll(),k)>=hCount(L0,k))break;it=mk(k,m)}n-=it.n||1;d.cont.items.push(it)}}});
 // общий запас: чего на борту меньше заводского — добавить в те же шкафы
 for(const k of new Set(L0.map(t=>t.k))){if(HFOOD.includes(k))continue;let n=hCount(L0,k)-hCount(hAll(),k);if(n<=0)continue;
  const at=S.dev.filter((d,i)=>std.dev[i]&&!['fridge','trash'].includes(d.k)&&std.dev[i].some(t=>t.k===k));let z=0;while(n>0){const m=Math.min(n,hSt(k));holdPut(mk(k,m),at.length?at[z++%at.length]:null);n-=m}}
 // заряд, топливо, баллоны, магазины: до заводского уровня у стольких штук, сколько положено по штату
 const tanks=L=>L.flatMap(t=>t.k==='suit'&&t.tank?[t,t.tank]:[t]);for(const it of hAll())if(it.k==='suit'&&!it.tank)it.tank=mk('tank');
 const A=tanks(hAll()),B=tanks(L0),by=(a,b)=>(b.v||0)-(a.v||0);
 for(const k of new Set(B.map(t=>t.k))){const a=A.filter(t=>t.k===k).sort(by),b=B.filter(t=>t.k===k).sort(by);b.forEach((t,i)=>{if(a[i]&&(a[i].v||0)<t.v)a[i].v=t.v})}}
// сохранить стоянку, если что-то переложили; чужое сохранение (загрузка из облака) не перетираем
function holdStore(){if(!holdSnap())return;try{const now=localStorage.getItem(SKEY);if(HOLDRAW===null||now!==HOLDRAW)return;if(JSON.stringify(SAVE)!==now)store()}catch(e){}}
function holdTick(dt){holdT-=dt;if(holdT<=0){holdT=5;holdStore()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)holdStore()});addEventListener('pagehide',holdStore);
