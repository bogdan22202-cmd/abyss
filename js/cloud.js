'use strict';
// Публичный Web Client ID. Секреты и токены в хранилище игры не пишем.
const DRIVE_CLIENT_ID='432831456627-c6snbfv30mpnogtsdi9jc696he7treg0.apps.googleusercontent.com';
function cloudChanged(){try{localStorage.setItem('abyss-modified',String(Date.now()))}catch{}}
(()=>{
 const scope='https://www.googleapis.com/auth/drive.appdata',name='abyss-save-v1.json';
 const api='https://www.googleapis.com/drive/v3/files',backup='abyss-before-drive';
 const keys=[SKEY,RKEY,LKEY,'abyss-modified'];
 const el=k=>$('cloud'+k);
 let token='',expires=0,busy=false,remote=null,meta=null,checked=false,shown='',gis=null;
 const error=msg=>{throw new Error(msg)};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 function validate(d){
  const bad=()=>error('Повреждённая или несовместимая копия. Замена отменена.');
  if(!obj(d)||d.format!=='abyss/1'||!Number.isSafeInteger(d.time)||d.time<0||d.time>8640000000000000)bad();
  const {camp:c,run:r,ships:l}=d;
  if(c!==null&&(!obj(c)||c.v!==1||!Object.hasOwn(ROLES,c.role)||!obj(c.crew)||!Number.isFinite(c.route)||
   !Number.isFinite(c.money)||!obj(c.up)||!Array.isArray(c.stock)||!Array.isArray(c.missions)||
   typeof c.map?.nodes?.[c.map.pos]?.name!=='string'))bad();
  if(r!==null&&(!c||!obj(r)||!r.run||!r.ter||!r.L||!Array.isArray(r.dev)||!Array.isArray(r.boxes)))bad();
  if(!Array.isArray(l)||l.some(e=>!obj(e)||typeof e.n!=='string'||!obj(e.ship)||!obj(e.plan)||
   (e.img&&!/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(e.img))))bad();
  return d
 }
 function local(){
  const [c,r,l,t]=keys.map(k=>localStorage.getItem(k));
  return validate({format:'abyss/1',camp:JSON.parse(c),run:JSON.parse(r),ships:JSON.parse(l??'[]'),time:Number(t)||0})
 }
 const empty=d=>!d.camp&&!d.ships.length;
 const describe=d=>empty(d)?'Нет сохранений':(d.camp?'Рейс '+d.camp.route+(d.run?' · в пути':''):'Без кампании')+
  '\nЛодок · '+d.ships.length+'\n'+(d.time?new Date(d.time).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'Дата неизвестна');
 const same=(a,b)=>JSON.stringify([a.camp,a.run,a.ships])===JSON.stringify([b.camp,b.run,b.ships]);
 function render(msg){
  let d,undo=false;
  try{d=local();undo=!!localStorage.getItem(backup)}catch{msg='Не удалось прочитать сохранение устройства.'}
  const equal=d&&remote&&same(d,remote);
  el('Local').textContent=d?describe(d):'Ошибка чтения';
  el('Remote').textContent=remote?describe(remote):checked?'Нет сохранений':token?'Нет данных':'Войдите в Google';
  if(!msg&&d&&remote)msg=equal?'Копии совпадают':empty(d)?'Можно продолжить из облака':
   (!d.time||!remote.time||d.time===remote.time)?'Копии различаются. Сравните их перед заменой.':
   d.time>remote.time?'На устройстве новее':'В облаке новее';
  el('Status').textContent=msg||(!DRIVE_CLIENT_ID?'Вход пока не настроен. Локальные сохранения работают.':'');
  el('Login').hidden=!!token||!DRIVE_CLIENT_ID;
  for(const k of ['Upload','Load','Exit','Check'])el(k).hidden=!token;
  el('Undo').hidden=!undo;
  for(const k of ['Back','Login','Upload','Load','Check','Undo','Exit'])el(k).disabled=busy;
  el('Upload').disabled=busy||!checked||!d||empty(d)||!!equal;
  el('Load').disabled=busy||!checked||!remote||!d||!!equal;
  shown=JSON.stringify(d)
 }
 function reset(){token='';expires=0;remote=meta=null;checked=false}
 async function task(label,fn){
  if(busy)return;
  busy=true;render(label);let msg;
  try{msg=await fn()}catch(e){
   msg=e instanceof TypeError||e.name==='TimeoutError'?'Нет связи с Google Drive. Повторите позже.':
    e instanceof SyntaxError?'Не удалось прочитать копию.':e.message
  }finally{busy=false;render(msg)}
 }
 function prepare(){
  if(globalThis.google?.accounts?.oauth2)return Promise.resolve();
  if(!gis)gis=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://accounts.google.com/gsi/client';s.async=true;
   const fail=()=>{gis=null;s.remove();reject(Error('Не удалось подключиться к Google. Проверьте интернет.'))};
   const timer=setTimeout(fail,15000);
   s.onload=()=>{clearTimeout(timer);resolve()};
   s.onerror=()=>{clearTimeout(timer);fail()};document.head.appendChild(s)
  });
  return gis
 }
 function login(){
  return new Promise((resolve,reject)=>{
   const fail=()=>reject(Error('Вход отменён. Разрешите всплывающее окно и доступ к данным игры.'));
   google.accounts.oauth2.initTokenClient({client_id:DRIVE_CLIENT_ID,scope,include_granted_scopes:false,
    error_callback:fail,callback:r=>{
     if(!r.access_token||!r.scope?.split(' ').includes(scope))return fail();
     token=r.access_token;expires=Date.now()+Number(r.expires_in)*1000;resolve()
    }}).requestAccessToken({prompt:'select_account'})
  })
 }
 async function request(url,options={}){
  const expired=()=>{reset();error('Сеанс истёк. Войдите через Google снова.')};
  if(!token||Date.now()>=expires)expired();
  const r=await fetch(url,{...options,headers:{...options.headers,Authorization:'Bearer '+token},
   cache:'no-store',signal:AbortSignal.timeout(30000)});
  if(r.status===401)expired();
  if(!r.ok)error('Google Drive отклонил запрос ('+r.status+'). Обновите данные.');
  return r.json()
 }
 async function latest(){
  const params=new URLSearchParams({spaces:'appDataFolder',q:"trashed = false and name = '"+name+"'",
   orderBy:'modifiedTime desc',fields:'files(id,version,size)',pageSize:'1'});
  return (await request(api+'?'+params)).files[0]||null
 }
 async function refresh(){
  checked=false;remote=meta=null;
  const m=await latest();
  if(m){
   if(Number(m.size)>12*1024*1024)error('Сохранение слишком большое.');
   const d=validate(await request(api+'/'+encodeURIComponent(m.id)+'?alt=media'));
   if(empty(d))error('В облаке пустая копия.');
   remote=d;meta=m
  }
  checked=true;
  return !m?'В облаке ещё нет сохранений.':''
 }
 async function unchanged(){
  const m=await latest();
  if(meta?.id!==m?.id||meta?.version!==m?.version){
   await refresh();error('Облако изменилось. Сравните копии ещё раз.')
  }
 }
 async function upload(d){
  await unchanged();
  if(JSON.stringify(local())!==JSON.stringify(d))error('Данные устройства изменились. Повторите сохранение.');
  if(!d.time)d.time=Date.now();
  const boundary='abyss_'+crypto.randomUUID();
  const info=meta?{name}:{name,parents:['appDataFolder']};
  const body=[info,d].map(v=>'--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(v)+'\r\n').join('')+'--'+boundary+'--\r\n';
  checked=false;
  await request('https://www.googleapis.com/upload/drive/v3/files'+(meta?'/'+encodeURIComponent(meta.id):'')+'?uploadType=multipart',
   {method:meta?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
  await refresh();
  if(!remote||!same(d,remote))error('Проверить запись не удалось. Сравните копии снова.');
  if(!local().time&&same(local(),d))localStorage.setItem(keys[3],String(d.time));
  return 'Сохранено в Google Drive. Копия проверена.'
 }
 function install(next,old){
  validate(next);
  if(JSON.stringify(local())!==JSON.stringify(old))error('Данные устройства изменились. Повторите загрузку.');
  const before=keys.map(k=>localStorage.getItem(k));
  const after=[next.camp,next.run,next.ships,next.time].map(v=>v===null?null:JSON.stringify(v));
  const put=values=>{
   keys.forEach(k=>localStorage.removeItem(k));
   values.forEach((v,i)=>{if(v!==null)localStorage.setItem(keys[i],v)})
  };
  try{localStorage.setItem(backup,JSON.stringify(old))}
  catch{error('Нет места для резервной копии. Данные оставлены без изменений.')}
  try{put(after);local()}
  catch{put(before);error('Не хватило места. Возвращены прежние данные.')}
  location.reload()
 }
 el('Open').onclick=()=>{
  mscreen('mcloud');$('menu').scrollTop=0;
  if(token)task('Проверяю облако…',refresh);
  else if(DRIVE_CLIENT_ID)task('Подключаю Google…',prepare);
  else render()
 };
 el('Back').onclick=()=>{mscreen('mhome');$('menu').scrollTop=0};
 el('Exit').onclick=()=>{reset();render('Вход в игре завершён.')};
 el('Login').onclick=()=>task('Ожидаю входа…',async()=>{
  if(!globalThis.google?.accounts?.oauth2){await prepare();return 'Нажмите «Войти через Google» ещё раз.'}
  await login();return refresh()
 });
 el('Check').onclick=()=>task('Проверяю облако…',refresh);
 el('Upload').onclick=()=>{
  const d=JSON.parse(shown);
  if(!remote||confirm('Заменить сохранение в Google Drive копией устройства? Кампания, рейс и библиотека заменяются целиком.'))
   task('Сохраняю и проверяю…',()=>upload(d))
 };
 el('Load').onclick=()=>{
  const old=JSON.parse(shown);
  if(!confirm('Заменить кампанию, рейс и все лодки устройства облачной копией? Предыдущее состояние можно вернуть в «Облаке». Игра перезапустится.'))return;
  task('Загружаю…',async()=>{await unchanged();install(remote,old)})
 };
 el('Undo').onclick=()=>{
  const old=JSON.parse(shown);
  if(confirm('Вернуть предыдущую копию устройства и перезапустить игру? Облако не изменится.'))
   task('Восстанавливаю…',()=>install(JSON.parse(localStorage.getItem(backup)),old))
 };
})();
