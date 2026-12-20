import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {runMobileProductionAcceptance} from './mobile-production-browser.js';
import {runMobileProductionMatrix} from './mobile-production-matrix.js';
export async function runUiAudit(page,{phase,root,identity,cleanOrigin}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity,stages:[],failures:[]};
 try{
  if(phase.includes('matrix-only')){const bytes=await readFile(join(root,'artifacts/qa04/qa044/development5-journeys/production.ehs'));await page.locator('#importEhs').setInputFiles({name:'production.ehs',mimeType:'application/zip',buffer:bytes});await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.startsWith('Portable project opened'))}
  else evidence.song=await runMobileProductionAcceptance(page,{cleanOrigin,onArchive:archive=>writeFile(join(directory,'production.ehs'),Buffer.from(archive.base64,'base64')),onStage:stage=>{evidence.stages.push(stage);console.log(JSON.stringify(stage))}});
  evidence.gestures=await runMobileProductionMatrix(page,{onStage:stage=>console.log(JSON.stringify(stage))});
 }catch(error){evidence.failures.push({error:error.stack,evidence:error.evidence});throw error}
 finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
