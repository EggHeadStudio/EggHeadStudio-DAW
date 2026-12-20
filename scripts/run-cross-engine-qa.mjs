import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const root=resolve('.'),directory=resolve(process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/qa044');await mkdir(directory,{recursive:true});
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
const require=createRequire(resolve(bin,'..','playwright','package.json')),playwright=require('playwright');
const server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
let browser;const report={engines:[]};
try{
 const ready=await new Promise((resolve,reject)=>{let output='';const timer=setTimeout(()=>reject(Error('server timeout')),15000);server.stdout.on('data',data=>{output+=data;const match=output.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(match){clearTimeout(timer);resolve({port:match[1],identity:JSON.parse(match[2])})}});server.once('error',reject)});report.identity=ready.identity;
 for(const name of ['firefox','webkit']){
  const result={name};report.engines.push(result);
  try{
   browser=await playwright[name].launch({headless:true,timeout:20000});result.available=true;result.version=browser.version();
   const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true}),page=await context.newPage();page.setDefaultTimeout(20000);
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto(`http://127.0.0.1:${ready.port}`);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
   result.loadedBuild=await page.locator('meta[name="ehs-build"]').getAttribute('content');
   if(result.loadedBuild!==ready.identity.buildId)throw Error('build identity mismatch');
   result.capabilities=await page.evaluate(()=>({audio:typeof AudioContext,offline:typeof OfflineAudioContext,webkitOffline:typeof webkitOfflineAudioContext,worklet:typeof AudioWorkletNode}));
   if(result.capabilities.offline==='undefined'&&result.capabilities.webkitOffline!=='undefined'){await page.evaluate(()=>globalThis.OfflineAudioContext=globalThis.webkitOfflineAudioContext);result.fixtureAlias='Native webkitOfflineAudioContext';result.capabilities.offline='prefixed-native'}
   if(result.capabilities.offline==='undefined'){result.limitation='Installed Windows engine has no unprefixed OfflineAudioContext; audio acceptance remains open';result.passed=false;result.status='capability-limited';await page.screenshot({path:resolve(directory,`${name}-desktop.png`)});continue}
   result.library=await page.evaluate(()=>import('/tests/qa02-browser.js').then(m=>m.runQA02LibraryAcceptance()));
   await page.screenshot({path:resolve(directory,`${name}-desktop.png`)});
   result.audio=await page.evaluate(()=>import('/tests/eq-audio-acceptance.js').then(m=>m.runEqAudioAcceptance()));
   await page.setViewportSize({width:390,height:844});await page.locator('[data-mobile-switch]').click();await page.locator('[data-mobile-workspace="loop"]').click();
   await page.screenshot({path:resolve(directory,`${name}-phone.png`)});result.pageErrors=errors;
   if(errors.length)throw Error(errors.join('\n'));result.passed=true;
  }catch(error){result.error=error.stack;result.passed=false;console.error(name,error.message)}
  finally{await browser?.close().catch(()=>{});browser=null}
 }
}finally{server.kill();await writeFile(resolve(directory,'browser-engines.json'),JSON.stringify(report,null,2))}
if(report.engines.some(engine=>engine.available&&!engine.passed))process.exitCode=1;
