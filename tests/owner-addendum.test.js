import test from 'node:test';
import assert from 'node:assert/strict';
import {renderProfessionalLoopStudio} from '../src/loop-studio-view.js';
import {normalizeProjectSchema,createProjectTrack} from '../src/project-state.js';
const project=()=>({bpm:120,tracks:[],loopStudio:{version:1,layers:[]}});
test('Loop capture defaults accept existing engine modes and reject malformed portable values',()=>{
 for(const captureMode of ['fixed','user','smart'])for(const smartFamily of ['binary','ternary'])for(const captureBars of [1,2,3,4,6,8,12,16])assert.doesNotThrow(()=>normalizeProjectSchema({...project(),loopStudio:{version:1,layers:[],captureMode,smartFamily,captureBars}}));
 for(const invalid of [{captureMode:'warp'},{captureBars:0},{captureBars:5},{captureBars:'4'},{smartFamily:'unknown'}])assert.throws(()=>normalizeProjectSchema({...project(),loopStudio:{version:1,layers:[],...invalid}}),/default Loop capture/);
 assert.doesNotThrow(()=>normalizeProjectSchema(project()));
});
test('Primary capture selectors are outside the layer inspector and are not duplicated',()=>{
 const p=project(),track=createProjectTrack({name:'Microphone',type:'audio',color:'#77bdb2'},'mic');p.tracks.push(track);p.loopStudio.layers.push({trackId:'mic',sourceType:'microphone',bars:1,phaseBars:0,captureMode:'smart'});p.loopStudio.captureMode='smart';
 const html=renderProfessionalLoopStudio(p,new Map(),new Map());assert.equal((html.match(/data-loop-capture-mode/g)||[]).length,1);assert.equal((html.match(/data-loop-bars/g)||[]).length,1);assert.ok(html.indexOf('data-loop-capture-mode')<html.indexOf('<details class="loop-card-settings'));assert.match(html,/data-loop-default-capture-mode/);assert.match(html,/Record your phrase, then press Finish/);
});

import {planLoopCaptureStart} from '../src/loop-studio.js';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
test('near-boundary Loop arming leaves at least 50 ms; aligned and Free/count-in starts remain explicit',()=>{
 for(const bpm of [40,80,120,180,240])for(const offset of [0,.001,.0026666667,.01,.049,.051,1]){
  const bar=240/bpm,position=10*bar-offset;
  const plan=planLoopCaptureStart({audioTime:100,position,bpm,quantized:true});assert.ok(plan.delay>=.05-1e-10);assert.ok(Math.abs(plan.startPosition/bar-Math.round(plan.startPosition/bar))<1e-10);
 }
 const free=planLoopCaptureStart({audioTime:5,position:7.13,bpm:120,quantized:false,countInBars:1});assert.ok(Math.abs(free.startTime-7.05)<1e-10);assert.ok(Math.abs(free.startPosition-9.18)<1e-10);
});
test('actual capture worklet reproduces a late one-quantum start and guarded arming records exact source frames',()=>{
 const source=readFileSync(new URL('../src/recording-processor.js',import.meta.url),'utf8');
 function capture(start,end){const messages=[],context=vm.createContext({currentFrame:864128,Float32Array,AudioWorkletProcessor:class{constructor(){this.port={postMessage:m=>messages.push(m)}}},registerProcessor:(_n,P)=>context.Processor=P});vm.runInContext(source,context);const p=new context.Processor();p.port.onmessage({data:{type:'start',startFrame:start,endFrame:end,maxFrames:end-start}});for(let from=864128;from<=end+128;from+=128){context.currentFrame=from;p.process([[Float32Array.from({length:128},(_,i)=>(from+i)%997/997)]])}return{done:messages.find(m=>m.type==='finished'),pcm:Float32Array.from(messages.filter(m=>m.type==='pcm').flatMap(m=>[...m.data]))}}
 const late=capture(864000,960000);assert.equal(late.done.frames,95872);assert.equal(late.done.firstFrame,864128);
 const plan=planLoopCaptureStart({audioTime:17.9973333333,position:17.9973333333,bpm:120,quantized:true});const start=Math.round(plan.startTime*48000),safe=capture(start,start+96000);assert.equal(safe.done.frames,96000);assert.equal(safe.done.firstFrame,start);for(let i=0;i<safe.pcm.length;i++)assert.equal(safe.pcm[i],Math.fround((start+i)%997/997));
});
