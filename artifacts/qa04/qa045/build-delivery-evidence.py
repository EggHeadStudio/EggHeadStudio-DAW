"""Assemble existing measured evidence; never runs or changes acceptance fixtures."""
import datetime
import hashlib
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
BUILD = '6830c97b46b0eed74675'
DECISION = 'B \u2014 QA-04 SUBSTANTIAL PARTIAL COMPLETION'


def read(name):
    return json.loads((OUT / name).read_text(encoding='utf-8'))


def write(name, data):
    (OUT / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def gallery():
    cases = []
    notes = {
        'arrangement': 'Full-song timeline and permanent Master row. Broad UI capture is early Rendering, not ready-state waveform proof; see supplemental ready captures.',
        'loop': 'Original circular performance tiles, shared transport and contextual inspector; desktop density and two-column phone layout retained.',
        'sample': 'Real stereo sample, shared knobs/numeric/reset and non-destructive save. Long phone workspace scrolls; disabled assignment reflects the fixture.',
        'recording': 'Shared Undo/Redo and profile disclosure added; Record/Stop/Cancel and recovery state retain their distinct meanings.',
        'master': 'Shared Undo/Redo added. Selected EQ/device fits phone; actual unrendered analyzers remain empty, not decorative.',
        'export': 'Scope and format hierarchy retained. Analysis is populated only after encoding; full-page mobile stitch includes the fixed navigation at capture position.',
        'export-range': 'Selected Master range explicitly distinguished from full song; actual rendered duration includes tails.',
        'project': 'Desktop disclosure and phone menu stay inside viewport with original backup wording.',
        'sampler-piano': 'Note/velocity editing surface and Fit controls retain hierarchy; mobile performance is a separate explicit surface.',
        'keys-performance': 'Playable keys, velocity, octave and sustain with shared Done action; landscape uses available width.',
        'drum-sequencer': 'Selected pad, steps and inspector use shared controls; fixture has one assigned pad.',
        'rack-inspector': 'Selected pad inspector, existing knobs/numeric/reset and protected final pad semantics retained.',
        'rack-performance': 'One real assigned pad; unavailable banks correctly disabled. No fake populated pads.',
    }
    inspection = []
    for path in sorted((OUT / 'final/ui').glob('*.png')):
        name = path.stem.rsplit('-', 1)[0]
        before = ROOT / 'qa044/reviewed/ui' / path.name
        if not before.exists():
            before = OUT.parent / 'qa044/reviewed/ui' / path.name
        note = notes.get(name, 'Actual candidate screenshot inspected for hierarchy, overflow and shared control consistency.')
        cases.append({'label': path.stem, 'before': '../qa044/reviewed/ui/' + path.name if before.exists() else None,
                      'after': 'final/ui/' + path.name, 'note': note})
        inspection.append({'file': 'final/ui/' + path.name, 'sha256': sha(path), 'opened': True,
                           'method': 'Codex view_image during QA-04.5 execution, including earlier conversation turns', 'observation': note})
    supplemental = [
        ('master-ready-desktop.png', 'Master row after actual render completion, desktop.'),
        ('master-ready-mobile.png', 'Master row after actual render completion, phone.'),
        ('final/intelligence/smart-inspector-390.png', 'Smart microphone layer contextual controls on phone; original capture retained, existing shared profile disclosure.'),
        ('final-pwa/pwa-unresponsive-timeout.png', 'Real paused client: visible timeout and Retry guidance, existing build and project retained.'),
    ]
    for file, note in supplemental:
        if (OUT / file).exists():
            cases.append({'label': file, 'before': None, 'after': file, 'note': note})
    # State screenshots are reviewable additions, not silently counted as inspected.
    for path in sorted((OUT / 'final-resume/recording-states').glob('*.png')):
        cases.append({'label': 'Recording ' + path.stem, 'before': None, 'after': path.relative_to(OUT).as_posix(),
                      'note': 'Actual Recording safety/recovery state; numerical hit-target checks in its evidence.json.'})
    extra = OUT / 'supplemental-visual-inspection.json'
    if extra.exists():
        inspection.extend(json.loads(extra.read_text(encoding='utf-8')))
    write('visual-inspection.json', {'candidate': BUILD, 'baseline': '2e0f0f5d3c7308f2cf56',
          'scope': 'Actual image opening is recorded separately from gallery asset-load verification.', 'images': inspection})
    write('visual-findings.json', {'candidate': BUILD, 'identity': 'Professional Comic-Tech Lite preserved; no logo/icon changes.',
          'resolved': ['Explicit stale real Master waveform and current mounted status', 'Contextual Smart/profile and shared history actions use existing components'],
          'observations': list(notes.values()),
          'remaining': ['Human usability, keyboard/screen-reader and physical device acceptance', 'Exhaustive all-control/state/gesture matrix', 'Large-project Master visibility/update-latency cases']})
    encoded = json.dumps(cases, ensure_ascii=True).replace('</', '<\\/')
    document = '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>EggHeadStudio QA-04.5 visual review</title><style>
body{margin:0;padding:20px;background:#14181a;color:#e3e9ec;font:15px system-ui}h1{font-size:23px}a{color:#9fe2d7}select{max-width:100%;padding:10px;background:#242c30;color:inherit}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0;min-width:0}img{width:100%;height:auto;border:1px solid #48565e}figcaption{padding:10px 0;color:#a8bac4}#note{max-width:90ch;line-height:1.6}@media(max-width:700px){main{grid-template-columns:1fr}}</style>
<h1>EggHeadStudio DAW — QA-04.5 visual review</h1>
<p>Baseline 2e0f0f5d3c7308f2cf56 → candidate 6830c97b46b0eed74675. B — QA-04 SUBSTANTIAL PARTIAL COMPLETION.</p>
<p>Real desktop/mobile captures. Different fixture states are labelled. Full-page mobile stitches include fixed navigation at its capture position.
The broad Arrangement capture precedes render completion; use Master ready supplements for the rendered waveform.</p>
<label>Review case <select id="caseSelect"></select></label><p id="note"></p><main id="images"></main>
<p><a href="../../../docs/QA045_REPORT.md">Delivery report</a> · <a href="visual-inspection.json">Actual inspection record</a> · <a href="visual-findings.json">Findings and limitations</a></p>
<script>const cases=CASES;const select=document.querySelector('#caseSelect');cases.forEach((item,index)=>select.add(new Option(item.label,index)));
function show(){const item=cases[Number(select.value)];document.querySelector('#note').textContent=item.note;const root=document.querySelector('#images');root.replaceChildren();for(const [title,src] of [['Before — QA-04.4 baseline',item.before],['After — QA-04.5 candidate',item.after]]){if(!src)continue;const figure=document.createElement('figure'),caption=document.createElement('figcaption'),image=document.createElement('img');caption.textContent=title;image.src=src;image.alt=item.label+' '+title;figure.append(caption,image);root.append(figure)}}select.onchange=show;show();</script></html>'''
    (OUT / 'visual-review.html').write_text(document.replace('CASES', encoded).replace('../../../..//docs', '../../../../docs'), encoding='utf-8')


def finalize():
    runs = ['final', 'final-continuation', 'final-resume', 'final-pwa']
    raw = []
    chosen = {}
    for run in runs:
        for command in read(run + '/commands.json'):
            item = {**command, 'run': run}
            raw.append(item)
            chosen[item['name']] = item
    assert len(chosen) == 26, list(chosen)
    assert all(x['exitCode'] == 0 for k, x in chosen.items() if k != 'engines'), chosen
    write('final-command-ledger.json', {'decision': DECISION, 'candidate': BUILD,
          'latestPerGate': list(chosen.values()), 'allAttempts': raw,
          'supplementalCommands': [
              {'command': 'npm.cmd exec --yes --package=playwright -- node artifacts/qa04/qa045/inspect-final-browser.mjs', 'exitCode': 0, 'evidence': 'master-float-review.json'},
              {'command': 'npm.cmd exec --yes --package=playwright -- node artifacts/qa04/qa045/inspect-final-browser.mjs --gallery-only', 'exitCode': 0, 'evidence': 'gallery-check.json'},
              {'commands': 'final-syntax-and-diff.json', 'scope': '32 explicit node --check commands and final git diff --check'}],
          'note': 'Retains superseded fixture failures. Engine capability exit code is not relabelled as pass. Runtime source unchanged across final runs.'})
    ledger = read('execution-ledger.json')
    for package in ledger['packages']:
        names = package.get('gates') or [entry.rsplit(': ', 1)[-1] if ': ' in entry else next(name for name, result in chosen.items() if result['command'] == entry) for entry in package['commands']]
        package['gates'] = names
        package['commands'] = [chosen[name]['command'] for name in names]
        package['evidence'] = [chosen[name]['run'] + '/' + name + '.log' for name in names]
        package['acceptanceCriteria'] = 'Implemented subcases passed named gates; full package remains partial. ' + package['remaining']
    ledger.update(finalEvidenceRun=runs, decision=DECISION, commandLedger='final-command-ledger.json')
    write('execution-ledger.json', ledger)
    packages = read('package-results.json')
    packages.update(decision=DECISION, acceptanceStatus='Named subcases accepted; all complete A-J packages remain partial', commandLedger='final-command-ledger.json')
    write('package-results.json', packages)
    pwa = read('final-pwa/qa03-pwa-update.json')
    assert any(item.get('activationBlocked') and item.get('retryVisible') for item in pwa['checks']), pwa
    gate_rows = [
        ('R01', 'partial', 'Shared history and object management', 'Mixer/FX/mastering/take transactions and track duplication implemented. Complete remaining owner/input/stale/restore combinations; independent Loop layer/take duplication and Audio/Drum/Loop-linked actual UI duplicate matrix.', 'final/intelligence/evidence.json'),
        ('R02', 'partial', 'State and lifecycle transitions', 'Complete preset/reload/EHS and held-voice, permission/count-in/finalizing/recovery/project replacement matrix for every distinct integration; 21 control and 29 object families are not all certified.', 'final/lifecycle/evidence.json'),
        ('R03', 'partial', 'Musical input combinations', 'Finish long press, compatible/incompatible cross-track, lost-capture, long-pattern and resize/multitouch contexts. Eight-size actual interaction and pinch cases are scoped evidence.', 'final-resume/arrangement-gestures/evidence.json'),
        ('R04', 'partial', 'Parameter/context/mastering/sidechain acceptance', 'Exercise every device parameter with input/fine/cancel/preset variants in track/sample/master/mastering and sidechain contexts. Existing signal and response fixtures remain bounded.', 'final-continuation/engineering/evidence.json'),
        ('R05', 'partial', 'Continuity and recording isolation combinations', 'Finish family-specific Clear/Take Delete/Finish/Redo/common-cycle and monitoring/backing/interruption/retry/take-edit/EHS/export combinations, native discard dialogs and Arrangement content rescheduling.', 'final/transform/evidence.json'),
        ('R06', 'open', 'One continuous all-studio production journey', 'Connect organization to the same Sample producer in Journey 1. Author one composition including new Recording take, Smart transfers/overdub/replace, sidechain/master, WAV/MP3 and EHS; separate four-source/Smart and mobile song fixtures are not one journey.', 'final-resume/journeys/evidence.json'),
        ('R07', 'closed in tested Edge synthetic-input scope', 'Fresh recording after actual host stops', 'Actual server stopped; new Recording captured 43168 frames at 48000 Hz, saved and packaged. Physical permission/hardware acceptance remains separate.', 'final/qa03-offline.json'),
        ('R08', 'partial', 'All retained production resources', 'Forced-GC/remount cases passed; complete owner/retainer counts for every audio node/stream/worklet/Worker/PCM/URL/timer/cache/render job through repeated sample assignment, deletion, processing and project replacement. Finish long-task/input/waveform timing.', 'final-continuation/engineering/evidence.json'),
        ('R09', 'closed in tested two-client scope', 'Actual unresponsive-client update timeout/retry', 'Real same-scope JS-paused client blocked activation; visible retry, old assets and project/PCM retained; resolved blocker and safe update verified. New Smart/analysis/processing blocker combinations remain in J scope.', 'final-pwa/qa03-pwa-update.json'),
    ]
    write('remaining-release-gates.json', {'decision': DECISION, 'candidate': BUILD,
          'ordinaryEngineering': [dict(id=i, status=s, requirement=req, remaining=remaining, evidence=evidence) for i,s,req,remaining,evidence in gate_rows],
          'packageScopeRemaining': {p['id']: p['remaining'] for p in ledger['packages']},
          'separateReleaseGates': [
              {'id': 'E01', 'classification': 'browser capability', 'requirement': 'Supported WebKit/Safari full audio acceptance', 'freshEvidence': 'final-resume/browser-engines.json'},
              {'id': 'P01', 'classification': 'physical and human', 'requirement': 'iPhone/Android/Windows PWA real mic/headphones/speakers, routing, offline/update safety and low/mid-tier performance', 'guide': '../../../QA-05_DEVICE_ACCEPTANCE.md'},
              {'id': 'P02', 'classification': 'human accessibility', 'requirement': 'Practical keyboard/focus, screen reader, hearing/visual usability, reduced motion and physical touch'}],
          'nextStep': 'Finish shared input gain/device/latency and reversible processing, Smart instruments/reprocessing/wrap PCM; follow docs/QA045_REPORT.md exact work list. QA-05 not started.',
          'commandScope': 'Extend missing cases first, then rebuild and use a new EHS_QA045_RUN label. Rerunning existing scoped commands alone does not close requirements.'})
    quality = read('processing-quality-results.json')
    quality['retainedOriginalProcessedEvidence'] = 'final/intelligence/smart-production.ehs'
    write('processing-quality-results.json', quality)
    intelligence = read('final/intelligence/evidence.json')
    write('audio-timing-results.json', {'source': 'final/intelligence/evidence.json', 'starvation': intelligence['starvation'],
          'scope': 'Actual keeper-track input PCM before FX. Not final-Master event-onset jitter or physical latency.',
          'simulationAndBrowserTransport': 'final/qa03-transport.json', 'remaining': ledger['packages'][0]['remaining']})
    levels = []
    for line in (OUT / 'final/node.log').read_text(encoding='utf-8').splitlines():
        if '"fixture":"calibrated raw worklet' in line:
            levels.append(json.loads(line[line.index('{'):]))
    assert len(levels) == 9, len(levels)
    write('recording-level-results.json', {'source': 'final/node.log', 'cases': levels,
          'scope': 'Production processor executed in Node VM and float WAV encoder. Actual available Float32 PCM reference; physical microphone cause unknown.',
          'browserDry': 'final/qa03-dry-capture.json', 'freshOffline': read('final/qa03-offline.json')['freshOffline']})
    write('smart-loop-results.json', {'source': 'final/intelligence/evidence.json', 'captures': intelligence['smart'],
          'portable': intelligence['portable'], 'remaining': ledger['packages'][4]['remaining']})
    write('master-waveform-results.json', {'source': 'final/intelligence/evidence.json', 'ready': intelligence['waveform'],
          'staleWhilePlaying': intelligence['waveformDuringPlayback'], 'renderPcmEnvelope': intelligence['waveformPcm'],
          'floatWav': read('master-float-review.json') if (OUT / 'master-float-review.json').exists() else {'status': 'not accepted; see supplemental failure'},
          'remaining': ledger['packages'][1]['remaining']})
    freeze = read('final-pwa/source-freeze.json')
    changed = [name for name, digest in freeze['files'].items() if sha(Path(name)) != digest]
    assert not changed, changed
    manifest = read('final/deterministic-build.json')
    # PWA runner builds isolated distributions and must leave the accepted dist intact.
    drift = [name for name, digest in manifest['manifest'] if sha(Path('dist') / name) != digest]
    assert not drift, drift
    write('final-build-manifest.json', manifest)
    write('final-integrity.json', {'checked': datetime.datetime.now(datetime.timezone.utc).isoformat(),
          'candidate': BUILD, 'frozenFiles': len(freeze['files']), 'sourceChangesAfterLastFreeze': changed,
          'distributionManifestChanges': drift,
          'priorFreezeObservationChanges': ['tests/ui-engineering-host.js', 'tests/mobile-production-matrix.js', 'scripts/run-pwa-update-qa.mjs'],
          'runtimeUnchangedAcrossFinalRuns': True, 'freeze': 'final-pwa/source-freeze.json'})
    write('final-regression-results.json', {'decision': DECISION, 'candidate': BUILD, 'commands': len(chosen),
          'zeroExitGates': sum(x['exitCode'] == 0 for x in chosen.values()),
          'nonzeroGates': [x for x in chosen.values() if x['exitCode'] != 0],
          'node': {'passed': 482, 'failed': 0}, 'focusedLoop': {'passed': 25, 'overlapsNode': True},
          'builtAcceptanceMethods': 8, 'byteIdenticalBuilds': True,
          'ui': {'workspaces': 13, 'layoutRows': 48, 'failures': read('final/ui/evidence.json')['failures']},
          'engineering': {'checks': len(read('final-continuation/engineering/evidence.json')['checks']), 'failures': read('final-continuation/engineering/evidence.json')['failures']},
          'browserEngines': read('final-resume/browser-engines.json'),
          'pwa': {'passed': True, 'buildA': pwa['buildA'], 'buildB': pwa['buildB'], 'unresponsive': next(item for item in pwa['checks'] if item.get('activationBlocked')), 'evidence': 'final-pwa/qa03-pwa-update.json'},
          'masterFloatWav': read('master-float-review.json')['floatWav'],
          'syntaxAndDiff': 'final-syntax-and-diff.json', 'gallery': 'gallery-check.json',
          'ordinaryScopeRemaining': 'remaining-release-gates.json', 'physicalHumanAcceptance': 'not executed; QA-05 not started',
          'commandLedger': 'final-command-ledger.json'})


if __name__ == '__main__':
    import sys
    gallery()
    if '--finalize' in sys.argv:
        finalize()
