import {isInstrumentClip,validateInstrumentData} from './instrument-clips.js';

export const DEFAULT_MASTER_SETTINGS=Object.freeze({eq:0,threshold:-12,makeup:0,volume:1});
export const LEGACY_PROJECT_SCHEMA_VERSION=1;
export const INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION=2;
export const PROJECT_SCHEMA_VERSION=INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION;

export function hasTypedInstrumentClips(project){
  return Boolean(Array.isArray(project?.tracks)&&project.tracks.some(track=>Array.isArray(track?.clips)&&track.clips.some(isInstrumentClip)));
}

function assertKnownProjectSchema(schemaVersion){
  if(schemaVersion!==undefined&&(!Number.isInteger(schemaVersion)||schemaVersion<0||schemaVersion>PROJECT_SCHEMA_VERSION)){
    throw new Error(`Unsupported project schema version: ${schemaVersion}`);
  }
}

export function normalizeProjectSchema(project){
  if(!project||typeof project!=='object'||!Array.isArray(project.tracks))throw new Error('Invalid project');
  assertKnownProjectSchema(project.schemaVersion);
  if(project.derivedAudio!==undefined&&(!Array.isArray(project.derivedAudio)||project.derivedAudio.length>50000||project.derivedAudio.some(row=>!row||[row.originalAssetId,row.processedAssetId].some(id=>typeof id!=='string'||!id||id.length>256))))throw new Error('Invalid original/derived audio references.');
  if(project.sampleOrganization!==undefined&&(!project.sampleOrganization||Array.isArray(project.sampleOrganization)||typeof project.sampleOrganization!=='object'||Object.keys(project.sampleOrganization).length>50000||Object.entries(project.sampleOrganization).some(([id,path])=>!id||id.length>256||typeof path!=='string'||path.length>512||path.includes('\\')||path.includes('\0')||path.split('/').some(part=>part==='.'||part==='..'))))throw new Error('Invalid portable sample organization.');
  if(project.masterFx!==undefined&&(!project.masterFx||!Array.isArray(project.masterFx.effects)))throw new Error('Invalid master effect chain');
  if(project.masterRange!==undefined&&project.masterRange!==null&&(!Number.isFinite(project.masterRange.startBeat)||!Number.isFinite(project.masterRange.endBeat)||project.masterRange.startBeat<0||project.masterRange.endBeat-project.masterRange.startBeat<1))throw new Error('Invalid master export range');
  if(project.loopStudio!==undefined){const state=project.loopStudio;if(!state||state.version!==1||!Array.isArray(state.layers)||state.layers.length>128)throw new Error('Invalid Loop Studio project data.');const ids=new Set();for(const layer of state.layers){if(!layer||typeof layer.trackId!=='string'||ids.has(layer.trackId)||!Number.isInteger(layer.bars)||layer.bars<1||layer.bars>16||!Number.isFinite(layer.phaseBars)||layer.phaseBars<0||layer.phaseBars>=layer.bars||layer.sourceType!==undefined&&!['instrument','audioSample','microphone'].includes(layer.sourceType))throw new Error('Invalid Loop Studio layer.');ids.add(layer.trackId);if(!project.tracks.some(track=>track.id===layer.trackId))throw new Error('Loop Studio layer references a missing track.')}}
  if(project.loopStudio){const state=project.loopStudio;if(state.captureMode!==undefined&&!['fixed','user','smart'].includes(state.captureMode)||state.smartFamily!==undefined&&!['binary','ternary'].includes(state.smartFamily)||state.captureBars!==undefined&&![1,2,3,4,6,8,12,16].includes(state.captureBars))throw new Error('Invalid default Loop capture settings.');}
  for(const layer of project.loopStudio?.layers||[]){
    if(layer.captureMode!==undefined&&!['fixed','user','smart'].includes(layer.captureMode)||layer.smartFamily!==undefined&&!['binary','ternary'].includes(layer.smartFamily))throw new Error('Invalid Smart Loop mode or length family.');
  }
  for(const track of project.tracks)for(const clip of track.clips||[]){const processing=clip.audioProcessing;if(processing!==undefined&&(processing?.version!==1||!['smart-loop','recording-input','rhythmic-sync'].includes(processing.kind)||typeof processing.originalAssetId!=='string'||!processing.originalAssetId||typeof processing.processedAssetId!=='string'||!processing.processedAssetId||!Number.isSafeInteger(processing.targetFrames)||processing.targetFrames<1||processing.kind==='smart-loop'&&(!['binary','ternary'].includes(processing.family)||![1,2,3,4,6,8,12,16].includes(processing.bars))))throw new Error('Invalid derived audio metadata.');}
  for(const track of project.tracks)for(const clip of track.clips||[]){
    const region=clip.audioProcessing?.sourceRegion;if(region!==undefined&&(!region||!Number.isSafeInteger(region.startFrame)||!Number.isSafeInteger(region.endFrame)||region.startFrame<0||region.endFrame<=region.startFrame))throw new Error('Invalid original audio region.');
    const input=clip.audioProcessing?.input;
    if(input!==undefined&&(!input||!Number.isFinite(input.gain)||input.gain<0||input.gain>10**(24/20)+1e-8||!Number.isFinite(input.appliedGainDb)||input.appliedGainDb>24||input.appliedGainDb < -400))throw new Error('Invalid recording input processing.');
    if(clip.instrumentCaptures!==undefined){
      if(!Array.isArray(clip.instrumentCaptures)||clip.instrumentCaptures.length>2048)throw new Error('Invalid original instrument captures.');
      const takeIds=new Set();for(const take of clip.instrumentCaptures){
        if(!take||take.version!==1||take.mode!=='smart'||typeof take.takeId!=='string'||takeIds.has(take.takeId)||![1,2,3,4,6,8,12,16].includes(take.bars)||!['binary','ternary'].includes(take.family)||!Number.isSafeInteger(take.frames)||take.frames<1||!Number.isFinite(take.sampleRate)||take.sampleRate<8000||take.sampleRate>192000||take.frames>take.sampleRate*96||!Number.isFinite(take.bpm)||take.bpm<40||take.bpm>240||!Array.isArray(take.originalNotes)||take.originalNotes.length>100000)throw new Error('Invalid original instrument capture.');
        takeIds.add(take.takeId);for(const note of take.originalNotes)if(!note||typeof note.id!=='string'||!Number.isFinite(note.beat)||note.beat<0||!Number.isFinite(note.durationBeats)||note.durationBeats<=0||note.durationBeats>384||!Number.isFinite(note.velocity)||note.velocity<0||note.velocity>1||(note.midi!==undefined&&(!Number.isInteger(note.midi)||note.midi<0||note.midi>127))||note.padId!==undefined&&!track.drumRack?.pads?.some(pad=>pad.id===note.padId))throw new Error('Invalid original instrument event.');
      }
    }
  }
  const typed=hasTypedInstrumentClips(project);
  if(project.loopStudio?.clickMode!==undefined&&!['off','count-in','take','continuous'].includes(project.loopStudio.clickMode))throw new Error('Invalid Loop click mode.');
  if(project.loopStudio?.clickVolume!==undefined&&(!Number.isFinite(project.loopStudio.clickVolume)||project.loopStudio.clickVolume<0||project.loopStudio.clickVolume>.5))throw new Error('Invalid Loop click volume.');
  const backing=project.loopStudio?.backing;
  if(backing&&(!['off','whole','range'].includes(backing.mode)||!Number.isInteger(backing.startBar)||backing.startBar<0||!Number.isInteger(backing.endBar)||backing.endBar<=backing.startBar||backing.endBar-backing.startBar>64||typeof backing.repeat!=='boolean'||!Number.isFinite(backing.level)||backing.level<0||backing.level>1.5||!Array.isArray(backing.trackIds)||backing.trackIds.some(id=>typeof id!=='string'||!project.tracks.some(track=>track.id===id))))throw new Error('Invalid Loop Arrangement backing settings.');
  if(typed){
    for(const track of project.tracks)if(track.patterns!==undefined||(track.clips||[]).some(isInstrumentClip))validateInstrumentData(track);
    project.schemaVersion=INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION;
  }else{
    project.schemaVersion=LEGACY_PROJECT_SCHEMA_VERSION;
  }
  return project;
}

export function trackPlaybackType(track){
  return track.drumRack?'drumRack':track.sampler?'sampler':'audio';
}

export function createProjectTrack({name,color,type='audio',assetId=null,duration=0,pitch=null},id,{instrumentClipModel=false}={}){
  name=String(name??'').trim();
  if(!name||name.length>80)throw new RangeError('Track name must contain 1-80 characters.');
  if(!/^#[0-9a-f]{6}$/i.test(color))throw new RangeError('Choose a valid track color.');
  if(!['audio','sampler','drumRack'].includes(type))throw new RangeError('Unsupported track type.');
  if(type==='sampler'&&(!assetId||!Number.isFinite(duration)||duration<=0)&&!instrumentClipModel)throw new Error('Choose a loaded sample for the Sampler track.');
  const track={id,name,color,volume:.85,pan:0,mute:false,solo:false,clips:[],pattern:{notes:[]},fx:{filterType:'lowpass',cutoff:20000,resonance:.7,delay:0,delayTime:.25,feedback:.25}};
  if(instrumentClipModel&&type!=='audio'){
    delete track.pattern;
    track.patterns=[];
  }
  if(type==='sampler')track.sampler={asset:assetId,rootNote:pitch?.midi||60,start:0,end:duration,mode:'melodic',detected:pitch?.name||null,confidence:pitch?.confidence||null};
  // The instrument-clip model starts with one pad; the legacy path keeps its fixed 16-pad grid.
  if(type==='drumRack')track.drumRack={steps:16,pads:Array.from({length:instrumentClipModel?1:16},(_,index)=>({id:globalThis.crypto?.randomUUID?.()||`${id}-pad-${index}`,name:`Pad ${index+1}`,note:36+index,asset:assetId,volume:1,pitch:0,pan:0,mute:false}))};
  return track;
}

export function normalizeArrangementLoop(project){
  project.loopStart=Number.isFinite(project.loopStart)&&project.loopStart>=0?project.loopStart:0;
  project.loopEnd=Number.isFinite(project.loopEnd)&&project.loopEnd>project.loopStart?project.loopEnd:project.loopStart+4;
  project.loop=Boolean(project.loop);
  return project;
}

export function createEmptyProject(name='Untitled Project'){
  return{
    id:globalThis.crypto?.randomUUID?.()||`project-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    schemaVersion:LEGACY_PROJECT_SCHEMA_VERSION,
    name,
    bpm:120,
    loop:false,
    loopStart:0,
    loopEnd:4,
    patternBeats:64,
    tracks:[],
    masterSettings:{...DEFAULT_MASTER_SETTINGS},
    masterFx:{effects:[]},
    masterRange:null
  };
}

export function serializeProject(project){
  if(!project||typeof project!=='object')throw new Error('Invalid project');
  assertKnownProjectSchema(project.schemaVersion);
  for(const track of project.tracks)for(const clip of track.clips||[]){
    const region=clip.audioProcessing?.sourceRegion;if(region!==undefined&&(!region||!Number.isSafeInteger(region.startFrame)||!Number.isSafeInteger(region.endFrame)||region.startFrame<0||region.endFrame<=region.startFrame))throw new Error('Invalid original audio region.');
    const input=clip.audioProcessing?.input;
    if(input!==undefined&&(!input||!Number.isFinite(input.gain)||input.gain<0||input.gain>10**(24/20)+1e-8||!Number.isFinite(input.appliedGainDb)||input.appliedGainDb>24||input.appliedGainDb < -400))throw new Error('Invalid recording input processing.');
    if(clip.instrumentCaptures!==undefined){
      if(!Array.isArray(clip.instrumentCaptures)||clip.instrumentCaptures.length>2048)throw new Error('Invalid original instrument captures.');
      const takeIds=new Set();for(const take of clip.instrumentCaptures){
        if(!take||take.version!==1||take.mode!=='smart'||typeof take.takeId!=='string'||takeIds.has(take.takeId)||![1,2,3,4,6,8,12,16].includes(take.bars)||!['binary','ternary'].includes(take.family)||!Number.isSafeInteger(take.frames)||take.frames<1||!Number.isFinite(take.sampleRate)||take.sampleRate<8000||take.sampleRate>192000||take.frames>take.sampleRate*96||!Number.isFinite(take.bpm)||take.bpm<40||take.bpm>240||!Array.isArray(take.originalNotes)||take.originalNotes.length>100000)throw new Error('Invalid original instrument capture.');
        takeIds.add(take.takeId);for(const note of take.originalNotes)if(!note||typeof note.id!=='string'||!Number.isFinite(note.beat)||note.beat<0||!Number.isFinite(note.durationBeats)||note.durationBeats<=0||note.durationBeats>384||!Number.isFinite(note.velocity)||note.velocity<0||note.velocity>1||(note.midi!==undefined&&(!Number.isInteger(note.midi)||note.midi<0||note.midi>127))||note.padId!==undefined&&!track.drumRack?.pads?.some(pad=>pad.id===note.padId))throw new Error('Invalid original instrument event.');
      }
    }
  }
  const typed=hasTypedInstrumentClips(project);
  if(typed){
    const copy={...project,schemaVersion:INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION};
    for(const track of copy.tracks||[])if(track.patterns!==undefined||(track.clips||[]).some(isInstrumentClip))validateInstrumentData(track);
    return JSON.stringify(copy,null,2);
  }
  if(project.schemaVersion===INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION)throw new Error('Project schema 2 requires typed instrument clips.');
  return JSON.stringify(project,null,2);
}

export function parseProject(serialized){
  const project=JSON.parse(serialized);
  if(!project||!Array.isArray(project.tracks)||!Number.isFinite(project.bpm))throw new Error('Invalid project');
  assertKnownProjectSchema(project.schemaVersion);
  for(const track of project.tracks)for(const clip of track.clips||[]){
    const region=clip.audioProcessing?.sourceRegion;if(region!==undefined&&(!region||!Number.isSafeInteger(region.startFrame)||!Number.isSafeInteger(region.endFrame)||region.startFrame<0||region.endFrame<=region.startFrame))throw new Error('Invalid original audio region.');
    const input=clip.audioProcessing?.input;
    if(input!==undefined&&(!input||!Number.isFinite(input.gain)||input.gain<0||input.gain>10**(24/20)+1e-8||!Number.isFinite(input.appliedGainDb)||input.appliedGainDb>24||input.appliedGainDb < -400))throw new Error('Invalid recording input processing.');
    if(clip.instrumentCaptures!==undefined){
      if(!Array.isArray(clip.instrumentCaptures)||clip.instrumentCaptures.length>2048)throw new Error('Invalid original instrument captures.');
      const takeIds=new Set();for(const take of clip.instrumentCaptures){
        if(!take||take.version!==1||take.mode!=='smart'||typeof take.takeId!=='string'||takeIds.has(take.takeId)||![1,2,3,4,6,8,12,16].includes(take.bars)||!['binary','ternary'].includes(take.family)||!Number.isSafeInteger(take.frames)||take.frames<1||!Number.isFinite(take.sampleRate)||take.sampleRate<8000||take.sampleRate>192000||take.frames>take.sampleRate*96||!Number.isFinite(take.bpm)||take.bpm<40||take.bpm>240||!Array.isArray(take.originalNotes)||take.originalNotes.length>100000)throw new Error('Invalid original instrument capture.');
        takeIds.add(take.takeId);for(const note of take.originalNotes)if(!note||typeof note.id!=='string'||!Number.isFinite(note.beat)||note.beat<0||!Number.isFinite(note.durationBeats)||note.durationBeats<=0||note.durationBeats>384||!Number.isFinite(note.velocity)||note.velocity<0||note.velocity>1||(note.midi!==undefined&&(!Number.isInteger(note.midi)||note.midi<0||note.midi>127))||note.padId!==undefined&&!track.drumRack?.pads?.some(pad=>pad.id===note.padId))throw new Error('Invalid original instrument event.');
      }
    }
  }
  const typed=hasTypedInstrumentClips(project);
  if(typed&&project.schemaVersion!==INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION)throw new Error('Typed instrument clips require project schema 2.');
  if(!typed&&project.schemaVersion===INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION)throw new Error('Project schema 2 requires typed instrument clips.');
  if(project.masterFx!==undefined&&(!project.masterFx||!Array.isArray(project.masterFx.effects)))throw new Error('Invalid master effect chain');
  if(project.masterRange!==undefined&&project.masterRange!==null&&(!Number.isFinite(project.masterRange.startBeat)||!Number.isFinite(project.masterRange.endBeat)||project.masterRange.startBeat<0||project.masterRange.endBeat-project.masterRange.startBeat<1))throw new Error('Invalid master export range');
  if(typed)for(const track of project.tracks)if(track.patterns!==undefined||(track.clips||[]).some(isInstrumentClip))validateInstrumentData(track);
  project.schemaVersion=typed?INSTRUMENT_CLIP_PROJECT_SCHEMA_VERSION:LEGACY_PROJECT_SCHEMA_VERSION;
  normalizeProjectSchema(project);
  project.id||=globalThis.crypto?.randomUUID?.()||`project-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return project;
}

export function planProjectReset(project,choice){
  if(!['save','discard','cancel'].includes(choice))throw new RangeError(`Unknown project reset choice: ${choice}`);
  if(choice==='cancel')return{choice,project:null,serialized:null};
  return{
    choice,
    project:createEmptyProject(),
    serialized:choice==='save'?serializeProject(project):null
  };
}

export function isTrackAudible(track,tracks){
  const hasSolo=tracks.some(item=>item.solo);
  return !track.mute&&(!hasSolo||track.solo);
}

export function deleteProjectTrack(project,index){
  if(!Number.isInteger(index)||index<0||index>=project.tracks.length)return false;
  const [removed]=project.tracks.splice(index,1);
  if(project.loopStudio){project.loopStudio.layers=project.loopStudio.layers.filter(layer=>layer.trackId!==removed.id);if(project.loopStudio.backing?.trackIds)project.loopStudio.backing.trackIds=project.loopStudio.backing.trackIds.filter(id=>id!==removed.id)}
  for(const track of [...project.tracks,{fx:project.masterFx}])for(const effect of track.fx?.effects||[]){
    const sidechain=effect.params?.sidechain;
    if(sidechain?.sourceTrackId===removed.id)sidechain.sourceTrackId='';
  }
  return true;
}
