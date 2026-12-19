import test from 'node:test';
import assert from 'node:assert/strict';
import {LoopInstrumentCapture,beatAtAudioTime,commonLoopBars,createAudioSampleLoopClip,createLoopPlaybackProject,loopLayerPhase,quantizeBeat,removeLoopTake,scheduleLoopMetronome,setLoopLayerLength,transferAllLoopLayers} from '../src/loop-studio.js';
import {clipDurationSeconds,loopClipOccurrences} from '../src/audio.js';
import {PerformanceInputEventStream} from '../src/performance-input-events.js';
import {parseProject,serializeProject} from '../src/project-state.js';
import {createInstrumentClip} from '../src/instrument-clips.js';
import {createPortableProjectArchive,openPortableProjectArchive} from '../src/portable-project.js';
import {RecordingCapture} from '../src/recording-capture.js';

const track=()=>({id:'s1',name:'Bass',sampler:{rootNote:36},clips:[],patterns:[]});
test('independent 3 and 4 bar layers realign at a bounded 12 bar cycle',()=>{
 assert.equal(commonLoopBars([3,4]),12);assert.equal(commonLoopBars([3,4,8]),24);
 assert.throws(()=>commonLoopBars([3,4],{maximum:8}),/exceeds/);
});
test('audio clock mapping and quantization use stable beat values',()=>{
 assert.equal(beatAtAudioTime(3,1,120),4);assert.equal(quantizeBeat(1.13,.25),1.25);
});
test('per-layer phase and progress follow the shared transport clock',()=>{
 assert.deepEqual(loopLayerPhase(0,120,3),{barIndex:0,progress:0,phaseBars:0});
 assert.deepEqual(loopLayerPhase(3,120,3),{barIndex:1,progress:.5,phaseBars:1.5});
 assert.deepEqual(loopLayerPhase(6,120,3),{barIndex:0,progress:0,phaseBars:0});
 assert.deepEqual(loopLayerPhase(6,120,4),{barIndex:3,progress:0,phaseBars:3});
 assert.throws(()=>loopLayerPhase(-1,120,3),/Invalid shared-clock/);
});
test('microphone PCM stop can be scheduled at an exact quantized frame boundary',async()=>{
 const calls=[],capture=new RecordingCapture({currentTime:1,sampleRate:48000});capture.state='recording';capture.node={port:{postMessage:data=>{calls.push(data);queueMicrotask(()=>capture.resolveStop({chunks:[],frames:0,sampleRate:48000}))}}};
 const result=await capture.stopAt(144000);assert.deepEqual(calls,[{type:'stop',stopFrame:144000}]);assert.equal(result.sampleRate,48000);
 await assert.rejects(capture.stopAt(1.5),/AudioContext sample frame/);
});
test('audible count-in clicks are scheduled on the shared audio clock and can be cancelled',()=>{
 const calls=[],node=()=>({frequency:{setValueAtTime:(...args)=>calls.push(['frequency',...args])},gain:{setValueAtTime:(...args)=>calls.push(['gain',...args]),linearRampToValueAtTime:(...args)=>calls.push(['ramp',...args]),exponentialRampToValueAtTime:(...args)=>calls.push(['end',...args])},connect(){return this},start:at=>calls.push(['start',at]),stop:at=>calls.push(['stop',at]),disconnect(){calls.push(['disconnect'])}}),context={destination:{},createOscillator:node,createGain:node};
 const cancel=scheduleLoopMetronome(context,10,120,{countInBars:1,takeBars:1});
 assert.deepEqual(calls.filter(item=>item[0]==='start').map(item=>item[1]),[10,10.5,11,11.5,12,12.5,13,13.5]);
 cancel();assert.equal(calls.filter(item=>item[0]==='disconnect').length,16);
 assert.throws(()=>scheduleLoopMetronome(context,10,120,{countInBars:3}),/Invalid loop metronome/);
});
test('capture pairs overlapping same-pitch notes by pointer identity and preserves editable notes',()=>{
 const events=new PerformanceInputEventStream(),instrument=track(),project={tracks:[instrument]},ids=(()=>{let n=0;return()=>`id${++n}`})();
 const capture=new LoopInstrumentCapture({project,track:instrument,bars:1,bpm:120,idFactory:ids,events});capture.start(10);
 const send=(type,pointerId,audioTime)=>events.emit({type,kind:'note',trackId:'s1',pointerId,midi:48,velocity:.7,audioTime});
 send('noteOn',1,10.25);send('noteOn',2,10.5);send('noteOff',1,10.75);send('noteOff',2,11);
 const take=capture.finish(12);const pattern=instrument.patterns[0];
 assert.equal(pattern.lengthBeats,4);assert.equal(pattern.notes.length,2);assert.equal(pattern.notes[0].beat,.5);assert.equal(pattern.notes[1].beat,1);
 assert.equal(pattern.notes[0].durationBeats,1);assert.equal(pattern.notes[1].durationBeats,1);assert.equal(take.notes.length,2);
 assert.equal(capture.undo(),true);assert.equal(instrument.patterns.length,0);assert.equal(instrument.clips.length,0);capture.dispose();
});
test('cancelled starts do not create phantom notes and held notes truncate at loop boundary',()=>{
 const events=new PerformanceInputEventStream(),instrument=track(),capture=new LoopInstrumentCapture({project:{tracks:[instrument]},track:instrument,bars:1,bpm:120,idFactory:(()=>{let n=0;return()=>`a${++n}`})(),events});capture.start(0);
 const emit=(type,pointerId,audioTime)=>events.emit({type,kind:'note',trackId:'s1',pointerId,midi:60,velocity:1,audioTime});
 emit('noteOn',1,.5);emit('cancel',1,.6);emit('noteOn',2,1.8);capture.finish(2);
 assert.equal(instrument.patterns[0].notes.length,1);assert.equal(instrument.patterns[0].notes[0].durationBeats,.5);capture.dispose();
});
test('committed instrument take identities survive project reload and remove only their Loop notes',()=>{
 const instrument=track(),ids=(()=>{let value=0;return()=>`take-id-${++value}`})(),clip=createInstrumentClip(instrument,0,ids,{lengthBeats:4});clip.loopStudio=true;clip.loopBars=1;
 const capture=new LoopInstrumentCapture({project:{tracks:[instrument]},track:instrument,bars:1,bpm:120,idFactory:ids});capture.start(2);capture.handle({type:'noteOn',kind:'note',trackId:instrument.id,pointerId:1,midi:48,velocity:.8,audioTime:2});capture.handle({type:'noteOff',kind:'note',trackId:instrument.id,pointerId:1,audioTime:2.5});const take=capture.finish(4);capture.dispose();
 const copiedClip={...clip,id:ids(),loopStudio:false};instrument.clips.push(copiedClip);const copiedPattern={...instrument.patterns[0],id:ids(),notes:instrument.patterns[0].notes.map(note=>({...note,id:ids()}))};instrument.patterns.push(copiedPattern);copiedClip.patternId=copiedPattern.id;
 const project={id:'take-project',schemaVersion:2,name:'Take persistence',bpm:120,tracks:[instrument],loopStudio:{version:1,layers:[{trackId:instrument.id,bars:1,phaseBars:0}]}};
 const restored=parseProject(serializeProject(project)),restoredTrack=restored.tracks[0];assert.equal(restoredTrack.patterns[0].notes[0].takeId,take.takeId);assert.equal(removeLoopTake(restoredTrack,take.takeId),1);assert.equal(restoredTrack.patterns[0].notes.length,0);assert.equal(restoredTrack.patterns[1].notes.length,1);assert.equal(restoredTrack.clips.length,2);
});
test('persisted microphone Loop take can be removed without deleting its shared source identity',()=>{
 const audio={id:'mic',clips:[{id:'mic-take-1',kind:'audio',asset:'shared-asset',loopStudio:true,recording:{frames:48000,name:'Vocal take'}}]},before=audio.clips[0];
 assert.equal(removeLoopTake(audio,'mic-take-1'),1);assert.equal(audio.clips.length,0);assert.equal(before.asset,'shared-asset');assert.equal(removeLoopTake(audio,'mic-take-1'),0);
});
test('all-layer Arrangement transfer preserves shared assets and makes independent bounded copies',()=>{
 const sampler={id:'s',name:'Sampler',sampler:{asset:'sampler-a',rootNote:60},patterns:[{id:'p',name:'Melody',lengthBeats:12,notes:[{id:'n',beat:1,midi:60,durationBeats:.5,velocity:.8}]}],clips:[{id:'loop-p',kind:'instrument',patternId:'p',bar:0,durationBeats:12,offsetBeats:0,loop:true,gain:1,loopStudio:true,loopBars:3}],volume:.8,pan:0,fx:{effects:[]}};
 const audio={id:'a',name:'Audio',clips:[{id:'loop-a',kind:'audio',asset:'audio-a',bar:0,start:.25,end:1.25,startFrame:12000,endFrame:60000,sourceSampleRate:48000,rate:1,gain:1,loop:true,loopStudio:true,loopBars:4,phaseBars:1}],volume:.7,pan:-.2,fx:{effects:[]}};
 const project={bpm:120,tracks:[sampler,audio],loopStudio:{version:1,layers:[{trackId:'s',bars:3,phaseBars:0},{trackId:'a',bars:4,phaseBars:1}]}};let id=0;const copyCount=transferAllLoopLayers(project,{destinationBar:8,durationBars:12},()=>`copy-${++id}`);
 assert.equal(copyCount,2);assert.equal(sampler.clips.length,2);assert.equal(audio.clips.length,2);
 const instrumentCopy=sampler.clips[1],patternCopy=sampler.patterns[1],audioCopy=audio.clips[1];assert.equal(instrumentCopy.bar,8);assert.equal(instrumentCopy.durationBeats,48);assert.notEqual(instrumentCopy.patternId,'p');assert.notEqual(patternCopy.notes[0].id,'n');
 assert.equal(audioCopy.bar,9);assert.equal(audioCopy.duration,22);assert.equal(audioCopy.asset,'audio-a');assert.equal(audioCopy.startFrame,12000);assert.equal(audioCopy.endFrame,60000);assert.equal(audioCopy.loop,true);assert.equal(audioCopy.loopStudio,undefined);
 assert.throws(()=>transferAllLoopLayers(project,{destinationBar:0,durationBars:65},()=>`bad-${++id}`),/1 to 64 bars/);assert.equal(sampler.clips.length,2);assert.equal(audio.clips.length,2);
});
test('layer length is persisted on project track reference',()=>{
 const instrument=track(),project={tracks:[instrument]};setLoopLayerLength(project,instrument,3);
 assert.deepEqual(project.loopStudio,{version:1,layers:[{trackId:'s1',bars:3,phaseBars:0}]});
});
test('audio sample layers keep exact source frames and repeat on independent musical phases',()=>{
 const audio={id:'a1',name:'Texture',clips:[],volume:.8,pan:-.2,fx:{effects:[]}},buffer={length:48000,sampleRate:24000},project={tracks:[audio]},clip=createAudioSampleLoopClip(audio,'asset-shared',buffer,3,()=> 'loop-a',120,24120);
 setLoopLayerLength(project,audio,3);
 assert.equal(clip.asset,'asset-shared');assert.equal(clip.startFrame,120);assert.equal(clip.endFrame,24120);assert.equal(clip.start,120/24000);assert.equal(clip.end,24120/24000);assert.equal(clip.rate,1);assert.equal(clip.loop,true);
 assert.equal(clipDurationSeconds(clip,120),6);assert.equal(clipDurationSeconds(clip,60),12);
 assert.deepEqual(loopClipOccurrences(clip,0,26,120,{enabled:true}).map(item=>item.at),[0,6,12,18,24]);
 const four={...clip,loopBars:4,phaseBars:1};assert.deepEqual(loopClipOccurrences(four,0,26,120,{enabled:true}).map(item=>item.at),[2,10,18]);
 assert.deepEqual(loopClipOccurrences(clip,13,14,120,{enabled:true,includeOverlap:true}).map(item=>({at:item.at,skip:item.skip,duration:item.duration})),[{at:12,skip:1,duration:5}]);
});
test('Free Loop audio keeps an independent captured period while musical layers continue',()=>{
 const mic={id:'mic',clips:[{id:'free',kind:'audio',asset:'take',bar:0,start:0,end:2.37,loop:true,loopStudio:true,loopBars:1,freeDurationSeconds:2.37,freePhaseSeconds:5.125}]},instrument=track();
 const project={bpm:120,loop:true,loopStart:0,loopEnd:4,tracks:[mic,instrument],loopStudio:{version:1,layers:[{trackId:'mic',bars:1},{trackId:'s1',bars:3}]}};
 const playback=createLoopPlaybackProject(project,{continuous:true});assert.equal(playback.loop,false);assert.equal(clipDurationSeconds(playback.tracks[0].clips[0],120),2.37);
 assert.deepEqual(loopClipOccurrences(playback.tracks[0].clips[0],4,11,120,{enabled:true}).map(item=>item.at),[5.125,7.495,9.865]);
 assert.equal(createLoopPlaybackProject(project).loop,true);
});
test('instrument overdub off replaces prior Loop notes and undo restores them',()=>{
 const instrument=track(),ids=(()=>{let n=0;return()=>`overdub-${++n}`})(),oldClip=createInstrumentClip(instrument,0,ids,{lengthBeats:4});oldClip.loopStudio=true;oldClip.loopBars=1;instrument.patterns[0].notes.push({id:'old-note',beat:0,midi:48,durationBeats:.5,velocity:.8});
 const capture=new LoopInstrumentCapture({project:{tracks:[instrument]},track:instrument,bars:1,bpm:120,idFactory:ids,overdub:false});capture.start(1);capture.handle({type:'noteOn',kind:'note',trackId:instrument.id,pointerId:1,midi:60,velocity:.8,audioTime:1.5});capture.handle({type:'noteOff',kind:'note',trackId:instrument.id,pointerId:1,audioTime:1.75});capture.finish(3);
 assert.equal(instrument.clips.filter(clip=>clip.loopStudio).length,1);assert.deepEqual(instrument.patterns.at(-1).notes.map(note=>note.midi),[60]);assert.equal(capture.undo(),true);assert.equal(instrument.clips[0].id,oldClip.id);assert.equal(instrument.patterns[0].notes[0].id,'old-note');capture.dispose();
});
test('Loop Studio metadata survives project JSON round trip and rejects orphan track references',()=>{
 const instrument=track();createInstrumentClip(instrument,0,(()=>{let n=0;return()=>`clip${++n}`})(),{lengthBeats:12});const project={id:'p',schemaVersion:2,name:'Loop',bpm:120,tracks:[instrument],loopStudio:{version:1,layers:[{trackId:'s1',bars:3,phaseBars:0}]}};
 assert.deepEqual(parseProject(serializeProject(project)).loopStudio,project.loopStudio);
 assert.throws(()=>parseProject(JSON.stringify({...project,loopStudio:{version:1,layers:[{trackId:'missing',bars:3,phaseBars:0}]}})),/missing track/);
});
test('portable EHS archive restores Loop Studio layer definitions and editable clips',async()=>{
 const instrument=track();createInstrumentClip(instrument,0,(()=>{let n=0;return()=>`ehs${++n}`})(),{lengthBeats:12});
 const project={id:'p',schemaVersion:2,name:'Portable Loop',bpm:120,tracks:[instrument],loopStudio:{version:1,layers:[{trackId:'s1',bars:3,phaseBars:0}]}};
 const archive=await createPortableProjectArchive(project,{assetFiles:new Map()});const restored=await openPortableProjectArchive(archive,{useWorker:false});
 assert.deepEqual(restored.project.loopStudio,project.loopStudio);assert.equal(restored.project.tracks[0].clips[0].durationBeats,12);
});
test('audio Loop assets remain shared references and portable frame-exact loop data survives EHS round trip',async()=>{
 const audio={id:'audio-track',name:'Texture',volume:.8,pan:.25,mute:false,solo:false,clips:[],fx:{effects:[]}},buffer={length:48000,sampleRate:24000};
 createAudioSampleLoopClip(audio,'source-asset',buffer,3,()=> 'audio-loop',120,24120);
 const project={id:'audio-loop-project',schemaVersion:1,name:'Audio Loop',bpm:120,tracks:[audio],loopStudio:{version:1,layers:[{trackId:audio.id,bars:3,phaseBars:1}]}};
 const bytes=new Uint8Array([1,2,3,4]),archive=await createPortableProjectArchive(project,{assetFiles:new Map([['source-asset',new Blob([bytes],{type:'audio/wav'})]])}),restored=await openPortableProjectArchive(archive,{useWorker:false}),clip=restored.project.tracks[0].clips[0];
 assert.equal(clip.asset,'source-asset');assert.equal(clip.startFrame,120);assert.equal(clip.endFrame,24120);assert.deepEqual(restored.project.loopStudio,project.loopStudio);assert.deepEqual(new Uint8Array(await restored.assetFiles.get('source-asset').arrayBuffer()),bytes);
});
