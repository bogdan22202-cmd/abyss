'use strict'
// Растения и декор дна брата (его expedition.js, seabed15): 30 картинок, у каждого биома свой набор.
// Рисуются на дне до наших реквизитов; дальний слой — крупнее и полупрозрачнее.
const FLORA_N='Ламинария|Розовый веер|Бирюзовые губки|Трубчатая колония|Оленьи рога|Ленточник|Синие полипы|Золотая губка|Лиловая актиния|Бронзовые ветви|Багрянка|Морские лилии|Кладка икры|Огненный коралл|Белые зонтики|Адмиралтейский якорь|Водолазный колокол|Рёбра кита|Затонувший винт|Дымовые трубы|Базальтовые пики|Штурвал|Ящики экспедиции|Жемчужница|Аммонит|Старые баллоны|Затонувший идол|Подводный фонарь|Покосившийся буй|Череп левиафана'.split('|')
const FLORA_BIO={shelf:[0,1,5,9,10,15,16,18,21,22,25,28],ice:[4,11,14,17,20,24,27],vent:[3,7,13,19,20,25,28],glow:[1,2,6,8,12,14,23,27],abyss:[8,11,12,16,17,22,24,26,29]}
const FLORA_IM=[]
function floraIm(i){let im=FLORA_IM[i];if(!im){im=FLORA_IM[i]=new Image();im.decoding='async';im.src='assets/flora/flora'+i+'.webp'}return im.complete&&im.naturalWidth?im:null}
function seabedFlora(g,x0,x1,layer){
 if(typeof CMP!=='undefined'&&CMP.flora==='off')return
 const gap=layer?365:224
 for(let n=Math.floor(x0/gap)-1;n<=Math.ceil(x1/gap)+1;n++){
  const s=n*17.8+(layer?71:39),x=gap*(n+.75+srnd(s)*.38),wx=layer?x*1.7+540:x
  const opt=FLORA_BIO[biomeKeyAt(wx)]||FLORA_BIO.shelf
  const i=opt[Math.floor(srnd(s+1.1)*opt.length)%opt.length],im=floraIm(i)
  if(!im)continue
  const y=tAt(S.ter.F,wx)+(layer?72-layer.oy:5-Math.sin(x*.023)*10)
  const h=(i===17||i===26?145:i<15?83:67)*(.7+srnd(s+3)*.62)*(layer?1.45:1),w=h*im.width/im.height
  g.save();g.translate(x,y);g.scale(n%2?-1:1,1);g.globalAlpha*=layer?.33:.9
  if(i<15)floraSway(g,im,w,h,S.t,s,i);else g.drawImage(im,-w*.5,-h,w,h) // обломки и находки лежат неподвижно
  g.restore()
 }
}

// Живое растение гнётся, а не поворачивается целиком: картинка режется на полосы по высоте,
// корень стоит на месте, чем выше полоса — тем дальше её сносит течением, волна бежит снизу вверх.
// Ламинария и ленточник (длинные, мягкие) гнутся сильнее, кораллы и губки — чуть-чуть.
const FLORA_SOFT={0:1,5:1,10:.8,11:.7,6:.6,8:.6,14:.55,3:.45,1:.4,9:.35,12:.3,2:.25,4:.2,7:.2,13:.2}
function floraSway(g,im,w,h,t,s,i){const N=14,soft=FLORA_SOFT[i]??.3,amp=w*.16*soft,sh=im.height/N,dh=h/N,cur=Math.sin(t*.37+s*.1)*.6+.4
 for(let k=0;k<N;k++){const u=(N-k)/N,bend=u*u,off=amp*bend*(Math.sin(t*1.25+s-u*2.4)*.75+cur*.5)
  g.drawImage(im,0,k*sh,im.width,sh+1,-w*.5+off,-h+k*dh,w,dh+1.2)}}
