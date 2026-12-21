from pathlib import Path
from urllib.parse import unquote
import json,hashlib,subprocess,re,datetime

root=Path(__file__).resolve().parents[4]
out=root/'artifacts/qa04/qa046/pages-deployment'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
write=lambda p,v:p.write_text(json.dumps(v,indent=2,ensure_ascii=False),encoding='utf-8')
version=read(root/'dist/version.json')['version'];assert version=='980e9dfdb7c6b08a8142'
assert read(out/'historical-public-full-comparison.json')['allByteIdentical']
assert len(read(out/'historical-public-full-comparison.json')['files'])==113
assert read(out/'full-tree-parity.json')['byteIdentical']
checks=read(out/'final-checks.json');assert checks['finalNodeTests']==528
commands=read(out/'commands.json');assert len(commands)==6 and all(c['exitCode']==0 and c['sourceFixtureUnchanged'] and c['build']==version for c in commands)
assert read(out/'actual-dist-local-http.json')['passed']
assert read(out/'actual-dist-local-http.json')['requests']==124
negative=read(out/'live-old-release-negative-final.json');assert not negative['passed'] and len(negative['attempts'])==2 and all(a['publicVersion']=='23978a0aa97cd76b3076' for a in negative['attempts'])
owner=read(out/'pages-current-evidence.json');assert owner['loaded']['html']==version and len(owner['takes'])==2 and not owner['errors'] and all(owner[k]['pixels']>0 for k in ['beforePlay','playing','stopped'])
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip();assert head=='39e98033e07451c38af17c2dd6dc4ef498ff088b'
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=root,text=True).strip()
diff=subprocess.run(['git','--no-pager','diff','--check'],cwd=root,capture_output=True);(out/'final-diff-check.log').write_bytes(diff.stdout+diff.stderr);assert diff.returncode==0
baseline=read(root/'artifacts/qa04/qa046/baseline.json')['files'];icons={n:sha(root/n)==v for n,v in baseline.items() if n.startswith('icons/')};assert icons and all(icons.values())
release=read(out/'current-release.json');assert len(release['files'])==123
for f in release['files']:
 assert sha(out/'current-dist'/f['path'])==f['sha256']
 assert sha(out/'package-roundtrip'/f['path'])==f['sha256']
 if f['path']!='deployment.json':assert sha(root/'dist'/f['path'])==f['sha256']
runtime=read(out/'runtime-source-comparison.json');assert not runtime['changedRuntimeSources']
old=read(root/'artifacts/qa04/qa046/owner-final5/source-fixture-freeze.json')['files']
names=[n for n in old if n.startswith(('src/','vendor/','icons/','assets/factory-samples/')) or n in ['index.html','manifest.webmanifest','scripts/service-worker-template.js']]
assert all(sha(root/n)==old[n] for n in names)
docs=['docs/PAGES_DEPLOYMENT.md','docs/QA046_REPORT.md','docs/QA046_LOCAL_REVIEW.md','README.md','PROJECT_STATUS.md','QA-04_REPORT.md','PWA_ARCHITECTURE.md']
links=[]
for name in docs:
 p=root/name
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
  target=unquote(target.strip('<>').split('#')[0])
  if target and not re.match(r'[a-z]+:',target,re.I):links.append({'owner':name,'target':target,'exists':(p.parent/target).resolve().exists()})
assert all(r['exists'] for r in links);write(out/'documentation-links.json',links)
sourceNames=['.gitattributes','.github/workflows/pages.yml','scripts/build-static.mjs','scripts/pages-release.mjs','scripts/verify-pages.mjs','tests/pages-deployment.test.js',*docs]
write(out/'final-source-docs.json',{n:sha(root/n) for n in sourceNames})
reviewed=set(read(root/'artifacts/qa04/qa046/owner-addendum/reviewed-paths.json'))
reviewed.update(sourceNames);reviewed.update(str(p.relative_to(root)).replace('\\','/') for p in out.rglob('*') if p.is_file());reviewed.add(str((out/'reviewed-paths.json').relative_to(root)).replace('\\','/'))
write(out/'reviewed-paths.json',sorted(reviewed))
summary={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'currentLocalRuntime':version,'publicRuntime':'23978a0aa97cd76b3076','baseHead':head,'dirtyUnpublishedWorktree':True,'rootCause':'Raw text newline bytes changed the historical content fingerprint for the same QA-04.5 source; all 113 historical public files match the independent LF build.','finalNodeTests':528,'scopedSerialCommands':6,'fullPreparedParityFiles':123,'localHttpRequests':124,'newWorkflowRunOnGitHub':False,'nativeLinuxParityRunLocally':False,'historicalArtifactDownload':'401 - metadata audited, actual historical archive download unavailable','authenticatedPagesSettings':'Unauthenticated endpoint 404; not inferred to be misconfiguration','officialIconsUnchanged':icons,'stagedIndexEmpty':True,'documentationLinksPass':True,'publication':'No commit/push/workflow dispatch/deployment/settings mutation/user storage clearing/forced user worker activation/QA-05','previousAcceptance':'owner-final5 remains its original 2465 build; no prior full regression or screenshot set was relabelled'}
write(out/'acceptance-summary.json',summary)
files=[{'path':str(p.relative_to(root)).replace('\\','/'),'bytes':p.stat().st_size,'sha256':sha(p)} for p in sorted(out.rglob('*')) if p.is_file() and p.name not in ['artifact-manifest.json','final-integrity.json']]
write(out/'artifact-manifest.json',{'build':version,'files':files});write(out/'final-integrity.json',{'build':version,'files':len(files),'bytes':sum(f['bytes'] for f in files),'sourceDocsSha256':sha(out/'final-source-docs.json'),'manifestSha256':sha(out/'artifact-manifest.json'),'documentationLinksPass':True,'officialIconsUnchanged':True,'stagedIndexEmpty':True})
print(json.dumps({'build':version,'finalNodeTests':528,'scopedCommands':6,'files':len(files),'bytes':sum(f['bytes'] for f in files)}))
