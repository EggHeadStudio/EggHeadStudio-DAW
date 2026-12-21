"""Summarize measured UI timing without converting it into physical audio latency."""
import json,math,sys
from pathlib import Path
b=Path(__file__).resolve().parent
run=sys.argv[1] if len(sys.argv)>1 else 'final8'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
percentile=lambda xs,q:sorted(xs)[max(0,math.ceil(len(xs)*q)-1)] if xs else None
def summarize(path):
 x=read(path);p=x['performance'];switches=[r['milliseconds'] for r in p['switches']]
 return {'source':str(path.relative_to(b)).replace('\\','/'),'build':x['identity']['buildId'],'method':p['method'],
 'workspaceSwitchMs':{'count':len(switches),'median':percentile(switches,.5),'p95':percentile(switches,.95),'maximum':max(switches)},
 'longTasks':{'count':len(p['longTasks']),'maximumMs':max([r['duration'] for r in p['longTasks']],default=0)},
 'playingLayerFrames':[{'layers':r['count'],'frameIntervalsMs':{'p95':percentile(r['intervals'],.95),'maximum':max(r['intervals'])},'usedJsHeapBytes':r['heap'],'cards':r['cards']} for r in p['loops']]}
result={'scope':'One desktop Edge benchmark per build, no CPU throttling; two animation frames after workspace switch; 120 animation frames per 4/8/16 playing-layer fixture. Effects/sidechain remain enabled. No statistical speedup claim, physical audio latency or simultaneous capture/processing stress certification.',
 'baseline':summarize(b/'baseline-completion-benchmark/evidence.json'),'candidate':summarize(b/run/'completion/evidence.json')}
e=read(b/run/'engineering/evidence.json')
result['resourceRemounts']=[{'batch':r['batch'],'heapUsedBytes':r['memory']['usedSize'],'backingStorageBytes':r['memory']['backingStorageSize'],'domNodes':r['dom']['nodes'],'listeners':r['dom']['jsEventListeners'],'connectedDomNodes':r['connectedNodes'],'sessionMaps':r['owned']['sessionMaps']} for r in e['resources']]
result['resourceScope']='Forced GC after real device remount/navigation, retained DOM/listeners/maps and backing storage. Does not attribute every audio node/stream/Worker/PCM/URL owner.'
(b/'performance-results.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result))
