# EggHeadStudio DAW — UI/UX Audit Backlog

Updated 2026-12-19 from the QA-03 Critical Acceptance execution. Open items below are not acceptance claims.

## Latest QA-03 update

Build `d33b5ae2058741fd54ff` passes 390/390 Node tests, the built Loop/Recording
automation, connected export/archive restore and PWA offline playback/export.
Loop page overflow checks also pass at the seven QA-03 desktop/mobile sizes.
The earlier P0 Recording Studio retry timeout and `337 Hz` zero-crossing result
are superseded: delayed-start capture is now awaited for PCM frames, and saved
Stop & Save PCM measures `521.74 Hz` by autocorrelation with score `0.997`.
Still open: real two-client PWA update, a composed four-source Loop transfer
matrix, remaining transport work and physical-device behavior.

## P0 — Production blockers

- **Extend recording fault coverage.** Delayed-start recovery and Stop & Save passed with PCM-frame waiting; saved PCM periodicity measured `521.74 Hz` (score `0.997`) against a `523.25 Hz` synthetic source. Physical input and full dry backing/metronome exclusion remain open. See [critical acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
- **Complete transport interruption acceptance.** A 10-minute simulated clock produces exact 3-/4-bar event counts. Actual built UI pause/resume now preserves and advances the playhead after a local fix (`0.141` → `0.149` → `0.311 s`); seek, stop/restart, BPM edit, suspend/recover and count-in/metronome remain open.
- **Verify full Recording Studio workflow.** Connected synthetic capture, take review/edit/activation and export were exercised. Punch, dry backing/metronome isolation, monitoring, track/context/visibility faults and full mixdown still need a user-level browser pass.

## P1 — Workflow and history

- **Validate the new Loop performance surface.** Responsive cards and radial
  visualizations are implemented and captured at desktop/mobile sizes. Page
  overflow checks passed at 320x740, 360x800, 390x844, 430x932, 768x1024,
  1280x900 and 844x390. Keyboard focus, every capture state and physical-device
  interactions still need acceptance.
  The current audit images include a completion toast and are evidence of the
  candidate UI, not polished release screenshots.
- **Complete live musical capture.** The current browser fixture uses synthetic
  microphone PCM but has not performed editable piano or drum patterns in the
  same composed four-source project. Verify that live notes enter, save, reload,
  transfer independently and obey overdub/replace undo behavior.
- **Verify Free Loop timing.** Unit coverage confirms captured-period scheduling
  and shared musical transport behavior. Exercise Auto Sync on/off, start/finish
  bar boundaries and late-joining Free loops in an actual running browser.

- **Persist Loop take history.** Current undo/redo is session memory. Save a bounded undoable history or clearly limit the guarantee; test multiple overdubs, project save/reload and Undo/Redo after Arrangement transfer.
- **Make transfer state clear.** The explicit destination bar and independent Arrangement copy now work. Show a short confirmation and make the relationship between the retained Loop layer and copied Arrangement clip clear in the interface.
- **Clarify the two finish behaviors.** The same control can end a take early or wait for automatic fixed-length commit. Show current capture length and whether the take is user-ended or fixed.
- **Complete layer mixing UX.** Loop controls edit the existing track mute/solo/gain/pan and show production track/master peak meters; effects remain in the Arrangement Device Rack. Verify all routes audibly and make practical effect access clear.
- **Complete the touch layout pass.** Page-level overflow passed the seven listed emulated viewports. Verify larger text, keyboard focus, touch targets, scrolling and interaction behavior on real devices.

## P2 — Clarity and polish

- Keep busy-state labels, disabled actions and live regions synchronized during count-in, capture, automatic commit, saving, recovery and cancellation.
- Verify clear loading, decode-error, missing-asset and no-input states across Factory and My Samples sources.
- Keep instrument Sample Browser actions scoped to that browser. The connected pass found and fixed an assumption that `.browser-actions` always exists; add a regression whenever the browser is mounted in a new workspace.
- Add visual distinction for Loop-only clips and transferred Arrangement clips while preserving independent pattern editing.

## Evidence boundary

Built Edge verified selected audio paths, partial connected production and archive restore, transport pause/resume, and offline Loop/WAV operation. Full four-source transfer/isolation, remaining transport transitions and two-build PWA update blockers remain unverified; see [QA-03 Critical Acceptance](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md). Physical devices remain unverified.
