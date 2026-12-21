# EggHeadStudio DAW — Project Status

## Current QA-04.7 owner-testing checkpoint

Current authority: [QA047 report](docs/QA047_REPORT.md). Local owner-testing build **b166b7e2818e235e130b**, **573/573 Node tests**, actual Firefox/Edge Master pixels and zero-error stereo float-WAV comparisons. Confirmed missing offline-suspend, whole-path range dimming and legacy revision-cache omissions were corrected. Shared microphone route alignment and streamed peak Workers are implemented. **Overall B:** exact remaining engineering and physical/human gates remain; QA-05 has not started. The owner has authorized publication directly to main. Fresh local checks passed; CI and public artifact verification must establish deployment success. Earlier checkpoint sections below are historical.


> QA-04.6 Master waveform follow-up: `c349be11e738be78c6d7`. Automatic recovery, no timeline maintenance buttons, and no dependency on disabled mastering processors. [Details and validation](docs/MASTER_WAVEFORM.md). Earlier checkpoint notes below are historical.


> Authorized owner-testing publication checkpoint: canonical runtime `7040025703752df39edb` (including the bundled favicon link). The owner authorized direct publication to `main` on 2026-12-21. Earlier unpublished-candidate statements and IDs below describe frozen prepublication reviews. See [deployment investigation](docs/PAGES_DEPLOYMENT.md) for the Markdown normalization follow-up; final CI/public verification is recorded by the Pages workflow. Existing QA completion limits remain open.


## Pages deployment identity continuation (2026-12-21)

Canonical local runtime `980e9dfdb7c6b08a8142` remains unpublished. The public QA-04.5/Windows identifier discrepancy was traced to newline bytes, with all 113 public historical outputs matching the independent LF build. The corrected build and proposed cross-platform/artifact/public verification gates are documented in [docs/PAGES_DEPLOYMENT.md](docs/PAGES_DEPLOYMENT.md). Runtime audio/source and user-data/PWA activation safeguards remain unchanged; previous full acceptance keeps its original build label, new checks are scoped separately, and QA-04 remains B. No commit, push, deployment or QA-05.

## Completed QA-04.6 owner-audio candidate (historical)

Completed owner-audio build: `2465c5180a9e77656085`; HEAD remains `39e98033e07451c38af17c2dd6dc4ef498ff088b`. Public build `23978a0aa97cd76b3076` reproduces canonical HEAD bytes; the earlier Windows `6830...` baseline used the same saved source with different line-ending bytes. The uncommitted QA-04.6 implementation is local.

Visible Loop capture defaults/overrides, microphone-profile discovery, new-layer Record focus, immediate playback-state initialization, real Master pixels and Retry/diagnostic recovery are implemented. Regression also found/fixed insufficient capture-port lead near a bar boundary; exact-frame acceptance gained actual-first-frame equality. Read the Owner-Reported Regression section of [QA046 report](docs/QA046_REPORT.md) and its `owner-final5` ledger for final executed scope. QA-04 remains B with its documented physical and engineering gates open. No automatic publication or QA-05.


## Historical final8 checkpoint - QA-04.6 - 2026-12-21

**B - substantial partial completion**, candidate `e0f186ea84326ba602a2` with scoped final regression completed, starting runtime `6830c97b46b0eed74675` from clean HEAD `39e98033e07451c38af17c2dd6dc4ef498ff088b`.

Current authority: [QA046 report](./docs/QA046_REPORT.md), [execution ledger](./artifacts/qa04/qa046/execution-ledger.json), [final commands](./artifacts/qa04/qa046/final-command-ledger.json) and [remaining gates](./artifacts/qa04/qa046/remaining-release-gates.json). Smart instruments/refit, shared reversible input processing, Sample PCM capture, actual rhythmic-only correction, Loop duplication and bounded playing Master refresh are implemented. The integrated UI-authored song now covers organization through Smart/sidechain/export/clean EHS restore in a tested Edge scope.

Local AEC research is not production-enabled. Complete musical/material/interaction/resource combinations, shared latency and physical/human acceptance remain open. No automatic QA-05, commit, push or deployment. Older checkpoints below are historical and do not reopen QA-04.5 R07/R09 accepted subcases.

## Prior QA-04.5 checkpoint (historical)

**B — QA-04 SUBSTANTIAL PARTIAL COMPLETION.** Runtime build
`6830c97b46b0eed74675`, from clean HEAD
`85ddd28e6d4e66fe5897dd5a3bd5060df6f5793d`; source changes remain uncommitted.

Delivered subpackages: scheduler starvation continuity; identity-safe grouped
history and track duplicate; actual Master waveform retained during invalidation;
shared browser recording profiles and calibrated Raw PCM; microphone Smart Loop
with separate original/derived assets and portable restoration; cancellable
experimental timing analysis. No complete A–J package is fully certified.

Current authority: [QA-04.5 report](./docs/QA045_REPORT.md),
[execution ledger](./artifacts/qa04/qa045/execution-ledger.json) and
[remaining gates](./artifacts/qa04/qa045/remaining-release-gates.json).
Next work: shared gain/device/latency; Smart instruments/reprocessing and boundary
PCM; complete lifecycle/continuity/invalidation/resource matrices; one UI-authored
all-studio composition; validated warp/AEC before production claims.
QA-05 has not started; physical/human gates remain separate. No publication.

The QA-04.4 and earlier sections below preserve historical checkpoint details.

Last status update: 2026-12-20

## Current checkpoint - QA-04.4

Candidate `2e0f0f5d3c7308f2cf56`; **B - QA-04 partial completion**. Ordinary
engineering remains, including coherent parameter/take-edit history, track
duplication and the full integration/production matrix. Read the report for the
exact final regression, browser capability and physical/human release gates.

Continuation starts from clean `46353d688246c93b1361f487fd7e0dea9f569d63`.
The current work includes resource ownership and capture disposal, guarded async
track/take removal, preset lifecycle, range precision/history/focus, phone Mixer
and command-menu access, Recording safety/recovery presentation and expanded
actual browser/audio/resource acceptance. Source changes remain uncommitted.

The authoritative [QA-04 report](./QA-04_REPORT.md) gives the final candidate,
command results, exact scope and acceptance decision. Evidence:
`artifacts/qa04/qa044/`. Permanent UI rules: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).
The [device checklist](./QA-05_DEVICE_ACCEPTANCE.md) prepares owner-led QA-05.
QA-05, commit, push and deployment have not been initiated.

## QA-04.3 checkpoint (historical)

QA-04.3 starts from clean `295e2248e8c7a671bd352dee1df49ca02d754a4f`.
Substantial structural changes span the shared shell, Arrangement, Sample,
Recording, Piano/Drum, Loop, Mastering and Export presentation. Continuous Loop
click and incremental live Loop scheduling are implemented. The authoritative
[QA-04 report](./QA-04_REPORT.md) records the current candidate, numerical audio
checks, actual screenshot inspection, regression and exact remaining scope.
The permanent identity specification is [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).
Evidence belongs under `artifacts/qa04/qa043/`. Earlier checkpoint identities
below are historical, not the current build. QA-05 remains subject to owner review.

**QA-04 is implemented in part, decision B.** The owner authorized the
professional UI/UX overhaul after the accepted QA-03 checkpoint. Substantive
changes cover shell, Arrangement/Mixer presentation, Sample/Recording studios,
Sampler/Piano, Drum/Step/performance, circular Loop UI and Export scope.

The single [QA-04 report](./QA-04_REPORT.md) records current candidate identity,
actual screenshots/interactions, numerical regression and exact remaining work.
The [UI/UX backlog](./UI_UX_AUDIT_BACKLOG.md) is actionable continuation within
QA-04. QA-05 has not started. Physical-device, comprehensive cross-browser,
accessibility and representative performance acceptance remain release gates.

Current continuation started clean at HEAD
`27cbb01ec2d3b47e0d5ad2692917060e3ed74cde`, the committed first QA-04 changes.
It corrects the owner-reported hidden mobile track deletion path, structural
Undo/Redo, Tempo reopening over Undo, and phone editor density. The report is
the authority for the latest candidate and current executed acceptance.

Historical first QA-04 start: clean HEAD f3c524cee59589b31f79389425bf28114ee6acbe. Accepted QA-03 baseline:
c6a58c625656da29f1b9, 86 assets, 398 Node tests. Independently fetched deployment:
fe5d0123dd4d1024ba92 at that execution; this continuation fetched
`1209a5a235a4499eb31d`. Current continuation changes remain uncommitted; no push/deploy.
See [QA-03](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md) for historical acceptance.

## Development

- Continue the open QA-04 packages and verify their actual production controls.
- Roadmap: QA-04 - QA-05 Integrated Release Acceptance - REL-01 Commercial
  Readiness - v1.0 Stable - v1.x advanced instruments/effects/automation/MIDI/plugins.

## Historical pre-QA baselines

Last full pre-QA baseline (Batch 005B.5F.5) reported:

- 344/344 Node tests passed.
- Source/build Arrangement interaction checks and seven layout-only viewport
  checks passed within the reported scope.
- Connected Sample/Recording/Mastering/Export workflows, clean-origin connected
  `.EHS` acceptance, comprehensive PWA/browser acceptance and physical-device
  input remained incomplete.

The QA-01.1 continuation reports 347/347 Node tests passing, syntax checks for
changed JavaScript modules, clean diff hygiene, and two deterministic builds
with matching version `d58e08a9349dc059e707` and 68 assets. Source and built
Chromium checks cover targeted Arrangement gestures and mobile usability fixes
at 390x844; these do not close the connected-workflow, actual PWA update or
physical-device gates.

QA-01.2 preserves that baseline and reports **354/354 Node tests**, 147 syntax
checks, diff hygiene and two matching builds **4dfe931160a404bdb167**, 79 assets.
Source/built Chromium evidence now includes non-silent Sampler/Drum audio,
recording/recovery, Sample save with original integrity, measured Master FFT/
limiter/render, non-silent WAV/MP3 cancel/retry and clean-origin connected `.EHS`.
Actual local worker transitions and offline factory playback passed. Seven-size
functional EQ checks are not a full production/gesture matrix at every size.

These results do not establish physical iOS/Android, OS-installed PWA or full
cross-browser compatibility. QA-01.2 is incomplete pending its explicit
remaining acceptance gates, not marked physically resolved.

The latest QA-01.3 continuation reports **359/359 Node tests**, syntax checks
for seven changed JavaScript modules, clean diff hygiene and two deterministic
80-asset builds with matching version `b016c028fb6c25deb17f`. Source Chromium
checked Sample Library folder/ZIP workflows and a seven-size Master-row layout
matrix; source and built Chromium checked Master output peaks and the
first-Stop/second-Stop position behavior. Mobile Arrangement move/resize
acceptance was not completed, and no physical-device or clean-origin `.EHS`
round trip was performed in this continuation. See
[QA-01.3](./QA-01_3_REPORT.md).

## Upcoming Development

1. Owner review of the current QA-03 ledger and local diff.
2. QA-04: execute the [workspace UI/UX backlog](./UI_UX_AUDIT_BACKLOG.md) using
   populated desktop/mobile projects, inspected screenshots, real interactions
   and cross-workspace retesting.
3. QA-05: integrated release acceptance, including physical Safari/Android and
   installed-PWA tests, comprehensive browser/accessibility/performance checks.
4. REL-01: release/commercial readiness; then stable v1.0.
5. v1.x: the agreed advanced instruments, effects, automation, MIDI and plugins.

## Permanent Design Rules

- Professional Comic-Tech Lite.
- Ableton-inspired workflows.
- Shared controls and effects across workspaces.
- Real-time audio editing where technically possible.
- Desktop and mobile as equal production platforms.
- Preserve .ehs compatibility.
- No Session View.
- No mandatory backend.

## Source of Truth

Repository:
https://github.com/EggHeadStudio/EggHeadStudio-DAW

Production:
https://eggheadstudio.github.io/EggHeadStudio-DAW/

Current implementation details must be verified against the source code and latest development reports.

Update this document after each significant development milestone.
