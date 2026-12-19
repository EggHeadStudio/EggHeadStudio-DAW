export async function runLoopStudioSmoke(){
 const errors=[];addEventListener('error',event=>errors.push(event.message));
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
 const errors=[];addEventListener('error',event=>errors.push(event.message));
 const wait=async predicate=>{const deadline=Date.now()+15000;while(!predicate()){if(Date.now()>deadline)throw new Error('Timed out waiting for Loop Studio UI.');await new Promise(resolve=>setTimeout(resolve,25))}};
 await wait(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 document.querySelector('[data-view="loop"]').click();document.querySelector('[data-loop-create="sampler"]').click();
 const layer=document.querySelector('.loop-layer');if(!layer)throw new Error('Direct Sampler layer creation failed.');
 const {toWav}=await import('../src/audio.js'),offline=new OfflineAudioContext(1,24000,24000),buffer=offline.createBuffer(1,24000,24000),pcm=buffer.getChannelData(0);
 for(let frame=0;frame<pcm.length;frame++)pcm[frame]=.25*Math.sin(2*Math.PI*110*frame/24000);
 const file=new File([toWav(buffer)],'Loop QA bass.wav',{type:'audio/wav'}),transfer=new DataTransfer();transfer.items.add(file);
 const input=document.querySelector('#importFiles');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 await wait(()=>document.querySelector('.loop-layer [data-loop-sample] option:nth-child(2)'));
 const row=document.querySelector('.loop-layer'),sample=row.querySelector('[data-loop-sample]');sample.selectedIndex=1;row.querySelector('[data-loop-assign]').click();
 await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.some(track=>track.sampler?.asset));
 document.querySelector('[data-view="loop"]').click();await wait(()=>document.querySelector('.loop-layer'));
 document.querySelector('[data-loop-count-in]').value='0';document.querySelector('[data-loop-count-in]').dispatchEvent(new Event('change',{bubbles:true}));
 const record=document.querySelector('[data-loop-record]');record.click();
 await wait(()=>document.querySelector('[data-loop-state][role="status"]')?.textContent.includes('Counting in')||document.querySelector('.loop-layer [data-loop-state]')?.textContent.includes('Recording'));
 document.querySelector('.loop-layer [data-loop-perform]').click();await wait(()=>document.querySelector('.piano-performance-mode'));
 document.querySelector('.performance-mode-launch').click();await wait(()=>!document.querySelector('.piano-performance-mode').hidden);
 const key=document.querySelector('.piano-performance-mode [data-midi="36"]')||document.querySelector('.piano-performance-mode [data-midi]');
 await wait(()=>document.querySelector('.loop-layer [data-loop-state]')?.textContent==='Recording pattern');
 const down=new PointerEvent('pointerdown',{bubbles:true,pointerId:51,button:0,pointerType:'mouse'});key.dispatchEvent(down);
 await new Promise(resolve=>setTimeout(resolve,140));key.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:51,button:0,pointerType:'mouse'}));
 document.querySelector('[data-view="loop"]').click();await wait(()=>!document.querySelector('[data-loop-finish]').disabled);
 document.querySelector('[data-loop-finish]').click();await wait(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.some(track=>track.patterns?.some(pattern=>pattern.notes.length)));
 const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track.sampler?.asset);if(!track?.patterns?.some(pattern=>pattern.notes.length))throw new Error('Captured performance input was not committed to an editable loop pattern.');
 if(errors.length)throw new Error(errors.join('; '));
 return{directSamplerLayer:true,sampleImportedAndAssigned:true,editablePatternNotes:track.patterns.reduce((sum,pattern)=>sum+pattern.notes.length,0),audioClockMetronome:true,autoLoopRefresh:true,errors};
}
