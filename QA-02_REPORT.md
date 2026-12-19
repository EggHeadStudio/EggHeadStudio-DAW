# QA-02 — Unified Sample & Instrument Production

**Date:** 2026-12-18 (Europe/Helsinki)  
**Result:** QA-02 INCOMPLETE — SPECIFIC BLOCKERS REMAIN  
**Scope:** Sample Library and Sample Studio flows, Sampler/Piano Roll, Drum
Rack, shared performance-input event foundation, audio regression and Loop
Studio specification.

## Initial audit

QA-01.4 reports no known critical audio, persistence, export or `.EHS`
integrity defect, but remains incomplete pending live/offline Master-effect
equivalence measurement, range-brace touch coverage, full sample-picker
acceptance and physical-device acceptance. Those gates remain open. The QA-02
baseline at this continuation was 370 Node tests; the final suite is 372/372.

## Implemented

- Added `PerformanceInputEventStream`, a small observer interface for actual
  started note/pad voices and note-off/cancel transitions. Events include a
  stable sequence, source, track, pointer, pitch or stable pad ID, velocity,
  audio-clock timestamp and musical position. It does not schedule or trigger
  audio. Existing handlers remain the audio authority.
- Connected the existing Sampler and Drum Rack Performance Mode mounts to
  their instrument workspaces; this fixed missing launch controls found in the
  connected browser flow.
- Added voice start timestamps to the existing AudioEngine preview voices.
- Added 1/64-note duration to the Sampler pattern grid choices, matching the
  existing Piano Roll duration floor.
- Added regression coverage for immutable/ordered input events and note-off/
  cancel behavior, plus 1/64-note model and UI coverage.
- Added `LOOP_STUDIO_SPEC.md`. Full Loop Studio remains QA-03 work.
- Added real browser workflows in `tests/qa02-browser.js` for file import,
  deduplication, nested folder and ZIP import, preview, insertion, safe library
  removal, Sample Studio processing/save, Sampler configuration and short
  note creation, plus Drum Rack assignment and preview.

## Verification

- `npm.cmd test`: **372 passed, 0 failed**.
- `npm.cmd run build`: two consecutive final builds succeeded with matching
  version `52d47dd3eef2763aa249`, 82 assets.
- `git diff --check` and changed-module syntax checks passed.
- Source Chromium, fresh origin: actual file input import, same-content
  deduplication, User folder + nested ZIP workflow, preview source, Arrangement
  insertion, library-row removal while retaining project reference and
  IndexedDB audio bytes, and all five workspace navigation controls passed.
- Built Chromium on separate fresh origins repeated the Sample Library import,
  deduplication, nested ZIP, insertion, retained-reference and workspace
  checks, with the same results.
- Source Chromium, separate fresh origin: Sample Studio import/edit/effect/
  save; Sampler creation and loop/attack configuration; 1/64-note pattern;
  Drum Rack creation and pad assignment passed. Sampler and Drum Rack
  Performance Mode launch then emitted synthetic-pointer note-on/note-off
  events, started one AudioBufferSource per instrument and reported the correct
  MIDI pitch/stable pad ID. This is connected Chromium UI evidence, not trusted
  native pointer capture or physical touch acceptance.
- Built Chromium repeated the instrument workflow and synthetic-pointer
  performance checks against the final versioned asset graph; results matched
  source behavior.
- Built Chromium audio audit on the deterministic build: instrument live/offline
  maximum sample error **1.862645149e-8** (limit **1e-4**); legacy migration
  maximum and RMS PCM error **0**; offline EQ boost **+6.000 dB**, cut
  **-9.000 dB**, high-pass **-39.97 dB**, low-pass **-42.70 dB**; live EQ
  measurement **+6.000 dB**; Master EQ **+6.004 dB**, output gain **-12.000 dB**,
  bypass sample difference **0**. Cancellation closed its context and left
  zero sources; measured cancellation took 466 ms. A limited render contained
  zero clipped samples with measured true peak **-2.10 dBTP**. Cancellation
  closed its AudioContext and left zero sources in **88 ms** in the final built
  audit.

## Remaining blockers

1. The complete requested connected flow was not run end-to-end: pattern
   creation/edit/velocity, Arrangement transfer, Master processing, WAV and
   MP3 export, clean-origin `.EHS` restore and offline playback were not all
   combined in one source and built workflow. Audio and legacy migration
   measurements above are targeted evidence, not that full workflow.
2. This continuation did not repeat all seven functional viewports, a complete
   source-and-built connected interaction suite, PWA worker/offline install
   regression, or a full performance/resource profile.
3. Physical iOS/Android, installed-PWA, native touch/pointer capture and
   interruption acceptance require real devices and remain untested. Firefox
   and WebKit/Safari were unavailable in this run; no cross-browser claim is
   made.
4. QA-01.4's outstanding acceptance gates listed above remain open.

## Physical-device acceptance checklist

On a disposable project and the exact candidate build, record device/OS/browser
and installed-PWA or tab mode. Test actual touch and cancellation for the
Sampler keyboard and Drum Rack; sustain and simultaneous touches; import,
preview, Sample Studio edit/save, assignment and playback; arrangement/pattern
state after reload; microphone interruption/recovery; offline factory and
referenced user-sample playback; `.EHS` export/restore; and WAV/MP3 playback.
Capture reproducible evidence, audio/project state, and any failure before
marking a row Pass in `MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md`.

## QA-03 readiness

Loop Studio's product and technical foundation is specified in
`LOOP_STUDIO_SPEC.md`. Its performance controls and event stream are connected
for QA-03 to build on. Resolve the connected production path and applicable
physical/browser gates before claiming production acceptance. No commit, push
or deployment was made.
