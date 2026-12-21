import {duplicateProjectTrack} from './track-duplicate.js';
import {makePatternIndependent,patternForClip} from './instrument-clips.js';
export function duplicateLoopLayer(project,trackId,idFactory){
 if(!project.loopStudio?.layers.some(layer=>layer.trackId===trackId))throw new Error('Select a saved Loop layer.');
 const copy=duplicateProjectTrack(project,trackId,idFactory);
 copy.clips=copy.clips.filter(clip=>clip.loopStudio);const patterns=new Set(copy.clips.map(clip=>clip.patternId).filter(Boolean));if(copy.patterns)copy.patterns=copy.patterns.filter(pattern=>patterns.has(pattern.id));
 return copy;
}
export function duplicateLoopTake(track,takeId,idFactory){
 const audio=track.clips.find(clip=>clip.loopStudio&&clip.recording&&clip.id===takeId);
 if(audio){const copy=structuredClone(audio);copy.id=idFactory();copy.recording={...copy.recording,takeId:copy.id,groupId:copy.id,name:(copy.recording.name||'Take')+' copy'};track.clips.push(copy);return copy}
 const source=track.clips.find(clip=>clip.loopStudio&&(patternForClip(track,clip)?.notes.some(note=>note.takeId===takeId)||clip.instrumentCaptures?.some(capture=>capture.takeId===takeId)));
 if(!source)throw new Error('This saved take no longer exists.');
 const copy=structuredClone(source),newTake=idFactory();copy.id=idFactory();makePatternIndependent(track,copy,idFactory);const pattern=patternForClip(track,copy);
 pattern.notes=pattern.notes.filter(note=>note.takeId===takeId).map(note=>({...note,id:idFactory(),takeId:newTake}));
 copy.instrumentCaptures=copy.instrumentCaptures?.filter(capture=>capture.takeId===takeId).map(capture=>({...capture,takeId:newTake,originalNotes:capture.originalNotes.map(note=>({...note,id:idFactory()}))}));track.clips.push(copy);return copy;
}
