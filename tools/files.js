// Список файлов игры с контрольными суммами для sw.js. node tools/files.js [--check]
// Запускается сам из tools/smoke.js. Без свежего files.json телефоны не узнают об обновлении.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'files.json');
function build(){const files={};
 const add=p=>{let b=fs.readFileSync(path.join(ROOT,p));if(/\.(html|js|css|webmanifest|svg|json)$/.test(p))b=Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n'));
  files[p]=[crypto.createHash('sha256').update(b).digest('hex').slice(0,16),b.length]};
 const walk=d=>{for(const e of fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){const p=d+'/'+e.name;
  if(e.name.startsWith('.')||p==='assets/raw')continue;if(e.isDirectory())walk(p);else if(!/\.(md|txt)$/.test(p))add(p)}};
 add('index.html');add('manifest.webmanifest');for(const d of['js','fonts','icons','snd','assets'])walk(d);return files}
function update(check){const files=build();let old=null;try{old=JSON.parse(fs.readFileSync(OUT,'utf8'))}catch(e){}
 if(old&&JSON.stringify(old.files)===JSON.stringify(files))return'files.json свежий';
 if(check)return null;
 fs.writeFileSync(OUT,JSON.stringify({time:Math.max(Date.now(),(old?old.time:0)+1),files}).replace(/\],/g,'],\n')+'\n');return'files.json обновлён: добавь его в коммит'}
module.exports=update;
if(require.main===module){const r=update(process.argv.includes('--check'));console.log(r||'files.json устарел: запусти node tools/files.js');process.exit(r?0:1)}
