# EggHeadStudio DAW - QA-04 UI/UX Audit Backlog

Prepared 2026-12-19. QA-04 is **not started**; it awaits owner review of the
[authoritative QA-03 acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
No confirmed critical engineering defect remains from the executed QA-03 tests.
Physical/cross-browser/accessibility/performance release checks remain mandatory.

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
| Loop Studio | Retain circular interface. Improve ring legibility, transfer selection discovery and backing density. Replace a retained completion message when a new take starts. | Populated four-source project, active-capture screenshots, Finish/recovery reachable; no overlay toast. |
| Mastering Studio | Improve module density and EQ/FFT/control visibility above fixed navigation. | Real EQ touch hit testing, A/B, live meters and shared processing. |
| Export Studio | Make full-song versus retained Master range obvious; provide an easy full-range return. | Actual WAV/MP3/range downloads with clear scope/duration and errors. |
| Project management | Distinguish autosave, JSON download and portable EHS; clarify dirty/snapshot state. | New/discard/cancel, EHS round trip and edits during packaging. |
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
