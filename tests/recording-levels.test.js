import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {encodeWavAsync} from '../src/export-dsp.js';

const source=readFileSync(new URL('../src/recording-processor.js',import.meta.url),'utf8');
const rms=data=>Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length);
for(const frequency of [80,440,8000])for(const amplitude of [.005,.18,.98])test(`calibrated unity worklet and float WAV ${frequency} Hz / peak ${amplitude}`,async()=>{
 const pcm=Float32Array.from({length:48000},(_,i)=>amplitude*Math.sin(2*Math.PI*frequency*i/48000)),chunks=[];
 const context=vm.createContext({currentFrame:0,Float32Array,AudioWorkletProcessor:class{constructor(){this.port={postMessage:message=>{if(message.type==='pcm')chunks.push(message.data)}}}},registerProcessor:(_name,Processor)=>context.Processor=Processor});
 vm.runInContext(source,context);const processor=new context.Processor();processor.port.onmessage({data:{type:'start',startFrame:0,endFrame:48000,maxFrames:48000}});
 for(let from=0;from<=48000;from+=128){context.currentFrame=from;processor.process([[pcm.subarray(from,from+128)]])}
 const captured=new Float32Array(chunks.reduce((sum,data)=>sum+data.length,0));let offset=0;for(const chunk of chunks){captured.set(chunk,offset);offset+=chunk.length}
 assert.deepEqual(captured,pcm);const bytes=await encodeWavAsync([captured],48000,{bitDepth:32,dither:false}),view=new DataView(bytes),saved=Float32Array.from({length:48000},(_,frame)=>view.getFloat32(44+frame*4,true));assert.deepEqual(saved,pcm);
 const inputRms=rms(pcm),savedRms=rms(saved);assert.equal(savedRms,inputRms);assert.ok(Math.abs(savedRms-inputRms)<1e-8,'Capture RMS differs from the available Float32 PCM reference');
 console.log(JSON.stringify({fixture:'calibrated raw worklet -> saved float WAV',frequency,amplitude,inputRms,savedRms,gainDb:20*Math.log10(savedRms/inputRms),maximumError:0}));
});
