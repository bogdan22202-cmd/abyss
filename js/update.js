'use strict';
/* v194: игра хранится на телефоне (sw.js). Здесь — регистрация, запрос обновления после открытия меню и строка о нём. */
(function appUpdate(){
 if(!('serviceWorker' in navigator)||window.top!==window||!(location.protocol==='https:'||location.hostname==='localhost'))return;
 const sw=navigator.serviceWorker,menu=document.getElementById('menu');let last=0,busy=false,b=null;
 const line=(t,on)=>{if(!b){b=document.createElement('button');b.id='updb';
   b.style.cssText='position:fixed;left:50%;bottom:calc(34px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3;min-height:40px;max-width:92vw;padding:8px 16px;border-radius:20px;font:600 13px Inter,sans-serif;white-space:nowrap';
   b.addEventListener('click',()=>{if(b.dataset.on)location.reload()});menu.appendChild(b)}
  b.hidden=!t;b.textContent=t||'';b.dataset.on=on?'1':'';b.style.background=on?'#d99b2c':'rgba(4,22,28,.9)';b.style.color=on?'#2a1800':'#bfe3e2';b.style.borderColor=on?'#f6cf72':'rgba(127,243,230,.25)'};
 const mb=n=>(n/1048576).toFixed(1).replace('.',',');
 sw.addEventListener('message',e=>{const q=e.data||{};last=Date.now();
  if(q.t==='load'){busy=true;line((q.first?'Игра сохраняется на телефон: ':'Скачиваю обновление: ')+mb(q.done)+' из '+mb(q.total)+' МБ')}
  else if(q.t==='ready'){busy=false;if(q.first){line('Игра сохранена на телефоне');setTimeout(()=>line(''),5000)}else line('Обновление готово. Нажми, чтобы включить',true)}
  else{busy=false;if(!b||!b.dataset.on)line('')}});
 const ask=()=>sw.ready.then(r=>{last=Date.now();if(r.active)r.active.postMessage('sync')});
 sw.register('sw.js',{updateViaCache:'none'}).then(()=>{
  const wait=setInterval(()=>{if(document.getElementById('boot'))return;clearInterval(wait);setTimeout(()=>{ask();try{navigator.storage.persist()}catch(e){}},1500)},300);
  setInterval(()=>{if(busy&&Date.now()-last>45000)ask()},15000)}).catch(()=>{})
})();
