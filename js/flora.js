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
  if(i<15)g.rotate(.034*Math.sin(S.t*1.05+s)) // живые растения покачиваются, обломки — нет
  g.drawImage(im,-w*.5,-h,w,h);g.restore()
 }
}
