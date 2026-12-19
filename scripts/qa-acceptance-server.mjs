import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createInterface} from 'node:readline';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const args=new Map(process.argv.slice(2).reduce((all,arg,index,list)=>arg.startsWith('--')?([...all,[arg,list[index+1]]]):all,[]));
let dist=resolve(args.get('--dist')||resolve(root,'dist'));
const port=Number(args.get('--port')||0);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.ico':'image/x-icon'};
const inside=(base,path)=>path===base||path.startsWith(base+sep);
const digest=async paths=>{
 const hash=createHash('sha256');
 for(const path of paths){hash.update(path.replaceAll('\\','/')).update('\0').update(await readFile(resolve(root,path))).update('\0')}
 return hash.digest('hex');
};
let version=JSON.parse(await readFile(resolve(dist,'version.json'),'utf8')).version;
await stat(resolve(dist,'index.html'));
const identity={
 buildId:version,
 testFixtureRevision:await digest(['tests/loop-studio-browser.js','tests/run-browser-check.mjs','tests/mobile-production-browser.js','tests/workspace-portable-browser.js','tests/workspace-transport-browser.js','tests/eq-project-browser.js','tests/live-looping-browser.js','tests/functional-closure-browser.js','tests/pwa-closure-browser.js','tests/functional-closure-host.js']),
 sourceRevision:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
 testFixture:'/tests/loop-studio-browser.js',
 productionAssetPrefix:`/assets/${version}/src/`
};

// Test orchestration only: switch real build roots without changing origin/scope.
if(args.has('--allow-build-switch'))createInterface({input:process.stdin}).on('line',async line=>{
 try{
  const command=JSON.parse(line),next=resolve(command.dist);
  await stat(resolve(next,'index.html'));
  version=JSON.parse(await readFile(resolve(next,'version.json'),'utf8')).version;
  dist=next;identity.buildId=version;identity.productionAssetPrefix=`/assets/${version}/src/`;
  console.log(`QA_SERVER_SWITCHED ${version}`);
 }catch(error){console.error(`QA_SERVER_SWITCH_FAILED ${error.message}`)}
});

const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1'),pathname=decodeURIComponent(url.pathname);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
  if(pathname==='/__qa__/identity.json'){
   res.writeHead(200,{'Content-Type':mime['.json'],'Cache-Control':'no-store','Access-Control-Allow-Origin':url.origin});
   res.end(req.method==='HEAD'?'':JSON.stringify(identity));return;
  }
  let base=dist,relativePath=pathname.replace(/^\/+/, '');
  if(pathname==='/')relativePath='index.html';
  if(pathname.startsWith('/tests/')){base=resolve(root,'tests');relativePath=pathname.slice('/tests/'.length)}
  else if(pathname.startsWith('/src/')){base=resolve(dist,'assets',version,'src');relativePath=pathname.slice('/src/'.length)}
  else if(pathname.startsWith('/vendor/')){base=resolve(dist,'assets',version,'vendor');relativePath=pathname.slice('/vendor/'.length)}
  const path=resolve(base,relativePath);
  if(!inside(base,path)){res.writeHead(400);res.end('Invalid path.');return}
  const info=await stat(path).catch(()=>null);
  if(!info?.isFile()){res.writeHead(404,{'Cache-Control':'no-store'});res.end('Not found.');return}
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':info.size,'X-EHS-QA-Build':version});
  if(req.method==='HEAD'){res.end();return}
  createReadStream(path).pipe(res);
 }catch(error){res.writeHead(500,{'Cache-Control':'no-store'});res.end(error.message)}
});
server.listen(port,'127.0.0.1',()=>console.log(`QA_SERVER_READY ${server.address().port} ${JSON.stringify(identity)}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
