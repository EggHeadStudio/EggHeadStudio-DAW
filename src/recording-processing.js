import {estimateTruePeak} from './mastering-dsp.js';
export function originalAudioRegion(buffer,region,createBuffer){
 if(!region)return buffer;
 const {startFrame,endFrame}=region;
 if(!Number.isSafeInteger(startFrame)||!Number.isSafeInteger(endFrame)||startFrame<0||endFrame<=startFrame||endFrame>buffer.length)throw new RangeError('Original audio region is outside its source.');
 if(startFrame===0&&endFrame===buffer.length)return buffer;
 const result=createBuffer(buffer.numberOfChannels,endFrame-startFrame,buffer.sampleRate);
 for(let c=0;c<buffer.numberOfChannels;c++)result.getChannelData(c).set(buffer.getChannelData(c).subarray(startFrame,endFrame));
 return result;
}
// Post-capture, constant-gain processing. Available input PCM is never modified.
export function normalizeInputProcessing(value={}){
 return{gainDb:Math.max(-24,Math.min(24,Number(value.gainDb)||0)),normalize:value.normalize===true,ceilingDb:-1,maxBoostDb:24};
}
export function measureInput(channels,sampleRate){
 if(!channels?.length||!channels[0]?.length||!Number.isFinite(sampleRate))throw new RangeError('Captured PCM is required.');
 let peak=0,sum=0,count=0;const blocks=[],hop=Math.max(1,Math.round(sampleRate*.02));
 for(let from=0;from<channels[0].length;from+=hop){let square=0,n=0;for(const channel of channels)for(let i=from;i<Math.min(channel.length,from+hop);i++){const x=channel[i];if(!Number.isFinite(x))throw new RangeError('Input contains non-finite PCM.');peak=Math.max(peak,Math.abs(x));square+=x*x;n++}blocks.push(Math.sqrt(square/Math.max(1,n)));sum+=square;count+=n}
 const rms=Math.sqrt(sum/count),mean=blocks.reduce((a,b)=>a+b,0)/blocks.length,variation=mean?Math.sqrt(blocks.reduce((a,b)=>a+(b-mean)**2,0)/blocks.length)/mean:0;
 return{peak,rms,crest:rms?peak/rms:0,blockRmsVariation:variation,clipped:peak>=.999,silent:rms<10**(-70/20),stationaryNoise:peak/Math.max(rms,1e-20)>2.5&&variation<.12};
}
export function planInputProcessing(channels,sampleRate,settings={}){
 const requested=normalizeInputProcessing(settings),input=measureInput(channels,sampleRate),ceiling=10**(requested.ceilingDb/20);
 input.truePeak=requested.gainDb!==0||requested.normalize?estimateTruePeak(channels):input.peak;
 let gainDb=requested.gainDb,reason='Manual constant gain';
 if(requested.normalize){
  if(input.silent||input.stationaryNoise){gainDb=Math.min(0,gainDb);reason=input.silent?'Silence: automatic boost skipped':'Stationary noise: automatic boost skipped'}
  else{gainDb=Math.min(requested.maxBoostDb,requested.ceilingDb-20*Math.log10(input.truePeak));reason='4x true-peak estimate normalization, bounded to +24 dB'}
 }
 if(input.truePeak>0)gainDb=Math.min(gainDb,20*Math.log10(ceiling/input.truePeak));
 // Unity Raw must stay bit-identical, including available over-range PCM.
 if(requested.gainDb===0&&!requested.normalize)gainDb=0;
 return{version:1,kind:'recording-input',...requested,appliedGainDb:gainDb,gain:10**(gainDb/20),input,outputPeak:input.peak*10**(gainDb/20),outputTruePeak:input.truePeak*10**(gainDb/20),outputRms:input.rms*10**(gainDb/20),reason};
}
export async function applyInputProcessing(buffer,plan,createBuffer,{signal}={}){
 if(plan.gain===1)return buffer;
 const output=createBuffer(buffer.numberOfChannels,buffer.length,buffer.sampleRate);
 for(let from=0;from<buffer.length;from+=65536){if(signal?.aborted)throw signal.reason||new DOMException('Processing cancelled.','AbortError');const end=Math.min(buffer.length,from+65536);for(let c=0;c<buffer.numberOfChannels;c++){const a=buffer.getChannelData(c),b=output.getChannelData(c);for(let i=from;i<end;i++)b[i]=a[i]*plan.gain}await new Promise(resolve=>setTimeout(resolve,0))}
 return output;
}
export async function prepareInputDerivative(pending,{createBuffer,encodeWav,storeAsset,idFactory,signal}){
 const settings=normalizeInputProcessing(pending.inputSettings);if(settings.gainDb===0&&!settings.normalize)return null;
 if(!pending.inputPlan&&typeof Worker==='function'){
  const {processRecordingInput}=await import('./recording-processing-job.js'),result=await processRecordingInput(pending.buffer,pending.inputSettings,{signal});pending.inputPlan=result.plan;
  if(result.channels){pending.inputBuffer=createBuffer(result.channels.length,result.channels[0].length,pending.sampleRate);result.channels.forEach((data,c)=>pending.inputBuffer.copyToChannel(data,c))}
 }
 if(!pending.inputPlan)pending.inputPlan=planInputProcessing(Array.from({length:pending.buffer.numberOfChannels},(_,c)=>pending.buffer.getChannelData(c)),pending.sampleRate,pending.inputSettings);
 if(pending.inputPlan.gain===1)return null;
 pending.inputBuffer||=await applyInputProcessing(pending.buffer,pending.inputPlan,createBuffer,{signal});
 pending.inputAssetId||=idFactory();pending.inputWav||=await encodeWav(Array.from({length:pending.inputBuffer.numberOfChannels},(_,c)=>pending.inputBuffer.getChannelData(c)),pending.sampleRate,{bitDepth:32,dither:false,signal});
 if(!pending.inputStored){await storeAsset(pending.inputAssetId,new File([pending.inputWav],`${pending.name} Processed.wav`,{type:'audio/wav'}),pending.inputBuffer);pending.inputStored=true}
 return{version:1,kind:'recording-input',originalAssetId:pending.assetId,processedAssetId:pending.inputAssetId,targetFrames:pending.frames,input:pending.inputPlan};
}
