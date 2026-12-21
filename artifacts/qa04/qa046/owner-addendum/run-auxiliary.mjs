import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {readFile,writeFile,access,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const root=resolve('.'),directory=join(root,'artifacts/qa04/qa046/owner-addendum');
const gates=JSON.parse(await readFile(join(root,'artifacts/qa04/qa046/owner-final5/commands.json'),'utf8'));
if(gates.length!==30||gates.some(g=>g.exitCode!==0&&g.name!=='engines'))throw Error('Complete the serial main gates first.');
const ledger=join(directory,'auxiliary-commands.json');
try{await access(ledger);throw Error('Prior auxiliary ledger exists; preserve it.')}catch(e){if(e.code!=='ENOENT')throw e}
const npm='npm.cmd exec --yes --package=playwright -- node ';
const helper='artifacts/qa04/qa046/owner-addendum/';
await copyFile(join(directory,'owner-browser.mjs'),join(directory,'owner-browser-final-two-mic.mjs'));
const cases=[
 ['exact-two-mic',npm+helper+'owner-browser.mjs',{OWNER_LABEL:'final-two-mic'}],
 ['master-fault',npm+helper+'master-review.mjs',{EHS_OWNER_REVIEW_DIR:helper+'master-final-accepted'}],
 ['playing-master',npm+'artifacts/qa04/qa046/inspect-playing-waveform.mjs',{EHS_QA_ARTIFACT_DIR:'artifacts/qa04/qa046/owner-playing',EHS_QA_MAIN_RUN:'owner-final5'}],
 ['gallery-build','python '+helper+'build-gallery.py',{}],
 ['gallery-check',npm+helper+'master-review.mjs --gallery-only',{EHS_OWNER_REVIEW_DIR:helper}]
];
const results=[];
for(const [name,command,env]of cases){
 const started=new Date().toISOString(),stream=createWriteStream(join(directory,`auxiliary-${name}.log`));
 console.log(JSON.stringify({started,name,command}));
 const code=await new Promise((resolve,reject)=>{
  const child=spawn('cmd.exe',['/d','/s','/c',command],{cwd:root,windowsHide:true,env:{...process.env,...env},stdio:['ignore','pipe','pipe']});
  child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false});child.once('error',reject);child.once('close',resolve);
 });
 await new Promise(resolve=>stream.end(resolve));
 results.push({name,command,env,started,finished:new Date().toISOString(),exitCode:code});
 await writeFile(ledger,JSON.stringify(results,null,2));console.log(JSON.stringify({finished:name,exitCode:code}));
 if(code!==0){process.exitCode=code||1;break}
}
