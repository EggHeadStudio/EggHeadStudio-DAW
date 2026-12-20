import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function runUiAudit(page,{phase,root,identity,axePath}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,cases:[],failures:[]};
 const check=(condition,message)=>{if(!condition)throw Error(message)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 const material=project=>JSON.stringify({tracks:project.tracks,loopStudio:project.loopStudio});
 const cdp=await page.context().newCDPSession(page);
 const activate=async(locator,touch)=>{
  if(!touch)return locator.click();
  await locator.scrollIntoViewIfNeeded();await locator.evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const r=await locator.boundingBox();check(r,'Missing touch target');const p={x:r.x+r.width/2,y:r.y+r.height/2};
  check(await locator.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x,p.y)),p),'Touch target intercepted');
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 try{
  await page.evaluate(()=>{globalThis.__ehsLifecycleConfirm=window.confirm});
  evidence.composition=await page.evaluate(()=>import('/tests/functional-closure-browser.js').then(m=>m.createFourSourceClosure()));
  await page.evaluate(()=>{window.confirm=globalThis.__ehsLifecycleConfirm;document.querySelector('#stop').click();document.querySelector('[data-view="loop"]').click()});
  const baseline=await read(),ids=baseline.loopStudio.layers.map(layer=>layer.trackId);
  for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390],[1280,900],[1920,1080]]){
   await page.setViewportSize({width,height});const touch=width<1000;
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:join(directory,`loop-viewport-${width}.png`)});
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document overflow');
   for(const id of ids){
    const before=await read(),row=()=>page.locator(`[data-loop-track="${id}"]`);
    const menu=async()=>activate(row().locator('[data-loop-layer-menu]'),touch);
    const action=async(name,accept)=>{
     await menu();const button=page.locator(`[data-loop-layer-action="${name}"]`);
     if(accept===undefined)return activate(button,touch);
     await activate(button,touch);await page.locator('.loop-layer-confirm').waitFor({state:'visible'});
     await activate(page.locator(accept?'[data-loop-confirm-accept]':'[data-loop-confirm-cancel]'),touch);await page.locator('.loop-layer-confirm').waitFor({state:'detached'});
    };
    await action('remove',false);check(material(await read())===material(before),'Cancel changed project');
    await action('remove',true);let removed=await read();
    check(!removed.loopStudio.layers.some(layer=>layer.trackId===id),'Layer retained');
    const track=removed.tracks.find(track=>track.id===id),original=before.tracks.find(track=>track.id===id);
    check(track&&!track.clips.some(clip=>clip.loopStudio),'Project track removed or Loop clips retained');
    check(JSON.stringify(track.clips)===JSON.stringify(original.clips.filter(clip=>!clip.loopStudio)),'Arrangement copies changed');
    check(JSON.stringify(removed.tracks.filter(track=>track.id!==id))===JSON.stringify(before.tracks.filter(track=>track.id!==id)),'Unrelated tracks changed');
    await activate(page.locator('[data-loop-history-undo]'),touch);check(material(await read())===material(before),'Undo differs');
    await activate(page.locator('[data-loop-history-redo]'),touch);check(material(await read())===material(removed),'Redo differs');
    await activate(page.locator('[data-loop-history-undo]'),touch);
    await action('clear',true);check((await read()).loopStudio.layers.length===before.loopStudio.layers.length,'Clear removed membership');
    await activate(page.locator('[data-loop-history-undo]'),touch);check(material(await read())===material(before),'Clear Undo differs');
    evidence.cases.push({width,height,id,touch,cancel:true,remove:true,clear:true,undo:true,redo:true,arrangementPreserved:true});
   }
  }
  await page.setViewportSize({width:390,height:844});
  const first=page.locator(`[data-loop-track="${ids[0]}"]`);
  await activate(first.locator('[data-loop-layer-menu]'),true);await activate(page.locator('[data-loop-layer-action="later"]'),true);
  const reordered=await read();check(reordered.loopStudio.layers[1].trackId===ids[0],'Reorder failed');
  await activate(page.locator('[data-loop-history-undo]'),true);check(material(await read())===material(baseline),'Reorder Undo differs');
  await activate(first.locator('[data-loop-inspect]'),true);
  const overdub=first.locator('[data-loop-overdub]'),was=await overdub.getAttribute('aria-pressed');await activate(overdub,true);
  check(await overdub.getAttribute('aria-pressed')!==was,'Overdub state stale');check((await overdub.innerText()).includes(was==='true'?'Replace':'On'),'Overdub label stale');
  await activate(overdub,true);await activate(first.locator('[data-loop-inspector-close]'),true);
  await activate(first.locator('[data-loop-layer-menu]'),true);await page.screenshot({path:join(directory,'layer-menu-mobile.png')});
  await page.keyboard.press('Escape');check(await first.locator('[data-loop-layer-menu]').evaluate(el=>document.activeElement===el),'Menu focus not returned');
  if(axePath){await page.addScriptTag({path:axePath});evidence.accessibility=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});check(!evidence.accessibility.length,'Accessibility violations')}
  await page.reload();await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
  check(material(await read())===material(baseline),'Reload metadata differs');evidence.reload=true;
 }catch(error){evidence.failures.push(error.stack);await page.screenshot({path:join(directory,'failure.png')}).catch(()=>{});throw error}
 finally{await cdp.detach();await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
