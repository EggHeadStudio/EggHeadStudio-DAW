// Experimental analysis only: proposes anchors; it never alters tempo or PCM.
export function analyzeAudioTiming(channels,sampleRate,bpm){
 if(!Array.isArray(channels)||!channels.length||channels.length>2||!channels[0]?.length||channels.some(data=>data.length!==channels[0].length)||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000||!Number.isFinite(bpm)||bpm<40||bpm>240||channels[0].length>sampleRate*120)throw new RangeError('Timing analysis supports up to 120 seconds of mono/stereo PCM.');
 const frames=channels[0].length,hop=Math.round(sampleRate*.005),envelope=[];
 for(let from=0;from<frames;from+=hop){let energy=0;const end=Math.min(frames,from+hop);for(const data of channels){let sum=0;for(let i=from;i<end;i++)sum+=data[i]*data[i];energy=Math.max(energy,sum/(end-from))}envelope.push(Math.sqrt(energy))}
 const novelty=envelope.map((value,i)=>Math.max(0,value-(envelope[i-1]||0))),peak=novelty.reduce((a,b)=>Math.max(a,b),0),onsets=[];
 const threshold=Math.max(.001,peak*.25),refractory=Math.round(.08*sampleRate);
 for(let i=0;i<novelty.length;i++)if(novelty[i]>=threshold&&novelty[i]>=(novelty[i-1]||0)&&novelty[i]>(novelty[i+1]||0)){
  const frame=i*hop;if(!onsets.length||frame-onsets.at(-1)>refractory)onsets.push(frame);
 }
 const grid=sampleRate*60/bpm,anchors=onsets.map(frame=>({sourceFrame:frame,targetFrame:Math.round(Math.round(frame/grid)*grid),errorMs:(frame-Math.round(Math.round(frame/grid)*grid))/sampleRate*1000}));
 const within=anchors.filter(anchor=>Math.abs(anchor.errorMs)<=60).length,confidence=onsets.length>=4?within/onsets.length:0;
 return{algorithm:'5 ms channel-max RMS positive flux; local peaks; 80 ms refractory',sampleRate,bpm,frames,onsets,anchors,confidence,tempoAmbiguous:true,eligible:confidence>=.85&&onsets.length>=4,applied:false,message:onsets.length<4?'Insufficient rhythmic evidence; original timing retained.':'Candidate anchors only. Half/double beat ambiguity and expressive timing require review; no warping applied.'};
}
