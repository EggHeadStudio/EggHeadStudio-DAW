export async function measureWorkspaceUi(page){
 const measurements={method:'Desktop Edge, two animation frames after actual workspace click; no CPU throttling; memory is usedJSHeapSize without forced GC',switches:[],loops:[]};
 await page.evaluate(()=>{globalThis.__uiLongTasks=[];globalThis.__uiObserver=new PerformanceObserver(list=>__uiLongTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration}))));__uiObserver.observe({type:'longtask',buffered:false})});
 for(let cycle=0;cycle<3;cycle++)for(const view of ['arrange','loop','sample','recording','master','export']){
  measurements.switches.push(await page.evaluate(({view,cycle})=>new Promise(resolve=>{const start=performance.now();document.querySelector(`[data-view="${view}"]`).click();requestAnimationFrame(()=>requestAnimationFrame(()=>resolve({view,cycle,milliseconds:performance.now()-start,heap:performance.memory?.usedJSHeapSize}))) }),{view,cycle}));
 }
 measurements.longTasks=await page.evaluate(()=>{__uiObserver.disconnect();return __uiLongTasks});
 const original=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 try{
  for(const count of [4,8,16]){
   await page.evaluate(({original,count})=>{
    const project=structuredClone(original),seed=project.tracks;
    project.tracks=Array.from({length:count},(_,i)=>{const track=structuredClone(seed[i%seed.length]);track.id=`perf-${i}`;track.name=`Measured layer ${i+1}`;for(const effect of track.fx?.effects||[])if(effect.params?.sidechain?.sourceTrackId){const source=seed.findIndex(item=>item.id===effect.params.sidechain.sourceTrackId);if(source>=0)effect.params.sidechain.sourceTrackId=`perf-${(Math.floor(i/seed.length)*seed.length+source)%count}`}return track});
    project.loopStudio.layers=project.tracks.map((track,i)=>({...structuredClone(original.loopStudio.layers[i%original.loopStudio.layers.length]),trackId:track.id}));delete project.loopStudio.backing;
    localStorage.setItem('pulse-project',JSON.stringify(project));
   },{original,count});
   await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
   await page.evaluate(()=>document.querySelector('[data-view="loop"]').click());
   await page.locator('[data-loop-play]').click();await page.waitForFunction(()=>document.querySelector('[data-loop-play]')?.getAttribute('aria-label')==='Pause loops');
   const frames=await page.evaluate(()=>new Promise(resolve=>{const intervals=[];let previous=performance.now();const tick=now=>{intervals.push(now-previous);previous=now;if(intervals.length===120)resolve({intervals,heap:performance.memory?.usedJSHeapSize,cards:document.querySelectorAll('.loop-card').length});else requestAnimationFrame(tick)};requestAnimationFrame(tick)}));
   await page.locator('[data-loop-stop]').click();measurements.loops.push({count,...frames});
  }
 }finally{await page.evaluate(original=>localStorage.setItem('pulse-project',JSON.stringify(original)),original);await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'))}
 return measurements;
}
