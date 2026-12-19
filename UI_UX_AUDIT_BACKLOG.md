# EggHeadStudio DAW — UI/UX Audit Backlog

Updated 2026-12-19 from the QA-03 Audio Loop source-browser pass. This list tracks open user-facing work; it does not imply that untested items passed.

## P0 — Production blockers

- **Verify actual live signal.** Loop track and master meters now use the production AudioEngine meters. The latest headless Edge output tap saw a suspended context, zero clock advance and RMS 0; obtain valid live PCM in a suitable browser/device and check frequency, gain, mute, release, Loop, metronome and monitoring.
- **Exercise microphone interruption/storage recovery.** Basic synthetic capture, denial preservation, cancellation and WAV retry/download UI exist. Delayed permission, input disconnect, unexpected stream end, context suspension, hidden tab, storage quota/write failure, resume and real orientation/navigation cases still need browser fault injection and device checks.
- **Prove long-cycle timing.** Display each layer's phase and verify a 3-bar/4-bar set across its 12-bar alignment, including pause, restart, seek and tempo edits.
- **Complete the Recording Studio integration regression.** Browser UI/control setup passed, but the complete existing Recording Studio microphone capture/save/recovery and output behavior were not retested.
- **Prove long-cycle timing.** Display each layer's phase and verify a 3-bar/4-bar set across its 12-bar alignment, including pause, restart, seek and tempo edits.
- **Finish the Recording Studio integration regression.** Browser UI/control setup passed, but microphone capture, save retry, buffered recovery, monitoring, permission denial, and device interruption were not tested in this continuation.

## P1 — Workflow and history

- **Persist Loop take history.** Current undo/redo is session memory. Save a bounded undoable history or clearly limit the guarantee; test multiple overdubs, project save/reload and Undo/Redo after Arrangement transfer.
- **Make transfer state clear.** The explicit destination bar and independent Arrangement copy now work. Show a short confirmation and make the relationship between the retained Loop layer and copied Arrangement clip clear in the interface.
- **Clarify the two finish behaviors.** The same control can end a take early or wait for automatic fixed-length commit. Show current capture length and whether the take is user-ended or fixed.
- **Complete layer mixing UX.** Loop controls now edit the existing track mute/solo/gain/pan and show production track/master peak meters; effects remain in the Arrangement Device Rack. Verify these routes audibly and make practical effect access clear.
- **Complete the touch layout pass.** Only a 756×488 emulated Loop layout smoke was run here. Verify narrow portrait/landscape, larger text, keyboard focus, touch targets, scrolling and no page-level horizontal overflow across the standard viewport matrix and real devices.

## P2 — Clarity and polish

- Keep busy-state labels, disabled actions and live regions synchronized during count-in, capture, automatic commit, saving, recovery and cancellation.
- Verify clear loading, decode-error, missing-asset and no-input states across Factory and My Samples sources.
- Keep instrument Sample Browser actions scoped to that browser. The connected pass found and fixed an assumption that `.browser-actions` always exists; add a regression whenever the browser is mounted in a new workspace.
- Add visual distinction for Loop-only clips and transferred Arrangement clips while preserving independent pattern editing.

## Evidence boundary

Source Chromium verified audio sample frame regions/repeating playback/Arrangement isolation/transfer and synthetic microphone fixed/user-ended capture, dry PCM, Undo/Redo, permission denial, transfer and archive round trip. Offline RMS and exact scope are in [QA-03 Audio Closure](./QA-03_AUDIO_CLOSURE_REPORT.md). This continuation did not verify physical devices, live output, built connected workflow, PWA or clean-origin `.EHS` restore.
