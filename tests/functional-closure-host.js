// Actual production UI isolation paths; every observation keeps the original DSP.
export async function verifyLoopOnlyUiIsolation(page,{rangeOnly=false}={}){
 const check=(condition,message)=>{if(!condition)throw new Error(message)};
 const live=async()=>{
  await page.waitForFunction(()=>globalThis.__ehsAudioAnalyzers?.some(item=>item.context instanceof AudioContext&&item.context.state==='running'),null,{timeout:10000});
  return page.evaluate(()=>{const tap=[...globalThis.__ehsAudioAnalyzers].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running').analyser;const data=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))});
 };
 const outputs=[];
 const exported=async format=>{
  await page.locator('#exportFormat').selectOption(format);
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#exportStart').click()]);
  const bytes=await(await import('node:fs/promises')).readFile(await download.path());
  const pcm=await page.evaluate(async base64=>{const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),buffer=await new OfflineAudioContext(2,1,48000).decodeAudioData(bytes.buffer);let square=0,peak=0;for(let channel=0;channel<buffer.numberOfChannels;channel++)for(const value of buffer.getChannelData(channel)){square+=value*value;peak=Math.max(peak,Math.abs(value))}return{rms:Math.sqrt(square/(buffer.length*buffer.numberOfChannels)),peak,seconds:buffer.duration}},bytes.toString('base64'));
  check(pcm.rms<1e-6&&pcm.peak<1e-5,`Loop-only ${format} export leaked PCM: ${JSON.stringify(pcm)}`);outputs.push({format,...pcm});
 };
 await page.locator('[data-view="arrange"]').click();
 if(!rangeOnly){
  await page.evaluate(async()=>{
   const build=document.querySelector('meta[name="ehs-build"]').content,{AudioEngine}=await import(`/assets/${build}/src/audio.js`),render=AudioEngine.prototype.render;
   globalThis.__isolationRender=[];
   AudioEngine.prototype.render=async function(project,...args){const result=await render.call(this,project,...args);if(!project.loopStudioPlayback&&project.tracks.length===4){let peak=0;for(let ch=0;ch<result.numberOfChannels;ch++)for(const value of result.getChannelData(ch))peak=Math.max(peak,Math.abs(value));globalThis.__isolationRender.push({peak,frames:result.length})}return result};
   // A production name edit requests a fresh final-output waveform render.
   const name=document.querySelector('#projectName');name.value+=' ';name.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.querySelector('#masterWaveformStatus')?.textContent==='Empty Arrangement'||globalThis.__isolationRender.length&&document.querySelector('#masterWaveformStatus')?.textContent.startsWith('Final output'),null,{timeout:30000});
  const waveform=await page.evaluate(async()=>{if(document.querySelector('#masterWaveformStatus')?.textContent==='Empty Arrangement'){const {render}=await import('/tests/functional-closure-browser.js').then(module=>module.readClosureAudio());let peak=0;for(const channel of render.channels)for(const value of channel)peak=Math.max(peak,Math.abs(value));return{peak,frames:render.frames,explicitEmpty:true,actualSharedRenderer:true}}return globalThis.__isolationRender.at(-1)});check(waveform.peak<1e-8,'Loop-only content leaked into the actual Master waveform renderer');
  await page.locator('#play').click();await page.waitForTimeout(350);const arrangementPeak=await live();check(arrangementPeak<1e-6,'Loop-only content leaked into ordinary Arrangement playback');await page.locator('#stop').click();await page.locator('#stop').click();
  await page.evaluate(async()=>{
   window.confirm=()=>true;const build=document.querySelector('meta[name="ehs-build"]').content,{RecordingCapture}=await import(`/assets/${build}/src/recording-capture.js`),begin=RecordingCapture.prototype.begin;
   RecordingCapture.prototype.begin=function(...args){globalThis.__isolationCapture=this;return begin.apply(this,args)};
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{const context=[...globalThis.__ehsAudioAnalyzers].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running').context,destination=context.createMediaStreamDestination(),oscillator=context.createOscillator(),gain=context.createGain();oscillator.frequency.value=523.25;gain.gain.value=.18;oscillator.connect(gain).connect(destination);oscillator.start();globalThis.__isolationSource=oscillator;return destination.stream}});
  });
  await page.locator('[data-view="recording"]').click();await page.locator('#recordingArm').check();await page.locator('#recordingCountIn').selectOption('0');
  await page.locator('.recording-advanced>summary').click();
  await page.locator('#recordingMonitor').uncheck();await page.locator('#recordingMetronome').uncheck();await page.locator('#studioRecord').click();
  await page.waitForFunction(()=>globalThis.__isolationCapture?.frames>8192);const backingPeak=await live();check(backingPeak<1e-6,'Loop-only content leaked into Recording Studio backing');await page.locator('#studioCancel').click();
  await page.evaluate(()=>{globalThis.__isolationSource.stop();globalThis.__isolationSource.disconnect()});
  await page.waitForFunction(()=>document.querySelector('.recording-studio')?.dataset.recordingState==='idle');
  await page.locator('[data-view="export"]').click();await exported('wav');await exported('mp3');
  await page.locator('#exportFormat').selectOption('wav');
  return{waveform,arrangementPeak,backingPeak,outputs,thresholds:{renderPeak:1e-8,livePeak:1e-6,exportRms:1e-6,exportPeak:1e-5}};
 }
 await page.locator('.master-track-label .track-select').click();
 await page.locator('#masterRangeStart').fill('.25');await page.locator('#masterRangeStart').press('Tab');await page.locator('#masterRangeEnd').fill('4.25');await page.locator('#masterRangeEnd').press('Tab');
 await page.locator('[data-view="export"]').click();await exported('wav');return{masterRange:true,outputs};
}
