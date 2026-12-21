import {clipDurationSeconds} from './audio.js';
import {assertClipDestination,clonePattern,instrumentType,isInstrumentClip,makePatternIndependent,patternForClip,resizeInstrumentClip,sliceInstrumentClip} from './instrument-clips.js';

const copyClip=clip=>({...clip,...(clip.recording?{recording:{...clip.recording}}:{}),...(clip.audioProcessing?{audioProcessing:structuredClone(clip.audioProcessing)}:{}),...(clip.instrumentCaptures?{instrumentCaptures:structuredClone(clip.instrumentCaptures)}:{})});
const copyClips=tracks=>tracks.map(track=>({id:track.id,clips:(track.clips||[]).map(copyClip),...(track.patterns?{patterns:track.patterns.map(pattern=>clonePattern(pattern))}:{})}));
const historySnapshot=(tracks,project,structural=false)=>{
  const snapshot=copyClips(tracks);
  if(project){snapshot.loop={loop:project.loop,loopStart:project.loopStart,loopEnd:project.loopEnd};snapshot.masterRange=structuredClone(project.masterRange??null)}
  if(structural){snapshot.trackState=structuredClone(tracks);snapshot.loopStudio=structuredClone(project?.loopStudio??null);snapshot.masterFx=structuredClone(project?.masterFx??{effects:[]})}
  return snapshot;
};

export class ArrangementHistory {
  constructor(limit=100){this.limit=limit;this.undoStack=[];this.redoStack=[]}
  clear(){this.undoStack=[];this.redoStack=[]}
  checkpoint(tracks,project,structural=false){
    const snapshot=historySnapshot(tracks,project,structural);
    this.undoStack.push(snapshot);
    if(this.undoStack.length>this.limit)this.undoStack.shift();
    this.redoStack=[];
  }
  pushEdit(edit){this.undoStack.push({edit});if(this.undoStack.length>this.limit)this.undoStack.shift();this.redoStack=[]}
  restore(tracks,snapshot,project){
    if(snapshot.trackState){
      tracks.splice(0,tracks.length,...structuredClone(snapshot.trackState));
      if(project){if(snapshot.loopStudio)project.loopStudio=structuredClone(snapshot.loopStudio);else delete project.loopStudio;project.masterFx=structuredClone(snapshot.masterFx)}
    }
    const saved=new Map(snapshot.map(track=>[track.id,track]));
    for(const track of tracks)if(saved.has(track.id)){
      const state=saved.get(track.id);track.clips=state.clips.map(copyClip);
      if(state.patterns)track.patterns=state.patterns.map(pattern=>clonePattern(pattern));
      else delete track.patterns;
    }
    if(project&&snapshot.loop)Object.assign(project,snapshot.loop);
    if(project&&Object.hasOwn(snapshot,'masterRange')){if(snapshot.masterRange)project.masterRange=structuredClone(snapshot.masterRange);else delete project.masterRange}
  }
  undo(tracks,project){
    if(!this.undoStack.length)return false;
    if(this.undoStack.at(-1).edit){const entry=this.undoStack.at(-1);if(!entry.edit.apply('undo'))return false;this.undoStack.pop();this.redoStack.push(entry);return true}
    const current=historySnapshot(tracks,project,Boolean(this.undoStack.at(-1).trackState));
    this.redoStack.push(current);
    this.restore(tracks,this.undoStack.pop(),project);
    return true;
  }
  redo(tracks,project){
    if(!this.redoStack.length)return false;
    if(this.redoStack.at(-1).edit){const entry=this.redoStack.at(-1);if(!entry.edit.apply('redo'))return false;this.redoStack.pop();this.undoStack.push(entry);return true}
    const current=historySnapshot(tracks,project,Boolean(this.redoStack.at(-1).trackState));
    this.undoStack.push(current);
    this.restore(tracks,this.redoStack.pop(),project);
    return true;
  }
}

export function splitClipAtTime(tracks,trackId,clipId,timeSeconds,bpm,idFactory){
  const track=tracks.find(item=>item.id===trackId),index=track?.clips.findIndex(item=>item.id===clipId)??-1;
  if(index<0||!Number.isFinite(timeSeconds)||!Number.isFinite(bpm)||bpm<=0)return false;
  const clip=track.clips[index],clipStart=clip.bar*240/bpm,clipDuration=clipDurationSeconds(clip,bpm);
  if(timeSeconds<=clipStart||timeSeconds>=clipStart+clipDuration)return false;
  const elapsed=timeSeconds-clipStart;
  const right=sliceAudioClip(clip,elapsed,clipDuration,bpm,idFactory());
  if(isInstrumentClip(clip))delete clip.legacyTail;
  Object.assign(clip,sliceAudioClip(clip,0,elapsed,bpm,clip.id));
  track.clips.splice(index+1,0,right);
  return right;
}

export function moveClipTo(tracks,clipId,targetTrackId,bar){
  const source=tracks.find(track=>track.clips.some(clip=>clip.id===clipId)),target=tracks.find(track=>track.id===targetTrackId);
  if(!source||!target||!Number.isFinite(bar)||bar<0)return false;
  const clip=source.clips.find(item=>item.id===clipId);
  assertClipDestination(clip,instrumentType(source),target);
  if(source!==target){
    if(isInstrumentClip(clip)){
      const pattern=patternForClip(source,clip);
      if(!pattern)throw new Error('Source clip pattern is missing.');
      const existing=target.patterns?.find(item=>item.id===pattern.id);
      if(existing&&JSON.stringify(existing)!==JSON.stringify(pattern))throw new Error('Destination pattern identity conflicts with the source. Copy/paste to create an independent pattern.');
      target.patterns ||= [];if(!existing)target.patterns.push(clonePattern(pattern));
    }
    source.clips=source.clips.filter(item=>item.id!==clipId);target.clips.push(clip);
  }
  clip.bar=bar;
  return true;
}

export function resizeClipBoundary(clip,edge,sourceSeconds,assetDuration,bpm){
  if(!clip||!Number.isFinite(sourceSeconds)||!Number.isFinite(assetDuration)||assetDuration<=0||!Number.isFinite(bpm)||bpm<=0)return false;
  if(edge==='start'){
    const next=Math.max(0,Math.min(clip.end-.001,sourceSeconds));
    clip.bar+=(next-clip.start)/(clip.rate||1)/(240/bpm);
    clip.start=next;
  }else if(edge==='end'){
    clip.end=Math.max(clip.start+.001,Math.min(assetDuration,sourceSeconds));
  }else return false;
  return true;
}

export function duplicateClip(tracks,trackId,clipId,bpm,idFactory,shared=false){
  const track=tracks.find(item=>item.id===trackId),clip=track?.clips.find(item=>item.id===clipId);
  if(!clip||!Number.isFinite(bpm)||bpm<=0)return null;
  const copy={...copyClip(clip),id:idFactory(),bar:clip.bar+clipDurationSeconds(clip,bpm)/(240/bpm)};
  if(isInstrumentClip(copy)&&!shared)makePatternIndependent(track,copy,idFactory);
  track.clips.push(copy);
  return copy;
}

export function normalizeTimeSelection(startBeat,endBeat,firstTrack,lastTrack){
  if(![startBeat,endBeat,firstTrack,lastTrack].every(Number.isFinite))throw new RangeError('Selection coordinates must be finite.');
  return{startBeat:Math.max(0,Math.min(startBeat,endBeat)),endBeat:Math.max(0,Math.max(startBeat,endBeat)),firstTrack:Math.max(0,Math.min(firstTrack,lastTrack)),lastTrack:Math.max(0,Math.max(firstTrack,lastTrack))};
}

export function sliceAudioClip(clip,fromSeconds,toSeconds,bpm,id){
  if(isInstrumentClip(clip))return sliceInstrumentClip(clip,fromSeconds*bpm/60,toSeconds*bpm/60,id);
  const duration=clipDurationSeconds(clip),from=Math.max(0,fromSeconds),to=Math.min(duration,toSeconds),rate=clip.rate||1;
  if(to<=from)return null;
  const result={...clip,id,bar:clip.bar+from*bpm/240,envelopeOffset:(clip.envelopeOffset||0)+from,envelopeDuration:clip.envelopeDuration??duration};
  if(clip.recording)result.recording={...clip.recording};
  if(clip.loop){
    result.duration=to-from;
    result.loopOffset=((clip.loopOffset||0)+from*rate)%(clip.end-clip.start);
  }else{
    result.start=clip.start+from*rate;result.end=clip.start+to*rate;
  }
  return result;
}

export function copyTimeRange(tracks,selection,bpm){
  const secondsPerBeat=60/bpm,entries=[];
  for(let index=selection.firstTrack;index<=selection.lastTrack;index++){
    const track=tracks[index];if(!track)continue;
    for(const clip of track.clips||[]){
      const startBeat=clip.bar*4,from=Math.max(selection.startBeat,startBeat),to=Math.min(selection.endBeat,startBeat+clipDurationSeconds(clip,bpm)/secondsPerBeat);
      if(to<=from)continue;
      entries.push({trackOffset:index-selection.firstTrack,relativeBeat:from-selection.startBeat,sourceType:instrumentType(track),...(isInstrumentClip(clip)?{pattern:clonePattern(patternForClip(track,clip))}:{}),clip:sliceAudioClip(clip,(from-startBeat)*secondsPerBeat,(to-startBeat)*secondsPerBeat,bpm,clip.id)});
    }
  }
  return{durationBeats:selection.endBeat-selection.startBeat,trackCount:selection.lastTrack-selection.firstTrack+1,entries};
}

export function pasteTimeRange(tracks,clipboard,atBeat,firstTrack,idFactory,validateOnly=false){
  if(!Number.isFinite(atBeat)||atBeat<0||!Number.isInteger(firstTrack)||firstTrack<0)throw new RangeError('Invalid paste destination.');
  if(firstTrack+clipboard.trackCount>tracks.length)throw new Error('The destination needs enough existing tracks for this range.');
  for(const entry of clipboard.entries){
    assertClipDestination(entry.clip,entry.sourceType||'audio',tracks[firstTrack+entry.trackOffset]);
    if(isInstrumentClip(entry.clip)&&!entry.pattern)throw new Error('Clipboard pattern data is missing.');
  }
  if(validateOnly)return;
  const patterns=new Map();
  const additions=clipboard.entries.map(entry=>{
    const track=tracks[firstTrack+entry.trackOffset],clip={...copyClip(entry.clip),id:idFactory(),bar:(atBeat+entry.relativeBeat)/4};
    if(isInstrumentClip(clip)){
      const key=`${entry.trackOffset}:${entry.pattern.id}`;
      if(!patterns.has(key))patterns.set(key,{track,pattern:clonePattern(entry.pattern,idFactory())});
      clip.patternId=patterns.get(key).pattern.id;
    }
    return{track,clip};
  });
  for(const {track,pattern}of patterns.values()){track.patterns ||= [];track.patterns.push(pattern)}
  for(const entry of additions)entry.track.clips.push(entry.clip);
  return additions.map(entry=>entry.clip);
}

export function deleteTimeRange(tracks,selection,bpm,idFactory){
  const secondsPerBeat=60/bpm;
  for(let index=selection.firstTrack;index<=selection.lastTrack;index++){
    const track=tracks[index];if(!track)continue;
    track.clips=track.clips.flatMap(clip=>{
      const at=clip.bar*4,from=(selection.startBeat-at)*secondsPerBeat,to=(selection.endBeat-at)*secondsPerBeat,duration=clipDurationSeconds(clip,bpm);
      if(to<=0||from>=duration)return[clip];
      return[sliceAudioClip(clip,0,Math.min(from,duration),bpm,clip.id),sliceAudioClip(clip,Math.max(0,to),duration,bpm,idFactory())].filter(Boolean);
    });
  }
}

export function resizeClipAtBeat(clip,edge,beat,assetDuration,bpm,pattern){
  if(isInstrumentClip(clip)){
    if(!pattern)throw new Error('Instrument resizing requires the referenced pattern.');
    return resizeInstrumentClip(clip,edge,beat,pattern);
  }
  const startBeat=clip.bar*4,endBeat=startBeat+clipDurationSeconds(clip)*bpm/60,rate=clip.rate||1,minimumSeconds=60/bpm/960;
  if(edge==='end'){
    const duration=Math.max(minimumSeconds,(beat-startBeat)*60/bpm);
    if(clip.loop)clip.duration=duration;
    else clip.end=Math.min(assetDuration,clip.start+duration*rate);
  }else if(edge==='start'){
    if(clip.loop){
      const next=Math.max(0,Math.min(endBeat-1/960,beat)),delta=(next-startBeat)*60/bpm;
      clip.loopOffset=(((clip.loopOffset||0)+delta*rate)%(clip.end-clip.start)+(clip.end-clip.start))%(clip.end-clip.start);
      clip.bar=next/4;clip.duration=(endBeat-next)*60/bpm;
    }else{
      const earliest=Math.max(0,startBeat-clip.start/rate*bpm/60),next=Math.max(earliest,Math.min(endBeat-1/960,beat));
      clip.start+=(next-startBeat)*60/bpm*rate;clip.bar=next/4;
    }
  }else throw new RangeError('Unknown clip edge.');
  delete clip.envelopeOffset;delete clip.envelopeDuration;
  return clip;
}
