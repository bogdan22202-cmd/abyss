'use strict';
/* ===== консоль (Ё) и меню администратора =====
   Консоль выезжает сверху: служебные сообщения (масштаб и т. п.) — не в рацию. Рация только для работы.
   Меню администратора (пауза → «Админ-меню», на ПК тоже): консоль, сравнение (N), репорт со скриншотом. */
const CLOG=[];
function clog(s){const d=new Date(),t=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0');CLOG.push(t+'  '+s);if(CLOG.length>200)CLOG.shift();const c=$('ccon');if(c)conDraw(c)}
// короткая подсказка по центру сверху, сама гаснет (не в рацию)
let hintT=0;
function hint(s){let h=$('chint');if(!h){h=document.createElement('div');h.id='chint';h.style.cssText='position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:70;background:rgba(8,14,18,.78);color:#e8eef0;font:600 13px Inter,sans-serif;padding:5px 12px;border-radius:8px;pointer-events:none;transition:opacity .4s';document.body.appendChild(h)}
 h.textContent=s;h.style.opacity='1';clearTimeout(hintT);hintT=setTimeout(()=>{h.style.opacity='0'},1100)}
function conDraw(c){const L=c.querySelector('.cl');L.textContent=CLOG.slice(-60).join('\n')||'(пусто)';L.scrollTop=L.scrollHeight}
function conToggle(){let c=$('ccon');if(c){c.remove();return}
 c=document.createElement('div');c.id='ccon';c.style.cssText='position:fixed;left:0;right:0;top:0;height:34vh;z-index:85;background:rgba(6,10,13,.92);border-bottom:2px solid #3a5058;color:#cfe;font:12px ui-monospace,Consolas,monospace;display:flex;flex-direction:column';
 c.innerHTML='<div style="display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid #22343a"><b style="color:#e0a940;font:600 13px Inter">Консоль</b><span style="opacity:.6">Ё — закрыть</span><span style="flex:1"></span><button data-a="cmp">Сравнение</button><button data-a="rep">Репорт</button><button data-a="x">✕</button></div><pre class="cl" style="flex:1;margin:0;padding:8px 10px;overflow:auto;white-space:pre-wrap"></pre>';
 c.querySelectorAll('button').forEach(b=>{b.style.cssText='padding:4px 10px;border-radius:6px;border:1px solid #3a5058;background:#18242a;color:#eee;font:12px Inter';b.onclick=()=>{const a=b.dataset.a;if(a==='x')c.remove();if(a==='cmp')cmpPanel();if(a==='rep')repPanel()}});
 document.body.appendChild(c);conDraw(c)}
// меню администратора: на телефоне — из паузы
function admPanel(){let p=$('cadm');if(p){p.remove();return}
 p=document.createElement('div');p.id='cadm';p.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:90;background:rgba(10,16,20,.96);border:1px solid #3a5058;border-radius:12px;padding:14px 18px;color:#dfe6e8;font:14px Inter,sans-serif;min-width:260px;display:flex;flex-direction:column;gap:8px';
 p.innerHTML='<div style="font:600 16px Oswald,Inter;color:#e0a940">Админ-меню</div>';
 for(const[l,f]of[['Консоль (Ё)',conToggle],['Сравнение (N)',cmpPanel],['Репорт со скриншотом',repPanel],['Закрыть',()=>{}]]){const b=document.createElement('button');b.textContent=l;b.style.cssText='padding:9px 12px;border-radius:8px;border:1px solid #3a5058;background:#18242a;color:#eee;font:14px Inter;text-align:left';b.onclick=()=>{p.remove();f()};p.appendChild(b)}
 document.body.appendChild(p)}
// репорт: текст + скриншот игры, скачиваются файлами (их можно прислать)
function repPanel(){let p=$('crep');if(p){p.remove();return}
 let shot=null;try{if(GLX&&S)draw(performance.now()/1000);shot=(cv2||cv).toDataURL('image/png')}catch(e){}
 p=document.createElement('div');p.id='crep';p.style.cssText='position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:95;background:rgba(10,16,20,.97);border:1px solid #3a5058;border-radius:12px;padding:14px 18px;color:#dfe6e8;font:14px Inter,sans-serif;width:min(92vw,460px);display:flex;flex-direction:column;gap:8px';
 p.innerHTML='<div style="font:600 16px Oswald,Inter;color:#e0a940">Репорт</div>'+(shot?'<img style="width:100%;border-radius:6px;border:1px solid #22343a">':'<div style="opacity:.7">Скриншот не получился</div>')+
  '<div class="seg" style="display:flex;gap:6px"><label><input type="radio" name="rw" value="Claude" checked> для Claude</label><label><input type="radio" name="rw" value="Codex"> для Codex</label></div>'+
  '<textarea rows="4" placeholder="Что не так? Где это?" style="background:#0c1418;color:#eee;border:1px solid #3a5058;border-radius:8px;padding:8px;font:14px Inter"></textarea>'+
  '<div style="display:flex;gap:8px"><button data-a="ok" style="flex:1">Сохранить</button><button data-a="x">Отмена</button></div>';
 if(shot)p.querySelector('img').src=shot;
 p.querySelectorAll('button').forEach(b=>{b.style.cssText+=';padding:8px 12px;border-radius:8px;border:1px solid #3a5058;background:#18242a;color:#eee;font:14px Inter';b.onclick=()=>{if(b.dataset.a==='ok')repSave(p,shot);p.remove()}});
 document.body.appendChild(p);p.querySelector('textarea').focus()}
function repSave(p,shot){const d=new Date(),id=d.toISOString().slice(0,19).replace(/[:T]/g,'-'),who=p.querySelector('input[name=rw]:checked').value,txt=p.querySelector('textarea').value.trim();
 const where=S?(S.onSt&&ST?'станция «'+(ST.n&&ST.n.name||'')+'», ярус '+ST.p.f+', x='+Math.round(ST.p.x):S.P?'лодка, отсек «'+(ROOMS[S.P.room]&&ROOMS[S.P.room].n)+'», x='+Math.round(S.P.x)+' y='+Math.round(S.P.y):''):'меню';
 const body=['Репорт для '+who,d.toString(),'Где: '+where,'Экран: '+innerWidth+'x'+innerHeight+', масштаб '+Math.round((walkLevels[walkIndex]||1)*100)+'%','',txt||'(без текста)','','Консоль:',...CLOG.slice(-20)].join('\n');
 const dl=(href,name)=>{const a=document.createElement('a');a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove()};
 const u=URL.createObjectURL(new Blob([body],{type:'text/plain'}));dl(u,'report-'+id+'.txt');setTimeout(()=>URL.revokeObjectURL(u),4000);
 if(shot)dl(shot,'report-'+id+'.png');clog('Репорт сохранён: report-'+id);hint('Репорт сохранён — пришли файлы')}
$('pzadm')&&$('pzadm').addEventListener('click',admPanel);
addEventListener('keydown',e=>{if(e.code!=='Backquote'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();conToggle()});
