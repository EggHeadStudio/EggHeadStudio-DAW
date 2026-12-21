// Audio assets remain immutable shared references. All editable musical IDs are new.
export function duplicateProjectTrack(project,trackId,idFactory){
 const index=project.tracks.findIndex(track=>track.id===trackId);
 if(index<0)throw new Error('Select an existing project track. The Master bus cannot be duplicated.');
 if(project.tracks.length>=256)throw new Error('The project track limit is 256.');
 const source=project.tracks[index],copy=structuredClone(source),ids=new Map();
 const identity=id=>{if(!id)return id;if(!ids.has(id))ids.set(id,idFactory());return ids.get(id)};
 copy.id=identity(source.id);copy.name=`${source.name.slice(0,70)} copy`;
 // Preserve external sidechain references; self references follow the new owner.
 for(const effect of copy.fx?.effects||[]){effect.id=identity(effect.id);if(effect.params?.sidechain?.sourceTrackId===source.id)effect.params.sidechain.sourceTrackId=copy.id}
 for(const pattern of [...(copy.patterns||[]),...(copy.pattern?[copy.pattern]:[])]){if(pattern.id)pattern.id=identity(pattern.id);for(const note of pattern.notes||[]){note.id=identity(note.id);if(note.sourceNoteId)note.sourceNoteId=identity(note.sourceNoteId);if(note.padId)note.padId=identity(note.padId);if(note.takeId)note.takeId=identity(note.takeId)}}
 for(const pad of copy.drumRack?.pads||[])pad.id=identity(pad.id);
 if(copy.drumRack?.selectedPadId)copy.drumRack.selectedPadId=identity(copy.drumRack.selectedPadId);
 for(const clip of copy.clips||[]){clip.id=identity(clip.id);if(clip.patternId)clip.patternId=identity(clip.patternId);for(const capture of clip.instrumentCaptures||[]){capture.takeId=identity(capture.takeId);for(const note of capture.originalNotes||[]){note.id=identity(note.id);if(note.sourceNoteId)note.sourceNoteId=identity(note.sourceNoteId);if(note.padId)note.padId=identity(note.padId)}}if(clip.recording){for(const key of ['id','takeId','groupId'])if(clip.recording[key])clip.recording[key]=identity(clip.recording[key])}}
 project.tracks.splice(index+1,0,copy);
 const layer=project.loopStudio?.layers?.find(item=>item.trackId===source.id);
 // Explicitly duplicate saved Loop membership/material; backing selection stays unchanged.
 if(layer)project.loopStudio.layers.splice(project.loopStudio.layers.indexOf(layer)+1,0,{...structuredClone(layer),trackId:copy.id});
 return copy;
}
