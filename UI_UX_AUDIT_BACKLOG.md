# EggHeadStudio DAW — UI/UX Audit Backlog

Updated 2026-12-19 from the QA-03 Critical Acceptance execution. Open items below are not acceptance claims.

## P0 — Production blockers

- **Extend recording fault coverage.** Loop synthetic interruption paths passed, including non-silent PCM and stream release. Recording Studio interruption produced non-silent takes, but Stop & Save PCM measured `337.27 Hz` against a `523.25 Hz` source; three other interruption routes measured about 523 Hz. The final Package A retry-recovery rerun also timed out while buffered audio remained. Determine cause and confirm dry backing/metronome exclusion. See [critical acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
- **Complete transport interruption acceptance.** A 10-minute simulated clock produces exact 3-/4-bar event counts. Actual built UI pause/resume now preserves and advances the playhead after a local fix (`0.141` → `0.149` → `0.311 s`); seek, stop/restart, BPM edit, suspend/recover and count-in/metronome remain open.
- **Verify full Recording Studio workflow.** Connected synthetic capture, take review/edit/activation and export were exercised. Punch, dry backing/metronome isolation, monitoring, track/context/visibility faults and full mixdown still need a user-level browser pass.

## P1 — Workflow and history

- **Persist Loop take history.** Current undo/redo is session memory. Save a bounded undoable history or clearly limit the guarantee; test multiple overdubs, project save/reload and Undo/Redo after Arrangement transfer.
- **Make transfer state clear.** The explicit destination bar and independent Arrangement copy now work. Show a short confirmation and make the relationship between the retained Loop layer and copied Arrangement clip clear in the interface.
- **Clarify the two finish behaviors.** The same control can end a take early or wait for automatic fixed-length commit. Show current capture length and whether the take is user-ended or fixed.
- **Complete layer mixing UX.** Loop controls edit the existing track mute/solo/gain/pan and show production track/master peak meters; effects remain in the Arrangement Device Rack. Verify all routes audibly and make practical effect access clear.
- **Complete the touch layout pass.** Only a 756×488 emulated Loop layout smoke was run here. Verify narrow portrait/landscape, larger text, keyboard focus, touch targets, scrolling and no page-level horizontal overflow across the standard viewport matrix and real devices.

## P2 — Clarity and polish

- Keep busy-state labels, disabled actions and live regions synchronized during count-in, capture, automatic commit, saving, recovery and cancellation.
- Verify clear loading, decode-error, missing-asset and no-input states across Factory and My Samples sources.
- Keep instrument Sample Browser actions scoped to that browser. The connected pass found and fixed an assumption that `.browser-actions` always exists; add a regression whenever the browser is mounted in a new workspace.
- Add visual distinction for Loop-only clips and transferred Arrangement clips while preserving independent pattern editing.

## Evidence boundary

Built Edge verified selected audio paths, partial connected production and archive restore, transport pause/resume, and offline Loop/WAV operation. Full four-source transfer/isolation, remaining transport transitions and two-build PWA update blockers remain unverified; see [QA-03 Critical Acceptance](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md). Physical devices remain unverified.
