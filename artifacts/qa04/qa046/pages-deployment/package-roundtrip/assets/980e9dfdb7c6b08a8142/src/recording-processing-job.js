import {audioPreparationJobs} from './audio-jobs.js';
export function processRecordingInput(buffer,settings,{signal,apply=true}={}){
 if(signal?.aborted)return Promise.reject(signal.reason||new DOMException('Input processing cancelled.','AbortError'));
 if(buffer.duration>300)return Promise.reject(new RangeError('Input processing is limited to five minutes.'));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./recording-processing-worker.js',import.meta.url),{type:'module'});audioPreparationJobs.add(worker);let closed=false;
  const finish=(error,result)=>{if(closed)return;closed=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);worker.terminate();audioPreparationJobs.delete(worker);error?reject(error):resolve(result)},cancel=()=>finish(signal.reason||new DOMException('Input processing cancelled.','AbortError')),timer=setTimeout(()=>finish(new Error('Input processing timed out; original capture is retained.')),60000);
  signal?.addEventListener('abort',cancel,{once:true});worker.onmessage=({data})=>data.error?finish(new Error(data.error)):finish(null,data);worker.onerror=event=>finish(new Error(event.message));worker.onmessageerror=()=>finish(new Error('Invalid input processing reply.'));
  try{const channels=Array.from({length:buffer.numberOfChannels},(_,c)=>buffer.getChannelData(c).slice());worker.postMessage({channels,sampleRate:buffer.sampleRate,settings,apply},channels.map(channel=>channel.buffer))}catch(error){finish(error)}
 });
}
