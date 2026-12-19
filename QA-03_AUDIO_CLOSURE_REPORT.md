# QA-03 Audio Loop & Production Closure Report

> **Superseded acceptance status:** The live-output finding below predates the
> corrected destination tap. See [QA-03 Final](./QA-03_FINAL_REPORT.md): live
> Master PCM is verified for tested Audio Sample, Sampler pattern and synthetic
> microphone Loop playback. Drum Rack live output and the other listed gates
> remain open. This report is also superseded by the consolidated
> [QA-03 Reliability report](./QA-03_RELIABILITY_REPORT.md).

**Date:** 2026-12-19  
**Status:** **QA-03 INCOMPLETE — EXACT REMAINING BLOCKERS**  
**Latest user-confirmed deployment:** QA-03 (no build ID supplied)  
**Local candidate:** `b7d55c79fe903d772281`, 83 assets (two matching static builds)

## Implemented in this continuation

- Audio Sample Loop layers use existing Audio tracks and asset IDs, offer Factory/My Samples selection, preview/assignment, waveform and integer source-frame editing, length, track mix controls, repeating playback, and independent Arrangement copies. Regions repeat/trim at their original source pitch; no time-stretch is applied. Untransferred Loop clips remain excluded from ordinary Arrangement render.
- Microphone layers reuse `RecordingCapture` and the existing AudioWorklet. The UI offers input selection, fixed musical lengths, user finish at the next bar, count-in, input level/waveform, monitoring off by default, Emergency Stop, Cancel, Retry Save and recovery WAV download. Captures save as dry 32-bit float PCM assets and separate recording clips. A tested user-finish failure caused by a missing Loop-layer reference was fixed.
- Existing Sampler/Drum Rack pattern capture and transfer remain in place. Mic takes support in-session Undo/Redo; microphone copies and sample clips retain referenced assets through portable archive creation/open.
- Loop track/master level meters now read the AudioEngine's real meters. No substitute audio or duplicate playback graph was added.

## Evidence from this continuation

- Baseline before source edits: 380/380 Node tests.
- Final source Node suite: **383/383 passed**.
- Syntax checks passed for changed JavaScript modules; `git diff --check` passed.
- Audio Sample source Chromium interaction imported a WAV, assigned an asset, edited frames `[1200, 36000]`, selected 3 bars, rendered the loop, checked zero Arrangement leakage, copied the loop at bar 2, and round-tripped the shared asset through `.EHS` archive creation/open. Offline RMS: first cycle `0.11064047`, after one 3-bar cycle `0.11064047`, Arrangement leakage `0`, transferred copy `0.11064047`.
- Synthetic microphone Chromium interaction captured a 440 Hz signal at 48 kHz. Fixed one-bar capture: 96,000 frames. Measured captured PCM RMS `0.12728`, frequency `440 Hz`. User-ended capture stopped on a bar boundary. Multiple takes passed session Undo/Redo, Loop playback and Arrangement isolation, independent transfer, archive round-trip with two source assets, and permission-denial preservation. Loop/transfer offline RMS: `0.07953`; Arrangement leakage: `0`.
- Recording Studio UI/control and Audio-track setup regression passed; this was not a microphone capture regression.
- Built Chromium checked the generated app's Loop workspace, Factory sample options, Audio Sample source controls, Microphone controls and monitoring-off default. This is a focused built UI check, not the full production workflow.
- Live-output diagnostic is still unresolved: the latest Audio Sample run found the headless AudioContext `suspended`, clock delta `0`, master analyser RMS `0`, and no scheduled live Loop buffer sources in the measured context. The production track/master meters showed peaks, but this does not establish audible master output. Offline RMS and a running context alone are not live-output evidence.
- The microphone signal was synthetic. It does not measure real-device latency or prove physical input/output.

## Exact remaining blockers

1. **Live output P0:** obtain advancing, non-silent PCM from the actual production signal path in a suitable headed/browser audio environment. Measure expected frequency/amplitude and verify mute, gain, release, Loop, metronome and microphone monitoring. Diagnose the suspended headless context separately; do not infer audibility from meters or scheduled nodes.
2. **Mic interruption/recovery:** exercise delayed/denied permission, device removal/unexpected stream end, AudioContext suspension, hidden tab, orientation, workspace navigation, quota/IndexedDB write failure, cancel and retry. Confirm buffered PCM recovery, no duplicate take, and release of streams/nodes. Current automated evidence covers synthetic capture and denial only.
3. **Transport/timing:** test 3-/4-bar alignment through 12 bars, pause/stop/restart/seek, BPM edits, long run and suspend/resume. Verify no duplicate/missing events and document whether recovery rejoins at the next musical boundary.
4. **History/mixing:** make multi-take history coherent after reload and across Arrangement transfer; test audio/instrument overdub and destructive-action boundaries. Audibly verify mute/solo/gain/pan and existing track/master effects from the production path.
5. **Connected production acceptance:** create the requested multi-layer composition through UI (Drum Rack, Sampler, melody, audio sample, mic, overdubs, effects), edit/undo, transfer all layers, add a Recording Studio vocal, add Master effects, render/decode WAV and MP3, save `.EHS`, restore on a clean origin, and compare state/assets/audio. Current archive acceptance is in-memory, not clean-origin.
6. **Build/PWA/platform:** run two deterministic final builds and connected browser acceptance against built output; verify offline reopening and safe update blockers for capture/finalization/recovery. Run actual interaction at 320×740, 360×800, 390×844, 430×932, 768×1024, 1280×900 and 844×390 in available Chromium/Edge, Firefox and WebKit. Measure 4/8/16-layer resource behavior.
7. **Physical acceptance/upstream:** test current candidate on iPhone, Android and Windows PWA with real input/output. Historical iPhone tests remain documented but do not cover this candidate. QA-02 and QA-01.4 upstream acceptance gates remain open.

## Next candidate physical-device checklist

Use a backed-up disposable `.EHS` project. On the candidate build, record device/OS/browser/full build ID and whether browser tab or installed PWA was used. Add one Audio Sample and one Microphone layer; verify original-pitch repeating and source frames; record a fixed take and a user-ended take while a prior loop plays; verify input routing, count-in, default-off monitor, bar-aligned stop, Undo/Redo, mute/solo/gain/pan and Arrangement transfer. Deny permission, unplug the input, rotate/background the app, and test recovery/download without losing earlier takes. Listen on headphones and speakers, then save/reopen `.EHS` offline. Mark every unattempted item **Not tested**; do not overwrite the only project copy.

## Release decision

The required Audio Sample and synthetic microphone vertical slices now have meaningful source-browser and offline-render evidence, but live output, interruption/storage recovery, long-cycle timing, complete connected production, final built/PWA regression and current-candidate physical acceptance remain unresolved. QA-03 is therefore **incomplete**. QA-04 has not been started. No commit, push or deployment was performed.
