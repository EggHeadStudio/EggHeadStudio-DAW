# QA-04 — Professional UI & UX Overhaul

## Current QA-04.7 owner-testing checkpoint

Current authority: [QA047 report](docs/QA047_REPORT.md). Local owner-testing build **b166b7e2818e235e130b**, **573/573 Node tests**, actual Firefox/Edge Master pixels and zero-error stereo float-WAV comparisons. Confirmed missing offline-suspend, whole-path range dimming and legacy revision-cache omissions were corrected. Shared microphone route alignment and streamed peak Workers are implemented. **Overall B:** exact remaining engineering and physical/human gates remain; QA-05 has not started. The owner has authorized publication directly to main. Fresh local checks passed; CI and public artifact verification must establish deployment success. Earlier checkpoint sections below are historical.


> Authorized owner-testing publication checkpoint: canonical runtime `7040025703752df39edb` (including the bundled favicon link). The owner authorized direct publication to `main` on 2026-12-21. Earlier unpublished-candidate statements and IDs below describe frozen prepublication reviews. See [deployment investigation](docs/PAGES_DEPLOYMENT.md) for the Markdown normalization follow-up; final CI/public verification is recorded by the Pages workflow. Existing QA completion limits remain open.


## Pages deployment identity continuation (2026-12-21)

Canonical local runtime `980e9dfdb7c6b08a8142` remains unpublished. The public QA-04.5/Windows identifier discrepancy was traced to newline bytes, with all 113 public historical outputs matching the independent LF build. The corrected build and proposed cross-platform/artifact/public verification gates are documented in [docs/PAGES_DEPLOYMENT.md](docs/PAGES_DEPLOYMENT.md). Runtime audio/source and user-data/PWA activation safeguards remain unchanged; previous full acceptance keeps its original build label, new checks are scoped separately, and QA-04 remains B. No commit, push, deployment or QA-05.

## Historical final8 acceptance - QA-04.6 - 2026-12-21

**B - QA-04 SUBSTANTIAL PARTIAL COMPLETION.** Candidate `e0f186ea84326ba602a2` completed the frozen-source final regression; starting runtime `6830c97b46b0eed74675`.

See [detailed delivery](./docs/QA046_REPORT.md), [commands](./artifacts/qa04/qa046/final-command-ledger.json), [delta ledger](./artifacts/qa04/qa046/execution-ledger.json), [remaining gates](./artifacts/qa04/qa046/remaining-release-gates.json), [actual screenshot review](./artifacts/qa04/qa046/visual-review.html) and [local verification/Git commands](./docs/QA046_LOCAL_REVIEW.md). The report separately assesses core engineering, Smart completeness, rhythmic DSP, Speaker/AEC and physical/human release. No blanket all-package acceptance is claimed.

Implemented: shared post-capture gain/Smart Level and Sample PCM path; Smart editable instrument capture/refit/originals; true experimental rhythmic segment correction; independent Loop duplicates; bounded real Master rendering during playback; source/asset/history/capture safety fixes and a single connected production journey. Local AEC failed important desired-signal cases and stays disconnected. QA-04 remains open; no commit/push/deploy/QA-05. Previous checkpoint sections below are historical.

## Prior QA-04.5 acceptance (historical)

**B — QA-04 SUBSTANTIAL PARTIAL COMPLETION.** Current local runtime:
`6830c97b46b0eed74675` (starting build `2e0f0f5d3c7308f2cf56`).

[Detailed QA-04.5 delivery and numerical results](./docs/QA045_REPORT.md) is the
current report. It covers packages A–J, confirmed causes, implemented/experimental
features, exact unfinished work, test limitations and owner-testing guidance.
[Evidence and command ledger](./artifacts/qa04/qa045/final-command-ledger.json),
[remaining gates](./artifacts/qa04/qa045/remaining-release-gates.json),
[actual visual review](./artifacts/qa04/qa045/visual-review.html), and
[local/Git commands](./docs/QA045_LOCAL_REVIEW.md) accompany it.

Implemented: starvation source continuity, owner-scoped edit history and track
duplication, retained real Master waveform with revision guards, shared requested/
actual recording profiles, microphone Smart Loop with original/derived assets,
and experimental local timing analysis. Production warp, Smart instruments,
application input gain/normalization and local reference AEC remain unfinished.
All complete A–J packages remain partial against their full acceptance scope.

QA-05 has not started. No commit, push or deployment was performed. Use copies
and portable backups for controlled owner testing. The sections below are
historical QA-04.4 and earlier evidence; their candidate/current labels apply
only to those historical checkpoints.

---

<!-- QA044_BEGIN -->
## QA-04.4 - workflow, ownership and engineering continuation - 2026-12-20

**B - QA-04 PARTIAL COMPLETION.** Ordinary executable engineering remains.
The changes below are implemented; they do not close every mandatory control,
object, input, protected-state and production-journey combination. QA-05 has not
started. No commit, push or deployment has been performed. Older sections remain
historical evidence.

### Candidate identity

- Starting clean HEAD: `46353d688246c93b1361f487fd7e0dea9f569d63`.
- Original local distribution: `3769ea62ac890b5705ee`.
- Independently fetched public build at the start and refreshed again at handoff:
  `ee086e4d05a4ffa0a60e`. It remains different from the local candidate.
- Current uncommitted candidate: **`2e0f0f5d3c7308f2cf56`**.
- Two independent builds are byte-identical: 96 versioned assets, 106 generated
  files; manifest SHA-256 `a0591c5af9582c36c7c0db86f54dc350b2d9f50fb3027a5703966e1074701cf5`.
- Completed authoritative final run: `artifacts/qa04/qa044/reviewed/`. All 25
  commands executed: 24 exited zero; the browser-engine command exited 1 for the
  explicitly retained Windows WebKit audio capability gate. The driver therefore
  also exits 1; this is not silently relabelled as a fully green release.
- Earlier `final/`, `release/`, `accepted/` and `verified/` are interrupted, incomplete batches.
  Their names do not establish acceptance. Read each `interrupted-batch.json`.
- Windows / Node 24.20.0 / Edge 159.0.4402.72. Isolated disposable profiles/origins
  and synthetic input; user projects and normal browser profiles are untouched.

### Implemented corrections, source and regression

| Package | Confirmed finding and implemented correction | Actual implementation / acceptance |
| --- | --- | --- |
| A | Old editor owners, root handlers and waveform observers survived remount. Explicit disposers, AbortControllers and project-scoped owner pruning now bound their lifetime. Native text editing is excluded from editor shortcuts. | `editor-session.js`, `sampler-ui.js`, `drum-rack-ui.js`, `arrangement-workspace.js`, `app.js`; unit owner tests and repeated populated remount/resource cases. |
| B | Track/take confirmation blocked interaction; presets lacked ordinary management. Asynchronous guarded removal rechecks the same project/owner and busy state. Recording take removal has structural Undo. User preset rename/duplicate/remove/Cancel/Undo/Redo preserves applied DSP, checks stale library revisions and protects factory destinations. Legacy user/factory name collisions remain manageable. | `confirm-action.js`, `preset-library.js`, `recording-studio.js`, `app.js`; preset unit cases, completion, Recording-state and engineering browser fixtures. |
| C | Repeated Master range arrows lost focus; pointer cancel/history and precise desktop clip fields were incomplete. Range edits now commit once, cancel restores the original including implicit range, and keyboard focus stays on its handle. Exact beat fields are available on desktop and phone. Phone M/S survives Mixer close; menus clamp to the viewport. | `app.js`, `workspace-ui.js`, `mobile-workspace.js`, `studio.css`; precise short clips, range history/cancel, actual mobile Mixer and gesture cases. |
| D | Asynchronous sample assignment could complete into an obsolete source/pad. Assignment now checks the mounted source and stable pad identity after loading; old Piano/Drum root handlers and cursor hooks are disposed. | `sampler-ui.js`, `drum-rack-ui.js`; actual sample/instrument journeys and listener counts. Piano fixtures use the measured beat scale for notes and velocity. |
| E | Actual screenshot inspection exposed inherited desktop width/two-column EQ internals in the selected mobile Mastering device. The complete device now flows vertically at mobile width, including EQ, analyzer, numeric/reset controls and Multiband. Existing graphical EQ/DSP remain intact. | `studio.css`; seven selected Mastering stages at six mobile sizes, inner-content/control bounds, real Reset filter action and inspected portrait/landscape images. Scalar endpoints and every shared/mastering EQ band/type also have measured signal acceptance. |
| F | Completed Loop captures retained performance-input subscriptions and old project captures/timers. Capture disposal unsubscribes even after a stale callback error. Recording Stop/Cancel/Retry/Download could fall below short viewports or under notices; original controls/recovery now form one safety dock with inline notices. | `loop-layer-actions.js`, `loop-studio.js`, `app.js`, `studio-workflows.js`, `recording-studio.js`, `mobile-focus.js`, `studio.css`; disposal unit cases, live four-source/PCM continuity, dry capture and eight Recording states. |
| G | Project replacement retained session choices and editor owners. Idle session reset/pruning clears them while preserving shared library assets; pending capture/recovery remains protected. Dialogs use Cancel/Escape/focus return; take deletion restores a surviving review focus target. | `editor-session.js`, `recording-studio.js`, `app.js`; replacement, dialogs, actual portable restore, offline production and standalone two-version/two-client PWA regression. Existing format and update protocol preserved. |
| H | Repeatable Loop root listeners retained detached grids. Heap reverse references identified the root listener/closure path. Explicit teardown fixes that growth; five forced-GC samples, repeated create/remove/replacement, CPU throttle and bounded actual browser runners retain raw evidence. | `retained-resource-analysis.json`, `performance-resource-results.json`, `reviewed/engineering/evidence.json`; extended actual production, source/built and engine acceptance. |

No new runtime dependency, backend, Session View or parallel audio engine is
introduced. The existing AudioContext/AudioWorklet, deterministic scheduler,
source-frame ownership, graphical EQ, live/offline processing, EHS compatibility,
WAV/MP3 and safe PWA protocol remain the foundation. Official logo/icons are
unchanged. Numerical acceptance limits have not been relaxed.

Official workflow references were consulted for contextual Arrangement/device
editing and explicit Loop actions; see the linked sources in
[official-workflow-references.json](artifacts/qa04/qa044/official-workflow-references.json).
Their workflow principles inform the existing original EggHeadStudio identity.

### Final measured regression

The exact commands, start/end timestamps, exit codes, build and raw logs are in
`reviewed/commands.json`. Critical fixture revision:
`f7157a1522fe71b7cf07f569903cb2c5346fee546733f0c3b71a7c20057b4a17`.
Extended UI fixture revision:
`fef1a58594dc75519123d885c3634e54b0eaf1bacbc5b29a6428a500dd7178cc`.
The 207 frozen app/runner/fixture files and all 106 distribution files match their
recorded hashes after acceptance. Changed/new app, runner and test JavaScript:
33 syntax checks passed. See `reviewed/syntax.json` for each exact check command.

| Gate | Actual final result |
| --- | --- |
| Node / focused Loop | **447/447** and **25/25**, exit 0; the focused suite overlaps the main regression. |
| Built browser audio | All **8** named methods passed, including capture, recovery, interruption and pause/resume. |
| Project/transport/dry/backing/tempo/safety | All passed. Portable maximum/RMS PCM error **0/0**; unchanged limits **1e-4/1e-6**. Deterministic timing maximum **0 s**, limit **0.0001 s**. |
| Digital dry input | **9** configurations, **48** leakage-bin measurements; worst **-133.351 dB**, unchanged limit **below -50 dB**. Synthetic input; no acoustic claim. |
| Workspace / lifecycle | **13** populated workspace captures, **48** layout rows, **24** representative track-deletion cases, **32** Loop lifecycle cases. |
| Extended engineering | **12** checks; **42** selected Mastering stage/mobile-size combinations; exact 1/64 and 1/32 clip durations **0.0625 / 0.125 beats** at eight sizes. |
| Device signals | **36** scalar endpoint renders, **18** actual PCM response differences, **30** shared/mastering EQ band/type signals; existing live/offline EQ cases also passed. |
| Production / gestures | **22** real UI stages, independently decoded WAV/MP3 and empty-origin EHS restore; then **16** interactions at each of **8** sizes on the restored song. **8** two-contact pinch commit/cancel sequences hit the actual ruler, clip, brace and empty lane. |
| Recording states | **8** actual states; desktop/portrait/landscape except the finite count-in captured once in landscape. Actual quota error, decoded recovery WAV, exactly-once Retry, Cancel/remove/Undo and focus passed. Legacy global notice suppressed in every captured state. |
| Live continuity | **110784** frames at **48 kHz**, minimum 10 ms RMS **0.126490**, **0** keeper stop calls during the named operation window. Four-source membership and real per-track signal were separately checked. Completed capture input subscriptions: **0**. |
| Retained resources | **150** navigation clicks, **5** forced-GC samples: DOM **10216**, event listeners **1331**, observed ResizeObserver targets **11**, constant in all samples. Six track/device create/remove cycles and three project replacements clear editor caches. |
| Source / other engines | Actual unbundled source: **3/3**. Firefox **162.0** library/EQ subset passed. Installed Windows WebKit **27.2** lacks AudioContext, OfflineAudioContext and AudioWorkletNode; audio acceptance remains open. |
| Standalone PWA | Actual builds **2e0f0f5d3c7308f2cf56 / a0f414f2fe15b8925d62**, two responsive clients, nine task blockers, failed install/Retry, Later, safe activation, identical project/audio/takes and safe cache cleanup passed. Also passed an independent preflight. Visible unresponsive-client acceptance remains R09. |
| Final checks | Syntax passed; `git --no-pager diff --check` exited 0 in the final batch. Final documentation check and gallery verification are recorded separately. |

Navigation host wall time: median **83.285 ms**, p95 **116.875 ms**, worst
**138.330 ms**, including Playwright actionability and two animation frames.
A separate 4x CPU-throttled sample is retained. These are not physical mobile
latency benchmarks. Forced-GC heap usage was **9596616 to 9888560 bytes**; the
trend is retained, not labelled proof of absence of all leaks. Full initial-render,
pointer/redraw, long-task and resource ownership acceptance remains R08.

Actual final desktop/phone views and Recording permission/count-in/active/
finalizing/recovery captures were opened and reviewed. The opened-image record
names **32** final images, with hashes and observations. Full-page captures retain
fixed navigation at the capture scroll position; visible-viewport captures show
the corrected mobile EQ and safety controls. Physical and human acceptance remain
separate mandatory release gates. The HTML gallery passed **60** actual browser
selection/image-loading checks with zero page errors; see `gallery-check.json`.
No owned QA browser/server/runner processes remained after the batch and gallery
check (`processes-after-final.json`).

### Evidence and exact scope

- [Execution ledger](artifacts/qa04/qa044/execution-ledger.json).
- [21 control families and authoritative owners](artifacts/qa04/qa044/control-family-owner-matrix.json).
- [29 object operation rows](artifacts/qa04/qa044/object-lifecycle-matrix.json).
- [Gesture matrix](artifacts/qa04/qa044/gesture-acceptance-matrix.json) and
  [device/parameter matrix](artifacts/qa04/qa044/device-parameter-matrix.json).
- [Production journeys](artifacts/qa04/qa044/production-journey-results.json),
  [recording isolation](artifacts/qa04/qa044/recording-isolation-results.json),
  [live continuity](artifacts/qa04/qa044/live-continuity-results.json) and
  [performance/resources](artifacts/qa04/qa044/performance-resource-results.json).
- [Actual before/after gallery](artifacts/qa04/qa044/visual-review.html),
  [opened-image record](artifacts/qa04/qa044/visual-inspection.json) and
  [visual findings/corrections](artifacts/qa04/qa044/visual-findings.json).
- [Final commands](artifacts/qa04/qa044/reviewed/commands.json),
  [regression summary](artifacts/qa04/qa044/final-regression-results.json),
  [build manifest](artifacts/qa04/qa044/final-build-manifest.json),
  [browser availability](artifacts/qa04/qa044/browser-availability.json) and
  [remaining release gates](artifacts/qa04/qa044/remaining-release-gates.json).

The shared scalar equivalence cases do not certify every workspace/input-method
integration. Mapping an owner or finding an operation in source does not certify
its full transition matrix. Automated axe is supplemented by actual focus,
Escape, cancel, busy/recovery and reachable-control tests; it is not complete
human accessibility acceptance. Desktop CPU throttling is not physical mobile
hardware. Stable DOM/listener counts do not prove absence of all resource leaks.

### Harness investigations and preserved interruptions

Earlier failed evidence is retained. Repairs include relative Windows artifact
paths, real disclosure opening, stable clip selection/scroll anchoring, measuring
the Piano beat scale, and awaiting actual dialog close/focus return. The synthetic
microphone permission gate uses the existing property descriptor correctly.
EQ signal comparisons use the same neutral graph as reference so the existing
legacy high-frequency prefilter is preserved; gain/error limits are unchanged.
The pinch fixture now hit-tests both contacts and uses a newly UI-created empty
Audio lane, avoiding the Master range body that an earlier labelled case hit.
Rotation prompts are answered with the real Continue Editing button.

`final/` was interrupted for the artifact-path harness defect, `release/` for the
completed-capture subscription correction, and `accepted/` stopped cleanly after
the current test for the screenshot-confirmed mobile Mastering correction.
`verified/` stopped cleanly for an inherited prior-workspace toast that remained
visible during Recording permission/count-in. Recording now suppresses that
legacy global notice throughout the workspace; all state captures assert it.
Owned process trees from the first two interrupted batches were stopped. Automatic
approval review rejected deletion of temporary profile `ehs-qa03-connected-rptZXc`
with **blocked by policy**; no retry/workaround was attempted. It remains, as do
`ehs-qa03-connected-SKERFd` and the previously recorded retained Temp directories.
Normal completed runners clean only their own fresh disposable profiles.

### Remaining executable work and next step

**R01:** Complete grouped, owner-scoped track/master device parameter/chain and
Recording trim/fade/gain/mute/activation history; implement track duplication.
Avoid undoing concurrent capture content through stale whole-project snapshots.

**R02-R04:** Finish the exact family/object protected/error/preset/reload/EHS
transitions, remaining long-press/cross-track/lost-capture/long-pattern and panel
resize combinations, and complete parameter/context/mastering/sidechain acceptance.

**R05:** Extend live keeper continuity to every required family/operation/state and
combine dry backing/monitoring with interruption, retry, take edits, restore/export.
Existing separate passing fixtures do not establish the whole integration matrix.

**R06-R07:** Complete Journey 5 as one same UI-authored song through *all* studios
including Loop, and certify a **new recording after the actual host stops** in
Journey 7. Existing connected production and four-source Loop projects are separate;
offline playback of stored microphone PCM is not fresh offline recording. Journey 1
sample organization also needs linking into the same producer path; current library
organization evidence is a separate fixture. Available
Edge input means this remaining test work is not an environment limitation.

**R08:** Extend retained worker/stream/buffer/URL/timer/audio-node profiling across
all required assignments, replacements and capture lifecycles. Preserve the measured
heap trend rather than extrapolating from stable node/listener counts.

**R09:** Add the actual visible unresponsive-client PWA timeout/retry case. The
standalone runner covers responsive clients and nine task blockers; unit missing-
reply cases do not establish that visible workflow. The all-client safety protocol
is preserved.

Independent Loop layer/take duplication also lacks a closed workflow; transfer to
Arrangement is a different operation. Protected Master identity does not make its
editable bus controls non-applicable. These distinctions are explicit in the object
matrix.

Exact causes, extension commands and separate browser/hardware/human gates are in
`remaining-release-gates.json`. Recommended next step: continue QA-04 with R01,
extend completion/lifecycle assertions, then rerun the frozen batch with a fresh
`EHS_QA044_RUN` label. **Do not begin QA-05 or deploy this as QA-04-complete.**
[QA-05_DEVICE_ACCEPTANCE.md](QA-05_DEVICE_ACCEPTANCE.md) is preparation only;
historical physical-device records are preserved.
<!-- QA044_END -->


## QA-04.3 - structural studio redesign and engineering closure - 2026-12-20

**B - QA-04 PARTIAL COMPLETION.** This batch makes substantial structural and
functional changes. The complete mandatory all-control, all-object and all-state
matrices remain open; the implemented subset is not QA-04 acceptance A. No QA-05,
commit, push or deployment has been initiated. Earlier sections are historical.

### Identity and evidence

- Starting clean HEAD: `295e2248e8c7a671bd352dee1df49ca02d754a4f`.
- Original local build: `363796a2a45f1466003d`, 89 versioned assets.
- Independently fetched public build: `b5f864097102ef7671c8`; it differs.
- Current candidate: **`3769ea62ac890b5705ee`**, 93 assets, 103 generated files.
- Two independent builds are byte-identical; manifest SHA-256:
  `eca3088475d6362a2f881ec23a6bacc5b5cc5772674723f6ee7f8c7594c0472a`.
- New evidence root: `artifacts/qa04/qa043/`. Read each artifact's identity.
  Intermediate candidates include `fab26d775a123bd23862`, `f35ac917013596c1fe73`,
  `92f067e02291dce1bf2d`, `a058d02ff0d70527aa6c`, `6b19258b194e32072130`
  and `667744cdf53ceebc8e3b`.
- Windows / Node 24.20.0 / Edge 159.0.4402.72. Disposable origins/profiles only;
  synthetic microphone, no personal projects/browser data. No AGENTS.md found.

### Implemented changes

1. `design-tokens.css` is the canonical shared semantic token source. Root token
   duplication in workspace/production styles is removed. `studio.css` composes
   a neutral charcoal, restrained turquoise, compact Professional Comic-Tech Lite
   shell. Official logo/icons are unchanged. DESIGN_SYSTEM.md and IDEA.md state
   the permanent original-identity and application-wide consistency requirements.
2. Desktop uses a compact transport plus a workspace rail. Phone uses one header
   row with Project and Tempo disclosures and existing bottom navigation. Loop
   uses its own performance transport, avoiding duplicated global Play/Stop.
3. Arrangement gains vertical timeline space and wider desktop track names. The
   existing track menu retains New pattern; hiding its duplicate inline button
   does not remove creation. Lane pointer conversion remains measured geometry.
4. Sample Studio places its actual edit/preview waveform beside Save/assign and
   processing on desktop. Phone puts Save ahead of long processing controls.
   Recording puts capture next to take review, collapses lengthy help/advanced
   placement, and keeps each take editor open across its individual value edits.
5. Piano's Fit pattern uses the same beat scale for notes, velocity and pointer
   conversion, and adapts to viewport changes with one replaced ResizeObserver.
   Explicit time zoom remains available. Drum pads have contextual selected-pad
   editing; step buttons now expose authoritative `aria-pressed` state.
6. Loop tiles expose source-derived circles as actual selection/inspector buttons,
   compact two-column phone performance, direct Record/mix actions and one Add
   entry. One selected inspector holds the original bound source/timing/take/
   monitoring/transfer controls. Done/Escape returns focus. Capture/recovery
   guards protect contextual edits. Transfer selection remains independent.
7. Monitoring choice survives harmless Loop remounts in session; reload still
   defaults input monitoring off. Actual transport state drives pressed labels.
   Async sample loading checks surviving track/membership and cannot remount Loop
   over a workspace the musician entered while decoding.
8. Continuous click uses AudioEngine's existing AudioContext scheduling windows,
   not a second timer/clock. Capture-specific click is off in this mode. Output
   nodes cancel on Off/Stop and disconnect naturally. Saved PCM/offline/export
   input routing is untouched. An ended callback cannot delete a replacement
   click at the same sample frame after a level change.
9. Immutable per-track Loop signatures identify actual material changes. Updating
   one layer releases/refills only that track, preserving unaffected scheduled
   sources. Derived instrument projection horizon does not count as a material
   edit. Common-cycle position normalizes modulo the new cycle. Explicit seeks,
   BPM changes and Arrangement retain their established full-reset path. That
   reset now cancels old click lookahead before scheduling replacement windows;
   dedicated seek/tempo unit cases cover cancellation.
10. Loop layer/take confirmation uses asynchronous native HTML dialogs. Waiting
    for a musician's decision no longer blocks the 150 ms lookahead scheduler.
    Guards recheck after approval. Original track/shared PCM/Arrangement copies
    and structural history ownership remain protected.
11. Mobile Mastering selects one original full-width device instead of a clipped
    horizontal chain. Device selection persists through parameter rerenders.
    The processing chain precedes long analysis readouts; real EQ/FFT/DSP remain.
    All workspaces share shell, controls, spacing and semantic state styling.

### Actual visual inspection and iteration

Before captures: `qa043/before/`, 13 populated states, desktop/phone pairs and
performance landscapes. Captures were opened, not just generated. Findings:
stacked navigation/header, truncated desktop track names, large idle Loop cards,
long Recording instructions above Record, narrow Piano patterns in mostly empty
surfaces, processing above Save and clipped mobile Master devices.

Development and after captures were opened repeatedly. The first redesign
revealed a nested Sample grid constraining the waveform, an inherited 150 px
Loop gain flex basis making cards tall, a BPM input clipping 120 to 12, and a
concatenated Master device label. Those were corrected. A later rotation review
found Fit pattern retaining desktop width; its observed geometry is now updated
when the musical viewport changes. Take review lost its disclosure after every
value edit; stable take IDs now restore its open state.

Reference principles: Ableton's timeline/device hierarchy and economy, Loopy's
clear circular performance objects, Note/Koala's contextual mobile musical tasks,
and the owner's Cubasis/Logic mixer density. Original EggHeadStudio artwork and
semantics are retained. Official manual links are in DESIGN_SYSTEM.md.

The full active/finalizing/error/recovery visual matrix is **not** claimed from
these populated screenshots. Phone workflow still has long contextual editors;
full device interaction and lifecycle acceptance remains below.

### Harness corrections

- UI transport visibility now checks the actual Loop primary control in Loop;
  global Play is deliberately hidden there. The visibility assertion remains.
- Loop deletion tests now approve/cancel actual async HTML confirmation and wait
  for dialog closure, preserving all ownership/history assertions. An initial
  immediate state read failed because approval resolves on the close event.
- Connected mobile tests explicitly open advanced placement/take editing and
  select each actual Master device before changing its visible control. Range
  keyboard editing replaces the former direct value mutation for multiband.
- Distinct-source dry acceptance waits for asynchronous 770 Hz assignment before
  navigation. That exposed and led to fixing the production stale-remount race.
- Transform fixture initially tried editor controls from performance launch;
  those are distinct supported surfaces. Later acceptance uses the Arrangement
  clip's actual Enter-to-edit path. Failed development artifacts are retained.

### Remaining requirements and acceptance boundary

Ordinary executable QA-04 work remains: all-control owner/transition/Undo/reload
mapping; every object's complete lifecycle under active/finalizing/recovery and
stale-dialog conditions; every device parameter/EQ type and all gestures across
contexts/viewports; all A-G production journeys and visual error states;
distinct-source isolation through every recovery/export/restore combination;
live continuity for every source/clear/take/Redo case; controlled retained-object,
listener/observer/audio-node profiling through creation/removal/project switches.
A navigation memory sample and partial DOM inventory do not close these gates.

Firefox and WebKit launch attempts report unavailable installed executables in
UI evidence. No physical iOS/Android, real microphone/headphone/speaker bleed,
screen reader or representative low/mid-range performance acceptance was run.
Those hardware/engine limits do not explain the unexecuted engineering above.

No new policy workaround was attempted. Previously restricted cleanup targets
listed in the historical QA-04.2 section were left untouched. Newly owned QA
runners close their own contexts/profiles. Baseline reconstruction stays in the
QA-04.3 evidence directory for reproducibility.

### Final measured results and command ledger

All final runtime gates below use **`3769ea62ac890b5705ee`** and critical fixture revision
`dfd44de097b128a61ba91efb25c69881dd7953e1eb4f9e36921548bf4b3a65cb`. Their latest explicit exit codes are in
`qa043/exit-codes.txt`; raw structured results are in `regression-results.json`.
Failed development iterations remain retained, clearly separate from `release-*`.

| Gate / actual command | Result | Exit |
| --- | --- | --- |
| `npm.cmd test` | **414/414**, baseline 407/407 | 0 |
| `node --test tests/loop-studio.test.js` | **25/25** | 0 |
| `npm.cmd run build`; `node scripts/verify-ui-build.mjs` | Two byte-identical builds, 93 assets / 103 files | 0 |
| `node scripts/run-built-qa.mjs <eight methods below>` | **8/8** built-app audio, storage, transport and interruption methods | 0 |
| Connected runner `closure` | Four source families; transfer, history, reload/EHS restore and ownership | 0 |
| Connected runner `dry` | Loop/Recording dry capture plus **9** configurations, distinct backing/Loop/click | 0 |
| Connected runner `transport` | Twelve bars, 3/4-bar layers, Free phase, pause/resume, BPM, suspension/cleanup | 0 |
| Connected runner `backing` | Off/whole/range/repeat/selection/independent level/shared clock | 0 |
| Connected runner `tempo` | First Free loop auto playback, second layer joins, suggestion reject/accept | 0 |
| Connected runner `safety` | Emergency shortens pending finish; Cancel preserves previous takes | 0 |
| Connected runner `connected` | **22/22** phone production/export/clean-origin stages | 0 |
| Connected runner `offline` | Actual host stopped; shell, factory/user/mic audio, EHS and WAV | 0 |
| UI runner `qa043/release-ui` | **13** populated states; **48** size/workspace layouts, no overflow/missing transport; **0** automated axe violations | 0 |
| UI runner `qa043/release-transform` | Actual source PCM continuity, continuous click/BPM, responsive Fit, 8-workspace DOM inventory and forced-GC navigation sample | 0 |
| UI runner `qa043/release-lifecycle` | **32** four-source/eight-viewport mouse/touch lifecycle cases; reload and axe pass | 0 |
| `scripts/run-pwa-update-qa.mjs` | Standalone after other QA browsers closed; two clients, nine blockers, failure/Later/approved activation/cache/audio identity | 0 |

Connected commands run through:
`npm.cmd exec --yes --package=playwright -- node scripts/run-built-connected-qa.mjs <mode>`.
UI commands run through:
`npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs <phase>`.
PWA uses the same Playwright npm exec prefix. Connected/PWA/build-verification runs
set `EHS_QA_ARTIFACT_DIR=artifacts/qa04/qa043`. No acceptance bound was relaxed.

The eight built methods were `runAudioSampleLoopAcceptance`,
`runLoopInstrumentCaptureSmoke`, `runLoopDrumCaptureSmoke`,
`runLoopMicrophoneStorageRecoveryAcceptance`,
`runRecordingStudioFaultRecoveryAcceptance`,
`runLoopTransportPauseResumeAcceptance`, `runLoopCaptureInterruptionAcceptance`
and `runRecordingStudioInterruptionAcceptance`.

### Audio and actual interaction evidence

- **Live continuity:** 110,912 frames at 48 kHz, 10 ms window
  RMS **0.126398 to 0.128115**, **0** calls stopping the
  observed unchanged source. Actual engine cycle changed **24 to 6 seconds**
  (12 to 3 bars at 120 BPM). Observation spans 700 ms waiting for confirmation,
  removing the 4-bar layer, Undo and reordering the keeper. The test branches
  real production track input into the existing PCM worklet for observation;
  it does not replace playback DSP. This is one sustained-source case, not every
  source/removal/state combination.
- **Continuous click:** actual output PCM persists through microphone Finish.
  Observed beats are 0.500000 s apart at 120 BPM and 0.250000 s after 240 BPM.
  Pending click node counts after Stop and Off are **0**. Dedicated unit tests
  verify explicit seek/tempo reset cancellation and stale ended-callback safety.
- **Dry PCM:** mic remains **523.25 Hz**, amplitude about **0.18**. Separate
  Arrangement **660 Hz**, Loop **770 Hz** and click **880/1320 Hz** are excluded.
  Worst measured leakage across base takes plus nine configurations is
  **-134.40 dB**, against unchanged **below -50 dB** requirement. Monitoring
  off/on/off branch PCM and input stream cleanup pass. Synthetic digital
  isolation does not certify physical acoustic bleed.
- **Project integrity:** current four-source reload and empty-origin EHS restore
  both have **max error 0 / RMS error 0**, identical source bytes and preserved
  Arrangement copies on individual Loop take removal. Thresholds remain max
  `1e-4` / RMS `1e-6`. Loop-only ordinary waveform/Arrangement/export isolation
  remains below its existing gates; WAV dither is treated by its existing RMS
  threshold. No tolerance was widened.
- **Phone workflow:** WAV and MP3 were actually downloaded and independently
  decoded at 48 kHz; recorded mic contribution remains measurable. Real FFT
  observed **996.09375 Hz** for the 1 kHz source. EQ, A/B, mastering devices,
  take editing, section duplication and clean-origin archive restore are actual
  UI actions. Repeated/restored render comparison is bit-identical.
- **Fit geometry:** after actual viewport changes, Piano world/scroller widths
  match at **368/368**, **822/822**, **1104/1104 px** for viewport widths
  390 / 844 / 1280. Time/pointer/velocity share the observed beat width.
- **PWA:** actual A `3769ea62ac890b5705ee` to isolated test B `acc0ec2f68bcceb90af6`.
  Installation failure and Later retain A; nine task blockers prevent reload;
  approved activation retains project/audio/take identities and cleans caches
  safely. These isolated test updates are not a deployment. `dist` retains A.

### Inventories, visual audit and performance limits

`control-state-inventory.json` contains **1123 rendered control instances**
from eight workspaces, including checked/pressed/disabled/visibility snapshots.
It is not a count of unique parameters. Individual authoritative owners and the
complete transition/history/reload matrix are explicitly **not yet traced**;
named verified interactions link to actual evidence. The 20-family
`object-lifecycle-inventory.json` likewise distinguishes partial verification,
protected buses/factory assets and untested preset/artwork/library cases.

`visual-inspection.json` records opened before/after desktop and phone images
for Arrangement, Sample, Recording, Piano, Drum, Loop, Master and Export.
Latest captures are `release-ui/`; the comparison gallery is
[visual-review.html](./artifacts/qa04/qa043/visual-review.html). The source-derived
performance key/pad screenshots and actual PCM checks are also retained.
Axe has zero reported violations in the executed contexts; that does not prove
complete keyboard, screen-reader, cognition or physical-touch accessibility.

Exploratory desktop comparison: archive-normalized starting HEAD build
`2841d36a9f76cca7b767` versus intermediate UI-equivalent build
`6b19258b194e32072130`: median switch **51.95 to 30.45 ms**,
long tasks **4 to 0**. 4/8/16-loop rAF medians were **16.7 ms**
in both; worst interval was 19.9 ms before / 17.4 ms after. These are exploratory
single-machine samples, without CPU throttling or physical hardware; other QA
contexts overlapped, so this is not an isolated causal performance benchmark.
The archived baseline uses the recorded starting HEAD and has a different hash
from the original checked-out baseline bytes; it is not claimed byte-identical
with initial `363796a2a45f1466003d`. Inputs/build logs are retained; extracted
baseline source/dist copies are Git-ignored.

Current forced-GC navigation sample: JS heap **5,990,176 to
6,292,116 bytes** after 30 real switches (**+301,940 bytes**).
Embedder heap and backing storage are recorded separately. This does not close
retained-object/listener/observer/audio-node profiling or prove absence of leaks.

**Next QA-04 work:** trace and exercise the remaining control owners/transitions
and all-object lifecycle states, then complete device/gesture/error/journey and
retained-object matrices listed above and in UI_UX_AUDIT_BACKLOG.md. Review this
concrete visual/audio candidate before QA-05. No automatic release action follows.




## QA-04.2 workflow and mandatory addendum — 2026-12-20

**B — QA-04 PARTIAL COMPLETION.** Loop lifecycle and presentation changes are
implemented, with additional dry-recording isolation and real mouse/touch
acceptance. The complete all-object, all-control and error-state matrices in the
two QA-04.2 instructions are not closed. No QA-05, commit, push or deployment.
The earlier continuation below remains historical evidence.

### Identity and scope

- Start: clean `ee6c1afddb8f0030d6c89ce9fd9a29a343b98b29`; no AGENTS.md found.
- Original built baseline: `15d61d1eded0d7b9074a`.
- Deployment independently fetched using `Invoke-RestMethod` on the public
  `version.json`: `58c68b8c46b8e40e2f8f`. It differs from the original local build;
  owner screenshots are not automatically regressions in the local candidate.
- Current source build: **`363796a2a45f1466003d`**, 89 versioned assets.
- Evidence: `artifacts/qa04/workflow-final/`. Earlier runs used intermediate
  candidates `b036409a8d99f1724d7f` and `505943c70f8de1302f32`; read each artifact's
  embedded identity. Final verification results are recorded below after the run.
- Windows/Node/Edge, disposable origins/profiles, synthetic microphone only.
  Firefox/WebKit availability errors are retained in UI evidence. No physical
  phone, real microphone, screen reader or representative hardware acceptance.
- Current observed runtime: Node 24.20.0, Edge 159.0.4402.72. Automatic approval
  review rejected cleanup of the resolved, explicitly checked disposable build
  directory with **"blocked by policy"**. No workaround was attempted. Residue:
  `C:\Users\mfi0alta\AppData\Local\Temp\ehs-qa042-candidate-G41P02` (99 built
  application files, no ordinary browser data). Its UI processes have closed.
  The three earlier restricted directories described in the historical section
  were not touched. Repository `dist` contains the same final application build.

### Confirmed findings and implementation

1. The actual populated baseline had no visible Loop layer removal action.
   `loop-layer-actions.js` now supplies a named native modal via a visible **⋯**
   on each layer. It exposes track settings, earlier/later, Clear and Remove.
   Escape/backdrop/Cancel dismiss; focus returns to the trigger where retained.
2. Clear removes only Loop clips and exclusively referenced Loop patterns.
   Remove additionally removes membership. Project tracks, ordinary Arrangement
   clips, backing selections, transferred copies and shared audio assets remain.
   Named confirmation is cancellable. Structural shared history restores exact
   material/membership/order; visible Undo edit/Redo edit use that history.
3. Layer/take destructive actions and layer creation recheck capture, finalizing
   and pending recovery guards. Committed take removal now checkpoints structural
   history. A pattern referenced by Arrangement is isolated before deleting its
   Loop take notes; the shared Arrangement pattern is left unchanged.
4. One Add layer disclosure replaces four permanent add buttons. Desktop uses a
   responsive multi-card performance grid with larger real source rings; small
   phones use a compact two-part card header. The existing waveform/event and
   phase calculation paths remain. Timing/click settings are in one disclosure.
5. Overdub now reads **Overdub: On** or **Replace take**, updates `aria-pressed`
   and its accessible explanation from `track.loopOverdub`, and no longer adds a
   persistent duplicate status explanation. Unrecordable Audio Sample cards no
   longer show the ineffective Overdub toggle. Stateful buttons with existing
   semantic pressed state share restrained active/inactive presentation; native
   checkboxes retain checked state. This is not completion of the full inventory.
6. Microphone and instrument cards derive waiting/recording presentation from
   actual capture state. Waiting is amber; recording is red; finalizing/recovery
   remain named. A screenshot caught a stale amber idle ring; selectors now
   require active capture. The existing named safety dock and capture engine remain.
7. Recording click now offers Off, Count-in only, During recording and level.
   Optional fields are validated on project import. Defaults preserve old projects.
   Off cancels scheduled nodes immediately; Free capture schedules to its existing
   16-bar limit. Naturally ended click nodes disconnect. Continuous click during
   ordinary Loop playback remains **unimplemented**; the UI labels this truthfully.
8. Both permanent design rules are added to IDEA.md and relevant guides. They
   are requirements, not blanket certification of current object/control coverage.

### Microphone integrity investigation

The inspected production route is:

```text
getUserMedia (EC/NS/AGC false)
  → MediaStreamSource → RecordingCapture AudioWorklet → saved raw PCM
                      → input analyser
                      → monitor gain (initially 0) → output
metronome oscillators → output
Arrangement / other Loop layers → existing AudioEngine → output
```

No output/backing/click node is connected to the recording worklet input. No
capture routing was changed without evidence of digital contamination. The
production dry test decodes saved IndexedDB assets and measures their time-domain
RMS/peak and frequency components. Input is 523.25 Hz; excluded signals are
660/880/1320 Hz. Existing output observation separately confirms audible click;
monitor branches are measured off/on/off. Tests run through production capture,
not an offline imitation of its input graph.

Intermediate build `505943c70f8de1302f32` passed original Fixed/Free/Recording
Studio plus eight added configurations: mic only; count-in only; recording
click; Loop playback; Arrangement backing; all sources monitoring off; all
sources monitoring on; synced Free replacement. All measured 523.25 Hz, input
amplitude about 0.18, peak 0.180000007; worst excluded component about −149.81 dB
relative to mic (required < −50 dB). Monitoring off/on/off was 0 / ~0.127 / 0 RMS.
All input streams ended. Full raw values and frame counts are in `dry.log` and
`qa03-dry-capture.json`. Final candidate rerun is recorded in final verification.

These are synthetic digital measurements. They neither reproduce nor rule out
speaker-to-microphone acoustic bleed on the owner's hardware. Concise headphone
guidance is visible in mic setup; no automatic speech processing was enabled.
The extended fixture uses 660 Hz for both backing and the other audio Loop, so
the combined test does not distinguish those two contributors independently.
The complete distinguishable-source interruption/recovery/export matrix remains
open; existing separate recovery/export regressions do not close that new matrix.

### Lifecycle inventory and acceptance boundaries

“Existing” identifies source affordances, not newly executed exhaustive proof.
Factory assets, the permanent Master and required DSP stay protected.

| Object | Visible lifecycle entry | History/ownership and current acceptance |
| --- | --- | --- |
| Ordinary tracks | Arrangement **⋯** / track editor | Existing structural history; prior 24-case evidence retained; held voices/full current matrix open |
| Audio/instrument clips | Timeline selection / Edit | Existing duplicate/delete/trim/history; full gesture matrix open |
| Patterns | Pattern settings / duplicate / clear | Existing clear/edit; complete independent pattern removal/discoverability audit open |
| Piano notes | Selection / Delete / Undo | Existing editor; precision, multi-selection and full device matrix open |
| Drum steps | Step toggle / Clear pattern / Undo | Existing; full touch/velocity/history matrix open |
| Drum pads | Selected pad inspector / Remove Pad | Existing keep/delete referenced-notes dialog; held-note removal and bank matrix open |
| Pad sample assignment | Clear Sample / Reset Pad Settings | Existing; preserves source; held-voice acceptance open |
| Sampler assignment | Clear Sample / source settings | Existing; preserves source; held-note replacement acceptance open |
| Loop layer | Per-layer **⋯** / Clear / Remove / order | New stopped-transport four-source × eight-size UI matrix; shared structural Undo/Redo |
| Loop saved take | Source/timing/edit / Saved takes / Remove | Guarded, checkpointed; shared-pattern isolation added; full capture-state matrix open |
| Recording take | Review / edit / Delete Take | Existing source-retaining removal; full stale-action/recovery lifecycle audit open |
| User samples/folders | Browser contextual **⋯** | Existing rename/move/remove and factory protection; complete referenced-delete UI matrix open |
| Track/Sample/Master effects | Existing device header / bypass / remove / reset | Shared chain ownership retained; full parameter/context/preset matrix open |
| Mastering modules | Existing module controls | Permanent/optional distinction and every preset/order/reset combination need full acceptance |
| User presets | Existing save/load controls | Complete discoverable removal/reset inventory and UI acceptance open |
| Sidechain assignment | Existing source selector | Disconnect/reset and referenced-track deletion need complete current UI acceptance |
| Backing selection | Arrangement Backing / Off / track choices | Existing state retained when Loop layer removed; full state/history matrix open |
| Master range | Full song / range / Reset | Existing range/history foundation; browser reset Undo/Redo proof still open |
| Release artwork/metadata | Export editor | Full replace/remove/reset, ZIP, cancellation/failure/retry matrix open |

The new matrix performs native confirmation Cancel/accept, Clear, Remove,
Undo/Redo, protects ordinary clips/unrelated tracks and reloads exact metadata.
It also tests reorder Undo, explicit Overdub state, Escape/focus and axe checks.
All four sources at 320×740, 360×800, 390×844, 430×932, 768×1024, 844×390,
1280×900 and 1920×1080 passed on intermediate `505943c70f8de1302f32` (32 cases).
Small viewports use CDP touch with `elementFromPoint` hit checks; desktop uses
normal Playwright mouse clicks. It does **not** certify deletion during playback,
all capture/recovery states, EHS removal restoration, or physical touch behavior.

### Screenshots, references and performance

- Before: `workflow-final/before/loop-mobile.png` and `loop-desktop.png`, inspected.
- Intermediate: `lifecycle/`, `lifecycle-final/`; inspected mobile and desktop.
  These led to compact transport adjustments and the stale-ring fix.
- Final: `current-workspaces/` and `lifecycle-accepted/` (embedded final identity).
  Viewport captures supplement populated workspace captures; document overflow
  alone is not treated as interaction acceptance.
- Existing 4/8/16-layer benchmark evidence remains historical. This continuation
  has not completed controlled retained-memory profiling or representative-phone
  performance. No leak/no-leak or performance-improvement claim is made from raw
  heap figures. New menus have scoped DOM listeners and remove themselves on close;
  no new observer, timer or animation loop was introduced.

Official references accessed during this execution (principles, not copied assets):

| Reference | Principle inspected / disposition |
| --- | --- |
| [Loopy Pro manual](https://loopypro.com/manual/) | Loop-centric controls and actions; larger source-derived rings and per-layer actions |
| [Ableton Note manual](https://www.ableton.com/en/note/manual/) | Mobile instrument/clip workflow reference; no wholesale layout imitation |
| [Cubasis inspector](https://www.steinberg.help/r/cubasis/3.8/en/cubasis/topics/inspector_x.html) | Secondary track settings belong in context/inspector |
| [Ableton Live mixer](https://www.ableton.com/en/live-manual/12/the-mixer/) | Explicit track controls and contextual mixer access |
| [Logic Pro iPad metronome](https://support.apple.com/en-az/guide/logicpro-ipad/lpipb46f43b3/ipados) | Distinguish count-in/click and headphone guidance; continuous transport click remains open here |
| [FL Studio Mobile audio recording](https://ww2.image-line.com/fl-studio-learning/fl-studio-online-manual/html/plugins/FL%20Studio%20Mobile_Playlist.htm) | Input setup and headphone guidance |
| [Koala manual](https://manual.koalasampler.com/) | Sample/sequence/performance task separation; source screen/sequence documentation reviewed |
| [REAPER guide index](https://www.reaper.fm/userguide.php) | Index accessed; full guide/application audit not executed, no design claim attributed to it |
| [BandLab metronome](https://help.bandlab.com/hc/en-us/articles/115002960274-Using-the-Metronome) | Discoverable click settings/volume/count-in and acoustic bleed guidance |

### Exact remaining engineering and acceptance

1. Implement continuous metronome during ordinary Loop playback with the shared
   transport clock; verify Off cancels immediately and no click enters exports.
2. Complete stateful-control enumeration across every listed workspace. Verify
   authoritative on/off/disabled/armed/count-in/recording/finalizing/recovery
   states after keyboard/touch, navigation, Undo/Redo, EHS and preset changes.
   Shared CSS and the Overdub check alone do not satisfy that requirement.
3. Complete every inventory row above, including preset/pattern lifecycle gaps,
   capture-finalizing-recovery/stale-dialog guards, empty/existing-track layers,
   saved takes, full selected/all transfer, clean-origin EHS and offline removal.
4. Test and, where needed, preserve unaffected sustained playback and phase when
   removing/clearing a layer or changing the common cycle. The existing shared
   `save()`/`updatePlayback()` can reschedule sources; the stopped matrix does not
   prove gap-free continuity. Session Loop take history also needs combined
   structural-removal/Undo interaction acceptance.
5. Finish the distinguishable-input isolation matrix across Emergency Stop,
   Stop/Save, quota recovery, saved playback, transfer, EHS and WAV/MP3. Existing
   separate regressions and the new eight configurations are not its full closure.
6. Complete Arrangement clip/pinch/pan/tiny-grid/cross-track/device-resize
   gestures; Piano precision/multi-selection; Sample zoom/scrub/focus/rotation;
   held-note/pad source removal; all EQ bands/filter types/shared control fine
   adjustment/cancel/presets/live DSP; Master range reset browser Undo/Redo;
   artwork/metadata/quality/ZIP and export/project error/cancel/retry workflows.
7. Capture actual count-in, Recording, overdubbing, finalizing and buffered-recovery
   screenshots at desktop/phone/landscape, including the named safety dock and
   controls while scrolled. Run full production scenarios A–G through actual UI.
8. Controlled retained-memory/listener/audio-node profiling through repeated
   creation/removal/navigation/performance and 4/8/16-layer playback; investigate
   historical PWA concurrency timeout only with evidence. Physical/cross-engine,
   screen-reader and representative-device performance release gates remain.

### Final verification

All following final checks used application **363796a2a45f1466003d**. Browser fixtures
were frozen during execution. After the last presentation fixes, the complete
required audio/project regression was rerun; intermediate results remain intact.

| Final check | Result / evidence |
| --- | --- |
| Node | 407/407, including five new lifecycle/ownership tests; reviewed/node.log |
| Loop Node | 25/25, including count-in-only/Off/cancellation assertions |
| Changed JS syntax / diff whitespace | All checked files passed; diff exit 0 |
| Two production builds | Same 363796a2a45f1466003d, 89 assets |
| Independent deterministic outputs | 99 byte-identical files; reviewed/deterministic-build.json |
| Populated UI | 13 workspace states, 48 size/layout cases, no recorded failures |
| New layer lifecycle UI | 32/32 cases, 24 actual CDP touch + 8 mouse, exact cancel/remove/clear/Undo/Redo; lifecycle-accepted/evidence.json |
| Accessibility automation | 0 axe violations in checked populated/mobile scope; no screen-reader claim |
| Built production smoke/recovery | All five default methods passed; reviewed/built.log |
| Additional interruption methods | All three passed; reviewed/interruptions.log |
| Closure / transport / dry / backing / tempo / safety | All six exit 0 |
| Connected production | 22/22 stages; actual WAV/MP3 decode and empty-origin EHS restore |
| Restored rendered PCM | Max error 0, RMS error 0; original source hashes identical |
| Offline | Server stopped, mixed-source shell/audio/factory/EHS/WAV passed |
| Standalone PWA update | A 363796a2a45f1466003d to B f8b702d17206dcee6f92; two clients, nine blockers, failed-install/Later retention, approved activation and safe cache cleanup; takes/audio unchanged |

Content manifest SHA-256:
`57377ce4716e2441d74f23f1ad1ce8e0ef0e47efd70810f9da4264128408ab82`.
Critical browser fixture revision:
`5e9641e34a0405b66d7fc33fa6978c0e65d9f5df6d0430dea5cad7603b880a6e`.
Machine-readable aggregation: `artifacts/qa04/workflow-final/summary.json`.
Exit-code ledgers and raw logs are under `reviewed/`.

Final dry saved-PCM measurements (all required leakage < -50 dB and frequency
error within 8 Hz; no thresholds changed):

| Configuration | Frames | RMS | Frequency Hz | Worst excluded dB / mic |
| --- | ---: | ---: | ---: | ---: |
| Fixed baseline | 96000 | 0.127279 | 523.25 | -160.86 |
| Free baseline | 42752 | 0.125662 | 523.25 | -140.68 |
| Recording Studio | 81184 | 0.127279 | 523.25 | -151.01 |
| mic-only | 67200 | 0.125878 | 523.25 | -149.10 |
| count-in-only | 66688 | 0.127281 | 523.25 | -146.50 |
| recording-click | 72576 | 0.126204 | 523.25 | -157.90 |
| loop-playback | 96000 | 0.127279 | 523.25 | -160.85 |
| arrangement-backing | 96000 | 0.127279 | 523.25 | -160.68 |
| all-sources-monitor-off | 96000 | 0.127279 | 523.25 | -160.87 |
| all-sources-monitor-on | 70016 | 0.126168 | 523.25 | -151.07 |
| free-synced-replace | 96000 | 0.127279 | 523.25 | -160.88 |

Peak was 0.180000007 in every configuration. All reported frequencies were
523.25 Hz. The worst excluded component over all eleven measurements was
-140.68 dB relative to mic. Monitor off/on/off was
0 / approximately 0.127 / 0 RMS. These are digital synthetic results only.

Exact final commands (PowerShell; log redirection and exit-code capture are
recorded in the ledgers). The UI commands invoke the same runner as qa:ui with a
new phase to preserve historical artifacts instead of overwriting its default
`artifacts/qa04/after` output:

```powershell
$env:EHS_QA_ARTIFACT_DIR='artifacts/qa04/workflow-final/verified'
npm.cmd test
node --test tests/loop-studio.test.js
npm.cmd run build
npm.cmd run build
node scripts/verify-ui-build.mjs
# UI used the separately built byte-identical candidate while preliminary dist tests ran:
$env:EHS_UI_QA_DIST=(Get-Content artifacts/qa04/workflow-final/candidate-build.json -Raw -Encoding UTF8 | ConvertFrom-Json).output
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs workflow-final/current-workspaces
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs workflow-final/lifecycle-accepted
npm.cmd run qa:built
node scripts/run-built-qa.mjs runLoopCaptureInterruptionAcceptance runRecordingStudioInterruptionAcceptance runSyntheticMicrophoneLoopAcceptance
npm.cmd run qa:closure
npm.cmd run qa:transport
npm.cmd run qa:dry-capture
npm.cmd run qa:loop-backing
npm.cmd run qa:loop-tempo
npm.cmd run qa:loop-safety
npm.cmd run qa:connected
npm.cmd run qa:pwa-offline
# After every other browser runner closed:
npm.cmd run qa:pwa-update
git --no-pager diff --check
```

Syntax checks used `node --check` for app.js, loop-studio.js,
loop-studio-view.js, loop-layer-actions.js, project-state.js, the changed/new
browser and Node fixtures, and run-ui-qa.mjs. A minimal new unit fixture initially
omitted normal project loop/Master fields and failed deep equality; it was
completed without weakening production history or assertions. This attempt and
visual corrections are retained in `development-observations.json`.

All owned browser/server runners closed; a final process query found no owned
QA Node/Edge processes. The blocked disposable build cleanup noted above remains.
No automatic commit, push or deployment occurred.

Continuation: implement the exact open requirements above, extend
`tests/ui-loop-lifecycle-host.js` and the existing relevant workspace fixtures
with those missing interactions, then build and run with a fresh phase, e.g.:

```powershell
$env:EHS_UI_QA_DIST='dist'
$env:EHS_QA_ARTIFACT_DIR='artifacts/qa04/workflow-final/continuation'
npm.cmd run build
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs workflow-final/lifecycle-continuation
```

That command currently reruns only the implemented matrix; it cannot substitute
for adding the missing active-capture, playback, lifecycle and control cases.
The acceptance decision remains **B**, regardless of the passed regression.

---

## Historical: previous QA-04 completion continuation

## Completion continuation — 2026-12-20

**B — QA-04 PARTIAL COMPLETION.** The owner-reported mobile deletion defect is
corrected with substantial additional implementation and browser acceptance.
The exhaustive remaining gesture, all-workspace device/control and error-state
matrices have not all been executed. QA-05 has not started. No commit, push or
deployment was performed in this continuation.

### Current identity and evidence

- Start: clean `27cbb01ec2d3b47e0d5ad2692917060e3ed74cde`, the committed first
  QA-04 implementation. Independently rebuilt initial candidate
  `7906bf0be867c99d09ec` before changes.
- Independently fetched deployment: `1209a5a235a4499eb31d`. This is not a claim
  that any local candidate was deployed.
- Current production source: `15d61d1eded0d7b9074a`, 88 versioned assets.
- Current regression directory: `artifacts/qa04/completion/final/`.
  `artifacts/qa04/accepted/` remains the historical first QA-04 acceptance.
- Baseline reproduction: `artifacts/qa04/completion-before/`.
  Workspace captures: `artifacts/qa04/workspaces-current/`.
  Intermediate failures remain in `completion`, `completion-debug`,
  `completion-fixed`, `completion-third`, `completion-final` and their logs.
  Those names do not certify acceptance; always read the embedded build ID.
- All owned QA processes and the two interrupted runs' headless Edge processes
  are closed. Automatic approval review rejected temporary-directory cleanup
  twice with **"blocked by policy"**, including the safer explicit-path attempt.
  No further deletion workaround was attempted. Residue under
  `C:\Users\mfi0alta\AppData\Local\Temp\`:
  `ehs-qa04-baseline-a394a255-3c88-498c-822d-66ac0992ce62`,
  `ehs-qa04-ui-1J99Nf`, `ehs-qa04-ui-N9hIqm`.
  The former contains the clean archived baseline; the latter are disposable
  test profiles, not the owner's normal browser profile. These are not repo
  artifacts. The baseline-path pointer remains in the completion artifact folder.
- Windows, Node 24.20.0, Edge 159.0.4402.55; disposable origins/profiles only.
  Firefox/WebKit launch attempts and missing executable errors are recorded in
  UI evidence. Physical devices and screen readers were not tested.

### Owner-reported track deletion: reproduction and correction

The actual populated 390px Arrangement showed no visible deletion entry or track
menu. `workspace.css` hides `[data-remove]` on compact rows; other header actions
could be hidden with Mixer state while the phone hides the full Mixer. Merely
finding `deleteProjectTrack()` did not make deletion discoverable. The old app
handler also omitted a history checkpoint. Existing Arrangement history only
stored clips/patterns, so it could not recreate a removed track or undo ordering.

`src/track-actions.js` supplies a visible **...** button on every ordinary track
header. The named native modal exposes rename/color, selected-track Mixer,
effects, earlier/later, existing instrument New pattern, expansion and Delete.
Desktop right click and Shift+F10 use the same context. Touch long press cancels
on movement; its release click is consumed so it cannot activate a newly opened
menu action. Escape, Cancel and backdrop dismissal return focus. The permanent
Master has no track deletion action. No duplicate-track placeholder was added.

Both old removal buttons and the menu delegate to `removeArrangementTrack()`.
It resolves a stable ID, guards active/pending captures and buffered recovery,
names the track in confirmation, and takes one structural history checkpoint.
The existing removal helper retains library assets, removes track Loop/backing
references and clears sidechain source references, including the Master effect
chain. The existing AudioEngine synchronizer releases only removed-track sources.
Undo/Redo restores complete track state, order, patterns, effects, mixer,
Loop/backing and routing references. Ordinary clip history still preserves later
mixer edits. Master range reset now also has a restorable history snapshot.

Actual touch tests use browser hit testing and CDP touch input. They delete each
of four performed Audio/Sampler/Drum/microphone Loop-linked tracks with effects,
shared assets, backing selection and an enabled sidechain reference. They Cancel,
Delete, Undo, Redo and Undo again at 320/360/390/430px, 844x390 and desktop1280.
The populated deletion matrix passed on current candidate
`15d61d1eded0d7b9074a`: **24/24 cases** (four tracks at six viewport sizes), plus
empty-track deletion, all menu interactions, ordinary playback deletion, reload
and actual EHS download/import. Current evidence:
`artifacts/qa04/completion-reviewed/evidence.json`; compact combined ledger:
`artifacts/qa04/completion/final/ui-summary.json`. Restored source hashes and
rendered PCM agree exactly, maximum/RMS error **0/0**. Final-candidate menu
screenshots are `completion-reviewed/track-menu-{320,360,390,430,844,1280}.png`;
the corresponding `restored-*` images show the restored tracks.

Source locations: `src/app.js` (`removeArrangementTrack`, history handlers),
`src/arrangement.js` (`historySnapshot`, structural restore),
`src/project-state.js` (`deleteProjectTrack`), and `src/track-actions.js`.
The physical-device checklist now contains the complete track management flow.

### Workspace changes and discoverability

| Workspace | Continuation changes / available actions |
|---|---|
| Arrangement | Visible track context; Mute/Solo retained; secondary zoom, range/edit modes, Follow, Mixer and Devices grouped in View / tools; Samples toggles the existing browser; phone browser/device panels initially collapse. Existing selected-clip Move/Trim/Duplicate/Delete and Edit range commands remain. |
| Shell | Tempo no longer reopens on each render. A real 844px hit test found it covering Undo after deletion; corrected default/state synchronization. |
| Piano/Sampler | One compact pattern context; metadata/link state inside Pattern settings; Undo/Redo, touch mode, Grid and Show notes retained; extra note defaults, edit commands and zoom in Edit / zoom. Source, region, envelope and filter disclosures remain. |
| Drum/Step | Step Sequencer moved before pad setup; primary resolution and history retained; secondary velocity/duplicate/clear in Step editing; stable pad inspector and performance return remain. |
| Loop | Circular real waveform/event rings retained. Idle phase/status consolidated, level percentage redundant display removed, idle disabled stopping controls and microphone waveform collapsed. Actual playing state updates from transport. A named fixed safety dock invokes the original Finish/Emergency/Cancel/Retry/Recovery handlers while the layer scrolls away. No new clock, observer or animation loop. |
| Sample | Loaded-state Record/import disclosure; active capture remains expanded; repetitive per-stage Expand buttons removed in favor of coherent Focus editor. Existing resize observer and exact frame geometry retained. |
| Recording | Existing progressive backing/advanced/recovery presentation retained; interruption, permission, quota and recovery regressions reused. No capture architecture change. |
| Mastering | Input gain is the first compact element in the horizontal processing chain; all existing modules and graphical EQ remain. Live and cached-analysis labels retained. |
| Export/project | Full-song range reset now undoes/redoes its exact range. Existing actual WAV/MP3/EHS paths retained. No new artwork/release export claims. |
| PWA | Safety-confirmation timeout explicitly offers Retry update / Dismiss and explains that open tabs did not respond in time. Deadlines, all-client blockers and worker protocol unchanged. |

Existing secondary actions remain in their selected-object/context surfaces:
clip deletion in selected clip actions; patterns through clip/pattern context;
sample/folder operations in the library context; effect remove/reorder in device
headers; pad removal in the selected inspector; saved takes in layer settings;
project replacement in Project; export cancellation beside progress; recovery
beside capture; Done in expanded/performance editors. This inventory is not a
claim that every listed error or gesture path has been re-executed.

### Actual device/control inventory

From current `EFFECT_CONTROLS`, track renderers and Sample effect picker:

| Device | Available contexts and controls |
|---|---|
| Parametric EQ | Track/Master bus/Sample, plus six-band mastering EQ; real response/FFT, bands, cuts, type/frequency/gain/Q/enabled and bypass. |
| Compressor | Track/Master bus/Sample; threshold, ratio, attack, release, knee, makeup. Track routing also provides the existing sidechain disclosure. |
| Delay | Track/Master bus/Sample; time, feedback, wet; track tempo sync/division. |
| Reverb | Track/Master bus/Sample; decay, pre-delay, wet. |
| Saturation | Track/Master bus/Sample; drive and wet. Mastering has its existing harmonic module. |
| Utility | Track/Master bus/Sample; gain, pan, stereo width. Mastering has stereo imaging. |
| Limiter | Track/Master bus/Sample; ceiling. Mastering retains fixed final limiter with lookahead/release. |
| Mastering additional | Input gain, multiband crossovers/compression, output gain, module order/presets/A-B/analysis. |

The continuation's seven-track-device browser inventory passed add, bypass,
fold/unfold, reorder by stable ID and remove. Six scalar devices also passed
numeric minimum/maximum synchronization and keyboard adjustment. EQ graph
presence was checked; this does not certify every band's mouse/touch interaction
in every context. Existing connected regression supplies audible EQ/FFT evidence.

### Current regression results and commands

Current build `15d61d1eded0d7b9074a`:

- Node **402/402**, focused Loop **25/25**, changed JavaScript syntax and
  `git diff --check` pass. Three added history regressions cover structural
  deletion/routing restoration, ordering versus ordinary clip history, and
  exact Master range-reset Undo/Redo.
- Two current production builds plus two temporary deterministic builds agree:
  **88 assets / 98 files**; every-file manifest SHA-256
  `160b8a9c9a0ba08c60096aa128eaefd6155142e53da7d723547e2be9d9a9591f`.
- Closure, twelve-bar transport, dry capture, backing, first-Free tempo and
  pending-Finish safety all pass. Six-mode exit ledger:
  `completion/final/critical-execution.log`. Source/restored PCM maximum/RMS
  **0/0**; unchanged limits **1e-4 / 1e-6**. Measured deterministic transport
  error up to `3.56e-15` seconds, against unchanged `0.0001` seconds. Synthetic
  microphone measured 523.25 Hz; backing/click leakage below -140 dB in that run,
  against unchanged below -50 dB criterion. Physical audio was not tested.
- Current workspace audit: **13 populated states**, 26 desktop/mobile captures,
  two performance-landscape captures, **48 route/viewport layout checks**,
  zero recorded operation failures/overflow and zero reported axe violations.
  These 48 checks are layout checks, not 48 complete workflows. Sample waveform
  endpoints remain frames 0..48000 with viewport/canvas/end-marker 884/884/884px
  at desktop and 370/370/370px at phone width, zoom 1.
- Current completion audit: 24 track-deletion cases plus empty-track, menu,
  playback, reload/EHS, seven-device and performance tests; no failures.
  Piano one through four octave key counts, one-octave two-pointer audio,
  sustain/range-release/cancel, 32-pad bank mapping, two-pointer drum audio,
  cancellation and landscape exit pass. Peaks were 0.1234 / 0.0812; these peaks
  establish output, not independent certification of every pitch or velocity.
- Axe 4.14.1 also reports zero violations in the open track-dialog state.
  Automated results do not replace screen-reader or physical-device checks.
- Additional visible workflow evidence passed at 320px and desktop1280:
  `completion-capture-evidence/delete-menu-*` and `deleted-*` screenshots show
  actual menu/deletion; Undo restores the track. Those screenshots and the two
  `active-capture-scrolled-*` images were opened for visual inspection. At
  320x740 and 844x390 the dock was named for the armed microphone layer,
  Finish/Emergency/Cancel hit tests passed after scrolling away, and actual
  Cancel preserved earlier takes. This supplements the active-recording and
  Emergency Stop PCM regressions; it is not every recovery-state screenshot.
- Current five-method built acceptance and three additional interruption/
  synthetic-microphone methods pass (`built-execution.log`): permission denial,
  pending permission cancellation, orientation, background/context interruptions,
  quota/retry/recovery PCM, stream/handler cleanup and original-take preservation.
- Connected **22/22 production stages** pass on rerun: actual touch editing,
  recording/review, selected Mixer via the visible track menu, graphical EQ,
  real FFT at 996.09375 Hz, Master A/B/analysis, independently decoded WAV/MP3,
  and empty-origin EHS restore. Repeated/restored maximum/RMS PCM error **0/0**.
  The first attempt stopped because the fixture still searched for the Mixer
  launcher outside its new disclosure; it now opens the real track menu.
  No audio assertion changed. Both attempt logs remain in the final directory.
- Host-stopped offline shell, restored samples/project, Loop/Arrangement PCM,
  portable archive and decoded WAV subset pass (`offline.log`).
- Final PWA acceptance ran alone and **passed on its first current-candidate
  attempt**: actual builds A `15d61d1eded0d7b9074a` and B
  `1d3c4a027dbea7c85a1f`, two clients, failed installation retaining A, Later,
  nine unsafe-state/all-client blockers, safe approved activation, unchanged
  project/audio/take hashes, retained old assets and safe cache cleanup.
  `pwa-update.log` and `qa03-pwa-update.json` retain the actual protocol results.
  The historical concurrent timeout was not reproduced in this standalone run;
  its cause is still not isolated. Retry/Dismiss text was clarified without
  changing protocol or deadlines, but this pass does not certify every timeout
  notice interaction under imposed resource contention.

Critical/built/offline/current UI runs initially used fixture revision
`ed089247ff61d5544c3fac15807e5a74336f8245d2160ce9288d2b89a95e0cb1`.
The two-line connected navigation adaptation changes the critical fixture-list
hash to `477d54cc32088d0a3911cf78fab204fcc560f2ff20c5c5a4b5428f68519c42c2`;
connected rerun, additional visible capture evidence and final PWA use that hash.
All these runs use the same production build `15d61d1eded0d7b9074a`.
Extra screenshot fixture failures also exposed the composition helper's existing
temporary `window.confirm` override. The screenshot host now restores the native
confirmation before using it. The 24-case deletion acceptance already reloaded
the page before testing real confirmation, so those results did not bypass it.

The exact executed equivalents of `qa:ui` use distinct phase names to preserve
historical screenshots. Use disposable profiles as provided by these runners:

```powershell
$env:EHS_QA_ARTIFACT_DIR='artifacts/qa04/completion/final'
npm.cmd test
node --test tests/loop-studio.test.js
git --no-pager diff --check
npm.cmd run build
npm.cmd run build
node scripts/verify-ui-build.mjs
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs workspaces-current
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs completion-verified
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs completion-benchmark-current
npm.cmd exec --yes --package=playwright --package=axe-core -- node scripts/run-ui-qa.mjs completion-capture-evidence
npm.cmd run qa:built
node scripts/run-built-qa.mjs runLoopCaptureInterruptionAcceptance runRecordingStudioInterruptionAcceptance runSyntheticMicrophoneLoopAcceptance
npm.cmd run qa:closure
npm.cmd run qa:transport
npm.cmd run qa:dry-capture
npm.cmd run qa:loop-backing
npm.cmd run qa:loop-tempo
npm.cmd run qa:loop-safety
npm.cmd run qa:connected
npm.cmd run qa:pwa-offline
npm.cmd run qa:pwa-update
```

Run the PWA update acceptance independently. Never modify fixtures while a batch
is executing, weaken numerical bounds, clear owner storage, or overwrite the
historical QA-03/first QA-04 evidence.

### Measured UI performance

Raw data and method: `completion/final/performance-comparison.json`, plus
`completion-benchmark-{baseline,current}/evidence.json`. Separate desktop Edge
159 runs at **390x844**, no CPU throttling: three passes through six populated
workspaces, time from the actual workspace handler to two animation-frame
boundaries; 120 RAF intervals during real Loop playback at each layer count.
Long tasks use PerformanceObserver. Memory is usedJSHeapSize without forced GC.

The before build is a clean `git archive` of `27cbb01`, built in a verified
temporary directory: `a2ee5275b7796a8c8609`. Git-archive LF bytes produce a
different identity from the initial Windows working-tree `7906...`; it is the
same before-source revision, not a deployment claim. `EHS_UI_QA_DIST` selects
this isolated distribution; the existing QA server verifies its build identity.
Current timing build is `15d61d1eded0d7b9074a`.

| Measurement | Before | Current |
|---|---:|---:|
| 18 workspace switches, mean | 53.0 ms | 31.5 ms |
| Workspace switch p95 / max | 113.3 / 113.3 ms | 55.6 / 55.6 ms |
| Observed long tasks during switches | 2 (54, 59 ms) | 0 |
| 4-layer RAF mean / p95 | 16.62 / 16.90 ms | 16.58 / 16.90 ms |
| 8-layer RAF mean / p95 | 16.40 / 17.00 ms | 16.62 / 16.90 ms |
| 16-layer RAF mean / p95 / max | 16.47 / 16.90 / 17.20 ms | 16.51 / 16.90 / 33.40 ms |
| Heap samples after 4/8/16 layers | 25.2 / 14.9 / 19.2 MB | 70.7 / 86.8 / 28.8 MB |

These single-run observations are descriptive. Higher current heap samples
remain a profiling follow-up; uncontrolled GC and raw heap readings cannot
establish a leak or comparable retained memory. They are not hidden by reporting
only frame cadence. No physical-phone performance, audio-dropout certification,
controlled heap-retention, detailed waveform redraw/parameter latency, or complete
observer/listener inventory is claimed. No audio quality or numerical threshold
was reduced for these measurements.

Earlier intermediate performance failures were fixture defects: a synthetic
backing object omitted schema-required fields and was correctly rejected by
project recovery; the corrected setup omits that optional backing object.
Performance-note startup also required waiting for the actual running tap and
settled geometry. Failed logs remain available. No production recovery checks,
tap thresholds or update safety deadlines were weakened.

### Remaining mandatory QA-04 work

- Complete every Arrangement gesture on populated, nonzero-scroll phone and
  desktop timelines: especially all pinch origins/cancel, cross-track acceptance
  and rejection, tiny 1/32 and 1/64 trim boundaries and device-panel resizing.
- Complete Piano editing gestures/precision/multi-selection and performance
  source replacement/removal while held; all 32-pad bank/removal states.
- Exercise deletion guards with a stale/open track context during each pending
  capture/recovery state; navigation/capture guards are tested separately.
- Extend seven-device checks to every parameter, EQ band/filter, touch/fine
  adjustment/reset/cancel/preset and all Sample/Master contexts; module presets
  and order plus actual DSP differences throughout.
- Complete Sample zoom/scrub/focus/rotation and every processing error state;
  Recording permission/busy/error UI at every requested viewport.
- Complete artwork/metadata/quality/release ZIP, export cancellation/failure/retry
  and project replacement/missing-asset/error matrix. Do not equate WAV/MP3/EHS
  success with this full release matrix.
- Extend the passed scrolled/armed safety-dock hit tests to every finalizing and
  buffered-recovery state; continue keyboard/focus/reduced-motion/empty/busy/error
  accessibility. Complete browser UI acceptance of Master range-reset Undo/Redo.
- Keep PWA concurrent-timeout root cause open unless isolated by measurement.
  A safe standalone pass does not prove why the historical timeout occurred.
- Physical iOS/Android, installed PWA, screen readers, complete cross-engine and
  representative phone performance remain release gates. QA-05 requires review.

### Historical first QA-04 execution below

The following sections retain the previous candidate's evidence and decisions.
Their "final" paths/IDs refer to that earlier execution, not this continuation.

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


## QA-04.6 owner-reported regression addendum

The completed owner-audio candidate before deployment normalization was `2465c5180a9e77656085`. Public `23978a0aa97cd76b3076` reproduces the saved HEAD baseline, while the uncommitted QA-04.6 implementation remains local. The owner addendum makes capture defaults, overrides and microphone profiles visible, verifies actual Master waveform pixels and float WAV equivalence, adds actionable diagnostics/retry, and corrects a separately found near-boundary capture-arm race without loosening frame thresholds. The authoritative current scope/results and remaining B-decision gates are in [docs/QA046_REPORT.md](docs/QA046_REPORT.md), Owner-Reported Regression. The new serial ledger is `artifacts/qa04/qa046/owner-final5/commands.json`. No automatic publication or QA-05.
