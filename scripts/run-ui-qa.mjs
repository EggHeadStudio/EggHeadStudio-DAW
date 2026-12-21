import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {access,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const distribution=resolve(root,process.env.EHS_UI_QA_DIST||'dist');
const edgeCandidates=[process.env.EHS_EDGE_PATH,join(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)','Microsoft/Edge/Application/msedge.exe'),join(process.env.ProgramFiles||'C:\\Program Files','Microsoft/Edge/Application/msedge.exe')].filter(Boolean);
let edgePath;for(const candidate of edgeCandidates){try{await access(candidate);edgePath=candidate;break}catch{}}
if(!edgePath)throw new Error('Microsoft Edge was not found. Set EHS_EDGE_PATH.');
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
if(!bin)throw new Error('Playwright package not found in npm exec PATH. Run through npm run qa:connected.');
const require=createRequire(resolve(bin,'..','playwright','package.json')),{chromium}=require('playwright');
const freePort=async()=>{const server=createServer();await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));const port=server.address().port;await new Promise(resolve=>server.close(resolve));return port};
const startServer=async()=>{
 const child=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--dist',distribution,'--port','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
 const ready=await new Promise((resolve,reject)=>{let output='',timer=setTimeout(()=>reject(new Error('QA server startup timeout.')),15000);child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(match){clearTimeout(timer);resolve({port:Number(match[1]),identity:JSON.parse(match[2])})}});child.stderr.on('data',chunk=>process.stderr.write(chunk));child.once('error',reject)});
 return{child,...ready};
};
const servers=[];let context;let profile;
const mode=process.argv[2]||'before';
const watchdog=setTimeout(()=>{console.error(`Acceptance mode ${mode} exceeded its 600-second bound.`);process.exitCode=1;void context?.close()},600000);
try{
 const first=await startServer(),second=await startServer();servers.push(first,second);
 const origin=`http://127.0.0.1:${first.port}`,cleanOrigin=`http://127.0.0.1:${second.port}`;
 const version=await fetch(`${origin}/__qa__/identity.json`).then(response=>response.json());
 const fixtureFiles=['tests/loop-studio-browser.js','tests/run-browser-check.mjs','tests/mobile-production-browser.js','tests/workspace-portable-browser.js','tests/workspace-transport-browser.js','tests/eq-project-browser.js','tests/live-looping-browser.js','tests/functional-closure-browser.js','tests/pwa-closure-browser.js','tests/functional-closure-host.js'];
 const fixtureHash=createHash('sha256');for(const fixture of fixtureFiles){fixtureHash.update(fixture).update('\0').update(await(await import('node:fs/promises')).readFile(join(root,fixture))).update('\0')}
 if(version.testFixtureRevision!==fixtureHash.digest('hex'))throw new Error('Built server fixture revision does not match the connected acceptance fixtures.');
 if(version.buildId!==JSON.parse(await(await import('node:fs/promises')).readFile(join(distribution,'version.json'),'utf8')).version)throw new Error('Built application identity mismatch.');
 console.log(JSON.stringify({package:'QA-04 workspace UI acceptance',phase:mode,origin,buildId:version.buildId,fixtureRevision:version.testFixtureRevision,sourceRevision:version.sourceRevision,edgePath}));
 profile=await mkdtemp(join(tmpdir(),'ehs-qa04-ui-'));
 context=await chromium.launchPersistentContext(profile,{executablePath:edgePath,headless:true,acceptDownloads:true,viewport:{width:1280,height:1000},args:['--no-first-run','--no-default-browser-check','--disable-background-networking']});
 const page=context.pages()[0]||await context.newPage();
 context.setDefaultTimeout(20000);context.setDefaultNavigationTimeout(20000);
 await page.addInitScript(()=>{if(!globalThis.AudioNode)return;const original=AudioNode.prototype.connect;globalThis.__ehsOfflineTaps=[];globalThis.__ehsAudioAnalyzers=globalThis.__ehsOfflineTaps;AudioNode.prototype.connect=function(destination,...args){if(destination===this.context?.destination&&this instanceof AnalyserNode&&!this.context.__ehsOfflineTap){this.context.__ehsOfflineTap=true;const sum=this.context.createGain(),tap=this.context.createAnalyser();tap.fftSize=8192;original.call(this,sum);original.call(sum,tap);original.call(tap,destination);globalThis.__ehsOfflineTaps.push({context:this.context,tap,analyser:tap});return tap}return original.call(this,destination,...args)}});
 await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'),null,{timeout:20000});
 const engines={edge:context.browser()?.version()};
 for(const name of ['firefox','webkit']){try{const browser=await require('playwright')[name].launch({headless:true,timeout:10000});engines[name]={available:true,version:browser.version()};await browser.close()}catch(error){engines[name]={available:false,error:error.message.split('\n')[0]}}}
 let axePath;try{axePath=require.resolve('axe-core/axe.min.js')}catch{}
 const uiHash=createHash('sha256');for(const file of ['scripts/run-ui-qa.mjs','tests/ui-audit-host.js','tests/ui-completion-host.js','tests/ui-performance-host.js','tests/ui-loop-lifecycle-host.js','tests/ui-studio-transform-host.js','tests/ui-engineering-host.js','tests/ui-journeys-host.js','tests/ui-recording-states-host.js','tests/ui-arrangement-gestures-host.js','tests/mobile-arrangement-browser.js','tests/arrangement-pinch-browser.js','tests/device-parameter-browser.js','tests/mobile-production-matrix.js','tests/ui-qa045-host.js','tests/ui-qa046-host.js'])uiHash.update(await(await import('node:fs/promises')).readFile(join(root,file)));
 const {runUiAudit}=await import(mode.endsWith('intelligent-production')?'../tests/ui-qa046-host.js':(mode.endsWith('intelligence')||mode.includes('qa045/development')||mode==='qa045/before')?'../tests/ui-qa045-host.js':mode.includes('arrangement-gestures')?'../tests/ui-arrangement-gestures-host.js':mode.includes('recording-states')?'../tests/ui-recording-states-host.js':mode.includes('journeys')?'../tests/ui-journeys-host.js':mode.includes('engineering')?'../tests/ui-engineering-host.js':mode.includes('transform')?'../tests/ui-studio-transform-host.js':mode.includes('lifecycle')?'../tests/ui-loop-lifecycle-host.js':mode.includes('completion')?'../tests/ui-completion-host.js':'../tests/ui-audit-host.js');await runUiAudit(page,{phase:mode,root,cleanOrigin,identity:{...version,uiFixtureRevision:uiHash.digest('hex'),engines},axePath});
}catch(error){if(context){try{const page=context.pages()[0],path=join(root,`artifacts/qa04/${mode}/runner-failure.png`);await page?.screenshot({path,fullPage:true,timeout:10000});const dialogTrace=await page?.evaluate(()=>globalThis.__ehsMobileDialogOpenTrace||[]);console.error(JSON.stringify({failureScreenshot:path,mobileDialogOpenTrace:dialogTrace}))}catch{}}console.error(error.stack||error);process.exitCode=1}
finally{
 clearTimeout(watchdog);
 if(context)await context.close().catch(()=>{});
 for(const server of servers){server.child.kill();await new Promise(resolve=>{if(server.child.exitCode!==null)return resolve();server.child.once('exit',resolve);setTimeout(resolve,1500)})}
 if(profile){const temp=resolve(tmpdir()),target=resolve(profile),prefix=temp.endsWith(sep)?temp:temp+sep;if(!target.startsWith(prefix)||!target.includes('ehs-qa04-ui-'))throw new Error(`Refusing to remove unexpected test profile ${target}`);await rm(target,{recursive:true,force:true})}
}
