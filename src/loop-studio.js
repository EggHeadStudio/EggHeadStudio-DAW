import {performanceInputEvents} from './performance-input-events.js';
import {createInstrumentClip,instrumentType,patternForClip} from './instrument-clips.js';

export const LOOP_LENGTHS=Object.freeze([1,2,3,4,8,16]);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
export function commonLoopBars(lengths,{maximum=64}={}){
 if(!Array.isArray(lengths)||lengths.some(n=>!Number.isInteger(n)||n<1||n>16))throw new RangeError('Loop lengths must be integer bars from 1 to 16.');
 const bars=lengths.reduce((value,n)=>value/gcd(value,n)*n,1);
 if(bars>maximum)throw new RangeError(`Combined loop cycle (${bars} bars) exceeds the ${maximum}-bar scheduling bound.`);
 return bars;
}
export function quantizeBeat(beat,grid=0.25){if(!Number.isFinite(beat)||beat<0||!Number.isFinite(grid)||grid<=0)throw new RangeError('Beat and quantization grid must be positive.');return Math.round(beat/grid)*grid}
export function beatAtAudioTime(audioTime,startTime,bpm){if(![audioTime,startTime,bpm].every(Number.isFinite)||bpm<=0)throw new RangeError('Invalid audio clock mapping.');return Math.max(0,(audioTime-startTime)*bpm/60)}

/** Schedule a count-in and one full take of click audio against the shared AudioContext clock. */
export function scheduleLoopMetronome(context,startTime,bpm,{countInBars=0,takeBars=1,volume=.15}={}){
 if(!context||!Number.isFinite(startTime)||!Number.isFinite(bpm)||bpm<40||bpm>240||!Number.isInteger(countInBars)||countInBars<0||countInBars>2||!LOOP_LENGTHS.includes(takeBars)||!Number.isFinite(volume)||volume<0||volume>.5)throw new RangeError('Invalid loop metronome settings.');
 const beat=60/bpm,nodes=[];
 for(let index=0;index<(countInBars+takeBars)*4;index++){
  const at=startTime+index*beat,accent=index%4===0,osc=context.createOscillator(),gain=context.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(accent?1320:880,at);gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume*(accent?1:.72),at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+.045);osc.connect(gain).connect(context.destination);osc.start(at);osc.stop(at+.05);nodes.push(osc,gain);
 }
 return ()=>{for(const node of nodes){try{node.stop?.();node.disconnect()}catch{}}};
}

/** Captures the already-playing Sampler/Drum Rack voices as editable instrument notes. */
export class LoopInstrumentCapture{
 constructor({project,track,bars,bpm,idFactory,onChange=()=>{},events=performanceInputEvents}){
  if(!project||!track||!['sampler','drumRack'].includes(instrumentType(track)))throw new TypeError('Select a Sampler or Drum Rack track.');
  if(!LOOP_LENGTHS.includes(bars)||!Number.isFinite(bpm)||bpm<40||bpm>240)throw new RangeError('Unsupported loop length or tempo.');
  this.project=project;this.track=track;this.bars=bars;this.bpm=bpm;this.idFactory=idFactory;this.onChange=onChange;this.startTime=null;this.active=new Map();this.notes=[];this.take=null;this.unsubscribe=events.subscribe(event=>this.handle(event));
 }
 start(audioTime){if(!Number.isFinite(audioTime)||audioTime<0)throw new RangeError('Capture start must use AudioContext time.');this.startTime=audioTime;this.onChange('recording')}
 handle(event){
  if(this.startTime===null||event.trackId!==this.track.id||!['note','pad'].includes(event.kind))return;
  const key=event.pointerId;if(key===undefined)return;
  if(event.type==='noteOn'){
   if(event.audioTime<this.startTime)return;
   const beat=beatAtAudioTime(event.audioTime,this.startTime,this.bpm),length=this.bars*4;
   if(beat>=length)return;
   this.active.set(key,{beat:quantizeBeat(beat),velocity:Math.max(0,Math.min(1,event.velocity??1)),midi:event.midi,padId:event.padId,started:event.audioTime});
  }else if(event.type==='noteOff'||event.type==='cancel'){
   const started=this.active.get(key);if(!started)return;this.active.delete(key);
   if(event.type==='cancel')return;
   const end=beatAtAudioTime(event.audioTime,this.startTime,this.bpm),duration=Math.max(1/96,quantizeBeat(Math.max(1/96,end-started.beat)));
   this.notes.push({...started,durationBeats:Math.min(duration,this.bars*4-started.beat),id:this.idFactory()});
  }
 }
 finish(audioTime){
  if(this.startTime===null)throw new Error('No loop take is recording.');
  const endBeat=Math.min(this.bars*4,beatAtAudioTime(audioTime,this.startTime,this.bpm));
  for(const [key,note]of this.active){this.notes.push({...note,durationBeats:Math.max(1/96,Math.min(this.bars*4-note.beat,endBeat-note.beat)),id:this.idFactory()});this.active.delete(key)}
  this.startTime=null;
  const before=this.track.patterns?.map(pattern=>({...pattern,notes:pattern.notes.map(note=>({...note}))}))||[];
  let clip=this.track.clips.find(item=>item.loopStudio===true&&item.loopBars===this.bars);
  let pattern;
  if(clip){pattern=patternForClip(this.track,clip)}else{clip=createInstrumentClip(this.track,0,this.idFactory,{name:`${this.track.name} ${this.bars}-bar loop`,lengthBeats:this.bars*4});clip.loopStudio=true;clip.loopBars=this.bars;pattern=patternForClip(this.track,clip)}
  const committed=this.notes.map(note=>({id:note.id,beat:note.beat,midi:note.midi??this.track.drumRack.pads.find(pad=>pad.id===note.padId)?.note??36,durationBeats:note.durationBeats,velocity:note.velocity}));
  pattern.notes.push(...committed);this.take={clipId:clip.id,patternId:pattern.id,notes:committed,before};this.notes=[];this.onChange('ready');return this.take;
 }
 undo(){if(!this.take)return false;const {clipId,patternId,before}=this.take;this.track.patterns=before;const clip=this.track.clips.find(item=>item.id===clipId);if(clip&&!(before||[]).some(pattern=>pattern.id===patternId)){this.track.clips=this.track.clips.filter(item=>item.id!==clipId)}this.take=null;this.onChange('ready');return true}
 cancel(){this.active.clear();this.notes=[];this.startTime=null;this.onChange('ready')}
 dispose(){this.cancel();this.unsubscribe()}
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

export function renderLoopStudio(project,assets=new Map(),buffers=new Map()){
 const layers=project.loopStudio?.layers||[];
 const sampleOptions=assets=>['Factory','My Samples'].map(group=>{const values=[...assets.values()].filter(asset=>group==='Factory'?asset.factory:!asset.factory);return values.length?`<optgroup label="${group}">${values.map(asset=>`<option value="${escapeHTML(asset.id)}">${escapeHTML(asset.name)}</option>`).join('')}</optgroup>`:''}).join('');
 return `<section class="studio loop-studio"><div class="section-title"><h2>Loop Studio</h2><p>Build repeating layers on the shared project clock. Sample regions repeat at their source pitch to fill each selected musical loop; they are never time-stretched.</p></div><div class="loop-transport"><label>Tempo <input data-loop-bpm type="number" min="40" max="240" value="${project.bpm}"> BPM</label><label>Count-in <select data-loop-count-in><option value="0">Off</option><option value="1" selected>1 bar</option><option value="2">2 bars</option></select></label><span data-loop-state role="status">${layers.length?'Ready':'Create a layer to begin.'}</span><button data-loop-play class="primary">Play loops</button><button data-loop-stop>Stop</button><label>Master <meter data-loop-master-meter min="0" max="1" value="0"></meter><output data-loop-master-level>0.0%</output></label></div><div class="loop-layers">${layers.map(layer=>{const track=project.tracks.find(item=>item.id===layer.trackId);if(!track)return'';const type=instrumentType(track),audio=type==='audio',microphone=layer.sourceType==='microphone',audioClip=(track.clips||[]).find(clip=>clip.loopStudio),assigned=audio?audioClip?.asset:track.sampler?.asset||track.drumRack?.pads.find(pad=>pad.id===track.drumRack.selectedPadId)?.asset||'',buffer=buffers.get(assigned),frameStart=audioClip?.startFrame??Math.round((audioClip?.start||0)*(buffer?.sampleRate||1)),frameEnd=audioClip?.endFrame??Math.round((audioClip?.end||buffer?.duration||0)*(buffer?.sampleRate||1));return `<article class="loop-layer" data-loop-track="${escapeHTML(track.id)}"><div><strong>${escapeHTML(track.name)}</strong><span>${microphone?'Microphone / Live Audio':audio?'Audio Sample':type==='sampler'?'Sampler':'Drum Rack'} · ${layer.bars} bars${microphone?'':assigned&&!buffer?' · Missing or undecoded asset':assigned?'':' · Choose a sample'}</span></div>${microphone?`<label>Input <select data-loop-mic-device><option value="">Default input</option></select></label><label>Capture <select data-loop-capture-mode><option value="fixed">Fixed length</option><option value="user">Finish at next bar</option></select></label><button data-loop-mic-record>Record microphone</button><button data-loop-mic-finish disabled>Finish take</button><button data-loop-mic-stop disabled>Emergency Stop</button><button data-loop-mic-cancel disabled>Cancel</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button><button data-loop-mic-retry hidden>Retry Save</button><button data-loop-mic-download hidden>Download recovery WAV</button><label>Monitor <input type="checkbox" data-loop-mic-monitor></label><canvas data-loop-mic-waveform aria-label="Live microphone waveform"></canvas><output data-loop-mic-level>Input level 0.0%</output>`:`<label>Sample <select data-loop-sample><option value="">Choose sample</option>${sampleOptions(assets)}</select></label><button data-loop-preview>Preview</button><button data-loop-assign>Assign</button>${audio?`<canvas data-loop-waveform aria-label="Source waveform for ${escapeHTML(track.name)}"></canvas><div class="loop-source-region"><label>Start frame <input data-loop-source-start type="number" min="0" step="1" value="${frameStart}"></label><label>End frame <input data-loop-source-end type="number" min="1" step="1" value="${frameEnd}"></label><button data-loop-source-apply ${buffer?'':'disabled'}>Apply region</button></div>`:''}`}<label>Length <select data-loop-bars>${LOOP_LENGTHS.map(n=>`<option value="${n}" ${n===layer.bars?'selected':''}>${n} bar${n===1?'':'s'}</option>`).join('')}</select></label>${audio?microphone?'':`<button data-loop-record>Record pattern</button><button data-loop-finish disabled>Finish take</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button>`:`<button data-loop-record>Record pattern</button><button data-loop-finish disabled>Finish take</button><button data-loop-undo>Undo take</button><button data-loop-redo>Redo take</button><button data-loop-perform>${type==='sampler'?'Open piano':'Open pads'}</button>`}<label>Destination bar <input data-loop-destination type="number" min="1" step="1" value="1"></label><button data-loop-transfer>Copy to Arrangement</button><label>Mute <input type="checkbox" data-loop-mute ${track.mute?'checked':''}></label><label>Solo <input type="checkbox" data-loop-solo ${track.solo?'checked':''}></label><label>Gain <input type="range" data-loop-gain min="0" max="1.5" step=".01" value="${track.volume??.85}"></label><label>Pan <input type="range" data-loop-pan min="-1" max="1" step=".01" value="${track.pan??0}"></label><label>Level <meter data-loop-meter min="0" max="1" value="0"></meter><output data-loop-level>0.0%</output></label><span data-loop-state role="status">Ready</span></article>`}).join('')}</div><div class="loop-add"><button data-loop-create="sampler">+ Sampler layer</button><button data-loop-create="drumRack">+ Drum Rack layer</button><button data-loop-create="audio">+ Audio Sample layer</button><button data-loop-create="microphone">+ Microphone layer</button><label>Existing track <select data-loop-track-choice><option value="">Choose a project track</option>${project.tracks.map(track=>`<option value="${escapeHTML(track.id)}">${escapeHTML(track.name)} · ${instrumentType(track)==='audio'?'Audio':instrumentType(track)==='sampler'?'Sampler':'Drum Rack'}</option>`).join('')}</select></label><button data-loop-add>Add layer</button></div><p class="hint">Loop-only material is excluded from Arrangement until you copy it there. Audio source regions are preserved in sample frames and repeated or trimmed at their original pitch to match the chosen musical length. BPM changes alter the loop duration, not source pitch.</p></section>`;
}
