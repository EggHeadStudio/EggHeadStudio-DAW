import {copyTimeRange} from './arrangement.js';

/** Arrangement backing is a projection of existing tracks into the shared clock. */
export function attachLoopBacking(project,tracks){
 const settings=project.loopStudio?.backing;
 if(!settings||settings.mode==='off')return tracks;
 const originals=project.tracks.map(track=>({...track,clips:(track.clips||[]).filter(clip=>!clip.loopStudio&&!clip.loopBacking)}));
 const selected=settings.trackIds||originals.map(track=>track.id);
 const start=settings.mode==='range'?Math.max(0,Number(settings.startBar)||0):0;
 const end=settings.mode==='range'?Math.max(start+1,Math.min(start+64,Number(settings.endBar)||start+4)):Math.max(4,...originals.flatMap(track=>track.clips.map(clip=>clip.bar+(clip.kind==='instrument'?clip.durationBeats/4:(clip.duration||(clip.end-clip.start)/(clip.rate||1))*project.bpm/240))));
 const clipboard=copyTimeRange(originals,{startBeat:start*4,endBeat:end*4,firstTrack:0,lastTrack:originals.length-1},project.bpm);
 return tracks.map((track,index)=>({...track,clips:[...track.clips,...clipboard.entries.filter(entry=>entry.trackOffset===index&&selected.includes(track.id)).map(entry=>({...entry.clip,id:`backing:${entry.clip.id}`,bar:entry.relativeBeat/4,gain:(entry.clip.gain??1)*Math.max(0,Math.min(1.5,settings.level??1)),loopBacking:true,...(settings.repeat?{backingRepeatBars:end-start}:{})}))]}));
}

/** Expand only the requested scheduling window; no second clock or unbounded LCM. */
export function loopBackingWindow(track,from,to,bpm){
 if(!track.clips.some(clip=>clip.backingRepeatBars))return track;
 const bar=240/bpm,clips=[];
 for(const clip of track.clips){
  if(!clip.backingRepeatBars){clips.push(clip);continue}
  const period=clip.backingRepeatBars*bar,first=Math.max(0,Math.floor(from/period)-1),last=Math.max(first,Math.ceil(to/period));
  for(let cycle=first;cycle<last;cycle++)clips.push({...clip,id:`${clip.id}:${cycle}`,bar:clip.bar+cycle*clip.backingRepeatBars});
 }
 return{...track,clips};
}
