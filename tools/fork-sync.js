// Сравнение двух копий «Бездны». Источник задаётся явно, публикации нет.
'use strict';
const {execFileSync}=require('node:child_process');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
function check(ok,message){if(!ok)throw Error(message)}
function main(){
 const [source,option,...extra]=process.argv.slice(2);
 check(/^[a-z][a-z0-9_-]*$/i.test(source||'')&&(!option||option==='--prepare')&&!extra.length,
  'Использование: node tools/fork-sync.js upstream [--prepare]');
 const remotes=git('remote').split('\n');
 check(source!=='origin'&&remotes.includes(source)&&remotes.includes('origin'),'Нужны origin и другой именованный источник.');
 const url=r=>git('remote','get-url',r);
 check(url(source)!==url('origin'),'Указан тот же репозиторий.');
 if(option)check(!git('status','--porcelain'),'Сначала сохрани незавершённую работу отдельным коммитом.');
 for(const r of ['origin',source])git('fetch','--no-tags',r,'refs/heads/main:refs/remotes/'+r+'/main');
 const ours=git('rev-parse','origin/main'),theirs=git('rev-parse',source+'/main');
 const base=git('merge-base',ours,theirs);
 console.log('Общий предок',base,'\nСвоя main',ours,'\nИсточник',theirs);
 for(const [label,from,to] of [['Свои',theirs,ours],['Входящие',ours,theirs]]){
  console.log(label,git('log','--oneline',from+'..'+to)||'—')
 }
 console.log(git('diff','--stat',base,theirs));
 if(!option||base===theirs)return;
 check(git('rev-parse','HEAD')===ours,'HEAD отличается от origin/main. Сначала проверь локальные коммиты.');
 const id=new Date().toISOString().replace(/[^0-9]/g,'')+'-'+ours.slice(0,7);
 const backup='backup/'+id,work='codex/sync-'+id;
 git('branch',backup,ours);
 console.log('Локальный резерв',backup);
 git('switch','-c',work,ours);
 console.log('Ветка проверки',work,'\nИсходная main не менялась. Выбери полное слияние или отдельные коммиты.')
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
