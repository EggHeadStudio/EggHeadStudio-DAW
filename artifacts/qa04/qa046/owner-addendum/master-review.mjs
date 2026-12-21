// Additional visual/float-WAV review; uses the existing built acceptance server.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdtemp,realpath,rm,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,sep,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const root=resolve('.'),directory=resolve(process.env.EHS_OWNER_REVIEW_DIR||'artifacts/qa04/qa046/owner-addendum/master-final'),galleryOnly=process.argv.includes('--gallery-only');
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
 const page=context.pages()[0];page.setDefaultTimeout(30000);page.on('pageerror',error=>evidence.errors.push(error.stack));evidence.httpErrors=[];page.on('response',r=>{if(r.status()>=400)evidence.httpErrors.push({url:r.url(),status:r.status()})});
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
   globalThis.__finalWaveReview={};AudioEngine.prototype.render=async function(...args){if(__finalWaveReview.failNext||__finalWaveReview.failAlways){__finalWaveReview.failNext=false;throw new Error('Owner acceptance injected offline renderer failure')}const result=await render.apply(this,args);__finalWaveReview.last=result;return result};
   document.addEventListener('ehs-master-waveform-ready',event=>{if(__finalWaveReview.last)__finalWaveReview.ready={buffer:__finalWaveReview.last,peaks:event.detail.peaks}});
  });
  await page.locator('#importEhs').setInputFiles(join(root,'artifacts/qa04/qa046/final8/intelligent-production/production.ehs'));
  await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Portable project opened'));
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
  await page.waitForFunction(()=>__finalWaveReview.ready&&document.querySelector('#masterOutputWaveform')?.dataset.stale==='false'&&document.querySelector('#masterWaveformStatus')?.textContent.startsWith('Final output'));
  for(const [width,height,label]of [[1280,900,'desktop'],[390,844,'mobile']]){
   await page.setViewportSize({width,height});await page.locator('.master-track-row').evaluate(element=>element.scrollIntoView({block:'end',inline:'nearest'}));await page.waitForTimeout(100);
   await page.screenshot({path:join(directory,`master-ready-${label}.png`)});
  }
  await page.setViewportSize({width:1280,height:900});
  const pixels=()=>page.locator('#masterOutputWaveform').evaluate(c=>{const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;for(let i=3;i<data.length;i+=4)if(data[i])count++;return{width:c.width,height:c.height,nontransparentPixels:count}});
  evidence.beforeFailurePixels=await pixels();check(evidence.beforeFailurePixels.nontransparentPixels>100,'No actual waveform pixels');
  await page.evaluate(()=>{__finalWaveReview.failAlways=true;__finalWaveReview.previous=__finalWaveReview.ready;__finalWaveReview.failureAt=performance.now()});
  const gain=page.locator('#masterVolume'),closed=gain.locator('xpath=ancestor::details[not(@open)][last()]');while(await closed.count())await closed.locator(':scope>summary').click();await gain.scrollIntoViewIfNeeded();const bounds=await gain.boundingBox();await gain.click({position:{x:bounds.width*.5,y:bounds.height/2}});
  await page.waitForFunction(()=>document.querySelector('#masterWaveformRetry')?.hidden===false);
  evidence.failedPixels=await pixels();check(evidence.failedPixels.nontransparentPixels>100,'Failure removed previous valid waveform');
  await page.locator('.master-track-row').scrollIntoViewIfNeeded();await page.screenshot({path:join(directory,'master-injected-failure.png')});
  const diagnosticsDownload=page.waitForEvent('download');await page.locator('#masterWaveformDiagnostics').click();const diagnosticsFile=await diagnosticsDownload;const diagnostics=JSON.parse(await readFile(await diagnosticsFile.path(),'utf8'));check(diagnostics.at(-1).error.message.includes('injected'),'No retained renderer diagnostic');await writeFile(join(directory,'injected-diagnostics.json'),JSON.stringify(diagnostics,null,2));
  await page.waitForTimeout(600);await page.waitForFunction(()=>document.querySelector('#masterWaveformRetry')?.hidden===false);await page.evaluate(()=>__finalWaveReview.failAlways=false);const retryAt=Date.now();await page.locator('#masterWaveformRetry').click();await page.waitForFunction(()=>__finalWaveReview.ready!==__finalWaveReview.previous&&document.querySelector('#masterOutputWaveform')?.dataset.stale==='false');
  evidence.recovery={retryMilliseconds:Date.now()-retryAt,pixels:await pixels(),diagnosticBuild:diagnostics.at(-1).build};check(evidence.recovery.pixels.nontransparentPixels>100,'Retry did not draw waveform');
  await page.screenshot({path:join(directory,'master-retry-recovered.png')});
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
