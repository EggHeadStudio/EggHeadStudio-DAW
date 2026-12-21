// Reproduce a representative baseline without modifying the owner's checkout.
import {execFileSync,spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,readFile,realpath,rm} from 'node:fs/promises';
import {resolve,join,dirname,sep,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {unzipSync} from '../../../vendor/fflate/fflate.js';

const buildOnly=process.argv.includes('--build-only');
const root=resolve('.'),temporary=await mkdtemp(join(tmpdir(),'ehs-qa046-baseline-')),checkout=join(temporary,'source'),distribution=join(temporary,'dist');
const evidence={head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),fixtureSha256:createHash('sha256').update(await readFile(new URL(import.meta.url))).digest('hex'),method:'Archived clean baseline HEAD and the same current representative benchmark fixture; effects and remapped sidechain remain enabled. Not physical latency or combined capture stress.'};
try{evidence.priorAttempts=[JSON.parse(await readFile(join(root,'artifacts/qa04/qa046/baseline-benchmark-command.json'),'utf8'))]}catch{}
try{
 const baseline=JSON.parse(await readFile(join(root,'artifacts/qa04/qa046/baseline.json'),'utf8')),endingBytes=await readFile(join(root,'artifacts/qa04/qa046/baseline-line-endings.json')),endings=JSON.parse(endingBytes);evidence.lineEndingsPlanSha256=createHash('sha256').update(endingBytes).digest('hex');evidence.restoredWorkingCopyLineEndings=[];
 const bytes=execFileSync('git',['archive','--format=zip','HEAD','index.html','manifest.webmanifest','icons','src','vendor','assets/factory-samples','scripts/build-static.mjs','scripts/service-worker-template.js'],{maxBuffer:64*1024*1024});
 for(const [name,data]of Object.entries(unzipSync(bytes))){if(name.endsWith('/'))continue;const target=resolve(checkout,name);if(!target.startsWith(resolve(checkout)+sep))throw Error('Archive escaped isolated checkout');let content=Buffer.from(data);const digest=value=>createHash('sha256').update(value).digest('hex');if(digest(content)!==baseline.files[name]){const candidates=[Buffer.from(content.toString('utf8').replace(/\r?\n/g,'\r\n'))];if(endings.files[name]){const plan=endings.files[name],bits=Buffer.from(plan.crlfBitsBase64,'base64');let newline=0;const restored=Buffer.from(content.toString('utf8').replace(/\r\n/g,'\n').replace(/\n/g,()=>{const index=newline++;return(bits[index>>3]&(1<<(index%8)))?'\r\n':'\n'}));if(newline!==plan.newlineCount)throw Error('Baseline newline count mismatch');candidates.unshift(restored)}for(const path of (buildOnly?[]:[join(root,name),join(root,'dist/assets/6830c97b46b0eed74675',name)]))try{candidates.push(await readFile(path))}catch{}const match=candidates.find(value=>digest(value)===baseline.files[name]);if(!match)throw Error(`Cannot reproduce recorded baseline bytes: ${name}`);content=match;evidence.restoredWorkingCopyLineEndings.push({name,method:'Exact recorded baseline SHA256 matched; archived Git bytes plus retained newline bit map reconstruct historical mixed line endings. Build-only verification forbids current/dist fallback.'})}await mkdir(dirname(target),{recursive:true});await writeFile(target,content)}
 const {buildStatic}=await import(pathToFileURL(join(checkout,'scripts/build-static.mjs')).href);evidence.build=await buildStatic({source:checkout,output:distribution});if(evidence.build.version!=='6830c97b46b0eed74675')throw Error('Archived baseline identity changed');
 if(buildOnly){evidence.reproducedFromGitAndNewlineMapOnly=true;evidence.exitCode=0}else{
 const command='npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs qa046/baseline-completion-benchmark';evidence.command=command;
 evidence.exitCode=await new Promise((resolve,reject)=>{const child=spawn('cmd.exe',['/d','/s','/c',command],{cwd:root,windowsHide:true,env:{...process.env,EHS_UI_QA_DIST:distribution},stdio:'inherit'});child.once('error',reject);child.once('exit',resolve)});
 if(evidence.exitCode)process.exitCode=1;
 }
}catch(error){evidence.error=error.stack;process.exitCode=1}
finally{
 await writeFile(join(root,'artifacts/qa04/qa046',buildOnly?'baseline-reproduction-check.json':'baseline-benchmark-command.json'),JSON.stringify(evidence,null,2));
 const target=await realpath(temporary),base=(await realpath(tmpdir()))+sep;if(!target.startsWith(base)||!basename(target).startsWith('ehs-qa046-baseline-'))throw Error('Unexpected baseline checkout path');await rm(target,{recursive:true,force:true});
}
