# QA-01.4 — Arrangement Stabilization & Final Regression

**Date:** 2026-12-18 (Europe/Helsinki)  
**Result:** QA-01.4 INCOMPLETE — specific acceptance checks remain before the wider connected-workflow gate can close.  
**Scope:** Arrangement short-clip editing, Master waveform/playhead, Master effects and range export, compact rows, source/build regression.

## Implemented

- Added a 3 CSS-pixel minimum *presentation* width for clips whose actual
  timeline width is smaller. Model duration, source offsets and rendering
  continue to use project values. Micro-clips hide waveform/handles until
  zoom makes them useful, while remaining visible/selectable.
- Added selected-clip numeric Start/End beat fields for precise mobile edits.
  They bypass grid snap and use the existing history/checkpoint path. Audio end
  trims now enforce a 1/960-beat minimum before sample-bound clamping.
- Master range editing now has precise unsnapped Start/End beat fields. Ranged
  export slices only intersecting material, preserves clip-loop phase and
  renders the existing Master-effects tail. `AudioEngine.render` accepts a
  minimum program duration to retain tail-only ranges.
- Track and Master row geometry changes now request a playhead layout update.
  This fixed a browser-found misalignment when minimizing the Master row.
- Added unit and connected browser regressions for trim/history, micro-clip
  presentation, range slicing, Master effects/gain, WAV/MP3 and `.EHS` state.
- Added optional viewport emulation to the connected browser runner.

## Verified

### Node, build and source checks

- `npm.cmd test`: **370 passed, 0 failed** (baseline was 367).
- `npm.cmd run build`: succeeded with **81 assets**, version
  `ef5c630b7172ed2313d8`; two consecutive builds produced that same version
  and asset count.
- Syntax checks and `git diff --check` passed. Git emitted only its existing
  LF-to-CRLF working-copy notices for two edited files.
- Source and built application ran the same connected browser workflow in
  isolated localhost origins with headless Edge 159. The workflow loaded a
  portable project with Audio, Sampler and Drum Rack content, then checked
  synthetic-touch selection, 1/64-note trim, zoom, Undo/Redo, range fields,
  Master processing, compact rows, range WAV/MP3 and `.EHS` serialization.

### Arrangement and output measurements

- The 1/64-note clip remained 0.0625 beat after zoom; its rendered width was
  3.04688 CSS px. Undo restored the original one-beat clip and Redo restored
  the precise trim.
- Compact and expanded rows measured **36 px** and **84 px**. The playhead
  remained aligned with the Master row through minimize/expand.
- Eight rapid Master-delay control edits generated two waveform renders: one
  final mix (**1204 ms**) and one isolated audio stem (**24 ms**) in source
  Chromium. The debounce prevented eight repeated full render cycles.
- Offline Master-delay output differed from dry output by a maximum sample
  delta of **0.05614**. Master gain 0.5 produced an RMS ratio of **0.5000**.
- At 120 BPM, range 0.125–4.625 beats plus a 0.3 s delay tail rendered to
  **2.550 s WAV** (674,836 bytes) and **2.586 s MP3** (103,542 bytes). Both
  decoded as audible stereo. `.EHS` reopening retained the exact range and
  ordered delay effect.
- Six responsive layouts had zero document-level horizontal overflow:
  320×740, 390×844, 430×932, 768×1024, 844×390 and 1280×900.

### Small performance profile

The existing small benchmark (4 tracks, 30-second program, 44.1 kHz stereo,
Mastering processing enabled) was run in the same Edge/headless host:

| Measurement | Source | Built |
|---|---:|---:|
| Offline render | 8.021 s | 5.676 s |
| WAV encode | 0.691 s | 0.700 s |
| Peak JS heap | 49.4 MB | 40.1 MB |
| Maximum heartbeat delay | 49 ms | 70 ms |
| Largest observed long task | 263 ms | 203 ms |

Both runs produced **1,370,775 frames**, peak **0.06514**, and identical
left/right SHA-256 output hashes. Archive sizes were about 11.65 MB. This is a
repeatable small-project profile on this host, not a mobile performance
guarantee. The 30-second render is computationally intensive but completed
faster than program duration in both runs.

## Specific blockers and remaining acceptance

1. **Live-vs-offline Master Track Effects numerical comparison remains
   unmeasured.** This run proved the Master chain changes offline output and
   gain is applied once in the render. It did not capture live Master-bus PCM
   and compare it to offline output under the project's established numerical
   tolerance.
2. The connected fixture changed Master range through precise numeric fields;
   a complete touch drag/move/snap/cancel sweep of the range brace was not
   completed in both source and built apps.
3. This continuation did not repeat the full physical iPhone workflow or
   certify native pointer cancellation, long-press movement, scrolling,
   Safari, installed PWA audio, or device ergonomics. Synthetic CDP touch is
   not a physical-device pass.
4. The connected fixture used embedded synthetic sample assets and did not
   repeat factory/user sample-picker imports. Existing QA reports document
   earlier factory/library behavior; this does not close the full six-phase
   connected workflow as a whole.

No regressions were observed in the tested scope. The four checks above remain
open; use [the physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md)
for the device retest and continue the outstanding source/build checks before
calling Arrangement QA fully closed. Do not start QA-02 automatically.

## Files changed

Implementation: `src/app.js`, `src/arrangement-workspace.js`,
`src/arrangement.css`, `src/arrangement.js`, `src/audio.js`,
`src/master-waveform.js`, `src/timeline.js`, `src/workspace-layout.js`,
`src/workspace-ui.js`, `src/workspace.css`.

Regression coverage: `tests/arrangement-editing.test.js`,
`tests/master-waveform.test.js`, `tests/qa014-browser.js`, and
`tests/run-browser-check.mjs`.
