const port=process.argv[2]||'9228',origin=process.argv[3]||'http://127.0.0.1:8767',module=process.argv[4],method=process.argv[5],input=process.argv[6]||'null';
const parsedInput=JSON.parse(input.startsWith('base64:')?Buffer.from(input.slice(7),'base64').toString('utf8'):input);
const viewport=parsedInput&&typeof parsedInput==='object'&&'__viewport'in parsedInput?parsedInput.__viewport:null;
const argument=viewport?parsedInput.argument??null:parsedInput;
if(!module?.startsWith('./tests/')||!method)throw new Error('Pass a local browser test module and exported function.');
const fetchWithTimeout=(url,ms=5000)=>Promise.race([fetch(url),new Promise((_,reject)=>setTimeout(()=>reject(new Error(`CDP endpoint timed out after ${ms} ms: ${url}`)),ms))]);
const targets=await(await fetchWithTimeout(`http://localhost:${port}/json/list`)).json(),originUrl=new URL(origin),target=targets.find(item=>item.type==='page'&&(()=>{try{return new URL(item.url).origin===originUrl.origin}catch{return false}})())||targets.find(item=>item.type==='page'&&item.url==='about:blank');
if(!target)throw new Error(`No usable CDP page target on port ${port}. Open an isolated browser at about:blank or ${originUrl.origin}. Targets: ${targets.filter(item=>item.type==='page').map(item=>item.url).join(', ')||'(none)'}`);
const socket=new WebSocket(target.webSocketDebuggerUrl);
await Promise.race([new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',()=>reject(new Error(`Could not connect to CDP page ${target.url}`)),{once:true})}),new Promise((_,reject)=>setTimeout(()=>reject(new Error(`CDP websocket connect timed out for ${target.url}`)),5000))]);
const requests=new Map(),contexts=new Map();let sequence=0,created=0,destroyed=0;
socket.addEventListener('message',event=>{
 const message=JSON.parse(event.data);
 if(message.method==='WebAudio.contextCreated'){contexts.set(message.params.context.contextId,message.params.context.contextType);created++}
 if(message.method==='WebAudio.contextDestroyed'){contexts.delete(message.params.contextId);destroyed++}
 const request=requests.get(message.id);if(!request)return;requests.delete(message.id);if(message.error)request.reject(new Error(JSON.stringify(message.error)));else request.resolve(message.result);
});
const send=(name,params={},timeoutMs=10000)=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{requests.delete(id);reject(new Error(`CDP command ${name} timed out after ${timeoutMs} ms for ${target.url}`))},timeoutMs);requests.set(id,{resolve:value=>{clearTimeout(timer);resolve(value)},reject:error=>{clearTimeout(timer);reject(error)}});socket.send(JSON.stringify({id,method:name,params}))});
const evaluate=async(expression,awaitPromise=false)=>{const response=await send('Runtime.evaluate',{expression,awaitPromise,returnByValue:true,userGesture:true},awaitPromise?305000:10000);if(response.exceptionDetails)throw new Error(response.exceptionDetails.exception?.description||JSON.stringify(response.exceptionDetails));return response.result.value};
let timer;
try{
 await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{if(!globalThis.AudioNode)return;const original=AudioNode.prototype.connect,start=OscillatorNode.prototype.start,bufferStart=AudioBufferSourceNode.prototype.start;globalThis.__ehsAudioAnalyzers=[];globalThis.__ehsScheduledOscillators=[];globalThis.__ehsScheduledBufferSources=[];AudioNode.prototype.connect=function(destination,...args){if(destination===this.context?.destination&&this instanceof AnalyserNode&&!this.context.__ehsAudioTap){this.context.__ehsAudioTap=true;const sum=this.context.createGain(),analyser=this.context.createAnalyser();analyser.fftSize=2048;original.call(this,sum);original.call(sum,analyser);original.call(analyser,destination);globalThis.__ehsAudioAnalyzers.push({context:this.context,analyser,source:this});return analyser}return original.call(this,destination,...args)};OscillatorNode.prototype.start=function(at=0,...args){globalThis.__ehsScheduledOscillators.push({context:this.context,at});return start.call(this,at,...args)};AudioBufferSourceNode.prototype.start=function(at=0,...args){globalThis.__ehsScheduledBufferSources.push({context:this.context,at,duration:this.buffer?.duration});return bufferStart.call(this,at,...args)}})()`});
 if(viewport)await send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:viewport.deviceScaleFactor||1,mobile:Boolean(viewport.mobile)});
 await send('Page.navigate',{url:origin});
 if(process.env.EHS_GRAPH_DIAGNOSTICS)await send('WebAudio.enable');
 const deadline=Date.now()+15000;
 while(!await evaluate("document.querySelector('#toast')?.textContent.startsWith('Ready.')")){
  if(Date.now()>deadline)throw new Error('Application did not load.');await new Promise(resolve=>setTimeout(resolve,100));
 }
 const expectedBuild=process.env.EHS_EXPECTED_BUILD,expectedFixture=process.env.EHS_EXPECTED_FIXTURE_REVISION;
 if(expectedBuild){
  const actualBuild=await evaluate("document.querySelector('meta[name=\"ehs-build\"]')?.content||null");
  if(actualBuild!==expectedBuild)throw new Error(`Loaded application build ${actualBuild||'(missing)'} does not match expected ${expectedBuild}.`);
  const identity=await fetchWithTimeout(`${originUrl.origin}/__qa__/identity.json`).then(response=>response.json());
  if(identity.buildId!==expectedBuild)throw new Error(`Acceptance server serves build ${identity.buildId}, expected ${expectedBuild}.`);
  if(expectedFixture&&identity.testFixtureRevision!==expectedFixture)throw new Error('Served test fixture revision changed during browser acceptance.');
 }
 const moduleUrl=JSON.stringify(module),exports=await evaluate(`import(${moduleUrl}).then(value=>Object.keys(value))`,true),requiredExports=method.split(',');
 const missingExports=requiredExports.filter(name=>!exports?.includes(name));
 if(!Array.isArray(exports)||missingExports.length)throw new Error(`Browser test export(s) ${missingExports.join(', ')||method} missing from ${module}. Exports: ${JSON.stringify(exports)}`);
 let result;const [prepareMethod,completeMethod]=method.split(',');
 const bounded=value=>Promise.race([value,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Browser check exceeded its 300-second deadline.')),300000)})]);
 if(completeMethod){
  const prepareExpression=`import(${JSON.stringify(module)}).then(module=>module[${JSON.stringify(prepareMethod)}](${argument===null?'':JSON.stringify(argument)}))`,prepared=await bounded(evaluate(prepareExpression,true));
  if(typeof prepared?.trustedClick!=='string')throw new Error('Two-stage browser check preparation did not return a trustedClick selector.');
  const selector=JSON.stringify(prepared.trustedClick),point=await evaluate(`(()=>{const element=document.querySelector(${selector});if(!element)throw new Error('Trusted click target is missing: '+${selector});element.scrollIntoView({block:'center',inline:'center'});const rect=element.getBoundingClientRect();return{x:rect.left+rect.width/2,y:rect.top+rect.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});if(Number.isFinite(prepared.trustedHoldMs)&&prepared.trustedHoldMs>0)await new Promise(resolve=>setTimeout(resolve,Math.min(2000,prepared.trustedHoldMs)));await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',clickCount:1});
  const completeExpression=`import(${JSON.stringify(module)}).then(module=>module[${JSON.stringify(completeMethod)}](${JSON.stringify(prepared)}))`;result=await bounded(evaluate(completeExpression,true));
 }else{const expression=`import(${JSON.stringify(module)}).then(module=>module[${JSON.stringify(method)}](${argument===null?'':JSON.stringify(argument)}))`;result=await bounded(evaluate(expression,true))}
 if(process.env.EHS_GRAPH_DIAGNOSTICS){
  await send('HeapProfiler.collectGarbage');await new Promise(resolve=>setTimeout(resolve,2000));await send('HeapProfiler.collectGarbage');
  console.error(JSON.stringify({createdContexts:created,destroyedContexts:destroyed,remainingContexts:[...contexts]}));
 }
 console.log(JSON.stringify(result));
}catch(error){
 console.error(`Browser check failed at ${target.url}: ${error.message}`);
 throw error;
}finally{clearTimeout(timer);socket.close()}
