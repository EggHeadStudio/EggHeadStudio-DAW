# EggHeadStudio DAW — UI/UX Audit Backlog

Updated 2026-12-19 from the QA-03 Critical Acceptance continuation. This list tracks open user-facing work; it does not imply that untested items passed.

## P0 — Production blockers

- **Extend recording fault coverage.** Built synthetic Loop interruption passed permission denial, orientation, blocked navigation, Emergency Stop, unexpected track end, hidden-document finalization, AudioContext suspension, non-silent saved PCM and stream release. Recording Studio delayed-permission/quota recovery passed. Its new interruption run timed out at navigation-blocker feedback with a stale permission-denied toast and `RECORDING` status; root cause remains open. Recording Studio track/context/visibility faults and dry-backing/metronome exclusion still need controlled injection. See [critical acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
- **Complete transport interruption acceptance.** A 10-minute simulated clock produces exactly 100 three-bar and 75 four-bar events per layer with no duplicates or measurable drift. Browser acceptance through pause/resume, seek, BPM edit, suspend/resume and count-in/metronome remains open.
- **Verify full Recording Studio workflow.** Recovery fault paths above passed, but ordinary capture, punch, trim/fade, backing playback, monitoring, effects, and complete connected mixdown still need a user-level browser pass.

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

Built Edge verified selected audio capture paths and Loop interruption recovery. The full actual transport transitions, connected production workflow, PWA update blockers and clean-profile `.EHS` restore remain unverified; see [QA-03 Critical Acceptance](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md). Physical devices remain unverified.
