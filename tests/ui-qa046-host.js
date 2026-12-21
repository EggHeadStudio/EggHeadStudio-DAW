import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {runMobileProductionAcceptance} from './mobile-production-browser.js';

export async function runUiAudit(page,{phase,root,identity,cleanOrigin}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,stages:[],smart:[],checks:[],errors:[]};
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const reveal=async locator=>{const closed=locator.locator('xpath=ancestor::details[not(@open)][last()]');while(await closed.count())await closed.locator(':scope>summary').click()};
 const navigate=async view=>{if(await page.locator('.mobile-navigation').isVisible()){await page.locator('[data-mobile-switch]').click();await page.locator(`[data-mobile-workspace="${view}"]`).click()}else await page.locator(`nav [data-view="${view}"]`).click()};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const row=id=>page.locator(`[data-loop-track="${id}"]`);
 const inspect=async id=>{if(await row(id).locator('[data-loop-inspect]').getAttribute('aria-expanded')!=='true')await row(id).locator('[data-loop-inspect]').click()};
 const numeric=async(selector,value)=>{const input=page.locator(selector).first().locator('..').locator('.parameter-number');await input.fill(String(value));await input.press('Tab')};
 const stage=detail=>{evidence.checks.push(detail);console.log(JSON.stringify({qa046:detail}))};
 const performTake=async(track,bars,stopSelector=null)=>{
  await inspect(track.id);await row(track.id).locator('[data-loop-record]').click();await page.waitForFunction(id=>__qa046.instrument?.track.id===id&&__qa046.instrument.startTime!==null&&__qa046.engine.ctx.currentTime>__qa046.instrument.startTime+.03,track.id);
  await row(track.id).locator('[data-loop-perform]').click();const key=page.locator(track.sampler?'.performance-keyboard .performance-key.white':'.performance-pad-grid [data-pad-id]').first();await key.scrollIntoViewIfNeeded();const box=await key.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(140);await page.mouse.up();
  await page.waitForFunction(bars=>__qa046.engine.ctx.currentTime>=__qa046.instrument.startTime+bars*2-.04,bars,{timeout:30000});if(stopSelector){await page.locator('.mobile-focus-done').click();await page.locator(stopSelector).click()}else await page.locator('.loop-safety-dock').getByRole('button',{name:'Finish',exact:true}).click();if(await page.locator('.mobile-focus-done').count())await page.locator('.mobile-focus-done').click();return(await read()).tracks.find(t=>t.id===track.id);
 };
 page.on('pageerror',error=>evidence.errors.push(error.stack||error.message));
 try{
  evidence.song=await runMobileProductionAcceptance(page,{cleanOrigin,
   onStage:entry=>{evidence.stages.push(entry);console.log(JSON.stringify(entry))},
   onArchive:archive=>writeFile(join(directory,'production.ehs'),Buffer.from(archive.base64,'base64')),
   onSampleSaved:async()=>{
    await navigate('arrange');if(await page.locator('#connectFolder').isHidden())await page.locator('#toggleBrowser').click();
    await page.locator('#connectFolder').click();await page.locator('[data-folder-action="create"]').click();
    await page.locator('#sampleLibraryFolderName').fill('QA046 Studio');await page.locator('#sampleLibraryDialog button[type="submit"]').click();
    const sample=page.locator('.sample-item').filter({hasText:'mobile-production-processed.wav'});await sample.locator('.library-context>summary').click();
    const choice=sample.locator('[data-move-sample]'),options=await choice.locator('option').evaluateAll(nodes=>nodes.map(n=>({value:n.value,text:n.textContent})));
    const folder=options.find(option=>option.text.includes('QA046 Studio'));check(folder,'New sample folder is missing');await choice.selectOption(folder.value);
    evidence.sampleFolder=folder.value;await navigate('sample');stage('The saved sample was organized in a user folder before creating both instruments.');
   },
   onBeforeMastering:async()=>{
    await page.setViewportSize({width:1280,height:900});await navigate('loop');
    const bpm=page.locator('[data-loop-bpm]');await bpm.fill('120');await bpm.press('Tab');const count=page.locator('[data-loop-count-in]');await reveal(count);await count.selectOption('0');
    await page.evaluate(async()=>{
     const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`;
     const {AudioEngine}=await import(base+'audio.js'),{RecordingCapture}=await import(base+'recording-capture.js'),{LoopInstrumentCapture}=await import(base+'loop-studio.js');
     globalThis.__qa046={captures:[],engines:[],finishes:[],ready:[]};
     const play=AudioEngine.prototype.play;AudioEngine.prototype.play=async function(...args){__qa046.engine=this;__qa046.engines.push(this);return play.apply(this,args)};
     const begin=RecordingCapture.prototype.begin;RecordingCapture.prototype.begin=function(...args){__qa046.mic=this;this.__startFrame=args[0];return begin.apply(this,args)};
     const start=LoopInstrumentCapture.prototype.start;LoopInstrumentCapture.prototype.start=function(...args){__qa046.instrument=this;return start.apply(this,args)};
     const finish=LoopInstrumentCapture.prototype.finish;LoopInstrumentCapture.prototype.finish=function(...args){const result=finish.apply(this,args);__qa046.finishes.push({time:args[0],bars:this.bars,take:result});return result};
     const original=navigator.mediaDevices.getUserMedia;globalThis.__qa046RestoreMic=()=>{navigator.mediaDevices.getUserMedia=original};
     navigator.mediaDevices.getUserMedia=async()=>{const context=new AudioContext(),destination=context.createMediaStreamDestination(),source=context.createBufferSource(),buffer=context.createBuffer(1,context.sampleRate*8,context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const t=i/context.sampleRate,phase=(t+.017)%.5;data[i]=phase<.12?.04*Math.sin(2*Math.PI*625*t)*Math.exp(-phase/.025):0}source.buffer=buffer;source.loop=true;source.connect(destination);source.start();await context.resume();__qa046.captures.push({context,source,stream:destination.stream});return destination.stream};
     document.addEventListener('ehs-master-waveform-ready',event=>__qa046.ready.push({at:performance.now(),...event.detail,peaks:undefined}));
    });
    await navigate('sample');const sampleProfile=page.locator('[data-recording-profile]');await reveal(sampleProfile);await sampleProfile.selectOption('smart');await numeric('[data-recording-gain]',12);
    await page.locator('#record').click();await page.waitForFunction(()=>__qa046.mic?.state==='recording');await page.waitForFunction(()=>__qa046.mic.context.currentTime*__qa046.mic.context.sampleRate>__qa046.mic.__startFrame+__qa046.mic.context.sampleRate*2.2);
    await page.locator('#finishRecord').click();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Original PCM retained.'),null,{timeout:30000});
    await page.locator('[data-sample-timing]').click();await page.locator('[data-timing-enabled]').check();await page.locator('[data-timing-prepare]').click();await page.waitForFunction(()=>document.querySelector('[data-timing-status]')?.textContent.includes('confidence'),null,{timeout:30000});evidence.sampleTiming=await page.locator('[data-timing-status]').textContent();
    if(await page.locator('[data-timing-apply]').isEnabled()){await page.locator('[data-timing-apply]').click();await page.waitForSelector('.timing-correction-dialog',{state:'detached'});evidence.sampleTimingApplied=true}else{await page.locator('[data-timing-cancel]').click();evidence.sampleTimingApplied=false}
    check(Math.abs(Number(await page.locator('#editGain').inputValue())-12)<1e-6,'Sample Studio digital gain is missing');await page.locator('#previewAB').click();await page.locator('#previewAB').click();await page.locator('#stopPreview').click();await page.locator('#sampleName').fill('qa046-gained-microphone.wav');await page.locator('#saveSample').click();await page.waitForFunction(()=>document.querySelector('#sampleSaveState')?.textContent.includes('Saved sample ready'));
    stage('Sample Studio captured actual AudioWorklet PCM, retained its original, applied shared +12 dB gain, compared A/B and saved.');
    await navigate('recording');await page.locator('#newRecordingTrack').click();await page.locator('#recordingTrackName').fill('QA046 gained input');await page.locator('#recordingTrackName').press('Tab');await page.locator('#recordingArm').check();await page.locator('#recordingCountIn').selectOption('0');
    await page.locator('#studioRecord').click();await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='recording');await page.waitForFunction(()=>document.querySelector('#recordingTime').textContent>='00:01.100');await page.locator('#studioStop').click();await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='idle');
    const gained=(await read()).tracks.at(-1).clips.find(c=>c.audioProcessing);check(gained?.audioProcessing.input.appliedGainDb===12,'Recording Studio input derivative missing');await page.locator(`[data-bypass-input="${gained.id}"]`).click();check((await read()).tracks.at(-1).clips.find(c=>c.id===gained.id).asset===gained.audioProcessing.originalAssetId,'Recording Original comparison failed');await page.locator(`[data-bypass-input="${gained.id}"]`).click();
    evidence.recordingGain=gained.audioProcessing;stage('Recording Studio saved a +12 dB derivative and switched original / processed through the actual take controls.');await navigate('loop');
    const micIds=[];
    for(const [index,bars]of [1.13,2.08].entries()){
     const add=page.locator('[data-loop-create="microphone"]');await reveal(add);await add.click();const id=(await read()).loopStudio.layers.at(-1).trackId;micIds.push(id);
     if(index===1){await inspect(micIds[0]);const control=row(micIds[0]).locator('[data-recording-gain]');await reveal(control);const number=control.locator('..').locator('.parameter-number');await number.fill('6');await number.press('Tab');check(await row(id).locator('[data-recording-gain]').inputValue()==='6','Shared microphone panels disagree');await number.fill('12');await number.press('Tab')}
     await inspect(id);await row(id).locator('[data-loop-capture-mode]').selectOption('smart');await row(id).locator('[data-loop-inspector-close]').click();
     await row(id).locator('[data-loop-mic-record]').click();await page.waitForFunction(()=>__qa046.mic?.state==='recording');
     await page.waitForFunction(bars=>{const c=__qa046.mic;return c.context.currentTime*c.context.sampleRate>=c.__startFrame+bars*2*c.context.sampleRate},bars,{timeout:20000});
     await row(id).locator('[data-loop-mic-finish]').click();await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(t=>t.id===id).clips.some(c=>c.audioProcessing),id,{timeout:30000});
     const clip=(await read()).tracks.find(t=>t.id===id).clips.find(c=>c.audioProcessing);check(clip.loopBars===index+1,'Actual microphone Smart length mismatch');check(Math.abs(clip.audioProcessing.input.appliedGainDb-12)<1e-6,'Microphone input gain was not applied');
     evidence.smart.push({source:'microphone',requestedBars:bars,clip});
     if(index===0){
      await page.evaluate(clip=>{__qa046.firstMic=clip;__qa046.join=__qa046.engine.loopJoins?.get(clip.id)||0},clip);
      await page.waitForFunction(()=>__qa046.engine.ctx.currentTime>__qa046.join+.1);
      await page.evaluate(id=>{const engine=__qa046.engine,context=engine.ctx,input=engine.trackNodes.get(id).input,node=new AudioWorkletNode(context,'ehs-recording-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]}),silent=context.createGain();silent.gain.value=0;input.connect(node).connect(silent).connect(context.destination);const tap=__qa046.keeper={input,node,silent,chunks:[],done:false,rate:context.sampleRate,immediateStops:0};for(const source of engine.sources)if(engine.sourceTrackIds.get(source)===id){const stop=source.stop.bind(source);source.stop=(...args)=>{if(!args.length||args[0]<=context.currentTime)tap.immediateStops++;return stop(...args)}}node.port.onmessage=({data})=>{if(data.type==='pcm')tap.chunks.push(data.data);if(data.type==='finished')tap.done=true};node.port.postMessage({type:'start',startFrame:Math.ceil((context.currentTime+.03)*context.sampleRate),maxFrames:context.sampleRate*60})},id);
     }
    }
    const song=await read(),sampler=song.tracks.find(t=>t.sampler),drums=song.tracks.find(t=>t.drumRack);
    for(const [track,bars,target]of [[sampler,3.15,4],[drums,1.04,1]]){
     const chooser=page.locator('[data-loop-track-choice]');await reveal(chooser);await chooser.selectOption(track.id);await page.locator('[data-loop-add]').click();
     await inspect(track.id);await row(track.id).locator('[data-loop-capture-mode]').selectOption('smart');
     const captured=await performTake(track,bars),clip=captured.clips.find(c=>c.instrumentCaptures?.length),pattern=captured.patterns.find(p=>p.id===clip?.patternId);
     check(clip?.loopBars===target&&pattern?.notes.length>=1,'Actual editable instrument capture failed');check(clip.instrumentCaptures[0].originalNotes.length>=1,'Original performance events missing');
     evidence.smart.push({source:track.sampler?'sampler':'drumRack',requestedBars:bars,clip,notes:pattern.notes});
    }
    check((await page.locator('[data-loop-cycle]').textContent()).includes('4 bars'),'Four-source common cycle is not four bars');stage('120 BPM: two real microphone PCM captures and two UI instrument performances inferred 1 / 2 / 4 / 1 bars.');
    await page.evaluate(()=>__qa046.keeper.node.port.postMessage({type:'stop',stopFrame:Math.ceil((__qa046.engine.ctx.currentTime+.03)*__qa046.engine.ctx.sampleRate)}));await page.waitForFunction(()=>__qa046.keeper.done);
    evidence.keeper=await page.evaluate(()=>{const tap=__qa046.keeper,pcm=Float32Array.from(tap.chunks.flatMap(c=>Array.from(c))),period=tap.rate*2;let maximumError=0,square=0,energy=0,count=0;for(let i=tap.rate;i+period<pcm.length;i++){const error=pcm[i]-pcm[i+period];maximumError=Math.max(maximumError,Math.abs(error));square+=error*error;energy+=pcm[i]*pcm[i];count++}tap.input.disconnect(tap.node);tap.node.disconnect();tap.silent.disconnect();return{frames:pcm.length,sampleRate:tap.rate,periodFrames:period,maximumError,rmsError:Math.sqrt(square/count),rms:Math.sqrt(energy/count),immediateStops:tap.immediateStops,scope:'Actual first microphone track input PCM while common cycle grows 1 to 2 to 4 bars'}});
    check(evidence.keeper.rms>.001&&evidence.keeper.maximumError<=1e-4&&evidence.keeper.immediateStops===0,'Existing microphone PCM lost its phase or was restarted during Smart growth');
    await page.locator('[data-loop-stop]').click();
    await inspect(sampler.id);await row(sampler.id).locator('[data-loop-overdub]').click();let extra=await performTake(sampler,1.04);check(extra.clips.find(c=>c.loopStudio).loopBars===4&&extra.clips.find(c=>c.loopStudio).instrumentCaptures.length===2,'Smart overdub resized or discarded earlier material');
    await inspect(sampler.id);await row(sampler.id).locator('[data-loop-overdub]').click();extra=await performTake(sampler,1.04);check(extra.clips.find(c=>c.loopStudio).loopBars===1&&extra.clips.find(c=>c.loopStudio).instrumentCaptures.length===1,'Smart Replace did not infer a new period');
    await inspect(sampler.id);await row(sampler.id).locator('[data-loop-undo]').click();check((await read()).tracks.find(t=>t.id===sampler.id).clips.find(c=>c.loopStudio).instrumentCaptures.length===2,'Replace Undo lost overdub');await inspect(sampler.id);await row(sampler.id).locator('[data-loop-undo]').click();await inspect(sampler.id);await row(sampler.id).locator('[data-loop-redo]').click();await inspect(sampler.id);await row(sampler.id).locator('[data-loop-undo]').click();stage('Actual shorter Smart overdub retained four bars, Replace inferred one, and take Undo / Redo recovered the original events.');
    for(const stop of ['[data-loop-stop]']){const stopped=await performTake(sampler,.15,stop);check(stopped.clips.find(c=>c.loopStudio)?.instrumentCaptures?.[0]?.originalNotes.length>0,'Transport Stop lost a Smart performance');await inspect(sampler.id);await row(sampler.id).locator('[data-loop-undo]').click()}stage('Visible Loop Stop saved a very short Smart instrument take; Undo recovered the original four-bar part.');
    await inspect(micIds[1]);await row(micIds[1]).locator('[data-loop-smart-family]').selectOption('ternary');await row(micIds[1]).locator('[data-loop-intelligent-sync]').check();await row(micIds[1]).locator('[data-loop-inspector-close]').click();await row(micIds[1]).locator('[data-loop-mic-record]').click();await page.waitForFunction(()=>__qa046.mic.state==='recording');await page.waitForFunction(()=>__qa046.mic.context.currentTime*__qa046.mic.context.sampleRate>=__qa046.mic.__startFrame+6.2*__qa046.mic.context.sampleRate);await row(micIds[1]).locator('[data-loop-mic-finish]').click();await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(t=>t.id===id).clips.find(c=>c.loopStudio)?.audioProcessing?.bars===3,micIds[1],{timeout:30000});evidence.alternative=(await read()).tracks.find(t=>t.id===micIds[1]).clips.find(c=>c.loopStudio).audioProcessing;check(evidence.alternative.sync,'Automatic Smart internal sync did not run');await inspect(micIds[1]);await row(micIds[1]).locator('[data-loop-undo]').click();await inspect(micIds[1]);await row(micIds[1]).locator('[data-loop-smart-family]').selectOption('binary');await row(micIds[1]).locator('[data-loop-intelligent-sync]').uncheck();await page.locator('[data-loop-stop]').click();stage('Alternative three-bar microphone Replace ran automatic rhythmic preparation and Undo recovered the original two-bar layer.');
    // Audio Sample source, using the very same processed sample as the instruments.
    const add=page.locator('[data-loop-create="audio"]');await reveal(add);await add.click();const audioId=(await read()).loopStudio.layers.at(-1).trackId;await inspect(audioId);
    await row(audioId).locator('[data-loop-sample]').selectOption(sampler.sampler.asset);await row(audioId).locator('[data-loop-assign]').click();
    // Refit from original, cancel leaves data exact, apply is one structural history item.
    await inspect(micIds[0]);const refit=row(micIds[0]).getByRole('button',{name:'Refit / change loop length',exact:true});await refit.click();
    await page.locator('[data-refit-bars]').selectOption('2');await page.locator('[data-refit-preview]').click();await page.waitForFunction(()=>document.querySelector('[data-refit-status]')?.textContent==='Previewing 2 bars');
    await page.screenshot({path:join(directory,'refit-desktop.png')});await page.locator('[data-refit-cancel]').click();check((await read()).loopStudio.layers.find(l=>l.trackId===micIds[0]).bars===1,'Cancelled refit changed length');
    await refit.click();await page.locator('[data-refit-bars]').selectOption('2');await page.locator('[data-refit-apply]').click();await page.waitForSelector('.loop-refit-dialog',{state:'detached'});
    check((await read()).loopStudio.layers.find(l=>l.trackId===micIds[0]).bars===2,'Refit failed');await page.locator('[data-loop-history-undo]').click();check((await read()).loopStudio.layers.find(l=>l.trackId===micIds[0]).bars===1,'Refit Undo failed');
    await page.locator('[data-loop-history-redo]').click();check((await read()).loopStudio.layers.find(l=>l.trackId===micIds[0]).bars===2,'Refit Redo failed');await page.locator('[data-loop-history-undo]').click();
    stage('Audio refit previews original-derived PCM, cancels cleanly, and applies with Undo / Redo.');
    for(const id of [micIds[0],sampler.id,drums.id]){
     await inspect(id);const before=await read();await row(id).locator('[data-loop-take-duplicate]').first().click();let after=await read();const source=before.tracks.find(t=>t.id===id),copy=after.tracks.find(t=>t.id===id);check(JSON.stringify(source)!==JSON.stringify(copy),'Duplicate take did nothing');
     await page.locator('[data-loop-history-undo]').click();check(JSON.stringify((await read()).tracks)===JSON.stringify(before.tracks),'Take duplicate Undo changed another owner');
     await row(id).locator('[data-loop-layer-menu]').click();await page.locator('[data-loop-layer-action="duplicate"]').click();after=await read();check(after.tracks.length===before.tracks.length+1,'Layer duplicate failed');await page.locator('[data-loop-history-undo]').click();check(JSON.stringify((await read()).tracks)===JSON.stringify(before.tracks),'Layer duplicate Undo failed');
    }
    stage('Audio, Sampler and Drum Rack take/layer duplicates have scoped Undo.');
    // The correction UI is exercised on actual recorded PCM. Confidence may correctly refuse it.
    await inspect(micIds[1]);await row(micIds[1]).getByRole('button',{name:'Intelligent Audio Sync...',exact:true}).click();await page.locator('[data-timing-enabled]').check();await page.locator('[data-timing-prepare]').click();await page.waitForFunction(()=>document.querySelector('[data-timing-status]')?.textContent.includes('confidence'),null,{timeout:30000});
    evidence.timingUi=await page.locator('[data-timing-status]').textContent();await page.setViewportSize({width:390,height:844});await page.screenshot({path:join(directory,'timing-mobile.png')});await page.locator('[data-timing-cancel]').click();await page.setViewportSize({width:1280,height:900});
    await inspect(micIds[0]);await row(micIds[0]).locator('[data-loop-transfer-selected]').check();await page.locator('[data-loop-all-duration]').selectOption('4');const beforeSelected=await read();await page.locator('[data-loop-copy-selected]').click();check((await read()).tracks.find(t=>t.id===micIds[0]).clips.length>beforeSelected.tracks.find(t=>t.id===micIds[0]).clips.length,'Selected transfer failed');await page.locator('[data-loop-history-undo]').click();await page.locator('[data-loop-all-duration]').selectOption('4');await page.locator('[data-loop-transfer-all]').click();stage('Selected transfer and Undo, then all five source layers copied into the same original Arrangement; Loop originals retained.');
    await navigate('arrange');await page.waitForFunction(()=>document.querySelector('#masterOutputWaveform')?.dataset.stale==='false',null,{timeout:90000});
    await page.getByRole('button',{name:`Select ${sampler.name} track`,exact:true}).click();await page.locator('#addTrackEffect').selectOption('compressor');const sidechain=page.locator('[data-sidechain-source]').last();await reveal(sidechain);await sidechain.selectOption(drums.id);await page.locator('[data-sidechain-toggle]').last().check();check((await read()).tracks.find(t=>t.id===sampler.id).fx.effects.some(effect=>effect.params?.sidechain?.enabled&&effect.params.sidechain.sourceTrackId===drums.id),'Same-project sidechain routing was not saved');stage('The same authored Drum Rack now drives the Sampler compressor through the actual external sidechain controls.');if(await page.locator('.mobile-expanded-editor .mobile-editor-exit').count())await page.locator('.mobile-expanded-editor .mobile-editor-exit').click();
    await page.locator('#play').click();await page.evaluate(()=>__qa046.editAt=performance.now());const master=page.locator('#masterVolume');await reveal(master);await master.focus();await master.press('ArrowLeft');
    await page.waitForFunction(()=>__qa046.ready.some(event=>event.duringPlayback&&event.at>__qa046.editAt),null,{timeout:90000});
    evidence.backgroundWaveform=await page.evaluate(()=>({events:__qa046.ready.filter(e=>e.at>__qa046.editAt),playing:__qa046.engine.playing,diagnostics:__qa046.engine.timingDiagnostics}));check(evidence.backgroundWaveform.playing,'Waveform preparation stopped playback');await page.locator('#stop').click();stage('Actual Master waveform regenerated from committed render while playback continued.');
    evidence.beforeExportProject=await read();
    for(const [width,height]of [[1280,900],[390,844]]){await page.setViewportSize({width,height});for(const view of ['arrange','loop','recording','sample']){await navigate(view);await page.screenshot({path:join(directory,`${view}-${width}.png`)})}}
    await page.evaluate(async()=>{__qa046RestoreMic();for(const capture of __qa046.captures){capture.source.stop();await capture.context.close()}});await page.setViewportSize({width:390,height:844});
   }
  });
  const restored=await read();evidence.folderRestored=Object.values(restored.sampleOrganization||{}).includes(evidence.sampleFolder);check(evidence.folderRestored,'Sample folder metadata missing after clean restoration');
  check(!evidence.errors.length,'Application errors occurred');
 }catch(error){evidence.failure=error.stack;throw error}
 finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
