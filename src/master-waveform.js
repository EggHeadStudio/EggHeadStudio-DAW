import {copyTimeRange,pasteTimeRange} from './arrangement.js';
import {estimateProjectRender} from './audio.js';

export function createTrackWaveformProject(project,trackId){
 const isolated=structuredClone(project),target=isolated.tracks.find(track=>track.id===trackId);
 if(!target)throw new RangeError(`Cannot render a waveform for unknown track ${trackId}.`);
 for(const track of isolated.tracks){
  track.solo=track===target;
  track.mute=track!==target;
 }
 target.mute=false;
 return isolated;
}

export {createMasterWaveformPeaks} from './waveform-peaks.js';

export function masterRangeInSeconds(range,bpm){
 if(!range||![range.startBeat,range.endBeat,bpm].every(Number.isFinite)||range.startBeat<0||range.endBeat-range.startBeat<1||bpm<=0)throw new RangeError('Master export range must span at least one beat.');
 return{start:range.startBeat*60/bpm,end:range.endBeat*60/bpm};
}

export function createMasterRangeRenderPlan(project,buffers,range,idFactory=(()=>`range-${Math.random().toString(36).slice(2)}`)){
 const seconds=masterRangeInSeconds(range,project?.bpm);
 if(!project||!Array.isArray(project.tracks)||typeof idFactory!=='function')throw new TypeError('A project and ID factory are required for a ranged render.');
 const selection={startBeat:range.startBeat,endBeat:range.endBeat,firstTrack:0,lastTrack:Math.max(0,project.tracks.length-1)};
 const clipboard=copyTimeRange(project.tracks,selection,project.bpm),tracks=project.tracks.map(track=>({...structuredClone(track),clips:[],...(track.patterns?{patterns:[]}: {})}));
 if(project.tracks.length)pasteTimeRange(tracks,clipboard,0,0,idFactory);
 const renderProject=structuredClone(project);renderProject.tracks=tracks;delete renderProject.masterRange;
 const render=estimateProjectRender(renderProject,buffers),durationSeconds=seconds.end-seconds.start;
 return{project:renderProject,durationSeconds,tailSeconds:render.tailSeconds,renderDurationSeconds:Math.max(render.programSeconds,durationSeconds)+render.tailSeconds,cropRange:{startBeat:0,endBeat:durationSeconds*project.bpm/60+render.tailSeconds*project.bpm/60}};
}

export function fitMasterRange(range,beat,minimumBeats=1){
 if(![range?.startBeat,range?.endBeat,beat,minimumBeats].every(Number.isFinite)||beat<0||minimumBeats<=0)throw new RangeError('Master range coordinates must be finite.');
 const start=Math.max(0,range.startBeat),end=Math.max(start+minimumBeats,range.endBeat);
 return{startBeat:start,endBeat:end};
}

export function cropMasterAudioBuffer(buffer,range,bpm,createBuffer){
 const seconds=masterRangeInSeconds(range,bpm);
 if(!buffer||!Number.isInteger(buffer.length)||buffer.length<1||!Number.isFinite(buffer.sampleRate)||buffer.sampleRate<=0||!Number.isInteger(buffer.numberOfChannels)||buffer.numberOfChannels<1)throw new TypeError('A decoded audio buffer is required to crop the master range.');
 if(typeof createBuffer!=='function')throw new TypeError('A buffer factory is required to crop the master range.');
 const length=Math.ceil((seconds.end-seconds.start)*buffer.sampleRate),output=createBuffer(buffer.numberOfChannels,length,buffer.sampleRate),sourceStart=Math.min(buffer.length,Math.floor(seconds.start*buffer.sampleRate));
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
  const source=buffer.getChannelData(channel),target=output.getChannelData(channel),available=Math.max(0,Math.min(length,buffer.length-sourceStart));
  if(available)target.set(source.subarray(sourceStart,sourceStart+available));
 }
 return output;
}

const renderedBufferIds=new WeakMap();let renderedBufferId=0;
export function masterWaveformRevision(project,buffers,{masterSettings,mastering}={}){
 const tracks=project.tracks.map(track=>{
  const {name,color,height,collapsed,loopOverdub,...sound}=track;
  sound.clips=(track.clips||[]).filter(clip=>!clip.loopStudio).map(clip=>{const {name,color,...renderClip}=clip;return renderClip});
  if(Array.isArray(track.patterns)){const used=new Set(sound.clips.map(clip=>clip.patternId).filter(Boolean));sound.patterns=track.patterns.filter(pattern=>used.has(pattern.id))}
  return sound;
 });
 const ids=new Set();for(const track of tracks){for(const clip of track.clips)if(clip.asset)ids.add(clip.asset);if(track.sampler?.asset)ids.add(track.sampler.asset);for(const pad of track.drumRack?.pads||[])if(pad.asset)ids.add(pad.asset)}
 const sources=[...ids].sort().map(id=>{const buffer=buffers.get(id);if(!buffer)return[id,0];if(!renderedBufferIds.has(buffer))renderedBufferIds.set(buffer,++renderedBufferId);return[id,renderedBufferIds.get(buffer)]});
 return JSON.stringify({bpm:project.bpm,patternBeats:project.patternBeats||16,tracks,masterFx:project.masterFx,masterSettings,mastering,sources});
}
