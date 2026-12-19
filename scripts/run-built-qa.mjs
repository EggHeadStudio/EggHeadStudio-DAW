import {createHash,randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {access,mkdtemp,readFile,rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const dist=resolve(process.env.EHS_QA_DIST||join(root,'dist'));
const requested=process.argv.slice(2);
const methods=requested.length?requested:[
 'runAudioSampleLoopAcceptance',
 'runLoopInstrumentCaptureSmoke',
 'runLoopDrumCaptureSmoke',
 'runLoopMicrophoneStorageRecoveryAcceptance',
 'runRecordingStudioFaultRecoveryAcceptance'
];
const edgeCandidates=[
 process.env.EHS_EDGE_PATH,
 join(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)','Microsoft/Edge/Application/msedge.exe'),
 join(process.env.ProgramFiles||'C:\\Program Files','Microsoft/Edge/Application/msedge.exe'),
 join(process.env.LOCALAPPDATA||'','Microsoft/Edge/Application/msedge.exe')
].filter(Boolean);
let edgePath;
for(const candidate of edgeCandidates){try{await access(candidate);edgePath=candidate;break}catch{}}
if(!edgePath)throw new Error('Microsoft Edge was not found. Set EHS_EDGE_PATH to its executable.');

const freePort=async()=>{
 const server=createServer();await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 const {port}=server.address();await new Promise(resolve=>server.close(resolve));return port;
};
const waitFor=async(fn,label,timeoutMs=20000)=>{
 const deadline=Date.now()+timeoutMs;let lastError;
 while(Date.now()<deadline){try{const value=await fn();if(value)return value}catch(error){lastError=error}await new Promise(resolve=>setTimeout(resolve,150))}
 throw new Error(`${label} did not become ready within ${timeoutMs} ms${lastError?`: ${lastError.message}`:''}`);
};
const runChild=(command,args,{env,timeoutMs=310000}={})=>new Promise((resolve,reject)=>{
 const child=spawn(command,args,{cwd:root,env:{...process.env,...env},windowsHide:true,stdio:['ignore','pipe','pipe']});
 let output='',settled=false;const timer=setTimeout(()=>{child.kill();finish(new Error(`Timed out after ${timeoutMs} ms: ${command} ${args.join(' ')}`))},timeoutMs);
 const finish=(error,result)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve(result)};
 for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>{const value=chunk.toString();output+=value;if(output.length>100000)output=output.slice(-100000);process.stdout.write(value)});
 child.once('error',error=>finish(error));child.once('exit',(code,signal)=>code===0?finish(null,{code,signal,output}):finish(new Error(`Command exited ${code??signal}: ${command} ${args.join(' ')}\n${output}`)));
});
const stopProcessTree=async child=>{
 if(!child?.pid)return;
 if(process.platform==='win32'){
  await new Promise(resolve=>{
   const killer=spawn('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});
   killer.once('error',resolve);killer.once('exit',resolve);
   setTimeout(()=>{killer.kill();resolve()},5000);
  });
 }else child.kill('SIGTERM');
 if(child.exitCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),new Promise(resolve=>setTimeout(resolve,3000))]);
};
const hash=async paths=>{
 const digest=createHash('sha256');for(const path of paths)digest.update(path).update('\0').update(await readFile(join(root,path))).update('\0');return digest.digest('hex');
};
const fixtureRevision=await hash(['tests/loop-studio-browser.js','tests/run-browser-check.mjs','tests/mobile-production-browser.js','tests/workspace-portable-browser.js','tests/workspace-transport-browser.js','tests/eq-project-browser.js','tests/live-looping-browser.js','tests/functional-closure-browser.js','tests/pwa-closure-browser.js','tests/functional-closure-host.js']);
const expectedBuild=JSON.parse(await readFile(join(dist,'version.json'),'utf8')).version;

let serverChild;let serverPort;
try{
 serverChild=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',dist,'--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
 const ready=new Promise((resolve,reject)=>{
  let buffer='';const timer=setTimeout(()=>reject(new Error('QA acceptance server startup timed out.')),15000);
  serverChild.stdout.on('data',chunk=>{buffer+=chunk.toString();const lines=buffer.split(/\r?\n/);buffer=lines.pop()||'';for(const line of lines){const match=/^QA_SERVER_READY (\d+) (.+)$/.exec(line);if(match){clearTimeout(timer);resolve({port:Number(match[1]),identity:JSON.parse(match[2])})}else if(line)process.stdout.write(`${line}\n`)}});
  serverChild.stderr.on('data',chunk=>process.stderr.write(chunk));serverChild.once('error',error=>{clearTimeout(timer);reject(error)});
 });
 const startup=await ready;serverPort=startup.port;const origin=`http://127.0.0.1:${serverPort}`;
 const response=await fetch(`${origin}/__qa__/identity.json`,{cache:'no-store'});if(!response.ok)throw new Error(`Test server identity endpoint returned HTTP ${response.status}.`);
 const identity=await response.json();
 if(identity.buildId!==expectedBuild)throw new Error(`Built server revision mismatch: dist=${expectedBuild}, served=${identity.buildId}.`);
 if(identity.testFixtureRevision!==fixtureRevision)throw new Error('The served browser fixture does not match the current local fixture hash.');
 console.log(JSON.stringify({acceptanceServer:origin,buildId:identity.buildId,testFixtureRevision:identity.testFixtureRevision,sourceRevision:identity.sourceRevision,edgePath}));

 for(const method of methods){
  const profile=await mkdtemp(join(tmpdir(),'ehs-qa03-critical-'));
  const remotePort=await freePort();let browser;
  try{
   browser=spawn(edgePath,[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--disable-component-update','--disable-features=msEdgeSidebarV2',
    `--user-data-dir=${profile}`,`--remote-debugging-address=127.0.0.1`,`--remote-debugging-port=${remotePort}`,'about:blank'
   ],{windowsHide:true,stdio:'ignore'});
   await waitFor(async()=>{const result=await fetch(`http://127.0.0.1:${remotePort}/json/version`);return result.ok?result:null},`isolated Edge CDP for ${method}`);
   const fixtureQuery=`?qa=${identity.testFixtureRevision}-${randomUUID()}`;
   await runChild(process.execPath,[
    'tests/run-browser-check.mjs',String(remotePort),origin,
    `./tests/loop-studio-browser.js${fixtureQuery}`,method
   ],{env:{EHS_EXPECTED_BUILD:expectedBuild,EHS_EXPECTED_FIXTURE_REVISION:identity.testFixtureRevision},timeoutMs:310000});
  }finally{
   if(browser?.pid){
    try{
     const version=await fetch(`http://127.0.0.1:${remotePort}/json/version`).then(response=>response.json());
     if(version.webSocketDebuggerUrl){const socket=new WebSocket(version.webSocketDebuggerUrl);await new Promise(resolve=>socket.addEventListener('open',resolve,{once:true}));socket.send(JSON.stringify({id:1,method:'Browser.close'}));await new Promise(resolve=>{socket.addEventListener('close',resolve,{once:true});setTimeout(resolve,1000)})}
    }catch{}
    await stopProcessTree(browser);
   }
   const tempRoot=resolve(tmpdir()),resolvedProfile=resolve(profile),tempPrefix=tempRoot.endsWith(sep)?tempRoot:tempRoot+sep;
   if(!resolvedProfile.startsWith(tempPrefix)||!resolvedProfile.includes('ehs-qa03-critical-'))throw new Error(`Refusing to remove unexpected isolated profile path: ${resolvedProfile}`);
   let removalError;
   for(let attempt=0;attempt<6;attempt++){
    try{await rm(resolvedProfile,{recursive:true,force:true});removalError=null;break}
    catch(error){removalError=error;await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)))}
   }
   if(removalError)throw new Error(`Could not remove the isolated browser profile after closing its owned Edge process: ${removalError.message}`);
  }
 }
}finally{
 if(serverChild?.pid){serverChild.kill();await new Promise(resolve=>{if(serverChild.exitCode!==null)return resolve();serverChild.once('exit',resolve);setTimeout(resolve,1500)})}
}
