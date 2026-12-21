import {performanceInputEvents} from './performance-input-events.js';
import {createInstrumentClip,instrumentType,isInstrumentClip,makePatternIndependent,patternForClip} from './instrument-clips.js';
import {renderProfessionalLoopStudio} from './loop-studio-view.js';
import {attachLoopBacking} from './loop-backing.js';
import {inferSmartLoop,fitSmartNotes} from './smart-loop.js';

export const LOOP_LENGTHS=Object.freeze([1,2,3,4,6,8,12,16]);
export function finishSmartCapturesBeforeStop(captures,finish){
 const ids=[...captures.values()].filter(capture=>capture.mode==='smart'&&capture.startTime!==null).map(capture=>capture.track.id);
 for(const id of ids)finish(id);
 return ids.length;
}
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
export function commonLoopBars(lengths,{maximum=64}={}){
 if(!Array.isArray(lengths)||lengths.some(n=>!Number.isInteger(n)||n<1||n>16))throw new RangeError('Loop lengths must be integer bars from 1 to 16.');
 const bars=lengths.reduce((value,n)=>value/gcd(value,n)*n,1);
 if(bars>maximum)throw new RangeError(`Combined loop cycle (${bars} bars) exceeds the ${maximum}-bar scheduling bound.`);
 return bars;
}
/** Leave the capture port a real scheduling window before a musical boundary. */
export function planLoopCaptureStart({audioTime,position,bpm,countInBars=0,quantized=false,leadSeconds=.05}){
 if(![audioTime,position,bpm,countInBars,leadSeconds].every(Number.isFinite)||audioTime<0||position<0||bpm<40||bpm>240||!Number.isInteger(countInBars)||countInBars<0||countInBars>2||leadSeconds<.01||leadSeconds>.5)throw new RangeError('Invalid Loop capture start window.');
 const currentBeat=position*bpm/60,leadBeats=leadSeconds*bpm/60;
 const startBeat=quantized?(Math.floor((currentBeat+leadBeats)/4)+1+countInBars)*4:currentBeat+leadBeats+countInBars*4;
 const delay=(startBeat-currentBeat)*60/bpm;
 return{startBeat,startTime:audioTime+delay,startPosition:position+delay,delay};
}
export function quantizeBeat(beat,grid=0.25){if(!Number.isFinite(beat)||beat<0||!Number.isFinite(grid)||grid<=0)throw new RangeError('Beat and quantization grid must be positive.');return Math.round(beat/grid)*grid}
export function beatAtAudioTime(audioTime,startTime,bpm){if(![audioTime,startTime,bpm].every(Number.isFinite)||bpm<=0)throw new RangeError('Invalid audio clock mapping.');return Math.max(0,(audioTime-startTime)*bpm/60)}
export function loopLayerPhase(positionSeconds,bpm,bars,phaseBars=0){
 if(!Number.isFinite(positionSeconds)||positionSeconds<0||!Number.isFinite(bpm)||bpm<40||bpm>240||!Number.isInteger(bars)||bars<1||bars>16||!Number.isFinite(phaseBars)||phaseBars<0||phaseBars>=bars)throw new RangeError('Invalid shared-clock loop phase.');
 const phaseBarsAtTime=(positionSeconds*bpm/240+phaseBars)%bars,barIndex=Math.floor(phaseBarsAtTime);
 return{barIndex,progress:phaseBarsAtTime-barIndex,phaseBars:phaseBarsAtTime};
}
export function createLoopPlaybackProject(project,{continuous=false}={}){
 const layers=project.loopStudio?.layers||[],bars=layers.length?commonLoopBars(layers.map(layer=>layer.bars)):4;
 return{...project,loopStudioPlayback:true,loop:!continuous,loopStart:0,loopEnd:bars,tracks:attachLoopBacking(project,project.tracks.map(track=>{
  const layer=layers.find(item=>item.trackId===track.id);if(!layer)return{...track,clips:[]};
  const phase=layer.phaseBars||0;
  return{...track,clips:(track.clips||[]).filter(clip=>clip.loopStudio).map(source=>{
   const clip={...source,phaseBars:phase};
   // Persisted admission may be many elapsed cycles into an earlier live session.
   // A recurring Free phase must still start correctly after transport reset.
   if(Number.isFinite(clip.freeDurationSeconds)&&clip.freeDurationSeconds>0)clip.freePhaseSeconds=Math.max(0,Number(clip.freePhaseSeconds)||0)%clip.freeDurationSeconds;
   if(isInstrumentClip(clip)){clip.bar=phase;clip.durationBeats=continuous?Infinity:Math.max(1/960,(bars-phase)*4);clip.offsetBeats=0}
   return clip;
  })};
 }))};
}

/** Schedule a count-in and one full take of click audio against the shared AudioContext clock. */
export function scheduleLoopMetronome(context,startTime,bpm,{countInBars=0,takeBars=1,volume=.15,mode='take'}={}){
 if(!context||!Number.isFinite(startTime)||!Number.isFinite(bpm)||bpm<40||bpm>240||!Number.isInteger(countInBars)||countInBars<0||countInBars>2||!LOOP_LENGTHS.includes(takeBars)||!Number.isFinite(volume)||volume<0||volume>.5)throw new RangeError('Invalid loop metronome settings.');
 if(!['off','count-in','take'].includes(mode))throw new RangeError('Invalid loop metronome mode.');
 const beat=60/bpm,nodes=[],beats=mode==='off'?0:(countInBars+(mode==='take'?takeBars:0))*4;
 for(let index=0;index<beats;index++){
  const at=startTime+index*beat,accent=index%4===0,osc=context.createOscillator(),gain=context.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(accent?1320:880,at);gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume*(accent?1:.72),at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+.045);osc.connect(gain).connect(context.destination);osc.start(at);osc.stop(at+.05);nodes.push(osc,gain);osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 return ()=>{for(const node of nodes){try{node.stop?.();node.disconnect()}catch{}}};
}

/** Captures the already-playing Sampler/Drum Rack voices as editable instrument notes. */
export class LoopInstrumentCapture{
 constructor({project,track,bars,bpm,idFactory,onChange=()=>{},events=performanceInputEvents,overdub=true,mode='fixed',family='binary'}){
  if(!project||!track||!['sampler','drumRack'].includes(instrumentType(track)))throw new TypeError('Select a Sampler or Drum Rack track.');
  if(!LOOP_LENGTHS.includes(bars)||!Number.isFinite(bpm)||bpm<40||bpm>240)throw new RangeError('Unsupported loop length or tempo.');
  this.project=project;this.track=track;this.bars=bars;this.bpm=bpm;this.idFactory=idFactory;this.onChange=onChange;this.overdub=Boolean(overdub);this.mode=mode==='smart'?'smart':'fixed';this.family=family;this.startTime=null;this.active=new Map();this.notes=[];this.take=null;this.unsubscribe=events.subscribe(event=>this.handle(event));
 }
 start(audioTime){if(!Number.isFinite(audioTime)||audioTime<0)throw new RangeError('Capture start must use AudioContext time.');this.startTime=audioTime;this.onChange('recording')}
 handle(event){
  if(this.startTime===null||event.trackId!==this.track.id||!['note','pad'].includes(event.kind))return;
  const key=event.pointerId;if(key===undefined)return;
  if(event.type==='noteOn'){
   if(event.audioTime<this.startTime)return;
   const beat=beatAtAudioTime(event.audioTime,this.startTime,this.bpm),length=(this.mode==='smart'?16:this.bars)*4;
   if(beat>=length)return;
   this.active.set(key,{beat:this.mode==='smart'?beat:quantizeBeat(beat),velocity:Math.max(0,Math.min(1,event.velocity??1)),midi:event.midi,padId:event.padId,started:event.audioTime});
  }else if(event.type==='noteOff'||event.type==='cancel'){
   const started=this.active.get(key);if(!started)return;this.active.delete(key);
   if(event.type==='cancel')return;
   const end=beatAtAudioTime(event.audioTime,this.startTime,this.bpm),duration=this.mode==='smart'?Math.max(1/960,end-started.beat):Math.max(1/96,quantizeBeat(Math.max(1/96,end-started.beat)));
   this.notes.push({...started,durationBeats:Math.min(duration,(this.mode==='smart'?16:this.bars)*4-started.beat),id:this.idFactory()});
  }
 }
 finish(audioTime,sampleRate=48000){
  if(this.startTime===null)throw new Error('No loop take is recording.');
  if(audioTime<=this.startTime){this.cancel();return null}
  const endBeat=Math.min((this.mode==='smart'?16:this.bars)*4,beatAtAudioTime(audioTime,this.startTime,this.bpm)),frames=Math.max(1,Math.round((audioTime-this.startTime)*sampleRate));
  for(const [key,note]of this.active){this.notes.push({...note,durationBeats:Math.max(1/960,Math.min((this.mode==='smart'?16:this.bars)*4-note.beat,endBeat-note.beat)),id:this.idFactory()});this.active.delete(key)}
  const originalNotes=structuredClone(this.notes);
  if(this.mode==='smart'){const inferred=inferSmartLoop({frames,sampleRate,bpm:this.bpm,family:this.family});this.inferred=inferred;if(!(this.overdub&&this.track.clips.some(clip=>clip.loopStudio)))this.bars=inferred.bars;this.notes=fitSmartNotes(this.notes,this.bars,this.idFactory)}
  this.startTime=null;
  const before=this.track.patterns?.map(pattern=>({...pattern,notes:pattern.notes.map(note=>({...note}))}))||[],clipsBefore=structuredClone(this.track.clips||[]);
  if(!this.overdub){const replaced=this.track.clips.filter(item=>item.loopStudio&&item.kind==='instrument');this.track.clips=this.track.clips.filter(item=>!replaced.includes(item));const stillUsed=new Set(this.track.clips.filter(isInstrumentClip).map(item=>item.patternId));for(const item of replaced)if(!stillUsed.has(item.patternId))this.track.patterns=this.track.patterns.filter(pattern=>pattern.id!==item.patternId)}
  let clip=this.track.clips.find(item=>item.loopStudio===true&&item.loopBars===this.bars);
  let pattern;
  if(clip){pattern=patternForClip(this.track,clip)}else{clip=createInstrumentClip(this.track,0,this.idFactory,{name:`${this.track.name} ${this.bars}-bar loop`,lengthBeats:this.bars*4});clip.loopStudio=true;clip.loopBars=this.bars;pattern=patternForClip(this.track,clip)}
  const takeId=this.idFactory(),committed=this.notes.map(note=>({id:note.id,takeId,...(note.padId?{padId:note.padId}:{}),beat:note.beat,midi:note.midi??this.track.drumRack.pads.find(pad=>pad.id===note.padId)?.note??36,durationBeats:note.durationBeats,velocity:note.velocity}));
  if(this.mode==='smart'){clip.instrumentCaptures||=[];clip.instrumentCaptures.push({takeId,version:1,mode:'smart',bars:this.bars,frames,sampleRate,bpm:this.bpm,family:this.family,originalNotes});clip.durationBeats=this.bars*4;clip.loopBars=this.bars}
  pattern.notes.push(...committed);this.take={takeId,clipId:clip.id,patternId:pattern.id,notes:committed,before,clipsBefore};this.notes=[];this.onChange('ready');return this.take;
 }
 undo(){if(!this.take)return false;const {clipsBefore,patternId,before}=this.take;this.track.patterns=before;this.track.clips=clipsBefore||this.track.clips.filter(item=>item.patternId!==patternId);this.take=null;this.onChange('ready');return true}
 cancel(){this.active.clear();this.notes=[];this.startTime=null;this.onChange('ready')}
 dispose(){try{this.cancel()}finally{this.unsubscribe()}}
}

export function refitSmartInstrument(track,clip,bars,idFactory){
 const captures=clip.instrumentCaptures;
 if(captures?.length!==1)throw new Error('Refit supports a single Replace take. Overdub keeps its existing length; originals remain in saved capture data.');
 const capture=captures[0],pattern=patternForClip(track,clip);if(!pattern)throw new Error('The saved pattern is missing.');
 if(pattern.notes.some(note=>note.takeId!==capture.takeId))throw new Error('Refit would change another take. Use a separate layer.');
 const notes=fitSmartNotes(capture.originalNotes,bars,idFactory).map(note=>({...note,takeId:capture.takeId,midi:note.midi??track.drumRack?.pads.find(pad=>pad.id===note.padId)?.note??36}));
 makePatternIndependent(track,clip,idFactory);const target=patternForClip(track,clip);target.notes=notes;
 target.lengthBeats=bars*4;clip.loopBars=bars;clip.durationBeats=bars*4;delete clip.freeDurationSeconds;delete clip.freePhaseSeconds;capture.bars=bars;return clip;
}
export function restoreSmartEventTiming(track,clip,idFactory){
 const captures=clip.instrumentCaptures;if(captures?.length!==1)throw new Error('Choose a single Smart Replace take to restore original timing.');
 const capture=captures[0],pattern=patternForClip(track,clip);if(!pattern||pattern.notes.some(note=>note.takeId!==capture.takeId))throw new Error('Other takes share this pattern.');
 const length=capture.frames/capture.sampleRate*capture.bpm/60;if(!Number.isFinite(length)||length<=0||length>64)throw new Error('Invalid original event duration.');
 makePatternIndependent(track,clip,idFactory);const target=patternForClip(track,clip);target.notes=capture.originalNotes.map(note=>({...note,id:idFactory(),takeId:capture.takeId,midi:note.midi??track.drumRack?.pads.find(pad=>pad.id===note.padId)?.note??36}));target.lengthBeats=length;clip.durationBeats=length;clip.freeDurationSeconds=capture.frames/capture.sampleRate;clip.freePhaseSeconds=0;return clip;
}

export function setLoopLayerLength(project,track,bars){
 if(!LOOP_LENGTHS.includes(bars))throw new RangeError('Choose a supported loop length.');
 for(const clip of track.clips||[])if(clip.loopStudio){clip.loopBars=bars;if(clip.kind==='instrument'){clip.durationBeats=bars*4;const pattern=patternForClip(track,clip);if(pattern){pattern.lengthBeats=bars*4;pattern.notes=pattern.notes.filter(note=>note.beat<bars*4).map(note=>({...note,durationBeats:Math.min(note.durationBeats,bars*4-note.beat)}))}}}
 project.loopStudio ||= {version:1,layers:[]};
 const layer=project.loopStudio.layers.find(item=>item.trackId===track.id);
 if(layer)layer.bars=bars;else project.loopStudio.layers.push({trackId:track.id,bars,phaseBars:0});
 return commonLoopBars(project.loopStudio.layers.map(item=>item.bars));
}

export function createAudioSampleLoopClip(track,assetId,buffer,bars,idFactory,sourceStartFrame=0,sourceEndFrame=buffer?.length){
 if(!track||track.sampler||track.drumRack)throw new TypeError('Audio sample loops require an Audio track.');
 if(typeof assetId!=='string'||!assetId||!buffer||!Number.isInteger(buffer.length)||!Number.isFinite(buffer.sampleRate)||buffer.sampleRate<=0)throw new TypeError('Choose a decoded audio sample.');
 if(!LOOP_LENGTHS.includes(bars))throw new RangeError('Choose a supported loop length.');
 if(!Number.isInteger(sourceStartFrame)||!Number.isInteger(sourceEndFrame)||sourceStartFrame<0||sourceEndFrame>buffer.length||sourceEndFrame<=sourceStartFrame)throw new RangeError('Source region must use valid sample-frame boundaries.');
 const clip={id:idFactory(),kind:'audio',asset:assetId,bar:0,start:sourceStartFrame/buffer.sampleRate,end:sourceEndFrame/buffer.sampleRate,startFrame:sourceStartFrame,endFrame:sourceEndFrame,sourceSampleRate:buffer.sampleRate,rate:1,gain:1,loop:true,loopStudio:true,loopBars:bars,phaseBars:0};
 track.clips=(track.clips||[]).filter(item=>!item.loopStudio);
 track.clips.push(clip);
 return clip;
}

/** Remove one persisted microphone clip or instrument note group without touching other takes. */
export function removeLoopTake(track,takeId,idFactory=()=>crypto.randomUUID()){
 if(!track||typeof takeId!=='string'||!takeId)return 0;
 const clipIndex=(track.clips||[]).findIndex(clip=>clip.loopStudio&&clip.recording&&clip.id===takeId);
 if(clipIndex>=0){track.clips.splice(clipIndex,1);return 1}
 let removed=0;
 for(let pattern of [...(track.patterns||[])]){
  if(!(track.clips||[]).some(clip=>clip.loopStudio&&clip.patternId===pattern.id))continue;
  if(!pattern.notes.some(note=>note.takeId===takeId))continue;
  if(track.clips.some(clip=>!clip.loopStudio&&clip.patternId===pattern.id)){
   const originalId=pattern.id;pattern={...structuredClone(pattern),id:idFactory()};track.patterns.push(pattern);
   for(const clip of track.clips)if(clip.loopStudio&&clip.patternId===originalId)clip.patternId=pattern.id;
  }
  const before=pattern.notes.length;pattern.notes=pattern.notes.filter(note=>note.takeId!==takeId);removed+=before-pattern.notes.length;
 }
 for(const clip of track.clips||[])if(clip.loopStudio&&clip.instrumentCaptures?.some(capture=>capture.takeId===takeId)){const count=clip.instrumentCaptures.length;clip.instrumentCaptures=clip.instrumentCaptures.filter(capture=>capture.takeId!==takeId);if(!removed)removed+=count-clip.instrumentCaptures.length}
 return removed;
}

/** Copy every Loop layer as independent Arrangement material in one atomic edit. */
export function transferAllLoopLayers(project,{destinationBar=0,durationBars=null,trackIds=null}={},idFactory=()=>crypto.randomUUID()){
 const layers=(project.loopStudio?.layers||[]).filter(layer=>!trackIds||trackIds.includes(layer.trackId));if(!layers.length)return 0;
 if(!Number.isInteger(destinationBar)||destinationBar<0||destinationBar>1000000)throw new RangeError('Choose a valid Arrangement destination bar.');
 if(durationBars===null)durationBars=commonLoopBars(layers.map(layer=>layer.bars));
 if(!Number.isInteger(durationBars)||durationBars<1||durationBars>64)throw new RangeError('Transfer duration must be from 1 to 64 bars.');
 const staged=[];
 for(const layer of layers){
  const track=project.tracks.find(item=>item.id===layer.trackId);if(!track)throw new Error(`Loop layer ${layer.trackId} no longer exists.`);
  for(const source of (track.clips||[]).filter(clip=>clip.loopStudio)){
   const phase=Number(layer.phaseBars??source.phaseBars)||0,relativeBar=(Number(source.bar)||0)+phase,remainingBars=durationBars-relativeBar;if(remainingBars<=0)continue;
   const clip={...source,id:idFactory(),bar:destinationBar+relativeBar};let pattern=null;
   if(isInstrumentClip(clip)){
    const stagedTrack={...track,patterns:structuredClone(track.patterns||[])};makePatternIndependent(stagedTrack,clip,idFactory);pattern=stagedTrack.patterns.at(-1);clip.durationBeats=remainingBars*4;clip.offsetBeats=0;
   }else{clip.duration=remainingBars*240/project.bpm;clip.loop=true;if(source.freeDurationSeconds){const period=source.freeDurationSeconds,phase=(source.freePhaseSeconds||0)%period;clip.loopOffset=(period-phase)%period}}
   delete clip.loopStudio;delete clip.loopBars;delete clip.phaseBars;
   staged.push({track,clip,pattern});
  }
 }
 for(const item of staged){if(item.pattern){item.track.patterns||=[];item.track.patterns.push(item.pattern)}item.track.clips.push(item.clip)}
 return staged.length;
}

function renderLegacyLoopStudio(project,assets=new Map(),buffers=new Map()){
 const layers=project.loopStudio?.layers||[];
 const sampleOptions=assets=>['Factory','My Samples'].map(group=>{const values=[...assets.values()].filter(asset=>group==='Factory'?asset.factory:!asset.factory);return values.length?`<optgroup label="${group}">${values.map(asset=>`<option value="${escapeHTML(asset.id)}">${escapeHTML(asset.name)}</option>`).join('')}</optgroup>`:''}).join('');
 const takeList=track=>{
  const takes=(track.clips||[]).filter(clip=>clip.loopStudio&&clip.recording).map(clip=>({id:clip.id,label:clip.recording.name||'Microphone take'}));
  const loopPatterns=new Set((track.clips||[]).filter(clip=>clip.loopStudio&&clip.kind==='instrument').map(clip=>clip.patternId));
  for(const pattern of track.patterns||[])if(loopPatterns.has(pattern.id))for(const takeId of new Set(pattern.notes.map(note=>note.takeId).filter(Boolean)))if(!takes.some(take=>take.id===takeId))takes.push({id:takeId,label:`Instrument take · ${pattern.name}`});
  if(!takes.length)return'';
  return`<div class="loop-committed-takes" aria-label="Saved Loop takes"><strong>Saved takes</strong>${takes.map(take=>`<span>${escapeHTML(take.label)} <button type="button" data-loop-take-delete="${escapeHTML(take.id)}">Remove take</button></span>`).join('')}</div>`;
 };
 return `<section class="studio loop-studio"><div class="section-title"><h2>Loop Studio</h2><p>Build repeating layers on the shared project clock. Sample regions repeat at their source pitch to fill each selected musical loop; they are never time-stretched.</p></div><div class="loop-transport"><label>Tempo <input data-loop-bpm type="number" min="40" max="240" value="${project.bpm}"> BPM</label><label>Count-in <select data-loop-count-in><option value="0">Off</option><option value="1" selected>1 bar</option><option value="2">2 bars</option></select></label><span data-loop-state role="status">${layers.length?'Ready':'Create a layer to begin.'}</span><button data-loop-play class="primary">Play loops</button><button data-loop-stop>Stop</button><label>Master <meter data-loop-master-meter min="0" max="1" value="0"></meter><output data-loop-master-level>0.0%</output></label></div><div class="loop-layers">${layers.map(layer=>{const track=project.tracks.find(item=>item.id===layer.trackId);if(!track)return'';const type=instrumentType(track),audio=type==='audio',microphone=layer.sourceType==='microphone',audioClip=(track.clips||[]).find(clip=>clip.loopStudio),assigned=audio?audioClip?.asset:track.sampler?.asset||track.drumRack?.pads.find(pad=>pad.id===track.drumRack.selectedPadId)?.asset||'',buffer=buffers.get(assigned),frameStart=audioClip?.startFrame??Math.round((audioClip?.start||0)*(buffer?.sampleRate||1)),frameEnd=audioClip?.endFrame??Math.round((audioClip?.end||buffer?.duration||0)*(buffer?.sampleRate||1));return `<article class="loop-layer" data-loop-track="${escapeHTML(track.id)}"><div><strong>${escapeHTML(track.name)}</strong><span>${microphone?'Microphone / Live Audio':audio?'Audio Sample':type==='sampler'?'Sampler':'Drum Rack'} · ${layer.bars} bars${microphone?'':assigned&&!buffer?' · Missing or undecoded asset':assigned?'':' · Choose a sample'}</span></div>${microphone?`<label>Input <select data-loop-mic-device><option value="">Default input</option></select></label><label>Capture <select data-loop-capture-mode><option value="fixed">Fixed length</option><option value="user">Finish at next bar</option></select></label><button data-loop-mic-record>Record microphone</button><button data-loop-mic-finish disabled>Finish take</button><button data-loop-mic-stop disabled>Emergency Stop</button><button data-loop-mic-cancel disabled>Cancel</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button><button data-loop-mic-retry hidden>Retry Save</button><button data-loop-mic-download hidden>Download recovery WAV</button><label>Monitor <input type="checkbox" data-loop-mic-monitor></label><canvas data-loop-mic-waveform aria-label="Live microphone waveform"></canvas><output data-loop-mic-level>Input level 0.0%</output>`:`<label>Sample <select data-loop-sample><option value="">Choose sample</option>${sampleOptions(assets)}</select></label><button data-loop-preview>Preview</button><button data-loop-assign>Assign</button>${audio?`<canvas data-loop-waveform aria-label="Source waveform for ${escapeHTML(track.name)}"></canvas><div class="loop-source-region"><label>Start frame <input data-loop-source-start type="number" min="0" step="1" value="${frameStart}"></label><label>End frame <input data-loop-source-end type="number" min="1" step="1" value="${frameEnd}"></label><button data-loop-source-apply ${buffer?'':'disabled'}>Apply region</button></div>`:''}`}<label>Length <select data-loop-bars>${LOOP_LENGTHS.map(n=>`<option value="${n}" ${n===layer.bars?'selected':''}>${n} bar${n===1?'':'s'}</option>`).join('')}</select></label>${audio?microphone?'':`<button data-loop-record>Record pattern</button><button data-loop-finish disabled>Finish take</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button>`:`<button data-loop-record>Record pattern</button><button data-loop-finish disabled>Finish take</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button><button data-loop-perform>${type==='sampler'?'Open piano':'Open pads'}</button>`}<label>Destination bar <input data-loop-destination type="number" min="1" step="1" value="1"></label><button data-loop-transfer>Copy to Arrangement</button><label>Mute <input type="checkbox" data-loop-mute ${track.mute?'checked':''}></label><label>Solo <input type="checkbox" data-loop-solo ${track.solo?'checked':''}></label><label>Gain <input type="range" data-loop-gain min="0" max="1.5" step=".01" value="${track.volume??.85}"></label><label>Pan <input type="range" data-loop-pan min="-1" max="1" step=".01" value="${track.pan??0}"></label><label>Level <meter data-loop-meter min="0" max="1" value="0"></meter><output data-loop-level>0.0%</output></label><span data-loop-state role="status">Ready</span>${takeList(track)}</article>`}).join('')}</div><div class="loop-add"><button data-loop-create="sampler">+ Sampler layer</button><button data-loop-create="drumRack">+ Drum Rack layer</button><button data-loop-create="audio">+ Audio Sample layer</button><button data-loop-create="microphone">+ Microphone layer</button><label>Existing track <select data-loop-track-choice><option value="">Choose a project track</option>${project.tracks.map(track=>`<option value="${escapeHTML(track.id)}">${escapeHTML(track.name)} · ${instrumentType(track)==='audio'?'Audio':instrumentType(track)==='sampler'?'Sampler':'Drum Rack'}</option>`).join('')}</select></label><button data-loop-add>Add layer</button></div><p class="hint">Loop-only material is excluded from Arrangement until you copy it there. Audio source regions are preserved in sample frames and repeated or trimmed at their original pitch to match the chosen musical length. BPM changes alter the loop duration, not source pitch.</p></section>`;
}

export function renderLoopStudio(project,assets=new Map(),buffers=new Map()){
 return renderProfessionalLoopStudio(project,assets,buffers,LOOP_LENGTHS);
}
