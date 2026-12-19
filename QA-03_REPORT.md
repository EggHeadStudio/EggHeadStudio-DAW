# EggHeadStudio DAW — QA-03 Report

**Date:** 2026-12-19  
**Scope:** Loop Studio foundation, shared instrument capture, project persistence,
workspace integration and source/built browser smoke checks.  
**Final status: QA-03 INCOMPLETE — SPECIFIC BLOCKERS REMAIN**

## Initial audit

The reported QA-02 baseline was 372/372 Node tests and deterministic build
`52d47dd3eef2763aa249` with 82 assets. A fresh baseline run in this worktree
passed 372/372. Inspection confirmed that the project already had one
AudioEngine, AudioContext, typed instrument pattern/clip model, sampler and
drum performance modes, a shared `PerformanceInputEventStream`, AudioWorklet
Recording Studio capture/recovery, Master routing and portable `.EHS` archives.
Recording Studio already covered backing selection, arm, count-in/metronome,
monitor-off default, takes, recovery and ordinary Arrangement clips. No
Recording Studio source change was justified by this limited Loop Studio pass;
its complete QA-03 acceptance matrix was not rerun.

The starting Loop Studio specification was aspirational; there was no Loop
workspace or loop project data. The mobile navigation catalog also rejected
unknown workspaces, preventing a new Loop entry until updated.

## Implemented

- Added a Loop Studio workspace in desktop and mobile navigation, a concise
  layer view, tempo/count-in controls, loop transport, layer mute/gain, fixed
  lengths (1, 2, 3, 4, 8 and 16 bars), and a path to the existing piano/pad
  performance surfaces.
- Linked layers directly to existing Sampler/Drum Rack project tracks. Loop
  playback filters to those layers' ordinary instrument clips and runs on the
  existing AudioEngine/AudioContext with the existing track effects and Master
  path. Leaving the Loop workspace for production stops its transport; opening
  a performance workspace keeps it running.
- Added event capture that observes (does not retrigger) actual performance
  events. Note identity uses pointer IDs; cancelled starts are ignored,
  overlapping same-pitch events pair independently, held notes end at the
  fixed loop boundary, and sustain follows the existing event stream's release
  behavior. Committed takes become ordinary editable typed pattern clips.
- Added one latest-take undo per linked layer, additive version-1
  `project.loopStudio` metadata, validation for missing/duplicate track
  references and invalid lengths/phases, and JSON plus `.EHS` persistence
  coverage. Container version 1 and project schemas 1/2 remain unchanged.
- Added bounded common-cycle math. 3- and 4-bar lengths realign after 12 bars;
  the helper rejects cycles over 64 bars.
- Added a quick guide and updated Loop specification, EHS/PWA documentation,
  mobile performance instructions, physical checklist, README and IDEA.

## Verification results

### Automated

- Initial baseline: **372/372 passed**.
- Final full suite: **379/379 passed** (including 7 new Loop tests and the
  updated mobile workspace catalog).
- New tests cover common-cycle bounds, audio-clock-to-beat conversion,
  quantization, overlapping note identity, cancellation, boundary truncation,
  project JSON validation and portable `.EHS` round trip.
- Two consecutive static builds matched: build ID
  `f12a28e73b46ce67b9fa`, **83 versioned assets**.
- JavaScript syntax checks and `git diff --check`: passed.

### Browser

- Source Chromium smoke: Loop navigation, empty state, creating a Sampler track
  through the Arrangement UI, adding that existing track as a Loop layer, and
  starting shared transport passed without page errors.
- Source layout smoke at 320×740, 360×800, 390×844, 430×932, 768×1024,
  1280×900 and 844×390: transport remained visible and document width matched
  each emulated viewport.
- Built Chromium smoke repeated the workspace/layer/shared-transport flow with
  no page errors. Built layout smoke passed at 320×740, 390×844, 1280×900 and
  844×390.
- These are Chromium/Edge emulation and UI smoke checks. They do not verify
  multitouch, instrument audio performance, microphone capture or physical
  device behavior.

### Audio, persistence and device scope

- Loop capture clock mapping, quantization and event pairing were verified by
  deterministic Node tests. The browser smoke used an empty Sampler track, so
  it did not measure rendered loop audio or live/offline equivalence.
- A project JSON round trip and a portable `.EHS` archive round trip retained
  loop definitions and typed clip geometry. No clean-origin browser restore,
  referenced-audio hash comparison, WAV/MP3 export decode, or offline PWA
  production workflow was run in QA-03.
- No 10-minute audio-clock test, 4/8/16-layer resource benchmark, actual
  microphone test, Firefox/WebKit run, physical iPhone/Android test, or desktop
  audio-device test was performed.

## Requirement classification

| Area | Classification | Evidence / limitation |
|---|---|---|
| Loop navigation, layer setup and shared transport | Browser verified | Source and built Chromium smoke |
| Instrument event capture model, identity and boundaries | Node verified only | Deterministic event-stream tests; live sample capture not browser-verified |
| 1/2/3/4/8/16-bar settings and bounded common cycle | Node verified; UI browser smoke | 3+4 => 12 bars; no sustained audio phase measurement |
| Additive project metadata and `.EHS` round trip | Node verified only | JSON + archive tests; no clean-origin browser restore |
| Recording Studio existing feature set | Previously implemented; not fully rerun | No substantial QA-03 completion change |
| Microphone/audio loop capture and recovery | Not implemented in Loop Studio | Existing Recording Studio remains separate |
| Audible count-in/metronome in Loop Studio | Not implemented | Selector/status only |
| User-ended capture, audio overdub/history, full Undo/Redo | Not implemented | Instrument fixed-length latest-take undo only |
| Per-layer pan/solo/effects UI, waveform editing, direct Arrangement transfer | Not implemented | Uses linked project track and existing editors; transfer path absent |
| Actual loop audio measurements, long-run and resource benchmarks | Blocked / not run | Requires meaningful assigned audio and extended browser run |
| PWA offline, Firefox/WebKit, physical devices and real audio inputs | Blocked / not run | No acceptance evidence in this execution |

## Changed files

- `src/loop-studio.js`, `src/app.js`, `src/mobile-workspace.js`,
  `src/project-state.js`, `src/style.css`
- `tests/loop-studio.test.js`, `tests/loop-studio-browser.js`,
  `tests/mobile-workspace.test.js`
- `LOOP_STUDIO_GUIDE.md`, `LOOP_STUDIO_SPEC.md`, `PROJECT_STATUS.md`,
  `README.md`, `IDEA.md`, `EHS_FORMAT_SPEC.md`,
  `MOBILE_PERFORMANCE_MODES.md`,
  `MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md`, `PWA_ARCHITECTURE.md`
- This consolidated report.

## Remaining blockers and next acceptance work

1. Implement microphone and audio loop layers using `RecordingCapture`, with
   sample-frame-accurate fixed/user-ended boundaries, dry take recovery and
   safe overdub while existing layers play.
2. Add audible count-in/metronome, real loop recording status/recovery, and
   transport/pause/suspend handling with clear clock ownership.
3. Add take history/Undo-Redo semantics, per-layer pan/solo/effects and direct
   undoable Arrangement transfer for audio and instrument material.
4. Verify audible instrument capture in the actual browser UI; measure
   scheduling drift, boundary behavior, Master/effect equivalence and
   transferred/restored audio. Run the required 10-minute or stated extended
   scheduler test and 4/8/16-layer resource benchmarks.
5. Run full Recording Studio recovery regression, complete source/built
   production workflow, `.EHS` clean-origin restoration, WAV/MP3 decoding,
   offline PWA, other available browser engines, and the physical acceptance
   checklist.

See [Loop Studio guide](./LOOP_STUDIO_GUIDE.md) for the current supported slice
and [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md) for
the pending hardware work. QA-04 has not been started.
