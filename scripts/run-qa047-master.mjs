import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile,access} from 'node:fs/promises';
import {resolve,join,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';

const root=resolve('.'),label=process.env.EHS_QA047_LABEL||`master-${Date.now()}`,directory=join(root,'artifacts/qa04/qa047',label);
await mkdir(directory,{recursive:true});
try{await access(join(directory,'evidence.json'));throw Error('Use a new label; prior acceptance is immutable.')}catch(e){if(e.code!=='ENOENT')throw e}
const bin=process.env.PATH.split(';').find(p=>p.includes(`${sep}_npx${sep}`)&&p.endsWith(`${sep}node_modules${sep}.bin`));
const require=createRequire(process.env.EHS_PLAYWRIGHT_PACKAGE||resolve(bin||'', '..','playwright','package.json'));
const playwright=require('playwright'),kind=process.env.EHS_QA_BROWSER||'firefox';
const fixture=resolve(process.env.EHS_QA_EHS||'artifacts/qa04/qa046/owner-final5/intelligent-production/production.ehs');
const fixtureProject=JSON.parse(strFromU8(unzipSync(await readFile(fixture))['project.json']));
const evidence={engine:kind,fixture:fixture.split(/[\\/]/).at(-1),fixtureSha256:createHash('sha256').update(await readFile(fixture)).digest('hex'),errors:[],console:[],states:[],checks:[]};
let server,browser,context;
const watchdog=setTimeout(()=>{console.error('Master acceptance exceeded 480 seconds');process.exit(1)},480000);
const check=(condition,message)=>{if(!condition)throw Error(message)};
try{
 let origin=process.env.EHS_QA047_URL;
 if(!origin){server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',resolve(process.env.EHS_QA_DIST||'dist'),'--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});origin=await new Promise((res,rej)=>{let text='';server.stdout.on('data',d=>{text+=d;const m=text.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(m){evidence.server=JSON.parse(m[2]);res(`http://127.0.0.1:${m[1]}/`)}});server.on('error',rej)})}
 browser=await playwright[kind].launch(kind==='chromium'?{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}:{headless:true,firefoxUserPrefs:{'media.autoplay.default':0}});
 evidence.browserVersion=browser.version();context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(45000);
 page.on('pageerror',e=>evidence.errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')evidence.console.push(m.text())});
 const ready=async()=>{await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'))};
 const install=()=>page.evaluate(async()=>{
  const v=document.querySelector('meta[name="ehs-build"]').content,{AudioEngine}=await import(`./assets/${v}/src/audio.js`);window.__renderOriginal=AudioEngine.prototype.render;window.__jobs=0;window.__readyCount=0;
  AudioEngine.prototype.render=async function(p,b,o){__jobs++;try{const output=await __renderOriginal.call(this,p,b,o);window.__renderLast={output,project:structuredClone(p),buffers:new Map(b),masterSettings:{...this.masterSettings}};return output}finally{__jobs--}};
  document.addEventListener('ehs-master-waveform-ready',e=>{window.__visibleMaster={...__renderLast,peaks:e.detail.peaks};window.__readyCount++});
 });
 await page.goto(origin+'?qa047='+Date.now());await ready();await install();
 const snapshot=async(label)=>{
  await page.waitForFunction(()=>document.querySelector('#masterOutputWaveform')?.dataset.stale==='false'&&document.querySelector('#masterOutputWaveform')?.width>0&&!window.__jobs&&window.__visibleMaster?.project.id===JSON.parse(localStorage.getItem('pulse-project')).id,null,{timeout:90000});
  const state=await page.evaluate(label=>{const c=document.querySelector('#masterOutputWaveform'),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nonzero=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])nonzero++;return{label,build:document.querySelector('meta[name="ehs-build"]').content,status:document.querySelector('#masterWaveformStatus').textContent,nonzero,width:c.width,height:c.height,readyCount:window.__readyCount||0,previewFrames:window.__visibleMaster?.output.length}},label);
  check(state.nonzero>0&&!/unavailable/.test(state.status),'Master pixels absent: '+JSON.stringify(state));check(await page.locator('#masterWaveformRetry,#masterWaveformDiagnostics').count()===0,'Maintenance buttons returned');evidence.states.push(state);await page.locator('.master-track-row').scrollIntoViewIfNeeded();await page.screenshot({path:join(directory,label+'.png')});console.log(JSON.stringify({masterStage:state}));return state;
 };
 // New empty project, actual AudioWorklet capture/storage, then Loop transfer.
 const projectMenu=page.locator('.project-menu');await projectMenu.locator('summary').click();await page.locator('#newProject').click();if(await page.locator('#newProjectDialog').isVisible())await page.locator('#discardAndNew').click();
 await page.locator('nav [data-view="loop"]').click();
 const reveal=async control=>{const closed=control.locator('xpath=ancestor::details[not(@open)][last()]');while(await closed.count())await closed.locator(':scope>summary').click()};
 await page.evaluate(async()=>{const v=document.querySelector('meta[name="ehs-build"]').content,{RecordingCapture}=await import(`./assets/${v}/src/recording-capture.js`);window.__qaCapture={streams:[],original:navigator.mediaDevices.getUserMedia};const begin=RecordingCapture.prototype.begin;RecordingCapture.prototype.begin=function(...args){__qaCapture.current=this;__qaCapture.start=args[0];return begin.apply(this,args)};navigator.mediaDevices.getUserMedia=async()=>{const context=new AudioContext(),destination=context.createMediaStreamDestination(),oscillator=context.createOscillator(),gain=context.createGain();oscillator.frequency.value=220+__qaCapture.streams.length*110;gain.gain.value=.08;oscillator.connect(gain).connect(destination);oscillator.start();await context.resume();__qaCapture.streams.push({context,oscillator});return destination.stream}});
 const count=page.locator('[data-loop-count-in]');await reveal(count);await count.selectOption('0');
 for(const bars of [1.13,2.08]){const add=page.locator('[data-loop-create="microphone"]');await reveal(add);await add.click();const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')).loopStudio.layers.at(-1).trackId),row=page.locator(`[data-loop-track="${id}"]`);if(await row.locator('[data-loop-capture-mode]').isHidden())await row.locator('[data-loop-inspect]').click();await row.locator('[data-loop-capture-mode]').selectOption('smart');await row.locator('[data-loop-mic-record]').click();await page.waitForFunction(()=>__qaCapture.current?.state==='recording');await page.waitForFunction(b=>__qaCapture.current.context.currentTime*__qaCapture.current.context.sampleRate>=__qaCapture.start+b*2*__qaCapture.current.context.sampleRate,bars);await row.locator('[data-loop-mic-finish]').click();await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(t=>t.id===id).clips.some(c=>c.loopStudio),id)}
 await page.locator('[data-loop-stop]').click();await page.locator('[data-loop-transfer-all]').click();await page.locator('nav [data-view="arrange"]').click();await snapshot('new-two-microphones-transferred');
 await page.evaluate(async()=>{navigator.mediaDevices.getUserMedia=__qaCapture.original;for(const {context,oscillator}of __qaCapture.streams){oscillator.stop();await context.close()}});
 const beforeImport=await page.evaluate(()=>__readyCount);page.once('dialog',dialog=>dialog.accept());await page.locator('#importEhs').setInputFiles(fixture);await page.waitForFunction(({before,id})=>window.__readyCount>before&&window.__visibleMaster?.project.id===id,{before:beforeImport,id:fixtureProject.id},{timeout:90000});await snapshot('ehs-restored');
 evidence.contents=await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem('pulse-project'));return{tracks:p.tracks.map(t=>({name:t.name,type:t.drumRack?'drums':t.sampler?'sampler':'audio',recordings:t.clips.filter(c=>c.recording).length,arrangementClips:t.clips.filter(c=>!c.loopStudio).length,effects:(t.fx?.effects||[]).filter(e=>e.enabled).map(e=>e.type)})),masterEffects:p.masterFx,mastering:p.mastering}});
 check(evidence.contents.tracks.some(t=>t.type==='sampler')&&evidence.contents.tracks.some(t=>t.type==='drums')&&evidence.contents.tracks.filter(t=>t.recordings>0).length>=2,'Restored fixture must contain both instruments and multiple microphone tracks');
 const pcm=async(label)=>{
  const result=await page.evaluate(async()=>{
   const v=document.querySelector('meta[name="ehs-build"]').content,{AudioEngine}=await import(`./assets/${v}/src/audio.js`),{encodeWavAsync}=await import(`./assets/${v}/src/export-dsp.js`),{createMasterWaveformPeaks}=await import(`./assets/${v}/src/master-waveform.js`),reference=__visibleMaster,newEngine=new AudioEngine();newEngine.masterSettings=reference.masterSettings;
   const output=await __renderOriginal.call(newEngine,reference.project,reference.buffers),channels=Array.from({length:output.numberOfChannels},(_,c)=>output.getChannelData(c));const bytes=await encodeWavAsync(channels,output.sampleRate,{bitDepth:32,dither:false});const decode=new AudioContext({sampleRate:44100});
   try{const wav=await decode.decodeAudioData(bytes);let max=0,sum=0,count=0,peakError=0;for(let c=0;c<wav.numberOfChannels;c++){const a=reference.output.getChannelData(c),b=wav.getChannelData(c);if(a.length!==b.length)throw Error('PCM lengths differ');for(let i=0;i<a.length;i++){const e=a[i]-b[i];max=Math.max(max,Math.abs(e));sum+=e*e;count++}}
    const peaks=createMasterWaveformPeaks(wav);for(let c=0;c<peaks.channels.length;c++)for(const key of ['minimum','maximum'])for(let i=0;i<peaks.channels[c][key].length;i++)peakError=Math.max(peakError,Math.abs(peaks.channels[c][key][i]-reference.peaks.channels[c][key][i]));
    return{maxError:max,rmsError:Math.sqrt(sum/count),peakError,frames:wav.length,channels:wav.numberOfChannels,sourceFrames:reference.output.length};
   }finally{await decode.close()}
  });
  check(result.maxError<=1e-4&&result.rmsError<=1e-6&&result.peakError<=1e-4,'PCM/peaks mismatch: '+JSON.stringify(result));evidence.checks.push({label,pcm:result});console.log(JSON.stringify({pcm:result}));
 };
 await pcm('restored-full-mix');
 const change=async(selector,key='ArrowLeft')=>{const before=await page.evaluate(()=>__readyCount);await page.locator(selector).first().focus();await page.keyboard.press(key);await page.keyboard.press('Tab');await page.waitForFunction(n=>__readyCount>n,before,{timeout:90000})};
 await change('#masterVolume');await snapshot('master-gain');
 const renderAction=async action=>{const before=await page.evaluate(()=>__readyCount);await action();await page.waitForFunction(n=>__readyCount>n,before,{timeout:90000})};
 await renderAction(()=>page.locator('#undoArrangement').click());await snapshot('master-gain-undo');await renderAction(()=>page.locator('#redoArrangement').click());await snapshot('master-gain-redo');
 await page.getByRole('button',{name:'Select Master track',exact:true}).click();await renderAction(()=>page.locator('#addTrackEffect').selectOption('saturation'));await snapshot('master-effect-added');await pcm('master-effect-mix');
 const canvasIdentity=()=>page.evaluate(async()=>{const c=document.querySelector('#masterOutputWaveform'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data,hash=await crypto.subtle.digest('SHA-256',data);let maximumAlpha=0;for(let i=3;i<data.length;i+=4)maximumAlpha=Math.max(maximumAlpha,data[i]);return{count:__readyCount,frames:__visibleMaster.output.length,width:c.width,height:c.height,maximumAlpha,rgbaSha256:Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')}});
 const range=page.locator('#masterRangeEnd');if(await range.count()){const before=await canvasIdentity();await range.fill('4');await range.press('Tab');await page.waitForTimeout(1000);const after=await canvasIdentity();check(before.frames===after.frames&&before.count===after.count,'Export range changed the complete render');check(before.rgbaSha256===after.rgbaSha256&&after.maximumAlpha>200,'Export range dimmed or changed the complete real waveform');evidence.checks.push({label:'range-independent',before,after})}
 await page.locator('nav [data-view="master"]').click();await page.locator('#masterPreset').selectOption('Electronic / EDM');await page.locator('nav [data-view="arrange"]').click();await snapshot('mastering-preset');await pcm('processed-mastering');
 await page.locator('#play').click();await change('#masterVolume');await snapshot('playing-edit');await page.locator('#stop').click();await snapshot('stopped');
 const initialWidth=1280;for(const width of [320,360,390,430,768,844,1280,1920]){await page.setViewportSize({width,height:width===844?390:900});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await snapshot('width-'+width)}await page.setViewportSize({width:initialWidth,height:900});
 const download=page.waitForEvent('download');const save=page.locator('#saveEhs');const menu=page.locator('.project-menu');if(!await save.isVisible())await menu.locator('summary').click();await save.click();const saved=await download;await saved.saveAs(join(directory,'restored-session.ehs'));evidence.checks.push({label:'ehs-export',name:saved.suggestedFilename()});
 await page.reload();await ready();await install();await snapshot('indexeddb-reloaded');
 await context.setOffline(true);await page.reload();await ready();await install();await snapshot('offline-reloaded');await context.setOffline(false);
 evidence.workspaceAudit=[];for(const view of ['arrange','loop','recording','sample','master','export']){await page.locator(`nav [data-view="${view}"]`).click();const text=await page.locator('#main').innerText();evidence.workspaceAudit.push({view,text});await page.screenshot({path:join(directory,'workspace-'+view+'.png')})}
 check(evidence.errors.length===0&&evidence.console.length===0,'Unexpected browser errors: '+JSON.stringify({errors:evidence.errors,console:evidence.console}));
 await context.close();context=await browser.newContext({viewport:{width:1280,height:900}});const clean=await context.newPage();await clean.goto(origin+'?clean='+Date.now());await clean.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 await clean.locator('#importEhs').setInputFiles(join(directory,'restored-session.ehs'));await clean.waitForFunction(()=>document.querySelector('#masterOutputWaveform')?.dataset.stale==='false'&&document.querySelector('#masterOutputWaveform')?.width>0,null,{timeout:90000});
 const cleanState=await clean.evaluate(()=>{const c=document.querySelector('#masterOutputWaveform'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<d.length;i+=4)if(d[i])pixels++;return{pixels,build:document.querySelector('meta[name="ehs-build"]').content,status:document.querySelector('#masterWaveformStatus').textContent}});check(cleanState.pixels>0&&!/unavailable/.test(cleanState.status),'Clean-origin portable project has no genuine waveform');evidence.checks.push({label:'clean-origin-ehs-restoration',...cleanState});await clean.screenshot({path:join(directory,'clean-origin-restored.png')});
 evidence.passed=true;await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2));
}catch(e){evidence.failure=e.stack;await writeFile(join(directory,'failure.json'),JSON.stringify(evidence,null,2));throw e}
finally{clearTimeout(watchdog);await context?.close();await browser?.close();server?.kill()}
