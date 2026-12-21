import {analyzeAudioTiming} from './audio-timing-analysis.js';
/** Experimental rhythmic-only transient segmentation. Segments run at unity rate;
 * gaps are silence, compressed intervals trim decay tails. No vocal/melodic mode. */
export function correctRhythmicTiming(channels,sampleRate,bpm,{strength=100,gridBeats=1,targetFrames=channels[0]?.length}={}){
 if(!Number.isFinite(strength)||strength<0||strength>100||![1,.5,.25].includes(gridBeats)||!Number.isSafeInteger(targetFrames)||targetFrames<1||targetFrames>sampleRate*120)throw new RangeError('Invalid rhythmic correction settings.');
 const analysis=analyzeAudioTiming(channels,sampleRate,bpm),frames=channels[0].length,hop=Math.round(sampleRate*.005),grid=sampleRate*60/bpm*gridBeats;
 let peak=0,square=0;for(const data of channels)for(const value of data){if(!Number.isFinite(value))throw new RangeError('Non-finite PCM.');peak=Math.max(peak,Math.abs(value));square+=value*value}
 const crest=peak/Math.max(1e-12,Math.sqrt(square/(frames*channels.length)));
 const onsets=analysis.onsets.map(rough=>{const from=Math.max(0,rough-hop),end=Math.min(frames,rough+2*hop);let local=0;for(const data of channels)for(let i=from;i<end;i++)local=Math.max(local,Math.abs(data[i]));for(let i=from;i<end;i++)if(channels.some(data=>Math.abs(data[i])>=local*.05))return i;return rough});
 const anchors=onsets.map(sourceFrame=>{const nearest=Math.round(Math.round(sourceFrame/grid)*grid),targetFrame=Math.round(sourceFrame+(nearest-sourceFrame)*strength/100);return{sourceFrame,targetFrame,errorBeforeMs:(sourceFrame-nearest)/sampleRate*1000,errorAfterMs:(targetFrame-nearest)/sampleRate*1000}});
 const proximity=anchors.filter(a=>Math.abs(a.errorBeforeMs)<=Math.min(60,grid/sampleRate*400)).length/Math.max(1,anchors.length);
 let eligible=anchors.length>=4&&proximity>=.85&&crest>=3;
 if(anchors.some(anchor=>anchor.targetFrame>=targetFrames))eligible=false;
 for(let i=1;i<anchors.length;i++){const source=anchors[i].sourceFrame-anchors[i-1].sourceFrame,target=anchors[i].targetFrame-anchors[i-1].targetFrame,ratio=target/source;if(target<=0||ratio<.5||ratio>2)eligible=false}
 const result={algorithm:'rhythmic-transient-segmentation-v1',material:'rhythmic only',eligible,anchors,confidence:proximity,crest,strength,gridBeats,applied:eligible&&strength>0,channels:Array.from({length:channels.length},()=>new Float32Array(targetFrames)),targetFrames};
 if(!result.applied){for(let c=0;c<channels.length;c++)result.channels[c].set(channels[c].subarray(0,targetFrames));result.message=strength===0?'Zero strength: original internal timing retained.':'Ambiguous or sustained material: original internal timing retained.';return result}
 const pre=Math.round(sampleRate*.002),fade=Math.round(sampleRate*.005),points=[{sourceFrame:0,targetFrame:0},...anchors.filter(a=>a.sourceFrame>pre&&a.targetFrame>=0),{sourceFrame:frames,targetFrame:targetFrames}];
 for(let p=0;p<points.length-1;p++){
  const start=Math.max(0,points[p].sourceFrame-(p?pre:0)),end=Math.max(start,points[p+1].sourceFrame-(p+1<points.length-1?pre:0)),destination=Math.max(0,points[p].targetFrame-(p?pre:0)),next=Math.min(targetFrames,Math.max(destination,points[p+1].targetFrame-(p+1<points.length-1?pre:0))),available=Math.min(end-start,next-destination);
  for(let c=0;c<channels.length;c++)for(let i=0;i<available;i++){const gain=i>=available-fade?Math.max(0,(available-1-i)/Math.max(1,Math.min(fade,available))):1;result.channels[c][destination+i]=channels[c][start+i]*gain}
 }
 result.message='Rhythmic correction prepared; decay tails may be trimmed or silence-padded. Pitch within retained segments is unchanged.';return result;
}
