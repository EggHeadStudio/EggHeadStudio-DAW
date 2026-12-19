# QA-04 — Professional UI & UX Overhaul

## Decision

**B — QA-04 PARTIAL COMPLETION.** Substantive changes span packages A–G, with
connected production regression in H. This is a reviewable implementation, not
completion of the entire requested professional usability audit. The remaining
work is listed in [the actionable backlog](./UI_UX_AUDIT_BACKLOG.md). QA-05 has
not started. No commit, push or deployment was performed.

## Baseline and identity

- Start: clean worktree, HEAD `f3c524cee59589b31f79389425bf28114ee6acbe`.
- Accepted local QA-03 build: `c6a58c625656da29f1b9`, 86 assets; independently
  rebuilt before changes. Baseline Node: 398/398.
- Independently fetched deployed `version.json`: `fe5d0123dd4d1024ba92`.
  This is distinct from the tested local baseline and the new local candidate.
- Final local candidate: `7906bf0be867c99d09ec`, 87 versioned assets / 97 total built files.
  Build determinism compares every file, not just version IDs. Final command exits
  are recorded under `artifacts/qa04/accepted/`.
- Environment: Windows, Node 24.20.0, Edge 159.0.4402.55, disposable browser
  profiles/origins. The owner's ordinary browser data was not used.
- Firefox and WebKit launch was attempted. Their Playwright executables are
  absent; the exact paths/errors are retained in the UI evidence. Physical
  devices, installed PWA hardware and real acoustic paths were not tested.

## Implemented changes and confirmed defects

1. **Shared shell:** compact neutral surfaces, blue/turquoise hierarchy, consistent
   workspace headings, explicit browser autosave versus portable backup text,
   Project/Tempo/context menu Escape and outside-pointer dismissal. A single
   disposed ResizeObserver supplies the actual header height to sticky controls.
   Native page zoom and editable inputs remain available.
2. **Arrangement/Mixer:** phone layout initially reserves the timeline for clips;
   the full Mixer is explicitly opened or the selected-track Mixer expanded.
   Desktop Mixer visibility is retained. Browser rows have larger touch actions;
   shared scroll margins reserve the header and bottom navigation.
3. **Sample Studio:** existing preview controls moved beside the waveform;
   sticky preview and workflow navigation; desktop waveform/processing columns.
   These reuse the existing editor, frame boundaries and preview graph.
4. **Recording:** backing track selection is a compact disclosure; track/arm/
   count-in controls wrap intentionally. Active controls use the measured header
   offset. Recovery has a valid named group role. PCM capture/routing is unchanged.
5. **Sampler/Piano:** the note editor precedes source/filter configuration;
   pattern metadata is compact. A Show notes action and initial note reveal
   address the observed empty upper-octave viewport. Grid previously displayed
   blank because `0.25` did not match option `.25`; numeric comparison fixes it.
6. **Drums:** Step Sequencer precedes the selected-pad inspector; the inspector
   is collapsible and the performance return opens the selected inspector.
   Small performance banks occupy useful columns instead of a tall narrow pad;
   16-pad banks retain four columns. Stable pad IDs and pattern state are retained.
7. **Loop:** fixed the actual header-column mismatch that compressed names into
   a narrow column. Larger real waveform/event rings, readable names, exposed
   transfer selection, visible mic Fixed/Free/Sync choices, compact backing,
   removed the empty notification gap and cleared stale completion text on a
   new capture. Capture styling derives from existing capture state.
8. **Export/project:** persistent full-song/selected-Master-range scope, exact
   boundary context, direct range editing and an undoable/persisted Full song
   reset. Expected ranged output uses the existing render plan including effect
   tails. Release metadata/artwork starts collapsed. JSON, EHS and finished audio
   remain distinct operations.
9. **Orientation/accessibility:** rotation could open an orientation dialog over
   an already active performance surface, blocking Done. Suggestions now skip
   active focus, recording and existing modals; a new Node regression covers
   those conditions. Axe found contrast defects in loop-brace text, selected
   track names, selected drum labels and a primary button's hovered state, plus
   the recovery ARIA issue. These were corrected and the audit rerun.
10. **Waveform geometry:** the new sample layout exposed stale marker pixels
    after DOM reparenting/resize. A disposed ResizeObserver now recalculates
    canvas width, handles and ruler together at the existing zoom, preserving
    source frames. The browser audit asserts marker-to-frame alignment at both
    desktop and mobile widths. Source PCM and editing boundaries are unchanged.

The official logo/icons, existing AudioEngine, DSP, scheduler, assets, local-first
storage, portable format and Service Worker protocol are retained. No framework,
runtime dependency, fake visualization or new musical feature family was added.

## Workspace evidence and classification

Before images: [`artifacts/qa04/before/`](./artifacts/qa04/before/).
Final after images and detailed audit: [`artifacts/qa04/after/`](./artifacts/qa04/after/).
Each screenshot stem below has `-desktop.png` and `-mobile.png` variants.
All named before/after workspace images were opened for visual inspection.
Performance screenshots also cover 844×390 landscape. Full-page screenshots
include the fixed bottom navigation at its actual viewport position; content
below it is reachable by scrolling, not simultaneously visible on the phone.

| Package / workspace | Screenshot stem | Implemented / visually inspected / interaction / audio |
|---|---|---|
| A shell/navigation/project | all; `project` after | Implemented; inspected; menu Escape/focus, navigation and orientation verified. Full keyboard/screen-reader review partial. |
| B Arrangement/Mixer/Master/browser | `arrangement` | Implemented; inspected; connected selection/section copy, selected Mixer, EQ and actual PCM/export verified. Full gesture and folder matrix partial. |
| C Sample Studio | `sample` | Implemented; populated stereo source inspected; connected exact boundaries, preview/live processing, save and assignment verified with audio. |
| C Recording Studio | `recording`; regression capture images | Implemented; backing project inspected; synthetic capture/review/edit/activate/cancel and recovery verified. Physical mic not tested. |
| D Sampler/Piano Roll | `sampler-piano` | Implemented; performed pattern inspected; touch note/velocity authoring, Show notes and labelled 1/64 grid verified; PCM verified. Full note gesture matrix partial. |
| D Piano performance | `keys-performance` | Inspected; press/cancel, audio output, orientation and exit verified. Full physical multitouch partial. |
| E Drum Rack/Step Sequencer | `drum-sequencer`; `rack-inspector` after | Implemented; populated pattern inspected; source assignment, step entry, preview and inspector return verified. Full 32-pad bank UI matrix partial. |
| E Drum performance | `rack-performance` | Implemented; inspected; trigger/cancel, PCM and inspector return verified. |
| F Loop Studio | `loop`; regression capture images | Implemented; four-source composition inspected; capture, mix, transfer and persistence exercised by critical packages. |
| G Mastering | `master` | Shared layout/contrast implemented; advanced chain inspected; actual EQ touch, FFT, A/B and rendered metrics verified by connected production. Every module/preset/reorder scenario partial. |
| G Export | `export`; `export-range` after | Implemented; inspected; range/full reset, actual WAV/MP3 decode and EHS restore verified. Release artwork/ZIP/error matrix partial. |
| Device racks/shared parameters | advanced Master and connected EQ | Existing horizontal rack, graph and numeric controls retained; selected EQ/mixer controls verified. Complete all-effect visual/interaction inventory remains partial. |
| PWA update interface | regression update screenshot | Actual protocol regression exercised. Full before/after UI-state screenshot inventory remains partial. |

The shared viewport matrix is 320×740, 360×800, 390×844, 430×932, 768×1024,
844×390, 1280×900 and 1920×1080 across six main workspace routes. The populated
instrument/performance views have representative desktop/mobile captures.
Matrix checks cover document overflow and transport presence; they are not
substituted for the connected interactions above.

The final visual review still found dense phone Arrangement/Piano toolbars,
tall multi-layer Loop pages, a full-width advanced Master input stage, and
loaded Sample capture/Expand chrome taking too much height. These concrete
presentation findings are retained in the backlog; the report does not call
their professional polish complete merely because controls can be scrolled to.

## Verification and limits

| Final-candidate check | Observed result / evidence |
|---|---|
| Node regression | 399/399; `node.log` |
| Focused Loop regression | 25/25; `loop-focused.log` |
| Changed JS syntax / whitespace | All checked files valid; `git diff --check` exit 0. LF/CRLF notices are warnings. |
| Deterministic production build | 87 assets / 97 files, every byte identical; manifest SHA-256 `27768be1db5c664537b1f77e4525fd0b5a4e3396bfb842ddd8fc778832fa4bb1`. |
| Built-browser suite | All five accepted methods pass, plus all three interruption/synthetic-mic methods; `built-execution.log`. |
| UI audit | 13 populated workspace/state captures at desktop/mobile; 48 shared route/viewport checks, no document overflow, no audit failures. |
| Automated accessibility | axe-core 4.14.1; zero reported violations in 13 captured mobile states. Incomplete checks remain explicit in `ui-evidence.json`. |
| Waveform resize | At zoom 1, desktop viewport/canvas/end marker 884/884/884px; phone 370/370/370px. Both preserve frames 0–48000. |
| Critical packages | Four-source closure, transport, dry capture, backing, tempo and pending-Finish safety pass; `execution.log` and the six JSON results. |
| Connected production | 22-stage mobile sample/instrument/vocal/mix/master/export/clean-origin flow passes; actual WAV/MP3 independently decoded. |
| Audio/data identity | Repeated and clean-origin restored PCM max/RMS error 0/0; unchanged source hashes and independent Arrangement patterns. Numerical thresholds were retained. |
| Offline | Host stopped, failed network probe, restored project/assets, cached factory sample, live Loop/Arrangement PCM, EHS and decoded WAV pass. |
| Actual PWA update | A `7906bf0be867c99d09ec` → B `21e37f37dcc7398a63f8`; two clients, failed install/repair, Later, nine unsafe blockers, explicit safe activation, source/take identity and cache cleanup pass in `pwa-update-rerun.log` / `qa03-pwa-update.json`. |

Paths in this table are relative to `artifacts/qa04/accepted/` unless stated.
PWA activation results and any retained failed attempts are recorded in the
connected execution ledger and PWA logs; read those together.

The final command ledger, numerical results and build identity live under
`artifacts/qa04/accepted/`. Earlier `history/`, `regression/` and `final/` runs
are intermediate evidence; read their build and fixture IDs. In particular:

- The first connected rerun needed explicit opening of the newly collapsed pad
  inspector/backing disclosure; the interaction fixture now uses those UI actions.
- The isolation fixture initially read the Master tap before asynchronous audio
  initialization after reload. It now waits boundedly for the actual running
  production AudioContext. Its PCM silence thresholds remain unchanged.
- One intermediate run changed a fixture during server startup; the fixture
  identity guard correctly rejected it. It is not counted as a pass.
- Landscape captures exposed and reproduced the orientation-dialog defect;
  that application defect was corrected rather than bypassing the dialog test.
- A final-version PWA attempt while other QA packages were running failed closed
  at safety confirmation. Screenshots show the original version still running
  and an actionable update notice. The unchanged standalone rerun passed the
  complete two-client protocol. The timeout's cause was not isolated; retain
  contention/retry investigation in the PWA UI backlog. No safety deadline,
  response requirement, audio threshold or update protocol was relaxed.

Automated accessibility uses axe-core WCAG 2 A/AA and 2.1 AA tags on the captured
mobile states. It reports violations and incomplete checks separately. A clean
scan does not establish keyboard, screen-reader or physical accessibility
acceptance. The complete error/empty/busy state inventory remains open.

Performance observations are limited to successful connected audio during UI
changes, bounded browser operations, no additional animation loop, one disposed
header observer, and reduced off-task vertical content. The sample editor adds
one disposed geometry observer while its waveform is mounted; it does not add
a continuous animation loop. No measured hardware latency, memory-growth
benchmark or before/after speed improvement is claimed.

## Commands and continuation

Run from the repository root in PowerShell (`npm.cmd` avoids the blocked npm.ps1):

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run build
node scripts/verify-ui-build.mjs
npm.cmd run qa:ui
$env:EHS_QA_ARTIFACT_DIR='artifacts/qa04/accepted'
npm.cmd run qa:built
npm.cmd run qa:closure
npm.cmd run qa:transport
npm.cmd run qa:dry-capture
npm.cmd run qa:loop-backing
npm.cmd run qa:loop-tempo
npm.cmd run qa:loop-safety
npm.cmd run qa:connected
npm.cmd run qa:pwa-offline
npm.cmd run qa:pwa-update
node scripts/run-built-qa.mjs runLoopCaptureInterruptionAcceptance runRecordingStudioInterruptionAcceptance runSyntheticMicrophoneLoopAcceptance
node --test tests/loop-studio.test.js
git --no-pager diff --check
```

Changed JavaScript also runs through `node --check`. Determinism compares every
built file's SHA-256 across two builds. The optional artifact directory keeps
historical QA-03 evidence intact. Extend `tests/ui-audit-host.js` for the open
workspace interactions in the backlog, then rerun `npm.cmd run qa:ui` and the
affected accepted packages. Continue within QA-04; do not begin QA-05 or call
unexecuted checks environment-blocked. The roadmap remains QA-04 → QA-05 →
REL-01 → stable v1.0 → the agreed optional MIDI/instrument/effect/automation/
warping/plugin work in v1.x.

## Reference access

The official [Ableton Arrangement guide](https://www.ableton.com/en/live-manual/12/arrangement-view/)
and [Device View guide](https://www.ableton.com/en/live-manual/12/working-with-instruments-and-effects/)
were consulted for compact persistent transport, contextual editing and horizontal
device chains. No proprietary artwork or exact interface was copied.
