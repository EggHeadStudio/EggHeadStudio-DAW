import {readFile,writeFile,mkdir,mkdtemp,readdir,realpath,rm} from 'node:fs/promises';
import {resolve,join,sep,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {canonicalBuildBytes,buildStatic} from '../../../../scripts/build-static.mjs';
import {prepareRelease,compareReleases} from '../../../../scripts/pages-release.mjs';
const exec=promisify(execFile),root=resolve('.'),out=join(root,'artifacts/qa04/qa046/pages-deployment');
const temporary=await mkdtemp(join(tmpdir(),'ehs-pages-parity-'));
async function walk(directory,prefix=''){
 const names=[];for(const entry of await readdir(join(directory,prefix),{withFileTypes:true})){
  const name=prefix?`${prefix}/${entry.name}`:entry.name;
  if(entry.isDirectory())names.push(...await walk(directory,name));else if(entry.isFile())names.push(name);else throw Error('Unsupported source entry');
 }return names;
}
try{
 const names=['index.html','manifest.webmanifest','scripts/build-static.mjs','scripts/service-worker-template.js'];
 for(const directory of ['src','vendor','icons','assets/factory-samples'])for(const name of await walk(join(root,directory)))names.push(`${directory}/${name}`);
 const commit=(await exec('git',['rev-parse','HEAD'],{cwd:root})).stdout.trim(),releases=[];
 for(const ending of ['lf','crlf']){
  const source=join(temporary,ending);
  for(const name of names){
   let bytes=canonicalBuildBytes(name,await readFile(join(root,name)));
   if(ending==='crlf'&&/\.(?:html|css|js|mjs|json|webmanifest|svg|txt|map)$/i.test(name))bytes=Buffer.from(bytes.toString('utf8').replace(/\n/g,'\r\n'));
   const target=join(source,name);await mkdir(resolve(target,'..'),{recursive:true});await writeFile(target,bytes);
  }
  await exec(process.execPath,[join(source,'scripts/build-static.mjs')],{cwd:source});
  const release=await prepareRelease(join(source,'dist'),commit);releases.push(release);
  await writeFile(join(out,`current-${ending}-release.json`),JSON.stringify(release,null,2)+'\n');
 }
 const parity=compareReleases(...releases);
 const current=await buildStatic({source:root,output:join(out,'current-dist')});
 const release=await prepareRelease(current.output,commit);compareReleases(releases[0],release);
 await writeFile(join(out,'current-release.json'),JSON.stringify(release,null,2)+'\n');
 await writeFile(join(out,'full-tree-parity.json'),JSON.stringify({...parity,sourceFiles:names.length,scope:'Standalone full LF and CRLF source/build-script copies executed on this Windows host; native Linux/Windows equality will be enforced by the proposed CI matrix, which has not been run.',currentOutput:'artifacts/qa04/qa046/pages-deployment/current-dist'},null,2));
 console.log(JSON.stringify({...parity,sourceFiles:names.length}));
}finally{
 const target=await realpath(temporary),base=(await realpath(tmpdir()))+sep;
 if(!target.startsWith(base)||!basename(target).startsWith('ehs-pages-parity-'))throw Error('Unexpected parity temporary path');
 await rm(target,{recursive:true,force:true});
}
