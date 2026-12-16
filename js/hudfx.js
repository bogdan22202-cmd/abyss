'use strict';
/* v156: игровой интерфейс — оформление (Claude), в стиле нового меню (v155).
   Только вид: цвета, стекло, свечение, шрифты. Положение и размеры элементов — прежние
   (раскладка ПК/телефона и масштаб интерфейса из настроек не меняются).
   - приборы сверху (#top): одна стеклянная строка, подписи мелкими буквами, тревога — красная и мигает;
   - здоровье/воздух/сытость/вода (#me): стеклянная карточка, полосы с бликом, ниже четверти — мигают;
   - рация: зелёный «фосфор», лампочка канала, строки по цвету;
   - пояс (#hot): стеклянный лоток, ячейки с подсветкой, выбранная — латунь;
   - кнопки действий, джойстик, кнопки паузы/звука/экрана — стекло и металл;
   - сообщения, пауза, сумка/панели (#sheet), подсказка предмета (#info), приказы — в той же гамме. */
const HUD_LOW=(()=>{const a=[];for(let n=0;n<25;n++)a.push(`#me .bar s i[style^="width:${n}%"]`,`#me .bar s i[style^="width:${n}."]`);return a.join(',')})();
const HUD_CSS=`
:root{--hg:linear-gradient(160deg,rgba(14,50,58,.74),rgba(3,14,19,.84));--hb:rgba(127,243,230,.22);--hglow:rgba(79,209,197,.2)}
/* мигание тревог: #top и #me пересобираются каждый кадр, поэтому CSS-анимация сбрасывалась бы —
   вместо неё общий класс body.hblk, который переключается раз в 0,55 с */
/* приборы сверху */
#top{gap:4px!important;background:linear-gradient(rgba(1,8,12,.78),rgba(1,8,12,0))!important}
#top .st{background:var(--hg)!important;border:1px solid var(--hb)!important;border-radius:9px!important;
 font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:rgba(180,235,228,.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 2px 8px rgba(0,0,0,.35);
 -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#top .st b{font-family:Oswald,sans-serif!important;font-weight:600!important;letter-spacing:.03em;text-transform:none;color:#e9fbf8;margin-left:3px}
#top .st.al{border-color:rgba(255,95,85,.75)!important;background:linear-gradient(160deg,rgba(110,20,18,.85),rgba(50,6,6,.9))!important;color:#ffc4bc}
body.hblk #top .st.al{box-shadow:0 0 0 1px rgba(255,95,85,.5),0 0 16px rgba(255,70,60,.55)}
#top .st.al b{color:#fff}
/* здоровье и нужды */
#me{background:var(--hg);border:1px solid var(--hb);border-radius:12px;padding:7px 8px 4px;box-shadow:0 6px 18px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.06);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#me{padding:6px 8px 3px!important}
#me .bar{font:600 9px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(190,235,230,.75)}
#me .bar s{height:7px!important;background:rgba(0,0,0,.45)!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.6),0 0 0 1px rgba(127,243,230,.1)}
#me .bar s i{position:relative;border-radius:6px;transition:width .4s ease}
#me .bar s i:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(rgba(255,255,255,.45),rgba(255,255,255,0) 55%)}
body.hblk :is(${HUD_LOW}){filter:brightness(1.8) saturate(1.3);box-shadow:0 0 8px rgba(255,90,80,.9)}
#me .bar.rm{margin:6px -8px 0;padding:5px 8px 4px;border-top:1px solid rgba(127,243,230,.14);font:600 12px Oswald,sans-serif;letter-spacing:.06em;text-transform:none;color:#f0d08a}
#me .bar.rm:before{content:'◈ ';color:rgba(127,243,230,.6)}
#hpbtn{background:linear-gradient(160deg,rgba(120,24,30,.85),rgba(50,8,12,.9))!important;border:1px solid rgba(255,130,130,.55)!important;border-radius:9px!important;font:600 11px Inter,sans-serif!important;color:#ffd6d6!important;box-shadow:0 2px 10px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.1)}
/* рация */
#radio{background:linear-gradient(160deg,rgba(6,34,24,.8),rgba(2,14,10,.88))!important;border:1px solid rgba(110,255,176,.32)!important;border-radius:12px!important;box-shadow:0 6px 20px rgba(0,0,0,.45),inset 0 0 24px rgba(110,255,176,.05);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:hidden}
#radio:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(rgba(110,255,176,.035) 0 1px,transparent 1px 3px)}
#radio .rh{font:600 11px Oswald,sans-serif!important;letter-spacing:.12em;color:#8dffc0!important;border-bottom:1px solid rgba(110,255,176,.18)}
#radio .rh:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#6effb0;box-shadow:0 0 8px #6effb0;margin-right:6px;vertical-align:1px;animation:mblink 2.4s infinite}
#radio .rl p{text-shadow:0 0 6px rgba(110,255,176,.15)}
#radio .rl p i{color:rgba(140,255,190,.5);font:500 9.5px ui-monospace,Menlo,Consolas,monospace;margin-right:4px}
@keyframes mblink{50%{opacity:.25}}
/* пояс */
#hot{padding:5px 7px;border-radius:16px;background:linear-gradient(160deg,rgba(14,50,58,.6),rgba(3,14,19,.78));border:1px solid rgba(127,243,230,.18);box-shadow:0 8px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#hot .slot,#sheet .slot{background:radial-gradient(circle at 50% 35%,rgba(40,92,102,.55),rgba(4,18,24,.92) 70%)!important;border-color:rgba(127,243,230,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),inset 0 -6px 12px rgba(0,0,0,.35);transition:transform .12s,border-color .2s,box-shadow .2s}
#hot .slot:active{transform:scale(.94)}
#hot .slot img,#sheet .slot img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
#hot .slot sup{opacity:.65!important;color:#9fe;font-weight:700}
#hot .slot small{background:rgba(0,0,0,.55);border-radius:4px;padding:0 3px;font-weight:700!important;color:#bff}
#hot .slot small:empty{display:none}
#hot .slot small.lo{color:#ff8a80!important}
#hot .slot.on,#sheet .slot.on,#hot .slot.sel,#sheet .slot.sel{border-color:#f0c060!important;background:radial-gradient(circle at 50% 35%,rgba(150,110,30,.6),rgba(40,28,6,.92) 72%)!important;box-shadow:0 0 0 1px rgba(240,192,96,.5),0 0 16px rgba(224,169,64,.45),inset 0 1px 0 rgba(255,255,255,.15)!important}
#hot .slot.hl{border-style:dashed!important}
#hot .slot.ov,#sheet .slot.ov{border-color:#7ff3e6!important;box-shadow:0 0 0 2px rgba(127,243,230,.5),0 0 16px rgba(127,243,230,.35)!important}
/* сообщения */
#toast div{background:linear-gradient(160deg,rgba(14,46,54,.88),rgba(3,14,19,.92))!important;border:1px solid rgba(127,243,230,.28);border-radius:10px!important;padding:5px 12px!important;font:500 12.5px Inter,sans-serif!important;color:#e6f6f3;box-shadow:0 6px 18px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#toast div.bad{background:linear-gradient(160deg,rgba(130,22,20,.92),rgba(60,6,6,.94))!important;border-color:rgba(255,120,110,.65)!important;color:#ffe2de;box-shadow:0 6px 18px rgba(0,0,0,.45),0 0 18px rgba(255,60,50,.3)}
/* кнопки действий и джойстик */
#btns .rb{background:radial-gradient(circle at 35% 28%,rgba(70,140,150,.55),rgba(8,36,44,.92) 62%)!important;border:2px solid rgba(127,243,230,.35)!important;color:#eafcf9!important;font:600 12px Inter,sans-serif;
 box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.12),inset 0 -8px 14px rgba(0,0,0,.35),0 0 0 4px rgba(127,243,230,.06);text-shadow:0 1px 2px #000;transition:transform .1s,box-shadow .2s}
#btns .rb:active{transform:scale(.93);box-shadow:0 2px 8px rgba(0,0,0,.5),inset 0 2px 10px rgba(0,0,0,.5),0 0 18px rgba(127,243,230,.35)}
#btns #act{border-color:rgba(240,192,96,.75)!important;background:radial-gradient(circle at 35% 28%,rgba(200,150,60,.6),rgba(60,40,8,.94) 62%)!important;color:#fff4dc!important;font:700 14px Oswald,sans-serif;letter-spacing:.04em;box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.18),inset 0 -8px 14px rgba(0,0,0,.35),0 0 0 4px rgba(224,169,64,.1),0 0 18px rgba(224,169,64,.2)}
#btns #fire2{border-color:rgba(255,110,90,.7)!important;background:radial-gradient(circle at 35% 28%,rgba(200,70,50,.6),rgba(60,10,8,.94) 62%)!important}
#joy .base{border:2px solid rgba(127,243,230,.3)!important;background:radial-gradient(circle,rgba(127,243,230,.03) 40%,rgba(127,243,230,.1) 70%,rgba(127,243,230,.02) 71%)!important;box-shadow:inset 0 0 20px rgba(0,0,0,.4),0 0 0 6px rgba(127,243,230,.04)}
#joy .base:before{content:'';position:absolute;inset:8px;border-radius:50%;border:1px dashed rgba(127,243,230,.18)}
#joy .knob{background:radial-gradient(circle at 35% 30%,rgba(190,255,248,.85),rgba(79,209,197,.6) 45%,rgba(20,90,96,.8))!important;box-shadow:0 4px 14px rgba(0,0,0,.5),0 0 18px rgba(79,209,197,.45)!important}
#pz,#snd,#fs,#crewt{background:var(--hg)!important;border:1px solid var(--hb)!important;color:#dff8f4!important;box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.08);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:border-color .2s,box-shadow .2s}
#pz:hover,#snd:hover,#fs:hover{border-color:rgba(127,243,230,.6)!important;box-shadow:0 4px 12px rgba(0,0,0,.4),0 0 12px rgba(127,243,230,.25)}
/* пауза */
#pause{background:radial-gradient(ellipse at 50% 45%,rgba(1,10,14,.35),rgba(0,4,7,.75))!important;-webkit-backdrop-filter:blur(5px) saturate(.8)!important;backdrop-filter:blur(5px) saturate(.8)!important}
#pause .pzb{position:relative;background:linear-gradient(160deg,rgba(14,52,60,.66),rgba(3,16,22,.86))!important;border:1px solid rgba(127,243,230,.22)!important;border-radius:22px!important;box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)!important;-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);animation:hudin .3s cubic-bezier(.2,.8,.2,1)}
#pause .pzb:before,#pause .pzb:after,#sheet:before{content:'';position:absolute;width:18px;height:18px;border:2px solid rgba(224,169,64,.75);pointer-events:none}
#pause .pzb:before{left:-1px;top:-1px;border-right:0;border-bottom:0;border-top-left-radius:22px}
#pause .pzb:after{right:-1px;bottom:-1px;border-left:0;border-top:0;border-bottom-right-radius:22px}
#pause .pzb h2{font:700 28px Oswald,sans-serif!important;letter-spacing:.08em;background:linear-gradient(90deg,#f4d38a,#e0a940);-webkit-background-clip:text;background-clip:text;color:transparent!important}
#pause .pzb>button{background:linear-gradient(90deg,rgba(18,70,80,.72),rgba(8,34,42,.6))!important;border:1px solid rgba(127,243,230,.22)!important;border-radius:14px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 4px 14px rgba(0,0,0,.3);transition:border-color .2s,background .25s,box-shadow .25s}
#pause .pzb>button:hover,#pause .pzb>button:focus-visible{border-color:rgba(127,243,230,.6)!important;background:linear-gradient(90deg,rgba(26,96,106,.8),rgba(10,44,52,.7))!important;box-shadow:0 0 0 1px rgba(127,243,230,.25),0 0 22px rgba(79,209,197,.18);outline:none}
#pause .pzb>button.primary{background:linear-gradient(100deg,#f6cf72,#d99b2c 55%,#b97a18)!important;color:#2a1800!important;border-color:rgba(255,230,160,.7)!important;font:700 18px Oswald,sans-serif!important;letter-spacing:.05em;box-shadow:0 8px 24px rgba(224,169,64,.3),inset 0 1px 0 rgba(255,255,255,.45)}
@keyframes hudin{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
/* сумка и панели приборов */
#sheet{background:linear-gradient(170deg,rgba(10,40,48,.9),rgba(2,12,17,.95))!important;border-top:1px solid rgba(224,169,64,.6)!important;box-shadow:0 -14px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
#sheet:before{left:0;top:-1px;border-right:0;border-bottom:0}
#sheet h2,#sheet h3{background:linear-gradient(90deg,#f4d38a,#e0a940);-webkit-background-clip:text;background-clip:text;color:transparent}
#sheet button:not(.slot):not(.lever):not(.on):not(.big):not(.primary){background:linear-gradient(170deg,rgba(18,66,76,.7),rgba(6,28,34,.8));border-color:rgba(127,243,230,.22)}
#sheet button:not(.slot):not(.lever):not(.on):not(.big):not(.primary):hover{border-color:rgba(127,243,230,.55)}
#info,#ord{background:linear-gradient(160deg,rgba(14,50,58,.9),rgba(3,14,19,.94))!important;border:1px solid rgba(127,243,230,.25)!important;box-shadow:0 12px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
/* телефон лёжа: кнопка «Здоровье» справа от карточки, а не поверх неё */
@media(orientation:landscape) and (max-height:560px){#hpbtn{top:calc(38px + env(safe-area-inset-top))!important;left:calc(122px + env(safe-area-inset-left))!important}#me .bar{font-size:8px}#me .bar.rm{font-size:11px}}
@media (prefers-reduced-motion:reduce){#radio .rh:before{animation:none!important}#pause .pzb{animation:none}}
`;
(function hudFx(){if(document.getElementById('hudfx-css'))return;const st=document.createElement('style');st.id='hudfx-css';st.textContent=HUD_CSS;document.head.appendChild(st);
 if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))setInterval(()=>document.body.classList.toggle('hblk'),550)})();
