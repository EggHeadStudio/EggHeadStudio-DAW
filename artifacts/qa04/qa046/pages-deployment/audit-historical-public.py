from pathlib import Path
import subprocess,zipfile,io,tempfile,shutil,json,hashlib,urllib.request,urllib.error,concurrent.futures,datetime,uuid
root=Path.cwd();out=root/'artifacts/qa04/qa046/pages-deployment';owned=Path(tempfile.mkdtemp(prefix='ehs-pages-head-'))
try:
 raw=subprocess.check_output(['git','-c','core.autocrlf=false','archive','--format=zip','HEAD']);archive=zipfile.ZipFile(io.BytesIO(raw))
 for name in archive.namelist():
  target=(owned/name).resolve();assert target.is_relative_to(owned.resolve())
  if name.endswith('/'):target.mkdir(parents=True,exist_ok=True)
  else:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(archive.read(name))
 build=json.loads(subprocess.check_output(['node',str(owned/'scripts/build-static.mjs')],text=True));assert build['version']=='23978a0aa97cd76b3076'
 base='https://eggheadstudio.github.io/EggHeadStudio-DAW/';nonce=uuid.uuid4().hex;files=sorted(p for p in (owned/'dist').rglob('*') if p.is_file())
 def check(p):
  name=p.relative_to(owned/'dist').as_posix();url=base+name+'?ehs_audit='+nonce;req=urllib.request.Request(url,headers={'Cache-Control':'no-cache','User-Agent':'EggHeadStudio-deployment-audit'})
  try:
   with urllib.request.urlopen(req,timeout=20) as r:data=r.read();status=r.status;headers={key:r.headers.get(key) for key in ['ETag','Age','Cache-Control','X-Cache','Server']}
   return {'path':name,'status':status,'expectedSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'publicSha256':hashlib.sha256(data).hexdigest(),'byteIdentical':p.read_bytes()==data,'headers':headers}
  except Exception as e:return {'path':name,'error':str(e),'byteIdentical':False}
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:records=list(pool.map(check,files))
 result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'head':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'method':'Fresh unmodified HEAD archive with command-local core.autocrlf=false and Git LF bytes built by its historical script, then cache-busted public HTTP comparison of every generated file. No user browser or Service Worker participates.','build':build['version'],'files':records,'allByteIdentical':all(r['byteIdentical'] for r in records)}
 (out/'historical-public-full-comparison.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps({'build':result['build'],'files':len(records),'allByteIdentical':result['allByteIdentical'],'failed':[r['path'] for r in records if not r['byteIdentical']]}));assert result['allByteIdentical']
finally:
 target=owned.resolve();assert target.parent==Path(tempfile.gettempdir()).resolve() and target.name.startswith('ehs-pages-head-');shutil.rmtree(target)
