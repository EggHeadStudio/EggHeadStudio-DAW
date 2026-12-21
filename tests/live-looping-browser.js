const appModule=path=>{
 const build=document.querySelector('meta[name="ehs-build"]')?.content;
 return import(build?`../assets/${build}/src/${path}`:`../src/${path}`);
};

export async function createLoopStudioBeforeAuditProject({frequency=523.25}={}){
 const wait=async(predicate,label,timeout=20000)=>{const end=Date.now()+timeout;while(!predicate()){if(Date.now()>end)throw new Error(`${label} timed out.`);await new Promise(resolve=>setTimeout(resolve,25))}};
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),'Application ready');
 window.confirm=()=>true;
 document.querySelector('#newProject').click();
 if(document.querySelector('#newProjectDialog').open)document.querySelector('#discardAndNew').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.length===0,'Empty project');
 document.querySelector('[data-view="loop"]').click();
 for(const type of ['sampler','drumRack','audio','microphone'])document.querySelector(`[data-loop-create="${type}"]`).click();
 await wait(()=>document.querySelectorAll('.loop-layer').length===4,'Four Loop layers');
 const {toWav}=await appModule('audio.js'),offline=new OfflineAudioContext(1,48000,48000),buffer=offline.createBuffer(1,48000,48000),pcm=buffer.getChannelData(0);
 for(let frame=0;frame<pcm.length;frame++)pcm[frame]=.2*Math.sin(2*Math.PI*frequency*frame/48000);
 const file=new File([toWav(buffer)],'QA03 audit tone.wav',{type:'audio/wav'}),transfer=new DataTransfer();transfer.items.add(file);
 const input=document.querySelector('#importFiles');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>[...document.querySelectorAll('.loop-layer [data-loop-sample] option')].some(option=>option.textContent==='QA03 audit tone.wav'),'Imported sample available');
 for(const trackId of [...document.querySelectorAll('.loop-layer')].map(row=>row.dataset.loopTrack)){
  const row=document.querySelector(`[data-loop-track="${trackId}"]`);
  const choice=row.querySelector('[data-loop-sample]');if(!choice)continue;
  choice.value=[...choice.options].find(option=>option.textContent==='QA03 audit tone.wav').value;
  row.querySelector('[data-loop-assign]').click();
  await wait(()=>{const project=JSON.parse(localStorage.getItem('pulse-project'));const track=project.tracks.find(item=>item.id===row.dataset.loopTrack);return track&&(track.sampler?.asset||track.drumRack?.pads.some(pad=>pad.asset)||track.clips.some(clip=>clip.loopStudio))},`Assigned sample to ${row.dataset.loopTrack}`);
 }
 const project=JSON.parse(localStorage.getItem('pulse-project'));
 const microphone=project.loopStudio.layers.find(layer=>layer.sourceType==='microphone'),micRow=document.querySelector(`[data-loop-track="${microphone.trackId}"]`);
 const nodes=[];Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{
  const context=[...(globalThis.__ehsAudioAnalyzers||[])].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running')?.context;if(!context)throw new Error('Production Loop audio context is unavailable for synthetic audit input.');
  const destination=context.createMediaStreamDestination(),oscillator=context.createOscillator(),gain=context.createGain();oscillator.frequency.value=523.25;gain.gain.value=.18;oscillator.connect(gain).connect(destination);oscillator.start();nodes.push(oscillator,gain);return destination.stream;
 }});
 const countIn=document.querySelector('[data-loop-count-in]');countIn.value='0';countIn.dispatchEvent(new Event('change',{bubbles:true}));
 micRow.querySelector('[data-loop-capture-mode]').value='fixed';micRow.querySelector('[data-loop-mic-record]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.id===microphone.trackId).clips.some(clip=>clip.loopStudio&&clip.recording),'Committed microphone layer',30000);
 const result=JSON.parse(localStorage.getItem('pulse-project'));
 return{projectId:result.id,bpm:result.bpm,tracks:result.tracks.map(track=>({id:track.id,name:track.name,type:track.sampler?'sampler':track.drumRack?'drumRack':'audio',sampleAssigned:!!(track.sampler?.asset||track.drumRack?.pads.some(pad=>pad.asset)||track.clips.some(clip=>clip.loopStudio)),hasLoopTake:track.clips.some(clip=>clip.loopStudio&&clip.recording),editableNotes:(track.patterns||[]).reduce((sum,pattern)=>sum+pattern.notes.length,0)})),layerCount:result.loopStudio.layers.length,syntheticNodes:nodes.length};
}
