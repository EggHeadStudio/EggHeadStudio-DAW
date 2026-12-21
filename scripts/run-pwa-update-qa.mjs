import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {cp,mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {buildStatic} from './build-static.mjs';

const root=resolve('.'),temporary=await mkdtemp(join(tmpdir(),'ehs-pwa-closure-'));
const artifactDirectory=process.env.EHS_QA_ARTIFACT_DIR||'artifacts';
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
if(!bin)throw new Error('Run with npm run qa:pwa-update.');
const {chromium}=createRequire(resolve(bin,'..','playwright','package.json'))('playwright');
let server,context;
const log=value=>console.log(JSON.stringify(value));
const assert=(condition,message)=>{if(!condition)throw new Error(message)};
try{
 const source=join(temporary,'source'),a=join(temporary,'a'),b=join(temporary,'b');
 await mkdir(source);for(const path of ['src','vendor','assets','icons','scripts'])await cp(join(root,path),join(source,path),{recursive:true});
 for(const path of ['index.html','manifest.webmanifest'])await cp(join(root,path),join(source,path));
 const buildA=await buildStatic({source,output:a});
 await writeFile(join(source,'index.html'),(await readFile(join(source,'index.html'),'utf8'))+'\n<!-- deterministic PWA acceptance candidate B -->\n');
 const buildB=await buildStatic({source,output:b});
 assert(buildA.version!==buildB.version,'Two actual builds must differ.');
 server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',a,'--port','0','--allow-build-switch','true'],{cwd:root,windowsHide:true,stdio:['pipe','pipe','pipe']});
 let output='';server.stdout.on('data',chunk=>output+=chunk);server.stderr.on('data',chunk=>process.stderr.write(chunk));
 const until=async(predicate,label,timeout=20000)=>{const end=Date.now()+timeout;while(!predicate()){if(Date.now()>end)throw new Error(label);await new Promise(resolve=>setTimeout(resolve,30))}};
 await until(()=>output.includes('QA_SERVER_READY'),'Server startup timeout');
 const origin=`http://127.0.0.1:${output.match(/QA_SERVER_READY (\d+)/)[1]}`;
 const serverIdentity=await fetch(`${origin}/__qa__/identity.json`).then(response=>response.json()),fixtureHash=createHash('sha256');
 for(const name of ['tests/loop-studio-browser.js','tests/run-browser-check.mjs','tests/mobile-production-browser.js','tests/workspace-portable-browser.js','tests/workspace-transport-browser.js','tests/eq-project-browser.js','tests/live-looping-browser.js','tests/functional-closure-browser.js','tests/pwa-closure-browser.js','tests/functional-closure-host.js'])fixtureHash.update(name).update('\0').update(await readFile(join(root,name))).update('\0');
 const fixtureRevision=fixtureHash.digest('hex');assert(fixtureRevision===serverIdentity.testFixtureRevision,'PWA fixture identity mismatch');
 log({stage:'identity',buildA:buildA.version,buildB:buildB.version,fixtureRevision,sourceRevision:serverIdentity.sourceRevision});
 context=await chromium.launchPersistentContext(join(temporary,'profile'),{executablePath:process.env.EHS_EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,acceptDownloads:true,viewport:{width:1280,height:900}});
 context.setDefaultTimeout(15000);context.setDefaultNavigationTimeout(20000);
 const first=context.pages()[0],second=await context.newPage();
 const ready=async page=>{await page.goto(origin);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'))};
 await ready(first);await first.evaluate(()=>navigator.serviceWorker.ready);await ready(first);
 await ready(second);await second.waitForFunction(()=>navigator.serviceWorker.controller);
 await second.evaluate(()=>import('/tests/pwa-closure-browser.js').then(module=>module.preparePwaClosure()));
 const identity=await second.evaluate(()=>globalThis.__pwaClosure.identity());
 await first.reload();await first.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 const controller=page=>page.evaluate(()=>new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('Worker version timeout')),5000);channel.port1.onmessage=event=>{clearTimeout(timer);resolve(event.data.version)};navigator.serviceWorker.controller.postMessage({type:'EHS_GET_BUILD_VERSION'},[channel.port2])}));
 assert(await controller(first)===buildA.version,'A must control first client.');
 // Failed real installation: one shell file is absent, then the identical B is repaired.
 const entry=join(b,'assets',buildB.version,'src','app.js'),entryBytes=await readFile(entry);await rm(entry);
 server.stdin.write(JSON.stringify({dist:b})+'\n');await until(()=>output.includes(`QA_SERVER_SWITCHED ${buildB.version}`),'Build switch timeout');
 await first.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update()});
 await first.waitForFunction(()=>document.querySelector('#pwaUpdateNotice')?.dataset.updateState==='failed',{},{timeout:20000});
 assert(await controller(first)===buildA.version,'Failed install replaced A.');
 assert(!await first.evaluate(version=>caches.has(`ehs-shell-${version}`),buildB.version),'Failed candidate cache was retained.');
 await writeFile(entry,entryBytes);
 await first.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update()});
 await first.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting);
 await first.waitForFunction(()=>!document.querySelector('#pwaUpdateNotice').hidden);
 await first.locator('[data-pwa-update-later]').click();
 assert(await controller(first)===buildA.version,'Later activated candidate.');
 await first.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await first.waitForFunction(()=>!document.querySelector('#pwaUpdateNotice').hidden);
 const checks=[];
 const blocked=async(label,expected)=>{
  await first.locator('[data-pwa-update-now]').click();
  await first.waitForFunction(()=>document.querySelector('#pwaUpdateNotice').dataset.updateState==='failed');
  const message=await first.locator('[data-pwa-update-message]').textContent();
  assert(message.includes(expected),`${label}: wrong blocker: ${message}`);
  assert(await controller(first)===buildA.version,`${label}: worker changed unsafely`);
  assert(await second.locator('meta[name="ehs-build"]').getAttribute('content')===buildA.version,`${label}: forced reload`);
  checks.push({label,message});log({stage:label,result:'blocked'});
 };
 for(const [action,label,expected]of [
  ['dirty','unsaved project','unsaved changes'],['play','active playback','Stop audio playback'],
  ['mic','Loop microphone capture','Loop Studio take'],['countin','Loop count-in','Loop Studio take'],
  ['instrument','Loop instrument capture','Loop Studio take'],['studio','Recording Studio capture','active recording'],
  ['finalizing','recording finalization','active recording'],['recovery','buffered recovery','Loop Studio take'],
  ['archive','active archive','.EHS export'],
  ['refit','prepared Smart refit','audio preparation'],['analysis','pending timing analysis','timing analysis'],
  ['warp','pending rhythmic correction','audio preparation'],['input-processing','pending input processing','audio preparation'],
  ['derived-save','derived input asset saving','active recording']
 ]){
  await second.evaluate(action=>globalThis.__pwaClosure.enter(action),action);
  await blocked(label,expected);
  await second.evaluate(()=>globalThis.__pwaClosure.leave());
 }
 // Lifecycle-frozen pages can wake for SW messages. Pause this real client's JS
 // and observe Debugger.paused so its production safety handler cannot answer.
 const frozen=await context.newCDPSession(second);await frozen.send('Debugger.enable');
 const paused=new Promise(resolve=>frozen.once('Debugger.paused',resolve));
 await frozen.send('Debugger.pause');await paused;
 const unresponsiveStarted=Date.now();
 try{
  await first.locator('[data-pwa-update-now]').click();
  await first.waitForFunction(()=>document.querySelector('#pwaUpdateNotice').dataset.updateState==='failed',null,{timeout:25000});
  const message=await first.locator('[data-pwa-update-message]').textContent();
  assert(message.includes('could not confirm')||message.includes('did not confirm'),`Missing unresponsive-client guidance: ${message}`);
  assert((await first.locator('[data-pwa-update-now]').textContent()).includes('Retry'),'Timeout lacks visible Retry');
  assert(await controller(first)===buildA.version,'Unresponsive client allowed activation');
  assert(await first.evaluate(version=>caches.has(`ehs-shell-${version}`),buildA.version),'Unresponsive blocker lost old cache');
  await mkdir(join(root,artifactDirectory),{recursive:true});await first.screenshot({path:join(root,artifactDirectory,'pwa-unresponsive-timeout.png')});
  checks.push({label:'real JS-paused same-scope client',debuggerPausedObserved:true,message,elapsedMs:Date.now()-unresponsiveStarted,activationBlocked:true,retryVisible:true});
 }finally{await frozen.send('Debugger.resume');await frozen.detach()}
 assert((await second.locator('meta[name="ehs-build"]').getAttribute('content'))===buildA.version,'Frozen client reloaded unsafely');
 for(const page of [first,second]){
  const retained=await page.evaluate(async version=>({cached:await caches.has(`ehs-shell-${version}`),asset:(await fetch(`/assets/${version}/src/app.js`)).status}),buildA.version);
  assert(retained.cached&&retained.asset===200,'Old versioned assets were removed while A clients remained.');
 }
 const afterFaults=await second.evaluate(()=>globalThis.__pwaClosure.identity());
 assert(identity.projectId===afterFaults.projectId,'Project identity changed during blockers');
 assert(identity.takes.every(take=>afterFaults.takes.some(item=>item.id===take.id&&item.sha256===take.sha256)),'Saved PCM/takes changed during blockers.');
 await first.locator('[data-pwa-update-now]').click();
 for(const page of [first,second])await page.waitForFunction(version=>document.querySelector('meta[name="ehs-build"]')?.content===version,buildB.version,{timeout:30000});
 for(const page of [first,second]){await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));assert(await controller(page)===buildB.version,'Loaded B and worker differ.');}
 const restored=await second.evaluate(async()=>{const module=await import('/tests/pwa-closure-browser.js');return module.readPwaIdentity()});
 assert(JSON.stringify(afterFaults)===JSON.stringify(restored),'Project/audio/Loop identity changed after update.');
 await first.evaluate(()=>navigator.serviceWorker.controller.postMessage({type:'EHS_CLIENT_HEARTBEAT'}));
 await first.waitForFunction(async version=>!(await caches.has(`ehs-shell-${version}`)),buildA.version);
 await mkdir(join(root,artifactDirectory),{recursive:true});await first.screenshot({path:join(root,artifactDirectory,'qa03-pwa-update.png'),fullPage:true});
 const result={buildA:buildA.version,buildB:buildB.version,fixtureRevision,twoClients:true,failedInstallationRetainedA:true,laterRetainedA:true,checks,oldAssetsRetained:true,approvedActivation:true,identicalProjectAudioTakes:true,safeCacheCleanup:true,identity:restored};
 await writeFile(join(root,artifactDirectory,'qa03-pwa-update.json'),JSON.stringify(result,null,2));log(result);
}catch(error){await mkdir(join(root,artifactDirectory),{recursive:true});if(context)for(const [i,page]of context.pages().entries())await page.screenshot({path:join(root,artifactDirectory,`qa03-pwa-failure-${i}.png`),timeout:5000}).catch(()=>{});console.error(error.stack);process.exitCode=1}
finally{await context?.close();server?.kill();const target=resolve(temporary);if(target.startsWith(resolve(tmpdir())+sep)&&target.includes('ehs-pwa-closure-'))await rm(target,{recursive:true,force:true,maxRetries:3})}
