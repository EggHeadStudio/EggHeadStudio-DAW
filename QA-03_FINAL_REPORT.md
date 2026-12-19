# EggHeadStudio DAW — QA-03 Final Functional Acceptance & Reliability

> **Superseded:** This historical checkpoint predates the QA-03 reliability
> fixes and tests. Current gate, results and remaining blockers are in
> [QA-03 Reliability](./QA-03_RELIABILITY_REPORT.md).

**Date:** 2026-12-19  
**Decision:** **B — TEST CANDIDATE — ENVIRONMENT-LIMITED ACCEPTANCE**  
**Local build:** `b7d55c79fe903d772281` (83 assets; two consecutive builds matched)  
**Latest user-confirmed deployed checkpoint:** QA-03; no deployment was performed here.

## Summary

This continuation repaired the browser diagnostic tap and added a trusted CDP click path for live-output acceptance. The old tap had attached to the first node connected to the destination, which was the zero-gain meter sink branch. The production Master post-analyser is the direct destination node; tapping that node now measures the actual output graph. The original suspended/zero result therefore did not establish that the app was silent.

Automated acceptance has useful live PCM evidence for Audio Sample Loop playback, Sampler pattern playback and a synthetic microphone take played through Loop Studio. Synthetic microphone capture, persistence, bar alignment, Undo/Redo, transfer and permission-denial preservation also pass. Drum Rack capture and offline rendering pass, but its live performance PCM is not accepted. The remaining matrix is incomplete, so this is a user-led test candidate and not a release or physical-device acceptance.

## Acceptance ledger

| Area | Result | Evidence / open work |
| --- | --- | --- |
| Baseline | Pass | `npm.cmd test`: 383/383. |
| Build repeatability | Pass | Two consecutive builds: `b7d55c79fe903d772281`, 83 assets each. |
| Browser live-output diagnostic | Pass | Known-good live EQ fixture measured actual output at 48 kHz, 1001.95 Hz; EQ changed level by +6 dB. This is environment diagnostic evidence, not app acceptance. |
| Audio Sample Loop | Pass for tested path | Trusted Play measured 440 Hz at the production Master output. RMS 0.11068, peak 0.15649; gain reduction changed RMS to 0.05207; mute reduced RMS to 2.30e-7. |
| Sampler Loop | Pass for tested pattern path | Source Chromium: production context running at 48 kHz, clock advanced to 6.165 s, Master PCM RMS 0.07029. Offline Loop RMS 0.04862, Arrangement leakage 0, transferred Arrangement RMS 0.05104. |
| Drum Rack Loop | Partial | Pad assignment, performance capture, editable note and offline rendered RMS 0.10716 passed. Live Master PCM for Drum Rack was not established. |
| Microphone Loop | Pass for synthetic input path | 440 Hz at 48 kHz; fixed one-bar take 96,000 frames; PCM RMS 0.12728. User-ended quantization, multiple-take Undo/Redo, transfer, archive round-trip and permission-denial preservation passed. Playback/transfer RMS 0.09617; Arrangement leakage 0. Physical microphone was not used. |
| Master tap diagnosis | Pass | CDP tap now instruments the production post-analyser connection to `AudioContext.destination`, avoiding the zero-gain meter sink. |
| Recording Studio recovery | Open | This run did not exercise delayed permission, cancellation during permission, unexpected input end/device loss, context suspension, hidden tab, storage quota/write retry, or recovery WAV after injected failure. |
| Loop timing and mixing | Partial/open | Unit tests cover 3- and 4-bar realignment at 12 bars, scheduled count-in cancellation, and exact quantized PCM stop. Browser 12-bar drift, pause/seek/restart/BPM changes, and live pan/solo/effects/note-release acceptance remain open. |
| Takes and Arrangement transfer | Partial | Tested microphone takes and Sampler transfer; current history is session-only. Persisted take identity/removal after reload, all-layer transfer as one operation, and full leakage/export matrix remain open. |
| Connected production, export, `.EHS` | Partial/open | Tested focused Loop flows and in-memory archive round trips. Full connected composition through Recording Studio/Mastering, decoded WAV/MP3 comparison, and clean-origin `.EHS` restore were not run. |
| PWA, viewport/browser, performance | Open | No offline/update-blocker run, full interaction matrix, cross-browser run, or 4/8/16-layer performance profile in this continuation. |
| Physical devices | Not tested | No current-candidate iPhone, Android, Windows PWA, physical microphone, or speaker acceptance. Historical records remain in earlier reports. |
| Upstream QA-02 / QA-01.4 | Open | Their acceptance gates were not closed by this continuation. |

## Worktree changes

- `tests/run-browser-check.mjs`: the analyser tap now selects the actual AnalyserNode connected to the destination. The runner supports a preparation phase followed by a trusted CDP mouse click and a completion phase, with an optional bounded hold.
- `tests/loop-studio-browser.js`: adds a trusted live Audio Sample Loop acceptance that measures production Master PCM and verifies gain and mute changes.

No application source changes were needed for the diagnosed harness issue. No commit, push, deployment, or QA-04 work was performed.

## Required follow-up before release

1. Measure Drum Rack live Master PCM and test metronome/count-in, monitoring off/on, pan, solo, effects, and note release.
2. Complete Recording Studio interruption and storage-failure/retry/recovery tests, including no duplicate takes and stream cleanup.
3. Measure 12-bar phase and event drift in the browser through pause, resume, stop, seek and tempo edits; verify per-layer phase/progress feedback.
4. Verify take identity across reload and complete multi-layer transfer/isolation through playback and export.
5. Run the full connected production flow, WAV/MP3 output comparisons, clean-origin `.EHS`, PWA offline/update blockers, viewport/browser matrix and representative layer-count performance runs.
6. Follow the [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md) on current iPhone, Android and Windows PWA candidates. Preserve historical iPhone records.
7. Close QA-02 and QA-01.4 gates before starting QA-04.

## Candidate decision

**B — TEST CANDIDATE — ENVIRONMENT-LIMITED ACCEPTANCE.** The checks run here did not identify a confirmed critical data-loss, routing-integrity, project-integrity, or recording-safety defect. Several required acceptance gates were not exercised, including fault recovery, full connected production, PWA behavior, cross-browser behavior, and physical devices. Use a disposable project copy and treat each unrun checklist item as **Not tested**. QA-03 is not marked complete or ready for release.
