import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function runUiAudit(page,{phase,root,identity,axePath}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,checks:[],failures:[],resources:[],eq:[],ranges:[]};
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const ready=()=>page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 const navigate=async view=>{await page.locator(`nav [data-view="${view}"]`).click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
 const attempt=async(name,fn)=>{if(phase.includes('focus-only')&&!['range-history-cancel','user-preset-lifecycle'].includes(name))return;if(phase.includes('devices-only')&&!['device-parameter-boundaries','all-eq-filter-signals'].includes(name))return;if(phase.includes('precision-only')&&name!=='short-clip-precision')return;if(phase.includes('profile')&&name!=='retained-resources')return;if(phase.includes('master-layout-only')&&name!=='mobile-master-device-layout')return;try{const result=await fn();evidence.checks.push({name,result});console.log(JSON.stringify({passed:name}))}catch(error){evidence.failures.push({name,error:error.stack});console.error(name,error.message);await page.screenshot({path:join(directory,`failure-${name}.png`)}).catch(()=>{});for(const dialog of await page.locator('.action-confirm[open],.preset-library[open],.track-action-dialog[open]').all())await dialog.press('Escape').catch(()=>{});await page.setViewportSize({width:1280,height:900})}};
 const cdp=await page.context().newCDPSession(page);
 try{
  await page.addInitScript(()=>{
   const Native=ResizeObserver,counts=new WeakMap();globalThis.__resize={created:0,observed:0,disconnected:0};
   globalThis.ResizeObserver=class extends Native{
    constructor(callback){super(callback);counts.set(this,new Set());__resize.created++}
    observe(target,...options){const set=counts.get(this);if(!set.has(target)){set.add(target);__resize.observed++}return super.observe(target,...options)}
    unobserve(target){if(counts.get(this).delete(target))__resize.observed--;return super.unobserve(target)}
    disconnect(){__resize.observed-=counts.get(this).size;counts.get(this).clear();__resize.disconnected++;return super.disconnect()}
   };
  });
  await page.reload();await ready();
  await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
  await navigate('arrange');await page.locator('#stop').click();
  evidence.finishedCaptureListeners=await page.evaluate(async()=>{const {performanceInputEvents}=await import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/performance-input-events.js`);return performanceInputEvents.listeners.size});check(evidence.finishedCaptureListeners===0,'Completed Loop captures retained performance subscriptions');
  const baseline=await read(),audio=baseline.tracks.find(track=>track.name.startsWith('Audio Sample'));
  await attempt('range-history-cancel',async()=>{
   await page.setViewportSize({width:1280,height:900});
   const original=(await read()).masterRange;
   const end=page.locator('[data-range-edge="end"]');await end.focus();await end.press('ArrowLeft');
   const firstEdit=(await read()).masterRange;await end.press('ArrowLeft');const changed=(await read()).masterRange;check(changed.startBeat===firstEdit.startBeat&&Math.abs(changed.endBeat-firstEdit.endBeat+.25)<1e-8,'Repeated keyboard trim changed the opposite boundary');check(await end.evaluate(e=>e===document.activeElement),'Range handle lost keyboard focus');check(changed&&JSON.stringify(changed)!==JSON.stringify(original),'Keyboard range did not change');
   await page.locator('#undoArrangement').click();check(JSON.stringify((await read()).masterRange)===JSON.stringify(firstEdit),'Range second-key Undo failed');await page.locator('#undoArrangement').click();check(JSON.stringify((await read()).masterRange)===JSON.stringify(original),'Range Undo failed');
   await page.locator('#redoArrangement').click();await page.locator('#redoArrangement').click();check(JSON.stringify((await read()).masterRange)===JSON.stringify(changed),'Range Redo failed');
   const handle=page.locator('[data-range-edge="end"]');await handle.scrollIntoViewIfNeeded();const box=await handle.boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2-30,box.y+box.height/2,{steps:4});
   await handle.evaluate(el=>el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true})));await page.mouse.up();
   check(JSON.stringify((await read()).masterRange)===JSON.stringify(changed),'Range cancellation changed persisted state');
   evidence.ranges.push({keyboard:true,undo:true,redo:true,pointerCancel:true});
  });
  await attempt('short-clip-precision',async()=>{
   const project=await read(),owner=project.tracks.find(t=>t.id===audio.id),original=owner.clips.find(c=>!c.loopStudio),id=original.id;
   const beatsOf=clip=>(clip.loop&&Number.isFinite(clip.duration)?clip.duration:(clip.end-clip.start)/(clip.rate||1))*project.bpm/60;
   const start=original.bar*4,duration=beatsOf(original),end=start+duration;
   const results=[];
   for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390],[1280,900],[1920,1080]]){
    await page.setViewportSize({width,height});if(await page.locator('.mobile-orientation-prompt[open]').count())await page.locator('.mobile-orientation-prompt[open]').getByRole('button',{name:'Continue Editing',exact:true}).click();
    const select=async()=>{const clip=page.locator(`[data-clip="${id}"]`);await clip.scrollIntoViewIfNeeded();await clip.evaluate(e=>e.closest('.arrangement').scrollLeft=Math.max(0,e.offsetLeft-12));const box=await clip.boundingBox();await clip.click({position:{x:Math.min(20,box.width/2),y:Math.min(30,box.height/2)}})};
    await select();const finish=page.locator('[data-clip-boundary="end"]');await finish.fill(String(start+.0625));await finish.press('Tab');
    let clip=(await read()).tracks.find(t=>t.id===audio.id).clips.find(c=>c.id===id);let beats=beatsOf(clip);check(Math.abs(beats-.0625)<1e-8&&clip.bar*4===start,'1/64 trim changed musical boundary');
    const widthPx=await page.locator(`[data-clip="${id}"]`).evaluate(e=>e.getBoundingClientRect().width);await page.screenshot({path:join(directory,`clip-precision-${width}.png`)});
    await page.locator('#undoArrangement').click();await select();const begin=page.locator('[data-clip-boundary="start"]');await begin.fill(String(end-.125));await begin.press('Tab');
    clip=(await read()).tracks.find(t=>t.id===audio.id).clips.find(c=>c.id===id);beats=beatsOf(clip);check(Math.abs(beats-.125)<1e-8&&Math.abs(clip.bar*4+beats-end)<1e-8,'1/32 trim moved opposite boundary');
    await page.locator('#undoArrangement').click();results.push({width,height,duration64:.0625,duration32:beats,minimumPresentationWidth:widthPx});
   }
   await page.setViewportSize({width:1280,height:900});return results;
  });
  await attempt('track-dialog-focus-and-continuity',async()=>{
   await page.setViewportSize({width:1280,height:900});
   await page.locator('#play').click();
   await page.locator(`[data-track-menu="${audio.id}"]`).click();await page.getByRole('button',{name:'Delete track…',exact:true}).click();
   check(await page.locator('[data-action-cancel]').evaluate(e=>e===document.activeElement),'Cancel lacks initial focus');
   const before=await page.locator('#clock').innerText();await page.waitForTimeout(800);const after=await page.locator('#clock').innerText();check(before!==after,'Playback clock stalled in confirmation');
   if(axePath){await page.addScriptTag({path:axePath});const result=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});check(!result.length,JSON.stringify(result));evidence.dialogAxe=result}
   await page.locator('.action-confirm').press('Escape');await page.locator('.action-confirm').waitFor({state:'detached'});
   check((await read()).tracks.some(t=>t.id===audio.id),'Escape removed track');
   check(await page.locator(`[data-track-menu="${audio.id}"]`).evaluate(e=>e===document.activeElement),'Focus did not return');
   await page.locator('#stop').click();return{before,after};
  });
  await attempt('all-eq-bands-and-types',async()=>{
   await page.locator(`[data-track-menu="${audio.id}"]`).click();await page.getByRole('button',{name:'Track effects',exact:true}).click();
   await page.locator('#addTrackEffect').selectOption('eq');
   const card=page.locator('[data-device-type="eq"]').last();
   for(const key of ['lowCut','band-0','band-1','band-2','band-3','highCut']){
    await card.locator('.eq-selection select').selectOption(key);
    const type=card.locator('[data-eq-type]');const values=await type.locator('option').evaluateAll(options=>options.map(o=>o.value));
    for(const value of values){if(!await type.isDisabled())await type.selectOption(value);const frequency=card.locator('[data-eq-value="frequency"]');await frequency.focus();await frequency.press('Home');await frequency.press('ArrowUp');check(Number(await frequency.inputValue())>=20,'Invalid frequency');evidence.eq.push({key,type:value,frequency:await frequency.inputValue()})}
    const enabled=card.locator('[data-eq-enabled]');await enabled.uncheck();check(!await enabled.isChecked(),'EQ disable failed');await enabled.check();await card.locator('[data-eq-reset]').click();
   }
   for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390],[1280,900],[1920,1080]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(100);
    if(await page.locator('#toggleDevices').getAttribute('aria-expanded')!=='true'){await page.locator('.arrangement-view-menu>summary').click();await page.locator('#toggleDevices').click();await page.locator('.arrangement-view-menu>summary').click()}
    await card.locator('.eq-selection select').selectOption('band-1');
    const node=card.locator('[data-eq-node="band-1"]');await node.focus();await node.press('ArrowRight');
    const geometry=await node.evaluate(e=>({x:Number(e.getAttribute('cx')),y:Number(e.getAttribute('cy')),viewBox:e.closest('svg').getAttribute('viewBox')}));check(Number.isFinite(geometry.x)&&Number.isFinite(geometry.y),'Nonfinite EQ geometry');
    await page.screenshot({path:join(directory,`eq-${width}.png`)});evidence.eq.push({width,height,geometry});
   }
   await page.setViewportSize({width:1280,height:900});
  });
  await attempt('mobile-master-device-layout',async()=>{
   const rows=[];await navigate('master');await page.locator('#masterMode').selectOption('advanced');
   for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(100);if(await page.locator('.mobile-orientation-prompt[open]').isVisible())await page.locator('.mobile-orientation-prompt[open]').getByRole('button',{name:'Continue Editing',exact:true}).click();
    const choice=page.locator('.master-device-choice'),stages=await choice.locator('option').evaluateAll(options=>options.map(option=>option.value));
    for(const stage of stages){
     await choice.selectOption(stage);const device=page.locator(`[data-master-stage="${stage}"]`);
     const bounds=await device.evaluate(element=>{const rect=element.getBoundingClientRect();return{left:rect.left,right:rect.right,width:rect.width,clientWidth:element.clientWidth,scrollWidth:element.scrollWidth,controls:[...element.querySelectorAll('input,select,button')].map(control=>{const r=control.getBoundingClientRect();return{name:control.getAttribute('aria-label')||control.textContent,left:r.left,right:r.right,width:r.width,height:r.height}}).filter(r=>r.width&&r.height)}});
     check(bounds.left>=-1&&bounds.right<=width+1&&bounds.scrollWidth<=bounds.clientWidth+1,`Master ${stage} clipped at ${width}: ${JSON.stringify(bounds)}`);
     check(bounds.controls.every(control=>control.left>=-1&&control.right<=width+1),`Master ${stage} controls clipped at ${width}`);rows.push({width,height,stage,bounds});
    }
    await choice.selectOption('eq');const eq=page.locator('[data-master-stage="eq"]');await eq.locator('.eq-selection select').selectOption('band-1');await eq.locator('[data-eq-reset]').click();await eq.locator('.eq-plot').scrollIntoViewIfNeeded();
    await page.screenshot({path:join(directory,`mobile-master-eq-visible-${width}.png`)});await page.screenshot({path:join(directory,`mobile-master-eq-${width}.png`),fullPage:true});
   }
   await page.setViewportSize({width:1280,height:900});await navigate('arrange');return rows;
  });
  await attempt('signal-dsp',async()=>{
   const result=await page.evaluate(async()=>{const m=await import('/tests/eq-audio-acceptance.js');return{offline:await m.runEqAudioAcceptance(),trackLive:await m.runEqLiveAcceptance(),masterLive:await m.runMasterEqLiveAcceptance()}});return result;
  });
  await attempt('user-preset-lifecycle',async()=>{
   await page.setViewportSize({width:1280,height:900});await navigate('master');
   page.once('dialog',dialog=>dialog.accept('QA044 User'));await page.locator('#saveMasterPreset').click();
   const settings=JSON.stringify((await read()).mastering);
   await page.locator('[data-manage-presets="master"]').click();
   const manager=page.locator('.preset-library');await manager.locator('[data-preset-library-name]').fill('QA044 Renamed');await manager.locator('[data-preset-library-action="rename"]').click();
   await manager.locator('[data-preset-library-name]').fill('QA044 Copy');await manager.locator('[data-preset-library-action="duplicate"]').click();
   await manager.locator('[data-preset-library-action="remove"]').click();await page.locator('[data-action-cancel]').click();await page.locator('.action-confirm').waitFor({state:'detached'});check(await manager.locator('option').count()===2,'Cancel removed a preset');
   await manager.locator('[data-preset-library-action="remove"]').click();await page.locator('[data-action-accept]').click();await page.locator('.action-confirm').waitFor({state:'detached'});check(await manager.locator('option').count()===1,'Remove failed');
   await manager.getByRole('button',{name:'Undo',exact:true}).click();check(await manager.locator('option').count()===2,'Preset Undo failed');await manager.getByRole('button',{name:'Redo',exact:true}).click();check(await manager.locator('option').count()===1,'Preset Redo failed');
   for(const [width,height]of [[1280,900],[390,844],[844,390]]){await page.setViewportSize({width,height});await page.screenshot({path:join(directory,`presets-${width}.png`)})}
   await manager.getByRole('button',{name:'Done',exact:true}).click();await manager.waitFor({state:'detached'});await page.waitForFunction(()=>document.querySelector('[data-manage-presets="master"]')===document.activeElement);check(await page.locator('[data-manage-presets="master"]').evaluate(e=>e===document.activeElement),'Preset dialog did not return focus');check(JSON.stringify((await read()).mastering)===settings,'Preset library management changed applied DSP');
   await page.setViewportSize({width:1280,height:900});await navigate('arrange');return{rename:true,duplicate:true,cancel:true,remove:true,undo:true,redo:true,appliedSettingsPreserved:true};
  });
  await attempt('editor-remount-listeners',async()=>{
   const counts=[];
   for(let cycle=0;cycle<6;cycle++)for(const type of ['sampler','drumRack']){
    await page.setViewportSize({width:1280,height:900});await navigate('arrange');const project=await read(),track=project.tracks.find(t=>t[type]),clip=track.clips.find(c=>c.kind==='instrument'&&!c.loopStudio);
    await page.locator(`[data-clip="${clip.id}"]`).press('Enter');
    const target=await cdp.send('Runtime.evaluate',{expression:'document.querySelector("#main")'});const listeners=await cdp.send('DOMDebugger.getEventListeners',{objectId:target.result.objectId});counts.push({cycle,type,sharedKeydown:listeners.listeners.filter(e=>e.type==='keydown'&&e.useCapture).length,editorKeydown:listeners.listeners.filter(e=>e.type==='keydown'&&!e.useCapture).length,sharedKeyup:listeners.listeners.filter(e=>e.type==='keyup'&&e.useCapture).length,sharedWheel:listeners.listeners.filter(e=>e.type==='wheel'&&e.useCapture).length});await cdp.send('Runtime.releaseObject',{objectId:target.result.objectId});
    check(counts.at(-1).sharedKeydown===1&&counts.at(-1).editorKeydown===1&&counts.at(-1).sharedKeyup===1&&counts.at(-1).sharedWheel===1,`${type} remount duplicated or lost shared/editor handlers`);
   }
   await navigate('arrange');const target=await cdp.send('Runtime.evaluate',{expression:'document.querySelector("#main")'});const listeners=await cdp.send('DOMDebugger.getEventListeners',{objectId:target.result.objectId});check(listeners.listeners.filter(e=>e.type==='keydown'&&e.useCapture).length===1&&!listeners.listeners.some(e=>e.type==='keydown'&&!e.useCapture||['ehs-select-pad','performancefocusclose'].includes(e.type)),'Editor handlers retained or shared history missing on Arrangement');await cdp.send('Runtime.releaseObject',{objectId:target.result.objectId});return counts;
  });
  await attempt('device-parameter-boundaries',()=>page.evaluate(()=>import('/tests/device-parameter-browser.js').then(m=>m.runDeviceParameterBoundaries())));
  await attempt('all-eq-filter-signals',()=>page.evaluate(()=>import('/tests/device-parameter-browser.js').then(m=>m.runAllEqFilterSignals())));
  await attempt('retained-resources',async()=>{
   await page.setViewportSize({width:1280,height:900});
   await navigate('arrange');
   const sample=async batch=>{
    await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(100);await cdp.send('HeapProfiler.collectGarbage');const memory=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters');
    const owned=await page.evaluate(async()=>{const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,{editorSession}=await import(base+'editor-session.js');return{resize:{...__resize},sessionMaps:[...editorSession.maps].map(m=>m.size)}});
    const listeners={};for(const expression of ['document','window']){const result=await cdp.send('Runtime.evaluate',{expression});const list=await cdp.send('DOMDebugger.getEventListeners',{objectId:result.result.objectId});listeners[expression]=list.listeners.map(e=>({type:e.type,line:e.lineNumber,script:e.scriptId}));await cdp.send('Runtime.releaseObject',{objectId:result.result.objectId})}
    evidence.resources.push({batch,memory,dom,owned,listeners,connectedNodes:await page.locator('*').count()});
   };
   const times=[];
   for(let batch=0;batch<5;batch++){
    for(let cycle=0;cycle<5;cycle++)for(const view of ['loop','sample','recording','master','export','arrange']){const start=performance.now();await navigate(view);times.push({view,batch,ms:performance.now()-start})}
    await sample(batch);
   }
   const final=evidence.resources.at(-1),warm=evidence.resources[1];
   if(phase.includes('profile')){let chunks=[];const receive=({chunk})=>chunks.push(chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',receive);await cdp.send('HeapProfiler.takeHeapSnapshot');cdp.off('HeapProfiler.addHeapSnapshotChunk',receive);await writeFile(join(directory,'retained.heapsnapshot'),chunks.join(''));chunks=[]}

   check(final.dom.nodes<=warm.dom.nodes+10&&final.dom.jsEventListeners<=warm.dom.jsEventListeners+2,'Detached DOM or listeners grow after warm-up');
   check(final.owned.resize.observed<=warm.owned.resize.observed+2,'ResizeObserver target count grows across navigation');
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   const throttled=[];try{for(const view of ['loop','sample','recording','master','export','arrange']){const start=performance.now();await navigate(view);throttled.push({view,ms:performance.now()-start})}}finally{await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})}
   return{times,throttled,method:'Isolated Edge; 150 actual workspace clicks, five forced-GC samples; host wall time includes automation. 4x CPU throttle is not mobile hardware.'};
  });
  await attempt('object-create-remove-and-project-replacement',async()=>{
   await page.setViewportSize({width:1280,height:900});await navigate('arrange');
   const counts=[];
   for(let cycle=0;cycle<6;cycle++){
    await page.locator('#addTrack').click();await page.locator('#trackName').fill(`Resource track ${cycle}`);await page.locator('#trackSetup button[type=submit]').click();
    const track=(await read()).tracks.at(-1);
    await page.locator(`[data-track-menu="${track.id}"]`).click();await page.getByRole('button',{name:'Track effects',exact:true}).click();await page.locator('#addTrackEffect').selectOption('utility');
    await page.locator('[data-device-type="utility"]').last().locator('[data-effect-remove]').click();
    await page.locator(`[data-track-menu="${track.id}"]`).click();await page.getByRole('button',{name:'Delete track…',exact:true}).click();await page.locator('[data-action-accept]').click();await page.locator('.action-confirm').waitFor({state:'detached'});
    check(!(await read()).tracks.some(t=>t.id===track.id),'Created track retained after deletion');
    await cdp.send('HeapProfiler.collectGarbage');counts.push({cycle,dom:await cdp.send('Memory.getDOMCounters'),heap:await cdp.send('Runtime.getHeapUsage')});
   }
   await page.setViewportSize({width:390,height:844});
   const accept=dialog=>dialog.accept();page.on('dialog',accept);
   try{for(let cycle=0;cycle<3;cycle++){
    if(!await page.locator('.project-menu').evaluate(e=>e.open))await page.locator('.project-menu>summary').click();await page.locator('#newProject').click();
    if(await page.locator('#newProjectDialog').isVisible())await page.locator('#discardAndNew').click();
    check((await read()).tracks.length===0,'New Project retained old tracks');
    const maps=await page.evaluate(async()=>{const {editorSession}=await import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/editor-session.js`);return[...editorSession.maps].map(m=>m.size)});check(maps.every(size=>size===0),'Project replacement retained editor state');
   }}finally{page.off('dialog',accept)}
   return{counts,projectReplacements:3,cachesCleared:true};
  });

 }finally{await cdp.detach();await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
 if(evidence.failures.length)throw Error(`Engineering failures: ${evidence.failures.map(f=>f.name).join(', ')}`);
}
