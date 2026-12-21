export const SMART_LOOP_FAMILIES=Object.freeze({binary:Object.freeze([1,2,4,8,16]),ternary:Object.freeze([1,3,6,12])});

/** Preserve every event: late onsets wrap and held notes split at the loop seam. */
export function fitSmartNotes(notes,bars,idFactory){
 if(![1,2,3,4,6,8,12,16].includes(bars))throw new RangeError('Unsupported Smart length.');
 const length=bars*4,result=[];
 for(const original of notes){
  if(!Number.isFinite(original.beat)||original.beat<0||!Number.isFinite(original.durationBeats)||original.durationBeats<=0)throw new RangeError('Invalid original performance timing.');
  let beat=original.beat%length,remaining=original.durationBeats;
  for(let part=0;remaining>1e-9;part++){if(part>=256)throw new RangeError('Held note exceeds the fitting bound.');const durationBeats=Math.min(remaining,length-beat);result.push({...original,id:idFactory(),beat,durationBeats,sourceNoteId:original.id});remaining-=durationBeats;beat=0}
 }
 return result;
}

export function inferSmartLoop({frames,sampleRate,bpm,family='binary'}){
 const allowed=SMART_LOOP_FAMILIES[family];
 if(!allowed||!Number.isSafeInteger(frames)||frames<1||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000||!Number.isFinite(bpm)||bpm<40||bpm>240)throw new RangeError('Invalid Smart Loop capture timing.');
 const actualBars=frames/sampleRate*bpm/240;
 // Absolute distance in musical time. Exact ties choose the shorter length.
 const bars=allowed.reduce((best,value)=>Math.abs(value-actualBars)<Math.abs(best-actualBars)-1e-10?value:best,allowed[0]);
 const targetFrames=Math.round(bars*240/bpm*sampleRate);
 return{bars,actualBars,targetFrames,trimFrames:Math.max(0,frames-targetFrames),padFrames:Math.max(0,targetFrames-frames),family,policy:'trim-or-silence-pad',fadeMs:5};
}

export function refitSmartLoopPlan(buffer,bars,bpm,family='binary',existingOverdub=false){
 if(!SMART_LOOP_FAMILIES[family]?.includes(bars)&&!(existingOverdub&&[1,2,3,4,6,8,12,16].includes(bars)))throw new RangeError('Choose a length from this Smart family.');
 const targetFrames=Math.round(bars*240/bpm*buffer.sampleRate);if(!Number.isSafeInteger(targetFrames)||targetFrames<1||targetFrames>buffer.sampleRate*96)throw new RangeError('Refit exceeds the preparation limit.');
 return{bars,actualBars:buffer.duration*bpm/240,targetFrames,trimFrames:Math.max(0,buffer.length-targetFrames),padFrames:Math.max(0,targetFrames-buffer.length),family,policy:'trim-or-silence-pad',fadeMs:5};
}

// Derived PCM only. Yield bounded chunks; never mutate/detach the original capture.
export async function prepareSmartLoop(buffer,plan,createBuffer,{signal}={}){
 if(!Number.isSafeInteger(plan?.targetFrames)||plan.targetFrames<1||plan.targetFrames>buffer.sampleRate*96)throw new RangeError('Smart Loop exceeds the 96-second preparation bound.');
 const output=createBuffer(buffer.numberOfChannels,plan.targetFrames,buffer.sampleRate),available=Math.min(buffer.length,output.length),fade=Math.min(Math.round(buffer.sampleRate*.005),Math.floor(available/2));
 for(let offset=0;offset<available;offset+=65536){
  if(signal?.aborted)throw signal.reason||new DOMException('Smart Loop cancelled.','AbortError');
  const end=Math.min(available,offset+65536);
  for(let channel=0;channel<buffer.numberOfChannels;channel++){
   const source=buffer.getChannelData(channel),target=output.getChannelData(channel);
   for(let frame=offset;frame<end;frame++){const gain=Math.min(1,fade?frame/fade:1,fade?(available-1-frame)/fade:1);target[frame]=gain===0?0:source[frame]*gain;}
  }
  await new Promise(resolve=>setTimeout(resolve,0));
 }
 return output;
}

export function smartLoopAdmissionFrame({audioTime,position,bars,bpm,sampleRate}){
 if(![audioTime,position,bpm,sampleRate].every(Number.isFinite)||audioTime<0||position<0||!Number.isInteger(bars)||bars<1||bars>16||bpm<40||bpm>240||sampleRate<8000||sampleRate>192000)throw new RangeError('Invalid Smart Loop admission clock.');
 const period=bars*240/bpm,next=Math.ceil((position+.001)/period)*period,frame=Math.round((audioTime+next-position)*sampleRate);
 if(!Number.isSafeInteger(frame))throw new RangeError('Smart admission exceeds sample-frame precision.');return frame;
}
