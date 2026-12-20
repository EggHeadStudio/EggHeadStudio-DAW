/** Output-only click, fed by AudioEngine's existing scheduling windows. No timer. */
export class OutputClick{
 constructor(context){this.context=context;this.nodes=new Map();this.enabled=false;this.volume=.15}
 configure(enabled,volume=.15){
  if(!Number.isFinite(volume)||volume<0||volume>.5)throw new RangeError('Click level must be between 0 and 0.5.');
  if(!enabled||volume!==this.volume)this.cancel();
  this.enabled=Boolean(enabled);this.volume=volume;
 }
 schedule(from,to,contextStart,bpm){
  if(!this.enabled||!this.volume||this.context.state==='suspended')return;
  const beat=60/bpm;
  for(let index=Math.ceil(from/beat-1e-8);index*beat<to-1e-9;index++){
   const at=contextStart+index*beat-from,key=Math.round(at*this.context.sampleRate);
   if(at<this.context.currentTime-.001||this.nodes.has(key))continue;
   const oscillator=this.context.createOscillator(),gain=this.context.createGain();
   oscillator.frequency.setValueAtTime(index%4===0?1320:880,at);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(this.volume*(index%4===0?1:.72),at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+.045);
   oscillator.connect(gain).connect(this.context.destination);
   const release=()=>{oscillator.onended=null;oscillator.disconnect();gain.disconnect();if(this.nodes.get(key)?.oscillator===oscillator)this.nodes.delete(key)};
   this.nodes.set(key,{oscillator,gain,release});oscillator.onended=release;oscillator.start(at);oscillator.stop(at+.05);
  }
 }
 cancel(){for(const {oscillator,release}of [...this.nodes.values()]){try{oscillator.stop()}catch{}release()}}
}
