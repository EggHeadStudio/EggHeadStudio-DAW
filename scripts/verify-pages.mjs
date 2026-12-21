import {readFile,writeFile} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {prepareRelease,verifyReleaseDirectory,verifyPublicRelease,compareReleases} from './pages-release.mjs';
const {values:v}=parseArgs({options:Object.fromEntries(['prepare','dist','commit','release','compare','url','report','attempts','delay-ms','timeout-ms','budget-ms'].map(name=>[name,{type:'string'}]))});
let result;
if(v.prepare){
 if(!v.dist||!v.commit)throw Error('--prepare FILE requires --dist DIR --commit SHA');
 result=await prepareRelease(v.dist,v.commit);await writeFile(v.prepare,JSON.stringify(result,null,2)+'\n');
}else{
 if(!v.release)throw Error('--release FILE is required');
 const release=JSON.parse(await readFile(v.release,'utf8'));
 if(v.commit&&release.commit!==v.commit)throw Error('Release manifest does not belong to this workflow commit.');
 if(v.compare)result=compareReleases(release,JSON.parse(await readFile(v.compare,'utf8')));
 else if(v.url)result=await verifyPublicRelease(v.url,release,{...Object.fromEntries([['attempts','attempts'],['delay-ms','delayMs'],['timeout-ms','timeoutMs'],['budget-ms','budgetMs']].filter(([key])=>v[key]!==undefined).map(([key,out])=>[out,Number(v[key])])),onAttempt:entry=>console.log(JSON.stringify(entry))});
 else if(v.dist)result=await verifyReleaseDirectory(v.dist,release);
 else throw Error('Specify --dist, --compare or --url');
}
if(v.report)await writeFile(v.report,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,files:Array.isArray(result.files)?result.files.length:result.files}));
if(result.passed===false)process.exitCode=1;
