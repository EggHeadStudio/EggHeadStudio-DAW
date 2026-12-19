# EggHeadStudio DAW — UI/UX Audit Backlog

Updated 2026-12-19 from the QA-03 Completion connected-browser pass. This list tracks open user-facing work; it does not imply that untested items passed.

## P0 — Production blockers

- **Loop capture needs audio and microphone layers.** Current capture targets instrument patterns only. Add audio sample and microphone layer controls, visible permission/device states, safe early finish, and interruption recovery.
- **Make live signal observable and verifiable.** The current headless Edge master-output analyser reports RMS 0 while OfflineAudioContext renders non-silent audio. Add a useful live meter/output capture path and verify it on a real browser audio device before treating Loop output as accepted.
- **Show transport and take state through interruptions.** Define what happens when the user stops, changes workspace, backgrounds the tab, rotates a device, loses the input, or the AudioContext suspends during count-in, capture, or overdub. Keep a recoverable partial take and announce the next action.
- **Prove long-cycle timing.** Display each layer's phase and verify a 3-bar/4-bar set across its 12-bar alignment, including pause, restart, seek and tempo edits.
- **Finish the Recording Studio integration regression.** Browser UI/control setup passed, but microphone capture, save retry, buffered recovery, monitoring, permission denial, and device interruption were not tested in this continuation.

## P1 — Workflow and history

- **Persist Loop take history.** Current undo/redo is session memory. Save a bounded undoable history or clearly limit the guarantee; test multiple overdubs, project save/reload and Undo/Redo after Arrangement transfer.
- **Make transfer state clear.** The explicit destination bar and independent Arrangement copy now work. Show a short confirmation and make the relationship between the retained Loop layer and copied Arrangement clip clear in the interface.
- **Clarify the two finish behaviors.** The same control can end a take early or wait for automatic fixed-length commit. Show current capture length and whether the take is user-ended or fixed.
- **Complete layer mixing.** Loop currently reuses track mute and gain. Add or explicitly scope per-layer pan, solo and access to effect controls without hiding loop phase or capture state.
- **Complete the touch layout pass.** Only a 756×488 emulated Loop layout smoke was run here. Verify narrow portrait/landscape, larger text, keyboard focus, touch targets, scrolling and no page-level horizontal overflow across the standard viewport matrix and real devices.

## P2 — Clarity and polish

- Keep busy-state labels, disabled actions and live regions synchronized during count-in, capture, automatic commit, saving, recovery and cancellation.
- Add clear empty, loading, decode-error, missing-asset and no-input states to audio-layer flows.
- Keep instrument Sample Browser actions scoped to that browser. The connected pass found and fixed an assumption that `.browser-actions` always exists; add a regression whenever the browser is mounted in a new workspace.
- Add visual distinction for Loop-only clips and transferred Arrangement clips while preserving independent pattern editing.

## Evidence boundary

Source and built UI flows passed in isolated Edge profiles for Sampler capture, Drum Rack capture, Loop isolation/transfer, and a 756×488 layout smoke. Offline audio RMS measurements are in [QA-03 Completion](./QA-03_COMPLETION_REPORT.md). No physical device, microphone, PWA installation, or clean-origin `.EHS` acceptance is claimed.
