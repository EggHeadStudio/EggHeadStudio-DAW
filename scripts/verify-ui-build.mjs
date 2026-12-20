import {createHash} from 'node:crypto';
import {mkdtemp,readdir,readFile,rm,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {buildStatic} from './build-static.mjs';

const root=resolve('.'),temporary=await mkdtemp(join(tmpdir(),'ehs-qa04-build-'));
const artifactDirectory=resolve(root,process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/accepted');
async function manifest(directory,prefix=''){
 const records=[];
 for(const entry of await readdir(join(directory,prefix),{withFileTypes:true})){
  const name=prefix?`${prefix}/${entry.name}`:entry.name;
  if(entry.isDirectory())records.push(...await manifest(directory,name));
  else records.push([name,createHash('sha256').update(await readFile(join(directory,name))).digest('hex')]);
 }
 return records.sort(([a],[b])=>a.localeCompare(b));
}
try{
 const first=await buildStatic({source:root,output:join(temporary,'a')});
 const before=await manifest(join(temporary,'a'));
 const second=await buildStatic({source:root,output:join(temporary,'b')});
 const after=await manifest(join(temporary,'b'));
 if(first.version!==second.version||JSON.stringify(before)!==JSON.stringify(after))throw new Error('Production builds differ.');
 const result={build:first.version,assets:first.assets,files:before.length,byteIdentical:true,manifestSha256:createHash('sha256').update(JSON.stringify(before)).digest('hex'),manifest:before};
 await mkdir(artifactDirectory,{recursive:true});
 await writeFile(join(artifactDirectory,'deterministic-build.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({...result,manifest:undefined}));
}finally{
 const target=resolve(temporary),base=resolve(tmpdir())+sep;
 if(!target.startsWith(base)||!target.includes('ehs-qa04-build-'))throw new Error(`Unexpected build directory ${target}`);
 await rm(target,{recursive:true,force:true});
}
