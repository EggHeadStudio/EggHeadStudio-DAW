import {getWaveformRangePeaks} from './waveform.js';
export function createMasterWaveformPeaks(buffer,{samplesPerSecond=120,maxSamples=65536}={}){
 if(!buffer||!Number.isInteger(buffer.length)||buffer.length<1||!Number.isFinite(buffer.sampleRate)||buffer.sampleRate<=0||!Number.isInteger(buffer.numberOfChannels)||buffer.numberOfChannels<1)throw new TypeError('A decoded audio buffer is required to build the master waveform.');
 if(!Number.isFinite(samplesPerSecond)||samplesPerSecond<=0||!Number.isInteger(maxSamples)||maxSamples<1)throw new RangeError('Master waveform resolution must be positive.');
 const count=Math.max(1,Math.min(maxSamples,Math.ceil(buffer.length/buffer.sampleRate*samplesPerSecond))),channels=[];
 for(let channel=0;channel<Math.min(2,buffer.numberOfChannels);channel++){
  const minimum=new Float32Array(count),maximum=new Float32Array(count);
  for(let index=0;index<count;index++){
   const start=Math.floor(index*buffer.length/count),end=Math.max(start+1,Math.floor((index+1)*buffer.length/count)),peak=getWaveformRangePeaks(buffer,channel,start,Math.min(buffer.length,end));
   minimum[index]=peak.minimum;maximum[index]=peak.maximum;
  }
  channels.push({minimum,maximum});
 }
 return{duration:buffer.length/buffer.sampleRate,channels};
}


// Sequential PCM chunks bound preparation memory without changing peak bins.
export class StereoPeakAccumulator{
 constructor({length,sampleRate,channels,samplesPerSecond=120,maxSamples=65536}){
  if(!Number.isSafeInteger(length)||length<1||!Number.isFinite(sampleRate)||sampleRate<=0||!Number.isInteger(channels)||channels<1||channels>2||!Number.isFinite(samplesPerSecond)||samplesPerSecond<=0||!Number.isInteger(maxSamples)||maxSamples<1)throw new RangeError('Invalid peak stream.');
  this.length=length;this.sampleRate=sampleRate;this.count=Math.max(1,Math.min(maxSamples,Math.ceil(length/sampleRate*samplesPerSecond)));this.frames=Array(channels).fill(0);this.bins=Array(channels).fill(0);this.channels=Array.from({length:channels},()=>({minimum:new Float32Array(this.count).fill(1),maximum:new Float32Array(this.count).fill(-1)}));
 }
 append(channel,offset,samples){
  if(!Number.isInteger(channel)||!this.channels[channel]||offset!==this.frames[channel]||!(samples instanceof Float32Array)||!samples.length||offset+samples.length>this.length)throw new RangeError('Nonsequential peak chunk.');
  const end=offset+samples.length,peaks=this.channels[channel];let bin=this.bins[channel];
  while(bin<this.count){
   const first=Math.floor(bin*this.length/this.count),last=Math.max(first+1,Math.floor((bin+1)*this.length/this.count));if(first>=end)break;
   let minimum=peaks.minimum[bin],maximum=peaks.maximum[bin];
   for(let i=Math.max(first,offset);i<Math.min(last,end);i++){const sample=samples[i-offset]||0;minimum=Math.min(minimum,sample);maximum=Math.max(maximum,sample)}
   peaks.minimum[bin]=minimum;peaks.maximum[bin]=maximum;if(last>end)break;bin++;
  }
  this.bins[channel]=bin;this.frames[channel]=end;
 }
 finish(){if(this.frames.some(n=>n!==this.length))throw new Error('Incomplete peak stream.');return{duration:this.length/this.sampleRate,channels:this.channels}}
}
