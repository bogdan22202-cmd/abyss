'use strict';
/* v155: главное меню — оформление (Claude). Только вид: id и обработчики кнопок не меняются.
   - фон: заставка брата (broscene.js) + морской снег (canvas), блики-каустика, лучи, параллакс от мыши/наклона;
   - лодка «Бездна-7» медленно проплывает внизу; кольца сонара за логотипом, логотип с переливом;
   - кнопки главного экрана — в стеклянной панели, с линейными значками и стрелкой, появляются по очереди;
   - строка приборов (глубина, давление, температура, сонар) и подпись пейзажа;
   - экраны «Кем ты будешь», «Как играть», «Конструктор», «Ресурсы», «Облако» — в стеклянной раме, плавный переход;
   - стрелки ↑↓ на клавиатуре ходят по кнопкам, Enter нажимает; щелчок кнопки — тихий звук.
   Учитывает prefers-reduced-motion (без движения). Стили — ниже в MENU_CSS. */
const MENU_ICON=(p)=>"url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>')+"\")";
const MENU_ICONS={
 cont:MENU_ICON('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="#000"/>'),
 newc:MENU_ICON('<path d="M3 14c2.5-3 5.5-4.5 9-4.5s6.5 1.5 9 4.5c-2.5 2-5.5 3-9 3s-6.5-1-9-3z"/><path d="M10 9.5V7h4l1 2.5"/><circle cx="8" cy="13.5" r=".8" fill="#000"/><circle cx="12" cy="13.5" r=".8" fill="#000"/><circle cx="16" cy="13.5" r=".8" fill="#000"/>'),
 shipsb:MENU_ICON('<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>'),
 howb:MENU_ICON('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="M9 8h7M9 11.5h5"/>'),
 resb:MENU_ICON('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>')};
const MENU_CSS=`
#menu [hidden]{display:none!important}
#menu{background:#010a0e!important;scrollbar-width:thin}
#menu .mbg{transform:scale(1.04)}
/* v194: весь подвижный фон — один холст #msnow, стили фона из index.html не нужны */
#menu .ray,#menu #bubs,#menu .msub,#menu .mscdim{display:none!important}
#msnow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
#menu.lite1 .mshine{animation:none}#menu.lite2 .msc.kb{animation-play-state:paused}
/* логотип */
#mhome{position:relative}
#mhome .mlogo{position:relative;display:grid;place-items:center;margin:4px 0 2px}
#mt{position:relative;background:linear-gradient(100deg,#6fe9db 0%,#c9fff7 22%,#6fe9db 38%,#3fb7ad 60%,#9ff6ec 82%,#6fe9db 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;
 text-shadow:none!important;filter:drop-shadow(0 0 22px rgba(79,209,197,.45)) drop-shadow(0 3px 0 #06262c);letter-spacing:.16em!important;padding-left:.16em}
/* v193: перелив — вторая надпись поверх, меняется только её прозрачность. Сдвиг градиента перерисовывал надпись с двумя тенями каждый кадр */
#mhome .mshine{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;pointer-events:none;color:transparent;letter-spacing:.16em;padding-left:.16em;background:linear-gradient(100deg,#6fe9db 0%,#6fe9db 40%,#d8fffa 62%,#8ff2e6 82%,#6fe9db 100%);-webkit-background-clip:text;background-clip:text;opacity:0;will-change:opacity;animation:mshine 9s ease-in-out infinite}
@keyframes mshine{0%,15%,100%{opacity:0}50%,65%{opacity:1}}
#mhome .mtagline{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 14px;font:500 11px Inter,sans-serif;letter-spacing:.34em;text-transform:uppercase;color:rgba(200,245,240,.75)}
#mhome .mtagline:before,#mhome .mtagline:after{content:'';height:1px;width:46px;background:linear-gradient(90deg,transparent,rgba(127,243,230,.6))}
#mhome .mtagline:after{transform:scaleX(-1)}
#mhome>.tag{display:none}
/* панель с кнопками */
.mpanel{position:relative;display:flex;flex-direction:column;gap:9px;padding:16px;border-radius:22px;
 background:linear-gradient(160deg,rgba(14,52,60,.66),rgba(3,16,22,.82));border:1px solid rgba(127,243,230,.2);
 box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08),inset 0 0 40px rgba(79,209,197,.05)}
.mpanel:before,.mpanel:after,.mscreen.wide:before,.mscreen.wide:after,#mcloud:before,#mcloud:after{content:'';position:absolute;width:18px;height:18px;border:2px solid rgba(224,169,64,.75);pointer-events:none}
.mpanel:before,.mscreen.wide:before,#mcloud:before{left:-1px;top:-1px;border-right:0;border-bottom:0;border-top-left-radius:22px}
.mpanel:after,.mscreen.wide:after,#mcloud:after{right:-1px;bottom:-1px;border-left:0;border-top:0;border-bottom-right-radius:22px}
.mpanel .mbtn{position:relative;overflow:hidden;min-height:52px;border-radius:14px;display:flex;align-items:center;gap:12px;padding:0 16px;text-align:left;
 background:linear-gradient(90deg,rgba(18,70,80,.72),rgba(8,34,42,.6));border:1px solid rgba(127,243,230,.22);font:600 16px Inter,sans-serif;letter-spacing:.01em;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 4px 14px rgba(0,0,0,.3);transition:transform .18s ease,border-color .2s,background .25s,box-shadow .25s;
}
/* появление по очереди — только пока на панели класс go: потом у кнопок нет ни анимаций, ни своих слоёв */
.mpanel.go .mbtn{animation:min .55s cubic-bezier(.2,.8,.2,1) backwards}
.mpanel .mbtn:not(.sm):before{content:'';flex:0 0 24px;height:24px;background:#7ff3e6;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;filter:drop-shadow(0 0 6px rgba(127,243,230,.6))}
.mpanel .mbtn:not(.sm):after{content:'›';margin-left:auto;font:400 26px/1 Inter,sans-serif;color:rgba(127,243,230,.55);transition:transform .2s,color .2s}
.mpanel .mbtn .msh{position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.14) 50%,transparent 65%);transform:translateX(-120%);pointer-events:none}
.mpanel .mbtn:hover .msh,.mpanel .mbtn:focus-visible .msh{transition:transform .7s ease;transform:translateX(120%)}
.mpanel .mbtn:hover,.mpanel .mbtn:focus-visible{border-color:rgba(127,243,230,.6);background:linear-gradient(90deg,rgba(26,96,106,.8),rgba(10,44,52,.7));box-shadow:0 0 0 1px rgba(127,243,230,.25),0 8px 26px rgba(0,0,0,.4),0 0 24px rgba(79,209,197,.18);outline:none}
.mpanel .mbtn:hover:after,.mpanel .mbtn:focus-visible:after{transform:translateX(4px);color:#7ff3e6}
.mpanel .mbtn:active{transform:translateY(1px) scale(.99)}
.mpanel .mbtn.primary{min-height:64px;background:linear-gradient(100deg,#f6cf72,#d99b2c 55%,#b97a18)!important;color:#2a1800;border:1px solid rgba(255,230,160,.7);font:700 19px Oswald,sans-serif;letter-spacing:.05em;box-shadow:0 8px 28px rgba(224,169,64,.35),inset 0 1px 0 rgba(255,255,255,.45)}
.mpanel .mbtn.primary:before{background:#3a2200!important;filter:none!important}
.mpanel .mbtn.primary:after{color:#3a2200!important}
.mpanel .mbtn.primary{display:grid;grid-template-columns:24px 1fr auto;grid-template-rows:auto auto;column-gap:12px;align-content:center;padding:8px 16px}
.mpanel .mbtn.primary:before{grid-row:1/3;align-self:center}.mpanel .mbtn.primary:after{grid-column:3;grid-row:1/3;align-self:center}
.mpanel .mbtn.primary small{grid-column:2;grid-row:2;display:block;font:500 12px/1.3 Inter,sans-serif;letter-spacing:0;opacity:.78}
.mpanel .mrow{display:flex;gap:8px;margin-top:4px}.mpanel.go .mrow{animation:min .55s .5s cubic-bezier(.2,.8,.2,1) backwards}
.mpanel.go .mrow .mbtn{animation:none}.mpanel .mrow .mbtn{justify-content:center;min-height:40px;font:500 13px Inter,sans-serif;padding:0 8px;background:rgba(6,28,34,.55);border-color:rgba(127,243,230,.16);border-radius:12px}
.mpanel #res{text-align:center;margin:0 0 4px}
.mpanel #md:empty{display:none}
@keyframes min{from{opacity:0;transform:translateY(10px)}}
/* приборы */
#mstat{position:fixed;left:14px;top:12px;z-index:2;display:flex;gap:16px;font:600 10.5px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;color:rgba(160,240,230,.72);text-shadow:0 1px 3px #000;pointer-events:none}
#mstat b{display:block;font:700 15px Oswald,sans-serif;letter-spacing:.06em;color:#dffcf7}
#mstat .on{color:#6effb0}#mstat .dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#6effb0;margin-right:5px;box-shadow:0 0 8px #6effb0;animation:mblink 2.2s infinite}
@keyframes mblink{50%{opacity:.25}}
#mscap{left:auto!important;right:12px;bottom:10px!important;font-weight:500!important;color:rgba(224,169,64,.7)!important;max-width:60vw;text-align:right}
/* внутренние экраны */
.mscreen.wide,#mcloud{background:linear-gradient(165deg,rgba(10,40,48,.8),rgba(2,12,17,.9));border:1px solid rgba(127,243,230,.18);border-radius:22px;padding:16px 16px 20px!important;margin:16px 0;
 box-shadow:0 24px 70px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.07)}
#mcloud{width:min(460px,92vw)}
.mscreen .mhead{position:sticky;top:-16px;z-index:3;margin:-16px -16px 6px;padding:14px 16px 10px;border-radius:22px 22px 0 0;background:linear-gradient(rgba(6,26,32,.92),rgba(6,26,32,.6));border-bottom:1px solid rgba(127,243,230,.12)}
.mscreen .mhead h2{font:700 26px Oswald,sans-serif;letter-spacing:.04em;background:linear-gradient(90deg,#f4d38a,#e0a940);-webkit-background-clip:text;background-clip:text;color:transparent!important}
.mscreen .mhead .mbtn{min-height:38px;border-radius:11px;padding:0 12px;background:rgba(127,243,230,.08);border:1px solid rgba(127,243,230,.25);font:600 13px Inter,sans-serif}
.mscreen .mhead .mbtn:hover{background:rgba(127,243,230,.16)}
.menter{animation:menter .45s cubic-bezier(.2,.8,.2,1)}
@keyframes menter{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
/* роли */
#mroles .rgrid button{background:linear-gradient(170deg,rgba(16,58,66,.7),rgba(4,20,26,.8));border:1px solid rgba(127,243,230,.16);transition:transform .2s,border-color .2s,box-shadow .2s}
#mroles .rgrid button:hover{transform:translateY(-3px);border-color:rgba(127,243,230,.5);box-shadow:0 10px 24px rgba(0,0,0,.4),0 0 18px rgba(79,209,197,.15)}
#mroles .rgrid button i{background:radial-gradient(circle,rgba(127,243,230,.18),rgba(127,243,230,.04));box-shadow:inset 0 0 0 1px rgba(127,243,230,.25)}
#mroles .rgrid button.on{background:linear-gradient(170deg,rgba(70,52,16,.85),rgba(30,22,6,.85))!important;transform:translateY(-2px)}
#mroles .rgrid button.on i{background:radial-gradient(circle,rgba(224,169,64,.35),rgba(224,169,64,.06));box-shadow:inset 0 0 0 1px rgba(224,169,64,.6),0 0 18px rgba(224,169,64,.35)}
#mroles .rdet{background:rgba(4,20,26,.65);border-color:rgba(224,169,64,.3)}
#mroles .go,#mships .go{border-radius:14px!important;box-shadow:0 8px 28px rgba(224,169,64,.35),inset 0 1px 0 rgba(255,255,255,.45);background:linear-gradient(100deg,#f6cf72,#d99b2c 55%,#b97a18)!important;letter-spacing:.06em}
#mroles .go:hover{filter:brightness(1.08)}
/* как играть — карточки */
#mhow .how{list-style:none;counter-reset:hw;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;background:none!important;padding:0!important;margin:0}
#mhow .how li{counter-increment:hw;position:relative;padding:10px 12px 10px 40px;border-radius:12px;background:rgba(4,22,28,.62);border:1px solid rgba(127,243,230,.12);font-size:12.5px;line-height:1.45;color:#d6ebec}
#mhow .how li:before{content:counter(hw,decimal-leading-zero);position:absolute;left:10px;top:10px;font:700 12px Oswald,sans-serif;color:#e0a940;letter-spacing:.05em}
#mhow .how li b{color:#7ff3e6}
/* ресурсы, конструктор, облако */
#mres .galtabs button{border-radius:11px;background:rgba(6,28,34,.6);border-color:rgba(127,243,230,.2);transition:background .2s}
#mres .galtabs button.on{background:linear-gradient(100deg,rgba(26,96,106,.9),rgba(14,60,68,.9));border-color:rgba(127,243,230,.55)}
#mcloud .cloudPair div{background:rgba(4,22,28,.62)!important;border-color:rgba(127,243,230,.18)!important}
#menu:not([data-scr="mhome"]) #mstat{display:none}
#diffs button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:520px){#mhome .mtagline{letter-spacing:.2em;font-size:10px;gap:8px}#mhome .mtagline:before,#mhome .mtagline:after{width:22px}#diffs button{font-size:12px;padding:0 4px}#mstat{gap:10px;left:10px;top:8px;font-size:9.5px}#mstat b{font-size:13px}#mstat .m3{display:none}.mpanel{padding:12px}#mhow .how{grid-template-columns:1fr}#mscap{max-width:80vw;font-size:10px!important}}
@media (orientation:landscape) and (max-height:560px){#mstat{display:none}.mpanel .mbtn{min-height:42px}.mpanel .mbtn.primary{min-height:50px}#mhome .mtagline{margin-bottom:8px}}
@media (prefers-reduced-motion:reduce){#mhome .mshine,.msc.kb,.mpanel.go .mbtn,.mpanel.go .mrow,.menter{animation:none!important}}
`;
// блики каустики: плитка 640×420 в четверть размера, растянутая картинка сама даёт мягкие края
function menuCaust(){const k=4,tw=640/k,th=420/k,t=document.createElement('canvas');t.width=tw;t.height=th;const g=t.getContext('2d');
 for(const[x,y,rx,ry,col]of[[.2,.3,120,60,'153,255,255'],[.7,.2,160,70,'136,238,255'],[.45,.55,90,50,'170,255,255'],[.85,.6,140,60,'153,238,255'],[.1,.75,110,50,'153,255,255']])
  for(const dx of[-1,0,1])for(const dy of[-1,0,1]){g.save();g.translate((x+dx)*tw,(y+dy)*th);g.scale(rx/k,ry/k);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba('+col+',1)');q.addColorStop(.7,'rgba('+col+',0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()}
 return t}
// затемнение поверх пейзажа с лёгким зерном, чтобы переходы не полосили
function menuDim(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 let q=g.createLinearGradient(0,0,0,h);for(const[k,a]of[[0,.35],[.3,0],[.6,0],[1,.7]])q.addColorStop(k,'rgba(1,8,12,'+a+')');g.fillStyle=q;g.fillRect(0,0,w,h);
 g.save();g.translate(w*.5,h*.4);g.scale(w*.5*1.4142,h*.6*1.4142);q=g.createRadialGradient(0,0,0,0,0,1);for(const[k,a]of[[0,.05],[.72,.5],[1,.85]])q.addColorStop(k,'rgba(1,8,12,'+a+')');g.fillStyle=q;g.fillRect(-2,-2,4,4);g.restore();
 const d=g.getImageData(0,0,w,h),D=d.data;for(let i=0;i<D.length;i+=4){const n=Math.random()*6;D[i]+=n;D[i+1]+=n;D[i+2]+=n}g.putImageData(d,0,0);return c}
// луч: мягкие края нарисованы в маленькой картинке, растяжение их ещё сглаживает
function menuRay(){const w=48,h=128,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(1,Math.min(x,w-1-x)/9),q=e*e*(3-2*e),i=(y*w+x)*4;d.data[i]=120;d.data[i+1]=230;d.data[i+2]=220;d.data[i+3]=255*.16*q*Math.max(0,1-y/h/.7)+Math.random()*q*(y/h<.7?1:0)}
 g.putImageData(d,0,0);return c}
function menuFx(){const m=document.getElementById('menu'),home=document.getElementById('mhome');if(!m||!home||document.getElementById('menufx-css'))return;
 const st=document.createElement('style');st.id='menufx-css';st.textContent=MENU_CSS;document.head.appendChild(st);
 const bg=m.querySelector('.mbg'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // подвижный фон: один холст поверх пейзажа
 const cvs=document.createElement('canvas');cvs.id='msnow';bg.after(cvs);
 // логотип: кольца сонара и подпись
 const h1=document.getElementById('mt'),tag=home.querySelector('.tag');
 const logo=document.createElement('div');logo.className='mlogo';home.insertBefore(logo,h1);logo.appendChild(h1);
 const sh=document.createElement('div');sh.className='mshine';sh.setAttribute('aria-hidden','true');sh.textContent=h1.textContent;const fs=()=>{const c=getComputedStyle(h1);sh.style.font=c.font};fs();addEventListener('resize',fs);logo.appendChild(sh);
 const tl=document.createElement('div');tl.className='mtagline';tl.textContent=tag?tag.textContent:'Экипаж · Глубина · Выживание';logo.after(tl);
 // панель: всё после подписи
 m.dataset.scr='mhome';
 const pn=document.createElement('div');pn.className='mpanel';[...home.children].filter(e=>e!==logo&&e!==tl&&e!==tag).forEach(e=>pn.appendChild(e));home.appendChild(pn);
 const deco=()=>{for(const id in MENU_ICONS){const b=document.getElementById(id);if(!b||b._fx)continue;b._fx=1;b.style.setProperty('--ic',MENU_ICONS[id]);if(id==='shipsb')b.textContent='Конструктор лодок';if(id==='resb')b.textContent='Ресурсы игры';if(!b.querySelector('.msh'))b.insertAdjacentHTML('beforeend','<span class="msh"></span>')}
  [...pn.querySelectorAll(':scope>.mbtn')].forEach((b,i)=>b.style.animationDelay=(.08+i*.07)+'s')};
 deco();setTimeout(deco,600);setTimeout(deco,2000);
 // приборы
 const sd=document.createElement('div');sd.id='mstat';sd.innerHTML='<div>ГЛУБИНА<b id="msd">2 614 м</b></div><div>ДАВЛЕНИЕ<b id="msp">262 атм</b></div><div class="m3">ЗА БОРТОМ<b id="mst">+2,1 °C</b></div><div class="m3">СОНАР<b><span class="dot"></span><span class="on">ЧИСТО</span></b></div>';m.appendChild(sd);
 let dep=2614;setInterval(()=>{if(m.hidden||document.hidden)return;dep+=Math.round((Math.random()-.45)*3);const f=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  document.getElementById('msd').textContent=f(dep)+' м';document.getElementById('msp').textContent=f(Math.round(dep/10+1))+' атм';document.getElementById('mst').textContent='+'+(2+Math.sin(dep/7)*.3).toFixed(1).replace('.',',')+' °C'},1400);
 // появление кнопок
 let it=0;const intro=()=>{clearTimeout(it);pn.classList.remove('go');void pn.offsetWidth;pn.classList.add('go');it=setTimeout(()=>pn.classList.remove('go'),1300)};
 // переходы между экранами
 const mo=new MutationObserver(ms=>{for(const q of ms){const e=q.target;if(!e.hidden&&e.classList.contains('mscreen')){m.dataset.scr=e.id;e.classList.remove('menter');void e.offsetWidth;e.classList.add('menter');m.scrollTop=0;
  if(e.id==='mhome')intro()}}});
 const watch=()=>m.querySelectorAll('.mscreen').forEach(e=>{if(!e._mo){e._mo=1;mo.observe(e,{attributes:true,attributeFilter:['hidden']})}});watch();setTimeout(watch,1500);
 // параллакс: датчик наклона шлёт десятки событий в секунду, поэтому здесь только запоминаем, а двигает фон общий цикл
 let tx=0,ty=0,px=0,py=0;
 if(!still){addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2},{passive:true});
  addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=Math.max(-1,Math.min(1,e.gamma/25));ty=Math.max(-1,Math.min(1,(e.beta-45)/25))},{passive:true})}
 // клавиатура: ↑↓ по кнопкам видимого экрана
 addEventListener('keydown',e=>{if(m.hidden||(e.code!=='ArrowDown'&&e.code!=='ArrowUp'))return;const scr=[...m.querySelectorAll('.mscreen')].find(s=>!s.hidden);if(!scr)return;
  const bs=[...scr.querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent);if(!bs.length)return;e.preventDefault();let i=bs.indexOf(document.activeElement);i=i<0?0:(i+(e.code==='ArrowDown'?1:-1)+bs.length)%bs.length;bs[i].focus()});
 // тихий щелчок
 m.addEventListener('click',e=>{if(e.target.closest('button')&&typeof tone==='function')try{tone('sine',920,640,.07,.045)}catch(_){}});
 // холст фона: затемнение, блики, лучи, лодка, кольца сонара, снег, пузыри
 const g=cvs.getContext('2d'),caust=menuCaust(),ray=menuRay(),TAU=6.2832;// low — размытая часть (затемнение, блики, лучи): в половину размера и 10 раз в секунду
 const low=document.createElement('canvas'),lg=low.getContext('2d');let lowN=0,dim=null,P=[],w=0,h=0,d=1,boat=null,ring=null,rn=0;
 const B=Array.from({length:18},()=>({x:Math.random(),r:2+Math.random()*6,s:8+Math.random()*12,k:Math.random()}));
 const svg=bg.querySelector('.msub');if(svg){const q=svg.cloneNode(true);q.setAttribute('width',1040);q.setAttribute('height',340);q.setAttribute('xmlns','http://www.w3.org/2000/svg');q.removeAttribute('class');const im=new Image();im.onload=()=>{boat=im};im.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(q))}
 // счёт кадров: два раза подряд ниже 45 — фон упрощается на ступень. Лишнее гаснет плавно (fx, sb)
 let fn=0,ft=0,slow=0,lite=0,fx=1,sb=1;
 const meter=t=>{if(m.hidden||document.hidden||document.getElementById('boot')){ft=0;return}if(!ft||t-ft>4000){ft=t+(ft?0:1500);fn=0;return}if(t<ft)return;
  fn++;if(t-ft<1500)return;slow=fn*1000/(t-ft)<45?slow+1:0;ft=t;fn=0;if(slow>=2&&lite<2){lite++;slow=0;m.classList.add('lite'+lite)}};
 const fit=()=>{w=innerWidth;h=innerHeight;d=Math.min(1.25,window.devicePixelRatio||1);cvs.width=Math.round(w*d);cvs.height=Math.round(h*d);low.width=Math.max(1,w>>1);low.height=Math.max(1,h>>1);dim=menuDim(low.width,low.height);ring=null;lowN=0;
  const n=Math.round(Math.min(160,w*h/9000));P=[];for(let i=0;i<n;i++)P.push({x:Math.random()*w,y:Math.random()*h,z:.25+Math.random()*.9,ph:Math.random()*6.3})};
 fit();addEventListener('resize',fit);
 const CR=[[0,-1.1,0,0,-.6],[.25,0,.25,-10,.4],[.5,0,.55,4,-.4],[.75,0,.8,-8,.5],[1,0,1.1,0,0]];// путь лодки: доля времени, сдвиг в своих ширинах и в ширинах экрана, высота, наклон
 const blur=t=>{const g=lg;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,low.width,low.height);g.drawImage(dim,0,0);if(fx<=0)return;g.setTransform(low.width/w,0,0,low.height/h,0,0);
  g.globalAlpha=.13*fx;const k=(t/26000)%1;for(let x=k*640-640;x<w;x+=640)for(let y=k*420-420;y<h;y+=420)g.drawImage(caust,x,y,640,420);
  const rw=w*.26+24;[[.08,14,0],[.42,-6,3],[.72,-18,6]].forEach(([x,a,o])=>{const q=.5-.5*Math.cos((t/9000+o/9)*Math.PI);g.globalAlpha=(.35+.55*q)*fx;g.save();g.translate(w*x+w*.13,-h*.2);g.rotate(a*Math.PI/180);g.drawImage(ray,-rw/2,0,rw,h*1.4);g.restore()})};
 const paint=(t,dt)=>{if(lowN--<=0){blur(t);lowN=fx>0?2:1e9}g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(low,0,0,w,h);g.globalCompositeOperation='source-over';
  if(boat&&sb>0){const bw=Math.min(w*.4,330),bh=bw*170/520,k=(t/80000)%1,i=Math.min(3,k*4|0),a=CR[i],b=CR[i+1],f=k*4-i,L=(u,v)=>u+(v-u)*f;
   g.globalAlpha=.42*sb;g.save();g.translate(L(a[1],b[1])*bw+L(a[2],b[2])*w+bw/2,h*.93-bh/2+L(a[3],b[3]));g.rotate(L(a[4],b[4])*Math.PI/180);g.drawImage(boat,-bw/2,-bh/2,bw,bh);g.restore()}
  if(m.dataset.scr==='mhome'){if(!ring||rn++%30===0){const q=logo.getBoundingClientRect();ring=[q.left+q.width/2,q.top+q.height/2]}
   const R=w<=520?100:130;g.lineWidth=1.4;for(let i=0;i<3;i++){let k=((t/1000-i*1.8)/5.5)%1;if(k<0)k+=1;const e=1-Math.pow(1-k,2.6),a=k<.1?k/.1*.55:.55*(1-(k-.1)/.9);g.globalAlpha=1;g.strokeStyle='rgba(127,243,230,'+(a*.32).toFixed(3)+')';g.beginPath();g.arc(ring[0],ring[1],R*(.25+1.65*e),0,TAU);g.stroke()}}
  g.globalAlpha=1;for(const q of P){if(dt){q.y+=(6+q.z*14)*dt;q.x+=Math.sin(t/2400+q.ph)*q.z*6*dt;if(q.y>h+6){q.y=-6;q.x=Math.random()*w}}
   const x=q.x-px*q.z*22,y=q.y-py*q.z*14,a=(.25+.45*q.z)*(.6+.4*Math.sin(t/900+q.ph));g.fillStyle='rgba(200,240,235,'+a.toFixed(3)+')';g.beginPath();g.arc(x,y,.6+q.z*1.3,0,TAU);g.fill()}
  g.strokeStyle='rgba(200,245,255,.5)';g.lineWidth=1;for(const q of B){if(dt)q.k=(q.k+dt/q.s)%1;g.beginPath();g.arc(q.x*w+q.k*20,h+20-q.k*h*1.1,q.r,0,TAU);g.stroke()}};
 // фон еле движется: 30 кадров в секунду хватает, на второй ступени 20
 let last=performance.now();const loop=t=>{requestAnimationFrame(loop);meter(t);if(t-last<(lite>1?45:30))return;const dt=Math.min(.05,(t-last)/1000);last=t;if(m.hidden||document.hidden)return;
  if(lite>0)fx=Math.max(0,fx-dt/2);if(lite>1)sb=Math.max(0,sb-dt/2);
  const ox=px,oy=py;px+=(tx-px)*Math.min(1,dt*4);py+=(ty-py)*Math.min(1,dt*4);if(Math.abs(px-ox)+Math.abs(py-oy)>.0015)bg.style.transform='translate3d('+(px*-16).toFixed(2)+'px,'+(py*-10).toFixed(2)+'px,0) scale(1.04)';
  paint(still?4000:t,still?0:dt)};requestAnimationFrame(loop)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',menuFx);else menuFx();
