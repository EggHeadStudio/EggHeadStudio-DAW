import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,join} from 'node:path';
const dir=resolve('artifacts/qa04/qa046/owner-addendum');await mkdir(dir,{recursive:true});
const bin=process.env.PATH.split(';').find(p=>p.includes(`${sep}_npx${sep}`)&&p.endsWith(`${sep}node_modules${sep}.bin`));const {chromium}=createRequire(resolve(bin,'..','playwright','package.json'))('playwright');
const guard=setTimeout(()=>{console.error('Owner browser exceeded 240 seconds');process.exit(1)},240000);
const touchMatrix=process.argv.includes('--touch-matrix');
const publicRun=process.argv.includes('--public'),label=publicRun?'public':(process.env.OWNER_LABEL||'before');const evidence={label,errors:[],console:[],takes:[]};let server,browser;
try{
 let origin='https://eggheadstudio.github.io/EggHeadStudio-DAW/';if(!publicRun){server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',resolve('dist'),'--port','0'],{windowsHide:true,stdio:['ignore','pipe','pipe']});const port=await new Promise((res,rej)=>{let o='';server.stdout.on('data',d=>{o+=d;const m=o.match(/QA_SERVER_READY (\d+)/);if(m)res(m[1])});server.on('error',rej)});origin=`http://127.0.0.1:${port}/`}
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(30000);console.log('Browser started: '+label);
 page.on('pageerror',e=>evidence.errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')evidence.console.push(m.text())});await page.goto(origin);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 evidence.loaded=await page.evaluate(async()=>{await navigator.serviceWorker.ready;return{html:document.querySelector('meta[name="ehs-build"]').content,runtimeAssets:[...document.scripts].map(n=>n.src),registrations:await Promise.all((await navigator.serviceWorker.getRegistrations()).map(async r=>({scope:r.scope,active:r.active?.scriptURL,waiting:r.waiting?.scriptURL,installing:r.installing?.scriptURL,version:await new Promise(res=>{if(!r.active)return res(null);const c=new MessageChannel();c.port1.onmessage=e=>res(e.data);r.active.postMessage({type:'EHS_GET_BUILD_VERSION'},[c.port2]);setTimeout(()=>res('timeout'),3000)})})))}});
 const reveal=async l=>{const closed=l.locator('xpath=ancestor::details[not(@open)][last()]');while(await closed.count())await closed.locator(':scope>summary').click()};const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-project')));
 await reveal(page.locator('#newProject'));await page.locator('#newProject').click();if(await page.locator('#newProjectDialog').isVisible())await page.locator('#discardAndNew').click();await page.locator('nav [data-view="loop"]').click();
 await page.screenshot({path:join(dir,label+'-loop-desktop.png')});
 if(label==='before'){await page.setViewportSize({width:390,height:844});await page.screenshot({path:join(dir,label+'-loop-mobile.png')});await page.setViewportSize({width:1280,height:900})}
 await page.evaluate(async()=>{const base=new URL(`assets/${document.querySelector('meta[name="ehs-build"]').content}/src/`,location.href);const {RecordingCapture}=await import(new URL('recording-capture.js',base));const {AudioEngine}=await import(new URL('audio.js',base));const play=AudioEngine.prototype.play;AudioEngine.prototype.play=function(...args){__owner.engine=this;return play.apply(this,args)};const begin=RecordingCapture.prototype.begin;globalThis.__owner={streams:[]};RecordingCapture.prototype.begin=function(...a){__owner.capture=this;__owner.start=a[0];return begin.apply(this,a)};navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),d=c.createMediaStreamDestination(),s=c.createOscillator(),g=c.createGain();s.frequency.value=220;g.gain.value=.08;s.connect(g).connect(d);s.start();await c.resume();__owner.streams.push({c,s});return d.stream}});
 const count=page.locator('[data-loop-count-in]');await reveal(count);await count.selectOption('0');
 if(await page.locator('[data-loop-default-capture-mode]').count())await page.locator('[data-loop-default-capture-mode]').selectOption('smart');
 for(const [index,bars]of [1.12,2.1].entries()){
  const add=page.locator('[data-loop-create="microphone"]');await reveal(add);await add.click();const id=(await read()).loopStudio.layers.at(-1).trackId,row=page.locator(`[data-loop-track="${id}"]`);
  if(!publicRun&&label!=='before'){const focused=await row.locator('[data-loop-mic-record]').evaluate(el=>el===document.activeElement);if(!focused)throw Error('New layer did not focus its Record button');}
  if(await row.locator('[data-loop-capture-mode]').isHidden()){await row.locator('[data-loop-inspect]').click()}
  if(label==='before'||publicRun)await row.locator('[data-loop-capture-mode]').selectOption('smart');
  await row.locator('[data-loop-mic-record]').click();await page.waitForFunction(()=>__owner.capture?.state==='recording');await page.waitForFunction(b=>__owner.capture.context.currentTime*__owner.capture.context.sampleRate>=__owner.start+b*2*__owner.capture.context.sampleRate,bars);
  await row.locator('[data-loop-mic-finish]').click();await page.waitForFunction(id=>JSON.parse(localStorage.getItem('pulse-project')).tracks.find(t=>t.id===id).clips.some(c=>c.loopStudio),id);
  evidence.takes.push((await read()).tracks.find(t=>t.id===id));console.log('Saved microphone '+(index+1));
 }
 if(!publicRun&&label!=='before'){
  evidence.viewports=[];
  for(const [width,height]of [[320,740],[360,800],[390,844],[430,932],[768,1024],[844,390],[1280,900],[1920,1080]]){
   await page.setViewportSize({width,height});await page.locator('.loop-capture-defaults').scrollIntoViewIfNeeded();
   const mode=page.locator('[data-loop-default-capture-mode]');if(!await mode.isVisible())throw Error('Default mode hidden at '+width);if(await mode.inputValue()!=='smart')throw Error('Smart default lost');
   const layerMode=page.locator('[data-loop-capture-mode]').first();await layerMode.scrollIntoViewIfNeeded();if(!await layerMode.isVisible())throw Error('Layer capture hidden at '+width);
   const point=await layerMode.boundingBox();const reachable=await layerMode.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x+p.width/2,p.y+p.height/2)),point);if(!reachable)throw Error('Layer mode intercepted at '+width);
   await page.locator('.loop-studio').evaluate(el=>el.scrollIntoView({block:'start'}));await page.screenshot({path:join(dir,`${label}-loop-${width}.png`)});
   let touchCapture;
   if(touchMatrix){
    const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    const tap=async control=>{await control.scrollIntoViewIfNeeded();await control.evaluate(el=>el.scrollIntoView({block:'center'}));await page.waitForTimeout(80);const r=await control.boundingBox();if(!await control.evaluate((el,r)=>el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),r))throw Error('Touch intercepted at '+width);const p={x:r.x+r.width/2,y:r.y+r.height/2,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
    const id=(await read()).loopStudio.layers.at(-1).trackId,row=page.locator(`[data-loop-track="${id}"]`);await tap(row.locator('[data-loop-mic-record]'));await page.waitForFunction(()=>__owner.capture?.state==='recording');await page.waitForFunction(()=>__owner.capture.context.currentTime*__owner.capture.context.sampleRate>=__owner.start+1.1*__owner.capture.context.sampleRate);
    if(!await page.locator('[data-loop-default-capture-mode]').isDisabled())throw Error('Capture default did not lock');
    await page.screenshot({path:join(dir,`${label}-recording-${width}.png`)});await tap(page.locator('.loop-safety-dock').getByRole('button',{name:'Finish',exact:true}));await page.waitForFunction(()=>__owner.capture.state==='finished'||document.querySelector('[data-loop-mic-record]:disabled')===null);
    await page.waitForFunction(()=>!document.querySelector('[data-loop-track][data-capturing="true"]'));const keeper=await page.locator('[data-loop-track]').first().locator('[data-loop-state]').textContent();if(keeper!=='Playing')throw Error('Previous layer not playing after mobile take');
    const clip=(await read()).tracks.find(t=>t.id===id).clips.find(c=>c.loopStudio);if(clip.loopBars!==1)throw Error('Touch Smart length mismatch');touchCapture={recordAndFinish:true,bars:clip.loopBars,previousLayerState:keeper,engine:await page.evaluate(()=>({playing:__owner.engine.playing,context:__owner.engine.ctx.state,seconds:__owner.engine.ctx.currentTime}))};await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();
   }
   evidence.viewports.push({width,height,modeVisible:true,layerModeReachable:true,touchCapture});
  }
  await page.setViewportSize({width:1280,height:900});
 }
 await page.locator('[data-loop-stop]').click();await page.locator('[data-loop-transfer-all]').click();await page.locator('nav [data-view="arrange"]').click();await page.waitForTimeout(7000);
 const inspectWave=async()=>page.evaluate(()=>{const c=document.querySelector('#masterOutputWaveform');let pixels=0;if(c?.width){const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<a.length;i+=4)if(a[i])pixels++}return{status:document.querySelector('#masterWaveformStatus')?.textContent,title:document.querySelector('#masterWaveformStatus')?.title,width:c?.width,height:c?.height,pixels}});
 evidence.beforePlay=await inspectWave();await page.locator('.master-track-row').scrollIntoViewIfNeeded();await page.screenshot({path:join(dir,label+'-master-before-play.png')});await page.locator('#play').click();await page.waitForTimeout(1500);evidence.playing=await inspectWave();await page.locator('#stop').click();await page.waitForTimeout(3000);evidence.stopped=await inspectWave();await page.screenshot({path:join(dir,label+'-master-stopped.png')});
 await writeFile(join(dir,label+'-evidence.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify({loaded:evidence.loaded,wave:evidence.beforePlay,errors:evidence.errors,console:evidence.console}));
}catch(e){evidence.failure=e.stack;await writeFile(join(dir,label+'-failure.json'),JSON.stringify(evidence,null,2));throw e}finally{await browser?.close();server?.kill();clearTimeout(guard)}
