const observedCaptureResources=new WeakMap();
const observeCapture=capture=>observedCaptureResources.set(capture,{stream:capture.stream,node:capture.node});
const $=selector=>document.querySelector(selector);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const project=()=>JSON.parse(localStorage.getItem('pulse-project'));
const moduleOf=name=>import(`/assets/${$('meta[name="ehs-build"]').content}/src/${name}`);
const check=(condition,message)=>{if(!condition)throw new Error(message)};
const wait=async(predicate,label,timeout=20000)=>{const end=Date.now()+timeout;while(!predicate()){if(Date.now()>end)throw new Error(`${label}: ${$('#toast')?.textContent}`);await sleep(20)}};
const set=(target,value,event='change')=>{if(typeof target==='string')target=$(target);target.value=value;target.dispatchEvent(new Event(event,{bubbles:true}))};
const rowFor=id=>$(`[data-loop-track="${id}"]`);

export async function readClosureAudio({render=true}={}){
 const saved=project(),{getProjectAssetIds}=await moduleOf('portable-project.js'),{AudioEngine}=await moduleOf('audio.js');
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('pulse-studio-v1',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}),buffers=new Map(),assets=[];
 try{for(const id of getProjectAssetIds(saved)){
  const blob=await new Promise((resolve,reject)=>{const r=db.transaction('assets').objectStore('assets').get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  check(blob,`Missing source ${id}`);const bytes=await blob.arrayBuffer();
  const sha256=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
  buffers.set(id,await new OfflineAudioContext(1,1,48000).decodeAudioData(bytes));assets.push({id,sha256,bytes:blob.size});
 }}finally{db.close()}
 if(!render)return{project:saved,assets};
 const rendered=await new AudioEngine().render(saved,buffers),channels=Array.from({length:rendered.numberOfChannels},(_,channel)=>Array.from(rendered.getChannelData(channel)));
 return{project:saved,assets,render:{sampleRate:rendered.sampleRate,frames:rendered.length,channels}};
}

export async function createFourSourceClosure({composeOnly=false}={}){
 await import('/tests/live-looping-browser.js').then(module=>module.createLoopStudioBeforeAuditProject());
 const {toWav,AudioEngine}=await moduleOf('audio.js'),{LoopInstrumentCapture}=await moduleOf('loop-studio.js');
 const {RecordingCapture}=await moduleOf('recording-capture.js'),captureBegin=RecordingCapture.prototype.begin;let lastMicrophoneCapture;RecordingCapture.prototype.begin=function(...args){lastMicrophoneCapture=this;return captureBegin.apply(this,args)};
 let activeCapture;const start=LoopInstrumentCapture.prototype.start;
 LoopInstrumentCapture.prototype.start=function(...args){activeCapture=this;return start.apply(this,args)};
 const layers=project().loopStudio.layers,sourceRows=layers.filter(layer=>layer.sourceType!=='microphone');
 for(const [index,layer]of sourceRows.entries()){
  const frequency=[110,180,660][index],buffer=new OfflineAudioContext(1,48000,48000).createBuffer(1,48000,48000);
  for(let i=0;i<buffer.length;i++)buffer.getChannelData(0)[i]=.18*Math.sin(2*Math.PI*frequency*i/48000);
  const transfer=new DataTransfer(),name=`Closure ${frequency} Hz.wav`;transfer.items.add(new File([toWav(buffer)],name,{type:'audio/wav'}));
  $('#importFiles').files=transfer.files;$('#importFiles').dispatchEvent(new Event('change',{bubbles:true}));
  await wait(()=>[...rowFor(layer.trackId).querySelector('[data-loop-sample]').options].some(item=>item.textContent===name),'source imported');
  const select=rowFor(layer.trackId).querySelector('[data-loop-sample]'),id=[...select.options].find(item=>item.textContent===name).value;select.value=id;rowFor(layer.trackId).querySelector('[data-loop-assign]').click();
  await wait(()=>{const track=project().tracks.find(track=>track.id===layer.trackId);return track.sampler?.asset===id||track.drumRack?.pads.some(pad=>pad.asset===id)||track.clips.some(clip=>clip.asset===id)},'source assigned');
 }
 const audioLayer=layers.find(layer=>project().tracks.find(track=>track.id===layer.trackId)?.name.startsWith('Audio Sample'));
 set(rowFor(audioLayer.trackId).querySelector('[data-loop-source-start]'),'137');set(rowFor(audioLayer.trackId).querySelector('[data-loop-source-end]'),'47123');rowFor(audioLayer.trackId).querySelector('[data-loop-source-apply]').click();
 const instrumentLayers=layers.filter(layer=>{const track=project().tracks.find(track=>track.id===layer.trackId);return track.sampler||track.drumRack});
 async function perform(layer,{overdub=false}={}){
  let row=rowFor(layer.trackId);const drums=!!project().tracks.find(track=>track.id===layer.trackId).drumRack;
  if((row.querySelector('[data-loop-overdub]').getAttribute('aria-pressed')==='true')!==overdub){row.querySelector('[data-loop-overdub]').click();row=rowFor(layer.trackId)}
  set('[data-loop-count-in]','0');activeCapture=null;row.querySelector('[data-loop-record]').click();await wait(()=>activeCapture?.startTime!==null&&activeCapture,'capture armed');
  const context=globalThis.__ehsAudioAnalyzers.at(-1).context;await wait(()=>context.currentTime>=activeCapture.startTime+.04,'capture window');
  rowFor(layer.trackId).querySelector('[data-loop-perform]').click();
  if(!drums){$('.performance-mode-launch').click();await wait(()=>!$('.piano-performance-mode').hidden,'piano opened')}
  const key=drums?$('.drum-performance-mode [data-pad-id]'):$('.piano-performance-mode [data-midi="60"]')||$('.piano-performance-mode [data-midi]');check(key,'performance control missing');
  key.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:77,button:0,pointerType:'mouse'}));await sleep(160);key.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:77,button:0,pointerType:'mouse'}));
  $('.mobile-focus-done').click();if(!rowFor(layer.trackId).querySelector('[data-loop-finish]').disabled)rowFor(layer.trackId).querySelector('[data-loop-finish]').click();
  await wait(()=>project().tracks.find(track=>track.id===layer.trackId).patterns.some(pattern=>pattern.notes.length),'editable notes committed');
 }
 for(const layer of instrumentLayers)await perform(layer);
 const sampler=instrumentLayers[0],notes=()=>project().tracks.find(track=>track.id===sampler.trackId).patterns.flatMap(pattern=>pattern.notes);
 const firstNotes=notes();await perform(sampler,{overdub:true});check(notes().length>firstNotes.length,'Overdub replaced earlier notes');
 const overdubNotes=notes();await perform(sampler);check(notes().length<overdubNotes.length,'Replace did not replace');rowFor(sampler.trackId).querySelector('[data-loop-undo]').click();check(JSON.stringify(notes())===JSON.stringify(overdubNotes),'Replace Undo changed earlier notes');
 const mic=layers.find(layer=>layer.sourceType==='microphone'),micRow=()=>rowFor(mic.trackId),micTakes=()=>project().tracks.find(track=>track.id===mic.trackId).clips.filter(clip=>clip.recording&&clip.loopStudio);
 if(micRow().querySelector('[data-loop-overdub]').getAttribute('aria-pressed')!=='true')micRow().querySelector('[data-loop-overdub]').click();
 micRow().querySelector('[data-loop-capture-mode]').value='user';set('[data-loop-count-in]','0');
 const prior=micTakes().length;micRow().querySelector('[data-loop-mic-record]').click();await wait(()=>micRow().querySelector('[data-loop-state]').textContent==='Recording','Free recording');await sleep(630);micRow().querySelector('[data-loop-mic-finish]').click();await wait(()=>micTakes().length===prior+1,'Free committed');
 const free=micTakes().at(-1);check(free.freeDurationSeconds===free.recording.frames/free.recording.sampleRate,'Free duration differs from PCM');check(Math.abs(free.freeDurationSeconds/2-Math.round(free.freeDurationSeconds/2))>.05,'Free test accidentally used whole bars');
 await wait(()=>$('[data-loop-play]').getAttribute('aria-label')==='Pause loops','Free recording joins playback');
 const liveMix=await verifyLiveLoopMix();
 // Quantized Free capture must leave earlier takes playing and commit exact bars.
 micRow().querySelector('[data-loop-layer-sync]').click();micRow().querySelector('[data-loop-capture-mode]').value='user';set('[data-loop-count-in]','0');
 const beforeSync=micTakes().length;micRow().querySelector('[data-loop-mic-record]').click();await wait(()=>micRow().querySelector('[data-loop-state]').textContent==='Recording','Auto Sync recording');await globalThis.__ehsCaptureScreenshot?.('loop-recording');check(micRow().querySelector('[data-loop-state]').textContent==='Recording','Viewport resize interrupted Loop capture');await sleep(220);micRow().querySelector('[data-loop-mic-finish]').click();await wait(()=>micTakes().length===beforeSync+1,'Auto Sync committed');
 const captureTiming=lastMicrophoneCapture.finishedResult.captureTiming;check(captureTiming.firstFrame===captureTiming.requestedStartFrame,`Capture started late: ${JSON.stringify(captureTiming)}`);
 const synced=micTakes().at(-1);check(!synced.freeDurationSeconds&&synced.recording.frames%(synced.recording.sampleRate*2)===0,`Auto Sync did not preserve exact bar frames: ${JSON.stringify({synced,layer:project().loopStudio.layers.find(layer=>layer.trackId===mic.trackId),bpm:project().bpm})}`);
 check(micRow().querySelector('[data-loop-layer-sync]').checked,'Saved Auto Sync state was not reflected after remount');
 $('[data-loop-stop]').click();
 RecordingCapture.prototype.begin=captureBegin;
 const facts={freeDuration:free.freeDurationSeconds,autoSyncFrames:synced.recording.frames,captureTiming,liveMix,overdubPreserved:true,replaceUndo:true,sourceFrequencies:[110,180,660,523.25]};
 return composeOnly?facts:{...facts,...await finishFourSourceTransfer()};
}

export async function finishFourSourceTransfer(){
 const before=await readClosureAudio();let isolatedPeak=0;for(const channel of before.render.channels)for(const value of channel)isolatedPeak=Math.max(isolatedPeak,Math.abs(value));check(isolatedPeak<1e-8,`Loop-only content leaked: ${isolatedPeak}`);
 const selected=project().tracks.find(track=>track.sampler);rowFor(selected.id).querySelector('[data-loop-transfer-selected]').click();set('[data-loop-all-destination]','8');set('[data-loop-all-duration]','2');$('[data-loop-copy-selected]').click();
 check(project().tracks.filter(track=>track.id!==selected.id).every(track=>track.clips.every(clip=>clip.loopStudio)),'Selected transfer copied unselected material');
 const existing=project().tracks.find(track=>track.id===selected.id).clips.find(clip=>!clip.loopStudio);check(existing,'Selected transfer created no clip');
 set('[data-loop-all-destination]','2');set('[data-loop-all-duration]','4');$('[data-loop-transfer-all]').click();
 const copied=project(),arrangement=saved=>saved.tracks.flatMap(track=>track.clips.filter(clip=>!clip.loopStudio));check(arrangement(copied).length>=4,'All-source transfer incomplete');
 $('[data-view="arrange"]').click();$('#undoArrangement').click();check(arrangement(project()).length===1&&arrangement(project())[0].id===existing.id,'All-layer transfer is not one Undo or overwrote existing material');$('#redoArrangement').click();check(arrangement(project()).length===arrangement(copied).length,'Redo lost transfer');
 const after=await readClosureAudio();
 for(const track of after.project.tracks){for(const clip of track.clips.filter(clip=>clip.loopStudio&&clip.kind==='instrument')){const copy=track.clips.find(item=>!item.loopStudio&&item.patternId);check(copy&&copy.patternId!==clip.patternId,'Copied instrument pattern is linked');const events=id=>track.patterns.find(p=>p.id===id).notes.map(({id,...note})=>note);check(JSON.stringify(events(copy.patternId))===JSON.stringify(events(clip.patternId)),'Transferred note events differ')}}
 check(after.assets.length===before.assets.length,'Transfer duplicated audio assets');
 globalThis.__closureBefore=before.project;
 return{projectId:after.project.id,tracks:after.project.tracks.length,notes:after.project.tracks.map(track=>({id:track.id,notes:(track.patterns||[]).flatMap(pattern=>pattern.notes).length})),isolatedPeak,transferredClips:arrangement(after.project).length,atomicUndoRedo:true,selectedTransfer:true,existingMaterialPreserved:true};
}

export async function verifyLiveLoopMix(){
 const item=[...(globalThis.__ehsAudioAnalyzers||[])].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running');check(item,'Live Master PCM tap missing');
 const analyser=item.analyser,context=item.context;analyser.fftSize=8192;
 const sampler=project().tracks.find(track=>track.sampler),note=sampler.patterns.find(pattern=>sampler.clips.some(clip=>clip.loopStudio&&clip.patternId===pattern.id)).notes[0],frequencies=[110*2**((note.midi-(sampler.sampler.rootNote||60))/12),180,660,523.25],maximum=frequencies.map(()=>0);
 const amplitude=(data,hz)=>{let real=0,imaginary=0,weights=0;for(let i=0;i<data.length;i++){const weight=.5-.5*Math.cos(2*Math.PI*i/(data.length-1)),at=2*Math.PI*hz*i/context.sampleRate;real+=data[i]*Math.cos(at)*weight;imaginary+=data[i]*Math.sin(at)*weight;weights+=weight}return 2*Math.hypot(real,imaginary)/weights};
 const until=context.currentTime+2.3;while(context.currentTime<until){const pcm=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(pcm);frequencies.forEach((hz,index)=>maximum[index]=Math.max(maximum[index],amplitude(pcm,hz)));await sleep(35)}
 check(maximum.every(value=>value>.002),`Not all source families reached Master PCM: ${JSON.stringify({frequencies,maximum})}`);
 const track=project().tracks.find(track=>track.name.startsWith('Audio Sample')),row=()=>rowFor(track.id),splitter=context.createChannelSplitter(2),left=context.createAnalyser(),right=context.createAnalyser();left.fftSize=right.fftSize=4096;analyser.connect(splitter);splitter.connect(left,0);splitter.connect(right,1);
 const rms=async()=>{await sleep(400);return[left,right].map(tap=>{const pcm=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(pcm);return Math.sqrt(pcm.reduce((sum,value)=>sum+value*value,0)/pcm.length)})};
 row().querySelector('[data-loop-solo]').click();const solo=await rms();set(row().querySelector('[data-loop-gain]'),'.3','input');const quiet=await rms();check(Math.max(...quiet)<Math.max(...solo)*.6,'Live gain did not reduce PCM');
 set(row().querySelector('[data-loop-gain]'),String(track.volume),'input');set(row().querySelector('[data-loop-pan]'),'-1','input');const panLeft=await rms();set(row().querySelector('[data-loop-pan]'),'1','input');const panRight=await rms();check(panLeft[0]>.01&&panLeft[1]<.001&&panRight[1]>.01&&panRight[0]<.001,`Live pan PCM mismatch: ${panLeft}/${panRight}`);
 row().querySelector('[data-loop-mute]').click();const muted=await rms();check(Math.max(...muted)<.001,'Muted solo track leaked PCM');row().querySelector('[data-loop-mute]').click();set(row().querySelector('[data-loop-pan]'),String(track.pan||0),'input');row().querySelector('[data-loop-solo]').click();
 splitter.disconnect();left.disconnect();right.disconnect();
 return{frequencies,maximum,solo,quiet,panLeft,panRight,muted,allFourSourcesAudible:true,gainPanMuteSolo:true};
}

// Hann-window projections, fixed before measurement: mic > .08 amplitude;
// backing/click leakage < -50 dB relative to mic; frequency error <= 8 Hz.
export function dryPcmMetrics(buffer,{microphone=523.25,excluded=[660,770,880,1320]}={}){
 const data=buffer.getChannelData(0),start=Math.min(4096,Math.floor(data.length/8)),length=data.length-start;
 const amplitude=hz=>{let real=0,imaginary=0,weight=0;for(let i=0;i<length;i++){const w=.5-.5*Math.cos(2*Math.PI*i/(length-1)),phase=2*Math.PI*hz*(i+start)/buffer.sampleRate;real+=data[i+start]*Math.cos(phase)*w;imaginary+=data[i+start]*Math.sin(phase)*w;weight+=w}return 2*Math.hypot(real,imaginary)/weight};
 const signal=amplitude(microphone),leakage=excluded.map(hz=>({hz,amplitude:amplitude(hz),relativeDb:20*Math.log10(Math.max(1e-15,amplitude(hz))/signal)}));
 let frequency=microphone,best=0;for(let hz=microphone-8;hz<=microphone+8;hz+=.25){const value=amplitude(hz);if(value>best){best=value;frequency=hz}}
 check(signal>.08&&leakage.every(item=>item.relativeDb< -50)&&Math.abs(frequency-microphone)<=8,`Dry PCM contamination ${JSON.stringify({signal,frequency,leakage})}`);
 return{frames:buffer.length,sampleRate:buffer.sampleRate,signal,frequency,leakage,rms:Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length),peak:data.reduce((peak,value)=>Math.max(peak,Math.abs(value)),0)};
}

export async function runDryCaptureClosure(){
 const metronome=startMetronomePcmObservation();
 const {RecordingCapture}=await moduleOf('recording-capture.js'),{RecordingStudio}=await moduleOf('recording-studio.js');
 let capture,studio;const begin=RecordingCapture.prototype.begin,mount=RecordingStudio.prototype.mount;
 RecordingCapture.prototype.begin=function(...args){capture=this;observeCapture(this);return begin.apply(this,args)};
 RecordingStudio.prototype.mount=function(...args){studio=this;return mount.apply(this,args)};
 await import('/tests/live-looping-browser.js').then(module=>module.createLoopStudioBeforeAuditProject({frequency:660}));
 const mic=project().loopStudio.layers.find(layer=>layer.sourceType==='microphone'),row=()=>rowFor(mic.trackId),savedTakes=()=>project().tracks.find(track=>track.id===mic.trackId).clips.filter(clip=>clip.loopStudio&&clip.recording);
 const decoded=async clip=>{const db=await new Promise(resolve=>{const r=indexedDB.open('pulse-studio-v1',1);r.onsuccess=()=>resolve(r.result)});try{const blob=await new Promise(resolve=>{const r=db.transaction('assets').objectStore('assets').get(clip.asset);r.onsuccess=()=>resolve(r.result)});return new OfflineAudioContext(1,1,48000).decodeAudioData(await blob.arrayBuffer())}finally{db.close()}};
 const loop=dryPcmMetrics(await decoded(savedTakes()[0]));
 row().querySelector('[data-loop-mute]').click();row().querySelector('[data-loop-capture-mode]').value='user';set('[data-loop-count-in]','0');row().querySelector('[data-loop-mic-record]').click();await wait(()=>capture?.state==='recording'&&capture.frames>8192,'Loop dry input');
 check(!row().querySelector('[data-loop-mic-monitor]').checked,'Loop monitoring defaults on');
 async function monitoring(control){
  const analyser=capture.context.createAnalyser();analyser.fftSize=4096;capture.monitor.connect(analyser);
  const measure=async()=>{await sleep(180);const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length)};
  const off=await measure();control.click();const on=await measure();control.click();const after=await measure();analyser.disconnect();check(off<.001&&on>.05&&after<.001,`Monitor PCM mismatch ${off}/${on}/${after}`);return{off,on,after};
 }
 const loopMonitor=await monitoring(row().querySelector('[data-loop-mic-monitor]'));
 row().querySelector('[data-loop-mic-finish]').click();await wait(()=>!row().querySelector('[data-loop-mic-record]').disabled,'Loop dry finalized');const free=dryPcmMetrics(await decoded(savedTakes().at(-1)));
 $('[data-loop-stop]').click();
 // Transfer only the 660 Hz backing; Loop-only recordings stay excluded.
 const audioLayer=project().loopStudio.layers.find(layer=>project().tracks.find(track=>track.id===layer.trackId).name.startsWith('Audio Sample'));
 rowFor(audioLayer.trackId).querySelector('[data-loop-transfer]').click();
 // Keep the transferred Arrangement backing at 660 Hz; assign a distinct 770 Hz Loop source.
 const {toWav}=await moduleOf('audio.js'),tone=new OfflineAudioContext(1,48000,48000).createBuffer(1,48000,48000);
 for(let frame=0;frame<tone.length;frame++)tone.getChannelData(0)[frame]=.2*Math.sin(2*Math.PI*770*frame/48000);
 const files=new DataTransfer();files.items.add(new File([toWav(tone)],'Distinct Loop 770 Hz.wav',{type:'audio/wav'}));$('#importFiles').files=files.files;$('#importFiles').dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>[...rowFor(audioLayer.trackId).querySelector('[data-loop-sample]').options].some(option=>option.textContent==='Distinct Loop 770 Hz.wav'),'distinct Loop source');
 const choice=rowFor(audioLayer.trackId).querySelector('[data-loop-sample]');choice.value=[...choice.options].find(option=>option.textContent==='Distinct Loop 770 Hz.wav').value;rowFor(audioLayer.trackId).querySelector('[data-loop-assign]').click();
 await wait(()=>project().tracks.find(track=>track.id===audioLayer.trackId).clips.some(clip=>clip.loopStudio&&clip.asset===choice.value),'distinct source assigned');
 $('[data-view="recording"]').click();$('#newRecordingTrack').click();$('#recordingArm').click();set('#recordingCountIn','0');$('#recordingMetronome').click();
 metronome.workspace='recording';
 check(!$('#recordingMonitor').checked,'Recording Studio monitoring defaults on');capture=null;$('#studioRecord').click();await wait(()=>studio?.state==='recording'&&capture?.frames>8192,'Studio dry input');
 const studioMonitor=await monitoring($('#recordingMonitor'));await sleep(700);$('#studioStop').click();await wait(()=>studio.state==='idle','Studio dry saved');
 const take=project().tracks.find(track=>track.id===studio.trackId).clips.find(clip=>clip.recording),recordingStudio=dryPcmMetrics(await decoded(take));
 check(capture.stream===null&&capture.node===null&&observedCaptureResources.get(capture).stream.getTracks().every(track=>track.readyState==='ended'),'Dry input stream leaked');
 const isolationMatrix=[];
 $('[data-view="loop"]').click();set('[data-loop-bpm]','240');
 const configurations=[
  {name:'mic-only',mode:'user',click:'off',countIn:0,sync:false,monitor:false,loop:false,backing:false,overdub:false},
  {name:'count-in-only',mode:'user',click:'count-in',countIn:1,sync:false,monitor:false,loop:false,backing:false,overdub:false},
  {name:'continuous-click',mode:'user',click:'continuous',countIn:0,sync:false,monitor:false,loop:true,backing:true,overdub:false},
  {name:'recording-click',mode:'user',click:'take',countIn:0,sync:false,monitor:false,loop:false,backing:false,overdub:false},
  {name:'loop-playback',mode:'fixed',click:'off',countIn:0,sync:true,monitor:false,loop:true,backing:false,overdub:false},
  {name:'arrangement-backing',mode:'fixed',click:'off',countIn:0,sync:true,monitor:false,loop:false,backing:true,overdub:false},
  {name:'all-sources-monitor-off',mode:'fixed',click:'take',countIn:1,sync:true,monitor:false,loop:true,backing:true,overdub:true},
  {name:'all-sources-monitor-on',mode:'user',click:'take',countIn:0,sync:false,monitor:true,loop:true,backing:true,overdub:true},
  {name:'free-synced-replace',mode:'user',click:'count-in',countIn:1,sync:true,monitor:false,loop:true,backing:true,overdub:false}
 ];
 for(const configuration of configurations){
  for(const other of document.querySelectorAll('[data-loop-track]')){
   const mute=other.querySelector('[data-loop-mute]'),audible=configuration.loop&&other.dataset.loopTrack===audioLayer.trackId;
   if(mute.checked===audible)mute.click();
  }
  for(const control of document.querySelectorAll('[data-loop-backing-track]'))control.checked=control.dataset.loopBackingTrack===audioLayer.trackId;
  set('[data-loop-backing-mode]',configuration.backing?'whole':'off');
  set('[data-loop-click-mode]',configuration.click);set('[data-loop-count-in]',String(configuration.countIn));
  row().querySelector('[data-loop-capture-mode]').value=configuration.mode;
  const sync=row().querySelector('[data-loop-layer-sync]');if(sync.checked!==configuration.sync)sync.click();
  const monitor=row().querySelector('[data-loop-mic-monitor]');if(monitor.checked!==configuration.monitor)monitor.click();
  const overdub=row().querySelector('[data-loop-overdub]');if((overdub.getAttribute('aria-pressed')==='true')!==configuration.overdub)overdub.click();
  const previous=savedTakes().at(-1)?.id;capture=null;row().querySelector('[data-loop-mic-record]').click();
  await wait(()=>capture?.state==='recording'&&capture.frames>8192,`Isolation ${configuration.name} capture`);
  if(configuration.mode==='user'){await sleep(1100);row().querySelector('[data-loop-mic-finish]').click()}
  await wait(()=>!row().querySelector('[data-loop-mic-record]').disabled&&savedTakes().at(-1)?.id!==previous,`Isolation ${configuration.name} saved`);
  isolationMatrix.push({...configuration,...dryPcmMetrics(await decoded(savedTakes().at(-1)))});
  check(capture.stream===null&&capture.node===null&&observedCaptureResources.get(capture).stream.getTracks().every(track=>track.readyState==='ended'),'Isolation stream leaked');
 }
 $('[data-loop-stop]').click();
 const metronomePcm=metronome.stop();for(const workspace of ['loop','recording'])for(const hz of [880,1320])check(metronomePcm[workspace][hz].db> -55,`No audible ${workspace} metronome PCM at ${hz} Hz`);
 return{limits:{frequencyErrorHz:8,leakageDb:-50,minimumMicAmplitude:.08,metronomeMinimumDb:-55,metronomeBinToleranceHz:32},loop,free,recordingStudio,loopMonitor,studioMonitor,isolationMatrix,metronomePcm,streamsReleased:true,syntheticOnly:true};
}

function startMetronomePcmObservation(){
 const original=AudioNode.prototype.connect,feeds=new WeakMap(),taps=[],result={loop:{880:{db:-Infinity},1320:{db:-Infinity}},recording:{880:{db:-Infinity},1320:{db:-Infinity}}},observation={workspace:'loop'};
 AudioNode.prototype.connect=function(destination,...args){
  if(this instanceof OscillatorNode&&destination instanceof GainNode)feeds.set(destination,this);
  const connected=original.call(this,destination,...args);
  if(destination===this.context.destination&&this instanceof GainNode&&feeds.has(this)){
   const analyser=this.context.createAnalyser();analyser.fftSize=4096;analyser.smoothingTimeConstant=0;original.call(this,analyser);taps.push({analyser,workspace:observation.workspace});
  }
  return connected;
 };
 const timer=setInterval(()=>{for(const {analyser,workspace}of taps){if(analyser.context.state!=='running')continue;const spectrum=new Float32Array(analyser.frequencyBinCount);analyser.getFloatFrequencyData(spectrum);for(const hz of [880,1320]){const center=Math.round(hz*analyser.fftSize/analyser.context.sampleRate);for(let bin=center-2;bin<=center+2;bin++)if(spectrum[bin]>result[workspace][hz].db)result[workspace][hz]={db:spectrum[bin],frequencyHz:bin*analyser.context.sampleRate/analyser.fftSize}}}},20);
 observation.stop=()=>{clearInterval(timer);AudioNode.prototype.connect=original;for(const {analyser}of taps)analyser.disconnect();return result};return observation;
}

export async function runTransportClosure(){
 const captureFacts=await createFourSourceClosure();$('[data-view="loop"]').click();
 const {AudioEngine}=await moduleOf('audio.js');let engine;const init=AudioEngine.prototype.init,register=AudioEngine.prototype.registerSource,events=[];
 AudioEngine.prototype.init=async function(...args){engine=this;return init.apply(this,args)};
 AudioEngine.prototype.registerSource=function(source,nodes,trackId){if(source.loopEventKey)events.push({key:source.loopEventKey,trackId,when:Number(source.loopEventKey.split(':').at(-1))/this.ctx.sampleRate});return register.call(this,source,nodes,trackId)};
 const instruments=project().tracks.filter(track=>track.sampler||track.drumRack),layers=instruments.map(track=>project().loopStudio.layers.find(layer=>layer.trackId===track.id));
 for(let i=0;i<layers.length;i++)set(rowFor(layers[i].trackId).querySelector('[data-loop-bars]'),String(i===0?3:4));
 set('[data-loop-bpm]','240');$('[data-loop-play]').click();await wait(()=>engine?.playing,'transport started');
 const origin=engine.startedAt;events.length=0; // Initial events may already be scheduled; retained below through their live keys.
 for(const source of engine.sources)if(source.loopEventKey)events.push({key:source.loopEventKey,trackId:source.loopEventKey.split(':')[0],when:Number(source.loopEventKey.split(':').at(-1))/engine.ctx.sampleRate});
 const pcm=[];const tap=globalThis.__ehsAudioAnalyzers.find(item=>item.context===engine.ctx)?.analyser;check(tap&&tap.context.state==='running','Production Master PCM tap is unavailable');
 while(engine.ctx.currentTime<origin+12.05){const data=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(data);pcm.push(Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length));await sleep(70)}
 const toleranceSeconds=.025,timing=[];
 for(let index=0;index<instruments.length;index++){
  const track=project().tracks.find(track=>track.id===instruments[index].id),clip=track.clips.find(clip=>clip.loopStudio),pattern=track.patterns.find(pattern=>pattern.id===clip.patternId),period=index===0?3:4;
  for(const note of pattern.notes){
   const actual=events.filter(event=>event.trackId===track.id&&event.key.includes(`:${note.id}:`)).map(event=>event.when-origin).filter(at=>at<12-.0001),expected=[];
   for(let cycle=0;cycle*period+note.beat*.25<12;cycle++)expected.push(cycle*period+note.beat*.25);
   check(actual.length===expected.length,`Missing/duplicate ${period}-bar events: ${JSON.stringify({actual,expected})}`);
   const errors=actual.map((at,i)=>Math.abs(at-expected[i]));check(errors.every(error=>error<=toleranceSeconds),`Independent phase error: ${errors}`);timing.push({period,actual,expected,maximumError:Math.max(...errors)});
  }
 }
 const free=project().tracks.flatMap(track=>track.clips).find(clip=>clip.loopStudio&&clip.freeDurationSeconds),freeEvents=events.filter(event=>event.key.includes(`:${free.id}:`)).map(event=>event.when-origin).filter(at=>at>=0&&at<12);
 const differences=freeEvents.slice(1).map((at,i)=>Math.abs((at-freeEvents[i])-free.freeDurationSeconds));check(differences.length>4&&differences.every(error=>error<toleranceSeconds),`Free loop repeats drifted: ${JSON.stringify({freeEvents,differences,period:free.freeDurationSeconds,phase:free.freePhaseSeconds})}`);
 const freeTrack=project().tracks.find(track=>track.clips.some(clip=>clip.id===free.id));
 await wait(()=>rowFor(freeTrack.id).querySelector('[data-loop-phase]').textContent.startsWith(`Free ${free.freeDurationSeconds.toFixed(2)} s`),'captured-period phase display');
 const freePhaseLabel=rowFor(freeTrack.id).querySelector('[data-loop-phase]').textContent;
 check(pcm.some(rms=>rms>.01),'Transport produced no Master PCM');
 $('[data-loop-play]').click();const paused=engine.position();await sleep(250);check(Math.abs(engine.position()-paused)<.03,'Pause moved playhead');$('[data-loop-play]').click();await wait(()=>engine.playing,'resume');await sleep(250);check(engine.position()>paused+.15,'Resume restarted from zero');
 const beatBefore=engine.position()*4;set('[data-loop-bpm]','180');await wait(()=>engine.playing&&engine.playbackProject?.bpm===180,'BPM restart completed');check(Math.abs(engine.position()*3-beatBefore)<.35,`BPM change lost musical position: ${beatBefore} -> ${engine.position()*3}`);
 await engine.ctx.suspend();const suspended=engine.position();await sleep(150);check(Math.abs(engine.position()-suspended)<.03,'Suspended audio clock advanced');await engine.ctx.resume();await sleep(200);check(engine.position()>suspended+.1,'AudioContext recovery failed');
 $('[data-loop-stop]').click();await sleep(100);check(!engine.playing&&engine.position()===0&&engine.sources.length===0,`Stop left voices or position: ${engine.playing}/${engine.position()}/${engine.sources.length}`);
 $('[data-loop-play]').click();await wait(()=>engine.playing,'restart');await sleep(200);check(engine.position()<.5,'Restart did not begin at zero');$('#toStart').click();await sleep(100);check(engine.position()<.4,'To Start did not seek');$('[data-loop-stop]').click();$('[data-loop-stop]').click();
 check(engine.sources.length===0,'Second Stop leaked voices');
 return{autoSyncFrames:captureFacts.autoSyncFrames,captureTiming:captureFacts.captureTiming,browserToleranceSeconds:toleranceSeconds,deterministicToleranceSeconds:.0001,twelveBarTiming:timing,freePeriod:free.freeDurationSeconds,freePhaseLabel,freeEvents:freeEvents.length,maximumFreeIntervalError:Math.max(...differences),masterRmsPeak:Math.max(...pcm),pauseResume:true,bpmPreservedBeats:true,suspensionRecovery:true,stopRestart:true,toStart:true,voiceCleanup:true};
}

export async function runLoopBackingClosure(){
 await createFourSourceClosure();$('[data-view="loop"]').click();
 const {AudioEngine}=await moduleOf('audio.js');let engine;const init=AudioEngine.prototype.init;AudioEngine.prototype.init=async function(...args){engine=this;return init.apply(this,args)};
 const routing=()=>project().tracks.map(({id,volume,pan,mute,solo,fx})=>({id,volume,pan,mute,solo,fx})),before=routing();
 const audio=project().tracks.find(track=>track.name.startsWith('Audio Sample'));
 const level=async()=>{await sleep(300);const analyser=globalThis.__ehsAudioAnalyzers.find(item=>item.context===engine.ctx)?.analyser;check(analyser&&engine.ctx.state==='running','Live backing Master tap is unavailable');analyser.fftSize=16384;const pcm=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(pcm);let real=0,imaginary=0,weights=0;for(let i=0;i<pcm.length;i++){const weight=.5-.5*Math.cos(2*Math.PI*i/(pcm.length-1)),at=2*Math.PI*660*i/analyser.context.sampleRate;real+=pcm[i]*Math.cos(at)*weight;imaginary+=pcm[i]*Math.sin(at)*weight;weights+=weight}return 2*Math.hypot(real,imaginary)/weights};
 $('[data-loop-play]').click();await wait(()=>engine?.playing,'backing baseline');const off=await level();
 set('[data-loop-backing-start]','2');set('[data-loop-backing-end]','3');
 for(const input of document.querySelectorAll('[data-loop-backing-track]'))if(input.dataset.loopBackingTrack!==audio.id&&input.checked)input.click();
 $('[data-loop-backing-repeat]').click();set('[data-loop-backing-mode]','range');
 const on=await level();check(off>.01&&on>off*1.2,`Backing not audible: ${off}/${on}`);
 check(engine.playbackProject.tracks.flatMap(track=>track.clips).filter(clip=>clip.loopBacking).every(clip=>!clip.loopStudio),'Loop-only backing contamination');
 set('[data-loop-backing-level]','0');const zero=await level();check(Math.abs(zero-off)<off*.15,'Backing level affected Loop material');set('[data-loop-backing-level]','1');await sleep(2200);const repeated=await level();check(repeated>off*1.15,'Backing did not repeat selected range');
 const mic=project().loopStudio.layers.find(layer=>layer.sourceType==='microphone'),row=()=>rowFor(mic.trackId),count=()=>project().tracks.find(track=>track.id===mic.trackId).clips.filter(clip=>clip.loopStudio&&clip.recording).length,prior=count();
 row().querySelector('[data-loop-capture-mode]').value='user';set('[data-loop-count-in]','0');row().querySelector('[data-loop-mic-record]').click();await wait(()=>row().querySelector('[data-loop-state]').textContent==='Recording','capture with backing');await sleep(400);row().querySelector('[data-loop-mic-finish]').click();await wait(()=>count()===prior+1,'backing capture saved');
 set('[data-loop-backing-mode]','whole');check(engine.playbackProject.tracks.some(track=>track.clips.some(clip=>clip.loopBacking)),'Whole Arrangement backing missing');set('[data-loop-backing-mode]','off');$('[data-loop-stop]').click();
 check(JSON.stringify(before)===JSON.stringify(routing()),'Backing configuration changed Arrangement mixer/effects');
 return{off,on,zero,repeated,rangeRepeat:true,selectedTracks:true,backingLevelIndependent:true,recordedWhileBacking:true,wholeArrangement:true,originalMixerPreserved:true,sharedClock:true};
}

export async function verifyReloadedTakeRemoval(){
 window.confirm=()=>true;$('[data-view="loop"]').click();
 const before=project(),mic=before.tracks.find(track=>track.clips.some(clip=>clip.loopStudio&&clip.recording)),micTake=mic.clips.find(clip=>clip.loopStudio&&clip.recording),sampler=before.tracks.find(track=>track.sampler),pattern=sampler.patterns.find(pattern=>sampler.clips.some(clip=>clip.loopStudio&&clip.patternId===pattern.id)),takeId=pattern.notes[0].takeId;
 $(`[data-loop-take-delete="${micTake.id}"]`).click();$('[data-loop-confirm-accept]').click();await wait(()=>!$('.loop-layer-confirm'),'take confirmation closed');$(`[data-loop-take-delete="${takeId}"]`).click();$('[data-loop-confirm-accept]').click();await wait(()=>!$('.loop-layer-confirm'),'take confirmation closed');
 const after=project();check(!after.tracks.find(track=>track.id===mic.id).clips.some(clip=>clip.loopStudio&&clip.id===micTake.id),'Reloaded microphone removal failed');
 check(!after.tracks.find(track=>track.id===sampler.id).patterns.find(item=>item.id===pattern.id).notes.some(note=>note.takeId===takeId),'Reloaded instrument removal failed');
 const arrangements=saved=>saved.tracks.map(track=>({id:track.id,clips:track.clips.filter(clip=>!clip.loopStudio),patterns:(track.patterns||[]).filter(pattern=>track.clips.some(clip=>!clip.loopStudio&&clip.patternId===pattern.id))}));
 check(JSON.stringify(arrangements(before))===JSON.stringify(arrangements(after)),'Loop take removal modified Arrangement copies');
 for(const track of before.tracks.filter(track=>![mic.id,sampler.id].includes(track.id)))check(JSON.stringify(track)===JSON.stringify(after.tracks.find(item=>item.id===track.id)),'Take removal changed unrelated track');
 return{microphone:true,instrument:true,arrangementCopiesPreserved:true,unrelatedTracksPreserved:true};
}

export async function runFirstFreeLoopTempoAcceptance(){
 const {RecordingCapture}=await moduleOf('recording-capture.js'),begin=RecordingCapture.prototype.begin;let capture,gain,globalPlayClicks=0;
 const nodes=[];window.confirm=()=>true;
 document.addEventListener('click',event=>{if(event.target.closest('[data-loop-play],#play'))globalPlayClicks++},true);
 $('#newProject').click();if($('#newProjectDialog').open)$('#discardAndNew').click();await wait(()=>project().tracks.length===0,'new tempo project');$('[data-view="loop"]').click();$('[data-loop-create="microphone"]').click();
 Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{
  const context=[...globalThis.__ehsAudioAnalyzers].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running').context,destination=context.createMediaStreamDestination(),oscillator=context.createOscillator();gain=context.createGain();gain.gain.value=0;oscillator.frequency.value=1000;oscillator.connect(gain).connect(destination);oscillator.start();nodes.push(oscillator,gain);return destination.stream;
 }});
 RecordingCapture.prototype.begin=function(startFrame,...args){capture=this;const at=startFrame/this.context.sampleRate;for(let beat=0;beat<8;beat++){const time=at+.04+beat*.5;gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.4,time+.002);gain.gain.setValueAtTime(.4,time+.02);gain.gain.linearRampToValueAtTime(0,time+.04)}return begin.call(this,startFrame,...args)};
 try{
  const firstId=project().loopStudio.layers[0].trackId,first=()=>rowFor(firstId);set('[data-loop-count-in]','1');first().querySelector('[data-loop-capture-mode]').value='user';first().querySelector('[data-loop-mic-record]').click();await wait(()=>capture?.state==='recording'&&first().querySelector('[data-loop-state]').textContent==='Counting in','Free count-in');check(capture.frames===0,'Free capture included count-in PCM');await wait(()=>first().querySelector('[data-loop-state]').textContent==='Recording','first Free capture');const startTime=capture.context.currentTime;await wait(()=>capture.context.currentTime-startTime>4.02,'rhythmic Free take',8000);first().querySelector('[data-loop-mic-finish]').click();await wait(()=>project().tracks[0].clips.some(clip=>clip.recording),'first Free commit');
  const original=project().tracks[0].clips.find(clip=>clip.recording);check(original.freeDurationSeconds===original.recording.frames/original.recording.sampleRate,'First Free duration changed');
  const tap=globalThis.__ehsAudioAnalyzers.find(item=>item.context===capture.context).analyser;
  const loudest=async seconds=>{const end=capture.context.currentTime+seconds;let peakRms=0;while(capture.context.currentTime<end){const data=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(data);peakRms=Math.max(peakRms,Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length));await sleep(25)}return peakRms};
  const firstPlaybackRms=await loudest(.8);check(firstPlaybackRms>.01&&globalPlayClicks===0,'First Free take did not start audibly without global Play');
  $('[data-loop-create="microphone"]').click();const secondId=project().loopStudio.layers[1].trackId,second=()=>rowFor(secondId);set('[data-loop-count-in]','0');second().querySelector('[data-loop-capture-mode]').value='user';second().querySelector('[data-loop-mic-record]').click();await wait(()=>capture.state==='recording'&&second().querySelector('[data-loop-state]').textContent==='Recording','second Free capture');const continuingRms=await loudest(.65);check(continuingRms>.01,'Prior loop stopped while second layer recorded');second().querySelector('[data-loop-mic-finish]').click();await wait(()=>project().tracks[1].clips.some(clip=>clip.recording),'second Free commit');
  const sourcesBefore=(await readClosureAudio({render:false})).assets;
  first().querySelector('[data-loop-suggest-tempo]').click();await wait(()=>first().querySelector('[data-tempo-value]'),'rhythmic tempo suggestion');const suggested=Number(first().querySelector('[data-tempo-value]').value);check(Math.abs(suggested-120)<3,'Transient suggestion missed the 120 BPM input');first().querySelector('[data-tempo-reject]').click();check(project().bpm===120,'Reject changed project tempo');
  first().querySelector('[data-loop-suggest-tempo]').click();await wait(()=>first().querySelector('[data-tempo-value]'),'second suggestion');set(first().querySelector('[data-tempo-value]'),'100');set(first().querySelector('[data-tempo-bars]'),'3');let confirmations=0;
  window.confirm=()=>{confirmations++;return false};first().querySelector('[data-tempo-accept]').click();check(project().bpm===120&&confirmations===1,'Tempo changed without confirmation with existing layers');window.confirm=()=>{confirmations++;return true};first().querySelector('[data-tempo-accept]').click();await wait(()=>project().bpm===100,'explicit tempo correction');
  const sourcesAfter=(await readClosureAudio({render:false})).assets;check(JSON.stringify(sourcesBefore)===JSON.stringify(sourcesAfter),'Tempo suggestion modified original audio');check(project().loopStudio.layers[0].bars===3,'Corrected bar count was not applied');
  $('[data-loop-stop]').click();check(globalPlayClicks===0,'Immediate looping required global Play');
  return{countInHonored:true,firstFreeDuration:original.freeDurationSeconds,firstPlaybackRms,continuingRms,secondLayerJoined:true,globalPlayClicks,suggestedBpm:suggested,correctedBpm:project().bpm,correctedBars:3,rejectPreservedTempo:true,confirmationRequired:true,confirmations,originalAudioSha256Unchanged:true};
 }finally{RecordingCapture.prototype.begin=begin;for(const node of nodes){try{node.stop?.()}catch{}node.disconnect()}}
}

export async function runPendingLoopFinishSafety(){
 const {RecordingCapture}=await moduleOf('recording-capture.js'),begin=RecordingCapture.prototype.begin,captures=[];let capture;
 RecordingCapture.prototype.begin=function(...args){capture=this;observeCapture(this);captures.push(this);return begin.apply(this,args)};
 try{
  await import('/tests/live-looping-browser.js').then(module=>module.createLoopStudioBeforeAuditProject());
  const layer=project().loopStudio.layers.find(layer=>layer.sourceType==='microphone'),row=()=>rowFor(layer.trackId),takes=()=>project().tracks.find(track=>track.id===layer.trackId).clips.filter(clip=>clip.recording&&clip.loopStudio),original=structuredClone(takes()[0]);
  row().querySelector('[data-loop-overdub]').click();
  const start=async()=>{set('[data-loop-count-in]','0');row().querySelector('[data-loop-capture-mode]').value='user';if(!row().querySelector('[data-loop-layer-sync]').checked)row().querySelector('[data-loop-layer-sync]').click();row().querySelector('[data-loop-mic-record]').click();await wait(()=>row().querySelector('[data-loop-state]').textContent==='Recording'&&capture.frames>4096,'pending-Finish input');row().querySelector('[data-loop-mic-finish]').click();await wait(()=>row().querySelector('[data-loop-state]').textContent.includes('next bar'),'quantized Finish pending')};
  await start();const clockAtEmergency=capture.context.currentTime;row().querySelector('[data-loop-mic-stop]').click();await wait(()=>takes().length===2,'emergency shortened Finish');const emergency=takes().at(-1);
  check(emergency.recording.frames<emergency.recording.sampleRate*.75,'Emergency Stop waited for the pending bar boundary');check(JSON.stringify(takes()[0])===JSON.stringify(original),'Emergency Stop changed the saved prior take');
  const ids=takes().map(clip=>clip.id);await start();row().querySelector('[data-loop-mic-cancel]').click();await sleep(250);check(JSON.stringify(takes().map(clip=>clip.id))===JSON.stringify(ids),'Cancel during pending Finish committed an orphan take');check(!row().querySelector('[data-loop-mic-record]').disabled&&!row().querySelector('[data-loop-state]').textContent.includes('Recovery'),'Cancel left a stuck/recovery state');
  check(captures.every(capture=>capture.stream===null&&capture.node===null&&observedCaptureResources.get(capture).stream.getTracks().every(track=>track.readyState==='ended')&&observedCaptureResources.get(capture).node.port.onmessage===null&&capture.onStopContextState==null),'Pending Finish leaked input resources');$('[data-loop-stop]').click();
  return{emergencyFrames:emergency.recording.frames,sampleRate:emergency.recording.sampleRate,emergencyCaptureSeconds:emergency.recording.frames/emergency.recording.sampleRate,clockAtEmergency,pendingFinishShortened:true,cancelPendingPreservedTakes:true,committedTakes:ids.length,priorTakeUnchanged:true,streamsAndHandlersReleased:true};
 }finally{RecordingCapture.prototype.begin=begin}
}
