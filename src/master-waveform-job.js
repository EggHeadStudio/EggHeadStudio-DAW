import {StereoPeakAccumulator} from './waveform-peaks.js';
import {ownedAudioJob} from './audio-jobs.js';
const CHUNK_FRAMES=262144;
const check=signal=>{if(signal?.aborted)throw signal.reason||new DOMException('Waveform preparation cancelled.','AbortError')};
async function cooperative(buffer,signal){
 const peaks=new StereoPeakAccumulator({length:buffer.length,sampleRate:buffer.sampleRate,channels:Math.min(2,buffer.numberOfChannels)});
 for(let channel=0;channel<peaks.channels.length;channel++)for(let offset=0;offset<buffer.length;offset+=CHUNK_FRAMES){check(signal);peaks.append(channel,offset,buffer.getChannelData(channel).subarray(offset,Math.min(offset+CHUNK_FRAMES,buffer.length)));await new Promise(resolve=>setTimeout(resolve,0))}
 check(signal);return peaks.finish();
}
export function prepareMasterWaveformPeaks(buffer,{signal}={}){
 return ownedAudioJob('Output waveform',async()=>{
  check(signal);if(typeof Worker!=='function')return cooperative(buffer,signal);
  let worker,pending,timer;
  const fail=error=>pending?.reject(error),cancel=()=>fail(signal.reason||new DOMException('Waveform preparation cancelled.','AbortError'));
  try{
   worker=new Worker(new URL('./master-waveform-worker.js',import.meta.url),{type:'module'});
   worker.onmessage=({data})=>{const current=pending;pending=null;data.error?current?.reject(new Error(data.error)):current?.resolve(data)};worker.onerror=e=>fail(new Error(e.message||'Waveform worker failed.'));worker.onmessageerror=()=>fail(new Error('Invalid waveform worker reply.'));
   signal?.addEventListener('abort',cancel,{once:true});timer=setTimeout(()=>fail(new Error('Waveform worker timed out.')),30000);
   const send=(data,transfer=[])=>{check(signal);return new Promise((resolve,reject)=>{pending={resolve,reject};try{worker.postMessage(data,transfer)}catch(error){reject(error)}})};
   await send({type:'begin',length:buffer.length,sampleRate:buffer.sampleRate,channels:Math.min(2,buffer.numberOfChannels)});
   for(let channel=0;channel<Math.min(2,buffer.numberOfChannels);channel++)for(let offset=0;offset<buffer.length;offset+=CHUNK_FRAMES){
    check(signal);const samples=buffer.getChannelData(channel).slice(offset,Math.min(buffer.length,offset+CHUNK_FRAMES));await send({type:'chunk',channel,offset,samples},[samples.buffer]);
   }
   const {result}=await send({type:'finish'});check(signal);return result;
  }catch(error){check(signal);console.warn('Output peak worker unavailable; using cooperative peak extraction.',error);return cooperative(buffer,signal)}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);worker?.terminate()}
 });
}
