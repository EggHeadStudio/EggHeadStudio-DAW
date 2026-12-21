"""Write current-candidate report measurements from saved observations."""
import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[3];b=Path(__file__).resolve().parent
run=sys.argv[1];r=b/run
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
x=read(r/'intelligent-production/evidence.json');sync=read(r/'sync/results.json');master=read(r/'master-float-review.json');ledger=read(b/'final-command-ledger.json');warp=[a for a in sync['results'] if a.get('applied')]
assert ledger['completeSerialExecution']
k=x['keeper'];g=x['recordingGain']['input'];vol=read(b/f'{run}-playing/master-float-review.json');v=vol['liveWaveform'];perf=read(b/'performance-results.json')
p=root/'docs/QA046_REPORT.md';s=p.read_text(encoding='utf-8').split('## Prior candidate measurements')[0]
s=s.replace('Final candidate acceptance is still being assembled; consult the final command ledger for actual executions.', 'The final frozen-candidate run completed. Consult the final command ledger for the exact executed scope and separate WebKit capability limit.')
s+='''## Final candidate and executed acceptance

'''
s+=f"Starting runtime `6830c97b46b0eed74675` -> final runtime `{ledger['candidate']}`. Final source/fixtures stayed frozen throughout the full `{run}` run; its 30 gate executions share the same build. Earlier failures and fixture/runtime corrections remain in their original run directories. The final candidate includes the mobile Sample sticky-row fix; no prior-build pass substitutes for its final gate execution. No audio thresholds were weakened.\n\n"
s+='| Gate / observation | Actual result |\n| --- | --- |\n'
s+=f"| Node / Loop / built audio | 510/510 Node, 25/25 focused Loop, eight built audio methods passed. |\n"
s+=f"| Same-song production | 22 actual UI stages; {x['song']['tracks']} tracks; {x['song']['archiveBytes']:,}-byte EHS. User-folder organization, sample edit/save, both instruments, Recording, Smart/overdub/Replace/transfers, sidechain/master, WAV/MP3 and empty-origin restoration passed. |\n"
s+=f"| Actual keeper during 1 -> 2 -> 4 cycle growth | {k['frames']:,} PCM frames at {k['sampleRate']:,} Hz; repeat maximum/RMS difference {k['maximumError']:.6g}/{k['rmsError']:.6g}; RMS {k['rms']:.6g}; immediate source stops {k['immediateStops']}. |\n"
f=master['floatWav'];s+=f"| Original Master / float WAV | {f['frames']:,} frames, {f['sampleRate']:,} Hz stereo; sample maximum/RMS {f['maximumError']}/{f['rmsError']}; {f['bins']} envelope bins, maximum difference {f['envelopeMaximumError']}. |\n"
s+=f"| Committed playing Master change | Visible pointer plus ordinary fine arrow keys committed volume {v['committedMasterVolume']}; matching revision ready after {v['elapsedMs']:.1f} ms, actual full render {v['renderMilliseconds']:.1f} ms, playback continued. Keeper maximum/RMS {v['continuity']['maximumError']}/{v['continuity']['rmsError']}, zero immediate stops; post-edit float WAV/envelope differences 0. |\n"
s+=f"| Rhythmic DSP | {len(sync['results'])} cases (24 supported + five rejected/unchanged); maximum onset {max(a['onsetMaximumMs'] for a in warp):.6g} ms, pitch {max(a['pitchErrorCents'] for a in warp):.6g} cents; exact frames/original hashes; minimum transient energy ratio {min(a['transientEnergyRatio'] for a in warp):.7g}. |\n"
s+=f"| DSP preparation CPU | Maximum {max(a['milliseconds'] for a in warp):.3f} ms in Node; not browser input latency. |\n"
s+=f"| Shared recording gain | Actual all-three-workspace +12 dB capture. Recording measured input peak/RMS {g['input']['peak']:.7g}/{g['input']['rms']:.7g}; constant-gain output plan peak/RMS {g['outputPeak']:.7g}/{g['outputRms']:.7g}. Original retained; calibrated applied-PCM cases are in recording-level-results.json. |\n"
t=read(r/'qa03-transport.json')['result'];c=read(r/'transform/evidence.json')['continuity']
s+=f"| Actual twelve-bar transport | {t['freeEvents']} Free events; maximum registered interval error {t['maximumFreeIntervalError']:.6g} seconds. Scheduling timestamps are separate from PCM. |\n"
s+=f"| Actual live membership edits | {c['frames']:,} PCM frames at {c['sampleRate']:,} Hz; minimum/maximum 10 ms RMS {c['minimum10msRms']:.7g}/{c['maximum10msRms']:.7g}; zero source stops during remove/Undo/reorder and 12 -> 3-bar musical cycle change. |\n"
s+='| Offline / PWA | Fresh recording and new input/timing Workers plus editable Smart capture passed after the actual host stopped. Two-client update safety includes actual held analysis/warp/input jobs, Refit and storage, and a real JS-paused unresponsive client. R07/R09 prior accepted lineage is retained. |\n'
s+='| Browser scope | Desktop Edge full suite and Firefox named library/EQ cases. Installed Windows WebKit lacks native OfflineAudioContext (including prefixed probe); its audio gate is capability-limited, not passed. |\n'
s+='| Visual / touch | Eight viewport sizes across six main workspaces, complete existing production gesture matrix and actual desktop/mobile before/after image review. See visual-inspection.json and visual-review.html. |\n\n'
s+='The original main fixture ArrowLeft probe did not persist a Master-volume edit and is not used as that evidence. The separate final-candidate visible-fader fixture imports the exact final song archive, verifies its SHA-256, waits for the committed matching revision, captures actual PCM and exports float WAV. Native slider geometry initially landed at 0.82; precise ordinary arrow-key steps target 0.80 without changing audio thresholds. Failed diagnostic evidence is retained.\n\n'
s+='### Exact Smart capture observations\n\nAt 120 BPM and 48 kHz, actual capture frames are authoritative; UI-requested Finish durations are approximate.\n\n| Source | Requested bars | Actual frames / bars | Selected bars | Original event count |\n| --- | --- | --- | --- | --- |\n'
for a in x['smart']:
 c=a['clip'];cap=c.get('instrumentCaptures',[None])[0];frames=cap['frames'] if cap else c['recording']['frames'];bars=frames/96000;events=str(len(cap['originalNotes'])) if cap else 'Original PCM'
 s+=f"| {a['source']} | {a['requestedBars']} | {frames:,} / {bars:.6f} | {c['loopBars']} | {events} |\n"
alt=x['alternative'];s+=f"\nAlternative microphone Replace selected {alt['bars']} bars from {alt['actualBars']:.6f} captured bars; internal sync applied: {alt.get('sync',{}).get('applied',False)}. Uncertain alignment retains the boundary result and original timing. Original note pitch/velocity/pad/on/off data and chosen lengths are in smart-loop-results.json. Initial common phase metadata is zero; independent periods remain explicit. Held seams retrigger split notes and are not synthesis ties. Complex sustain/polyphony/order/max production acceptance remains open.\n\n"
s+='### Performance and retained-resource scope\n\n'
s+='| Measurement | Baseline | Candidate |\n| --- | --- | --- |\n'
for key,label in [('workspaceSwitchMs','Workspace switch p95 / max (ms)')]:
 a=perf['baseline'][key];c=perf['candidate'][key];s+=f"| {label} | {a['p95']:.1f} / {a['maximum']:.1f} | {c['p95']:.1f} / {c['maximum']:.1f} |\n"
for a,c in zip(perf['baseline']['playingLayerFrames'],perf['candidate']['playingLayerFrames']):s+=f"| {c['layers']} playing layers: frame p95 / max (ms) | {a['frameIntervalsMs']['p95']:.1f} / {a['frameIntervalsMs']['maximum']:.1f} | {c['frameIntervalsMs']['p95']:.1f} / {c['frameIntervalsMs']['maximum']:.1f} |\n"
s+='\nUnforced usedJSHeapSize snapshots during 4/8/16 playing layers (baseline -> candidate): '+', '.join(f"{a['layers']}: {a['usedJsHeapBytes']/1048576:.2f} -> {c['usedJsHeapBytes']/1048576:.2f} MiB" for a,c in zip(perf['baseline']['playingLayerFrames'],perf['candidate']['playingLayerFrames']))+'. These are GC-sensitive observations, not peak memory or proof of a leak. The single-run workspace-switch p95 increased; no global performance improvement is claimed.\n'
resources=perf['resourceRemounts'];s+=f"Forced-GC remount heap used {resources[0]['heapUsedBytes']:,} -> {resources[-1]['heapUsedBytes']:,} bytes over {len(resources)} measured batches; DOM nodes {resources[-1]['domNodes']}, listeners {resources[-1]['listeners']} and session-map counts remained stable in this fixture. Full audio/Worker/PCM retained-owner profiling remains open.\n"
s+='\nOne unthrottled desktop Edge run per build, 120 animation frames per layer count, effects/sidechain preserved. This is not a statistical speedup claim, physical audio latency or simultaneous capture/processing stress acceptance. Baseline runtime bytes were matched against original recorded SHA-256 hashes, preserving historical mixed Windows line endings in an isolated temporary checkout. performance-results.json records actual heaps, long tasks and forced-GC remount resources. These observations do not attribute every audio/Worker/PCM owner. Main fixture scheduler diagnostics are retained verbatim; no universal zero-starvation claim is made.\n\n'
d=x['backgroundWaveform']['diagnostics'];s+=f"Main production diagnostics: {d['windows']} scheduler windows, {d['starvations']} starvation observations, maximum lateness {d['maxLatenessSeconds']:.6g} seconds. Registered scheduling timestamps and the actual keeper PCM are separate measurements; neither UI frame rate nor this finite window certifies universal zero missed notes.\n\n"
a=read(r/'acoustics/results.json')
s+='### Acoustic prototype quality (not enabled)\n\nDeclared targets: steady ERLE >=12 dB, desired attenuation <=1 dB, desired SNR >=15 dB; originals unchanged. Delay-aligned, trained post-capture NLMS is research only.\n\n| Synthetic path | ERLE (dB) | Desired gain (dB) | Desired SNR (dB) | All targets |\n| --- | --- | --- | --- | --- |\n'
for row in a['results']:s+=f"| {row['name']} | {row['erleDb']:.2f} | {row['desiredGainDb']:.2f} | {row['desiredSnrDb']:.2f} | {row['meetsDeclaredTargets']} |\n"
s+='\nThese failures prohibit exposing the prototype as a production Speaker processor. Digital routing isolation below -50 dB remains a separate passing requirement; it does not establish acoustic backing removal.\n\n'
s+='''## Smallest coherent remaining development scope

1. Finish shared Loop/Sample measured/manual latency compensation and output-route invalidation, with actual onset comparisons.
2. Close named remaining Smart ordering/boundary/sustain/refit and 21-control/29-object state/owner cells, prioritizing project replacement, held voices, recovery and processing cancellation.
3. Run combined 4/8/16-layer capture + processing + EQ/scroll/navigation, full retained-resource attribution and long/mobile Master-refresh measurements. Preserve effects and all numerical limits.
4. Extend rhythmic DSP with material-specific quality evidence. Keep failed local AEC disconnected; robust reference-bus/room/double-talk processing is a separate advanced DSP scope.

## Owner-testing and release decision

The executed scope has no known unresolved critical audio/project/update-safety defect. This candidate is suitable for controlled local owner testing using backed-up projects and the documented supported/experimental boundaries. It is not release acceptance: QA-04 remains open. Shared latency and mandatory feature/interaction/resource requirements above prevent decision A. Experimental DSP does not conceal these ordinary engineering requirements.

Physical microphone/speaker/phone/Bluetooth/installation and human music-quality/ergonomics acceptance were not executed because this environment supplies desktop browser automation and generated input, without calibrated connected hardware or a listening panel. WebKit audio was attempted and is capability-limited for the stated native API reason. General vocal/polyphonic warping and robust AEC were not certified because their implementation/quality is incomplete, not because a synthetic pass was assumed to cover them. No QA-05 execution, commit, push or deployment occurred.

Exact review, local verification and optional Git publication commands are in [QA046_LOCAL_REVIEW.md](QA046_LOCAL_REVIEW.md). Complete commands, failures, source/build hashes, preserved lineage and specific remaining gates are in [the evidence directory](../artifacts/qa04/qa046/). The original/processed canonical WAVs and final portable song remain available; byte-identical repeated intermediates were pruned with a SHA-256/provenance index. No user source or recordings were removed.
'''
p.write_text(s,encoding='utf-8')
print('Updated report',ledger['candidate'])
