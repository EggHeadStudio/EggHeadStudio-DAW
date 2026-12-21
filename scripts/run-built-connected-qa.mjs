import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {access,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const artifactDirectory=process.env.EHS_QA_ARTIFACT_DIR||'artifacts';
const edgeCandidates=[process.env.EHS_EDGE_PATH,join(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)','Microsoft/Edge/Application/msedge.exe'),join(process.env.ProgramFiles||'C:\\Program Files','Microsoft/Edge/Application/msedge.exe')].filter(Boolean);
let edgePath;for(const candidate of edgeCandidates){try{await access(candidate);edgePath=candidate;break}catch{}}
if(!edgePath)throw new Error('Microsoft Edge was not found. Set EHS_EDGE_PATH.');
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
if(!bin)throw new Error('Playwright package not found in npm exec PATH. Run through npm run qa:connected.');
const require=createRequire(resolve(bin,'..','playwright','package.json')),{chromium}=require('playwright');
const freePort=async()=>{const server=createServer();await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));const port=server.address().port;await new Promise(resolve=>server.close(resolve));return port};
const startServer=async()=>{
 const child=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',join(root,'dist'),'--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
 const ready=await new Promise((resolve,reject)=>{let output='',timer=setTimeout(()=>reject(new Error('QA server startup timeout.')),15000);child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(match){clearTimeout(timer);resolve({port:Number(match[1]),identity:JSON.parse(match[2])})}});child.stderr.on('data',chunk=>process.stderr.write(chunk));child.once('error',reject)});
 return{child,...ready};
};
const servers=[];let context;let profile;
const mode=process.argv[2]||'connected';
const watchdog=setTimeout(()=>{console.error(`Acceptance mode ${mode} exceeded its 240-second bound.`);process.exitCode=1;void context?.close()},240000);
try{
 const first=await startServer(),second=await startServer();servers.push(first,second);
 const origin=`http://127.0.0.1:${first.port}`,cleanOrigin=`http://127.0.0.1:${second.port}`;
 const version=await fetch(`${origin}/__qa__/identity.json`).then(response=>response.json());
 const fixtureFiles=['tests/loop-studio-browser.js','tests/run-browser-check.mjs','tests/mobile-production-browser.js','tests/workspace-portable-browser.js','tests/workspace-transport-browser.js','tests/eq-project-browser.js','tests/live-looping-browser.js','tests/functional-closure-browser.js','tests/pwa-closure-browser.js','tests/functional-closure-host.js'];
 const fixtureHash=createHash('sha256');for(const fixture of fixtureFiles){fixtureHash.update(fixture).update('\0').update(await(await import('node:fs/promises')).readFile(join(root,fixture))).update('\0')}
 if(version.testFixtureRevision!==fixtureHash.digest('hex'))throw new Error('Built server fixture revision does not match the connected acceptance fixtures.');
 if(version.buildId!==JSON.parse(await(await import('node:fs/promises')).readFile(join(root,'dist/version.json'),'utf8')).version)throw new Error('Built application identity mismatch.');
 console.log(JSON.stringify({package:mode==='connected'?'D connected production/export/clean-origin integration subset':mode==='offline'?'E offline shell/project/audio/export acceptance subset':mode==='audit'?'QA-03 populated Loop Studio UX audit':mode==='nav'?'QA-03 mobile workspace picker diagnostic':`QA-03 ${mode} acceptance`,origin,cleanOrigin,buildId:version.buildId,fixtureRevision:version.testFixtureRevision,sourceRevision:version.sourceRevision,edgePath}));
 profile=await mkdtemp(join(tmpdir(),'ehs-qa03-connected-'));
 context=await chromium.launchPersistentContext(profile,{executablePath:edgePath,headless:true,acceptDownloads:true,viewport:{width:1280,height:1000},args:['--no-first-run','--no-default-browser-check','--disable-background-networking']});
 const page=context.pages()[0]||await context.newPage();
 context.setDefaultTimeout(20000);context.setDefaultNavigationTimeout(20000);
 if(mode==='closure'||mode==='dry')await page.exposeFunction('__ehsCaptureScreenshot',async label=>{
  if(!/^[a-z-]+$/.test(label))throw new Error('Invalid capture screenshot label');
  const {mkdir}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});const previous=page.viewportSize();
  await page.setViewportSize({width:1280,height:900});await page.screenshot({path:join(root,artifactDirectory,`qa03-${label}-desktop.png`),fullPage:true,timeout:10000});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:join(root,artifactDirectory,`qa03-${label}-mobile.png`),fullPage:true,timeout:10000});await page.setViewportSize(previous);
 });
 await page.addInitScript(()=>{if(!globalThis.AudioNode)return;const original=AudioNode.prototype.connect;globalThis.__ehsOfflineTaps=[];globalThis.__ehsAudioAnalyzers=globalThis.__ehsOfflineTaps;AudioNode.prototype.connect=function(destination,...args){if(destination===this.context?.destination&&this instanceof AnalyserNode&&!this.context.__ehsOfflineTap){this.context.__ehsOfflineTap=true;const sum=this.context.createGain(),tap=this.context.createAnalyser();tap.fftSize=8192;original.call(this,sum);original.call(sum,tap);original.call(tap,destination);globalThis.__ehsOfflineTaps.push({context:this.context,tap,analyser:tap});return tap}return original.call(this,destination,...args)}});
 await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),null,{timeout:20000});
 if(mode==='offline'){
  const first=await page.evaluate(async()=>{const result=await import('/tests/functional-closure-browser.js').then(module=>module.createFourSourceClosure());const project=JSON.parse(localStorage.getItem('pulse-project')),{getProjectAssetIds}=await import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/portable-project.js`);return{result,projectId:project.id,trackIds:project.tracks.map(track=>track.id),assetIds:[...getProjectAssetIds(project)],build:document.querySelector('meta[name="ehs-build"]').content}});
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),null,{timeout:20000});
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});
  const swVersion=await page.evaluate(()=>new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('Active worker version query timed out.')),5000);channel.port1.onmessage=event=>{clearTimeout(timer);resolve(event.data.version)};navigator.serviceWorker.controller.postMessage({type:'EHS_GET_BUILD_VERSION'},[channel.port2])}));
  if(swVersion!==first.build)throw new Error(`Offline candidate worker ${swVersion} does not match loaded app ${first.build}.`);
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  servers[0].child.kill();await new Promise(resolve=>{if(servers[0].child.exitCode!==null)return resolve();servers[0].child.once('exit',resolve);setTimeout(resolve,1500)});
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),null,{timeout:20000});
  if(!await page.evaluate(()=>fetch('/__qa__/offline-network-probe').then(()=>false,()=>true)))throw new Error('Offline host probe unexpectedly reached the network.');
  const restored=await page.evaluate(async()=>{const project=JSON.parse(localStorage.getItem('pulse-project')),build=document.querySelector('meta[name="ehs-build"]').content,{AudioEngine}=await import(`./assets/${build}/src/audio.js`),{getProjectAssetIds}=await import(`./assets/${build}/src/portable-project.js`),context=new OfflineAudioContext(2,1,48000),buffers=new Map(),db=await new Promise((resolve,reject)=>{const request=indexedDB.open('pulse-studio-v1',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});try{for(const id of getProjectAssetIds(project)){const file=await new Promise((resolve,reject)=>{const request=db.transaction('assets').objectStore('assets').get(id);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});if(!file)throw new Error(`Offline project is missing audio asset ${id}.`);buffers.set(id,await context.decodeAudioData(await file.arrayBuffer()))}}finally{db.close()}const output=await new AudioEngine().render(project,buffers);let square=0;for(let channel=0;channel<output.numberOfChannels;channel++)for(const value of output.getChannelData(channel))square+=value*value;return{projectId:project.id,trackIds:project.tracks.map(track=>track.id),assetIds:[...buffers.keys()],render:{frames:output.length,channels:output.numberOfChannels,sampleRate:output.sampleRate,rms:Math.sqrt(square/(output.length*output.numberOfChannels))},build}});
  if(restored.projectId!==first.projectId||JSON.stringify(restored.trackIds)!==JSON.stringify(first.trackIds)||JSON.stringify(restored.assetIds)!==JSON.stringify(first.assetIds)||restored.render.rms<.001)throw new Error(`Offline project/assets/render recovery failed: ${JSON.stringify({first,restored})}`);
  await page.locator('[data-view="loop"]').click();await page.locator('[data-loop-play]').click();await page.waitForTimeout(500);
  const live=await page.evaluate(()=>{const taps=globalThis.__ehsOfflineTaps||[],tap=[...taps].reverse().find(item=>item.context.state==='running')?.tap||taps.at(-1)?.tap;if(!tap)return{taps:[]};const pcm=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(pcm);return{rms:Math.sqrt(pcm.reduce((sum,value)=>sum+value*value,0)/pcm.length),context:tap.context.state,seconds:tap.context.currentTime,taps:taps.map(item=>({state:item.context.state,time:item.context.currentTime}))}});
  if(!live?.rms||live.rms<.01||live.context!=='running')throw new Error(`Offline Loop playback did not reach measurable Master PCM: ${JSON.stringify(live)}.`);
  await page.locator('[data-loop-stop]').click();
  const factory=await page.evaluate(async()=>{const build=document.querySelector('meta[name="ehs-build"]').content,response=await fetch(`/assets/${build}/assets/factory-samples/drums/kick.wav`);if(!response.ok)throw new Error('Factory audio missing offline');const buffer=await new OfflineAudioContext(1,1,48000).decodeAudioData(await response.arrayBuffer()),pcm=buffer.getChannelData(0);return{frames:buffer.length,rms:Math.sqrt(pcm.reduce((sum,value)=>sum+value*value,0)/pcm.length)}});
  if(factory.rms<.001)throw new Error('Cached factory PCM is silent.');
  await page.locator('.loop-card-drums details.loop-card-settings').evaluate(element=>element.open=true);
  await page.locator('.loop-card-drums [data-loop-sample]').selectOption('factory-kick');await page.locator('.loop-card-drums [data-loop-assign]').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.some(track=>track.drumRack?.pads.some(pad=>pad.asset==='factory-kick')));
  // Fresh synthetic microphone capture through the production worklet after host shutdown.
  await page.locator('nav [data-view="recording"]').click();
  await page.locator('#newRecordingTrack').click();await page.locator('#recordingArm').check();await page.locator('#recordingCountIn').selectOption('0');
  await page.locator('.recording-input-settings>summary').click();await page.locator('[data-recording-profile]').selectOption('smart');
  const offlineGain=page.locator('[data-recording-gain]').locator('..').locator('.parameter-number');await offlineGain.fill('12');await offlineGain.press('Tab');
  const offlineBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.flatMap(track=>track.clips).filter(clip=>clip.recording).map(clip=>clip.id));
  await page.evaluate(()=>{Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{
   const context=[...(globalThis.__ehsOfflineTaps||[])].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running')?.context;
   if(!context)throw new Error('Production context unavailable for fresh offline synthetic microphone');
   const destination=context.createMediaStreamDestination(),osc=context.createOscillator(),gain=context.createGain();osc.frequency.value=523.25;gain.gain.value=.18;osc.connect(gain).connect(destination);osc.start();
   for(const track of destination.stream.getTracks()){const stop=track.stop.bind(track);track.stop=()=>{try{osc.stop()}catch{}osc.disconnect();gain.disconnect();stop()}}
   return destination.stream;
  }})});
  await page.locator('#studioRecord').click();await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='recording');await page.waitForTimeout(1000);await page.locator('#studioStop').click();
  await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='idle');
  const freshOffline=await page.evaluate(async before=>{const project=JSON.parse(localStorage.getItem('pulse-project')),clip=project.tracks.flatMap(track=>track.clips).find(clip=>clip.recording&&!before.includes(clip.id));if(!clip)throw new Error('Fresh offline take was not saved');const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('pulse-studio-v1',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});let blob;try{blob=await new Promise((resolve,reject)=>{const r=db.transaction('assets').objectStore('assets').get(clip.asset);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{db.close()}const buffer=await new OfflineAudioContext(1,1,48000).decodeAudioData(await blob.arrayBuffer()),pcm=buffer.getChannelData(0);let sum=0,crossings=0;for(let i=0;i<pcm.length;i++){sum+=pcm[i]**2;if(i&&pcm[i-1]<=0&&pcm[i]>0)crossings++}return{id:clip.id,asset:clip.asset,frames:buffer.length,sampleRate:buffer.sampleRate,rms:Math.sqrt(sum/pcm.length),frequency:crossings/buffer.duration}},offlineBefore);
  if(freshOffline.rms<.08||Math.abs(freshOffline.frequency-523.25)>8)throw new Error(`Fresh offline PCM changed: ${JSON.stringify(freshOffline)}`);
  const offlineProcessing=await page.evaluate(async id=>{
   const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,project=JSON.parse(localStorage.getItem('pulse-project')),clip=project.tracks.flatMap(track=>track.clips).find(clip=>clip.id===id);
   if(clip.audioProcessing?.input.appliedGainDb!==12)throw new Error('Offline input processing Worker did not commit the requested gain.');
   const {analyzeTimingInWorker,timingAnalysisJobs}=await import(base+'audio-timing-job.js'),{audioPreparationJobs}=await import(base+'audio-jobs.js'),rate=48000,buffer=new OfflineAudioContext(1,1,rate).createBuffer(1,rate*3,rate),data=buffer.getChannelData(0);
   for(const t of [.53,.97,1.535,1.975,2.525])for(let i=0;i<rate*.12;i++)data[Math.round(t*rate)+i]+=.4*Math.sin(2*Math.PI*440*i/rate)*Math.exp(-i/(rate*.022));
   const original=data.slice(),result=await analyzeTimingInWorker(buffer,120,{operation:'rhythmic-sync',settings:{strength:100}});if(!result.applied||result.targetFrames!==data.length)throw new Error('Offline rhythmic processing Worker failed.');let originalMaximumError=0;for(let i=0;i<data.length;i++)originalMaximumError=Math.max(originalMaximumError,Math.abs(data[i]-original[i]));
   if(originalMaximumError||timingAnalysisJobs.size||audioPreparationJobs.size)throw new Error('Offline processing changed original PCM or retained a job.');
   return{input:clip.audioProcessing,rhythmic:{applied:result.applied,onsets:result.anchors.length,frames:result.targetFrames,originalMaximumError},remainingJobs:0,serverStopped:true};
  },freshOffline.id);
  await page.locator('nav [data-view="loop"]').click();const offlineSampler=page.locator('.loop-card-sampler').first();await offlineSampler.locator('[data-loop-inspect]').click();await offlineSampler.locator('[data-loop-capture-mode]').selectOption('smart');await offlineSampler.locator('[data-loop-record]').click();await page.waitForFunction(()=>document.querySelector('.loop-card-sampler').dataset.captureState==='recording');await offlineSampler.locator('[data-loop-perform]').click();const offlineKey=page.locator('.performance-key.white').first();await offlineKey.click({delay:140});await page.locator('.loop-safety-dock').getByRole('button',{name:'Finish',exact:true}).click();await page.locator('.mobile-focus-done').click();
  const offlineSmart=await page.evaluate(()=>{const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track.sampler),capture=track.clips.find(clip=>clip.loopStudio)?.instrumentCaptures?.at(-1);if(!capture?.originalNotes.length)throw new Error('Offline Smart instrument did not retain original editable events.');return{trackId:track.id,...capture}});await page.locator('[data-loop-stop]').click();
  await page.locator('#projectName').fill('QA03 offline mixed production');await page.locator('#projectName').press('Tab');
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  if(await page.locator('#projectName').inputValue()!=='QA03 offline mixed production')throw new Error('Offline project save/reopen failed');
  if(await page.locator('.project-menu').getAttribute('open')===null)await page.locator('.project-menu>summary').click();
  const [portableDownload]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#saveEhs').click()]);
  const portableBytes=await(await import('node:fs/promises')).readFile(await portableDownload.path()),portable=await(await import('../src/portable-project.js')).openPortableProjectArchive(new Blob([portableBytes]),{useWorker:false});
  if(portable.project.id!==first.projectId||!portable.assetFiles.has('factory-kick')||!portable.project.tracks.some(track=>track.clips.some(clip=>clip.recording)))throw new Error('Offline EHS omitted factory audio, microphone takes or project identity');
  await page.locator('[data-view="arrange"]').click();await page.locator('#play').click();await page.waitForTimeout(2500);
  const arrangementPcm=await page.evaluate(()=>{const tap=[...(globalThis.__ehsOfflineTaps||[])].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running')?.tap,pcm=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(pcm);return Math.sqrt(pcm.reduce((sum,value)=>sum+value*value,0)/pcm.length)});
  if(arrangementPcm<.01)throw new Error('Offline Arrangement playback is silent');await page.locator('#stop').click();await page.locator('#stop').click();
  await page.locator('[data-view="export"]').click();
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#exportStart').click()]);
  const {readFile}=await import('node:fs/promises'),bytes=await readFile(await download.path()),metrics=await page.evaluate(async base64=>{const file=Uint8Array.from(atob(base64),character=>character.charCodeAt(0)),audio=await new OfflineAudioContext(2,1,48000).decodeAudioData(file.buffer),data=audio.getChannelData(0);let square=0,peak=0;for(const value of data){square+=value*value;peak=Math.max(peak,Math.abs(value))}return{duration:audio.duration,sampleRate:audio.sampleRate,channels:audio.numberOfChannels,rms:Math.sqrt(square/data.length),peak}},bytes.toString('base64'));
  if(metrics.rms<.001||metrics.peak>=1||metrics.duration<1)throw new Error(`Offline WAV export was silent, clipped or too short: ${JSON.stringify(metrics)}.`);
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await cdp.detach();
  const evidence={package:'E offline mixed-source shell/factory/user/microphone/Loop/Arrangement/project/archive/WAV',build:first.build,fixtureRevision:version.testFixtureRevision,serviceWorkerVersion:swVersion,offline:true,serverStopped:true,freshOffline,offlineProcessing,offlineSmart,first:{projectId:first.projectId,tracks:first.trackIds.length,assetIds:first.assetIds,loopAcceptance:first.result},restored,factory,arrangementPcm,offlineArchive:{bytes:portableBytes.length,assets:portable.assetFiles.size,factoryEmbedded:true,recordedPcmEmbedded:true},liveMasterPcm:live,download:{name:download.suggestedFilename(),bytes:bytes.length,...metrics}};
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});await writeFile(join(root,artifactDirectory,'qa03-offline.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
 }else if(mode==='safety'){
  const result=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.runPendingLoopFinishSafety()));
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});await writeFile(join(root,artifactDirectory,'qa03-pending-finish-safety.json'),JSON.stringify({build:version.buildId,fixtureRevision:version.testFixtureRevision,result},null,2));console.log(JSON.stringify({build:version.buildId,result}));
 }else if(mode==='tempo'){
  const result=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.runFirstFreeLoopTempoAcceptance()));
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});await writeFile(join(root,artifactDirectory,'qa03-first-loop-tempo.json'),JSON.stringify({build:version.buildId,fixtureRevision:version.testFixtureRevision,result},null,2));console.log(JSON.stringify({build:version.buildId,result}));
 }else if(mode==='backing'){
  const result=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.runLoopBackingClosure()));
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});await writeFile(join(root,artifactDirectory,'qa03-backing.json'),JSON.stringify({build:version.buildId,fixtureRevision:version.testFixtureRevision,result},null,2));console.log(JSON.stringify({build:version.buildId,result}));
 }else if(mode==='dry'){
  const result=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.runDryCaptureClosure()));
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});
  await writeFile(join(root,artifactDirectory,'qa03-dry-capture.json'),JSON.stringify({build:version.buildId,fixtureRevision:version.testFixtureRevision,result},null,2));console.log(JSON.stringify({build:version.buildId,result}));
 }else if(mode==='closure'){
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});
  const composition=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.createFourSourceClosure({composeOnly:true})));
  const {verifyLoopOnlyUiIsolation}=await import('../tests/functional-closure-host.js');
  const uiIsolationBefore=await verifyLoopOnlyUiIsolation(page);
  const isolationReference=await page.evaluate(()=>import('/tests/workspace-portable-browser.js').then(module=>module.inspectWorkspacePcm()));
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  const uiIsolationAfter=await verifyLoopOnlyUiIsolation(page);
  const isolationAfterReload=await page.evaluate(reference=>import('/tests/workspace-portable-browser.js').then(module=>module.inspectWorkspacePcm(reference)),isolationReference);
  if(isolationAfterReload.rms>1e-8)throw new Error('Loop-only audio leaked after reload.');
  const rangeIsolationBefore=await verifyLoopOnlyUiIsolation(page,{rangeOnly:true});
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  const rangeIsolationAfter=await verifyLoopOnlyUiIsolation(page,{rangeOnly:true});
  await page.locator('[data-view="loop"]').click();
  const result={...composition,...await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.finishFourSourceTransfer()))};
  const reference=await page.evaluate(()=>import('/tests/workspace-portable-browser.js').then(module=>module.inspectWorkspacePcm()));
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
  const rawSources=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(async module=>(await module.readClosureAudio({render:false})).assets));
  if(await page.locator('.project-menu').getAttribute('open')===null)await page.locator('.project-menu>summary').click();
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#saveEhs').click()]);
  const archivePath=await download.path();
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  const reloaded=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
  if(JSON.stringify(before.tracks)!==JSON.stringify(reloaded.tracks)||JSON.stringify(before.loopStudio)!==JSON.stringify(reloaded.loopStudio))throw new Error('Mixed-source project changed after reload.');
  const reloadedPcm=await page.evaluate(reference=>import('/tests/workspace-portable-browser.js').then(module=>module.inspectWorkspacePcm(reference)),reference);
  await page.locator('[data-view="loop"]').click();await page.screenshot({path:join(root,artifactDirectory,'qa03-four-source-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:join(root,artifactDirectory,'qa03-four-source-mobile.png'),fullPage:true});
  await page.goto(cleanOrigin);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  if(await page.evaluate(()=>localStorage.getItem('pulse-project')!==null))throw new Error('Restoration origin was not empty');
  await page.locator('#importEhs').setInputFiles(archivePath);
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.id===id,before.id,{timeout:30000});
  const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
  if(JSON.stringify(before.tracks)!==JSON.stringify(restored.tracks)||JSON.stringify(before.loopStudio)!==JSON.stringify(restored.loopStudio))throw new Error('Portable mixed-source metadata differs.');
  const restoredPcm=await page.evaluate(reference=>import('/tests/workspace-portable-browser.js').then(module=>module.inspectWorkspacePcm(reference)),reference);
  const restoredRawSources=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(async module=>(await module.readClosureAudio({render:false})).assets));
  if(JSON.stringify(rawSources)!==JSON.stringify(restoredRawSources))throw new Error('Portable source file SHA-256 values differ.');
  const takeRemoval=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.verifyReloadedTakeRemoval()));
  const evidence={build:version.buildId,fixtureRevision:version.testFixtureRevision,result,uiIsolationBefore,uiIsolationAfter,rangeIsolationBefore,rangeIsolationAfter,isolationAfterReload,reloadedPcm,restoredPcm,rawSources,sourceBytesIdentical:true,takeRemoval,archive:download.suggestedFilename(),metadataIdentical:true};
  await writeFile(join(root,artifactDirectory,'qa03-four-source.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
 }else if(mode==='transport'){
  const result=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.runTransportClosure()));
  const {mkdir,writeFile}=await import('node:fs/promises');await mkdir(join(root,artifactDirectory),{recursive:true});await writeFile(join(root,artifactDirectory,'qa03-transport.json'),JSON.stringify({build:version.buildId,fixtureRevision:version.testFixtureRevision,result},null,2));
  console.log(JSON.stringify({package:'C actual twelve-bar Loop transport acceptance',build:version.buildId,fixtureRevision:version.testFixtureRevision,result}));
 }else if(mode==='nav'){
  const {runMobileNavigationPickerAcceptance}=await import('../tests/mobile-production-browser.js');
  const result=await runMobileNavigationPickerAcceptance(page);
  console.log(JSON.stringify({package:'D mobile workspace picker dismissal diagnostic',build:version.buildId,fixtureRevision:version.testFixtureRevision,result}));
 }else if(mode==='audit'){
  const {mkdir}=await import('node:fs/promises'),result=await page.evaluate(()=>import('/tests/live-looping-browser.js').then(module=>module.createLoopStudioBeforeAuditProject()));await mkdir(join(root,artifactDirectory),{recursive:true});
  await page.setViewportSize({width:1280,height:900});await page.screenshot({path:join(root,artifactDirectory,'qa03-professional-loop-after-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);await page.screenshot({path:join(root,artifactDirectory,'qa03-professional-loop-after-mobile.png'),fullPage:true});
  const viewports=[];for(const {width,height}of [{width:320,height:740},{width:360,height:800},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:900},{width:844,height:390}]){await page.setViewportSize({width,height});await page.waitForTimeout(100);const metrics=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,mainWidth:document.querySelector('#main')?.scrollWidth||0,cardWidth:document.querySelector('.loop-card')?.scrollWidth||0,viewport:innerWidth}));if(metrics.documentWidth>width+1||metrics.bodyWidth>width+1)throw new Error(`Loop Studio horizontal overflow at ${width}x${height}: ${JSON.stringify(metrics)}.`);viewports.push({width,height,...metrics})}
  console.log(JSON.stringify({package:'QA-03 Loop Studio populated-project final UX audit',build:version.buildId,fixtureRevision:version.testFixtureRevision,result,viewports,desktopScreenshot:'artifacts/qa03-professional-loop-after-desktop.png',mobileScreenshot:'artifacts/qa03-professional-loop-after-mobile.png'}));
 }else if(mode==='connected'){
  const {runMobileProductionAcceptance}=await import('../tests/mobile-production-browser.js');
  const result=await runMobileProductionAcceptance(page,{cleanOrigin,onStage:stage=>console.log(JSON.stringify({stage}))});
  console.log(JSON.stringify({result}));
 }else throw new Error(`Unknown acceptance mode: ${mode}`);
}catch(error){if(context){try{const page=context.pages()[0],path=join(root,artifactDirectory,`qa03-${mode}-failure.png`);await page?.screenshot({path,fullPage:true,timeout:10000});const dialogTrace=await page?.evaluate(()=>globalThis.__ehsMobileDialogOpenTrace||[]);console.error(JSON.stringify({failureScreenshot:path,mobileDialogOpenTrace:dialogTrace}))}catch{}}console.error(error.stack||error);process.exitCode=1}
finally{
 clearTimeout(watchdog);
 if(context)await context.close().catch(()=>{});
 for(const server of servers){server.child.kill();await new Promise(resolve=>{if(server.child.exitCode!==null)return resolve();server.child.once('exit',resolve);setTimeout(resolve,1500)})}
 if(profile){const temp=resolve(tmpdir()),target=resolve(profile),prefix=temp.endsWith(sep)?temp:temp+sep;if(!target.startsWith(prefix)||!target.includes('ehs-qa03-connected-'))throw new Error(`Refusing to remove unexpected test profile ${target}`);await rm(target,{recursive:true,force:true})}
}
