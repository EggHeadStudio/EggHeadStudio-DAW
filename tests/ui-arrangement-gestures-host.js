import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {exerciseArrangementPinch} from './arrangement-pinch-browser.js';
import {runMobileArrangementAcceptance} from './mobile-arrangement-browser.js';
export async function runUiAudit(page,{phase,root,identity}){
 const directory=join(root,'artifacts/qa04',phase);await mkdir(directory,{recursive:true});
 const evidence={identity};
 try{evidence.result=await runMobileArrangementAcceptance(page);evidence.pinch=await exerciseArrangementPinch(page)}catch(error){evidence.error=error.stack;throw error}
 finally{await writeFile(join(directory,'evidence.json'),JSON.stringify(evidence,null,2))}
}
