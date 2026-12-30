// Ручные цели индексируются по отсеку. Числа попадают в snapRun вместе с sub.
function tankKey(d){return 'level_'+d.r}
function tankIssue(d){
 if(d.cond<=0)return 'Поломка';
 if(!d.on)return 'Выключен';
 if(!(S.ctl||shipCtl())[d.k])return 'Нет связи';
 if(!powered(d)||S.sub.pw<=.1)return 'Нет питания';
 if(eff(d)<=.1)return 'Недоступен';
 return ''
}
function tankArm(r){
 const a=S.sub.p;
 return ((r.cx-S.balanceX)*Math.cos(a)-((r.floor+r.top)/2-S.balanceY)*Math.sin(a))/T
}
// Сначала задаём объём воды, затем перераспределяем его между крайними
// исправными баками, сохраняя сумму. Запертая вода остаётся в расчёте.
function tankPlan(bt){
 const sub=S.sub,free=[];
 let volume=0,locked=0,moment=waterMoment(false);
 for(const d of S.tanks){
  const r=ROOMS[d.r],water=S.rs[d.r].w,arm=tankArm(r),manual=sub[tankKey(d)];
  const target=manual??(sub.balMan?sub.balSet[d.k==='balA'?0:1]:null);
  volume+=r.vol;
  const offline=!!tankIssue(d);
  if(offline||target!=null){
   d.goal=offline?water:clamp(target,0,1)*r.vol;
   locked+=d.goal;moment+=arm*d.goal
  }else free.push({d,arm,v:r.vol})
 }
 const cap=free.reduce((a,q)=>a+q.v,0),want=volume*bt-locked;
 const ratio=cap?clamp(want/cap,0,1):0;
 for(const q of free){q.d.goal=q.v*ratio;moment+=q.d.goal*q.arm}
 const target=-(sub.trimSet||0)*180-clamp(sub.p*500,-100,100);
 free.sort((a,b)=>a.arm-b.arm);
 let lo=0,hi=free.length-1;
 while(lo<hi&&Math.abs(moment-target)>.001){
  const left=free[lo],right=free[hi],span=right.arm-left.arm;
  if(span<.001)break;
  const from=moment>target?right:left,to=from===left?right:left;
  const n=Math.min(from.d.goal,to.v-to.d.goal,Math.abs(moment-target)/span);
  from.d.goal-=n;to.d.goal+=n;moment+=n*(to.arm-from.arm);
  const full=q=>q===from?q.d.goal<.0001:q.d.goal>q.v-.0001;
  if(full(left))lo++;
  if(full(right))hi--;
  if(n<=0&&!full(left)&&!full(right))break
 }
 S.trimWarning=want<-.2||want>cap+.2?'Предел объёма':Math.abs(moment-target)>1?'Предел выравнивания':''
}
function ballastHTML(){
 return '<div class="tankGrid"><div><canvas id="trimMap" width="760" height="248"></canvas><div id="trimStats"></div><div class="row"><button data-a="bm0" id="bm0">Все авто</button><button data-a="bm1" id="bm1">Удержать уровни</button><button data-a="toNav" id="toNav">Рубка</button></div></div><div id="tankRows">'+S.tanks.map((d,i)=>
 '<div class="tankRow"><div><strong>№'+(i+1)+' · '+esc(ROOMS[d.r].n)+'</strong><span></span></div><div><button data-auto="'+i+'">Авто</button><input aria-label="Цель цистерны '+(i+1)+'" type="range" min="0" max="100" step="1"><output></output></div></div>').join('')+'</div></div>'
}
function tankBind(){
 const sub=S.sub;
 for(const [i,d] of S.tanks.entries()){
  const row=$('tankRows').children[i],slider=row.querySelector('input');
  slider.oninput=()=>{if(tankIssue(d))return;sub[tankKey(d)]=slider.value/100;drawBallast()};
  row.querySelector('button').onclick=()=>{delete sub[tankKey(d)];drawBallast()}
 }
}
function tankMode(manual){
 const sub=S.sub;sub.balMan=false;
 for(const d of S.tanks){
  if(manual)sub[tankKey(d)]=S.rs[d.r].w/ROOMS[d.r].vol;
  else delete sub[tankKey(d)]
 }
 drawBallast()
}
function drawBallast(){
 const sub=S.sub,g=$('trimMap').getContext('2d'),W=g.canvas.width,H=g.canvas.height;
 const x=Math.min(...ROOMS.map(r=>r.L)),y=Math.min(...ROOMS.map(r=>r.top)),w=Math.max(...ROOMS.map(r=>r.R))-x,h=Math.max(...ROOMS.map(r=>r.floor))-y;
 const z=Math.min((W-68)/w,(H-64)/h);
 g.clearRect(0,0,W,H);
 g.save();g.fillStyle='#061923';g.fillRect(0,0,W,H);
 g.fillStyle='#16323e';
 for(let i=12;i<W;i+=24)for(let j=12;j<H;j+=24)g.fillRect(i,j,2,2);
 g.translate(W/2,H/2);g.rotate(clamp(sub.p,-.075,.075));g.scale(z,z);g.translate(-x-w/2,-y-h/2);
 // Два общих слоя обшивки соединяют соседние отсеки через толщину переборки.
 const box=(r,pad)=>{
  g.beginPath();g.roundRect(r.L-pad,r.top-pad,r.wd*T+2*pad,r.ht*T+2*pad,Math.min(10/z,r.ht*T*.25)+pad)
 };
 const edge=Math.min(T*.6,18/z);
 for(const [pad,col] of [[edge+3/z,'#729baa'],[edge,'#2d4c5e']]){
  g.fillStyle=col;for(const r of ROOMS){box(r,pad);g.fill()}
 }
 for(const r of ROOMS){
  const grad=g.createLinearGradient(0,r.top,0,r.floor);
  grad.addColorStop(0,'#314e5c');grad.addColorStop(.52,'#132b39');grad.addColorStop(1,'#091a26');
  box(r,0);g.fillStyle=grad;g.fill();g.save();g.clip();
  for(let u=r.L+12/z;u<r.R-5/z;u+=24/z){
   g.fillStyle='#87b5bf30';g.fillRect(u,r.top,2/z,r.ht*T);
   g.fillStyle='#92dbd9';g.fillRect(u-2/z,r.top+6/z,6/z,3/z)
  }
  g.fillStyle='#5f8597';g.fillRect(r.L,r.floor-6/z,r.wd*T,2/z);g.restore()
 }
 const cx=S.balanceX;
 g.save();g.strokeStyle='#ffd289';g.lineWidth=2/z;g.setLineDash([7/z,6/z]);
 g.beginPath();g.moveTo(cx,y-12/z);g.lineTo(cx,y+h+12/z);g.stroke();g.restore();
 g.fillStyle='#ffd289';
 for(const dir of [-1,1]){
  const cy=y+(dir>0?h:0)+dir*12/z;
  g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-9/z,cy+dir*11/z);g.lineTo(cx+9/z,cy+dir*11/z);g.fill()
 }
 let auto=0,bad=0;
 for(const [i,d] of S.tanks.entries()){
  const r=ROOMS[d.r],f=S.rs[d.r].w/r.vol,issue=tankIssue(d),manual=sub[tankKey(d)];
  const pct=Math.round(100*f)+'%',goal=manual??(d.goal==null?f:d.goal/r.vol);
  if(issue)bad++;
  if(manual==null)auto++;
  const col=issue?'#ff826d':manual!=null?'#ffce78':'#72edcf';
  box(r,0);g.fillStyle='#091823';g.fill();
  g.save();g.clip();
  const level=r.floor-r.ht*T*f,water=g.createLinearGradient(0,level,0,r.floor+1);
  water.addColorStop(0,issue?'#e35d4a':'#26b7db');water.addColorStop(1,issue?'#6b2429':'#154783');
  g.fillStyle=water;g.fillRect(r.L,level,r.wd*T,r.ht*T*f);
  if(f>0){g.fillStyle=col;g.fillRect(r.L,level,r.wd*T,2/z)}
  g.restore();g.lineWidth=3/z;g.strokeStyle=col;g.stroke();
  g.save();g.shadowColor='#000';g.shadowBlur=5;
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(22/z,r.ht*T*.75)+'px sans-serif';
  g.fillText(r.wd*T*z>108?(i+1)+' · '+pct:String(i+1),r.cx,(r.top+r.floor)/2,r.wd*T*.94);g.restore();
  const row=$('tankRows').children[i],s=row.querySelector('input'),b=row.querySelector('button');
  row.querySelector('span').textContent=pct+' · '+(issue||(d.mv?(d.dir>0?'Набор':'Откачка'):'Стоит'));
  row.style.setProperty('--status',col);
  if(document.activeElement!==s||manual==null)s.value=Math.round(100*goal);
  s.disabled=!!issue;b.disabled=!!issue&&manual==null;b.classList.toggle('on',manual==null);
  row.querySelector('output').textContent=Math.round(100*goal)+'%'
 }
 g.restore();
 $('toNav').hidden=!S.con?.bridge;
 $('bm0').classList.toggle('on',auto===S.tanks.length);$('bm1').classList.toggle('on',!auto);
 $('trimStats').textContent=Math.round(shownDepth())+' м · дифферент '+(sub.p*57.3).toFixed(1)+'° · вода '+Math.round(tankFraction()*100)+'%'+(bad?' · недоступно '+bad:'')+(S.trimWarning?' · '+S.trimWarning:'')
}
