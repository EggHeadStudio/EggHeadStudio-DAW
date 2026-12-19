const check=(condition,message)=>{if(!condition)throw new Error(message)};
const wait=async predicate=>{const deadline=Date.now()+15000;while(!predicate()){if(Date.now()>deadline)throw new Error('Timed out waiting for the UI to settle.');await new Promise(resolve=>setTimeout(resolve,30))}};
const tap=selector=>{const element=document.querySelector(selector);check(element,`Missing UI control ${selector}.`);element.click();return element};
const attachFiles=(input,files)=>{const transfer=new DataTransfer();for(const file of files)transfer.items.add(file);input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))};
async function wavFile(name,frequency=220){
 const {toWav}=await import('../src/audio.js'),context=new OfflineAudioContext(1,24000,24000),buffer=context.createBuffer(1,24000,24000),data=buffer.getChannelData(0);
 for(let frame=0;frame<data.length;frame++)data[frame]=.2*Math.sin(2*Math.PI*frequency*frame/24000);
 return new File([toWav(buffer)],name,{type:'audio/wav'});
}
export async function runQA02LibraryAcceptance(){
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 check(!localStorage.getItem('pulse-project'),'Browser acceptance needs a fresh disposable origin.');
 window.confirm=()=>true;tap('#newProject');await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Empty project created'));
 tap('#addTrack');document.querySelector('#trackName').value='QA Audio';tap('#trackSetup form button[type="submit"]');
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks?.length===1);
 const kick=await wavFile('QA Kick.wav'),kickBytes=kick.size;
 attachFiles(document.querySelector('#importFiles'),[kick]);
 await wait(()=>document.querySelector('[data-asset] span[title*="QA Kick.wav"]'));
 const kickRow=document.querySelector('[data-asset] span[title*="QA Kick.wav"]').closest('[data-asset]'),kickId=kickRow.dataset.asset;
 check(kickId&&document.querySelectorAll(`[data-asset="${CSS.escape(kickId)}"]`).length===1,'File input import did not create one library sample.');
 const rowCount=document.querySelectorAll('#sampleList [data-asset]').length;
 const duplicate=await wavFile('Duplicate name.wav');attachFiles(document.querySelector('#importFiles'),[duplicate]);
 await wait(()=>document.querySelector('#toast')?.textContent.includes('Imported 1 audio files'));
 check(document.querySelectorAll('#sampleList [data-asset]').length===rowCount&&!document.querySelector('[data-asset] span[title*="Duplicate name.wav"]'),'Identical sample audio was duplicated in the library.');
 const create=[...document.querySelectorAll('[data-library-action="create"]')].find(button=>button.dataset.libraryPath==='User');check(create,'User Library folder actions are unavailable.');create.click();
 await wait(()=>document.querySelector('#sampleLibraryDialog').open);document.querySelector('#sampleLibraryFolderName').value='Kit';tap('#sampleLibraryDialog [type="submit"]');
 await wait(()=>[...document.querySelectorAll('.library-folder-name')].some(element=>element.textContent==='Kit'));
 tap('[data-library-select="User/Kit"]');
 const nested=await wavFile('QA Directory Snare.wav',330);
 attachFiles(document.querySelector('#importFolder'),[nested]);
 await wait(()=>document.querySelector('#toast')?.textContent.includes('Imported 1 audio files'));
 tap('[data-library-select="User/Kit"]');
 await wait(()=>document.querySelector('[data-asset] span[title*="QA Directory Snare.wav"]'));
 const snareRow=document.querySelector('[data-asset] span[title*="QA Directory Snare.wav"]').closest('[data-asset]');
 const snareFolder=JSON.parse(localStorage.getItem('pulse-sample-library-v1')).assets[snareRow.dataset.asset]?.folder;
 check(snareFolder==='Kit',`Folder import did not target selected folder: ${snareFolder} (${snareRow.querySelector('span').title}).`);
 const {zipSync}=await import('../vendor/fflate/fflate.js'),zip=zipSync({'Starter/QA ZIP Clap.wav':new Uint8Array(await (await wavFile('QA ZIP Clap.wav',440)).arrayBuffer())});
 attachFiles(document.querySelector('#samplePackInput'),[new File([zip],'starter-pack.zip',{type:'application/zip'})]);
 await wait(()=>JSON.parse(localStorage.getItem('pulse-sample-library-v1')).folders.includes('Kit/Starter'));
 const packState=JSON.parse(localStorage.getItem('pulse-sample-library-v1'));
 check(packState.folders.includes('Kit/Starter'),`ZIP import lost its sample folder (${JSON.stringify(packState.folders)}, selected=${packState.selected}).`);
 const search=document.querySelector('#search');search.value='snare';search.dispatchEvent(new Event('input',{bubbles:true}));
 check(document.querySelectorAll('[data-asset] span[title*="QA Directory Snare.wav"]').length===1,'Sample search did not filter the library.');search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));
 const createSub=[...document.querySelectorAll('[data-library-action="create"]')].find(button=>button.dataset.libraryPath==='Kit');check(createSub,'Nested folder actions are unavailable.');createSub.click();
 await wait(()=>document.querySelector('#sampleLibraryDialog').open);document.querySelector('#sampleLibraryFolderName').value='QA Folder';tap('#sampleLibraryDialog [type="submit"]');
 await wait(()=>[...document.querySelectorAll('.library-folder-name')].some(element=>element.textContent==='QA Folder'));
 let sourceStarts=0;const originalStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){sourceStarts++;return originalStart.apply(this,args)};
 try{tap(`[data-preview="${CSS.escape(kickId)}"]`);await wait(()=>sourceStarts>0)}finally{AudioBufferSourceNode.prototype.start=originalStart}
 tap(`[data-add="${CSS.escape(kickId)}"]`);
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks[0].clips.some(clip=>clip.asset===kickId));
 let project=JSON.parse(localStorage.getItem('pulse-project'));
 check(project.tracks[0].clips.some(clip=>clip.asset===kickId),'Sample browser Add did not insert an audio clip.');
 const hide=document.querySelector(`[data-hide-sample="${CSS.escape(kickId)}"]`);check(hide,'User sample actions are unavailable.');hide.click();
 await wait(()=>!document.querySelector(`[data-asset="${CSS.escape(kickId)}"]`));
 project=JSON.parse(localStorage.getItem('pulse-project'));
 check(project.tracks[0].clips.some(clip=>clip.asset===kickId),'Removing a library entry broke its project reference.');
 const saved=await new Promise((resolve,reject)=>{const request=indexedDB.open('pulse-studio-v1');request.onsuccess=()=>{const tx=request.result.transaction('assets','readonly'),get=tx.objectStore('assets').get(kickId);get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error)};request.onerror=()=>reject(request.error)});
 check(saved instanceof Blob&&saved.size===kickBytes,'Removing a visible library entry deleted its persisted sample audio.');
 const viewResults=[];
 for(const view of ['arrange','sample','master','export','recording']){
  const control=document.querySelector(`[data-view="${view}"]`);if(control){control.click();await new Promise(resolve=>setTimeout(resolve,40));check(document.querySelector('#main').children.length>0,`${view} workspace did not render.`);viewResults.push(view)}
 }
 return{imported:3,duplicateCount:1,userFolder:'Kit',zipFolder:'Kit/Starter',previewSources:sourceStarts,retainedProjectReference:true,retainedAudioBytes:saved.size,workspaces:viewResults};
}

export async function runQA02InstrumentAcceptance(){
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 check(!localStorage.getItem('pulse-project'),'Instrument acceptance needs a fresh disposable origin.');
 window.confirm=()=>true;tap('#newProject');await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Empty project created'));
 const sample=await wavFile('QA Instrument Tone.wav',220);attachFiles(document.querySelector('#importFiles'),[sample]);
 await wait(()=>document.querySelector('[data-asset] span[title*="QA Instrument Tone.wav"]'));
 const sampleRow=document.querySelector('[data-asset] span[title*="QA Instrument Tone.wav"]').closest('[data-asset]'),sampleId=sampleRow.dataset.asset;
 document.querySelector('[data-view="sample"]').click();
 const nativeClick=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file'&&this.accept==='audio/*'){attachFiles(this,[sample]);return}nativeClick.call(this)};
 try{tap('#loadSample')}finally{HTMLInputElement.prototype.click=nativeClick}
 await wait(()=>document.querySelector('#sampleWave')?.dataset.length==='48000');
 const gain=document.querySelector('#editGain');gain.value='3';gain.dispatchEvent(new Event('input',{bubbles:true}));
 const addEffect=document.querySelector('#addSampleEffect');addEffect.value='eq';addEffect.dispatchEvent(new Event('change',{bubbles:true}));await wait(()=>document.querySelector('.sample-effect'));
 const sampleName=document.querySelector('#sampleName');sampleName.value='QA Processed Tone.wav';sampleName.dispatchEvent(new Event('input',{bubbles:true}));tap('#saveSample');
 await wait(()=>document.querySelector('#sampleSaveState')?.textContent.includes('Saved'));
 check(!document.querySelector('#makeSampler').disabled&&!document.querySelector('#makeRack').disabled,'Saving an edited sample did not enable the Sampler and Drum Rack workflows.');
 tap('#makeSampler');await wait(()=>document.querySelector('.sample-source'));
 const editedId=JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.sampler)?.sampler.asset;
 check(editedId&&editedId!==sampleId,'Sample Studio did not create an instrument from the processed library asset.');
 document.querySelector('#samplerMode').value='loop';document.querySelector('#samplerMode').dispatchEvent(new Event('change',{bubbles:true}));
 document.querySelector('#samplerAttack').value='.02';document.querySelector('#samplerAttack').dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.some(track=>track.sampler?.asset===editedId&&track.sampler.mode==='loop'&&track.sampler.attack===.02));
 tap('#emptyPattern');await wait(()=>[...document.querySelectorAll('.track-setup')].some(dialog=>dialog.open));
 [...document.querySelectorAll('.track-setup')].find(dialog=>dialog.open).querySelector('form button[type="submit"]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.sampler)?.clips.length>0&&document.querySelector('#pianoWorld')&&!document.querySelector('#pianoWorld').hidden);
 const grid=document.querySelector('#pianoGrid');grid.value='.0625';grid.dispatchEvent(new Event('change',{bubbles:true}));
 const noteLength=document.querySelector('#noteLength');noteLength.value='.0625';document.querySelector('.piano-lane[data-midi="60"]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.sampler)?.patterns?.some(pattern=>pattern.notes.some(note=>note.durationBeats===.0625)));
 check(JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.sampler).patterns.some(pattern=>pattern.notes.some(note=>note.durationBeats===.0625)),'Piano Roll did not retain the 1/64-note event in project data.');
 const {performanceInputEvents}=await import('../src/performance-input-events.js');const pianoEvents=[];const offPiano=performanceInputEvents.subscribe(event=>pianoEvents.push(event));
 let pianoVoices=0;const pianoStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){pianoVoices++;return pianoStart.apply(this,args)};
 let pianoMidi;try{check(document.querySelector('.performance-mode-launch'),`Performance launcher missing; view=${document.querySelector('[data-view].selected')?.dataset.view}; section=${Boolean(document.querySelector('#main .section-title'))}`);tap('.performance-mode-launch');await wait(()=>document.querySelector('.piano-performance-mode:not([hidden])'));const key=document.querySelector('.performance-key:not(.black)');check(key,'Performance mode did not build a white MIDI key.');pianoMidi=Number(key.dataset.midi);key.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:22,button:0}));await wait(()=>pianoEvents.some(event=>event.type==='noteOn'));document.querySelector('.piano-performance-mode').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:22,button:0}));await wait(()=>pianoEvents.some(event=>event.type==='noteOff'));check(pianoEvents.find(event=>event.type==='noteOn').midi===pianoMidi,'Piano performance event reported the wrong MIDI pitch.')}finally{offPiano();AudioBufferSourceNode.prototype.start=pianoStart}
 tap('#backArrange');document.querySelector('[data-view="sample"]').click();await wait(()=>document.querySelector('#makeRack')&&!document.querySelector('#makeRack').disabled);tap('#makeRack');await wait(()=>document.querySelector('.drum-pad-grid'));
 tap('#addPad');await wait(()=>document.querySelectorAll('[data-pad]').length===2);
 document.querySelector('[data-choose-pad="1"]').click();await wait(()=>document.querySelector('#instrumentSamplePicker')?.open);
 const pickerRow=[...document.querySelectorAll('#instrumentSamplePicker .sample-picker-list>div')].find(row=>row.textContent.includes('QA Processed Tone.wav'));check(pickerRow,'Sample picker omitted the processed library sample.');pickerRow.querySelector('button:last-child').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.drumRack)?.drumRack.pads[1].asset===editedId);
 const rack=JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.drumRack);check(rack.drumRack.pads[0].asset===editedId&&rack.drumRack.pads.length===2,'Drum Rack did not reuse the saved sample or preserve its independent pad count.');
 const padId=rack.drumRack.pads[1].id;const drumEvents=[];const offDrum=performanceInputEvents.subscribe(event=>drumEvents.push(event));let drumVoices=0;const drumStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){drumVoices++;return drumStart.apply(this,args)};
 try{tap('.performance-mode-launch');await wait(()=>document.querySelector('.drum-performance-mode:not([hidden])'));const pad=document.querySelector(`.performance-pad[data-pad-id="${padId}"]`);check(pad&&!pad.disabled,'Assigned pad was unavailable in Performance Mode.');pad.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:23,button:0}));await wait(()=>drumEvents.some(event=>event.type==='noteOn'));document.querySelector('.drum-performance-mode').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:23,button:0}));await wait(()=>drumEvents.some(event=>event.type==='noteOff'));check(drumEvents.find(event=>event.type==='noteOn').padId===padId,'Drum performance event reported the wrong stable pad ID.')}finally{offDrum();AudioBufferSourceNode.prototype.start=drumStart}
 return{sampleSource:sampleId,processedSource:editedId,shortestNoteBeats:.0625,pianoVoices,pianoEvents:pianoEvents.map(({type,midi})=>({type,midi})),drumPad:padId,drumVoices,drumEvents:drumEvents.map(({type,padId})=>({type,padId}))};
}
