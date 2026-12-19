export async function runLoopStudioSmoke(){
 const errors=[];addEventListener('error',event=>errors.push(event.error?.stack||event.message));
 await new Promise(resolve=>{const deadline=Date.now()+10000;const poll=()=>document.querySelector('#toast')?.textContent.startsWith('Ready.')?resolve():Date.now()>deadline?resolve():setTimeout(poll,50);poll()});
 const check=(condition,message)=>{if(!condition)throw new Error(message)};
 const view=document.querySelector('[data-view="loop"]');check(view,'Loop Studio navigation button is missing');view.click();
 check(document.querySelector('.loop-studio'),`Loop Studio workspace did not render: ${document.querySelector('#main')?.innerText?.slice(0,200)} selected=${document.querySelector('[data-view="loop"]')?.className}`);check(document.querySelector('[data-loop-track-choice]'),'Empty state does not explain how to add a layer');
 check(document.querySelector('[data-loop-play]').getBoundingClientRect().width>0,'Transport is not visible');
 document.querySelector('[data-view="arrange"]').click();
 const tabs=[...document.querySelectorAll('.browser-tabs button')];tabs.find(button=>button.textContent==='Instruments')?.click();
 const sampler=[...document.querySelectorAll('.browser-category:not([hidden]) button')].find(button=>button.textContent==='Sampler');check(sampler,'Arrangement instrument creation entry is missing');sampler.click();
 document.querySelector('#trackName').value='QA Loop Sampler';document.querySelector('#trackName').dispatchEvent(new Event('input',{bubbles:true}));
 document.querySelector('#trackSetup form button[type=submit]').click();await new Promise(resolve=>setTimeout(resolve,100));
 document.querySelector('[data-view="loop"]').click();const select=document.querySelector('[data-loop-track-choice]');select.value=[...select.options].find(option=>option.textContent.includes('QA Loop Sampler')).value;select.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-loop-add]').click();
 check(document.querySelector('.loop-layer'),'Loop layer was not added to project state');
 await document.querySelector('[data-loop-play]').click();await new Promise(resolve=>setTimeout(resolve,100));
 check(document.querySelector('#play').getAttribute('aria-label')?.includes('Pause'),'Shared project transport did not start');
 document.querySelector('[data-loop-stop]').click();check(errors.length===0,errors.join('; '));
 return{workspace:'loop',layoutVisible:true,layerAdded:true,sharedTransportStarted:true,errors};
}
export async function runLoopLayout(){
 await new Promise(resolve=>{const deadline=Date.now()+10000;const poll=()=>document.querySelector('#toast')?.textContent.startsWith('Ready.')?resolve():Date.now()>deadline?resolve():setTimeout(poll,50);poll()});
 document.querySelector('[data-view="loop"]')?.click();
 const root=document.querySelector('.loop-studio'),controls=[...document.querySelectorAll('.loop-transport button')];
 if(!root||controls.some(button=>button.getBoundingClientRect().width<=0))throw new Error('Loop Studio critical transport control is not visible.');
 return{viewport:`${innerWidth}x${innerHeight}`,documentWidth:document.documentElement.scrollWidth,hasSafeControls:true};
}

export async function runLoopInstrumentCaptureSmoke(){
 const errors=[];addEventListener('error',event=>errors.push(event.error?.stack||event.message));
 const wait=async predicate=>{const deadline=Date.now()+15000;while(!predicate()){if(Date.now()>deadline)throw new Error('Timed out waiting for Loop Studio UI.');await new Promise(resolve=>setTimeout(resolve,25))}};
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 window.confirm=()=>true;document.querySelector('#newProject').click();if(document.querySelector('#newProjectDialog').open)document.querySelector('#discardAndNew').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.length===0);
 document.querySelector('[data-view="loop"]').click();document.querySelector('[data-loop-create="sampler"]').click();
 const layer=document.querySelector('.loop-layer');if(!layer)throw new Error('Direct Sampler layer creation failed.');
 const {AudioEngine,toWav}=await import('../src/audio.js'),offline=new OfflineAudioContext(1,24000,24000),buffer=offline.createBuffer(1,24000,24000),pcm=buffer.getChannelData(0);
 for(let frame=0;frame<pcm.length;frame++)pcm[frame]=.25*Math.sin(2*Math.PI*110*frame/24000);
 const file=new File([toWav(buffer)],'Loop QA bass.wav',{type:'audio/wav'}),transfer=new DataTransfer();transfer.items.add(file);
 const input=document.querySelector('#importFiles');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>[...document.querySelectorAll('.loop-layer [data-loop-sample] option')].some(option=>option.textContent==='Loop QA bass.wav'));
 const row=document.querySelector('.loop-layer'),sample=row.querySelector('[data-loop-sample]');sample.value=[...sample.options].find(option=>option.textContent==='Loop QA bass.wav').value;row.querySelector('[data-loop-assign]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.some(track=>track.sampler?.asset));
 document.querySelector('[data-view="loop"]').click();await wait(()=>document.querySelector('.loop-layer'));
 document.querySelector('[data-loop-count-in]').value='0';document.querySelector('[data-loop-count-in]').dispatchEvent(new Event('change',{bubbles:true}));
 const record=document.querySelector('[data-loop-record]');record.click();
 const outputContext=globalThis.__ehsAudioAnalyzers?.at(-1)?.context;
 await wait(()=>globalThis.__ehsScheduledOscillators?.some(item=>item.context===outputContext));
 const firstClick=globalThis.__ehsScheduledOscillators.find(item=>item.context===outputContext).at;
 await wait(()=>outputContext.currentTime>=firstClick+.03);
 document.querySelector('.loop-layer [data-loop-perform]').click();await wait(()=>document.querySelector('.piano-performance-mode'));
 document.querySelector('.performance-mode-launch').click();await wait(()=>!document.querySelector('.piano-performance-mode').hidden);
 const key=document.querySelector('.piano-performance-mode [data-midi="36"]')||document.querySelector('.piano-performance-mode [data-midi]');
 const down=new PointerEvent('pointerdown',{bubbles:true,pointerId:51,button:0,pointerType:'mouse'});key.dispatchEvent(down);
 await new Promise(resolve=>setTimeout(resolve,140));key.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:51,button:0,pointerType:'mouse'}));
 document.querySelector('[data-view="loop"]').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.some(track=>track.patterns?.some(pattern=>pattern.notes.length)));
 let project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track.sampler?.asset);if(!track?.patterns?.some(pattern=>pattern.notes.length))throw new Error('Captured performance input was not committed to an editable loop pattern.');
 document.querySelector('[data-loop-undo]').click();await wait(()=>!JSON.parse(localStorage.getItem('pulse-project')).tracks.find(item=>item.id===track.id).clips.some(clip=>clip.loopStudio));document.querySelector('[data-loop-redo]').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(item=>item.id===track.id).clips.some(clip=>clip.loopStudio));project=JSON.parse(localStorage.getItem('pulse-project'));track=project.tracks.find(item=>item.id===track.id);if(!track.patterns.some(pattern=>pattern.notes.length))throw new Error('Loop take redo did not restore captured pattern history.');
 const outputTap=globalThis.__ehsAudioAnalyzers?.at(-1);if(!outputTap)throw new Error('No master-output analyser tap was installed.');
 await wait(()=>globalThis.__ehsScheduledBufferSources?.filter(item=>item.context===outputTap.context).length>1);
 const audibleSource=globalThis.__ehsScheduledBufferSources.filter(item=>item.context===outputTap.context).at(-1);await wait(()=>outputTap.context.currentTime>=audibleSource.at+.035);
 const samples=new Float32Array(outputTap.analyser.fftSize);outputTap.analyser.getFloatTimeDomainData(samples);const rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
 const renderProject={...project,bpm:120,loop:false,patternBeats:16,tracks:[track]},renderBuffers=new Map([[track.sampler.asset,buffer]]),renderer=new AudioEngine(),arrangementRender=await renderer.render(renderProject,renderBuffers,{bypassMastering:true}),rendered=await renderer.render({...renderProject,loopStudioPlayback:true},renderBuffers,{bypassMastering:true});
 const rmsWindow=(buffer,from,to)=>{const data=buffer.getChannelData(0),start=Math.floor(from*buffer.sampleRate),end=Math.floor(to*buffer.sampleRate);let sum=0;for(let frame=start;frame<end;frame++)sum+=data[frame]**2;return Math.sqrt(sum/(end-start))},offlineRms=rmsWindow(rendered,.125,.375),arrangementRms=rmsWindow(arrangementRender,.125,.375);
 if(!(offlineRms>1e-4))throw new Error(`Captured Loop instrument did not produce non-silent audio through the app render engine (RMS ${offlineRms}).`);
 if(arrangementRms>1e-8)throw new Error(`Loop-only clips leaked into the Arrangement render (RMS ${arrangementRms}).`);
 const destination=document.querySelector('[data-loop-destination]');destination.value='2';document.querySelector('[data-loop-transfer]').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.some(item=>item.id===track.id&&item.clips.filter(clip=>!clip.loopStudio&&clip.kind==='instrument').length===1));
 const transferred=JSON.parse(localStorage.getItem('pulse-project')),transferTrack=transferred.tracks.find(item=>item.id===track.id),arrangementTransferRender=await new AudioEngine().render(transferred,new Map([[track.sampler.asset,buffer]]),{bypassMastering:true}),arrangementTransferRms=rmsWindow(arrangementTransferRender,2.125,2.375);
 if(!(arrangementTransferRms>1e-4)||transferTrack.clips.find(clip=>!clip.loopStudio&&clip.kind==='instrument')?.bar!==1)throw new Error(`Arrangement transfer did not create an audible independent clip at the selected bar (RMS ${arrangementTransferRms}); clips=${JSON.stringify(transferTrack.clips)}, patterns=${JSON.stringify(transferTrack.patterns)}, duration=${arrangementTransferRender.duration}.`);
 document.querySelector('[data-view="arrange"]').click();await wait(()=>document.querySelector('#undoArrangement'));if(document.querySelector('#undoArrangement').disabled)throw new Error('Arrangement transfer did not enter Arrangement undo history.');document.querySelector('#undoArrangement').click();await wait(()=>!JSON.parse(localStorage.getItem('pulse-project')).tracks.find(item=>item.id===track.id).clips.some(clip=>!clip.loopStudio&&clip.kind==='instrument'));document.querySelector('#redoArrangement').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(item=>item.id===track.id).clips.some(clip=>!clip.loopStudio&&clip.kind==='instrument'));
 if(errors.length)throw new Error(errors.join('; '));
 return{directSamplerLayer:true,sampleImportedAndAssigned:true,editablePatternNotes:track.patterns.reduce((sum,pattern)=>sum+pattern.notes.length,0),liveAudioClock:outputTap.context.state,liveScheduledBufferSources:globalThis.__ehsScheduledBufferSources.filter(item=>item.context===outputTap.context).length,liveMasterOutputRms:rms,offlineRenderedLoopRms:offlineRms,arrangementLeakRms:arrangementRms,loopIsolation:true,arrangementTransferRms,arrangementTransferBar:transferTrack.clips.find(clip=>!clip.loopStudio&&clip.kind==='instrument').bar+1,offlineSignalMeasured:true,automaticTakeCommit:true,errors};
}

export async function runLoopDrumCaptureSmoke(){
 const errors=[];addEventListener('error',event=>errors.push(event.error?.stack||event.message));
 const wait=async predicate=>{const deadline=Date.now()+15000;while(!predicate()){if(Date.now()>deadline)throw new Error('Timed out waiting for Loop Drum Rack UI.');await new Promise(resolve=>setTimeout(resolve,25))}};
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));window.confirm=()=>true;document.querySelector('#newProject').click();if(document.querySelector('#newProjectDialog').open)document.querySelector('#discardAndNew').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.length===0);
 document.querySelector('[data-view="loop"]').click();document.querySelector('[data-loop-create="drumRack"]').click();let row=document.querySelector('.loop-layer');if(!row)throw new Error('Direct Drum Rack loop-layer creation failed.');
 const {AudioEngine,toWav}=await import('../src/audio.js'),offline=new OfflineAudioContext(1,24000,24000),buffer=offline.createBuffer(1,24000,24000),pcm=buffer.getChannelData(0);for(let frame=0;frame<pcm.length;frame++)pcm[frame]=.25*Math.sin(2*Math.PI*180*frame/24000);
 const file=new File([toWav(buffer)],'Loop QA kick.wav',{type:'audio/wav'}),transfer=new DataTransfer();transfer.items.add(file);const input=document.querySelector('#importFiles');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>[...document.querySelectorAll('.loop-layer [data-loop-sample] option')].some(option=>option.textContent==='Loop QA kick.wav'));row=document.querySelector('.loop-layer');const sample=row.querySelector('[data-loop-sample]');sample.value=[...sample.options].find(option=>option.textContent==='Loop QA kick.wav').value;row.querySelector('[data-loop-assign]').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.some(track=>track.drumRack?.pads.some(pad=>pad.asset)));
 document.querySelector('[data-loop-count-in]').value='0';document.querySelector('[data-loop-count-in]').dispatchEvent(new Event('change',{bubbles:true}));row.querySelector('[data-loop-record]').click();const context=globalThis.__ehsAudioAnalyzers?.at(-1)?.context;await wait(()=>globalThis.__ehsScheduledOscillators?.some(item=>item.context===context));const firstClick=globalThis.__ehsScheduledOscillators.find(item=>item.context===context).at;await wait(()=>context.currentTime>=firstClick+.03);
 row.querySelector('[data-loop-perform]').click();await wait(()=>document.querySelector('.drum-performance-mode'));document.querySelector('.performance-mode-launch').click();await wait(()=>!document.querySelector('.drum-performance-mode').hidden);const pad=document.querySelector('.drum-performance-mode [data-pad-id]');if(!pad)throw new Error('Drum Pad Performance Mode did not expose a playable pad.');pad.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:73,button:0,pointerType:'mouse'}));await new Promise(resolve=>setTimeout(resolve,140));pad.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:73,button:0,pointerType:'mouse'}));document.querySelector('[data-view="loop"]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.some(track=>track.drumRack?.pads.some(pad=>pad.asset)&&track.patterns?.some(pattern=>pattern.notes.length)));const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(item=>item.drumRack?.pads.some(pad=>pad.asset)),asset=track.drumRack.pads.find(pad=>pad.asset).asset;if(!track.patterns.some(pattern=>pattern.notes.some(note=>note.midi===track.drumRack.pads.find(pad=>pad.asset).note)))throw new Error('Recorded Drum Rack hit does not match the assigned pad note.');
 const rendered=await new AudioEngine().render({...project,loopStudioPlayback:true},new Map([[asset,buffer]]),{bypassMastering:true}),samples=rendered.getChannelData(0),start=Math.floor(.125*rendered.sampleRate),end=Math.floor(.375*rendered.sampleRate);let sum=0;for(let frame=start;frame<end;frame++)sum+=samples[frame]**2;const rms=Math.sqrt(sum/(end-start));if(!(rms>1e-4))throw new Error(`Recorded Drum Rack loop rendered silent audio (RMS ${rms}).`);if(errors.length)throw new Error(errors.join('; '));return{directDrumRackLayer:true,padSampleAssigned:true,padHitRecorded:true,editablePatternNotes:track.patterns.reduce((n,pattern)=>n+pattern.notes.length,0),renderedPadRms:rms,offlineSignalMeasured:true,errors};
}

export async function runRecordingStudioUiRegression(){
 const errors=[];addEventListener('error',event=>errors.push(event.error?.stack||event.message));const wait=async predicate=>{const deadline=Date.now()+10000;while(!predicate()){if(Date.now()>deadline)throw new Error('Recording Studio did not become ready.');await new Promise(resolve=>setTimeout(resolve,25))}};
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));document.querySelector('[data-view="recording"]').click();const required=['#studioRecord','#studioStop','#studioCancel','#recordingTrack','#recordingArm','#recordingCountIn','#recordingMonitor','#punchEnable','#recordingTimeline'];for(const selector of required)if(!document.querySelector(selector))throw new Error(`Recording Studio regression: missing ${selector}.`);
 document.querySelector('#newRecordingTrack').click();const selected=document.querySelector('#recordingTrack').value,created=JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.find(track=>track.id===selected);if(!created||created.sampler||created.drumRack)throw new Error('Recording Studio could not create and select an Audio recording track.');if(document.querySelector('#recordingStatus')?.textContent!=='IDLE')throw new Error('Recording Studio did not return to idle after track setup.');if(errors.length)throw new Error(errors.join('; '));return{recordingWorkspaceMounted:true,recordingControlsPresent:true,audioTrackSetup:true,idleAfterSetup:true,microphoneCaptureTested:false,errors};
}

export async function inspectLoopTestState(){
 await new Promise(resolve=>{const deadline=Date.now()+10000;const poll=()=>document.querySelector('#toast')?.textContent.startsWith('Ready.')?resolve():Date.now()>deadline?resolve():setTimeout(poll,50);poll()});
 return{toast:document.querySelector('#toast')?.textContent,importStatus:document.querySelector('#sampleImportStatus')?.textContent,options:[...document.querySelectorAll('.loop-layer [data-loop-sample] option')].map(option=>({value:option.value,text:option.textContent})),assetNames:[...document.querySelectorAll('[data-asset] span[title]')].map(item=>item.title),project:JSON.parse(localStorage.getItem('pulse-project')||'null')?.tracks?.map(track=>({name:track.name,sampler:track.sampler})),fileCount:document.querySelector('#importFiles')?.files?.length};
}
