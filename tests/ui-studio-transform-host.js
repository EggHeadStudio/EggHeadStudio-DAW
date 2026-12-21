import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

/** Observations branch from real production nodes; UI actions never mutate project state. */
export async function runUiAudit(page,{phase,root,identity}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,continuity:[],click:{},inventory:[],failures:[]};
 const check=(condition,message)=>{if(!condition)throw Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 try{
  await page.evaluate(async()=>{
   const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`;
   const {AudioEngine}=await import(base+'audio.js'),{OutputClick}=await import(base+'output-click.js');
   const play=AudioEngine.prototype.play,schedule=OutputClick.prototype.schedule;
   AudioEngine.prototype.play=function(...args){globalThis.__studioEngine=this;return play.apply(this,args)};
   globalThis.__clickObservations=[];const observed=new WeakSet();
   OutputClick.prototype.schedule=function(...args){const result=schedule.apply(this,args);for(const [frame,node]of this.nodes){if(observed.has(node))continue;observed.add(node);const analyser=this.context.createAnalyser();analyser.fftSize=1024;node.gain.connect(analyser);const observation={frame,time:frame/this.context.sampleRate,peak:0};__clickObservations.push(observation);const timer=setInterval(()=>{const pcm=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(pcm);observation.peak=Math.max(observation.peak,...pcm.map(Math.abs))},4);setTimeout(()=>{clearInterval(timer);analyser.disconnect()},250)}return result};
  });
  await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
  await page.locator('[data-view="loop"]').click();
  await page.locator('[data-loop-stop]').click();
  // All four real source families remain on the production graph during membership edits.
  const keepIds=(await read()).loopStudio.layers.map(layer=>layer.trackId);
  await page.locator('[data-loop-play]').click();await page.waitForTimeout(100);
  await page.evaluate(ids=>{
   const engine=__studioEngine,register=engine.registerSource;globalThis.__allKeep={ids,stops:[],events:[],samples:[],taps:[]};
   const watch=(source,id)=>{if(!ids.includes(id))return;const stop=source.stop.bind(source);source.stop=(...args)=>{__allKeep.stops.push({id,args,time:engine.ctx.currentTime});return stop(...args)};if(source.loopEventKey)__allKeep.events.push(source.loopEventKey)};
   for(const source of engine.sources)watch(source,engine.sourceTrackIds.get(source));
   engine.registerSource=function(source,nodes,id){watch(source,id);return register.call(this,source,nodes,id)};__allKeep.restore=()=>engine.registerSource=register;
   for(const id of ids){const input=engine.trackNodes.get(id).input,tap=engine.ctx.createAnalyser();tap.fftSize=2048;input.connect(tap);__allKeep.taps.push({id,input,tap})}
   __allKeep.timer=setInterval(()=>{for(const {id,tap}of __allKeep.taps){const data=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(data);__allKeep.samples.push({id,time:engine.ctx.currentTime,rms:Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)})}},20);
  },keepIds);
  await page.locator('.loop-add>summary').click();await page.locator('[data-loop-create="audio"]').click();
  const extra=(await read()).loopStudio.layers.find(layer=>!keepIds.includes(layer.trackId)).trackId;
  const extraRow=()=>page.locator(`[data-loop-track="${extra}"]`);
  await extraRow().locator('[data-loop-inspect]').click();await extraRow().locator('[data-loop-inspector-close]').click();
  await extraRow().locator('[data-loop-layer-menu]').click();await page.locator('[data-loop-layer-action="earlier"]').click();
  await extraRow().locator('[data-loop-layer-menu]').click();await page.locator('[data-loop-layer-action="remove"]').click();await page.waitForTimeout(700);await page.locator('[data-loop-confirm-cancel]').click();await page.locator('.loop-layer-confirm').waitFor({state:'detached'});
  await extraRow().locator('[data-loop-layer-menu]').click();await page.locator('[data-loop-layer-action="remove"]').click();await page.waitForTimeout(700);await page.locator('[data-loop-confirm-accept]').click();await page.locator('.loop-layer-confirm').waitFor({state:'detached'});
  await page.locator('[data-loop-history-undo]').click();await page.locator('[data-loop-history-redo]').click();await page.waitForTimeout(2200);
  evidence.allSourceMembership=await page.evaluate(()=>{const state=__allKeep;clearInterval(state.timer);state.restore();for(const {input,tap}of state.taps){input.disconnect(tap);tap.disconnect()}return{stops:state.stops,events:state.events,peaks:state.ids.map(id=>({id,maxWindowRms:Math.max(...state.samples.filter(s=>s.id===id).map(s=>s.rms))})),samples:state.samples.length}});
  check(evidence.allSourceMembership.stops.length===0,'Membership edit stopped an unaffected source');
  check(new Set(evidence.allSourceMembership.events).size===evidence.allSourceMembership.events.length,'Membership edit duplicated a scheduled event');
  check(evidence.allSourceMembership.peaks.every(source=>source.maxWindowRms>.001),'A source family produced no actual PCM during membership edits');
  await page.locator('[data-loop-stop]').click();
  const micId=(await read()).loopStudio.layers.find(layer=>layer.sourceType==='microphone').trackId;
  await page.locator(`[data-loop-track="${micId}"] [data-loop-layer-menu]`).click();await page.locator('[data-loop-layer-action="clear"]').click();await page.locator('[data-loop-confirm-accept]').click();await page.locator('.loop-layer-confirm').waitFor({state:'detached'});
  console.log(JSON.stringify({stage:'transform fixture prepared; free PCM cleared for finite common-cycle test'}));
  const project=await read(),audio=project.tracks.find(track=>track.name.startsWith('Audio Sample')),other={trackId:project.tracks.find(track=>track.sampler).id};
  const row=()=>page.locator(`[data-loop-track="${audio.id}"]`);
  await row().locator('[data-loop-inspect]').click();
  await row().locator('[data-loop-source-start]').fill('0');await row().locator('[data-loop-source-end]').fill('48000');await row().locator('[data-loop-source-apply]').click();
  if(await row().locator('[data-loop-inspector-close]').isVisible())await row().locator('[data-loop-inspector-close]').click();
  await row().locator('[data-loop-inspect]').click();await row().locator('[data-loop-bars]').selectOption('3');
  if(await row().locator('[data-loop-inspector-close]').isVisible())await row().locator('[data-loop-inspector-close]').click();
  const otherRow=()=>page.locator(`[data-loop-track="${other.trackId}"]`);await otherRow().locator('[data-loop-inspect]').click();await otherRow().locator('[data-loop-bars]').selectOption('4');
  if(await otherRow().locator('[data-loop-inspector-close]').isVisible())await otherRow().locator('[data-loop-inspector-close]').click();
  await page.locator('[data-loop-play]').click();await page.waitForTimeout(300);
  evidence.cycleBefore=await page.evaluate(()=>({transportLoop:__studioEngine.transportLoop,label:document.querySelector('[data-loop-cycle]').textContent}));check(evidence.cycleBefore.transportLoop===null&&evidence.cycleBefore.label==='Cycle 12 bars','Expected continuous shared transport with a 12-bar musical cycle');
  // Sample-exact PCM captured across confirmation, edit, Undo and reorder.
  await page.evaluate(async id=>{
   const engine=__studioEngine,context=engine.ctx,base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`;
   await context.audioWorklet.addModule(base+'recording-processor.js');
   const node=new AudioWorkletNode(context,'ehs-recording-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]}),silent=context.createGain();silent.gain.value=0;
   const input=engine.trackNodes.get(id).input;input.connect(node).connect(silent).connect(context.destination);
   globalThis.__continuityCapture={chunks:[],node,silent,input,rate:context.sampleRate,done:false,stopCalls:0};
   for(const source of engine.sources){if(engine.sourceTrackIds.get(source)!==id)continue;const stop=source.stop.bind(source);source.stop=(...args)=>{__continuityCapture.stopCalls++;return stop(...args)}}
   node.port.onmessage=({data})=>{if(data.type==='pcm')__continuityCapture.chunks.push(data.data);if(data.type==='finished')__continuityCapture.done=true};
   node.port.postMessage({type:'start',startFrame:Math.ceil((context.currentTime+.05)*context.sampleRate),maxFrames:context.sampleRate*8});
  },audio.id);
  await page.waitForTimeout(250);
  await page.locator(`[data-loop-track="${other.trackId}"] [data-loop-layer-menu]`).click();await page.locator('[data-loop-layer-action="remove"]').click();
  await page.waitForTimeout(700); // A synchronous confirm would starve the 150 ms scheduler horizon.
  await page.locator('[data-loop-confirm-accept]').click();await page.locator('.loop-layer-confirm').waitFor({state:'detached'});
  check(!(await read()).loopStudio.layers.some(layer=>layer.trackId===other.trackId),'Remove did not complete');
  evidence.cycleAfterRemoval=await page.evaluate(()=>({transportLoop:__studioEngine.transportLoop,label:document.querySelector('[data-loop-cycle]').textContent}));check(evidence.cycleAfterRemoval.transportLoop===null&&evidence.cycleAfterRemoval.label==='Cycle 3 bars','Expected continuous shared transport with a 3-bar musical cycle');
  await page.waitForTimeout(300);await page.locator('[data-loop-history-undo]').click();await page.waitForTimeout(300);
  await row().locator('[data-loop-layer-menu]').click();await page.locator('[data-loop-layer-action="earlier"]').click();await page.waitForTimeout(350);
  await page.evaluate(()=>__continuityCapture.node.port.postMessage({type:'stop',stopFrame:Math.ceil((__studioEngine.ctx.currentTime+.03)*__studioEngine.ctx.sampleRate)}));
  await page.waitForFunction(()=>__continuityCapture.done);
  evidence.continuity=await page.evaluate(()=>{
   const capture=__continuityCapture,pcm=new Float32Array(capture.chunks.reduce((sum,c)=>sum+c.length,0));let cursor=0;for(const chunk of capture.chunks){pcm.set(chunk,cursor);cursor+=chunk.length}
   const windows=[];for(let start=0;start+480<=pcm.length;start+=480){let sum=0;for(let i=start;i<start+480;i++)sum+=pcm[i]**2;windows.push(Math.sqrt(sum/480))}
   capture.input.disconnect(capture.node);capture.node.disconnect();capture.silent.disconnect();
   return{frames:pcm.length,sampleRate:capture.rate,minimum10msRms:Math.min(...windows),maximum10msRms:Math.max(...windows),stopCalls:capture.stopCalls,operations:['confirmation held 700 ms','remove 4-bar layer: common cycle 12 to 3 bars','Undo','reorder keeper']};
  });
  check(evidence.continuity.minimum10msRms>.08,'Unchanged Loop PCM dropped during live edits');check(evidence.continuity.stopCalls===0,'Unchanged Loop source stopped');
  console.log(JSON.stringify({stage:'live continuity measured',measurement:evidence.continuity}));
  // Continuous click must survive a real microphone take finishing into playback.
  await page.locator('[data-loop-stop]').click();
  await page.locator('.loop-click-settings>summary').click();await page.locator('[data-loop-click-mode]').selectOption('continuous');await page.locator('[data-loop-count-in]').selectOption('0');
  const mic=(await read()).loopStudio.layers.find(layer=>layer.sourceType==='microphone'),micRow=()=>page.locator(`[data-loop-track="${mic.trackId}"]`);
  await micRow().locator('[data-loop-inspect]').click();await micRow().locator('[data-loop-capture-mode]').selectOption('user');await micRow().locator('[data-loop-inspector-close]').click();
  await page.evaluate(()=>{__clickObservations.length=0});await micRow().locator('[data-loop-mic-record]').click();
  await page.waitForFunction(()=>document.querySelector('[data-loop-state="recording"]')||[...document.querySelectorAll('[data-loop-state]')].some(el=>el.textContent==='Recording'));
  await page.waitForTimeout(1100);await micRow().locator('[data-loop-mic-finish]').click();
  await page.waitForFunction(()=>document.querySelector('[data-loop-play]').getAttribute('aria-label')==='Pause loops'&&!document.querySelector('[data-loop-mic-record]').disabled);
  const finishTime=await page.evaluate(()=>__studioEngine.ctx.currentTime);await page.waitForTimeout(1600);
  evidence.click=await page.evaluate(finishTime=>({finishTime,events:__clickObservations.map(event=>({...event})),playing:__studioEngine.playing,nodes:__studioEngine.outputClick.nodes.size}),finishTime);
  check(evidence.click.events.some(event=>event.time>finishTime+.5&&event.peak>.01),'Continuous click stopped after Finish');
  const events=evidence.click.events.filter(event=>event.peak>.01).sort((a,b)=>a.time-b.time),intervals=events.slice(1).map((event,i)=>event.time-events[i].time);
  check(intervals.length>=3&&intervals.every(interval=>Math.abs(interval-.5)<.0001),'Missing or duplicate continuous beats');evidence.click.intervals=intervals;
  await page.locator('[data-loop-stop]').click();evidence.click.nodesAfterStop=await page.evaluate(()=>__studioEngine.outputClick.nodes.size);check(evidence.click.nodesAfterStop===0,'Stop retained click nodes');
  await page.locator('[data-loop-play]').click();await page.waitForTimeout(700);if(!await page.locator('.loop-click-settings').evaluate(el=>el.open))await page.locator('.loop-click-settings>summary').click();await page.locator('[data-loop-click-mode]').selectOption('off');
  evidence.click.nodesAfterOff=await page.evaluate(()=>__studioEngine.outputClick.nodes.size);check(evidence.click.nodesAfterOff===0,'Off retained click nodes');await page.locator('[data-loop-stop]').click();
  await page.locator('[data-loop-click-mode]').selectOption('continuous');await page.locator('[data-loop-play]').click();await page.waitForTimeout(300);
  await page.evaluate(()=>{globalThis.__oldTempoClickNodes=[...__studioEngine.outputClick.nodes.values()].map(node=>node.oscillator);__clickObservations.length=0});
  await page.locator('[data-loop-bpm]').fill('240');await page.locator('[data-loop-bpm]').press('Tab');await page.waitForTimeout(1100);
  evidence.click.tempoChange=await page.evaluate(()=>({oldNodesRetained:[...__studioEngine.outputClick.nodes.values()].some(node=>__oldTempoClickNodes.includes(node.oscillator)),events:__clickObservations.filter(event=>event.peak>.01).map(event=>({...event}))}));
  check(!evidence.click.tempoChange.oldNodesRetained,'Tempo retained previous click lookahead');
  const tempoEvents=evidence.click.tempoChange.events.slice(1),tempoIntervals=tempoEvents.slice(1).map((event,i)=>event.time-tempoEvents[i].time);check(tempoIntervals.length>=1&&tempoIntervals.every(interval=>Math.abs(interval-.25)<.0001),'Tempo produced missing or duplicate click beats');
  evidence.click.tempoChange.intervals=tempoIntervals;await page.locator('[data-loop-stop]').click();

  for(const view of ['arrange','loop','sample','recording','master','export']){
   await page.locator(`[data-view="${view}"]`).click();
   evidence.inventory.push(...await page.evaluate(view=>[...document.querySelectorAll('#main button,#main input,#main select,#main summary')].map((el,index)=>({workspace:view,index,id:el.id||null,name:el.getAttribute('aria-label')||el.labels?.[0]?.textContent.trim()||el.textContent.trim().slice(0,100),kind:el.type||el.tagName.toLowerCase(),pressed:el.getAttribute('aria-pressed'),checked:el.type==='checkbox'?el.checked:null,disabled:!!el.disabled,visible:!!el.getClientRects().length,verification:'DOM inventory; interaction coverage recorded in named acceptance cases, not inferred'})),view));
  }
  console.log(JSON.stringify({stage:'continuous click and primary workspace inventory verified'}));
  evidence.pianoFit=[];
  for(const [type,view]of [['sampler','keys'],['drumRack','rack']]){
   await page.locator('[data-view="arrange"]').click();const track=(await read()).tracks.find(track=>track[type]),clip=track.clips.find(clip=>!clip.loopStudio&&clip.kind==='instrument');check(clip,'Missing editable Arrangement copy');await page.locator(`[data-clip="${clip.id}"]`).press('Enter');
   evidence.inventory.push(...await page.evaluate(view=>[...document.querySelectorAll('#main button,#main input,#main select,#main summary')].map((el,index)=>({workspace:view,index,id:el.id||null,name:el.getAttribute('aria-label')||el.labels?.[0]?.textContent.trim()||el.textContent.trim().slice(0,100),kind:el.type||el.tagName.toLowerCase(),pressed:el.getAttribute('aria-pressed'),checked:el.type==='checkbox'?el.checked:null,disabled:!!el.disabled,visible:!!el.getClientRects().length,verification:'DOM inventory; complete transition verification remains open'})),view));
   if(view==='keys')await page.locator('#pianoFitPattern').click();
   if(view==='keys')for(const [width,height]of [[390,844],[844,390],[1280,900]]){
    await page.setViewportSize({width,height});if(await page.locator('.mobile-orientation-prompt[open]').isVisible())await page.locator('.mobile-orientation-prompt[open]').getByRole('button',{name:'Continue Editing',exact:true}).click();
    await page.waitForFunction(()=>{const scroller=document.querySelector('#pianoScroll'),world=document.querySelector('#pianoWorld');return scroller.clientWidth>0&&Math.abs(world.clientWidth-scroller.clientWidth)<2});
    evidence.pianoFit.push(await page.evaluate(()=>({viewport:innerWidth,world:document.querySelector('#pianoWorld').clientWidth,viewportWidth:document.querySelector('#pianoScroll').clientWidth,beatWidth:parseFloat(document.querySelector('#pianoWorld').style.getPropertyValue('--beat-width'))})));
   }
  }
  if(await page.locator('.mobile-focus-done').isVisible())await page.locator('.mobile-focus-done').click();
  const cdp=await page.context().newCDPSession(page);await cdp.send('HeapProfiler.enable');
  const memory=async()=>{await cdp.send('HeapProfiler.collectGarbage');return cdp.send('Runtime.getHeapUsage')};
  evidence.memory={method:'CDP forced GC before/after 30 real navigation clicks; not physical-device acceptance',before:await memory()};
  for(let i=0;i<30;i++)await page.locator(`[data-view="${['arrange','loop','sample','recording','master','export'][i%6]}"]`).click();
  evidence.memory.after=await memory();await cdp.detach();
 }catch(error){evidence.failures.push(error.stack);await page.screenshot({path:join(directory,'failure.png'),fullPage:true}).catch(()=>{});throw error}
 finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
