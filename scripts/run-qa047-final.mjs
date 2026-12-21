import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {mkdir,readFile,writeFile,access,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,relative} from 'node:path';
const root=resolve('.'),label=process.env.EHS_QA047_RUN||`run-${Date.now()}`,directory=join(root,'artifacts/qa04/qa047',label);await mkdir(directory,{recursive:true});
try{await access(join(directory,'commands.json'));throw Error('Choose a new EHS_QA047_RUN label; prior evidence is preserved.')}catch(error){if(error.code!=='ENOENT')throw error}
const walk=async path=>{const out=[];for(const entry of await readdir(join(root,path),{withFileTypes:true})){const name=`${path}/${entry.name}`;if(entry.isDirectory())out.push(...await walk(name));else if(entry.isFile())out.push(name)}return out};
const inputs=['index.html','manifest.webmanifest','package.json','package-lock.json',...(await Promise.all(['src','tests','scripts','vendor','icons','assets/factory-samples'].map(walk))).flat()].sort();
const fingerprint=async()=>Object.fromEntries(await Promise.all(inputs.map(async name=>[name,createHash('sha256').update(await readFile(join(root,name))).digest('hex')])));
const frozen=await fingerprint();await writeFile(join(directory,'source-fixture-freeze.json'),JSON.stringify({created:new Date().toISOString(),files:frozen},null,2));
const prefix='npm.cmd exec --offline --yes --package=playwright --package=axe-core -- node ';
const methods=['runAudioSampleLoopAcceptance','runLoopInstrumentCaptureSmoke','runLoopDrumCaptureSmoke','runLoopMicrophoneStorageRecoveryAcceptance','runRecordingStudioFaultRecoveryAcceptance','runLoopTransportPauseResumeAcceptance','runLoopCaptureInterruptionAcceptance','runRecordingStudioInterruptionAcceptance'];
const commands=[
 ['node','npm.cmd test'],['loop','node --test tests/loop-studio.test.js'],['build','npm.cmd run build'],['deterministic','node scripts/verify-ui-build.mjs'],
 ['canonical','node scripts/verify-qa047-canonical.mjs'],
 ['sync','node scripts/measure-qa046-sync.mjs'],['acoustics','node scripts/measure-qa046-acoustics.mjs'],
 ['production',`${prefix}scripts/run-ui-qa.mjs qa047/${label}/intelligent-production`],
 ['master-firefox','node scripts/run-qa047-master.mjs'],
 ['master-edge','set EHS_QA_BROWSER=chromium&& node scripts/run-qa047-master.mjs'],
 ['resources','node scripts/run-qa047-resources.mjs'],
 ['master-float',`${prefix}scripts/inspect-qa046-master.mjs`],
 ['recording-latency','node scripts/run-qa047-recording.mjs'],
 ['built',`node scripts/run-built-qa.mjs ${methods.join(' ')}`],
 ...['closure','transport','dry','backing','tempo','safety','connected','offline'].map(mode=>[mode,`${prefix}scripts/run-built-connected-qa.mjs ${mode}`]),
 ...['intelligence','ui','completion','lifecycle','transform','engineering','journeys','recording-states','arrangement-gestures'].map(mode=>[mode,`${prefix}scripts/run-ui-qa.mjs qa047/${label}/${mode}`]),
 ['source',`${prefix}scripts/run-source-qa.mjs`],
 ['engines',`${prefix}scripts/run-cross-engine-qa.mjs`],
 ['pwa',`${prefix}scripts/run-pwa-update-qa.mjs`],
 ['diff','git --no-pager diff --check']
];
const only=process.argv.slice(2),results=[];
for(const [name,command]of commands){
 if(only.length&&!only.includes(name))continue;
 try{await access(join(directory,'STOP_AFTER_CURRENT'));console.error('Acceptance batch stopped after its current gate by STOP_AFTER_CURRENT.');process.exitCode=1;break}catch(error){if(error.code!=='ENOENT')throw error}
 const started=new Date().toISOString(),log=join(directory,`${name}.log`),stream=createWriteStream(log);
 console.log(JSON.stringify({started,name,command}));
 const code=await new Promise((resolve,reject)=>{
  const child=spawn('cmd.exe',['/d','/s','/c',command],{cwd:root,windowsHide:true,env:{...process.env,EHS_QA_ARTIFACT_DIR:relative(root,directory),EHS_QA047_LABEL:`${label}/${name}`,EHS_PLAYWRIGHT_PACKAGE:process.env.EHS_PLAYWRIGHT_PACKAGE||'C:/Users/mfi0alta/AppData/Local/npm-cache/_npx/9eec2c2875fc5cd8/node_modules/playwright/package.json'},stdio:['ignore','pipe','pipe']});
  child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false});child.once('error',reject);child.once('close',code=>resolve(code));
 });
 await new Promise(resolve=>stream.end(resolve));
 results.push({name,command,started,finished:new Date().toISOString(),exitCode:code,log,build:JSON.parse(await readFile(join(root,'dist/version.json'),'utf8')).version});
 const current=await fingerprint();if(JSON.stringify(current)!==JSON.stringify(frozen)){results.at(-1).sourceChanged=true;results.at(-1).exitCode=1;await writeFile(join(directory,'commands.json'),JSON.stringify(results,null,2));throw Error('Source/fixture freeze changed during acceptance; retain this run and use a new candidate label.')}
 await writeFile(join(directory,'commands.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({finished:name,exitCode:code}));
 if(code!==0&&name!=='engines'){console.error(`Stopping this acceptance batch at failed gate ${name}.`);break}
}
if(results.some(result=>result.exitCode!==0))process.exitCode=1;
