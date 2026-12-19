/** Conservative transient-spacing suggestion. Never changes PCM or project state. */
export function suggestLoopTempo(buffer){
 if(!buffer||buffer.duration<1||buffer.duration>120)return null;
 const pcm=buffer.getChannelData(0),hop=Math.max(1,Math.round(buffer.sampleRate*.01)),energy=[];
 for(let from=0;from+hop<=pcm.length;from+=hop){let sum=0;for(let i=from;i<from+hop;i++)sum+=pcm[i]*pcm[i];energy.push(Math.sqrt(sum/hop))}
 const changes=energy.map((value,index)=>Math.max(0,value-(energy[index-1]||0))),peak=Math.max(...changes);
 if(peak<.01)return null;
 const onsets=[];
 for(let i=1;i<changes.length-1;i++)if(changes[i]>peak*.3&&changes[i]>=changes[i-1]&&changes[i]>changes[i+1]){
  const at=i*hop/buffer.sampleRate;if(!onsets.length||at-onsets.at(-1)>.09)onsets.push(at);
 }
 if(onsets.length<4)return null;
 const intervals=onsets.slice(1).map((at,index)=>at-onsets[index]).sort((a,b)=>a-b),period=intervals[Math.floor(intervals.length/2)];
 const consistent=intervals.filter(value=>Math.abs(value-period)<period*.08).length/intervals.length;
 if(consistent<.85)return null;
 let bpm=60/period;while(bpm<60)bpm*=2;while(bpm>180)bpm/=2;
 const bars=Math.max(1,Math.min(16,Math.round(buffer.duration*bpm/240))),durationError=Math.abs(buffer.duration-bars*240/bpm)/buffer.duration;
 if(durationError>.12)return null;
 return{bpm:Math.round(bpm*10)/10,bars,confidence:Math.min(.99,consistent*(1-durationError)),onsets:onsets.length,method:'transient spacing; half/double tempo may need correction'};
}
