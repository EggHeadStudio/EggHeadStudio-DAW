import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
export async function runUiAudit(page,{phase,root,identity,axePath}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,states:[],failures:[]};const check=(ok,message)=>{if(!ok)throw Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const checkNotice=async()=>check(await page.locator('#toast').evaluate(element=>getComputedStyle(element).display==='none'),'Legacy global toast remains visible over Recording safety controls');
 const capture=async state=>{
  const record={state,screenshots:[]};
  for(const [width,height]of [[1280,900],[390,844],[844,390]]){await page.setViewportSize({width,height});if(await page.locator('.mobile-orientation-prompt[open]').count())await page.locator('.mobile-orientation-prompt[open]').getByRole('button',{name:'Continue Editing',exact:true}).click();await checkNotice();await page.screenshot({path:join(directory,`${state}-${width}.png`)});record.screenshots.push(`${state}-${width}.png`);if(['recording','save-failure-recovery'].includes(state)){for(const selector of state==='recording'?['#studioStop','#studioCancel']:['#retryRecordingSave','#downloadBufferedTake']){const hit=await page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});check(hit,`${state} ${selector} obscured at ${width}`)}}}
  if(axePath){if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:axePath});record.axe=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});check(!record.axe.length,JSON.stringify(record.axe))}
  evidence.states.push(record);
 };
 try{
  await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
  await page.locator('[data-view="recording"]').click();await page.locator('#newRecordingTrack').click();
  await capture('idle');await page.locator('#recordingArm').check();await capture('armed');
  await page.locator('#recordingCountIn').selectOption('1');
  await page.evaluate(async()=>{
   const base=`/assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,{RecordingCapture}=await import(base+'recording-capture.js');
   const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices),stop=RecordingCapture.prototype.stop,put=IDBObjectStore.prototype.put;
   globalThis.__stateGates={quota:true,releasePermission:null,releaseFinish:null};
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async(...args)=>{await new Promise(resolve=>__stateGates.releasePermission=resolve);return get(...args)}});
   RecordingCapture.prototype.stop=async function(...args){const result=await stop.apply(this,args);await new Promise(resolve=>__stateGates.releaseFinish=resolve);return result};
   IDBObjectStore.prototype.put=function(...args){if(__stateGates.quota)throw new DOMException('QA storage failure','QuotaExceededError');return put.apply(this,args)};
   __stateGates.restore=()=>{Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:get});RecordingCapture.prototype.stop=stop;IDBObjectStore.prototype.put=put};
  });
  await page.locator('#studioRecord').click();await page.waitForFunction(()=>Boolean(__stateGates.releasePermission));await capture('permission-pending');
  await page.evaluate(()=>__stateGates.releasePermission());await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='count-in');
  // Capture the real count-in once; rotating all sizes would consume its finite musical duration.
  await checkNotice();await page.screenshot({path:join(directory,'count-in-844.png')});evidence.states.push({state:'count-in',screenshots:['count-in-844.png']});
  await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='recording');await capture('recording');
  await page.locator('#studioStop').click();await page.waitForFunction(()=>Boolean(__stateGates.releaseFinish));await capture('finalizing');
  await page.evaluate(()=>__stateGates.releaseFinish());await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='unsaved');await capture('save-failure-recovery');
  const prior=(await read()).tracks.flatMap(t=>t.clips).filter(c=>c.recording).length;
  const download=page.waitForEvent('download');await page.locator('#downloadBufferedTake').click();const file=await download;await file.saveAs(join(directory,'recovery.wav'));
  const recoveryBytes=await readFile(join(directory,'recovery.wav'));evidence.recovery=await page.evaluate(async base64=>{const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),context=new OfflineAudioContext(1,1,48000),buffer=await context.decodeAudioData(bytes.buffer),data=buffer.getChannelData(0);let sum=0,crossings=0;for(let i=0;i<data.length;i++){sum+=data[i]*data[i];if(i&&data[i-1]<=0&&data[i]>0)crossings++}return{frames:buffer.length,sampleRate:buffer.sampleRate,rms:Math.sqrt(sum/data.length),frequency:crossings*buffer.sampleRate/data.length}},recoveryBytes.toString('base64'));check(evidence.recovery.rms>.05&&Math.abs(evidence.recovery.frequency-523.25)<8,'Recovery download changed microphone signal');
  await page.evaluate(()=>__stateGates.quota=false);await page.locator('#retryRecordingSave').click();await page.waitForFunction(()=>document.querySelector('.recording-studio').dataset.recordingState==='idle');
  check((await read()).tracks.flatMap(t=>t.clips).filter(c=>c.recording).length===prior+1,'Retry did not commit exactly one take');await capture('completion');
  const clip=(await read()).tracks.at(-1).clips.find(c=>c.recording),remove=page.locator(`[data-delete-take="${clip.id}"]`);
  for(const parent of await remove.locator('xpath=ancestor::details[not(@open)]').all())await parent.locator(':scope>summary').click();
  await remove.click();await page.locator('[data-action-cancel]').click();await page.locator('.action-confirm').waitFor({state:'detached'});check((await read()).tracks.at(-1).clips.some(c=>c.id===clip.id),'Cancel removed take');
  await remove.click();await page.locator('[data-action-accept]').click();await page.locator('.action-confirm').waitFor({state:'detached'});check(!(await read()).tracks.at(-1).clips.some(c=>c.id===clip.id),'Take removal failed');check(await page.locator('.recording-review h3').evaluate(e=>e===document.activeElement),'Take removal lost review focus');
  await page.setViewportSize({width:1280,height:900});await page.locator('nav [data-view="arrange"]').click();await page.locator('#undoArrangement').click();check((await read()).tracks.at(-1).clips.some(c=>c.id===clip.id),'Take Undo failed');
  evidence.takeRemoval={cancel:true,remove:true,undo:true};
 }catch(error){evidence.failures.push(error.stack);throw error}
 finally{await page.evaluate(()=>globalThis.__stateGates?.restore()).catch(()=>{});await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
