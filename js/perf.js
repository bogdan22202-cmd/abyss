'use strict';
/* v159: быстрые фильтры картинок (Claude).
   Холст с ctx.filter (brightness/saturate…) на каждый drawImage прогоняет фильтр через слой размером
   с весь экран. Щупальце медузы — 30–50 звеньев, каждое со своим drawImage под фильтром «заряд»/«мёртв»:
   в бою это сотни полноэкранных проходов за кадр (замер: ~780 мс на кадр в эмуляции телефона).
   Здесь drawImage подменён: если на холсте стоит чисто цветовой фильтр, а рисуют обычную картинку
   (<img>), картинка один раз перекрашивается этим фильтром в маленький холст и дальше рисуется уже
   без фильтра — результат тот же, цена — один обычный drawImage. Размывание и тени (blur, drop-shadow)
   не трогаем: их нельзя перенести на исходную картинку. Рисунки тварей (painted.js) не меняются. */
(function fastFilters(){
 const P=typeof CanvasRenderingContext2D!=='undefined'&&CanvasRenderingContext2D.prototype;if(!P)return;
 const fd=Object.getOwnPropertyDescriptor(P,'filter');if(!fd||!fd.get||!fd.set)return;// Safari: ctx.filter нет — нечего ускорять
 const dI=P.drawImage,OK=/^\s*(?:(?:brightness|saturate|contrast|grayscale|sepia|invert|hue-rotate|opacity)\([^()]*\)\s*)+$/;
 let C=new Map();
 function pre(im,f){if(!im.complete||!im.naturalWidth)return null;let m=C.get(f);if(!m){if(C.size>48)C=new Map();m=new WeakMap();C.set(f,m)}
  let c=m.get(im);if(c!==undefined)return c;const w=im.naturalWidth,h=im.naturalHeight;
  if(w*h>2048*2048){m.set(im,null);return null}
  c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.filter=f;dI.call(g,im,0,0);m.set(im,c);return c}
 P.drawImage=function(im){const f=fd.get.call(this);
  if(f&&f!=='none'&&im instanceof HTMLImageElement&&OK.test(f)){const c=pre(im,f);
   if(c){fd.set.call(this,'none');try{if(arguments.length===9)dI.call(this,c,arguments[1],arguments[2],arguments[3],arguments[4],arguments[5],arguments[6],arguments[7],arguments[8]);
    else if(arguments.length===5)dI.call(this,c,arguments[1],arguments[2],arguments[3],arguments[4]);else dI.call(this,c,arguments[1],arguments[2])}finally{fd.set.call(this,f)}return}}
  return dI.apply(this,arguments)};
 P.drawImage.orig=dI;// для проверок: сравнить с обычным drawImage
})();
/* v160: отсечение по экрану. Лодка длинная, а на телефоне видно 5–8 отсеков из 20+: свет, машины,
   люди, двери и плитки корпуса за краем экрана больше не рисуются. (x,y,w,h) — в координатах лодки. */
function onScr(x,y,w,h,p){if(typeof S==='undefined'||!S||!S.sub||typeof cam==='undefined')return true;p=p===undefined?48:p;
 const z=cam.z||1,[cx,cy]=L2W(x+w/2,y+h/2),r=.5*Math.hypot(w,h);return Math.abs(cx-cam.x)<W/2/z+p+r&&Math.abs(cy-cam.y)<H/2/z+p+r}
