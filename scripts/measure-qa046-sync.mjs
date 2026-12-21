import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {correctRhythmicTiming} from '../src/rhythmic-sync.js';
import {encodeWavAsync} from '../src/export-dsp.js';

const directory=process.env.EHS_QA_ARTIFACT_DIR?`${process.env.EHS_QA_ARTIFACT_DIR}/sync`:'artifacts/qa04/qa046/sync';await mkdir(directory,{recursive:true});
const targets=JSON.parse(await readFile('artifacts/qa04/qa046/dsp-quality-targets.json','utf8'));
const definitions={seed:46,durationSeconds:5,tempos:[80,120,180],sampleRates:[44100,48000],offsetSeconds:[.03,-.03,.035,-.025,.025,-.03,.03,-.02],rhythmicFrequencies:[80,440,1000,8000],otherMaterials:['sustained','vocal-like','polyphonic','noise','silence'],targets};
await writeFile(`${directory}/fixture-definitions.json`,JSON.stringify(definitions,null,2));
const hash=channels=>{const h=createHash('sha256');for(const channel of channels)h.update(new Uint8Array(channel.buffer,channel.byteOffset,channel.byteLength));return h.digest('hex')};
const frequency=(data,from,to,rate)=>{const crossings=[];for(let i=from+1;i<to;i++)if(data[i-1]<0&&data[i]>=0)crossings.push(i-1-data[i-1]/(data[i]-data[i-1]));return crossings.length>2?(crossings.length-1)*rate/(crossings.at(-1)-crossings[0]):NaN};
const peak=data=>{let p=0;for(const value of data)p=Math.max(p,Math.abs(value));return p};
const results=[];
for(const rate of definitions.sampleRates)for(const bpm of definitions.tempos)for(const hz of definitions.rhythmicFrequencies){
 const frames=rate*5,left=new Float32Array(frames),period=60/bpm,times=definitions.offsetSeconds.map((offset,i)=>(i+1)*period+offset).filter(t=>t+.12<5);
 for(const t of times){const start=Math.round(t*rate);for(let i=0;i<rate*.12;i++)left[start+i]=.65*Math.sin(2*Math.PI*hz*i/rate)*Math.exp(-i/(rate*.022))}
 const channels=[left,Float32Array.from(left,x=>x*.5)],original=hash(channels),memoryBefore=process.memoryUsage(),start=performance.now(),processed=correctRhythmicTiming(channels,rate,bpm),milliseconds=performance.now()-start;
 const targetsSeconds=times.map(t=>Math.round(t/period)*period),onsets=targetsSeconds.map(t=>{for(let i=Math.max(0,Math.round((t-.05)*rate));i<Math.min(frames,(t+.05)*rate);i++)if(Math.abs(processed.channels[0][i])>.03)return i/rate;return NaN});
 const beforeMeanMs=times.reduce((s,t,i)=>s+Math.abs(t-targetsSeconds[i])*1000,0)/times.length,afterMeanMs=onsets.reduce((s,t,i)=>s+Math.abs(t-targetsSeconds[i])*1000,0)/times.length;
 const pitches=targetsSeconds.map(t=>frequency(processed.channels[0],Math.round((t+.01)*rate),Math.round((t+.08)*rate),rate)),pitchErrorCents=Math.max(...pitches.map(value=>Math.abs(1200*Math.log2(value/hz))));
 let stereoMaximumError=0,energyBefore=0,energyAfter=0,spectralNumerator=0,spectralDenominator=0;
 for(let i=0;i<frames;i++)stereoMaximumError=Math.max(stereoMaximumError,Math.abs(processed.channels[1][i]-processed.channels[0][i]*.5));
 for(let n=0;n<times.length;n++){const source=Math.round(times[n]*rate),target=Math.round(targetsSeconds[n]*rate);for(let i=0;i<rate*.1;i++){energyBefore+=left[source+i]**2;energyAfter+=processed.channels[0][target+i]**2;spectralNumerator+=(processed.channels[0][target+i]-left[source+i])**2;spectralDenominator+=left[source+i]**2}}
 const row={bpm,sampleRate:rate,frequency:hz,applied:processed.applied,frames,outputFrames:processed.targetFrames,onsets,targetsSeconds,beforeMeanMs,afterMeanMs,onsetMaximumMs:Math.max(...onsets.map((t,i)=>Math.abs(t-targetsSeconds[i])*1000)),pitchErrorCents,stereoMaximumError,transientEnergyRatio:energyAfter/energyBefore,alignedWaveformRelativeError:Math.sqrt(spectralNumerator/spectralDenominator),peak:peak(processed.channels[0]),boundaryDiscontinuity:Math.max(Math.abs(processed.channels[0][0]),Math.abs(processed.channels[0].at(-1))),milliseconds,heapDelta:process.memoryUsage().heapUsed-memoryBefore.heapUsed,originalHash:original,originalUnchanged:hash(channels)===original};
 row.passed=row.applied&&row.outputFrames===frames&&row.onsetMaximumMs<=5&&afterMeanMs<=beforeMeanMs*.3&&pitchErrorCents<=10&&stereoMaximumError<=1e-6&&row.originalUnchanged;
 results.push(row);
 if(rate===48000&&bpm===120&&hz===1000)for(const [name,data]of [['original',channels],['corrected',processed.channels]])await writeFile(`${directory}/${name}.wav`,new Uint8Array(await encodeWavAsync(data,rate,{bitDepth:32,dither:false})));
}
let seed=46;for(const material of definitions.otherMaterials){const rate=48000,channel=Float32Array.from({length:rate*3},(_,i)=>{const t=i/rate;seed=(seed*1664525+1013904223)>>>0;return material==='silence'?0:material==='noise'?(seed/4294967296-.5)*.1:material==='vocal-like'?.15*(Math.sin(t*2*Math.PI*180)+.3*Math.sin(t*2*Math.PI*540))*(.8+.2*Math.sin(t*2*Math.PI*4)):material==='polyphonic'?.06*(Math.sin(t*2*Math.PI*220)+Math.sin(t*2*Math.PI*277.18)+Math.sin(t*2*Math.PI*329.63)):.2*Math.sin(t*2*Math.PI*440)}),original=hash([channel]),result=correctRhythmicTiming([channel],rate,120);results.push({material,applied:result.applied,reason:result.message,originalUnchanged:hash([channel])===original,passed:!result.applied&&hash(result.channels)===original})}
const report={definitions,results,passed:results.every(row=>row.passed),scope:'Synthetic rhythmic segmentation only; no human listening, vocal or general polyphonic warp acceptance.'};await writeFile(`${directory}/results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;
