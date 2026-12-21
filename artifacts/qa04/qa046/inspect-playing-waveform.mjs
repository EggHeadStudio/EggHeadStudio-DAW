// Additional visual/float-WAV review; uses the existing built acceptance server.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdtemp,realpath,rm,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,sep,basename,relative} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const root=resolve('.'),directory=resolve(process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/qa046/supplemental-playing'),galleryOnly=process.argv.includes('--gallery-only');
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
if(!bin)throw Error('Run through npm.cmd exec --yes --package=playwright -- node artifacts/qa04/qa046/inspect-final-browser.mjs');
const {chromium}=createRequire(resolve(bin,'..','playwright','package.json'))('playwright');
const evidence={fixtureSha256:createHash('sha256').update(await readFile(new URL(import.meta.url))).digest('hex'),checks:[],errors:[]};
await mkdir(directory,{recursive:true});let server,context,profile;
const check=(ok,message)=>{if(!ok)throw Error(message)};
try{
 let origin;
 if(!galleryOnly){
  server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',join(root,'dist'),'--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
  const ready=await new Promise((resolve,reject)=>{let output='';const timer=setTimeout(()=>reject(Error('Server startup timeout')),15000);server.stdout.on('data',data=>{output+=data;const match=output.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(match){clearTimeout(timer);resolve({port:match[1],identity:JSON.parse(match[2])})}});server.once('error',reject)});origin=`http://127.0.0.1:${ready.port}`;evidence.identity=ready.identity;
 }
 profile=await mkdtemp(join(tmpdir(),'ehs-qa046-review-'));
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.EHS_EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,acceptDownloads:true,viewport:{width:1280,height:900}});
 const page=context.pages()[0];page.setDefaultTimeout(30000);page.on('pageerror',error=>evidence.errors.push(error.stack));
 if(galleryOnly){
  await page.goto(pathToFileURL(join(directory,'visual-review.html')).href);
  const options=await page.locator('#caseSelect option').evaluateAll(options=>options.map(option=>option.value));
  for(const value of options){await page.locator('#caseSelect').selectOption(value);await page.waitForFunction(()=>[...document.querySelectorAll('img')].every(image=>image.complete&&image.naturalWidth>0));evidence.checks.push({case:value,imagesLoaded:true})}
  check(!evidence.errors.length,'Gallery errors');await writeFile(join(directory,'gallery-check.json'),JSON.stringify(evidence,null,2));
 }else{
  await page.goto(origin);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  const version=await page.locator('meta[name="ehs-build"]').getAttribute('content');check(version===evidence.identity.buildId,'Wrong loaded build');
  await page.evaluate(async()=>{
   const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,{AudioEngine}=await import(base+'audio.js'),render=AudioEngine.prototype.render;
   globalThis.__finalWaveReview={};const play=AudioEngine.prototype.play;AudioEngine.prototype.play=async function(...args){__finalWaveReview.engine=this;return play.apply(this,args)};AudioEngine.prototype.render=async function(...args){const result=await render.apply(this,args);__finalWaveReview.last=result;return result};
   document.addEventListener('ehs-master-waveform-ready',event=>{if(__finalWaveReview.last)__finalWaveReview.ready={buffer:__finalWaveReview.last,peaks:event.detail.peaks,detail:event.detail,at:performance.now()}});
  });
  const archivePath=join(root,'artifacts/qa04/qa046',process.env.EHS_QA_MAIN_RUN||'final6','intelligent-production/production.ehs');
  evidence.inputArchive={path:relative(root,archivePath),sha256:createHash('sha256').update(await readFile(archivePath)).digest('hex')};
  await page.locator('#importEhs').setInputFiles(archivePath);
  await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Portable project opened'));
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
  await page.waitForFunction(()=>__finalWaveReview.ready&&document.querySelector('#masterOutputWaveform')?.dataset.stale==='false'&&document.querySelector('#masterWaveformStatus')?.textContent.startsWith('Final output'));
  const expand=page.getByRole('button',{name:'Expand Master waveform lane',exact:true});if(await expand.count())await expand.click();
  await page.locator('.master-track-label .track-select').click();
  const volume=page.locator('#masterVolume');await volume.scrollIntoViewIfNeeded();check(await volume.isVisible(),'Master volume is not visible');
  if(!await page.locator('#loop').evaluate(element=>element.classList.contains('active')))await page.locator('#loop').click();
  await page.locator('#play').click();
  await page.evaluate(async()=>{const engine=__finalWaveReview.engine,ctx=engine.ctx,base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`;await ctx.audioWorklet.addModule(base+'recording-processor.js');const track=JSON.parse(localStorage.getItem('pulse-project')).tracks.find(t=>t.name.startsWith('Audio Sample')),input=engine.trackNodes.get(track.id).input,node=new AudioWorkletNode(ctx,'ehs-recording-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]}),silent=ctx.createGain();silent.gain.value=0;input.connect(node).connect(silent).connect(ctx.destination);const tap=__finalWaveReview.tap={input,node,silent,chunks:[],done:false,rate:ctx.sampleRate,immediateStops:0};for(const source of engine.sources)if(engine.sourceTrackIds.get(source)===track.id){const stop=source.stop.bind(source);source.stop=(...args)=>{if(!args.length||args[0]<=ctx.currentTime)tap.immediateStops++;return stop(...args)}}node.port.onmessage=({data})=>{if(data.type==='pcm')tap.chunks.push(data.data);if(data.type==='finished')tap.done=true};node.port.postMessage({type:'start',startFrame:Math.ceil((ctx.currentTime+.03)*ctx.sampleRate),maxFrames:ctx.sampleRate*7});__finalWaveReview.editAt=performance.now()});
  const bounds=await volume.boundingBox();check(bounds&&bounds.width>20,'Visible Master fader has no usable bounds');
  const range=await volume.evaluate(input=>({min:Number(input.min),max:Number(input.max)})),target=.8;
  await volume.click({position:{x:10+(bounds.width-20)*(target-range.min)/(range.max-range.min),y:bounds.height/2}});
  // Native range thumbs have browser-specific inset geometry. Commit the precise
  // value with ordinary arrow keys after the visible pointer action.
  const pointerValue=Number(await volume.inputValue()),step=Number(await volume.getAttribute('step'))||.01;
  check(Math.abs(pointerValue-target)<.1,'Pointer did not reach the intended Master fader region');
  for(let i=0;i<Math.round(Math.abs(pointerValue-target)/step);i++)await volume.press(pointerValue>target?'ArrowLeft':'ArrowRight');
  const committed=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')).masterSettings.volume);check(Math.abs(committed-target)<.011,`Visible Master fader did not commit target: ${committed}`);
  await page.waitForFunction(volume=>{const state=__finalWaveReview.ready;return state?.at>__finalWaveReview.editAt&&state.detail.duringPlayback&&JSON.parse(state.detail.revision).masterSettings.volume===volume},committed,{timeout:90000});
  const update=await page.evaluate(()=>({editAt:__finalWaveReview.editAt,readyAt:__finalWaveReview.ready.at,elapsedMs:__finalWaveReview.ready.at-__finalWaveReview.editAt,renderMilliseconds:__finalWaveReview.ready.detail.renderMilliseconds,duringPlayback:__finalWaveReview.ready.detail.duringPlayback,revisionMasterSettings:JSON.parse(__finalWaveReview.ready.detail.revision).masterSettings,playing:__finalWaveReview.engine.playing}));check(update.playing,'Master render stopped playback');
  await page.waitForFunction(()=>__finalWaveReview.tap.chunks.reduce((sum,c)=>sum+c.length,0)>__finalWaveReview.tap.rate*5.2);
  await page.evaluate(()=>__finalWaveReview.tap.node.port.postMessage({type:'stop',stopFrame:Math.ceil((__finalWaveReview.engine.ctx.currentTime+.03)*__finalWaveReview.engine.ctx.sampleRate)}));await page.waitForFunction(()=>__finalWaveReview.tap.done);
  const continuity=await page.evaluate(()=>{const tap=__finalWaveReview.tap,pcm=Float32Array.from(tap.chunks.flatMap(c=>Array.from(c))),lag=Math.round(tap.rate*3.5);let max=0,square=0,energy=0,count=0;for(let i=Math.round(tap.rate*.5);i+lag<pcm.length;i++){const error=pcm[i]-pcm[i+lag];max=Math.max(max,Math.abs(error));square+=error*error;energy+=pcm[i]*pcm[i];count++}tap.input.disconnect(tap.node);tap.node.disconnect();tap.silent.disconnect();return{frames:pcm.length,sampleRate:tap.rate,lagFrames:lag,count,maximumError:max,rmsError:Math.sqrt(square/count),rms:Math.sqrt(energy/count),immediateStops:tap.immediateStops,scope:'Actual Audio Sample track input PCM during committed Master gain edit and background render'}});check(continuity.count>0&&continuity.rms>.001&&continuity.maximumError<=1e-4&&continuity.immediateStops===0,'Actual keeper PCM discontinuity during Master render');
  evidence.liveWaveform={committedMasterVolume:committed,...update,continuity};await page.locator('#stop').click();await page.waitForFunction(()=>document.querySelector('#masterOutputWaveform')?.dataset.stale==='false');
  for(const [width,height,label]of [[1280,900,'desktop'],[390,844,'mobile']]){
   await page.setViewportSize({width,height});await page.locator('.master-track-row').evaluate(element=>element.scrollIntoView({block:'end',inline:'nearest'}));await page.waitForTimeout(100);
   await page.screenshot({path:join(directory,`master-ready-${label}.png`)});
  }
  await page.setViewportSize({width:1280,height:900});await page.locator('nav [data-view="export"]').click();
  const reveal=async locator=>{const closed=locator.locator('xpath=ancestor::details[not(@open)][last()]');while(await closed.count())await closed.locator(':scope>summary').click()};
  await page.locator('#exportMode').selectOption('advanced');
  for(const [selector,value]of [['#exportFormat','wav'],['#exportRate','44100'],['#exportQuality','32'],['#exportChannels','2']]){const input=page.locator(selector);await reveal(input);await input.selectOption(value)}
  const download=page.waitForEvent('download');await page.locator('#exportStart').click();const file=await download,bytes=await readFile(await file.path());
  evidence.floatWav=await page.evaluate(async base64=>{
   const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),buffer=await new OfflineAudioContext(2,1,44100).decodeAudioData(bytes.buffer),reference=__finalWaveReview.ready.buffer;
   if(buffer.length!==reference.length||buffer.sampleRate!==reference.sampleRate)throw Error('Export frame/rate mismatch');let maximumError=0,square=0;
   for(let channel=0;channel<2;channel++)for(let frame=0;frame<buffer.length;frame++){const difference=buffer.getChannelData(channel)[frame]-reference.getChannelData(channel)[frame];maximumError=Math.max(maximumError,Math.abs(difference));square+=difference*difference}
   const {createMasterWaveformPeaks}=await import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/master-waveform.js`),peaks=createMasterWaveformPeaks(buffer),displayed=__finalWaveReview.ready.peaks;let envelopeMaximumError=0;
   for(let channel=0;channel<2;channel++)for(const key of ['minimum','maximum'])for(let bin=0;bin<peaks.channels[channel][key].length;bin++)envelopeMaximumError=Math.max(envelopeMaximumError,Math.abs(peaks.channels[channel][key][bin]-displayed.channels[channel][key][bin]));
   return{frames:buffer.length,sampleRate:buffer.sampleRate,channels:2,maximumError,rmsError:Math.sqrt(square/(buffer.length*2)),envelopeMaximumError,bins:peaks.channels[0].minimum.length};
  },bytes.toString('base64'));
  check(evidence.floatWav.maximumError<=1e-4&&evidence.floatWav.rmsError<=1e-6&&evidence.floatWav.envelopeMaximumError<=1e-4,'Float WAV differs from actual Master render/envelope');
  check(!evidence.errors.length,'Review browser errors');evidence.checks.push({floatExportThroughUi:true,masterReadyDesktopMobile:true,sameAuthoredProjectTracks:before.tracks.length});await writeFile(join(directory,'master-float-review.json'),JSON.stringify(evidence,null,2));
 }
 console.log(JSON.stringify(evidence));
}catch(error){evidence.failure=error.stack;await writeFile(join(directory,galleryOnly?'gallery-failure.json':'master-float-failure.json'),JSON.stringify(evidence,null,2));throw error}
finally{
 await context?.close();if(server){server.kill();await new Promise(resolve=>{if(server.exitCode!==null)return resolve();server.once('exit',resolve);setTimeout(resolve,1500)})}
 if(profile){const target=await realpath(profile),base=(await realpath(tmpdir()))+sep;if(!target.startsWith(base)||!basename(target).startsWith('ehs-qa046-review-'))throw Error('Unexpected review profile path');await rm(target,{recursive:true,force:true,maxRetries:3})}
}
