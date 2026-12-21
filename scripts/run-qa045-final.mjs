import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {mkdir,readFile,writeFile,access} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
const root=resolve('.'),label=process.env.EHS_QA045_RUN||`run-${Date.now()}`,directory=join(root,'artifacts/qa04/qa045',label);await mkdir(directory,{recursive:true});
try{await access(join(directory,'commands.json'));throw Error('Choose a new EHS_QA045_RUN label; prior evidence is preserved.')}catch(error){if(error.code!=='ENOENT')throw error}
const prefix='npm.cmd exec --yes --package=playwright --package=axe-core -- node ';
const methods=['runAudioSampleLoopAcceptance','runLoopInstrumentCaptureSmoke','runLoopDrumCaptureSmoke','runLoopMicrophoneStorageRecoveryAcceptance','runRecordingStudioFaultRecoveryAcceptance','runLoopTransportPauseResumeAcceptance','runLoopCaptureInterruptionAcceptance','runRecordingStudioInterruptionAcceptance'];
const commands=[
 ['node','npm.cmd test'],['loop','node --test tests/loop-studio.test.js'],['build','npm.cmd run build'],['deterministic','node scripts/verify-ui-build.mjs'],
 ['built',`node scripts/run-built-qa.mjs ${methods.join(' ')}`],
 ...['closure','transport','dry','backing','tempo','safety','connected','offline'].map(mode=>[mode,`${prefix}scripts/run-built-connected-qa.mjs ${mode}`]),
 ...['intelligence','ui','completion','lifecycle','transform','engineering','journeys','recording-states','arrangement-gestures'].map(mode=>[mode,`${prefix}scripts/run-ui-qa.mjs qa045/${label}/${mode}`]),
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
  const child=spawn('cmd.exe',['/d','/s','/c',command],{cwd:root,windowsHide:true,env:{...process.env,EHS_QA_ARTIFACT_DIR:relative(root,directory)},stdio:['ignore','pipe','pipe']});
  child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false});child.once('error',reject);child.once('close',code=>resolve(code));
 });
 await new Promise(resolve=>stream.end(resolve));
 results.push({name,command,started,finished:new Date().toISOString(),exitCode:code,log,build:JSON.parse(await readFile(join(root,'dist/version.json'),'utf8')).version});
 await writeFile(join(directory,'commands.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({finished:name,exitCode:code}));
 if(code!==0&&name!=='engines'){console.error(`Stopping this acceptance batch at failed gate ${name}.`);break}
}
if(results.some(result=>result.exitCode!==0))process.exitCode=1;
