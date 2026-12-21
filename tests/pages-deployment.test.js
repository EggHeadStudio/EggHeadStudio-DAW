import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm,realpath,readdir} from 'node:fs/promises';
import {join,sep,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createServer} from 'node:http';
import {buildStatic,canonicalBuildBytes} from '../scripts/build-static.mjs';
import {prepareRelease,verifyReleaseDirectory,verifyPublicRelease,compareReleases,validateRelease} from '../scripts/pages-release.mjs';

const exec=promisify(execFile),commit='a'.repeat(40),binary=Buffer.from([0,13,10,255,1,13,10]);
async function fixture(t){
 const directory=await mkdtemp(join(tmpdir(),'ehs-pages-test-'));
 t.after(async()=>{const target=await realpath(directory),base=(await realpath(tmpdir()))+sep;if(!target.startsWith(base)||!basename(target).startsWith('ehs-pages-test-'))throw Error('Unexpected fixture cleanup path');await rm(target,{recursive:true,force:true})});
 const source=join(directory,'source'),output=join(directory,'dist');
 for(const name of ['src/a','vendor','icons','scripts','assets/factory-samples'])await mkdir(join(source,name),{recursive:true});
 const files={
  'index.html':'<html>\n<head><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icons/apple-touch-icon.png"><link href="./src/style.css"></head>\n<script type="module" src="./src/app.js"></script></html>\n',
  'manifest.webmanifest':JSON.stringify({display:'standalone',icons:[]})+'\n',
  'scripts/service-worker-template.js':"const BUILD_VERSION = '__EHS_BUILD_VERSION__';\nconst SHELL_URLS = __EHS_SHELL_URLS__;\n",
  'scripts/build-static.mjs':await readFile(new URL('../scripts/build-static.mjs',import.meta.url),'utf8'),
  'src/app.js':'export const value=1;\n', 'src/style.css':'body { color: red; }\n',
  'src/a/child.js':'export const child=1;\n','src/aA.js':'export const sibling=1;\n',
  'vendor/dsp.js':'export const dsp=1;\n',
  'vendor/README.md':'# Bundled encoder\nLicense notice.\n',
  'vendor/config.yml':'mode: bundled\n', 'vendor/config.yaml':'license: retained\n'
 };
 for(const [name,value]of Object.entries(files))await writeFile(join(source,name),value);
 for(const name of ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','icon-1024.png'])await writeFile(join(source,'icons',name),binary);
 await writeFile(join(source,'assets/factory-samples/tone.wav'),binary);
 await buildStatic({source,output});const release=await prepareRelease(output,commit);
 return {directory,source,output,release,files};
}
async function host(t,fixture,override=()=>false){
 const requests=[];const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://127.0.0.1');requests.push(url);
   const name=decodeURIComponent(url.pathname.slice('/repository/'.length))||'index.html';
   if(await override(name,res,requests))return;
   res.end(await readFile(join(fixture.output,...name.split('/'))));
  }catch{res.statusCode=404;res.end('missing')}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))});
 return {url:`http://127.0.0.1:${server.address().port}/repository/`,requests};
}
const fast={attempts:1,delayMs:0,timeoutMs:1000,budgetMs:5000};

test('canonical deployment text normalizes CRLF while binary audio and icons retain every byte',()=>{
 assert.deepEqual(canonicalBuildBytes('a.js',Buffer.from('x\r\ny\n')),Buffer.from('x\ny\n'));
 for(const name of ['README.md','config.yml','config.yaml'])assert.deepEqual(canonicalBuildBytes(name,Buffer.from('x\r\ny\n')),Buffer.from('x\ny\n'));
 assert.deepEqual(canonicalBuildBytes('tone.wav',binary),binary);
 assert.deepEqual(canonicalBuildBytes('icon.png',binary),binary);
 assert.throws(()=>canonicalBuildBytes('a.js',Buffer.from([255])));
});
test('standalone LF and CRLF build scripts and source trees produce the same complete distribution',async t=>{
 const f=await fixture(t),versions=[];
 for(const endings of ['lf','crlf']){
  const source=join(f.directory,endings);
  for(const name of Object.keys(f.files)){
   await mkdir(join(source,...name.split('/').slice(0,-1)),{recursive:true});
   await writeFile(join(source,name),f.files[name].replace(/\r\n/g,'\n').replace(/\n/g,endings==='crlf'?'\r\n':'\n'));
  }
  for(const directory of ['icons','assets/factory-samples']){
   await mkdir(join(source,directory),{recursive:true});
   for(const name of await readdir(join(f.source,directory)))await writeFile(join(source,directory,name),await readFile(join(f.source,directory,name)));
  }
  const {stdout}=await exec(process.execPath,[join(source,'scripts/build-static.mjs')]);versions.push(JSON.parse(stdout).version);
  const release=await prepareRelease(join(source,'dist'),commit);
  if(endings==='lf')f.expected=release;else assert.equal(compareReleases(f.expected,release).byteIdentical,true);
  const worker=await readFile(join(source,'dist/service-worker.js'),'utf8');assert.ok(worker.indexOf('/src/a/child.js')<worker.indexOf('/src/aA.js'));
  assert.deepEqual(await readFile(join(source,'dist/assets',release.version,'assets/factory-samples/tone.wav')),binary);
 }
 assert.equal(versions[0],versions[1]);
});
test('artifact release binds built HTML, Worker, every file and exact commit',async t=>{
 const f=await fixture(t);assert.equal((await verifyReleaseDirectory(f.output,f.release)).version,f.release.version);
 assert.equal(JSON.parse(await readFile(join(f.output,'deployment.json'),'utf8')).commit,commit);
 await writeFile(join(f.output,'extra.txt'),'unexpected');await assert.rejects(verifyReleaseDirectory(f.output,f.release),/differ/);
});
test('artifact corruption, foreign commits and Windows/Linux differences fail closed',async t=>{
 const f=await fixture(t),other=structuredClone(f.release);other.commit='b'.repeat(40);assert.throws(()=>compareReleases(f.release,other),/differ/);
 await writeFile(join(f.output,'deployment.json'),JSON.stringify({schema:1,version:f.release.version,commit:other.commit})+'\n');
 await assert.rejects(verifyReleaseDirectory(f.output,f.release),/differ/);
});
test('release manifests reject traversal, duplicate files, incomplete trees and unbounded options',async t=>{
 const f=await fixture(t);for(const path of ['../audio.wav','/index.html','C:/index.html','a\\b.js']){
  const r=structuredClone(f.release);r.files[0].path=path;assert.throws(()=>validateRelease(r));
 }
 const r=structuredClone(f.release);r.files.push(r.files[0]);assert.throws(()=>validateRelease(r));
 assert.throws(()=>validateRelease({...f.release,files:[]}));
 await assert.rejects(verifyPublicRelease('https://example.test/',f.release,{attempts:Infinity}),/bounded/);
});
test('public verification checks the project subpath, metadata, full bytes, binary assets and cache-busting requests',async t=>{
 const f=await fixture(t),h=await host(t,f),result=await verifyPublicRelease(h.url,f.release,fast);
 assert.equal(result.passed,true);assert.equal(h.requests.length,f.release.files.length+1);
 assert.equal(result.attempts[0].publicVersion,f.release.version);assert.equal(result.attempts[0].htmlVersion,f.release.version);assert.equal(result.attempts[0].rootHtmlVersion,f.release.version);assert.equal(result.attempts[0].publicCommit,commit);
 assert.equal(new Set(h.requests.map(r=>r.searchParams.get('ehs_verify'))).size,h.requests.length);
 assert.ok(h.requests.every(r=>r.pathname.startsWith('/repository/')));
});
test('public propagation mismatch retries and requires the complete matching release',async t=>{
 const f=await fixture(t);let versions=0;const h=await host(t,f,(name,res)=>{
  if(name==='version.json'&&++versions===1){res.end(JSON.stringify({version:'f'.repeat(20)})+'\n');return true}
 });
 const result=await verifyPublicRelease(h.url,f.release,{...fast,attempts:3});assert.equal(result.passed,true);assert.equal(result.attempts.length,2);assert.equal(result.attempts[0].passed,false);assert.equal(result.attempts[0].publicVersion,'f'.repeat(20));
});
for(const name of ['index.html','deployment.json','service-worker.js','ASSET'])test(`public verification rejects wrong ${name} even when version.json matches`,async t=>{
 const f=await fixture(t),path=name==='ASSET'?`assets/${f.release.version}/src/app.js`:name;
 const h=await host(t,f,async(n,res)=>{if(n===path){const bytes=await readFile(join(f.output,n));bytes[0]^=1;res.end(bytes);return true}});
 const result=await verifyPublicRelease(h.url,f.release,fast);assert.equal(result.passed,false);assert.match(result.attempts[0].error,/public bytes differ/);
});
test('HTTP errors stop after bounded retries and do not report deployment success',async t=>{
 const f=await fixture(t),h=await host(t,f,(name,res)=>{res.statusCode=503;res.end();return true});
 const result=await verifyPublicRelease(h.url,f.release,{...fast,attempts:2});assert.equal(result.passed,false);assert.equal(result.attempts.length,2);assert.equal(h.requests.length,2);
});
test('stale directory HTML fails even when explicit index.html and every identity file match',async t=>{
 const f=await fixture(t),h=await host(t,f,(name,res,requests)=>{
  if(requests.at(-1).pathname==='/repository/'){res.end('old directory shell');return true}
 });
 const result=await verifyPublicRelease(h.url,f.release,fast);assert.equal(result.passed,false);assert.equal(result.attempts[0].htmlVersion,f.release.version);
});
test('hung HTTP requests terminate within the configured request and total budgets',async t=>{
 const f=await fixture(t),h=await host(t,f,()=>true),started=Date.now();
 const result=await verifyPublicRelease(h.url,f.release,{attempts:2,delayMs:0,timeoutMs:50,budgetMs:100});
 assert.equal(result.passed,false);assert.ok(result.attempts.length<=2);assert.ok(Date.now()-started<3000);
});
