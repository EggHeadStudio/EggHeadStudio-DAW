export const timingAnalysisJobs=new Set();
export function analyzeTimingInWorker(buffer,bpm,{signal,operation='analysis',settings}={}){
 if(signal?.aborted)return Promise.reject(signal.reason||new DOMException('Analysis cancelled.','AbortError'));
 if(buffer.duration>120)return Promise.reject(new RangeError('Timing analysis is limited to 120 seconds.'));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./audio-timing-worker.js',import.meta.url),{type:'module'});timingAnalysisJobs.add(worker);
  let closed=false;const finish=(error,result)=>{if(closed)return;closed=true;clearTimeout(timeout);worker.terminate();timingAnalysisJobs.delete(worker);signal?.removeEventListener('abort',cancel);error?reject(error):resolve(result)};
  const cancel=()=>finish(signal.reason||new DOMException('Analysis cancelled.','AbortError')),timeout=setTimeout(()=>finish(new Error('Timing analysis timed out; original audio is unchanged.')),30000);
  signal?.addEventListener('abort',cancel,{once:true});
  worker.onmessage=({data})=>data.error?finish(new Error(data.error)):finish(null,data.result);worker.onerror=event=>finish(new Error(event.message));worker.onmessageerror=()=>finish(new Error('Timing analysis returned invalid data.'));
  // Transfer owned copies, never the live playback/capture channels.
  try{const channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,channel)=>buffer.getChannelData(channel).slice());worker.postMessage({channels,sampleRate:buffer.sampleRate,bpm,operation,settings},channels.map(channel=>channel.buffer))}catch(error){finish(error)}
 });
}
