const $=selector=>document.querySelector(selector);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const wait=async(predicate,label,timeout=16000)=>{const end=Date.now()+timeout;while(!predicate()){if(Date.now()>end)throw new Error(`${label}: ${$('#toast')?.textContent}`);await sleep(20)}};
const moduleOf=name=>import(`/assets/${$('meta[name="ehs-build"]').content}/src/${name}`);
const project=()=>JSON.parse(localStorage.getItem('pulse-project'));
const click=selector=>{const target=$(selector);if(!target||target.disabled)throw new Error(`Unavailable control: ${selector}`);target.click()};
const set=(selector,value)=>{const target=$(selector);target.value=value;target.dispatchEvent(new Event('change',{bubbles:true}))};

export async function readPwaIdentity(){
 const saved=project(),db=await new Promise((resolve,reject)=>{const r=indexedDB.open('pulse-studio-v1',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 try{
  const takes=[];
  for(const track of saved.tracks)for(const clip of track.clips.filter(item=>item.recording)){
   const blob=await new Promise((resolve,reject)=>{const r=db.transaction('assets').objectStore('assets').get(clip.asset);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   if(!blob)throw new Error(`Missing saved audio ${clip.asset}`);
   const sha256=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
   takes.push({id:clip.id,asset:clip.asset,frames:clip.recording.frames,sha256});
  }
  return{projectId:saved.id,trackIds:saved.tracks.map(track=>track.id),loopStudio:saved.loopStudio,takes};
 }finally{db.close()}
}

export async function preparePwaClosure(){
 window.confirm=()=>true;click('#newProject');if($('#newProjectDialog').open)click('#discardAndNew');
 await wait(()=>project().tracks.length===0,'new project');
 const {AudioEngine}=await moduleOf('audio.js'),{RecordingCapture}=await moduleOf('recording-capture.js');
 const {RecordingStudio}=await moduleOf('recording-studio.js');
 const init=AudioEngine.prototype.init;let engine,studio,capture,action='',quota=false,releaseGate=null;
 AudioEngine.prototype.init=async function(...args){engine=this;return init.apply(this,args)};
 const mount=RecordingStudio.prototype.mount;RecordingStudio.prototype.mount=function(...args){studio=this;return mount.apply(this,args)};
 const begin=RecordingCapture.prototype.begin;RecordingCapture.prototype.begin=function(...args){capture=this;return begin.apply(this,args)};
 const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(quota&&args[0] instanceof Blob)throw new DOMException('QA quota fault','QuotaExceededError');return put.apply(this,args)};
 const source=new AudioContext();await source.resume();
 const streams=[];
 Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{const destination=source.createMediaStreamDestination(),oscillator=source.createOscillator(),gain=source.createGain();oscillator.frequency.value=523.25;gain.gain.value=.18;oscillator.connect(gain).connect(destination);oscillator.start();streams.push(destination.stream);return destination.stream}});
 click('[data-view="loop"]');click('[data-loop-create="microphone"]');click('[data-loop-create="sampler"]');
 const mic=()=>$('.loop-card-microphone');
 const setMic=(sync=false)=>{set('[data-loop-count-in]','0');mic().querySelector('[data-loop-capture-mode]').value=sync?'fixed':'user'};
 setMic();mic().querySelector('[data-loop-mic-record]').click();await wait(()=>capture?.frames>12000,'initial PCM');mic().querySelector('[data-loop-mic-finish]').click();await wait(()=>project().tracks.some(track=>track.clips.some(clip=>clip.recording)),'initial take saved');
 click('[data-loop-stop]');click('#saveProject');
 mic().querySelector('[data-loop-overdub]').click();click('#saveProject');
 const enter=async kind=>{
  action=kind;
  if(kind==='dirty'){set('#projectName','PWA safety project');return}
  if(kind==='play'){click('[data-loop-play]');await wait(()=>engine.playing,'playback');return}
  if(kind==='mic'||kind==='countin'||kind==='recovery'){
   setMic(kind==='countin');if(kind==='countin')set('[data-loop-count-in]','2');
   quota=kind==='recovery';capture=null;mic().querySelector('[data-loop-mic-record]').click();
   await wait(()=>capture?.state==='recording','microphone begin');
   if(kind==='countin')await wait(()=>mic().querySelector('[data-loop-state]').textContent==='Counting in','count-in');
   else await wait(()=>capture.frames>12000,'microphone frames');
   if(kind==='recovery'){mic().querySelector('[data-loop-mic-stop]').click();await wait(()=>!mic().querySelector('[data-loop-mic-retry]').hidden,'buffered recovery')}
   return;
  }
  if(kind==='instrument'){set('[data-loop-count-in]','0');click('.loop-card-sampler [data-loop-record]');await wait(()=>$('.loop-card-sampler [data-loop-record]').disabled,'instrument capture');return}
  if(kind==='studio'||kind==='finalizing'){
   click('[data-view="recording"]');click('#newRecordingTrack');click('#recordingArm');set('#recordingCountIn','0');capture=null;
   click('#studioRecord');await wait(()=>studio.state==='recording'&&capture?.frames>12000,'studio capture');
   if(kind==='finalizing'){
    const store=studio.storeAsset;studio.storeAsset=async(...args)=>{await new Promise(resolve=>releaseGate=resolve);return store(...args)};
    click('#studioStop');await wait(()=>releaseGate&&studio.state==='saving','studio finalization');studio.storeAsset=store;
   }
   return;
  }
  if(kind==='archive'){
   const digest=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=async(...args)=>{await new Promise(resolve=>releaseGate=resolve);return digest(...args)};
   click('#saveEhs');await wait(()=>releaseGate,'archive digest');crypto.subtle.digest=digest;return;
  }
  if(kind==='refit'){
   // Recovery intentionally added an overdub to the microphone. Preserve both takes;
   // create a separate one-take source for the deliberately single-Replace refit.
   const asset=project().tracks.find(track=>track.id===mic().dataset.loopTrack).clips.find(clip=>clip.loopStudio).asset;click('[data-loop-create="audio"]');const row=[...document.querySelectorAll('.loop-card-audio')].at(-1),choice=row.querySelector('[data-loop-sample]');choice.value=asset;choice.dispatchEvent(new Event('change',{bubbles:true}));row.querySelector('[data-loop-assign]').click();await wait(()=>project().tracks.find(track=>track.id===row.dataset.loopTrack).clips.some(clip=>clip.loopStudio),'independent refit source');
   $(`[data-loop-track="${row.dataset.loopTrack}"] [data-loop-refit]`).click();await wait(()=>!!$('.loop-refit-dialog[open]'),'real refit dialog');click('[data-refit-preview]');await wait(()=>$('.loop-refit-dialog output').textContent.includes('Previewing'),'prepared original-based refit');return;
  }
  if(kind==='analysis'||kind==='warp'){
   const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(data,...args){if((kind==='warp'&&data.operation==='rhythmic-sync')||(kind==='analysis'&&data.operation==='analysis')){Worker.prototype.postMessage=send;releaseGate=()=>send.call(this,data,...args);return}return send.call(this,data,...args)};
   if(kind==='analysis'){[...mic().querySelectorAll('button')].find(button=>button.textContent==='Analyze timing (experimental)').click()}
   else{mic().querySelector('[data-loop-timing]').click();click('[data-timing-enabled]');click('[data-timing-prepare]')}
   await wait(()=>!!releaseGate,`real ${kind} worker request`);return;
  }
  if(kind==='input-processing'||kind==='derived-save'){
   click('[data-view="recording"]');click('#newRecordingTrack');click('#recordingArm');set('#recordingCountIn','0');set('[data-recording-profile]','smart');set('[data-recording-gain]','12');
   if(kind==='input-processing'){const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(data,...args){if(typeof data.apply==='boolean'){Worker.prototype.postMessage=send;releaseGate=()=>send.call(this,data,...args);return}return send.call(this,data,...args)}}
   else{const store=studio.storeAsset;studio.storeAsset=async(...args)=>{if(args[1]?.name?.includes('Processed.wav'))await new Promise(resolve=>releaseGate=resolve);return store(...args)};globalThis.__restoreDerivedStore=()=>studio.storeAsset=store}
   capture=null;click('#studioRecord');await wait(()=>studio.state==='recording'&&capture?.frames>12000,'new processing input');click('#studioStop');await wait(()=>!!releaseGate,`real ${kind} pending`);return;
  }
  throw new Error(`Unknown PWA action ${kind}`);
 };
 const leave=async()=>{
  if(releaseGate){releaseGate();releaseGate=null}
  if(action==='studio'){click('#studioCancel');await wait(()=>studio.state==='idle','cancel studio')}
  if(action==='finalizing')await wait(()=>studio.state==='idle','finish studio');
  if(action==='recovery'){quota=false;mic().querySelector('[data-loop-mic-retry]').click();await wait(()=>!mic().querySelector('[data-loop-mic-record]').disabled,'retry committed')}
  if(action==='mic'||action==='countin'){mic().querySelector('[data-loop-mic-cancel]').click();await wait(()=>!mic().querySelector('[data-loop-mic-record]').disabled,'cancel microphone')}
  if(action==='archive')await wait(()=>!$('#saveEhs').disabled,'archive completed');
  if(action==='refit')click('[data-refit-cancel]');
  if(action==='analysis'){const cancel=[...mic().querySelectorAll('button')].find(button=>button.textContent==='Cancel analysis');cancel?.click();await wait(()=>cancel?.hidden===true,'analysis cancelled')}
  if(action==='warp')click('[data-timing-cancel]');
  if(action==='input-processing'||action==='derived-save'){await wait(()=>studio.state==='idle','processed recording stored');globalThis.__restoreDerivedStore?.();globalThis.__restoreDerivedStore=null;set('[data-recording-profile]','raw');click('[data-view="loop"]')}
  if(action==='studio'||action==='finalizing')click('[data-view="loop"]');
  click('[data-loop-stop]');click('#saveProject');await sleep(100);
  if((await moduleOf('audio-jobs.js')).audioPreparationJobs.size||(await moduleOf('audio-timing-job.js')).timingAnalysisJobs.size)throw new Error('Audio preparation job retained after resolving PWA blocker.');
  if(streams.some(stream=>stream.getTracks().some(track=>track.readyState!=='ended')))throw new Error('Input stream leaked after PWA blocker.');
 };
 globalThis.__pwaClosure={enter,leave,identity:readPwaIdentity};
 return readPwaIdentity();
}
