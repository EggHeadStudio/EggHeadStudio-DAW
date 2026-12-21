import {mkdtemp,mkdir,readdir,readFile,writeFile,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {join,resolve,dirname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createServer} from 'node:http';
const root=resolve('.'),destination=resolve(process.env.EHS_QA_ARTIFACT_DIR||'artifacts/qa04/qa047/canonical');await mkdir(destination,{recursive:true});
const {prepareRelease,compareReleases,verifyReleaseDirectory}=await import(pathToFileURL(join(root,'scripts/pages-release.mjs')));
const temporary=await mkdtemp(join(tmpdir(),'ehs-qa047-canonical-'));
const run=(exe,args,options={})=>new Promise((resolve,reject)=>{let output='';const p=spawn(exe,args,{cwd:root,windowsHide:true,...options,stdio:['ignore','pipe','pipe']});const timer=setTimeout(()=>{p.kill();reject(Error('Canonical command exceeded 60 seconds'))},60000);p.stdout.on('data',d=>output+=d);p.stderr.on('data',d=>output+=d);p.on('error',reject);p.on('close',code=>{clearTimeout(timer);code===0?resolve(output):reject(Error(output))})});
const report={scope:'Full production inputs, standalone LF/CRLF builders on this Windows host; local HTTP fixture, not publication',runs:[]};let server;
const walk=async name=>{const out=[];for(const e of await readdir(join(root,name),{withFileTypes:true})){const n=name+'/'+e.name;if(e.isDirectory())out.push(...await walk(n));else if(e.isFile())out.push(n)}return out};
try{
 const inputs=['index.html','manifest.webmanifest','scripts/build-static.mjs','scripts/service-worker-template.js',...(await Promise.all(['src','vendor','icons','assets/factory-samples'].map(walk))).flat()].sort();report.inputCount=inputs.length;const releases=[];
 const commit=(await run('git',['rev-parse','HEAD'])).trim();report.provenanceFixtureOnly=commit;
 for(const endings of ['lf','crlf']){
  const source=join(temporary,endings);for(const name of inputs){let bytes=await readFile(join(root,name));if(/\.(?:html|css|js|mjs|json|webmanifest|svg|txt|map|md|yml|yaml)$/i.test(name)){let text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes).replace(/\r\n/g,'\n');if(endings==='crlf')text=text.replace(/\n/g,'\r\n');bytes=Buffer.from(text)}const target=join(source,name);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes)}
  const build=await run(process.execPath,[join(source,'scripts/build-static.mjs')],{cwd:source});const release=await prepareRelease(join(source,'dist'),commit);releases.push(release);await writeFile(join(destination,endings+'-release.json'),JSON.stringify(release,null,2));report.runs.push({endings,build:JSON.parse(build.trim()),files:release.files.length});
 }
 report.comparison=compareReleases(...releases);const output=join(temporary,'lf/dist'),archive=join(temporary,'release.tar'),extracted=join(temporary,'extracted');await mkdir(extracted);await run('tar.exe',['-cf',archive,'-C',output,'.']);await run('tar.exe',['-xf',archive,'-C',extracted]);report.tar=await verifyReleaseDirectory(extracted,releases[0]);
 server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://fixture'),prefix='/EggHeadStudio-DAW/';if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}const name=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html',file=resolve(output,name);if(!file.startsWith(resolve(output)+sep))throw Error('Invalid fixture path');const data=await readFile(file);res.writeHead(200,{'Cache-Control':'no-store'});res.end(data)}catch{res.writeHead(404).end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 report.httpCli=await run(process.execPath,['scripts/verify-pages.mjs','--release',join(destination,'lf-release.json'),'--url',`http://127.0.0.1:${server.address().port}/EggHeadStudio-DAW/`,'--attempts','2','--delay-ms','0','--timeout-ms','3000','--budget-ms','30000','--report',join(destination,'local-http.json')]);report.passed=true;
}catch(error){report.failure=error.stack;throw error}
finally{server?.close();await writeFile(join(destination,'canonical.json'),JSON.stringify(report,null,2));const target=resolve(temporary),base=resolve(tmpdir())+sep;if(!target.startsWith(base)||!target.includes('ehs-qa047-canonical-'))throw Error('Unexpected canonical temporary directory');await rm(target,{recursive:true,force:true})}
console.log(JSON.stringify({...report,httpCli:undefined}));
