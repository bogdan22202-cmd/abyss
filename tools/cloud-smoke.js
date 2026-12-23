// node tools/cloud-smoke.js — два независимых профиля, Drive и OAuth заменены на время теста.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch(),errors=[];
 let file=null,version=0,fail=0;
 try{
  async function device(width,height){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true});
   p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
   await p.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:
    "window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken:()=>o.callback({access_token:'mock',scope:o.scope,expires_in:3600})})}}}"}));
   await p.route('https://www.googleapis.com/**',async r=>{
    const req=r.request(),url=new URL(req.url()),method=req.method();
    assert.equal(req.headers().authorization,'Bearer mock');
    const send=json=>r.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}});
    if(fail){const status=fail;fail=0;return r.fulfill({status,headers:{'Access-Control-Allow-Origin':'*'}})}
    if(method==='GET'){
     if(url.searchParams.get('alt')==='media')return send(file);
     assert.equal(url.searchParams.get('spaces'),'appDataFolder');
     return send({files:file?[{id:'abc',version:String(version)}]:[]})
    }
    assert.equal(method,file?'PATCH':'POST');
    const parts=req.postDataBuffer().toString().split('\r\n');
    if(!file)assert.deepEqual(JSON.parse(parts[3]).parents,['appDataFolder']);
    file=JSON.parse(parts[7]);version++;return send({id:'abc'})
   });
   await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   p.setDefaultTimeout(25000); // меню тяжёлое: при нескольких проверках сразу 6 с не хватало
   return p
  }
  async function login(p){
   await p.tap('#cloudOpen');await p.tap('#cloudLogin');
   await p.waitForSelector('#cloudCheck:enabled')
  }
  const a=await device(844,390),b=await device(360,720);
  await a.evaluate(()=>{
   SAVE=freshSave('eng');store();startRun();snapRun();paused=true;
   if(!hasRun())throw Error('no run');
   shipLibPut([{n:'Лодка 1',ship:{len:1},plan:{},img:''}]);showMenu()
  });
  await login(a);
  await a.tap('#cloudUpload');await a.waitForSelector('#cloudCheck:enabled');
  assert.ok(file?.run,await a.textContent('#cloudStatus'));
  assert.equal(file.ships[0].n,'Лодка 1');
  await b.evaluate(()=>{SAVE=freshSave('eng');SAVE.money=456;store()});
  await login(b);
  if(process.argv[2])for(const [p,k] of [[a,'desktop'],[b,'mobile']])await p.screenshot({path:path.join(process.argv[2],k+'.png')});
  assert.match(await b.textContent('#cloudStatus'),/устройстве новее/);
  version++;
  await b.tap('#cloudUpload');await b.waitForSelector('#cloudCheck:enabled');
  assert.match(await b.textContent('#cloudStatus'),/изменилось/);assert.equal(version,2);
  await Promise.all([b.waitForEvent('load'),b.tap('#cloudLoad')]);
  assert.deepEqual(await b.evaluate(()=>[SAVE.money,hasRun(),shipLib().length]),[250,true,1]);
  await b.tap('#cloudOpen');await Promise.all([b.waitForEvent('load'),b.tap('#cloudUndo')]);
  assert.deepEqual(await b.evaluate(()=>[SAVE.money,hasRun(),shipLib().length]),[456,false,0]);
  await login(b);await b.tap('#cloudUpload');await b.waitForSelector('#cloudCheck:enabled');
  assert.equal(file.camp.money,456);assert.equal(file.run,null);
  file={format:'bad'};version++;await a.tap('#cloudCheck');await a.waitForSelector('#cloudCheck:enabled');
  assert.ok(await a.isDisabled('#cloudLoad'));assert.ok(await a.evaluate(()=>hasRun()));
  fail=401;await a.tap('#cloudCheck');await a.waitForSelector('#cloudLogin:enabled');
  assert.deepEqual(errors,[]);console.log('OK: два профиля, рейс и лодки, конфликт, откат, обновление, повреждение, 401')
 }finally{await browser.close()}
})()
