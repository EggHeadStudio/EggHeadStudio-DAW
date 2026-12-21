# EggHeadStudio DAW - QA-04 UI/UX Audit Backlog

## Current QA-04.7 owner-testing checkpoint

Current authority: [QA047 report](docs/QA047_REPORT.md). Local owner-testing build **b166b7e2818e235e130b**, **573/573 Node tests**, actual Firefox/Edge Master pixels and zero-error stereo float-WAV comparisons. Confirmed missing offline-suspend, whole-path range dimming and legacy revision-cache omissions were corrected. Shared microphone route alignment and streamed peak Workers are implemented. **Overall B:** exact remaining engineering and physical/human gates remain; QA-05 has not started. The owner has authorized publication directly to main. Fresh local checks passed; CI and public artifact verification must establish deployment success. Earlier checkpoint sections below are historical.


## Current backlog - QA-04.6 - 2026-12-21

[QA046 report](./docs/QA046_REPORT.md) and [delta remaining gates](./artifacts/qa04/qa046/remaining-release-gates.json) supersede earlier checkpoint status. **B - substantial partial completion.** New Smart/refit/timing/input controls use shared identity and state. Confirmed Folder, instrument-launcher, performance safety-dock, refit-history and stale Sample-processing defects were corrected. Final frozen-source regression completed: 510 Node, 25 focused Loop, eight built audio methods and the current named UI/offline/PWA gates passed; Windows WebKit audio remains capability-limited. The mobile Sample sticky-row obstruction was corrected and its full interaction matrix rerun.

Keep the existing 21-control/29-object inventories authoritative: scoped duplicate/refit and connected-song passes do not certify every protected/held/busy/recovery/processing/stale/restore combination. Remaining core work includes shared latency, full input/preset/context/state combinations and combined loaded-project/resource attribution. Rhythmic-only DSP stays experimental; failed local acoustic research stays outside production. Physical/human acceptance remains separate. Earlier checkpoint sections below are historical.

## Prior QA-04.5 backlog (historical)

Current authority: [QA-04.5 report](./docs/QA045_REPORT.md) and
[remaining-gate ledger](./artifacts/qa04/qa045/remaining-release-gates.json).
**B — QA-04 SUBSTANTIAL PARTIAL COMPLETION.**

Implemented: owner-scoped grouped mixer/device/master/take history, cancellation
that preserves nested EQ identities, keyboard/wheel transaction grouping,
Recording/Mastering Undo/Redo, visible track duplication, contextual Smart/profile
controls and retained real Master waveform with explicit Updating state.

Still open: full 21-control/29-object operation/protected/stale/restore matrix,
independent Loop layer/take duplication, complete Audio/Drum/Loop-linked duplicate
UI cases, all parameter gesture/preset/context combinations, long-press/multitouch
and cross-track cases, same-project Journey 1/5, full resource retainers, Smart
instrument/correction/transfer/offline and new-task PWA blocker matrix. Fresh
host-stopped recording has new passing evidence; read the current ledger for
unresponsive-client acceptance rather than reusing the historical R09 status.

Actual [desktop/mobile visual review](./artifacts/qa04/qa045/visual-review.html)
retains the original EggHeadStudio identity. Human usability/accessibility and
physical device acceptance remain open. QA-05 has not started. Sections below
are historical; completed subcases above must not be re-reported as missing.

## QA-04.4 continuation

Current authority: QA-04_REPORT.md and artifacts/qa04/qa044/. The family/owner,
object, device, gesture and execution matrices identify concrete source owners
and acceptance scope. Preserve QA-04.3 and intermediate evidence below.

Corrected: retained workspace-root handlers/observers/cursor hooks, finished Loop
capture subscriptions and old project owners; stale sample assignment; async
track/Recording-take removal and focus; preset management/factory-name protection;
Master range history/repeated keyboard focus; phone header M/S and clamped menus;
active Recording/finalization/recovery controls and notification placement.
Actual screenshot review also found mobile Mastering devices inheriting desktop
width and EQ columns. The selected device now flows within the viewport, with
all seven stages checked at six mobile sizes and the complete graphical EQ kept.

Ordinary engineering/acceptance still requires explicit closure of the complete
per-family state/Undo/restore matrix, every meaningful object operation under
all protected/error/stale states, every parameter's input/gesture/preset/context
integration, remaining long-press/cross-track/lost-capture gesture combinations,
full four-source continuity and dry-isolation recovery/export combinations, and
retained worker/stream/buffer/URL profiling across every production lifecycle.
The new equivalent-family checks close their named cases; the report records
which broader requirements remain. These are not physical-hardware excuses.
The visible unresponsive-client PWA timeout/retry workflow also remains R09;
responsive-client/task-blocker acceptance and unit missing-reply checks are distinct.

Concrete missing implementation includes track duplication and coherent grouped
track/master device and Recording take-edit history. Journey 5 still needs one
same UI-authored song through all studios including Loop; Journey 7 still needs
a fresh recording after the actual host stops. Existing separate passing songs
and stored-microphone offline playback do not close these requirements.

Hardware release gates are separate: actual iPhone/Android/Windows PWA workflows,
representative mobile performance, microphone/headphone/acoustic behavior and
human keyboard/screen-reader usability. Read the new exact QA-05 checklist and
current browser-engine capabilities rather than historical missing executables.

## QA-04.3 continuation (historical)

Permanent identity/tokens/components are specified in DESIGN_SYSTEM.md and IDEA.md.
Implemented in this batch: structural desktop/phone shell, sample edit/save split,
record/take-review layout, persistent take-edit disclosure, responsive Fit pattern,
mobile Master device selection, circular Loop tiles/context inspector, continuous
click, asynchronous Loop confirmation and incremental per-track scheduling.
See QA-04_REPORT.md and `artifacts/qa04/qa043/` for exact current evidence.

The full mandatory audit remains larger than the executed cases. Continue:

- Complete all-control authoritative owner/transition/persistence/history/reload
  mapping; DOM inventory alone is not functional verification.
- Complete every object family's create/select/edit/duplicate/remove/cancel/
  Undo/Redo/restore matrix, including held voices, presets, sidechains, artwork,
  ranges, missing assets and stale dialogs during capture/finalizing/recovery.
- Extend remaining Arrangement/Piano/Sample/device gestures across eight sizes,
  real mouse/keyboard and verified emulated touch hit targets; cover all EQ and
  device scalar controls, bypass/order/reset plus live and offline effects.
- Expand distinct-source dry isolation through every interruption/recovery,
  export/restore case and count-in/continuous transition combination.
- Extend live continuity beyond the measured keep-source remove/Undo/order case
  to all source kinds, clear/take deletion, Redo and common-cycle changes.
- Finish complete A-G musical journeys and visual active/error/recovery states.
- Profile retained object/listener/observer/node counts through repeated creation,
  deletion and project replacement with forced GC; a navigation sample is partial.
- Complete available-browser and physical iOS/Android, screen-reader, acoustic,
  low/mid-range performance and installed PWA acceptance.

These are ordinary engineering/acceptance work except genuinely unavailable
browser engines or hardware. Do not mark QA-04 complete from CSS, screenshot
existence, no-overflow measurements or a stopped-transport lifecycle matrix.

Updated 2026-12-20. The owner authorized QA-04. Substantive changes span packages
A–G; the decision is **B — partial completion**. See the single
[QA-04 report](./QA-04_REPORT.md) for implemented changes, screenshots, current
regression and limitations. QA-05 has not started. The table below describes
the remaining full audit scope; it is not a list of new confirmed defects.
Physical/cross-browser/accessibility/performance release checks remain mandatory.

## Completed and next execution

Implemented: production hierarchy; local autosave/backup context; menu dismissal;
header-aware sticky/scroll layout; phone Mixer presentation; waveform-adjacent
Sample preview; compact Recording backing; editor-first Piano and Step layouts;
Show notes and fractional Grid labels; small performance-bank sizing; selected
pad inspector return; Loop names/rings/visible selection and mic mode; explicit
Export range/full scope and reset; orientation prompt guards; confirmed contrast
and recovery ARIA corrections. Existing audio/project architecture is retained.

Continue the full interaction inventory below, especially B Arrangement gesture
and folder matrices, all shared devices, D/E precision/multitouch/banks, and G
release/error/PWA presentation states. H still needs the complete desktop matrix.
Current measured performance results and limitations are in QA-04_REPORT.md.
These remain within QA-04.

Run `npm.cmd run qa:ui`; extend `tests/ui-audit-host.js` with those interactions.
Use `$env:EHS_QA_ARTIFACT_DIR='artifacts/qa04/completion/final'` for connected/PWA runners
to preserve committed QA-03 artifacts. The report lists exact affected regression
commands. Never edit fixtures during an acceptance batch. Firefox and WebKit
launch attempts found absent executables; physical devices were not tested.

### Completion continuation implementation (2026-12-20)

- Visible stable-ID track actions expose rename/color, selected Mixer, effects,
  ordering, existing New pattern and confirmed deletion without the desktop Mixer.
  Structural history restores full track state, Loop/backing and sidechains.
- Arrangement tools are consolidated; the browser yields to the timeline and
  Mute/Solo stay on compact track headers. Tempo no longer reopens over Undo.
- Pattern context, Piano secondary edit/zoom and Step editing are compact
  disclosures. Step Sequencer precedes the pad setup. Musical surfaces appear
  substantially earlier in the phone viewport.
- Loop cards consolidate idle phase/status/levels, hide disabled idle stopping
  controls and the idle microphone waveform; active capture has a named fixed
  safety dock reusing existing capture handlers.
- Loaded Sample capture configuration is collapsible and repetitive per-stage
  Expand buttons are removed; the coherent Focus editor remains.
- Master input gain is the first compact device in the horizontal processing
  chain. Master export range reset now participates in Undo/Redo.

See the report for the exact executed interaction matrix; implementation alone
does not close unexecuted requirements.

### Historical first QA-04 presentation findings (superseded by changes above)

- Phone Arrangement still spends several rows on editing/view commands; reduce
  that density and make sample browsing yield more space to the timeline.
- Piano and Drum pattern/tool controls still put part of the musical surface
  below the initial phone viewport. Refine the hierarchy without hiding primary
  edit actions; retain the existing expanded editors.
- Loop rings/names are now legible, but multiple phone layers remain tall.
  Consolidate redundant Ready/status/level lines and retest active/recovery states.
- Advanced Mastering Input gain remains a full-width stage above the horizontal
  chain; compact it and review the remaining analysis/module spacing.
- Sample Studio's loaded-state capture controls and multiple Expand buttons
  still consume substantial phone height; evaluate progressive disclosure while
  keeping capture safety and frame endpoints immediately reachable.

These historical findings motivated the continuation changes above; remaining
acceptance gaps are recorded in the current report, not inferred from this old list.
Also retain the PWA safety-confirmation timeout seen during concurrent QA. The
same final build passed the unchanged standalone two-client update rerun. Its
cause is not isolated; exercise fail-closed notices/retry under contention without
relaxing all-client confirmation or forcing reload.

## Required method for every workspace

Create a meaningful populated project; open the actual desktop and mobile UI;
capture and visually inspect before screenshots; exercise the controls; record
concrete layout/workflow defects; implement targeted fixes; retest interactions;
capture after screenshots; verify shared-component behavior in other workspaces.
CSS inspection and page-overflow checks alone do not satisfy this phase.

Use Ableton Live as the primary desktop workflow reference and the approved
mobile references (Loopy Pro, Cubasis, Logic Pro for iPad, FL Studio Mobile,
Ableton Note and Koala Sampler) where relevant. Preserve EggHeadStudio branding
and Professional Comic-Tech Lite; do not copy artwork or exact layouts.

## Actionable workspace audit

| Workspace/component | Next concrete audit/correction | Acceptance evidence |
|---|---|---|
| Arrangement | Clarify clip/range/insertion selection, snap, horizontal navigation and edit feedback. | Populated audio/instrument project; trim/move/range/Undo on desktop and touch. |
| Mixer | Align fader, pan, mute/solo and real meter hierarchy across compact/expanded layouts. | Audible live parameter changes, keyboard entry and mobile touch. |
| Permanent Master track | Make final waveform, selection scope and device access unambiguous. | Stereo waveform and precise range interaction without hiding output/transport. |
| Sample Browser | Keep Factory/My Samples hierarchy, folder selection, assignment target and loading/errors visible. | Actual factory/user selection, drag/add, lazy loading and missing-file cases. |
| Sample Studio | Clarify original/processed preview, frame boundaries, trim zoom and Save result. | Live EQ/gain audition plus exact saved region; before/after screenshots. |
| Recording Studio | Keep active status, Stop & Save, Cancel and buffered recovery reachable. | Capture/count-in/finalize/retry states in portrait and landscape. |
| Sampler | Clarify mode, source region, root note and track/device context. | Real assigned sample, held/released notes and live instrument edits. |
| Piano Roll | Refine note selection, resize, velocity, quantization and zoom gesture priority. | Dense editable notes; multitouch/cancel; no accidental page lock. |
| Piano Performance Mode | Audit keyboard range/octave labels, focus/Done and persistent capture feedback. | Repeated focus entry/exit during real pattern capture. |
| Drum Rack | Improve loaded/empty pad distinction, sample naming and selected-pad editing. | Stable pad identity through assignment, performance, save/reload. |
| Step Sequencer | Audit cell size, velocity indication, loop length and horizontal scrolling. | Multiple populated patterns at narrow widths and landscape. |
| Drum Performance Mode | Balance pad targets, velocity feedback and return-to-workspace controls. | Multi-pointer press/release/cancel without stuck voices. |
| Loop Studio | Retain circular interface. Improve ring legibility, transfer selection discovery and backing density. Audit busy/recovery messaging and active controls while scrolling through many layers. | Populated four-source project, active-capture screenshots, Finish/recovery reachable; no overlay toast. |
| Mastering Studio | Improve module density and EQ/FFT/control visibility above fixed navigation. | Real EQ touch hit testing, A/B, live meters and shared processing. |
| Export Studio | Finish release metadata/artwork/ZIP and progress/cancel/retry/error presentation; verify full-range reset Undo. | Actual WAV/MP3/range downloads with clear scope/duration and errors. |
| Project management | Complete dirty/snapshot and in-progress archive error-state review after the new autosave/backup clarification. | New/discard/cancel, EHS round trip and edits during packaging. |
| PWA navigation/update UI | Keep current/available build, Later, blockers and failed/retry notices understandable. | Two tabs, safe/unsafe transitions; keyboard focus and real installed-device follow-up. |
| Shared rotary/slider/fader controls | Align labels, numeric entry, touch targets and zoom behavior. | Keyboard/touch/typed edits share one authoritative parameter value. |
| Shared Device Racks | Keep horizontal compact layout and expanded editor behavior consistent. | EQ/FFT and all enabled effects across Arrangement/Sample/Master workspaces. |
| Dialogs, notifications, contextual menus | Audit focus return, busy labels, overlap and viewport bounds. | Loading/capture/recovery states; ~44 CSS px primary targets; native scrolling/zoom retained. |

## Resolved QA-03 findings

- Capture/tempo/transfer/PWA/connected/offline engineering evidence is consolidated
  in the ledger rather than repeated as open work here.
- Loop completion notifications now occupy inline layout space and do not cover
  microphone/recovery controls. Recording screenshots were inspected at 1280x900
  and 390x844; viewport changes did not interrupt the take.
- The prior Master EQ/workspace-picker finding was a CDP hit-target error:
  the EQ point lay behind the fixed navigation button after nearest-edge scroll.
  The fixture now checks the actual hit and centers an obstructed target before
  touch. The full connected rerun reports no UI findings. Keep overlay-safe
  control placement in the QA-04 visual audit.
- General Undo history is intentionally session-scoped for v1.0; committed take
  identity/removal is persisted. Unlimited persistent history is not a new blocker.

## Release handoff

QA-05 covers integrated cross-browser/device acceptance, accessibility and
representative performance after the UI work. Use the existing
[physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md); do not
convert emulation into a physical Pass. Then REL-01 - v1.0 - the agreed v1.x
instrument/effect/automation/MIDI/plugin roadmap. No full QA-04 redesign was
performed during QA-03 closure.


## QA-04.6 owner addendum - completed focused corrections

- Primary Free / Fixed / Smart new-layer defaults and per-layer overrides are visible in Loop Studio; the applicable family/Fixed length is contextual.
- Microphone profile is named separately in the main toolbar; boundary alignment, loop fitting and experimental internal rhythmic correction use distinct labels.
- New layers focus/bring their original Record action into view. Mobile circles/status share a compact row, with Record/Finish before optional settings.
- Noncapturing row state initializes from the actual playback/material state on remount, closing the prior 60 ms Ready/Playing transient.
- Master error recovery groups Retry and Diagnostics in the visible timeline viewport. Actual pointer/touch/screenshot evidence belongs to the owner addendum report; this focused closure does not certify every remaining interaction inventory cell.
