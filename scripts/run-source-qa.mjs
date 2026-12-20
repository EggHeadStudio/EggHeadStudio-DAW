import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join,sep} from 'node:path';
const root=resolve('.'),directory=resolve(process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/qa044');await mkdir(directory,{recursive:true});
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
const require=createRequire(resolve(bin,'..','playwright','package.json')),{chromium}=require('playwright');
const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
const server=spawn(process.execPath,['tests/qa12-browser-server.mjs',root,'',String(port)],{windowsHide:true,stdio:['ignore','pipe','pipe']});
let browser;const report={sourceRevision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),correspondingBuild:JSON.parse(await readFile('dist/version.json','utf8')).version,gates:[]};
const watchdog=setTimeout(()=>{console.error('Source acceptance exceeded 180 seconds');process.exitCode=1;void browser?.close()},180000);
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Source server startup timeout')),15000);server.stdout.on('data',data=>{if(String(data).includes('Disposable QA server')){clearTimeout(timer);resolve()}});server.once('error',reject)});
 browser=await chromium.launch({executablePath:process.env.EHS_EDGE_PATH||join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe'),headless:true,timeout:20000});
 for(const [module,method]of [['qa02-browser.js','runQA02LibraryAcceptance'],['qa02-browser.js','runQA02InstrumentAcceptance'],['eq-audio-acceptance.js','runEqAudioAcceptance']]){
  const context=await browser.newContext(),page=await context.newPage();page.setDefaultTimeout(20000);
  try{
   await page.goto(`http://127.0.0.1:${port}`);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
   const identity=await page.evaluate(()=>({build:document.querySelector('meta[name="ehs-build"]')?.content||null,script:document.querySelector('script[type=module]').getAttribute('src')}));
   if(identity.build!==null||identity.script!=='./src/app.js')throw Error('Source acceptance loaded built code');
   await page.locator('#play').click();await page.locator('#stop').click();
   const result=await page.evaluate(async({module,method})=>(await import(`/tests/${module}`))[method](),{module,method});report.gates.push({method,identity,result,passed:true});console.log(JSON.stringify({passed:method}));
  }catch(error){report.gates.push({method,passed:false,error:error.stack});console.error(method,error.message)}
  finally{await context.close()}
 }
}finally{clearTimeout(watchdog);await browser?.close().catch(()=>{});server.kill();await writeFile(join(directory,'source-acceptance.json'),JSON.stringify(report,null,2))}
if(report.gates.length!==3||report.gates.some(g=>!g.passed))process.exitCode=1;
