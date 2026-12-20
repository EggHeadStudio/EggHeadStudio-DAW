"""Derive QA-04.4 evidence from a completed, identified run; no app mutation."""
import hashlib
import json
import math
import pathlib
import re
import statistics
import sys

root = pathlib.Path(__file__).resolve().parent
repo = root.parents[2]
label = sys.argv[1] if len(sys.argv) > 1 else 'reviewed'
run = root / label


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def put(name, value):
    (root / name).write_text(json.dumps(value, indent=2) + '\n', encoding='utf-8')


def summary(values):
    values = sorted(values)
    return dict(count=len(values), median=statistics.median(values),
                p95=values[math.ceil(.95 * len(values)) - 1], worst=max(values))


def ref(path):
    return f'{label}/{path}'


commands = read(run / 'commands.json')
expected = ['node', 'loop', 'build', 'deterministic', 'built', 'closure',
            'transport', 'dry', 'backing', 'tempo', 'safety', 'connected',
            'offline', 'ui', 'completion', 'lifecycle', 'transform',
            'engineering', 'journeys', 'recording-states',
            'arrangement-gestures', 'source', 'engines', 'pwa', 'diff']
assert [item['name'] for item in commands] == expected, 'Run is incomplete'
assert all(item['exitCode'] == 0 for item in commands if item['name'] != 'engines')
manifest = read(run / 'deterministic-build.json')
build = manifest['build']
assert all(item['build'] == build for item in commands)
ui = read(run / 'ui/evidence.json')
completion = read(run / 'completion/evidence.json')
life = read(run / 'lifecycle/evidence.json')
engineering = read(run / 'engineering/evidence.json')
journeys = read(run / 'journeys/evidence.json')
transform = read(run / 'transform/evidence.json')
recording = read(run / 'recording-states/evidence.json')
gestures = read(run / 'arrangement-gestures/evidence.json')
source = read(run / 'source-acceptance.json')
engines = read(run / 'browser-engines.json')
pwa = read(run / 'qa03-pwa-update.json')
four = read(run / 'qa03-four-source.json')
dry = read(run / 'qa03-dry-capture.json')
offline = read(run / 'qa03-offline.json')
transport = read(run / 'qa03-transport.json')
for value in [ui, completion, life, engineering, journeys, transform, recording, gestures]:
    assert value['identity']['buildId'] == build
    assert not value.get('failures') and not value.get('error')
assert len(source['gates']) == 3 and all(item['passed'] for item in source['gates'])
assert engines['identity']['buildId'] == build
assert all(item.get('passed') or item.get('status') == 'capability-limited'
           for item in engines['engines']), 'Unexpected engine failure'
assert pwa['buildA'] == build and pwa['approvedActivation']
checks = {item['name']: item.get('result') for item in engineering['checks']}

# Verify the final run did not observe a moving source/fixture target.
freeze = read(run / 'source-fixture-freeze.json')
changed = [item['name'] for item in freeze['files']
           if hashlib.sha256((repo / item['name']).read_bytes()).hexdigest() != item['sha256']]
dist_changed = [name for name, digest in manifest['manifest']
                if hashlib.sha256((repo / 'dist' / name).read_bytes()).hexdigest() != digest]
put('final-integrity.json', dict(build=build, frozenFiles=len(freeze['files']),
                               changedSourceOrFixture=changed,
                               distributionFiles=len(manifest['manifest']),
                               changedDistribution=dist_changed))
assert not changed and not dist_changed
put('final-build-manifest.json', manifest)

built = [json.loads(line) for line in (run / 'built.log').read_text(encoding='utf-8').splitlines()
         if line.startswith('{')][1:]
put('recording-isolation-results.json', dict(
    build=build, evidence=[ref('qa03-dry-capture.json'), ref('built.log'), ref('recording-states/evidence.json')],
    dryCapture=dry['result'], portableRestoredPcm=four['restoredPcm'], builtMethods=built,
    recordingStates=recording,
    scope='Synthetic digital input and actual AudioWorklet. No acoustic/physical route acceptance. Full interruption/retry/take/edit/export integration remains R05.'))
put('live-continuity-results.json', dict(
    build=build, evidence=ref('transform/evidence.json'),
    membershipFamilies=['Sampler', 'Drum Rack', 'Audio Sample', 'Microphone'],
    fourSourceMembership=transform['allSourceMembership'], continuousPcm=transform['continuity'],
    click=transform['click'], finishedCaptureSubscriptions=engineering['finishedCaptureListeners'],
    scope='Named four-source membership edits and one sustained-source PCM observation window; not every required family/operation/protected-state combination. See R05.'))

resources = checks['retained-resources']
frames = [dict(layers=item['count'], intervalMs=summary(item['intervals'][1:]),
               rawFirstIntervalMs=item['intervals'][0]) for item in completion['performance']['loops']]
put('performance-resource-results.json', dict(
    build=build, evidence=[ref('engineering/evidence.json'), ref('completion/evidence.json')],
    method=resources['method'], navigationSummaryMs=summary([x['ms'] for x in resources['times']]),
    timingScope='Host click-to-two-rAF wall time includes automation; not input latency or a hardware benchmark. CPU throttle is not physical mobile hardware.',
    throttled=resources['throttled'], samples=engineering['resources'],
    objectCycles=checks['object-create-remove-and-project-replacement'],
    finishedCaptureSubscriptions=engineering['finishedCaptureListeners'], loopFramePacing=frames,
    framePacingMethod='Exactly the first rAF interval is excluded for every layer count because initialization compares performance.now with a pending rAF timestamp. All raw intervals, including first values, are retained. No audio threshold changed.',
    beforeAnalysis='retained-resource-analysis.json',
    scope='Stable named resource counts do not prove absence of all leaks. Heap trend is retained. Worker/stream/buffer/URL/timer/audio-node lifecycle and distinct pointer/redraw/initial-render timing remain R08.'))
memory = read(root / 'retained-resource-analysis.json')
memory.update(finalBuild=build, finalEvidence=ref('engineering/evidence.json'), finalCounts=[dict(
    batch=x['batch'], dom=x['dom'], heapBytes=x['memory']['usedSize'],
    observerTargets=x['owned']['resize']['observed']) for x in engineering['resources']])
put('retained-resource-analysis.json', memory)
devices = read(root / 'device-parameter-matrix.json')
devices.update(build=build, parameterEvidence=ref('engineering/evidence.json'),
               uiEvidence=ref('completion/evidence.json'),
               scalarBoundaries=checks['device-parameter-boundaries'],
               allEqFilterSignals=checks['all-eq-filter-signals'], signalDsp=checks['signal-dsp'],
               selectedMasterMobileDeviceCases=checks['mobile-master-device-layout'], remainingGate='R04')
put('device-parameter-matrix.json', devices)

put('gesture-acceptance-matrix.json', dict(
    build=build, implementation=['src/arrangement-workspace.js', 'src/mobile-workspace.js', 'src/sampler-ui.js'],
    productionMatrix=journeys['gestures'], precision=checks['short-clip-precision'],
    masterRange=engineering['ranges'], arrangement=gestures,
    scope='8 sizes x 16 production interactions; precise clips at 8 sizes; actual two-contact ruler/clip/brace/empty-lane commit/cancel at 390px. Not the full long-press/cross-track/lost-capture/long-pattern/panel-resize matrix. See R03.'))
production = read(root / 'production-journey-results.json')
production.update(build=build, connectedSong=journeys['song'],
                  continuedRestoredSongInteractionMatrix=journeys['gestures'],
                  fourSourcePortablePcm=four['restoredPcm'],
                  offline=dict(serverStopped=offline['serverStopped'], factory=offline['factory'], download=offline['download']))
for row in production['journeys']:
    row['evidence'] = [path.replace('verified/', ref('')).replace('accepted/', ref(''))
                       for path in row.get('evidence', [])]
put('production-journey-results.json', production)
put('browser-availability.json', dict(
    build=build, primaryEdge=ui['identity']['engines']['edge'], sourceAcceptance=source,
    installedEngineAcceptance=engines, installationLog='browser-install.log',
    scope='Edge final functional gates; Firefox library and measured EQ subset. Windows WebKit capability is reported exactly; this is not physical Safari acceptance.',
    remaining='Supported WebKit/Safari audio, physical PWA/input/hardware and human accessibility remain mandatory release gates. Ordinary QA-04 work is separately listed.'))

for name in ['control-family-owner-matrix.json', 'object-lifecycle-matrix.json', 'execution-ledger.json']:
    text = (root / name).read_text(encoding='utf-8').replace('accepted/', ref('')).replace('verified/', ref(''))
    value = json.loads(text)
    value['build'] = build
    value['remainingReleaseGates'] = 'remaining-release-gates.json'
    if name == 'execution-ledger.json':
        value['status'] = 'B - QA-04 PARTIAL COMPLETION; all named final functional gates passed, full ordinary scope remains open.'
        value['commands'] = ref('commands.json')
        for package in value['packages']:
            package['finalAcceptance'] = 'Named cases passed; complete required matrix remains partial. See remaining-release-gates.json.'
        package = next(x for x in value['packages'] if x['id'] == 'E')
        package.update(confirmedDefect='Selected mobile Mastering device inherited desktop minimum width and EQ columns.',
                       correction='Full-width flowing selected editor; all seven stages at six mobile sizes; complete EQ and Multiband controls retained.',
                       implementation='src/studio.css; src/studio-workflows.js; shared EQ/device/DSP implementation')
        package = next(x for x in value['packages'] if x['id'] == 'F')
        package['correction'] = 'Original Recording controls/recovery dock and inline notices; hide prior-workspace toast through permission/count-in; finished Loop capture disposal and subscription cleanup; actual continuity and eight-state acceptance.'
    put(name, value)

def numbers_in(value, key):
    if isinstance(value, dict):
        if key in value:
            yield value[key]
        for child in value.values():
            yield from numbers_in(child, key)
    elif isinstance(value, list):
        for child in value:
            yield from numbers_in(child, key)


def tap_count(name):
    return int(re.findall(r'^[^\r\n]*\btests\s+(\d+)\s*$', (run / name).read_text(encoding='utf-8'), re.M)[-1])


assert all(item['exitCode'] == 0 for item in read(run / 'syntax.json')['files'])
metrics = dict(nodeTests=tap_count('node.log'), focusedLoopTests=tap_count('loop.log'), builtMethods=len(built),
               layoutChecks=len(ui['matrix']), loopLifecycleCases=len(life['cases']),
               engineeringChecks=len(engineering['checks']), masterMobileDeviceCases=len(checks['mobile-master-device-layout']),
               scalarEndpointRenders=len(checks['device-parameter-boundaries']['cases']),
               scalarResponseDifferences=len(checks['device-parameter-boundaries']['responses']),
               eqBandTypeSignals=len(checks['all-eq-filter-signals']),
               connectedStages=len(journeys['song']['steps']), productionViewports=len(journeys['gestures']['results']),
               recordingStates=len(recording['states']), pinchSequences=len(gestures['pinch']),
               dryWorstRelativeDb=max(numbers_in(dry, 'relativeDb')),
               restoredPcm=four['restoredPcm'], continuousPcm=transform['continuity'],
               deterministicTimingMaxSeconds=max(x['maximumError'] for x in transport['result']['twelveBarTiming']),
               syntaxFiles=len(read(run / 'syntax.json')['files']))
put('final-regression-results.json', dict(
    decision='B - QA-04 PARTIAL COMPLETION', build=build,
    fixtureRevision=four['fixtureRevision'], uiFixtureRevision=ui['identity']['uiFixtureRevision'],
    sourceRevision=freeze['sourceRevision'], sourceAndFixtureIntegrity='final-integrity.json', syntaxEvidence=ref('syntax.json'),
    commands=commands, zeroExitCommands=sum(x['exitCode'] == 0 for x in commands),
    engineGate=('Installed Windows WebKit lacks Web Audio; engine command retains nonzero exit and mandatory release gate.' if next(x for x in commands if x['name'] == 'engines')['exitCode'] else 'Available engine cases passed; physical browser/hardware/human acceptance remains open.'),
    metrics=metrics, pwa=pwa, remaining='remaining-release-gates.json'))
print(json.dumps(dict(build=build, metrics=metrics), indent=2))
