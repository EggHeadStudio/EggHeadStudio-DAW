import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {readFile,readdir,writeFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('.'),directory=join(root,'artifacts/qa04/qa046/pages-deployment');
try{await access(join(directory,'commands.json'));throw Error('Preserve the previous continuation ledger.')}catch(e){if(e.code!=='ENOENT')throw e}
const walk=async name=>{const files=[];for(const e of await readdir(join(root,name),{withFileTypes:true})){const p=`${name}/${e.name}`;if(e.isDirectory())files.push(...await walk(p));else if(e.isFile())files.push(p)}return files};
const inputs=['.gitattributes','index.html','manifest.webmanifest','package.json','package-lock.json',...(await Promise.all(['src','tests','scripts','.github','vendor','icons','assets/factory-samples'].map(walk))).flat()].sort();
const fingerprint=async()=>Object.fromEntries(await Promise.all(inputs.map(async n=>[n,createHash('sha256').update(await readFile(join(root,n))).digest('hex')])));
const frozen=await fingerprint();await writeFile(join(directory,'source-fixture-freeze.json'),JSON.stringify(frozen,null,2));
const npm='npm.cmd exec --yes --package=playwright -- node ';
const cases=[['node','npm.cmd test'],['deterministic','node scripts/verify-ui-build.mjs'],['source',npm+'scripts/run-source-qa.mjs'],['two-microphone',npm+'artifacts/qa04/qa046/pages-deployment/current-owner-browser.mjs'],['pwa',npm+'scripts/run-pwa-update-qa.mjs'],['diff','git --no-pager diff --check']];
const results=[];
for(const [name,command]of cases){
 const started=new Date().toISOString(),stream=createWriteStream(join(directory,`continuation-${name}.log`));console.log(JSON.stringify({started,name,command}));
 const code=await new Promise((resolve,reject)=>{const child=spawn('cmd.exe',['/d','/s','/c',command],{cwd:root,windowsHide:true,env:{...process.env,EHS_QA_ARTIFACT_DIR:'artifacts/qa04/qa046/pages-deployment',OWNER_LABEL:'pages-current'},stdio:['ignore','pipe','pipe']});child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false});child.once('error',reject);child.once('close',resolve)});
 await new Promise(resolve=>stream.end(resolve));
 const unchanged=JSON.stringify(frozen)===JSON.stringify(await fingerprint());
 results.push({name,command,started,finished:new Date().toISOString(),exitCode:code,sourceFixtureUnchanged:unchanged,build:JSON.parse(await readFile(join(root,'dist/version.json'),'utf8')).version});
 await writeFile(join(directory,'commands.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({finished:name,exitCode:code,sourceFixtureUnchanged:unchanged}));
 if(code!==0||!unchanged){process.exitCode=1;break}
}
