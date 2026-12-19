# EggHeadStudio DAW — QA-03 Reliability Gate

**Date:** 2026-12-19 — historical snapshot preceding the QA-03 Critical Acceptance execution
**Decision:** **B — QA-03 RELIABILITY GATE BLOCKED — critical requirements remain unverified**  
**Local candidate:** `515ce5148bbee7add281` (83 versioned assets; two consecutive builds matched)  
**User-confirmed deployment expectation:** `515ce5148bbee7add281`; remote identity was not independently queried. No deployment was performed by this local work.

## Summary

The focused checks in this continuation found and fixed two Loop scheduling defects: near-identical duplicate audio events at lookahead boundaries, and instrument layers that did not repeat after their own 3- or 4-bar cycle. Loop instrument takes now have stable IDs and can be individually removed. The UI can copy all layers to Arrangement with a single history checkpoint; copies preserve shared audio asset references and independent instrument patterns.

The final Node suite passes **388/388**. Source Chromium measured non-silent production Master PCM for Audio Sample, Sampler, Drum Rack and synthetic microphone flows. Controlled permission-cancellation and IndexedDB quota failures retained captured PCM, produced recovery WAVs and retried exactly once. A ten-minute simulated scheduler run produced exact 3- and 4-bar event counts without drift.

This does not close the gate. Device/context interruption and several recording safety cases, transport changes during playback, full mixed-layer connected production/export, clean-origin archive restore, and actual PWA update-blocker behavior were not exercised. The result is **B**, not a release or physical-device acceptance.

## Acceptance ledger

| Requirement | Result | Evidence and limits |
| --- | --- | --- |
| Initial baseline | Pass | Before edits: **383/383** Node tests. Existing worktree changes were preserved. |
| Recording Studio delayed permission/cancel | Pass for tested fault | Synthetic delayed `getUserMedia` resolving after cancel created no take and the late stream was released. |
| Recording Studio buffered recovery | Pass for injected quota path | IndexedDB Blob write failure retained 9,632 frames; recovery WAV decoded to RMS **0.14142**, **523.26 Hz**. Retry committed exactly one unchanged take and released the synthetic input. |
| Loop microphone buffered recovery | Pass for injected quota path | IndexedDB quota failure retained PCM; recovery WAV decoded to 18,816 frames, RMS **0.12728**, **441.33 Hz**. Retry committed exactly one take; individual removal and synthetic stream cleanup passed. |
| Permission denial | Partial | Earlier Loop synthetic-input acceptance confirmed denial preserves saved takes. Recording Studio denial was not exercised in this continuation. |
| Unexpected stream end/device removal/context suspend/hidden tab/navigation/orientation/Emergency Stop | Not tested | No fault-injection result for these cases in this run. Physical microphone permission was not requested. |
| Dry capture excludes backing/metronome | Not tested | The synthetic input tests verify captured signal recovery, but did not run backing/metronome exclusion acceptance. |
| Drum Rack live Master output | Pass for tested paths | Performance-pad PCM RMS **0.03007**, expected 180 Hz, measured **178.71 Hz**. Recorded-pattern PCM RMS **0.05575**, measured **175.78 Hz**. Offline pad render RMS **0.10716**. |
| Sampler live/offline output | Pass for tested pattern path | Source Chromium Master PCM RMS **0.06771**; offline Loop RMS **0.04862**; Arrangement leakage RMS **0**; transfer RMS **0.05104**. |
| Audio Sample Loop live/repeat/isolation | Pass for tested path | Live Master RMS **0.11302**, running clock delta **0.259 s**. Offline RMS **0.1106405** in the first and repeated 3-bar region. Arrangement leakage **0**. |
| Audio Sample transfer and archive | Pass for tested in-memory flow | Per-layer copy RMS **0.11064**; all-layer copy RMS **0.07832**; one undo/redo restored state; portable archive retained one shared source asset and all three source/copy references. No clean-origin browser restore was performed. |
| 3-/4-bar long-run scheduling | Pass for simulated scheduler | 25 ms ticks across 600 seconds: exactly 100 three-bar and 75 four-bar occurrences for audio and instrument layers; no duplicate starts; per-event drift stayed within **0.0001 s**. Stop cleared deduplication keys. This is a deterministic clock simulation, not a 10-minute physical playback. |
| Phase feedback | Pass for source UI presence; partial behavior | Layer phase/progress appears in Loop UI and was checked in browser acceptance. Pause/seek/suspend/BPM-change transitions were not fully accepted. |
| Count-in/metronome/monitoring/pan/solo/effects | Not tested as a complete audible matrix | Production PCM for instrument/sample paths passed; this run did not verify every control through a measured end-to-end route. |
| Saved take identity/removal | Pass for tested items | Stable instrument take ID and individual Drum Rack take removal passed in browser. Loop microphone stable clip ID and individual removal passed after persistence. |
| All-layer Arrangement copy | Partial | Helper unit coverage validates bounded/atomic transfer and shared asset/pattern independence. Browser checked the UI action/history with an audio layer; a mixed multi-track instrument+audio transfer through playback/export was not run. |
| Full connected production/export | Not tested | No complete composition through all workspaces, Recording Studio vocal, mastering, decoded WAV/MP3 comparison, and project reload. |
| `.EHS` project integrity | Partial | Node archive suites and browser in-memory archive checks pass. Clean-origin import/playback and asset hash comparison were not run for this candidate. |
| PWA update safety | Not tested in a live client | PWA/service-worker unit suites are included in the passing Node run. No multi-client worker update was triggered while recording/finalizing/recovery data was active. |
| Built browser candidate | Partial | Two deterministic builds match. The built Edge page passed a Loop workspace/layer/shared-transport smoke. The full audio acceptance export was unavailable from that build server's older test module (it did not export `runAudioSampleLoopAcceptance`); built connected audio therefore remains **Not tested**. |
| Cross-browser, performance, physical devices | Not tested | No Firefox/WebKit, 4/8/16-layer resource profile, current-candidate iPhone/Android/Windows PWA, or physical audio hardware was tested. Earlier device records remain historical only. |
| Syntax and diff hygiene | Pass | `node --check` on changed JavaScript modules and `git diff --check` passed. Git emitted only LF-to-CRLF working-copy notices. |

## Confirmed defects and corrections

1. **Duplicate Loop audio events at scheduler boundaries.** Floating-point window edges could schedule the same event twice at nearly identical times. Live Loop events are now deduplicated by track/clip/audio-frame identity and keys are released with their source. A ten-minute simulated scheduler regression covers 3-/4-bar audio and instrument layers.
2. **Instrument layers stopped after their first local cycle.** Live scheduling used a clip duration of only that layer's length while the shared transport loop could be longer. `createLoopPlaybackProject()` now extends instrument clips through the common cycle, starting at their layer phase.
3. **Takes lacked a stable individual removal identity and all-layer copy action.** Instrument notes now carry a stable take ID; Loop UI lists removable saved takes. The bounded all-layer transfer stages copies before mutation and uses one undo checkpoint.
4. **Audio Sample browser regression used an obsolete cycle fixture.** After the shared-cycle normalization was introduced, the test's single 3-bar layer was still checked at bar 12. The fixture now adds a 4-bar cycle reference and checks the actual 12-bar common loop; repeated audio is non-silent at the expected point.

No confirmed critical data-loss, audio-routing, timing or project-integrity defect remained in the checks that were run. Unverified cases remain blockers and are not counted as passes.

## Final validation

- `npm.cmd test` — **388/388 passed**.
- `node --check` — changed app/audio/loop/instrument modules and changed test modules passed.
- `git diff --check` — passed.
- `npm.cmd run build` twice — both builds produced `515ce5148bbee7add281`, 83 assets.
- Source Chromium individual acceptance runs passed for Sample Loop, Sampler Loop, Drum Rack live PCM, Recording Studio delayed permission/quota recovery, and Loop microphone quota recovery.
- Built Chromium passed the targeted Loop workspace/shared-transport smoke only.
- No commit, push or deployment was performed. The user's published QA-03 checkpoint was not changed.

## Remaining critical actions

1. Inject unexpected microphone track end/device removal, AudioContext suspension, hidden-document/workspace navigation, orientation and Emergency Stop in both recording workspaces. Confirm recoverable dry PCM, no duplicate takes and complete stream/node cleanup.
2. Exercise transport pause/resume/seek/restart/BPM edits and suspension with audible 3-/4-bar phase, count-in, metronome and monitoring measurements.
3. Run a mixed multi-layer connected production through Recording Studio, Mastering and Export; decode/compare WAV and MP3; save `.EHS`, clear site state and restore/play on a clean origin.
4. Run live PWA update-blocker acceptance with multiple clients during capture, finalization and buffered recovery. Unit tests alone do not establish this lifecycle behavior.
5. Complete current-candidate desktop/mobile and cross-browser acceptance. Physical iPhone/Windows PWA testing remains user-led; no physical microphone was requested.

## Roadmap and decision

**B — QA-03 RELIABILITY GATE BLOCKED — critical requirements remain unverified.** Complete the five actions above before treating QA-03 as reliability-accepted. QA-04 was not started.

When QA-04 begins, its scope is **Professional UI & UX Overhaul across every workspace**, including Arrangement, Mixer, Master track, Sample Browser, Sample Studio, Sampler, Piano Roll, Piano Performance Mode, Drum Rack, Step Sequencer, Drum Performance Mode, Loop Studio, Recording Studio, Mastering Studio, Export Studio, project management, PWA navigation/update UI, and all shared controls and Device Racks. It must include desktop and mobile browser usage, screenshot inspection, visual defect detection, functional interaction, correction and retesting; checking CSS/overflow alone is insufficient.

QA-05 remains Integrated Release Acceptance, followed by REL-01 Release and Commercial Readiness, v1.0 Stable Release, and v1.x advanced instruments/effects/automation/MIDI/plugins. No unrelated feature families were implemented here.
