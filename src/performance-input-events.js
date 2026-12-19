const INPUT_TYPES=new Set(['noteOn','noteOff','cancel']);

/** Small read-only event stream shared by live performance controls and future Loop Studio input. */
export class PerformanceInputEventStream{
 constructor(){this.listeners=new Set();this.sequence=0}
 subscribe(listener){
  if(typeof listener!=='function')throw new TypeError('Performance input listener must be a function.');
  this.listeners.add(listener);return()=>this.listeners.delete(listener);
 }
 emit(input){
  if(!INPUT_TYPES.has(input?.type))throw new TypeError('Unsupported performance input event.');
  if(!['note','pad'].includes(input.kind)||typeof input.trackId!=='string'||!Number.isFinite(input.audioTime)||input.audioTime<0)
   throw new TypeError('Performance input events require a source, track and audio clock time.');
  const event=Object.freeze({...input,sequence:++this.sequence});
  for(const listener of this.listeners)listener(event);
  return event;
 }
}

export const performanceInputEvents=new PerformanceInputEventStream();
