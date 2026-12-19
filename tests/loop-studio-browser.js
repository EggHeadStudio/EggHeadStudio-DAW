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
