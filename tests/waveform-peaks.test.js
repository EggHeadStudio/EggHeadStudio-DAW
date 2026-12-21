import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker as ThreadWorker} from 'node:worker_threads';
import {createMasterWaveformPeaks,StereoPeakAccumulator} from '../src/waveform-peaks.js';
import {prepareMasterWaveformPeaks} from '../src/master-waveform-job.js';
import {audioPreparationJobs} from '../src/audio-jobs.js';
const buffer=(length=10000,sampleRate=44100)=>{const channels=Array.from({length:2},(_,c)=>Float32Array.from({length},(_,i)=>Math.sin(i*(c+1)/13)*.9));return{length,sampleRate,numberOfChannels:2,getChannelData:c=>channels[c]}};
for(const [length,rate,chunk]of [[1,1,1],[9,1,2],[257,44100,3],[10001,44100,257],[300001,48000,8193]])test(`streamed stereo peaks match exact reference bins (${length}/${rate}, chunk ${chunk})`,()=>{
 const b=buffer(length,rate),peaks=new StereoPeakAccumulator({length,sampleRate:rate,channels:2});for(let c=0;c<2;c++)for(let at=0;at<length;at+=chunk)peaks.append(c,at,b.getChannelData(c).subarray(at,Math.min(length,at+chunk)));assert.deepEqual(peaks.finish(),createMasterWaveformPeaks(b));
});
test('streamed peaks reject missing, reordered or invalid source chunks',()=>{
 const p=new StereoPeakAccumulator({length:32,sampleRate:48000,channels:2});assert.throws(()=>p.finish(),/Incomplete/);assert.throws(()=>p.append(0,1,new Float32Array(2)));assert.throws(()=>p.append(2,0,new Float32Array(2)));assert.throws(()=>p.append(0,0,new Float32Array(33)));
});
function installWorker(t){
 const prior=Object.getOwnPropertyDescriptor(globalThis,'Worker'),workers=[];
 globalThis.Worker=class{
  constructor(url){this.worker=new ThreadWorker(`const {parentPort,workerData}=require('node:worker_threads');globalThis.self={postMessage:(data,transfer)=>parentPort.postMessage(data,transfer)};import(workerData).then(()=>parentPort.on('message',data=>self.onmessage({data}))).catch(error=>{throw error});`,{eval:true,workerData:url.href});workers.push(this.worker);this.worker.on('message',data=>this.onmessage?.({data}));this.worker.on('error',error=>this.onerror?.(error))}
  postMessage(data,transfer){this.worker.postMessage(data,transfer)}
  terminate(){this.worker.terminate()}
 };
 t.after(async()=>{if(prior)Object.defineProperty(globalThis,'Worker',prior);else delete globalThis.Worker;await Promise.all(workers.map(w=>w.terminate()))});return workers;
}
test('actual peak worker streams owned copies without detaching live source PCM',async t=>{
 const workers=installWorker(t),b=buffer(600001),a=b.getChannelData(0).slice(),result=await prepareMasterWaveformPeaks(b);assert.equal(workers.length,1);assert.deepEqual(result,createMasterWaveformPeaks(b));assert.deepEqual(b.getChannelData(0),a);assert.equal(audioPreparationJobs.size,0);
});
test('peak worker cancellation retires ownership and retains the source channels',async t=>{
 installWorker(t);const b=buffer(600001),controller=new AbortController(),pending=prepareMasterWaveformPeaks(b,{signal:controller.signal});controller.abort();await assert.rejects(pending,{name:'AbortError'});assert.equal(audioPreparationJobs.size,0);assert.equal(b.getChannelData(0).length,b.length);
});
test('a browser without Worker support uses the same cooperative real-PCM accumulator',async t=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'Worker');globalThis.Worker=undefined;t.after(()=>{if(prior)Object.defineProperty(globalThis,'Worker',prior);else delete globalThis.Worker});const b=buffer();assert.deepEqual(await prepareMasterWaveformPeaks(b),createMasterWaveformPeaks(b));assert.equal(audioPreparationJobs.size,0);
});
