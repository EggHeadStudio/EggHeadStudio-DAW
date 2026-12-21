"""Owner addendum evidence finalization. Read-only Git/source; writes owned evidence only."""
from pathlib import Path
import hashlib,json,re,subprocess
from datetime import datetime,timezone
from urllib.parse import unquote
root=Path(__file__).resolve().parents[4]
base=root/'artifacts/qa04/qa046'; out=base/'owner-addendum'; run=base/'owner-final5'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
write=lambda p,v:p.write_text(json.dumps(v,indent=2,ensure_ascii=False),encoding='utf-8')
commands=read(run/'commands.json'); assert len(commands)==30
assert all(c['exitCode']==0 or c['name']=='engines' for c in commands)
engines=read(run/'browser-engines.json')['engines'];assert all(e.get('passed') or e.get('name')=='webkit' and e.get('status')=='capability-limited' and e.get('capabilities',{}).get('offline')=='undefined' and e.get('capabilities',{}).get('webkitOffline')=='undefined' for e in engines)
version=read(root/'dist/version.json')['version']; assert version=='2465c5180a9e77656085'
assert all(c['build']==version and not c.get('sourceChanged') for c in commands)
freeze=read(run/'source-fixture-freeze.json')['files']; assert all(sha(root/name)==value for name,value in freeze.items())
deterministic=read(run/'deterministic-build.json'); assert deterministic['build']==version and all(sha(root/'dist'/name)==value for name,value in deterministic['manifest'])
icons={name:sha(root/name)==value for name,value in read(base/'baseline.json')['files'].items() if name.startswith('icons/')};assert icons and all(icons.values())
owner=read(out/'final5-evidence.json');assert owner['loaded']['html']==version and not owner['errors'] and len(owner['viewports'])==8
assert owner['smartDefaultExample']==[1,2,4,1] and all(i['assignmentDisabledRecord'] and i['originalEvents']>0 for i in owner['instrumentDefaults'])
assert all(v['touchCapture']['bars']==1 and v['touchCapture']['engine']['playing'] and v['touchCapture']['engine']['context']=='running' for v in owner['viewports'])
two=read(out/'final-two-mic-evidence.json');assert two['loaded']['html']==version and len(two['takes'])==2 and not two['errors'] and all(two[k]['pixels']>0 and 'unavailable' not in two[k]['status'].lower() for k in ['beforePlay','playing','stopped'])
master=read(out/'master-final-accepted/master-float-review.json');assert master['identity']['buildId']==version and not master['errors'] and master['floatWav']['maximumError']==0 and master['floatWav']['envelopeMaximumError']==0
identity=read(out/'identity-review.json');identity['currentReviewAt']=datetime.now(timezone.utc).isoformat();identity['localDistribution']=version;identity['localHtml']=version
for row in identity['files']:
 row['currentSourceSha256']=sha(root/'src'/row['name']);row['currentDistributionSha256']=sha(root/'dist/assets'/version/'src'/row['name'])
 assert row['currentSourceSha256']==row['currentDistributionSha256']
identity['currentBrowser']=owner['loaded'];identity['fullRegression']=str((run/'commands.json').relative_to(root)).replace('\\','/');write(out/'identity-review.json',identity)
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip();assert head=='39e98033e07451c38af17c2dd6dc4ef498ff088b'
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=root,text=True).strip()
links=[]
for name in ['docs/QA046_REPORT.md','docs/QA046_LOCAL_REVIEW.md']:
 p=root/name
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
  target=unquote(target.strip('<>').split('#')[0])
  if target and not re.match(r'[a-z]+:',target,re.I):links.append({'owner':name,'target':target,'exists':(p.parent/target).resolve().exists()})
assert all(r['exists'] for r in links)
write(out/'documentation-links.json',links)
summary={'build':version,'head':head,'commandCount':len(commands),'zeroExitCommands':sum(c['exitCode']==0 for c in commands),'nonzeroCommands':[c for c in commands if c['exitCode']!=0],'sourceFixtureFreezeUnchanged':True,'distributionMatchesDeterministicManifest':True,'officialIconsUnchanged':icons,'stagedIndexEmpty':True,'ownerViewports':owner['viewports'],'master':master,'documentationLinksPass':True,'historicalEvidence':'final8 remains the e0f build; owner-final is a controlled seven-gate stop on 3cb; owner-final2 stopped at the short-frame transport failure on b1; owner-final3 completed all functional gates and failed the final CSS EOF whitespace check; failed/intermediate probes remain retained','publication':'No commit, push, deployment, forced worker activation or QA-05'}
playing=read(base/'owner-playing/master-float-review.json');assert playing['identity']['buildId']==version and not playing['errors'] and playing['floatWav']['maximumError']==0 and playing['floatWav']['envelopeMaximumError']==0
visual=read(out/'visual-inspection.json');assert visual['build']==version and len(visual['currentImages'])>=48
gallery=read(out/'gallery-check.json');assert len(gallery['checks'])>=50 and not gallery['errors']
summary['exactTwoMicrophoneWorkflow']=two;summary['playingMaster']=playing;summary['visualCurrentImages']=len(visual['currentImages']);summary['galleryCases']=len(gallery['checks'])
summary['historicalEvidence']+='; owner-final4 stopped at a detached-row Drum fixture, corrected by reacquiring the committed row; a separate 425 Hz interruption anomaly remains unconfirmed and retained, with stronger available-input comparisons in the final fixture'
aux=read(out/'auxiliary-commands.json');assert len(aux)==5 and all(c['exitCode']==0 for c in aux)
summary['auxiliaryCommands']=aux
write(out/'acceptance-summary.json',summary)
reviewed=set(read(base/'reviewed-paths.json'))
reviewed.update(str(p.relative_to(root)).replace('\\','/') for p in base.rglob('*') if p.is_file())
reviewed.update(['tests/owner-addendum.test.js','tests/loop-studio-browser.js','tests/live-looping-browser.js'])
reviewed.add(str((out/'reviewed-paths.json').relative_to(root)).replace('\\','/'))
write(out/'reviewed-paths.json',sorted(reviewed))
files=[{'path':str(p.relative_to(base)).replace('\\','/'),'bytes':p.stat().st_size,'sha256':sha(p)} for folder in [out,run,base/'owner-playing'] for p in sorted(folder.rglob('*')) if p.is_file() and p.name not in ['artifact-manifest.json','final-integrity.json']]
write(out/'artifact-manifest.json',{'build':version,'files':files});write(out/'final-integrity.json',{'build':version,'sourceFixtureFreezeUnchanged':True,'distributionMatchesDeterministicManifest':True,'officialIconsUnchanged':True,'documentationLinksPass':True,'files':len(files),'bytes':sum(f['bytes'] for f in files),'manifestSha256':sha(out/'artifact-manifest.json')})
print(json.dumps({'build':version,'commands':len(commands),'zeroExit':summary['zeroExitCommands'],'artifactFiles':len(files),'bytes':sum(f['bytes'] for f in files)}))
