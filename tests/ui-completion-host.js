import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {measureWorkspaceUi} from './ui-performance-host.js';

export async function runUiAudit(page,{phase,root,identity,axePath}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,phase,deletions:[],failures:[],performance:[]};let resetProject=null;
 const check=(condition,message)=>{if(!condition)throw Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const navigate=view=>page.evaluate(view=>document.querySelector(`[data-view="${view}"]`).click(),view);
 const cdp=await page.context().newCDPSession(page);
 const tap=async(locator,{hold=0}={})=>{
  await locator.scrollIntoViewIfNeeded();
  await locator.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const rect=await locator.boundingBox();check(rect&&rect.width>0&&rect.height>0,'Missing touch target');
  const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
  const hit=await locator.evaluate((el,p)=>({ok:el.contains(document.elementFromPoint(p.x,p.y)),target:el.outerHTML.slice(0,180),blocker:document.elementFromPoint(p.x,p.y)?.outerHTML.slice(0,180),point:p}),point);check(hit.ok,`Touch target intercepted: ${JSON.stringify(hit)}`);
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});
  if(hold)await page.waitForTimeout(hold);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 const attempt=async(name,fn)=>{try{await fn();console.log(JSON.stringify({passed:name}))}catch(error){evidence.failures.push({name,error:error.message});await page.screenshot({path:join(directory,`failure-${name}.png`)}).catch(()=>{});console.error(name,error.message);if(resetProject){await page.evaluate(project=>localStorage.setItem('pulse-project',JSON.stringify(project)),resetProject);await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'))}}};
 try{
 if(phase==='completion-menu'){
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(1000);
  await page.evaluate(()=>{globalThis.__trackGestureTrace=[];for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','pointerleave','contextmenu','click'])document.addEventListener(name,event=>__trackGestureTrace.push({name,target:event.target.className,time:performance.now(),pointerType:event.pointerType}),true)});
  await tap(page.locator('.track-label[data-track="0"] .track-select'),{hold:650});await page.waitForTimeout(500);
  evidence.gestureTrace=await page.evaluate(()=>__trackGestureTrace);evidence.longPressOpen=await page.locator('.track-action-dialog').count();console.log(JSON.stringify({trace:evidence.gestureTrace,longPressOpen:evidence.longPressOpen}));return;
 }
 await page.evaluate(()=>{globalThis.__ehsUiNativeConfirm=window.confirm});
 evidence.project=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
 await page.evaluate(()=>{window.confirm=globalThis.__ehsUiNativeConfirm});
 await page.evaluate(()=>{document.querySelector('#stop').click();document.querySelector('[data-view="arrange"]').click()});
 await page.setViewportSize({width:390,height:844});
 evidence.deletion=await page.locator('.track-label[data-track="0"]').evaluate(label=>({text:label.innerText,deleteVisible:!!label.querySelector('[data-remove]')?.getClientRects().length,menuVisible:!!label.querySelector('[data-track-menu]')?.getClientRects().length}));
 await page.screenshot({path:join(directory,'arrangement-mobile.png'),fullPage:true});
 if(phase==='completion-capture-evidence'){
  evidence.visibleDeletion=[];const baseline=await read(),audio=baseline.tracks.find(track=>!track.sampler&&!track.drumRack);
  for(const [width,height]of [[320,740],[1280,900]]){
   await page.setViewportSize({width,height});await navigate('arrange');const click=width<=850?tap:locator=>locator.click();
   await click(page.locator(`[data-track-menu="${audio.id}"]`));await page.screenshot({path:join(directory,`delete-menu-${width}.png`)});
   await click(page.locator('.track-action-dialog').getByRole('button',{name:'Delete track…',exact:true}));await click(page.locator('[data-action-accept]'));await page.locator('.action-confirm').waitFor({state:'detached'});
   check(!(await read()).tracks.some(track=>track.id===audio.id),'Deleted audio track still exists');await page.screenshot({path:join(directory,`deleted-${width}.png`)});
   await click(page.locator('#undoArrangement'));check((await read()).tracks.some(track=>track.id===audio.id),'Audio deletion Undo failed');evidence.visibleDeletion.push({width,deleted:true,undo:true});
  }
  evidence.safetyDock=[];
  for(const [width,height]of [[320,740],[844,390]]){
   await page.setViewportSize({width,height});await navigate('loop');
   const row=page.locator('.loop-card-microphone').first(),id=await row.getAttribute('data-loop-track'),before=JSON.stringify((await read()).tracks.find(track=>track.id===id).clips);
   await page.locator('[data-loop-count-in]').selectOption('0');await row.locator('[data-loop-capture-mode]').selectOption('user');
   await tap(row.locator('[data-loop-mic-record]'));await page.locator('.loop-safety-dock:not([hidden])').waitFor({state:'visible'});
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(100);
   const dock=page.locator('.loop-safety-dock');
   for(const name of ['Finish','Emergency Stop','Cancel'])check(await dock.getByRole('button',{name,exact:true}).evaluate(el=>{const r=el.getBoundingClientRect();return !el.disabled&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),`Safety ${name} is covered`);
   await page.screenshot({path:join(directory,`active-capture-scrolled-${width}.png`)});
   const confirmation=page.waitForEvent('dialog'),action=tap(dock.getByRole('button',{name:'Cancel',exact:true}));await(await confirmation).accept();await action;
   await page.waitForFunction(()=>document.querySelector('.loop-safety-dock')?.hidden!==false);
   check(JSON.stringify((await read()).tracks.find(track=>track.id===id).clips)===before,'Dock Cancel changed prior takes');evidence.safetyDock.push({width,height,finishHit:true,emergencyHit:true,cancelHit:true,priorTakesPreserved:true});
  }
  return;
 }
 if(phase==='completion-before')return;
 if(phase.includes('benchmark')){evidence.performance=await measureWorkspaceUi(page);return}
 // Add real supported effect state and shared sidechain/backing references to the performed fixture.
 await page.evaluate(async()=>{
  const project=JSON.parse(localStorage.getItem('pulse-project'));
  for(const track of project.tracks){track.fx||={};track.fx.effects||=[]}
  const {createTrackEffect}=await import(new URL('./audio.js',document.querySelector('script[type=module]').src));
  const source=project.tracks.find(track=>track.clips.some(clip=>clip.asset));
  const compressor=createTrackEffect('compressor');compressor.params.sidechain={...compressor.params.sidechain,enabled:true,sourceTrackId:source.id};
  project.tracks.find(track=>track.sampler).fx={effects:[compressor]};
  project.loopStudio.backing={mode:'whole',startBar:0,endBar:4,repeat:true,level:.4,trackIds:project.tracks.map(track=>track.id)};
  localStorage.setItem('pulse-project',JSON.stringify(project));
 });
 await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 const original=await read();
 resetProject=original;
 evidence.original=original;
 const signature=project=>JSON.stringify({tracks:project.tracks,loopStudio:project.loopStudio,masterFx:project.masterFx});
 const beforeSignature=signature(original);
 for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[844,390],[1280,900]]){
  await attempt(`deletion-${width}`,async()=>{
   await page.setViewportSize({width,height});await page.waitForTimeout(150);await navigate('arrange');
   const mobile=width<=850;
   const click=mobile?tap:locator=>locator.click();
   for(const track of original.tracks){
    const trigger=page.locator(`[data-track-menu="${track.id}"]`);
    await click(trigger);
    check((await page.locator('.track-action-dialog h2').textContent())===track.name,'Wrong menu track');
    if(track.id===original.tracks[0].id)await page.screenshot({path:join(directory,`track-menu-${width}.png`)});
    await click(page.locator('.track-action-dialog').getByRole('button',{name:'Delete track…',exact:true}));
    check((await page.locator('.action-confirm').innerText()).includes(track.name),'Confirmation has wrong identity');
    await click(page.locator('[data-action-cancel]'));await page.locator('.action-confirm').waitFor({state:'detached'});check(signature(await read())===beforeSignature,'Cancel changed project');
    await click(trigger);await click(page.locator('.track-action-dialog').getByRole('button',{name:'Delete track…',exact:true}));
    await click(page.locator('[data-action-accept]'));await page.locator('.action-confirm').waitFor({state:'detached'});
    const removed=await read();check(removed.tracks.length===original.tracks.length-1&&!removed.tracks.some(item=>item.id===track.id),'Delete removed wrong track');
    check(!removed.loopStudio.layers.some(layer=>layer.trackId===track.id)&&!removed.loopStudio.backing.trackIds.includes(track.id),'Stale Loop/backing references');
    for(const other of removed.tracks)check(!(other.fx?.effects||[]).some(effect=>effect.params?.sidechain?.sourceTrackId===track.id),'Stale sidechain source');
    await click(page.locator('#undoArrangement'));check(signature(await read())===beforeSignature,'Undo did not restore full track state');
    await click(page.locator('#redoArrangement'));check(!(await read()).tracks.some(item=>item.id===track.id),'Redo did not remove same track');
    await click(page.locator('#undoArrangement'));const restored=await read();if(signature(restored)!==beforeSignature)evidence.unexpectedRestore=restored;check(signature(restored)===beforeSignature,'Second Undo lost data');
    evidence.deletions.push({width,height,name:track.name,cancel:true,delete:true,undo:true,redo:true,restored:true});
   }
   check(await page.locator('.master-track-label [data-track-menu],.master-track-label [data-remove]').count()===0,'Master has deletion action');
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document overflow');
   await page.screenshot({path:join(directory,`restored-${width}.png`)});
  });
 }
 await attempt('empty-track',async()=>{
  await page.setViewportSize({width:390,height:844});await navigate('arrange');
  await tap(page.locator('#addTrack'));await page.locator('#trackName').fill('Empty deletion QA');await page.locator('#trackType').selectOption('audio');await tap(page.locator('#trackSetup button[type=submit]'));
  const track=(await read()).tracks.at(-1);await tap(page.locator(`[data-track-menu="${track.id}"]`));
  await tap(page.locator('.track-action-dialog').getByRole('button',{name:'Delete track…',exact:true}));await tap(page.locator('[data-action-accept]'));await page.locator('.action-confirm').waitFor({state:'detached'});
  check(!(await read()).tracks.some(item=>item.id===track.id),'Empty track survived');await tap(page.locator('#undoArrangement'));check((await read()).tracks.at(-1).id===track.id,'Empty Undo failed');
  await tap(page.locator('#redoArrangement'));check(signature(await read())===beforeSignature,'Empty deletion changed existing tracks');
 });
 await attempt('menu-interactions',async()=>{
  const id=original.tracks[0].id;const trigger=page.locator(`[data-track-menu="${id}"]`);
  await tap(trigger);await page.locator('.track-action-dialog').press('Escape');check(await trigger.evaluate(el=>document.activeElement===el),'Escape focus did not return');
  await trigger.press('Shift+F10');check(await page.locator('.track-action-dialog').isVisible(),'Keyboard context menu missing');await page.locator('.track-action-dialog').press('Escape');
  await tap(page.locator('.track-label[data-track="0"] .track-select'),{hold:650});await page.locator('.track-action-dialog').waitFor({state:'visible',timeout:2000});await tap(page.locator('.track-action-dialog').getByRole('button',{name:'Cancel',exact:true}));
  await tap(trigger);await tap(page.locator('.track-action-dialog').getByRole('button',{name:'Open Mixer',exact:true}));check(await page.locator('.right-mixer.mobile-expanded-editor').isVisible(),'Selected Mixer not opened');await tap(page.locator('.mobile-editor-exit'));
  await page.setViewportSize({width:1280,height:900});await trigger.click({button:'right'});check(await page.locator('.track-action-dialog').isVisible(),'Desktop context missing');await page.locator('.track-action-dialog').press('Escape');
 });
 await attempt('playback-delete',async()=>{
  await navigate('arrange');await page.locator('#play').click();await page.waitForTimeout(250);
  const track=original.tracks.find(track=>!track.sampler&&!track.drumRack);await page.locator(`[data-track-menu="${track.id}"]`).click();
  await page.locator('.track-action-dialog').getByRole('button',{name:'Delete track…',exact:true}).click();await page.locator('[data-action-accept]').click();await page.locator('.action-confirm').waitFor({state:'detached'});
  check(await page.locator('#play').getAttribute('aria-label')==='Pause Arrangement','Deletion interrupted ordinary playback');
  await page.locator('#undoArrangement').click();await page.locator('#stop').click();check(signature(await read())===beforeSignature,'Playback deletion Undo lost state');
 });
 await attempt('reload-ehs',async()=>{
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));check(signature(await read())===beforeSignature,'Reload changed restored track state');
  const pcm=await page.evaluate(()=>import('/tests/workspace-portable-browser.js').then(m=>m.inspectWorkspacePcm()));
  await page.locator('.project-menu>summary').click();const downloaded=page.waitForEvent('download');await page.locator('#saveEhs').click();
  const download=await downloaded,stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const bytes=Buffer.concat(chunks);
  await page.locator('.project-menu>summary').click();const chooser=page.waitForEvent('filechooser');await page.locator('#openEhs').click();
  page.once('dialog',dialog=>dialog.accept());await(await chooser).setFiles({name:'track-deletion-roundtrip.ehs',mimeType:'application/zip',buffer:bytes});
  await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.includes('Portable project opened'));
  check(signature(await read())===beforeSignature,'EHS changed restored track state');
  evidence.pcm=await page.evaluate(reference=>import('/tests/workspace-portable-browser.js').then(m=>m.inspectWorkspacePcm(reference)),pcm);
 });
 await attempt('all-track-effects',async()=>{
  await page.setViewportSize({width:1280,height:900});await navigate('arrange');
  await page.locator(`[data-track-menu="${original.tracks[0].id}"]`).click();await page.locator('.track-action-dialog').getByRole('button',{name:'Track effects',exact:true}).click();
  evidence.effects=[];
  for(const type of ['eq','compressor','delay','reverb','saturation','utility','limiter']){
   await page.locator('#addTrackEffect').selectOption(type);
   const card=page.locator(`[data-device-type="${type}"]`).last(),id=await card.getAttribute('data-device-id');
   const enabled=card.locator('[data-effect-enabled]');await enabled.uncheck();check(await card.locator('.device-status').textContent()==='Bypassed',`${type} bypass failed`);await enabled.check();
   const fold=card.locator('.device-fold');await fold.click();check(await card.locator('.device-body').isHidden(),`${type} fold failed`);await fold.click();
   const ranges=card.locator('[data-effect-param][type=range]');let scalar;
   if(type!=='eq'){
    scalar=[];
    for(let i=0;i<await ranges.count();i++){
     const range=ranges.nth(i),number=range.locator('..').locator('.parameter-number');
     const defaultValue=Number(await range.inputValue()),min=await range.getAttribute('min'),max=await range.getAttribute('max');
     await number.fill(min);await number.press('Tab');check(Number(await range.inputValue())===Number(min),`${type} minimum synchronization failed`);
     await number.fill(max);await number.press('Tab');check(Number(await range.inputValue())===Number(max),`${type} maximum synchronization failed`);
     await range.focus();await range.press('Home');await range.press('ArrowUp');scalar.push({min,max,keyboardValue:await range.inputValue(),parameter:await range.getAttribute('data-param')});
     await range.dblclick();check(Number(await range.inputValue())===defaultValue,`${type} reset failed`);
     const stored=(await read()).tracks.flatMap(track=>track.fx?.effects||[]).find(effect=>effect.id===id),key=await range.getAttribute('data-param'),scale=Number(await range.getAttribute('data-scale')||1);check(Math.abs(Number(stored.params[key])*scale-defaultValue)<1e-8,`${type} reset did not reach project state`);
    }
   }else check(await card.locator('.graphical-eq').count()===1,'EQ graph missing');
   await card.locator('[data-effect-up]').click();check(await page.locator(`[data-device-id="${id}"]`).count()===1,`${type} reorder lost identity`);
   evidence.effects.push({type,id,bypass:true,fold:true,reorder:true,scalar,controls:await ranges.count()});
   await page.locator(`[data-device-id="${id}"] [data-effect-remove]`).click();
   check(await page.locator(`[data-device-id="${id}"]`).count()===0,`${type} removal failed`);
  }
 });
 await attempt('performance-instruments',async()=>{
  const baseline=await read(),rack=baseline.tracks.find(track=>track.drumRack),seed=rack.drumRack.pads.find(pad=>pad.asset);
  rack.drumRack.pads=Array.from({length:32},(_,i)=>({...seed,id:`bank-pad-${i}`,note:36+i,name:`Bank pad ${i+1}`}));rack.drumRack.visibleCount=32;
  await page.evaluate(project=>localStorage.setItem('pulse-project',JSON.stringify(project)),baseline);await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  evidence.performanceInstruments=[];
  for(const [type,view]of [['sampler','keys'],['drumRack','rack']]){
   await page.setViewportSize({width:390,height:844});await navigate('arrange');
   await page.evaluate(type=>{const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track[type]),clip=track.clips.find(clip=>clip.kind==='instrument'&&!clip.loopStudio);document.querySelector(`[data-clip="${clip.id}"]`).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},type);
   await page.locator('.performance-mode-launch').click();if(await page.locator('.mobile-orientation-prompt[open]').count())await page.locator('[data-orientation-continue]').click();
   if(view==='keys')for(const count of [1,2,3,4]){await page.locator('[data-octaves]').selectOption(String(count));check(await page.locator('.performance-key').count()===count*12,'Wrong octave geometry')}
   if(view==='rack'){
    check(await page.locator('.performance-pad').count()===16,'First bank missing pads');check(await page.locator('.performance-pad').first().getAttribute('data-pad-id')==='bank-pad-0','First bank map wrong');
    await page.locator('[data-bank-next]').click();check(await page.locator('.performance-pad').first().getAttribute('data-pad-id')==='bank-pad-16','Second bank map wrong');check(await page.locator('.performance-pad').last().getAttribute('data-pad-id')==='bank-pad-31','Last pad missing');
    await page.screenshot({path:join(directory,'drum-bank-2.png')});
   }
   const selector=view==='keys'?'.performance-key.white':'.performance-pad',points=[];
   if(view==='keys')await page.locator('[data-octaves]').selectOption('1');
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   for(const i of [0,2]){const target=page.locator(selector).nth(i),box=await target.boundingBox(),point={x:box.x+box.width/2,y:box.y+box.height*.7,id:i+1};check(await target.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x,p.y)),point),`${view} performance key intercepted at ${JSON.stringify(point)}`);points.push(point)}
   await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await page.waitForTimeout(100);
   await page.waitForFunction(()=>__ehsAudioAnalyzers?.some(item=>item.context instanceof AudioContext&&item.context.state==='running'));
   const peak=await page.evaluate(()=>{const tap=[...__ehsAudioAnalyzers].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running');const data=new Float32Array(tap.analyser.fftSize);tap.analyser.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))});check(peak>.001,`${view} multitouch silent`);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await page.waitForTimeout(400);
   check(await page.locator('.performance-pad-active,.performance-key-active').count()===0,`${view} cancel left active controls`);
   if(view==='keys'){
    await page.locator('[data-sustain]').click();await tap(page.locator(selector).first());check(await page.locator('.performance-key-active').count()>0,'Sustain did not hold');
    await page.locator('[data-octaves]').selectOption('1');check(await page.locator('.performance-key-active').count()===0,'Range change left sustained notes');
   }else{await page.locator('[data-bank-previous]').click();check(await page.locator('.performance-pad').first().getAttribute('data-pad-id')==='bank-pad-0','Previous bank map wrong')}
   await page.setViewportSize({width:844,height:390});await page.screenshot({path:join(directory,`${view}-performance-landscape.png`)});await page.locator('.mobile-focus-done').click();
   evidence.performanceInstruments.push({view,multiPointer:true,cancel:true,peak,octaves:view==='keys'?[1,2,3,4]:undefined,banks:view==='rack'?2:undefined});
  }
  await page.evaluate(project=>localStorage.setItem('pulse-project',JSON.stringify(project)),original);await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 });
 await attempt('performance',async()=>{
  evidence.performance=await measureWorkspaceUi(page);
 });
 if(axePath)await attempt('accessibility',async()=>{
  await navigate('arrange');await page.setViewportSize({width:390,height:844});await tap(page.locator(`[data-track-menu="${original.tracks[0].id}"]`));
  await page.addScriptTag({path:axePath});evidence.menuAccessibility=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return{version:axe.version,violations:r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))}});
  check(!evidence.menuAccessibility.violations.length,'Menu accessibility violations');await page.locator('.track-action-dialog').press('Escape');
 });
 }finally{evidence.finalProject=await read().catch(()=>null);await cdp.detach();await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
 if(evidence.failures.length)throw Error(`Completion audit failures: ${evidence.failures.map(item=>item.name).join(', ')}`);
}
