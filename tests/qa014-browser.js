import {AudioEngine,createTrackEffect} from '../src/audio.js';
import {createPortableProjectArchive,openPortableProjectArchive} from '../src/portable-project.js';
import {instrumentBuffers,instrumentFixture} from './instrument-fixture.js';

const check=(condition,message)=>{if(!condition)throw new Error(message)};
const waitFor=async(predicate,label)=>{
 const deadline=performance.now()+60000;
 while(!predicate()){
  if(performance.now()>deadline)throw new Error(`Timed out waiting for ${label}.`);
  await new Promise(resolve=>setTimeout(resolve,25));
 }
};
const readProject=()=>JSON.parse(localStorage.getItem('pulse-project'));
const importArchive=blob=>{
 const input=document.querySelector('#importEhs'),transfer=new DataTransfer();
 transfer.items.add(new File([blob],'qa-01.4.ehs',{type:'application/zip'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
};
const clickTouch=(element,pointerId=71)=>{
 const rect=element.getBoundingClientRect(),init={bubbles:true,cancelable:true,pointerId,pointerType:'touch',isPrimary:true,button:0,clientX:rect.left+Math.min(16,rect.width/2),clientY:rect.top+rect.height/2};
 element.dispatchEvent(new PointerEvent('pointerdown',init));
 document.dispatchEvent(new PointerEvent('pointerup',init));
};
const setValue=(element,value,eventName='change')=>{element.value=String(value);element.dispatchEvent(new Event(eventName,{bubbles:true}))};
const rms=buffer=>{
 let squares=0,count=0;
 for(let channel=0;channel<buffer.numberOfChannels;channel++)for(const value of buffer.getChannelData(channel)){squares+=value*value;count++}
 return Math.sqrt(squares/count);
};

export async function runQA014ConnectedAcceptance(){
 await waitFor(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),'application startup');
 const context=new OfflineAudioContext(2,1,44100),fixture=instrumentFixture(),buffers=instrumentBuffers(context),audio=fixture.audio;
 const stereo=context.createBuffer(2,44100,44100);
 for(let frame=0;frame<stereo.length;frame++){
  stereo.getChannelData(0)[frame]=.25*Math.sin(2*Math.PI*220*frame/44100);
  stereo.getChannelData(1)[frame]=.12*Math.sin(2*Math.PI*330*frame/44100);
 }
 buffers.set('stereo-tone',stereo);
 audio.clips=[
  {id:'qa-short',asset:'stereo-tone',bar:0,start:0,end:1,rate:1,gain:.8},
  {id:'qa-loop',asset:'stereo-tone',bar:.5,start:0,end:1,rate:1,gain:.7,loop:true,duration:1,loopOffset:.2}
 ];
 const delay=createTrackEffect('delay','qa-master-delay');Object.assign(delay.params,{time:.1,feedback:.25,mix:.5,sync:false});
 fixture.project.id='qa-014-connected';fixture.project.name='QA-01.4 Connected Regression';fixture.project.schemaVersion=2;
 fixture.project.loop=true;fixture.project.loopStart=.5;fixture.project.loopEnd=2.5;
 fixture.project.masterFx={effects:[delay]};
 fixture.project.mastering={limiter:{enabled:false},multiband:{enabled:false},saturation:{enabled:false},imager:{enabled:false}};
 const archive=await createPortableProjectArchive(fixture.project,{audioBuffers:buffers});
 importArchive(archive);
 await waitFor(()=>document.querySelector('#toast')?.textContent.startsWith('Portable project opened'),'project import');
 const original=readProject(),audioTrack=original.tracks.find(track=>track.id===audio.id),short=audioTrack.clips.find(clip=>clip.id==='qa-short');
 check(original.masterFx.effects.length===1&&original.loop&&original.tracks.length===3,'Imported project lost Master FX, loop state, or tracks.');
 await waitFor(()=>document.querySelector('#masterWaveformStatus')?.textContent.includes('Final output'),'processed Master waveform');

 // Select on the mobile pointer path and edit a clip shorter than its touch target.
 const clipElement=document.querySelector('[data-clip="qa-short"]');check(clipElement,'Short source clip did not render.');clickTouch(clipElement);
 await waitFor(()=>document.querySelector('[data-clip-boundary="end"]'),'precise mobile trim controls');
 const endInput=document.querySelector('[data-clip-boundary="end"]');setValue(endInput,.0625);
 let edited=readProject().tracks[0].clips.find(clip=>clip.id==='qa-short');
 check(Math.abs((edited.end-edited.start)*120/60-.0625)<1e-9,'A 1/64-note trim was rounded to a larger duration.');
 let shortElement=document.querySelector('[data-clip="qa-short"]');
 check(shortElement.classList.contains('clip-micro')&&parseFloat(shortElement.style.width)>=3,'Sub-pixel clip lost its visible/selectable presentation width.');
 const initialMicroWidth=parseFloat(shortElement.style.width);
 document.querySelector('#zoomIn').click();
 shortElement=document.querySelector('[data-clip="qa-short"]');
 check(parseFloat(shortElement.style.width)>initialMicroWidth&&Math.abs((readProject().tracks[0].clips.find(clip=>clip.id==='qa-short').end)*2-.0625)<1e-9,'Zoom changed musical duration or failed to update clip geometry.');
 document.querySelector('#undoArrangement').click();
 check(readProject().tracks[0].clips.find(clip=>clip.id==='qa-short').end===1,'Precise trim Undo failed.');
 document.querySelector('#redoArrangement').click();
 check(Math.abs(readProject().tracks[0].clips.find(clip=>clip.id==='qa-short').end*2-.0625)<1e-9,'Precise trim Redo failed.');
 const finalShortDurationBeats=readProject().tracks[0].clips.find(clip=>clip.id==='qa-short').end*2,finalMicroWidth=parseFloat(document.querySelector('[data-clip="qa-short"]').style.width);

 // Compact rows retain exact geometry and only hide waveform presentation.
 const trackRow=document.querySelector('.track-label[data-track="0"]').closest('.track-row'),expandedHeight=trackRow.getBoundingClientRect().height;
 trackRow.querySelector('.track-minimize').click();
 const compactHeight=trackRow.getBoundingClientRect().height;
 check(compactHeight===36&&readProject().tracks[0].clips.some(clip=>clip.id==='qa-short'),'Compact track hid or changed its audio clip.');
 trackRow.querySelector('.track-minimize').click();
 check(trackRow.getBoundingClientRect().height===expandedHeight&&expandedHeight===84,'Expand did not restore the 84 px lane.');
 const masterRow=document.querySelector('.master-track-row'),playhead=document.querySelector('#playhead');
 const playheadAligned=()=>Math.abs(playhead.getBoundingClientRect().bottom-masterRow.getBoundingClientRect().bottom)<1;
 check(playheadAligned(),'Arrangement playhead does not reach the Master row bottom.');
 masterRow.querySelector('.track-minimize').click();
 check(masterRow.getBoundingClientRect().height===36&&playheadAligned(),'Minimized Master row broke playhead alignment.');
 masterRow.querySelector('.track-minimize').click();
 check(masterRow.getBoundingClientRect().height===84&&playheadAligned(),'Expanded Master row broke playhead alignment.');

 // Master export boundaries have an exact numeric path independent of snap.
 document.querySelector('.master-track-label .track-select').click();
 await waitFor(()=>document.querySelector('#masterRangeStart'),'precise Master range controls');
 setValue(document.querySelector('#masterRangeStart'),.125);
 setValue(document.querySelector('#masterRangeEnd'),4.625);
 let saved=readProject();
 check(saved.masterRange.startBeat===.125&&saved.masterRange.endBeat===4.625,'Precise Master range was snapped or not persisted.');
 const beforeProject=JSON.parse(JSON.stringify(saved)),beforeBuffers=new Map(buffers),engine=new AudioEngine();engine.masterSettings.volume=1;
 const processed=await engine.render(beforeProject,beforeBuffers),withoutEffect=JSON.parse(JSON.stringify(beforeProject));withoutEffect.masterFx.effects=[];
 const dry=await engine.render(withoutEffect,beforeBuffers);let masterFxDifference=0;
 for(let frame=0;frame<processed.length;frame++)masterFxDifference=Math.max(masterFxDifference,Math.abs(processed.getChannelData(0)[frame]-dry.getChannelData(0)[frame]));
 check(masterFxDifference>1e-4,'Master Track Effects did not change offline output.');
 const halfGainEngine=new AudioEngine();halfGainEngine.masterSettings.volume=.5;
 const halfGain=await halfGainEngine.render(beforeProject,beforeBuffers);
 check(Math.abs(rms(halfGain)/rms(processed)-.5)<.015,'Master gain was not applied once through the authoritative bus.');
 const packed=await openPortableProjectArchive(archive);
 check(packed.project.masterFx.effects.length===1&&packed.project.loop,'EHS input fixture did not preserve the effects/loop state.');

 // Rapid effect changes should settle to one waveform render cycle: final mix + one isolated audio stem.
 const originalRender=AudioEngine.prototype.render,renderCalls=[];
 AudioEngine.prototype.render=async function(project,...args){const started=performance.now();try{return await originalRender.call(this,project,...args)}finally{renderCalls.push({tracks:project.tracks.length,durationMs:performance.now()-started})}};
 try{
  const control=document.querySelector('[data-effect-param="0"][data-param="time"]');check(control,'Master delay time control is missing.');
  for(const value of [.11,.12,.13,.14,.15,.16,.17,.18]){setValue(control,value,'input');await new Promise(resolve=>setTimeout(resolve,25))}
  await waitFor(()=>document.querySelector('#masterWaveformStatus')?.textContent.includes('Final output'),'debounced output waveform render');
  check(renderCalls.length<=2,`Rapid effect edits started ${renderCalls.length} full renders instead of one debounced mix/stem cycle.`);
 }finally{AudioEngine.prototype.render=originalRender}

 // Export custom range as WAV and MP3; the custom range includes the selected material and FX tail.
 const captured=[];let downloadMode='',wav,mp3,wavDecoded,mp3Decoded;const anchorClick=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){
  if(downloadMode&&this.download.endsWith(downloadMode)){
   const entry={name:this.download,blob:null};captured.push(entry);fetch(this.href).then(response=>response.blob()).then(blob=>entry.blob=blob);return;
  }
  return anchorClick.call(this);
 };
 try{
  document.querySelector('[data-view="export"]').click();
  await waitFor(()=>document.querySelector('#exportStart'),'Export Studio');
  const exportOne=async(format,ext)=>{
   const chooser=document.querySelector('#exportFormat');if(chooser.value!==format)setValue(chooser,format);
   await waitFor(()=>document.querySelector('#exportStart'),'export controls');
   downloadMode=ext;const prior=captured.length;document.querySelector('#exportStart').click();
   await waitFor(()=>captured.length>prior&&captured.at(-1).blob,'export file');
   return captured.at(-1);
  };
  wav=await exportOne('wav','.wav');const wavContext=new OfflineAudioContext(2,1,44100);wavDecoded=await wavContext.decodeAudioData(await wav.blob.arrayBuffer());
  const expectedSeconds=(4.625-.125)*60/120+.3;
  check(Math.abs(wavDecoded.duration-expectedSeconds)<=1/44100&&rms(wavDecoded)>.001&&wavDecoded.numberOfChannels===2,'Range WAV duration, stereo, tail, or audible material is incorrect.');
  mp3=await exportOne('mp3','.mp3');mp3Decoded=await wavContext.decodeAudioData(await mp3.blob.arrayBuffer());
  check(Math.abs(mp3Decoded.duration-expectedSeconds)<.06&&rms(mp3Decoded)>.001&&mp3Decoded.numberOfChannels===2,'Range MP3 duration, stereo, or audible material is incorrect.');
 }finally{HTMLAnchorElement.prototype.click=anchorClick;downloadMode=''}

 // A portable EHS save contains the exact range and current ordered Master chain.
 let ehsBlob=null;const anchorClick2=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(this.download.endsWith('.ehs')){fetch(this.href).then(response=>response.blob()).then(blob=>ehsBlob=blob);return}return anchorClick2.call(this)};
 try{const menu=document.querySelector('.project-menu');if(menu&&!menu.open)menu.querySelector('summary').click();document.querySelector('#saveEhs').click();await waitFor(()=>ehsBlob,'portable .EHS download')}
 finally{HTMLAnchorElement.prototype.click=anchorClick2}
 const reopened=await openPortableProjectArchive(ehsBlob),portableRange=reopened.project.masterRange;
 check(portableRange.startBeat===.125&&portableRange.endBeat===4.625&&reopened.project.masterFx.effects.length===1,'EHS round-trip changed the Master range or effect order.');
 check(!document.querySelector('[data-clip="qa-short"] canvas')||getComputedStyle(document.querySelector('[data-clip="qa-short"] canvas')).display==='none','Micro clip waveform presentation was not simplified safely.');
 return{
  browser:navigator.userAgent,shortDurationBeats:finalShortDurationBeats,microWidthPx:finalMicroWidth,
  trimUndoRedo:true,zoomGeometry:true,compactHeight:compactHeight,expandedHeight,masterPlayheadAligned:true,preciseMasterRange:portableRange,
  masterFxDifference,masterGainRatio:rms(halfGain)/rms(processed),rapidEffectEdits:8,waveformRenderCalls:renderCalls.length,
  wav:{bytes:wav.blob.size,duration:wavDecoded.duration,rms:rms(wavDecoded),channels:wavDecoded.numberOfChannels},
  mp3:{bytes:mp3.blob.size,duration:mp3Decoded.duration,rms:rms(mp3Decoded),channels:mp3Decoded.numberOfChannels},
  waveformRenderDurationsMs:renderCalls.map(call=>call.durationMs),
  ehs:{bytes:ehsBlob.size,range:portableRange,masterEffects:reopened.project.masterFx.effects.map(effect=>effect.type)},loopRangeSemantics:'Clip loops preserve source phase; transport loop does not repeat during offline export.'
 };
}

export async function runQA014PerformanceProfile(){
 const {runPerformanceBenchmark}=await import('./performance-fixture.js');
 return runPerformanceBenchmark('small',{playback:false,exportAudio:true});
}

export async function runQA014LayoutSmoke(){
 await waitFor(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),'application startup');
 const width=document.documentElement.clientWidth,height=document.documentElement.clientHeight,overflow=document.documentElement.scrollWidth-width;
 check(Math.abs(width-innerWidth)<=1,'Responsive viewport did not apply.');
 check(overflow<=1,`Page has ${overflow}px of horizontal overflow at ${width}x${height}.`);
 return{width,height,documentWidth:document.documentElement.scrollWidth,overflow};
}
