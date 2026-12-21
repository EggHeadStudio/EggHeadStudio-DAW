import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AudioEngine,estimateProjectRender} from '../src/audio.js';

function installOfflineContext(t,{worklet=true}={}){
 const previous=new Map(['OfflineAudioContext','AudioWorkletNode'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 t.after(()=>{for(const [key,descriptor]of previous)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]});
 const calls=[];
 const param=()=>({value:0,setTargetAtTime(value){this.value=value}});
 const node=()=>({connect(target){return target},disconnect(){},gain:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),knee:param(),attack:param(),release:param()});
 globalThis.AudioWorkletNode=class{constructor(){assert.fail('Disabled mastering processors must not be instantiated')}};
 globalThis.OfflineAudioContext=class{
  constructor(channels,length,sampleRate){this.channels=channels;this.length=length;this.sampleRate=sampleRate;this.currentTime=0;this.destination=node();if(worklet)this.audioWorklet={addModule:async url=>{calls.push(String(url));throw Error('Simulated offline module load failure')}}}
  createGain(){return node()}
  createBiquadFilter(){return node()}
  createDynamicsCompressor(){return node()}
  createWaveShaper(){return node()}
  createChannelSplitter(){return node()}
  createChannelMerger(){return node()}
  suspend(time){this.suspendAt=time;return new Promise(resolve=>{this.resolveSuspend=resolve})}
  advance(){queueMicrotask(()=>{if(this.resolveSuspend){this.currentTime=this.suspendAt;this.state='suspended';const resolve=this.resolveSuspend;this.resolveSuspend=null;resolve()}else{this.state='closed';this.resolveRender({numberOfChannels:this.channels,length:this.length,sampleRate:this.sampleRate,getChannelData:()=>new Float32Array(this.length)})}})}
  startRendering(){this.state='running';const result=new Promise(resolve=>{this.resolveRender=resolve});this.advance();return result}
  async resume(){this.state='running';this.advance()}
 };
 return calls;
}
for(const worklet of [true,false])test(`disabled mastering processors do not block the actual offline renderer (offline worklet ${worklet})`,async t=>{
 const calls=installOfflineContext(t,{worklet});
 const result=await new AudioEngine().render({bpm:120,tracks:[]},new Map());
 assert.equal(result.length,Math.ceil(estimateProjectRender({bpm:120,tracks:[]},new Map()).durationSeconds*44100));assert.equal(result.numberOfChannels,2);assert.equal(calls.length,0);
});
for(const processor of ['limiter','multiband'])test(`enabled ${processor} still fails explicitly if its offline processor cannot load`,async t=>{
 const calls=installOfflineContext(t);
 await assert.rejects(new AudioEngine().render({bpm:120,tracks:[],mastering:{[processor]:{enabled:true}}},new Map()),/Simulated offline module load failure/);
 assert.equal(calls.length,1);
});
test('Arrangement waveform has no Retry or Diagnostics maintenance controls',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 assert.doesNotMatch(app,/masterWaveformRetry|masterWaveformDiagnostics|master-waveform-actions/);
 assert.match(app,/masterWaveFailureCount<=2/);
});

import vm from 'node:vm';
async function overviewHarness(failures){
 const source=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const timers=new Map(),status={};let serial=0,renders=0,clock=0;
 const project={tracks:[{id:'one',clips:[{asset:'tone'}]}]};
 const state={project,view:'arrange',buffers:new Map(),masterWaveOwner:project,masterWavePeaks:null,masterWaveSignature:'',masterWaveRequestedKey:'',masterWaveFailureRevision:'',masterWaveFailureCount:0,masterWaveTimer:0,masterWaveController:null,masterWaveGeneration:0,masterWaveLastStarted:-Infinity,masterWaveAllowPlayback:false,trackWavePeaks:new Map(),trackWaveFailures:new Set(),recordingStudio:{busy:false},sampleCapturePending:false,sampleCaptureFinalizing:false,samplePcmPending:null,
  engine:{playing:false,render:async()=>{renders++;if(renders<=failures)throw Error('Transient renderer failure');return{}}},
  setTimeout(fn,delay){const id=++serial;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),performance:{now:()=>clock},AbortController,
  masterWaveformStateKey:()=> 'revision',masterWaveStatus:()=>status,loopCaptureActive:()=>false,estimateProjectRender:()=>({durationSeconds:1}),instrumentType:()=> 'sampler',queueMasterWaveformDraw(){},retainMasterWaveFailure(){},createMasterWaveformPeaks:()=>({duration:1}),prepareMasterWaveformPeaks:async()=>({duration:1}),$:()=>null,CustomEvent:class{},console:{error(){}}
 };
 const context=vm.createContext(state);
 const cancel=source.slice(source.indexOf('function cancelMasterWaveformRender(){'),source.indexOf("const masterWaveDiagnosticKey="));
 const request=source.slice(source.indexOf('function requestMasterWaveformRender(){'),source.indexOf('let disposeMasterWaveformView='));
 vm.runInContext(cancel+request,context);context.requestMasterWaveformRender();
 while(timers.size){assert.ok(serial<12,'Overview recovery must terminate');const [id,timer]=timers.entries().next().value;timers.delete(id);clock+=timer.delay;await timer.fn()}
 return{renders,state,status};
}
test('actual overview controller automatically recovers once without a user action',async()=>{
 const {renders,state,status}=await overviewHarness(1);assert.equal(renders,2);assert.equal(state.masterWaveSignature,'revision');assert.ok(state.masterWavePeaks);assert.match(status.textContent,/Final output/);
});
test('actual overview controller bounds persistent failures to the first attempt plus two retries',async()=>{
 const {renders,state,status}=await overviewHarness(Infinity);assert.equal(renders,3);assert.equal(state.masterWaveFailureCount,3);assert.equal(state.masterWaveController,null);assert.equal(status.textContent,'Output waveform unavailable');
});

test('actual Master canvas keeps the entire real stereo waveform opaque independently of export selection',async()=>{
 const source=await readFile(new URL('../src/app.js',import.meta.url),'utf8'),alphas=[];
 const context={globalAlpha:1,scale(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){alphas.push(this.globalAlpha)}};
 const canvas={style:{},dataset:{},getContext:()=>context},lane={scrollWidth:10,clientHeight:100},arrangement={scrollLeft:0,clientWidth:10},ruler={};
 const state={masterWaveSignature:'current',masterWaveRequestedKey:'current',masterWavePeaks:{duration:8,channels:Array.from({length:2},()=>({minimum:new Float32Array(8).fill(-.5),maximum:new Float32Array(8).fill(.5)}))},project:{bpm:60},devicePixelRatio:1,timelineContentOrigin:()=>0,timelineScale:()=>({pixelsPerBeat:1}),effectiveMasterRange:()=>({startBeat:0,endBeat:2}),paintMasterExportRange(){},$:selector=>({'#masterOutputWaveform':canvas,'.master-track-lane':lane,'.arrangement':arrangement,'#ruler':ruler}[selector])};
 const scope=vm.createContext(state);vm.runInContext(source.slice(source.indexOf('function drawMasterOutputWaveform(){'),source.indexOf('function queueMasterWaveformDraw(){')),scope);scope.drawMasterOutputWaveform();
 assert.deepEqual(alphas,[1,1]);assert.equal(canvas.dataset.stale,'false');
});
