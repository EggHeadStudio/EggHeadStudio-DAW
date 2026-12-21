import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function runUiAudit(page,{phase,root,identity,axePath}){
 const directory=join(root,'artifacts','qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={phase,identity,workspaces:[],matrix:[],failures:[]};
 const capture=async name=>{
  const record={name,screenshots:[]};
  for(const [size,width,height]of [['desktop',1280,900],['mobile',390,844]]){
   await page.setViewportSize({width,height});await page.evaluate(()=>{window.scrollTo(0,0);return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))) });
   if(name==='export'||name==='export-range'){
    const geometry=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('#main *')].map(e=>{const r=e.getBoundingClientRect();return{id:e.id,class:String(e.className),right:r.right,width:r.width}}).filter(r=>r.width>0&&r.right>innerWidth+1)}));record.layout||=[];record.layout.push({size,...geometry});if(geometry.scrollWidth>width+1)evidence.failures.push({name:`${name}-${size}-page-overflow`,geometry});
   }
   if(name==='sample')await page.waitForFunction(()=>{
    const canvas=document.querySelector('#sampleWave'),end=document.querySelector('#endMarker'),start=document.querySelector('#startMarker'),viewport=document.querySelector('#waveViewport');
    const frames=Number(canvas.dataset.length),expectedEnd=Number(canvas.dataset.end)/frames*canvas.clientWidth,expectedStart=Number(canvas.dataset.start)/frames*canvas.clientWidth;
    const expectedWidth=Math.max(280,viewport.clientWidth)*Number(document.querySelector('#waveZoom').value);
    return frames>0&&Math.abs(canvas.clientWidth-expectedWidth)<1&&Math.abs(parseFloat(end.style.left)-expectedEnd)<1&&Math.abs(parseFloat(start.style.left)-expectedStart)<1;
   },null,{timeout:10000});
   if(name==='sample'){
    record.sampleGeometry||=[];
    record.sampleGeometry.push(await page.evaluate(()=>{
     const canvas=document.querySelector('#sampleWave');
     return{viewport:innerWidth,viewportWidth:document.querySelector('#waveViewport').clientWidth,zoom:Number(document.querySelector('#waveZoom').value),canvasWidth:canvas.clientWidth,startFrame:Number(canvas.dataset.start),endFrame:Number(canvas.dataset.end),frames:Number(canvas.dataset.length),startPixel:parseFloat(document.querySelector('#startMarker').style.left),endPixel:parseFloat(document.querySelector('#endMarker').style.left)};
    }));
   }
   await page.screenshot({path:join(directory,`${name}-${size}.png`),fullPage:!name.endsWith('performance'),timeout:15000});
   record.screenshots.push(`${name}-${size}.png`);
   if(axePath&&size==='mobile'){
    if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:axePath});
    record.accessibility=await page.evaluate(async()=>{
     const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});
     return{version:axe.version,violations:result.violations.map(item=>({id:item.id,impact:item.impact,description:item.description,nodes:item.nodes.map(node=>({target:node.target,summary:node.failureSummary}))})),incomplete:result.incomplete.map(item=>({id:item.id,nodes:item.nodes.length})),passes:result.passes.length};
    });
   }
  }
  evidence.workspaces.push(record);console.log(JSON.stringify({capture:name,phase}));
 };
 const navigate=async view=>{await page.evaluate(view=>document.querySelector(`[data-view="${view}"]`)?.click(),view);await page.waitForTimeout(150)};
 const attempt=async(name,action)=>{try{await action()}catch(error){evidence.failures.push({name,error:error.message});console.error(name,error.message)}};
 try{
  evidence.composition=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(module=>module.createFourSourceClosure()));
  await page.evaluate(()=>document.querySelector('#stop').click());
  await navigate('loop');await capture('loop');
  await navigate('arrange');await capture('arrangement');
  // Select performed instrument clips using their actual Arrangement editor entry.
  for(const [type,view]of [['sampler','keys'],['drumRack','rack']])await attempt(view,async()=>{
   await page.setViewportSize({width:1280,height:900});await navigate('arrange');
   await page.evaluate(type=>{
    const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track[type]);
    const clip=track.clips.find(clip=>!clip.loopStudio&&clip.kind==='instrument');
    const element=document.querySelector(`[data-clip="${clip.id}"]`);element.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
   },type);
   await capture(view==='keys'?'sampler-piano':'drum-sequencer');
   await page.locator('.performance-mode-launch').click();
   if(await page.locator('.mobile-orientation-prompt[open]').count())await page.locator('[data-orientation-continue]').click();
   const playable=page.locator(view==='keys'?'.performance-key.white':'.performance-pad:not(:disabled)').first();
   await playable.dispatchEvent('pointerdown',{pointerId:41,pointerType:'touch',button:0,bubbles:true});
   await page.waitForTimeout(120);
   const sounding=await page.evaluate(()=>{
    const item=[...(globalThis.__ehsAudioAnalyzers||[])].reverse().find(item=>item.context instanceof AudioContext&&item.context.state==='running');
    const data=new Float32Array(item.analyser.fftSize);item.analyser.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));
   });
   if(sounding<.001)throw new Error(`${view} performance produced no PCM`);
   await playable.dispatchEvent('pointercancel',{pointerId:41,pointerType:'touch',bubbles:true});
   await capture(`${view}-performance`);
   evidence.workspaces.at(-1).performancePcmPeak=sounding;
   await page.setViewportSize({width:844,height:390});await page.screenshot({path:join(directory,`${view}-performance-landscape.png`)});
   if(view==='rack'&&phase!=='before'){
    await page.locator('[data-edit-pad]').click();
    if(await page.locator('.pad-inspector-disclosure').getAttribute('open')===null)throw new Error('Performance return did not open selected pad inspector');
    await capture('rack-inspector');
   }else await page.locator('.mobile-focus-done').click();
  });
  for(const view of ['recording','master','export'])await attempt(view,async()=>{
   await navigate(view);
   if(view==='master'){
    await page.locator('#renderMasterPreview').click();
    await page.waitForFunction(()=>document.querySelector('#masterRenderStatus')?.textContent.startsWith('Rendered '),null,{timeout:20000});
    await page.locator('#masterMode').selectOption('advanced');
   }
   await capture(view);
  });
  await attempt('sample',async()=>{
   await page.setViewportSize({width:1280,height:900});await navigate('arrange');
   const bytes=await page.evaluate(async()=>{
    const build=document.querySelector('meta[name="ehs-build"]').content,{toWav}=await import(`/assets/${build}/src/audio.js`);
    const context=new OfflineAudioContext(2,48000,48000),buffer=context.createBuffer(2,48000,48000);
    for(let c=0;c<2;c++)for(let i=0;i<48000;i++)buffer.getChannelData(c)[i]=.2*Math.sin(2*Math.PI*(c?330:220)*i/48000)*Math.exp(-i/24000);
    return Array.from(new Uint8Array(await toWav(buffer).arrayBuffer()));
   });
   await navigate('sample');
   const chooser=page.waitForEvent('filechooser');await page.locator('#loadSample').click();
   await(await chooser).setFiles({name:'QA04 stereo source.wav',mimeType:'audio/wav',buffer:Buffer.from(bytes)});
   await page.waitForFunction(()=>Number(document.querySelector('#sampleWave')?.dataset.length)>0);
   await capture('sample');
  });
  await navigate('arrange');
  if(phase!=='before'){
   await attempt('export-scope',async()=>{
    await page.setViewportSize({width:390,height:844});await navigate('export');
    await page.locator('#exportEditRange').click();
    await page.locator('#masterRangeStart').fill('0');await page.locator('#masterRangeStart').dispatchEvent('change');
    await page.locator('#masterRangeEnd').fill('4');await page.locator('#masterRangeEnd').dispatchEvent('change');
    await navigate('export');
    if(!await page.locator('.export-scope').textContent().then(text=>text.includes('Selected Master range')))throw new Error('Range scope is not announced');
    await capture('export-range');
    await page.locator('#exportFullSong').click();
    const range=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')).masterRange);
    if(range)throw new Error('Full-song reset did not persist');
    evidence.scopeReset=true;
   });
   await attempt('project-menu',async()=>{
    await page.locator('.project-menu>summary').click();await page.locator('#saveEhs').focus();await page.keyboard.press('Escape');
    if(await page.locator('.project-menu').getAttribute('open')!==null)throw new Error('Project menu did not close on Escape');
    if(!await page.locator('.project-menu>summary').evaluate(e=>e===document.activeElement))throw new Error('Project menu did not restore focus');
    await page.locator('.project-menu>summary').click();await capture('project');await page.keyboard.press('Escape');
    evidence.projectMenuEscape=true;
   });
   await attempt('musical-grid-label',async()=>{
    await navigate('arrange');await page.evaluate(()=>{
     const project=JSON.parse(localStorage.getItem('pulse-project')),track=project.tracks.find(track=>track.sampler),clip=track.clips.find(clip=>!clip.loopStudio&&clip.kind==='instrument');
     document.querySelector(`[data-clip="${clip.id}"]`).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
    });
    if(await page.locator('#pianoGrid').inputValue()==='')throw new Error('Current Grid must have a selected label');
    await page.locator('#pianoGrid').selectOption('.0625');
    if(await page.locator('#pianoGrid option:checked').textContent()!=='1/64 note')throw new Error('1/64 grid label incorrect');
    evidence.gridLabel=true;
   });
  }
  for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390],[1280,900],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const view of ['arrange','loop','sample','recording','master','export']){
    await navigate(view);
    evidence.matrix.push(await page.evaluate(({width,height,view})=>({width,height,view,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth+1,transportVisible:!!document.querySelector(view==='loop'?'[data-loop-play]':'#play')?.getClientRects().length}),{width,height,view}));
   }
  }
 }finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
 if(evidence.matrix.some(row=>row.overflow||!row.transportVisible))throw new Error('Viewport matrix has an overflow or missing transport');
 if(evidence.failures.length)throw new Error(`UI audit has ${evidence.failures.length} unfinished workspace operations; see evidence.json`);
}
