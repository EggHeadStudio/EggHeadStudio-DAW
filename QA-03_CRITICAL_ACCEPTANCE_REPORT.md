# QA-03 Critical Acceptance Execution Ledger

Updated: 2026-12-19  
Decision: **A — QA-03 AUTOMATED FUNCTIONAL ACCEPTANCE PASSED.**

QA-04 may begin after owner review. It has not been started. Physical-device,
comprehensive cross-browser, accessibility and performance release acceptance
remain mandatory and are not represented by this automated decision.

## Identity and scope

- Local candidate: `c6a58c625656da29f1b9`, 86 versioned assets; two consecutive npm builds match. Clean independent outputs are also byte-identical across all 96 files ([manifest digest](./artifacts/qa03-deterministic-build.json)).
- Git HEAD and independently queried remote HEAD: `05a8362b2039f6fbad4a9c3b0061e7bd3c35eef3`.
  The candidate includes uncommitted changes; HEAD alone is not its identity.
- Independently queried deployed `version.json`: `c48cef50363dc5aa24ca`.
  The old user-provided deployment expectation is superseded by this observation.
- Microsoft Edge 159.0.4402.55 on Windows NT 10.0.26200.0; Node 24.20.0.
  Isolated disposable profiles/origins, synthetic microphone input only.
  Each browser runner verifies loaded build and test-fixture identity. Exact fixture
  revisions are in the JSON evidence and command logs; fixture revisions changed
  as the acceptance coverage was extended.
- Final fixture SHA-256: `c98d1bcccbddf7889ade046e6f8595c3137f5df106d44e9617c99725b1ebb9e6`.
- Node regression: **398/398**. Focused Loop regression: **25/25**.
- No commit, push or deployment was performed. No user browser profile or project was used.

## Authoritative acceptance ledger

| Package | Result | Executed evidence |
|---|---|---|
| 1 - Actual PWA update safety | **PASS** | Two real deterministic builds A `c6a58c625656da29f1b9` and B `acaae4efcfbbd2aa86ad`, same origin/scope and two live clients. Missing B shell module rejects installation and removes its partial cache while A remains active. Repaired B waits; Later retains A. Real production states in the other client block Update Now: Loop mic, instrument capture, count-in, Recording Studio capture, finalization, buffered recovery, dirty project, playback and archive export. No unsafe reload. Safe approval loads/confirms B in both clients. Project/track/Loop/take IDs and source SHA-256 survive. Old assets remain available to A clients; old cache is removed only after clients report B. [Evidence](./artifacts/qa03-pwa-update.json). |
| 2 - Four-source composition, transfer and isolation | **PASS** | One UI-created project contains performed editable Sampler/Drum notes, a frame-limited Audio Sample and original synthetic mic PCM. All four source frequencies reach actual Master PCM; live gain/pan/mute/solo are measured in stereo. Free duration follows captured frames; Auto Sync commits exact 96,000-frame bar multiples at 48 kHz/120 BPM. Overdub preserves earlier notes; Replace Undo restores them. Selected and all-layer copies preserve existing Arrangement material, independent pattern IDs, event/velocity/pad metadata, source frames and shared assets; all-layer Undo/Redo is atomic. Actual Arrangement playback, Master waveform render, Recording Studio backing, full WAV/MP3 and Master-range WAV exclude Loop-only material before/after reload. WAV silence includes intentional dither (~5.55e-8 RMS); MP3 silence is zero. Actual clean-origin file-input EHS restore retains metadata and all six source-file SHA-256 values; aligned restored render max/RMS error **0/0**. Reloaded mic/instrument take removal preserves copied Arrangement material and unrelated tracks. [Evidence](./artifacts/qa03-four-source.json). |
| 3 - Actual transport and timing | **PASS** | Twelve-bar live run at 240 BPM: independent 3-bar notes at 0/3/6/9 s and 4-bar notes at 0/4/8 s, with no missing/duplicate events. Measured event-time error 0 s, browser tolerance declared 0.025 s. Free-period repetitions remain independent; live Master PCM is non-silent. Pause/resume, Stop/restart, second Stop, To Start, BPM beat-position retention, context suspend/resume and voice cleanup pass. Deterministic ten-minute scheduler tolerance remains 0.0001 s and is reported separately. Audible metronome PCM is measured in Package 4. [Evidence](./artifacts/qa03-transport.json). |
| 4 - Dry capture and recovery | **PASS** | Loop Fixed/Free and Recording Studio saved dry PCM retain the 523.25 Hz input while 660 Hz backing and 880/1320 Hz clicks play. Hann-window projections use predeclared leakage < -50 dB relative to mic and unchanged input-frequency tolerance +/-8 Hz; observed leakage is below -130 dB. Monitoring defaults off; actual monitor PCM toggles from zero to ~0.127 RMS and back. Actual metronome gain-output PCM reaches the device route in both workspaces (880/1320 Hz, > -55 dB; FFT-bin tolerance 32 Hz is separate from the mic criterion). Synthetic denial, orientation, navigation lock, input end, visibility, suspension, cancel, storage failure, recovery WAV, exactly-once retry, stream and Worklet cleanup pass. [Dry evidence](./artifacts/qa03-dry-capture.json), [interruption log](./artifacts/verified-interruptions.log). |
| 5 - Agreed Loop production workflow | **PASS** | First Free mic recording honors a one-bar count-in without recording its PCM, then starts audible repetition with **zero global Play clicks**; another mic layer records while it continues. Rhythmic input suggests 120 BPM. Reject preserves tempo; correction to 100 BPM/3 bars requires explicit approval when other layers exist, and original asset SHA-256 stays unchanged. Conservative onset estimation rejects steady tones in Node tests. Arrangement Backing supports Off/Whole/selected range, track selection, repeat and level using the same clock/track graphs. Measured 660 Hz amplitude changes ~0.112 - 0.223 with backing, returns ~0.113 at zero backing level; repeat and simultaneous capture pass without altering mixer/effects. Pending-Finish Emergency Stop and Cancel preserve prior takes and release streams/handlers ([safety](./artifacts/qa03-pending-finish-safety.json)). General Undo is session-scoped; committed take identity/removal survives reload. [First-loop/tempo](./artifacts/qa03-first-loop-tempo.json), [backing](./artifacts/qa03-backing.json). |
| 6 - Regression and offline production | **PASS** | 398 Node tests, changed-JavaScript syntax, whitespace and deterministic builds pass. Full default built QA plus three additional microphone/interruption methods pass. Connected mobile production performs source trim/EQ/save, Sampler/Drum editing, Arrangement section copy, Recording Studio take review, Mixer/Master EQ and A/B, actual WAV/MP3 decode and clean-origin EHS restoration with 0/0 sample error. With the actual host stopped, the SW restores the four-source project, user/mic assets and correct build; cached factory audio decodes and is assigned offline; Loop/Arrangement playback, save/reopen, portable EHS including factory/mic PCM and 48 kHz stereo WAV export pass. Seven viewport overflow checks and desktop/mobile screenshot inspection pass within their stated scope. [Offline](./artifacts/qa03-offline.json), [execution log](./artifacts/verified-execution.log). |

## Confirmed defects corrected

1. Quantized Finish previously used a fixed 1.5-second capture watchdog: an early
   Finish could truncate the next-bar take (observed 81,920 instead of 96,000
   frames). The watchdog now waits until the requested audio boundary plus its
   recovery margin; a suspended clock switches to bounded buffered recovery.
   Pending Finish now accepts an earlier Emergency Stop boundary through the
   same promise. Cancel resolves without committing an orphan take or changing
   prior material. Fake-clock tests and actual browser safety capture pass
   (8,704 frames / 0.181 s instead of waiting for the bar).
2. BPM changes could play Arrangement while Loop Studio was active. Stop's
   onTick also overwrote the newly calculated position. Tempo changes now use
   the active workspace projection and preserve the calculated beat position;
   active capture blocks tempo editing and To Start.
3. Per-layer Auto Sync state now survives UI remount and overrides its global
   default. Earlier takes' loop lengths are no longer rewritten when a new
   free take ends. Free phase display follows the captured period.
4. Global pattern Stop cancels metronome nodes and disposes the performance
   event subscription. Free transfer retains source-relative phase via loopOffset;
   selected transfer uses the existing atomic transfer path. Track deletion
   clears Loop/backing references.
5. Unsynced Free recording now honors count-in as a delay without quantizing its
   source duration; the metronome is no longer scheduled a whole count-in before the current clock.
6. Loop notifications now occupy inline layout space instead of covering
   microphone/recovery controls. Actual active-capture screenshots were inspected.

Harness findings were resolved without changing numerical audio thresholds:
Master EQ's old CDP touch hit the fixed Workspaces button. Hit testing now
centers obstructed targets before touching them; the connected rerun has no UI
findings. PCM probes select the production AudioContext rather than a completed
OfflineAudioContext. Legacy additive/quantized interruption fixtures now select
Overdub/Auto Sync explicitly. The previous Recording Studio zero-crossing
measurement artifact remains resolved by autocorrelation; +/-8 Hz is unchanged.

## Exact executed commands

```powershell
npm.cmd test
node --test tests/loop-studio.test.js
npm.cmd run build
npm.cmd run build
npm.cmd run qa:pwa-update
npm.cmd run qa:closure
npm.cmd run qa:transport
npm.cmd run qa:dry-capture
npm.cmd run qa:loop-backing
npm.cmd run qa:loop-tempo
npm.cmd run qa:loop-safety
npm.cmd run qa:built
node scripts/run-built-qa.mjs runLoopCaptureInterruptionAcceptance runRecordingStudioInterruptionAcceptance runSyntheticMicrophoneLoopAcceptance
npm.cmd run qa:connected
npm.cmd run qa:pwa-offline
npm.cmd run qa:loop-audit
npm.cmd run qa:nav-diagnostic
git --no-pager diff --check
```

Changed JS/MJS files also ran through `node --check`. Browser operations have
bounded waits and the connected runner has a 240-second watchdog. Independent
packages continued after failures; affected packages were repaired and rerun.
Earlier failed logs/screenshots remain in artifacts. A first fixed take never installs a stop-watchdog state listener; resource assertions accept its absent listener as well as a removed listener, while still requiring ended streams and cleared Worklet handlers. The initial sequential log
and subsequent expanded/rerun logs must be read with their build/fixture identity.

## Release boundary and QA-04 handoff

Physical Android/iOS, installed-PWA devices, Safari/Firefox, real microphone
acoustic/route behavior, exhaustive accessibility and representative-device
performance are **NOT TESTED for this candidate**. Synthetic isolation proves
internal routing, not that a physical microphone cannot hear speakers. The
AudioWorklet fallback can retain only chunks already delivered when a failed or
suspended processor cannot flush its final partial chunk; normal quantized
completion is frame exact. These are explicit release checks, not a confirmed
critical defect or an automatic QA-04 start.

Use [UI/UX backlog](./UI_UX_AUDIT_BACKLOG.md) for the next phase and the
[physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md) for device
records. Older QA reports are historical evidence; this is the current ledger.
