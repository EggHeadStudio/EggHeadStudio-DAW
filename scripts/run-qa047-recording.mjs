import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {runRecordingBrowserAcceptance} from '../tests/recording-browser-acceptance.js';
const directory=resolve(process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/qa047/recording');await mkdir(directory,{recursive:true});
const {chromium}=createRequire(process.env.EHS_PLAYWRIGHT_PACKAGE)('playwright');
const server=spawn(process.execPath,['scripts/qa-acceptance-server.mjs','--port','0'],{windowsHide:true,stdio:['ignore','pipe','pipe']});let browser;const report={errors:[]};
const timeout=setTimeout(()=>{console.error('Recording acceptance exceeded 120 seconds');void browser?.close()},120000);
try{
 const port=await new Promise((resolve,reject)=>{let output='';server.stdout.on('data',data=>{output+=data;const m=output.match(/QA_SERVER_READY (\d+) (\{[^\r\n]+\})/);if(m){report.identity=JSON.parse(m[2]);resolve(m[1])}});server.on('error',reject)});
 report.fixtureSha256=createHash('sha256').update(await readFile('tests/recording-browser-acceptance.js')).digest('hex');browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',error=>report.errors.push(error.stack));
 await page.goto(`http://127.0.0.1:${port}/`);await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Ready.'));
 report.result=await runRecordingBrowserAcceptance(page);if(report.errors.length)throw Error(report.errors.join('\n'));report.passed=true;await page.screenshot({path:join(directory,'recording-latency.png')});
}catch(error){report.failure=error.stack;throw error}
finally{clearTimeout(timeout);await browser?.close();server.kill();await writeFile(join(directory,'recording-latency.json'),JSON.stringify(report,null,2))}
