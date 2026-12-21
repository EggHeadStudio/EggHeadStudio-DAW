/** Research-only post-capture linear reference cancellation. Not connected to
 * production Speaker recording: fixed paths and an echo-only training lead-in
 * are required. Changing paths/correlated double-talk can invalidate the filter. */
export function cleanAcousticReference(microphone,references,sampleRate,{trainingSeconds=.6,maxDelaySeconds=.2,taps=256}={}){
 if(!microphone?.length||!Array.isArray(references)||references.length<1||references.length>2||references.some(x=>x.length!==microphone.length)||!Number.isFinite(sampleRate)||sampleRate<8000||microphone.length>sampleRate*10||!Number.isInteger(taps)||taps<16||taps>1024)throw new RangeError('Acoustic research supports <=10 seconds, mono input and one/two references.');
 const started=performance.now(),frames=microphone.length,train=Math.min(frames,Math.round(trainingSeconds*sampleRate)),stride=Math.max(1,Math.floor(sampleRate/4000)),maximum=Math.min(train-taps,Math.round(maxDelaySeconds*sampleRate));
 const correlation=(reference,lag,step)=>{let dot=0,a=0,b=0;for(let i=lag;i<train;i+=step){const x=reference[i-lag],y=microphone[i];dot+=x*y;a+=x*x;b+=y*y}return Math.abs(dot)/Math.sqrt(Math.max(1e-30,a*b))};
 let delay=0,score=0,selected=references[0];for(const reference of references)for(let lag=0;lag<=maximum;lag+=stride){const value=correlation(reference,lag,stride);if(value>score){score=value;delay=lag;selected=reference}}
 const coarse=delay;score=0;for(let lag=Math.max(0,coarse-stride);lag<=Math.min(maximum,coarse+stride);lag++){const value=correlation(selected,lag,Math.max(1,stride>>1));if(value>score){score=value;delay=lag}}
 if(score<.15)return{channels:[microphone.slice()],eligible:false,message:'Reference alignment is ambiguous; original retained.',delayFrames:delay,correlation:score,processingMs:performance.now()-started};
 const weights=references.map(()=>new Float64Array(taps)),history=references.map(()=>new Float64Array(taps));let pointer=0,power=0;
 for(let i=0;i<train;i++){
  for(let c=0;c<references.length;c++){const value=references[c][i-delay]||0,old=history[c][pointer];power+=value*value-old*old;history[c][pointer]=value}
  let prediction=0;for(let c=0;c<references.length;c++)for(let k=0;k<taps;k++)prediction+=weights[c][k]*history[c][(pointer-k+taps)%taps];
  const error=microphone[i]-prediction,scale=.35*error/(power+1e-7);
  if(power>1e-8)for(let c=0;c<references.length;c++)for(let k=0;k<taps;k++)weights[c][k]=weights[c][k]*.999999+scale*history[c][(pointer-k+taps)%taps];
  pointer=(pointer+1)%taps;
 }
 const norm=weights.reduce((sum,w)=>sum+w.reduce((s,x)=>s+x*x,0),0);if(!Number.isFinite(norm)||norm>16)return{channels:[microphone.slice()],eligible:false,message:'Unstable reference model; original retained.',delayFrames:delay,correlation:score,processingMs:performance.now()-started};
 const output=new Float32Array(frames);
 for(let i=0;i<frames;i++){let echo=0;for(let c=0;c<references.length;c++)for(let k=0;k<taps;k++){const frame=i-delay-k;if(frame>=0)echo+=weights[c][k]*references[c][frame]}output[i]=microphone[i]-echo}
 return{channels:[output],eligible:true,algorithm:'delay-aligned two-pass NLMS; fixed post-capture FIR',delayFrames:delay,correlation:score,trainingFrames:train,taps,filterNorm:norm,processingMs:performance.now()-started,workingBytes:(frames+references.length*taps*4)*8,message:'Experimental fixed linear path; requires echo-only training lead-in. Not production AEC.'};
}
