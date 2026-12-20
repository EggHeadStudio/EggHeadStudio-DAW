import {createTrackEffect,renderSampleEffectChain} from '../src/audio.js';
import {createMasteringGraph,normalizeMasteringSettings} from '../src/mastering.js';
import {EFFECT_CONTROLS} from '../src/device-ui.js';

/** Boundary stability supplements parameter-specific EQ/Utility/dynamics tests. */
export async function runDeviceParameterBoundaries(){
 const context=new OfflineAudioContext(2,1,48000),buffer=context.createBuffer(2,24000,48000);
 for(let c=0;c<2;c++)for(let i=0;i<buffer.length;i++)buffer.getChannelData(c)[i]=(c?-.4:1)*(.35*Math.sin(2*Math.PI*1000*i/48000)+.1*Math.sin(2*Math.PI*110*i/48000))*(i<12000?1:.1);
 const results=[],responses=[];let previous;
 for(const [type,controls]of Object.entries(EFFECT_CONTROLS)){
  for(const [key,,min,max,,unit]of controls)for(const endpoint of [min,max]){
   const effect=createTrackEffect(type);effect.params[key]=endpoint/(unit==='ms'?1000:1);
   const rendered=await renderSampleEffectChain(buffer,[effect]);let peak=0,sum=0,finite=true;
   for(let c=0;c<rendered.numberOfChannels;c++)for(const value of rendered.getChannelData(c)){finite&&=Number.isFinite(value);peak=Math.max(peak,Math.abs(value));sum+=value*value}
   if(!finite||peak>1000)throw Error(`${type}.${key}=${endpoint} unstable PCM: ${peak}`);
   if(endpoint===min)previous=rendered;else{let square=0,maximum=0;const frames=Math.max(previous.length,rendered.length);for(let c=0;c<2;c++)for(let i=0;i<frames;i++){const delta=(previous.getChannelData(c)[i]||0)-(rendered.getChannelData(c)[i]||0);square+=delta*delta;maximum=Math.max(maximum,Math.abs(delta))}const differenceRms=Math.sqrt(square/(2*frames));if(differenceRms<=1e-7)throw Error(`${type}.${key} endpoints produced no signal change: ${differenceRms}`);responses.push({type,key,differenceRms,maximum});previous=null}
   results.push({type,key,endpoint,stored:effect.params[key],frames:rendered.length,sampleRate:rendered.sampleRate,peak,rms:Math.sqrt(sum/(rendered.length*rendered.numberOfChannels))});
  }
  const bypass=createTrackEffect(type);bypass.enabled=false;
  if(await renderSampleEffectChain(buffer,[bypass])!==buffer)throw Error(`${type} bypass changed source buffer`);
 }
 return{method:'Actual sample effect renderer, deterministic two-frequency stereo amplitude step; endpoint stability and measured min/max signal difference; parameter-specific response curves are a separate acceptance class.',cases:results,responses,bypass:Object.keys(EFFECT_CONTROLS)};
}


export async function runAllEqFilterSignals(){
 const results=[],frequencies=[120,500,2500,10000,3000,12000],rms=buffer=>{const data=buffer.getChannelData(0);let sum=0;for(let i=24000;i<data.length;i++)sum+=data[i]*data[i];return Math.sqrt(sum/(data.length-24000))};
 for(const contextKind of ['track-shared-sample','mastering'])for(let band=0;band<(contextKind==='mastering'?6:4);band++)for(const type of ['peaking','lowshelf','highshelf']){
  const context=new OfflineAudioContext(2,96000,48000),buffer=context.createBuffer(2,96000,48000),frequency=frequencies[band];for(let c=0;c<2;c++)for(let i=0;i<buffer.length;i++)buffer.getChannelData(c)[i]=.1*Math.sin(2*Math.PI*frequency*i/48000);
  let rendered,reference=buffer;
  if(contextKind==='track-shared-sample'){
   const effect=createTrackEffect('eq');effect.params.lowCutEnabled=false;effect.params.highCutEnabled=false;effect.params.bands.forEach((value,index)=>Object.assign(value,{frequency,enabled:index===band,type,gain:6,q:1}));rendered=await renderSampleEffectChain(buffer,[effect]);const neutral=structuredClone(effect);neutral.params.bands.forEach(value=>value.gain=0);reference=await renderSampleEffectChain(buffer,[neutral]);
  }else{
   const bands=Array.from({length:6},(_,index)=>({frequency,type,gain:index===band?6:0,q:1,enabled:index===band}));
   const settings=normalizeMasteringSettings({inputGainDb:0,outputGainDb:0,eq:{enabled:true,lowCutEnabled:false,highCutEnabled:false,bands},saturation:{enabled:false},imager:{enabled:false},multiband:{enabled:false},limiter:{enabled:false}}),graph=createMasteringGraph(context,settings,context.destination),source=context.createBufferSource();source.buffer=buffer;source.connect(graph.input);source.start();try{rendered=await context.startRendering()}finally{source.disconnect();graph.disconnect()}
  }
  const gainDb=20*Math.log10(rms(rendered)/rms(reference)),expectedDb=type==='peaking'?6:3;if(Math.abs(gainDb-expectedDb)>.05)throw Error(`${contextKind} ${band} ${type}: ${gainDb} dB`);results.push({context:contextKind,band,type,frequency,gainDb,expectedDb,referenceDb:20*Math.log10(rms(reference)/rms(buffer))});
 }
 return results;
}
