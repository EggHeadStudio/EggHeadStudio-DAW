import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function runUiAudit(page,{phase,root,identity,cleanOrigin}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,checks:[],errors:[]};
 const check=(ok,message)=>{if(!ok)throw new Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const reveal=async locator=>{for(const parent of await locator.locator('xpath=ancestor::details[not(@open)]').all())await parent.locator(':scope>summary').click()};
 const navigate=async view=>{if(await page.locator('.mobile-navigation').isVisible()){await page.locator('[data-mobile-switch]').click();await page.locator(`[data-mobile-workspace="${view}"]`).click()}else await page.locator(`nav [data-view="${view}"]`).click()};
 page.on('pageerror',error=>evidence.errors.push(error.stack||error.message));
 try{
  if(phase.includes('history-debug')){await page.locator('#projectName').fill('History diagnostic');await page.locator('#projectName').press('Tab')}
  if(!phase.includes('history-debug'))await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
  if(!phase.includes('before')){
   await page.evaluate(async()=>{
    const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,{AudioEngine}=await import(base+'audio.js'),render=AudioEngine.prototype.render;
    globalThis.__qa045={renders:0,peaks:[]};const play=AudioEngine.prototype.play;AudioEngine.prototype.play=async function(...args){__qa045.engine=this;return play.apply(this,args)};
    AudioEngine.prototype.render=async function(...args){const result=await render.apply(this,args);__qa045.lastBuffer=result;__qa045.renders++;return result};
    document.addEventListener('ehs-master-waveform-ready',event=>{const {peaks}=event.detail,buffer=__qa045.lastBuffer;if(!buffer)return;let maximumError=0;for(let ch=0;ch<2;ch++)for(let bin=0;bin<peaks.channels[ch].minimum.length;bin++){const count=peaks.channels[ch].minimum.length,from=Math.floor(bin*buffer.length/count),to=Math.max(from+1,Math.floor((bin+1)*buffer.length/count));let min=Infinity,max=-Infinity;for(let i=from;i<to;i++){const value=buffer.getChannelData(ch)[i];min=Math.min(min,value);max=Math.max(max,value)}maximumError=Math.max(maximumError,Math.abs(min-peaks.channels[ch].minimum[bin]),Math.abs(max-peaks.channels[ch].maximum[bin]))}__qa045.peaks.push({maximumError,frames:buffer.length,sampleRate:buffer.sampleRate,bins:peaks.channels[0].minimum.length})});
   });
  }
  await page.locator('nav [data-view="arrange"]').click();await page.locator('#stop').click();
  await page.waitForTimeout(12000);
  evidence.waveform=await page.evaluate(()=>{const canvas=document.querySelector('#masterOutputWaveform');return{status:document.querySelector('#masterWaveformStatus')?.textContent,width:canvas?.width,height:canvas?.height,nonzero:canvas?[...canvas.getContext('2d').getImageData(0,0,Math.max(1,canvas.width),Math.max(1,canvas.height)).data].filter(x=>x).length:0}});
  if(!phase.includes('history-debug'))check(evidence.waveform.nonzero>0,'Master waveform is empty');
  if(!phase.includes('before')){
   const track=(await read()).tracks[0],input=page.locator(`[data-vol="0"]`).first();await reveal(input);
   await input.focus();await input.press('Home');evidence.historyHome=(await read()).tracks[0].volume;await input.press('ArrowRight');const edited=(await read()).tracks[0].volume;check(edited!==track.volume,'Mixer edit did not persist');
   await page.locator('#undoArrangement').click();evidence.historyUndo1=(await read()).tracks[0].volume;await page.locator('#undoArrangement').click();evidence.historyUndo2=(await read()).tracks[0].volume;check((await read()).tracks[0].volume===track.volume,'Grouped keyboard mixer Undo failed');
   if(phase.includes('history-debug'))return;
   await page.locator(`[data-track-menu="${track.id}"]`).click();await page.getByRole('button',{name:'Duplicate track',exact:true}).click();
   let project=await read(),copy=project.tracks[1];check(project.tracks.length===5&&copy.id!==track.id,'Track duplication failed');check(copy.patterns[0].id!==track.patterns[0].id&&copy.sampler.asset===track.sampler.asset,'Pattern independence or PCM reuse failed');
   await page.locator('#undoArrangement').click();check((await read()).tracks.length===4,'Track duplicate Undo failed');await page.locator('#redoArrangement').click();check((await read()).tracks[1].id===copy.id,'Track duplicate Redo changed identity');await page.locator('#undoArrangement').click();
   evidence.checks.push({name:'mixer keyboard history and independent track duplicate Undo/Redo',passed:true});
   await page.getByRole('button',{name:`Select ${track.name} track`,exact:true}).click();
   const addEffect=page.locator('#addTrackEffect');await addEffect.focus();await addEffect.selectOption('utility');
   const gain=page.locator('[data-effect-param][data-param="gain"]').first();await reveal(gain);const gainBox=await gain.boundingBox();
   await page.mouse.move(gainBox.x+gainBox.width/2,gainBox.y+gainBox.height/2);await page.mouse.down();await page.mouse.move(gainBox.x+gainBox.width/2,gainBox.y-35,{steps:20});await page.mouse.up();
   const utility=()=>read().then(p=>p.tracks.find(t=>t.id===track.id).fx.effects.find(e=>e.type==='utility'));
   const gainAfter=(await utility()).params.gain;check(gainAfter!==0,'FX drag did not change authoritative gain');await page.locator('#undoArrangement').click();check((await utility()).params.gain===0,'One FX drag was not one Undo');await page.locator('#redoArrangement').click();check((await utility()).params.gain===gainAfter,'FX Redo failed');await page.locator('#undoArrangement').click();
   evidence.checks.push({name:'track FX continuous drag one transaction and Redo',passed:true});
   await page.locator('#addTrackEffect').focus();await page.locator('#addTrackEffect').selectOption('eq');
   const eqBefore=(await read()).tracks.find(t=>t.id===track.id).fx.effects.find(e=>e.type==='eq').params.bands[1];
   const eqPoint=page.locator('.effect-chain [data-eq-node="band-1"]');await eqPoint.scrollIntoViewIfNeeded();const eqBox=await eqPoint.boundingBox();await page.mouse.move(eqBox.x+eqBox.width/2,eqBox.y+eqBox.height/2);await page.mouse.down();await page.mouse.move(eqBox.x+eqBox.width/2+30,eqBox.y+eqBox.height/2-20,{steps:10});await eqPoint.dispatchEvent('pointercancel',{pointerId:1,bubbles:true});await page.mouse.up();
   let eqAfter=(await read()).tracks.find(t=>t.id===track.id).fx.effects.find(e=>e.type==='eq').params.bands[1];check(JSON.stringify(eqAfter)===JSON.stringify(eqBefore),'EQ cancellation did not restore the band');
   await eqPoint.focus();await eqPoint.press('ArrowUp');eqAfter=(await read()).tracks.find(t=>t.id===track.id).fx.effects.find(e=>e.type==='eq').params.bands[1];check(eqAfter.gain!==eqBefore.gain,'EQ controller lost its model after cancellation');await page.locator('#undoArrangement').click();
   evidence.checks.push({name:'EQ pointer cancellation preserves owner and subsequent keyboard edit',passed:true});
   await navigate('master');const output=page.locator('[data-master-param="outputGainDb"]').first();await reveal(output);await output.focus();await output.press('Home');await output.press('ArrowRight');
   check((await read()).mastering.outputGainDb!==0,'Mastering edit missing');await page.locator('#undoProjectEdit').click();await page.locator('#undoProjectEdit').click();check((await read()).mastering.outputGainDb===0,'Mastering in-place shared Undo failed');
   await navigate('recording');const micTrack=(await read()).tracks.find(t=>t.name.startsWith('Microphone'));
   await page.locator('#recordingTrack').selectOption(micTrack.id);const take=micTrack.clips.find(c=>c.recording),takeGain=page.locator(`[data-take-value="${take.id}"][data-key="gain"]`);await reveal(takeGain);await takeGain.fill('.37');await takeGain.press('Tab');check((await read()).tracks.find(t=>t.id===micTrack.id).clips.find(c=>c.id===take.id).gain===.37,'Take gain not applied');await page.locator('#undoProjectEdit').click();check((await read()).tracks.find(t=>t.id===micTrack.id).clips.find(c=>c.id===take.id).gain===take.gain,'Recording in-place shared Undo failed');
   evidence.checks.push({name:'Mastering and Recording take shared history in their workspaces',passed:true});await navigate('arrange');
   await page.waitForFunction(()=>document.querySelector('#masterWaveformStatus')?.textContent.startsWith('Final output'));
   await page.locator('#play').click();const master=page.locator('#masterVolume');await reveal(master);await master.focus();await master.press('Home');await master.press('ArrowRight');
   evidence.waveformDuringPlayback=await page.evaluate(()=>({stale:document.querySelector('#masterOutputWaveform').dataset.stale,width:document.querySelector('#masterOutputWaveform').width,status:document.querySelector('#masterWaveformStatus').textContent}));check(evidence.waveformDuringPlayback.width>0&&evidence.waveformDuringPlayback.stale==='true','Updating waveform disappeared during playback');await page.locator('#stop').click();
   await page.waitForFunction(()=>document.querySelector('#masterOutputWaveform')?.dataset.stale==='false');
   // Restore two master keyboard edits for the musical fixture.
   await page.locator('#undoArrangement').click();await page.locator('#undoArrangement').click();
   await page.locator('#play').click();await page.waitForTimeout(2800);
   const audioTrack=(await read()).tracks.find(t=>t.name.startsWith('Audio Sample'));
   await page.evaluate(async id=>{const engine=__qa045.engine,context=engine.ctx,base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`;await context.audioWorklet.addModule(base+'recording-processor.js');const node=new AudioWorkletNode(context,'ehs-recording-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]}),silent=context.createGain(),input=engine.trackNodes.get(id).input;silent.gain.value=0;input.connect(node).connect(silent).connect(context.destination);__qa045.continuity={node,silent,input,chunks:[],done:false,rate:context.sampleRate,immediateStops:0};for(const source of engine.sources){if(engine.sourceTrackIds.get(source)!==id)continue;const stop=source.stop.bind(source);source.stop=(...args)=>{if(!args.length||args[0]<=context.currentTime)__qa045.continuity.immediateStops++;return stop(...args)}}node.port.onmessage=({data})=>{if(data.type==='pcm')__qa045.continuity.chunks.push(data.data);if(data.type==='finished')__qa045.continuity.done=true};node.port.postMessage({type:'start',startFrame:Math.ceil((context.currentTime+.05)*context.sampleRate),maxFrames:context.sampleRate*3})},audioTrack.id);
   await page.waitForTimeout(250);await page.evaluate(()=>{const end=performance.now()+350;while(performance.now()<end){/* deliberate main-thread starvation */}});await page.waitForTimeout(300);
   await page.evaluate(()=>__qa045.continuity.node.port.postMessage({type:'stop',stopFrame:Math.ceil((__qa045.engine.ctx.currentTime+.03)*__qa045.engine.ctx.sampleRate)}));await page.waitForFunction(()=>__qa045.continuity.done);
   evidence.starvation=await page.evaluate(()=>{const capture=__qa045.continuity,pcm=Float32Array.from(capture.chunks.flatMap(c=>Array.from(c))),hop=Math.round(capture.rate*.01),windows=[];for(let from=0;from+hop<pcm.length;from+=hop){let sum=0;for(let i=from;i<from+hop;i++)sum+=pcm[i]**2;windows.push(Math.sqrt(sum/hop))}capture.input.disconnect(capture.node);capture.node.disconnect();capture.silent.disconnect();return{frames:pcm.length,sampleRate:capture.rate,minimum10msRms:Math.min(...windows),maximum10msRms:Math.max(...windows),immediateStops:capture.immediateStops,diagnostics:__qa045.engine.timingDiagnostics,blockedMainThreadMs:350}});check(evidence.starvation.minimum10msRms>.08&&evidence.starvation.immediateStops===0&&evidence.starvation.diagnostics.starvations>0,'Audio-thread keeper failed main-thread starvation');await page.locator('#stop').click();
   await navigate('loop');const tempo=page.locator('[data-loop-bpm]');await tempo.fill('240');await tempo.press('Tab');
   const count=page.locator('[data-loop-count-in]');await reveal(count);await count.selectOption('0');
   await page.evaluate(async()=>{const {RecordingCapture}=await import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/recording-capture.js`),begin=RecordingCapture.prototype.begin;RecordingCapture.prototype.begin=function(...args){globalThis.__qa045.capture=this;this.__qaStart=args[0];return begin.apply(this,args)}});
   evidence.smart=[];
   for(const [index,bars]of [1.13,2.08,3.15,1.04].entries()){
    const add=page.locator('[data-loop-create="microphone"]');await reveal(add);await add.click();
    const project=await read(),layer=project.loopStudio.layers.at(-1),row=page.locator(`[data-loop-track="${layer.trackId}"]`);
    await row.locator('[data-loop-inspect]').click();await row.locator('[data-loop-capture-mode]').selectOption('smart');await row.locator('[data-loop-inspector-close]').click();
    await row.locator('[data-loop-mic-record]').click();await page.waitForFunction(()=>__qa045.capture?.state==='recording');
    await page.waitForFunction(bars=>{const capture=__qa045.capture;return capture.context.currentTime*capture.context.sampleRate>=capture.__qaStart+bars*capture.context.sampleRate},bars,{timeout:15000});
    // The start frame is observed from the actual message, not guessed from wall time.
    await row.locator('[data-loop-mic-finish]').click();
    await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(track=>track.id===id)?.clips.some(clip=>clip.audioProcessing),layer.trackId,{timeout:30000});
    const saved=(await read()).tracks.find(track=>track.id===layer.trackId).clips.find(clip=>clip.audioProcessing);evidence.smart.push({requestedBars:bars,bars:saved.loopBars,processing:saved.audioProcessing});
    check(saved.loopBars===[1,2,4,1][index],`Smart inferred ${saved.loopBars} bars for ${bars}`);
   }
   await page.locator('[data-loop-stop]').click();evidence.waveformPcm=await page.evaluate(()=>__qa045.peaks);check(evidence.waveformPcm.length>0&&evidence.waveformPcm.every(row=>row.maximumError<=1e-4),'Master envelope differs from actual rendered PCM');
   const smartProject=await read();
   const smartRow=page.locator(`[data-loop-track="${smartProject.loopStudio.layers.at(-1).trackId}"]`);await smartRow.locator('[data-loop-inspect]').click();
   const analyze=smartRow.getByRole('button',{name:'Analyze timing (experimental)',exact:true});await analyze.click();await page.waitForFunction(()=>[...document.querySelectorAll('.loop-layer-inspector output')].some(output=>output.textContent.includes('Candidate anchors')||output.textContent.includes('Insufficient rhythmic')));
   evidence.analysis=await smartRow.locator('.loop-settings-grid>output').last().textContent();check(JSON.stringify((await read()).tracks)===JSON.stringify(smartProject.tracks),'Analysis modified musical data');
   await page.setViewportSize({width:390,height:844});await page.screenshot({path:join(directory,'smart-inspector-390.png')});await page.setViewportSize({width:1280,height:900});await smartRow.locator('[data-loop-inspector-close]').click();
   const jobs=await page.evaluate(()=>import(`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/audio-timing-job.js`).then(m=>m.timingAnalysisJobs.size));check(jobs===0,'Timing analysis worker was retained after completion');
   const originalAssets=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.readClosureAudio({render:false})).then(x=>x.assets));
   await page.locator('.project-menu>summary').click();
   const waiting=page.waitForEvent('download');await page.locator('#saveEhs').click();const archive=await waiting;await archive.saveAs(join(directory,'smart-production.ehs'));
   const {readFile}=await import('node:fs/promises'),bytes=await readFile(await archive.path()),{openPortableProjectArchive}=await import('../src/portable-project.js');
   const portable=await openPortableProjectArchive(new Blob([bytes]),{useWorker:false});
   for(const track of smartProject.tracks)for(const clip of track.clips)if(clip.audioProcessing)check(portable.assetFiles.has(clip.audioProcessing.originalAssetId)&&portable.assetFiles.has(clip.audioProcessing.processedAssetId),'EHS omitted original or derived PCM');
   const restored=await page.context().newPage();
   try{await restored.goto(cleanOrigin);await restored.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));await restored.locator('#importEhs').setInputFiles({name:'Smart.ehs',mimeType:'application/zip',buffer:bytes});await restored.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Portable project opened'));
    const restoredAssets=await restored.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.readClosureAudio({render:false})).then(x=>x.assets));check(JSON.stringify(originalAssets)===JSON.stringify(restoredAssets),'Clean-origin original/derived audio hashes differ');
    evidence.portable={bytes:bytes.length,assets:restoredAssets,cleanOrigin:true,allOriginalDerivedHashesIdentical:true};
   }finally{await restored.close()}
   check(evidence.errors.length===0,`Application/observer errors: ${evidence.errors.join('; ')}`);
  }
  for(const [width,height]of [[1280,900],[390,844]]){
   await page.setViewportSize({width,height});if(await page.locator('.project-menu').getAttribute('open')!==null)await page.locator('.project-menu>summary').click();await navigate('arrange');await page.screenshot({path:join(directory,`arrange-${width}.png`)});
   await navigate('loop');await page.screenshot({path:join(directory,`loop-${width}.png`)});
   await navigate('arrange');
  }
 }catch(error){evidence.failure=error.stack;throw error}finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2));}
 console.log(JSON.stringify(evidence));
}
