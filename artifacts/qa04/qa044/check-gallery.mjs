import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {resolve,sep,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve('artifacts/qa04/qa044');
const bin=process.env.PATH.split(';').find(path=>path.includes(`${sep}_npx${sep}`)&&path.endsWith(`${sep}node_modules${sep}.bin`));
const {chromium}=createRequire(resolve(bin,'..','playwright','package.json'))('playwright');
const browser=await chromium.launch({executablePath:join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe'),headless:true});
const report={file:'visual-review.html',checks:[],errors:[]};
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',error=>report.errors.push(error.message));
 await page.goto(pathToFileURL(join(root,'visual-review.html')).href);
 const loaded=async ids=>page.waitForFunction(ids=>ids.every(id=>{const image=document.getElementById(id);return image.complete&&image.naturalWidth>0}),ids);
 const workspaces=await page.locator('#workspace option').evaluateAll(options=>options.map(option=>option.value));
 for(const workspace of workspaces)for(const viewport of ['desktop','mobile']){
  await page.locator('#workspace').selectOption(workspace);await page.locator('#viewport').selectOption(viewport);await loaded(['before','after']);report.checks.push({workspace,viewport});
 }
 const states=await page.locator('#state option').evaluateAll(options=>options.map(option=>option.value));
 for(const state of states){await page.locator('#state').selectOption(state);await loaded(['stateImage']);report.checks.push({state})}
 await page.locator('#natural').check();if(!await page.locator('body').evaluate(element=>element.classList.contains('natural')))throw Error('Natural-height toggle did not apply');
 if(report.errors.length)throw Error(report.errors.join('\n'));report.passed=true;
}catch(error){report.passed=false;report.errors.push(error.stack);throw error}
finally{await browser.close();await writeFile(join(root,'gallery-check.json'),JSON.stringify(report,null,2))}
