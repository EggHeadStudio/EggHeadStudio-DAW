export async function exerciseArrangementPinch(page){
 const check=(ok,message)=>{if(!ok)throw Error(message)},results=[];
 await page.setViewportSize({width:390,height:844});
 const click=async selector=>{const target=page.locator(selector);for(const parent of await target.locator('xpath=ancestor::details[not(@open)]').all())await parent.locator(':scope>summary').click();await target.click()};
 if(await page.locator('#toggleDevices').getAttribute('aria-expanded')==='true')await click('#toggleDevices');
 await click('#scrollArrangement');
 if(await page.locator('.arrangement-view-menu').evaluate(element=>element.open))await page.locator('.arrangement-view-menu>summary').click();
 await click('#addTrack');await page.locator('#trackName').fill('Pinch empty lane');await page.locator('#trackType').selectOption('audio');await page.locator('#trackSetup button[type=submit]').click();
 const blankId=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')).tracks.at(-1).id);
 const blankSelector=`.track-row:has([data-track-menu="${blankId}"]) .lane`;
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 const geometry=()=>page.evaluate(()=>{const ruler=document.querySelector('#ruler'),ticks=[...ruler.querySelectorAll('span')],arrangement=document.querySelector('.arrangement');return{width:parseFloat(ruler.style.width),left:ruler.getBoundingClientRect().left,beat:parseFloat(ticks[1].style.left)-parseFloat(ticks[0].style.left),scrollLeft:arrangement.scrollLeft,scrollTop:arrangement.scrollTop}});
 try{
  for(const [surface,selector]of [['ruler','#ruler'],['clip','.clip'],['brace','.arrangement-loop'],['blank lane',blankSelector]])for(const cancel of [false,true]){
   const target=page.locator(selector).first();await target.scrollIntoViewIfNeeded();
   await page.locator('.arrangement').evaluate(e=>{e.scrollLeft=80});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const point=await target.evaluate((element,{surface,selector})=>{
    const r=element.getBoundingClientRect(),a=element.closest('.arrangement').getBoundingClientRect(),label=document.querySelector('.track-label').getBoundingClientRect();
    const left=Math.max(r.left,a.left,label.right)+10,right=Math.min(r.right,a.right,innerWidth)-10,top=Math.max(r.top,a.top,58)+2,bottom=Math.min(r.bottom,a.bottom,innerHeight-60)-2;
    for(let y=top;y<=bottom;y+=4)for(let x=left;x+80<=right;x+=12){const hits=[document.elementFromPoint(x,y),document.elementFromPoint(x+80,y)],matches=hits.every(hit=>surface==='blank lane'?hit===element:hit?.closest(selector)===element);if(matches)return{x,y,firstHit:hits[0].outerHTML.slice(0,200)}}
    return null;
   },{surface,selector});
   check(point,`No unobstructed actual ${surface} pinch target`);const {x,y,firstHit}=point,mid=x+40;
   const before=await geometry();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1},{x:x+80,y,id:2}]});
   for(let step=1;step<=5;step++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-2*step,y,id:1},{x:x+80+2*step,y,id:2}]});await page.waitForTimeout(20)}
   await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const after=await geometry(),midBeatBefore=(mid-before.left)/before.beat,midBeatAfter=(mid-after.left)/after.beat;
   if(cancel)check(Math.abs(after.width-before.width)<1&&Math.abs(after.scrollLeft-before.scrollLeft)<=1&&after.scrollTop===before.scrollTop,`Pinch cancel failed on ${surface}`);
   else{check(Math.abs(after.width/before.width-1.25)<.005,`Pinch ratio failed on ${surface}: ${after.width/before.width}`);check(Math.abs(midBeatAfter-midBeatBefore)<=2/after.beat,`Pinch midpoint drift on ${surface}`)}
   results.push({surface,cancel,firstHit,before,after,midBeatBefore,midBeatAfter});
  }
 }finally{await cdp.detach()}
 return results;
}
