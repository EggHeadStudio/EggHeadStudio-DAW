import test from 'node:test';
import assert from 'node:assert/strict';
import {LoopInstrumentCapture,beatAtAudioTime,commonLoopBars,quantizeBeat,scheduleLoopMetronome,setLoopLayerLength} from '../src/loop-studio.js';
import {PerformanceInputEventStream} from '../src/performance-input-events.js';
import {parseProject,serializeProject} from '../src/project-state.js';
import {createInstrumentClip} from '../src/instrument-clips.js';
import {createPortableProjectArchive,openPortableProjectArchive} from '../src/portable-project.js';

const track=()=>({id:'s1',name:'Bass',sampler:{rootNote:36},clips:[],patterns:[]});
test('independent 3 and 4 bar layers realign at a bounded 12 bar cycle',()=>{
 assert.equal(commonLoopBars([3,4]),12);assert.equal(commonLoopBars([3,4,8]),24);
 assert.throws(()=>commonLoopBars([3,4],{maximum:8}),/exceeds/);
});
test('audio clock mapping and quantization use stable beat values',()=>{
 assert.equal(beatAtAudioTime(3,1,120),4);assert.equal(quantizeBeat(1.13,.25),1.25);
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
test('layer length is persisted on project track reference',()=>{
 const instrument=track(),project={tracks:[instrument]};setLoopLayerLength(project,instrument,3);
 assert.deepEqual(project.loopStudio,{version:1,layers:[{trackId:'s1',bars:3,phaseBars:0}]});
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
