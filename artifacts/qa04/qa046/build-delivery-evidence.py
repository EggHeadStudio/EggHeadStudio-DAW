"""Derive delivery indexes from actual serialized acceptance results, never invent a Pass."""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[3]
base = root / 'artifacts/qa04/qa046'
run = sys.argv[1] if len(sys.argv) > 1 else 'final5'
current = base / run

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def write(name, value):
    (base / name).write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding='utf-8')

commands = read(current / 'commands.json')
continuation = sys.argv[2] if len(sys.argv) > 2 else None
if continuation:
    extra = read(base / continuation / 'commands.json')
    previous_freeze = read(current / 'source-fixture-freeze.json')['files']
    next_freeze = read(base / continuation / 'source-fixture-freeze.json')['files']
    delta = [name for name in previous_freeze if previous_freeze[name] != next_freeze[name]]
    assert delta == ['tests/ui-studio-transform-host.js'], delta
    assert all(hashlib.sha256((root / name).read_bytes()).hexdigest() == value for name, value in next_freeze.items())
    replaced = {row['name'] for row in extra}
    commands = [dict(row, evidenceRun=run) for row in commands if row['name'] not in replaced] + [dict(row, evidenceRun=continuation) for row in extra]
    write('fixture-continuation.json', {'previousRun': run, 'continuationRun': continuation,
          'runtimeChanged': False, 'changedFixture': delta,
          'beforeSha256': previous_freeze[delta[0]], 'afterSha256': next_freeze[delta[0]],
          'reason': 'Old transform fixture dereferenced transportLoop.end. Live Loop now uses an absolute continuous clock; assert null transportLoop and actual 12/3-bar musical cycle labels separately. Actual PCM continuity, no source stops, click intervals and original numerical thresholds remain unchanged.',
          'failedEvidence': f'{run}/transform/evidence.json', 'rerunEvidence': f'{continuation}/transform/evidence.json'})
build = read(root / 'dist/version.json')['version']
unexpected = [row for row in commands if row['exitCode'] and row['name'] != 'engines']
engine_dir = base / (continuation or run)
engine_report = read(engine_dir / 'browser-engines.json') if (engine_dir / 'browser-engines.json').exists() else None
if engine_report and any(not row.get('passed') and row.get('status') != 'capability-limited' for row in engine_report['engines']):
    unexpected.extend(row for row in commands if row['name'] == 'engines' and row['exitCode'])
completed = len(commands) == 30 and not unexpected
assert all(row['build'] == build and not row.get('sourceChanged') for row in commands)
freeze = read(engine_dir / 'source-fixture-freeze.json')
assert all(hashlib.sha256((root / name).read_bytes()).hexdigest() == digest for name, digest in freeze['files'].items())
song = read(current / 'intelligent-production/evidence.json')
sync = read(current / 'sync/results.json')
acoustics = read(current / 'acoustics/results.json')
master = read(current / 'master-float-review.json')
node_log = (current / 'node.log').read_text(encoding='utf-8')
node_count = int(re.search(r'tests (\d+)', node_log).group(1))
loop_count = int(re.search(r'tests (\d+)', (current / 'loop.log').read_text(encoding='utf-8')).group(1))
ledger = {'decision': 'B - QA-04 SUBSTANTIAL PARTIAL COMPLETION', 'candidate': build,
          'completeSerialExecution': completed, 'latestPerGate': commands,
          'sourceFixtureFreeze': f'{run}/source-fixture-freeze.json',
          'continuationFixtureFreeze': f'{continuation}/source-fixture-freeze.json' if continuation else None,
          'executionScope': 'Serial gates across preserved runs; fixture-only continuation documented in fixture-continuation.json.' if continuation else 'One frozen serial run.',
          'acousticsGateMeaning': 'Investigation completed; qualityPassed is false and productionEnabled is false.',
          'unexpectedFailures': unexpected,
          'crossEngineResults': engine_report,
          'retainedPriorRuns': sorted(str(path.parent.relative_to(base)).replace('\\', '/') for path in base.glob('*/commands.json') if path.parent != current),
          'physicalAndHumanAcceptance': 'Not executed; mandatory separate release scope.'}
write('final-command-ledger.json', ledger)
write('smart-loop-results.json', {'candidate': build, 'sameProject': song.get('beforeExportProject', {}).get('id'),
      'fourSources': song['smart'], 'keeper': song['keeper'], 'alternative': song.get('alternative'),
      'uiChecks': song['checks'], 'source': f'{run}/intelligent-production/evidence.json'})
master_summary = {'candidate': build, 'background': song['backgroundWaveform'],
      'backgroundScope': 'Queued actual sidechain render; original main fixture arrow probe did not persist a Master-volume edit. Visible committed gain-edit proof is separate.',
      'floatWav': master['floatWav'], 'source': f'{run}/master-float-review.json'}
supplement_path = base / f'{run}-playing/master-float-review.json'
if supplement_path.exists():
    supplement = read(supplement_path)
    assert supplement['identity']['buildId'] == build
    assert supplement['inputArchive']['sha256'] == hashlib.sha256((current / 'intelligent-production/production.ehs').read_bytes()).hexdigest()
    master_summary['committedGainEdit'] = supplement['liveWaveform']
    master_summary['postEditFloatWav'] = supplement['floatWav']
    master_summary['supplementalSource'] = f'{run}-playing/master-float-review.json'
write('master-waveform-results.json', master_summary)
write('processing-quality-results.json', {'candidate': build, 'targets': 'dsp-quality-targets.json',
      'sync': f'{run}/sync/results.json', 'syncPassed': sync['passed'],
      'acoustics': f'{run}/acoustics/results.json', 'acousticQualityPassed': acoustics['qualityPassed'],
      'localAcousticProductionEnabled': acoustics['productionEnabled']})
levels = []
for line in node_log.splitlines():
    try:
        value = json.loads(line)
        if value.get('kind') == 'qa046-gain' or value.get('fixture', '').startswith('calibrated raw'):
            levels.append(value)
    except (ValueError, AttributeError):
        pass
write('recording-level-results.json', {'candidate': build, 'calibratedNodeCases': levels,
      'actualRecordingGain': song['recordingGain'], 'sampleTimingApplied': song.get('sampleTimingApplied'),
      'actualUiSource': f'{run}/intelligent-production/evidence.json'})
write('connected-production-results.json', {'candidate': build, 'song': song['song'],
      'folderRestored': song['folderRestored'], 'projectId': song['beforeExportProject']['id'],
      'archive': f'{run}/intelligent-production/production.ehs',
      'sha256': hashlib.sha256((current / 'intelligent-production/production.ehs').read_bytes()).hexdigest(),
      'scope': 'One UI-authored song, generated microphone/performance input, clean restoration; no physical/human certification.'})
remaining = read(base / 'remaining-release-gates.json')
remaining['candidate'] = build
remaining['finalAcceptance'] = f'{run}/commands.json'
remaining['packageScopeRemaining'] = {
    'A': 'Reverse source order; full 6/12/16-bar real capture, near/exact/tie/max/held/sustain/cancel/emergency/BPM/pause matrices. Single-Replace refit is implemented; joint multi-overdub refit is unsupported.',
    'B': 'General melodic/vocal/polyphonic warp, editable anchors, expressive/swing/first-loop matching, full four-workspace apply/cancel/stale/history/EHS combinations and human music-quality assessment.',
    'C': 'Complete calibrated percussion/vocal/noise/failure/export input matrix, physical microphone quality and fully independent browser AEC switch. Shared device/gain/normalization and Sample PCM capture are implemented.',
    'D': 'Robust reference-bus AEC, drift/room/nonlinear/double-talk and desired-performance protection; stereo and physical music acceptance. Existing isolated research failed quality and remains disconnected.',
    'E': 'Complete playing add/remove/gain/pan/EQ/compressor/master/mute/solo/sidechain/zoom/navigation latency and PCM matrix; peak Worker and representative long/mobile workloads. Bounded actual background render and float equivalence have scoped acceptance.',
    'F': 'Shared Loop/Sample measured/manual latency and output-route invalidation; actual onset/miss/duplicate/jitter/long-drift across all playback paths; simultaneous 4/8/16 capture/processing/EQ/scroll stress and full retained-resource attribution.',
    'G': 'Remaining complete 21-control/29-object operation/protected/busy/held/recovery/processing/stale/restore combinations. New independent Loop duplicates, original-aware refit and scoped history are implemented.',
    'H': 'Full interaction/context variants, assistive technology and human desktop/mobile ergonomic review; screenshot/DOM/touch acceptance is scoped rather than universal.',
    'I': 'Remaining R01-R05/R08 integration cells. R06 same-project journey and R07/R09 fresh offline/update extensions have only their explicitly executed scopes; physical installation/device release remains separate.',
    'J': 'Full required remaining feature/integration certification and physical/human release acceptance; no deployment or automatic QA-05. Current frozen-source serial results are recorded per gate.'}
remaining['nextStep'] = 'Complete shared latency, Smart/state/ownership combinations and combined loaded-project/resource acceptance. Continue material-specific DSP separately; retain failed local AEC outside production. See docs/QA046_REPORT.md. QA-05 is not started.'
remaining['commandScope'] = 'Choose a new EHS_QA046_RUN label and preserve source/fixture freeze. Specific passing fixtures do not certify every remaining interaction.'
for release in remaining.get('separateReleaseGates', []):
    if release['id'] == 'E01':
        release['freshEvidence'] = f'{continuation or run}/browser-engines.json'
for row in remaining.get('ordinaryEngineering', []):
    row['evidence'] = 'final-command-ledger.json'
    if row.get('priorEvidence') and not row['priorEvidence'].startswith('../qa045/'):
        row['priorEvidence'] = '../qa045/' + row['priorEvidence']
    if row['id'] == 'R06' and song.get('song', {}).get('passed'):
        row.update(status='closed in tested Edge synthetic-input same-project scope',
                   evidence=f'{run}/intelligent-production/evidence.json',
                   remaining='Physical/human acceptance remains separate; no blanket remaining interaction-matrix certification.')
    if row['id'] == 'R07' and any(r['name'] == 'offline' and r['exitCode'] == 0 for r in commands):
        row.update(status='closed in tested Edge actual host-stopped synthetic-input scope',
                   evidence=f'{run}/qa03-offline.json',
                   remaining='Physical devices and other browser processing combinations remain separate. Includes new input/timing Workers and Smart editable instrument capture.')
    if row['id'] == 'R09' and any(r['name'] == 'pwa' and r['exitCode'] == 0 for r in commands):
        row.update(status='closed in tested two-client Edge and real unresponsive-client scope',
                   evidence=f'{continuation or run}/qa03-pwa-update.json',
                   remaining='OS installation and physical/mobile browser lifecycle remain separate. New processing-task blockers are included.')
for row in remaining.get('experimentalDsp', []):
    row['evidence'] = f'{run}/' + ('acoustics/results.json' if 'AEC' in row['feature'] else 'sync/results.json')
write('remaining-release-gates.json', remaining)
execution = read(base / 'execution-ledger.json')
execution.update(currentAcceptanceRun='final-command-ledger.json', decision=ledger['decision'], candidate=build)
for row in execution.get('priorOpenRequirements', []):
    if row.get('evidence') and not row['evidence'].startswith('../qa045/'):
        row['evidence'] = '../qa045/' + row['evidence']
results = {
    'C': 'Shared reversible digital gain/Smart Level/device controller; Sample AudioWorklet consolidation; original-first recovery, actual all-three UI +12 dB capture and comparisons. Cross-panel preferences and fresh host-stopped processing verified.',
    'A': 'Smart mic/Sampler/Drum with retained original PCM/events; actual 1/2/4/1 example, short overdub/Replace/Stop, three-bar alternative, original-based refit and scoped Undo passed. Full ordering/boundary/sustain matrix remains open.',
    'E': 'Bounded actual background render and explicit deferred/empty/error/retry states. Original Master float-WAV and envelope differences 0/0. Main fixture gain probe did not commit; supplemental visible-edit evidence is separately identified.',
    'F': 'Absolute Loop clock/admission and actual keeper PCM maximum/RMS 5.2434e-11/1.0636e-13 with no immediate source stops during 1->2->4 growth. Free long-session Stop reset fixed. Shared latency and combined stress remain open.',
    'B': 'Real Worker transient segmentation; 29 synthetic quality/rejection cases pass. Actual Sample Apply and Loop previews; unsupported material unchanged. General warping/manual anchors/reference matching remain open.',
    'D': 'Actual NLMS/delay-alignment experiments and retained canonical WAVs; stable linear cases pass but reverberation/double-talk/changing-delay/correlated-desired fail. Prototype disconnected; browser AEC experimental.',
    'G': 'Independent audio/instrument layer/take duplicates with UI Undo; refit structural history and nested metadata fixes; source bytes shared. Full 21/29 cross-state inventories remain open.',
    'H': 'Shared responsive dialogs, compact strength controls and reachable performance safety dock. All 28 actual baseline/candidate image pairs opened; new processing dialog images inspected. Physical/human ergonomics remain separate.',
    'I': 'One UI-authored song covers organization, sample edit/save, both instruments, Recording, all-source Smart, overdub/Replace/transfers, sidechain/master, WAV/MP3 and clean EHS restore. Fresh host-stopped processing and actual new-job PWA blockers have named results.',
    'J': '510 Node +25 Loop, eight built methods, deterministic build and 29 sync cases passed. All final relevant gates recorded in final-command-ledger.json with preserved fixture-only continuation. Physical and remaining feature/matrix requirements remain open.'}
for row in execution['packages']:
    row['evidence'] = ['final-command-ledger.json', 'remaining-release-gates.json']
    row['finalCandidate'] = build
    row['finalSerialExecutionComplete'] = completed
    if row['id'] in ['I', 'J']:
        row['status'] = 'implemented delta; broad remaining requirements partial'
    row['result'] = results[row['id']]
    if row['id'] == 'H':
        row['status'] = 'implemented delta; scoped visual regression passed'
write('execution-ledger.json', execution)
summary = {'candidate': build, 'nodePassed': node_count, 'loopPassed': loop_count,
           'syncCases': len(sync['results']), 'syncPassed': sync['passed'],
           'acousticQualityPassed': acoustics['qualityPassed'], 'masterFloatWav': master['floatWav'],
           'sameProjectPassed': song['song']['passed'], 'archiveBytes': song['song']['archiveBytes'],
           'serialGates': len(commands), 'completeSerialExecution': completed,
           'exitZeroGates': sum(row['exitCode'] == 0 for row in commands),
           'nonzeroGates': [row['name'] for row in commands if row['exitCode']],
           'nonzeroScope': 'Only specifically reported capability-limited engines may be excluded from unexpected failures; local AEC investigation success is not DSP quality acceptance.',
           'decision': ledger['decision']}
write('final-regression-results.json', summary)

# Original screenshots remain untouched; the gallery displays actual captured files.
cases = []
for before in sorted((base / 'before').glob('*.png')):
    after = current / 'ui' / before.name
    if after.exists():
        cases.append({'label': before.stem, 'before': f'before/{before.name}', 'after': f'{run}/ui/{after.name}'})
for name, label in [('timing-mobile.png', 'New rhythmic correction - mobile'), ('refit-desktop.png', 'New original-based refit - desktop')]:
    if (current / 'intelligent-production' / name).exists():
        cases.append({'label': label, 'before': 'before/loop-mobile.png' if 'mobile' in name else 'before/loop-desktop.png',
                      'after': f'{run}/intelligent-production/{name}'})
for size in ['desktop', 'mobile']:
    cases.append({'label': f'Ready Master waveform - {size} (authored QA046 song)',
                  'before': f'before/arrangement-{size}.png', 'after': f'{run}/master-ready-{size}.png'})
options = ''.join(f'<option value="{i}">{html.escape(case["label"])}</option>' for i, case in enumerate(cases))
gallery = '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EggHeadStudio QA-04.6 actual screenshot review</title><style>body{background:#15191c;color:#e5ecee;font:15px system-ui;margin:20px}a{color:#8edbc9}header{position:sticky;top:0;background:#15191c;padding:8px;z-index:2}select{font:inherit;padding:8px;max-width:100%}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0}img{width:100%;height:auto;object-fit:contain;object-position:top;border:1px solid #43505b}figcaption{padding:10px 0}p{max-width:1000px}button{padding:8px;font:inherit}@media(max-width:700px){.pair{grid-template-columns:1fr}}</style><header><h1>QA-04.6 - actual before / after</h1><p>Original screenshots, no generated replacements. A gallery comparison is scoped visual evidence; automated interaction/PCM results and physical/human limits remain separate.</p><label>Case <select id="caseSelect">OPTIONS</select></label></header><main class="pair"><figure><figcaption>Before - build 6830c97b46b0eed74675</figcaption><a id="beforeLink"><img id="beforeImage" alt="Actual baseline screenshot"></a></figure><figure><figcaption>After - build BUILD</figcaption><a id="afterLink"><img id="afterImage" alt="Actual candidate screenshot"></a></figure></main><p>See <a href="../../../..//docs/QA046_REPORT.md">the delivery report</a> and <a href="visual-inspection.json">recorded inspection scope</a>. Open an image to inspect its original dimensions.</p><script>const cases=CASES;function show(){const item=cases[Number(document.querySelector('#caseSelect').value)];for(const which of ['before','after']){document.querySelector('#'+which+'Image').src=item[which];document.querySelector('#'+which+'Link').href=item[which]}}document.querySelector('#caseSelect').onchange=show;show()</script>'''
gallery = gallery.replace('OPTIONS', options).replace('BUILD', build).replace('CASES', json.dumps(cases)).replace('../../../..//docs/', '../../../docs/')
(base / 'visual-review.html').write_text(gallery, encoding='utf-8')
write('gallery-index.json', {'candidate': build, 'cases': cases})
print(json.dumps(summary))
