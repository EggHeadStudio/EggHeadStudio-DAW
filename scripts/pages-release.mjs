import {createHash,randomUUID} from 'node:crypto';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const validVersion=value=>typeof value==='string'&&/^[a-f0-9]{20}$/.test(value);
const validCommit=value=>typeof value==='string'&&/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value);
const required=['.nojekyll','deployment.json','index.html','manifest.webmanifest','service-worker.js','version.json'];
export function validateRelease(release){
 if(release?.schema!==1||!validVersion(release.version)||!validCommit(release.commit)||!Array.isArray(release.files)||!release.files.length)throw Error('Invalid Pages release identity.');
 const names=new Set();
 for(const f of release.files){
  if(typeof f.path!=='string'||/[\\:\0?#]/.test(f.path)||f.path.split('/').some(s=>!s||s==='.'||s==='..')||names.has(f.path)||!/^[a-f0-9]{64}$/.test(f.sha256)||!Number.isSafeInteger(f.bytes)||f.bytes<0)throw Error('Invalid Pages release file.');
  names.add(f.path);
 }
 if(required.some(name=>!names.has(name))||!names.has(`assets/${release.version}/src/app.js`))throw Error('Incomplete Pages release.');
 return release;
}
function htmlIdentity(bytes,version){
 const html=bytes.toString('utf8'),tags=html.match(/<meta\b[^>]*>/gi)||[];
 const builds=tags.filter(tag=>/\bname\s*=\s*["']ehs-build["']/i.test(tag)).map(tag=>tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1]);
 if(builds.length!==1||builds[0]!==version)throw Error('HTML build metadata mismatch.');
 const refs=[...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
 const code=refs.filter(ref=>/\.(?:m?js|css)(?:[?#]|$)/i.test(ref));
 if(!code.includes(`./assets/${version}/src/app.js`)||!code.some(ref=>ref.endsWith('.css'))||code.some(ref=>!ref.startsWith(`./assets/${version}/`)))throw Error('HTML JavaScript/CSS namespace mismatch.');
 return code;
}
async function snapshot(directory,prefix=''){
 const files=[];
 for(const entry of await readdir(join(directory,prefix),{withFileTypes:true})){
  const name=prefix?`${prefix}/${entry.name}`:entry.name;
  if(entry.isDirectory())files.push(...await snapshot(directory,name));
  else if(entry.isFile()){const bytes=await readFile(join(directory,...name.split('/')));files.push({path:name,bytes:bytes.length,sha256:digest(bytes)})}
  else throw Error(`Unsupported Pages artifact entry: ${name}`);
 }
 return files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
export async function prepareRelease(directory,commit){
 if(!validCommit(commit))throw Error('An exact Git commit is required for Pages provenance.');
 const {version}=JSON.parse(await readFile(join(directory,'version.json'),'utf8'));
 if(!validVersion(version))throw Error('Invalid built version.');
 htmlIdentity(await readFile(join(directory,'index.html')),version);
 await writeFile(join(directory,'deployment.json'),JSON.stringify({schema:1,version,commit})+'\n');
 const release=validateRelease({schema:1,version,commit,files:await snapshot(directory)});
 await verifyReleaseDirectory(directory,release);return release;
}
export async function verifyReleaseDirectory(directory,release){
 validateRelease(release);
 const files=await snapshot(directory);
 // Compare independent of the manifest's input ordering.
 const expected=[...release.files].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 if(JSON.stringify(files)!==JSON.stringify(expected))throw Error('Packaged Pages files differ from the CI release manifest.');
 if(JSON.parse(await readFile(join(directory,'version.json'),'utf8')).version!==release.version)throw Error('Packaged version mismatch.');
 const refs=htmlIdentity(await readFile(join(directory,'index.html')),release.version);
 if(refs.some(ref=>!files.some(f=>`./${f.path}`===ref)))throw Error('HTML references a missing packaged asset.');
 const provenance=JSON.parse(await readFile(join(directory,'deployment.json'),'utf8'));
 if(provenance.schema!==1||provenance.version!==release.version||provenance.commit!==release.commit)throw Error('Packaged deployment commit mismatch.');
 const worker=await readFile(join(directory,'service-worker.js'),'utf8');
 if(!worker.includes(`const BUILD_VERSION = '${release.version}'`))throw Error('Packaged Service Worker version mismatch.');
 return {version:release.version,commit:release.commit,files:files.length};
}
export function compareReleases(left,right){
 validateRelease(left);validateRelease(right);
 const canonical=value=>JSON.stringify({...value,files:[...value.files].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0)});
 if(canonical(left)!==canonical(right))throw Error('Windows and Linux release bytes differ.');
 return {version:left.version,commit:left.commit,files:left.files.length,byteIdentical:true};
}
export async function verifyPublicRelease(base,release,{attempts=12,delayMs=10000,timeoutMs=10000,budgetMs=240000,onAttempt=()=>{}}={}){
 validateRelease(release);
 if(!Number.isInteger(attempts)||attempts<1||attempts>30||!Number.isInteger(delayMs)||delayMs<0||delayMs>60000||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000||!Number.isInteger(budgetMs)||budgetMs<1||budgetMs>600000)throw Error('Invalid bounded verification options.');
 const url=new URL(base);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw Error('Expected a Pages directory URL without credentials, query or fragment.');
 if(!url.pathname.endsWith('/'))url.pathname+='/';
 const started=Date.now(),deadline=started+budgetMs,observations=[];
 const result={version:release.version,commit:release.commit,url:url.href,passed:false,attempts:observations};
 const fetchFile=async(name,observation,route=name)=>{
  const remaining=deadline-Date.now();if(remaining<=0)throw Error('Pages verification time budget exhausted.');
  const request=new URL(route.split('/').map(encodeURIComponent).join('/'),url);request.searchParams.set('ehs_verify',randomUUID());
  const response=await fetch(request,{cache:'no-store',headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},signal:AbortSignal.timeout(Math.max(1,Math.min(timeoutMs,remaining)))});
  if(!response.ok){await response.body?.cancel();throw Error(`${name}: HTTP ${response.status}`)}
  // Read only the number of bytes declared by the CI artifact, plus one byte.
  const expected=release.files.find(f=>f.path===name),reader=response.body.getReader(),chunks=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>expected.bytes)throw Error(`${name}: unexpected response size`);chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
  const bytes=Buffer.concat(chunks);
  if(observation){
   if(name==='version.json'){try{observation.publicVersion=JSON.parse(bytes.toString('utf8')).version}catch{observation.publicVersion='invalid JSON'}}
   if(name==='index.html')observation[route===''?'rootHtmlVersion':'htmlVersion']=bytes.toString('utf8').match(/<meta\b[^>]*name=["']ehs-build["'][^>]*content=["']([^"']+)["']/i)?.[1]||'missing';
   if(name==='deployment.json'){try{observation.publicCommit=JSON.parse(bytes.toString('utf8')).commit}catch{observation.publicCommit='invalid JSON'}}
  }
  if(size!==expected.bytes||digest(bytes)!==expected.sha256)throw Error(`${name}: public bytes differ from CI artifact`);
  return bytes;
 };
 for(let attempt=1;attempt<=attempts&&Date.now()<deadline;attempt++){
  const observation={attempt,at:new Date().toISOString()};
  try{
   // Gate large asset checks on the small public identity files first.
   for(const name of ['version.json','index.html','deployment.json','service-worker.js'])await fetchFile(name,observation);
   // The URL people actually open can have a different CDN cache entry.
   await fetchFile('index.html',observation,'');
   const remaining=release.files.filter(f=>!['version.json','index.html','deployment.json','service-worker.js'].includes(f.path));
   for(let i=0;i<remaining.length;i+=8){const settled=await Promise.allSettled(remaining.slice(i,i+8).map(f=>fetchFile(f.path)));const failed=settled.find(r=>r.status==='rejected');if(failed)throw failed.reason}
   observation.passed=true;observations.push(observation);onAttempt(observation);result.passed=true;result.elapsedMs=Date.now()-started;return result;
  }catch(error){observation.passed=false;observation.error=error.message;observations.push(observation);onAttempt(observation)}
  if(attempt<attempts&&deadline>Date.now())await delay(Math.min(delayMs,deadline-Date.now()));
 }
 result.elapsedMs=Date.now()-started;return result;
}
