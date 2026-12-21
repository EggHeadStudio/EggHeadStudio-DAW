import {StereoPeakAccumulator} from './waveform-peaks.js';
let peaks;
self.onmessage=({data})=>{try{
 if(data.type==='begin'){peaks=new StereoPeakAccumulator(data);self.postMessage({ready:true})}
 else if(data.type==='chunk'){peaks.append(data.channel,data.offset,data.samples);self.postMessage({ready:true})}
 else if(data.type==='finish'){const result=peaks.finish();peaks=null;self.postMessage({result},result.channels.flatMap(c=>[c.minimum.buffer,c.maximum.buffer]))}
 else throw new Error('Invalid peak request.');
}catch(error){self.postMessage({error:error.message})}};
