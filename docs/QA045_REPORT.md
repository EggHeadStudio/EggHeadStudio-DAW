# QA-04.5 engineering delivery — 2026-12-21

**B — QA-04 SUBSTANTIAL PARTIAL COMPLETION.** Meaningful production changes and
regression acceptance are delivered. No complete A–J package is certified against
every requirement in the request. The completed subpackages below are bounded by
their named evidence. Ordinary engineering remains; QA-05 has not started.
No commit, push or deployment was performed.

## Identity and evidence rules

Starting clean HEAD: `85ddd28e6d4e66fe5897dd5a3bd5060df6f5793d`.
Starting distribution: `2e0f0f5d3c7308f2cf56`.
Final runtime distribution: **`6830c97b46b0eed74675`**.
Two builds are byte-identical: 103 versioned assets / 113 files; manifest SHA-256
`183a28ad2d34a431bc36ba51eb9e8c8423d110704dd07ca325276566c18daf1e`.
No new third-party dependencies, native binaries or required remote services.
Existing vendored encoders and their licenses remain unchanged.

Evidence root: [qa045](../artifacts/qa04/qa045/).
Use [final command ledger](../artifacts/qa04/qa045/final-command-ledger.json),
[package results](../artifacts/qa04/qa045/package-results.json),
[remaining gates](../artifacts/qa04/qa045/remaining-release-gates.json) and
[source integrity](../artifacts/qa04/qa045/final-integrity.json).
The final acceptance consists of `final/` through transform,
`final-continuation/engineering`, `final-resume/` from journeys through engines,
and `final-pwa/` for PWA/diff,
on the same runtime.
The earlier engineering failure remains recorded: its remount test assumed no
shared history listeners. The corrected test separately requires one shared
capture handler and exactly one editor handler across 12 remounts, then no editor
handler in Arrangement. The journey fixture also now waits for viewport layout
and actually answers the existing landscape prompt with Continue Editing before
navigating. The PWA fault fixture was also corrected: lifecycle freezing allowed
service-worker messages and therefore did not establish an unresponsive client.
The repeated case observes Debugger.paused on the real second client before
requesting activation. These fixture corrections changed no runtime, safety
protocol or numeric threshold.
Raw failures and incomplete earlier batches remain; folder names are not verdicts.
Test source revisions are distinct from the runtime build ID.

## Implemented subpackages and root causes

| Package | Delivered and exercised | Scope still open |
| --- | --- | --- |
| A | Scheduler starvation preserves sounding/held sources; catch-up deduplicates original onsets, including legacy no-ID chords. Timing counters and capture resource release. | Actual onset/jitter/drift and 4/8/16 mixed workloads across all studios; shared device/route latency compensation. |
| B | Export-equivalent full-song render remains the source of stereo Master peaks. Coalesced invalidation, retained dimmed previous peaks, explicit Updating, revision/project guards and mounted status refresh. | Complete processing/invalidation/zoom/scroll matrix and large-song render latency. |
| C | Shared Raw / Smart browser options / experimental Speaker profiles across Recording, Loop and Sample capture; actual settings shown independently of requests. Nine calibrated worklet/float-WAV cases. | Software input gain, bounded normalization, unified device/latency UI, Sample PCM capture consolidation, vocal/percussion/noise/recovery matrix. |
| D | Session owner-scoped transactions for mixer, FX, mastering and Recording take edits; cancel restores object identities; EQ keyboard/wheel grouping; visible Recording/Mastering Undo/Redo. Track duplication with new musical IDs and shared immutable audio. | Full 21-control/29-object protected/stale/restore matrix; Audio/Drum/Loop-linked duplicate UI combinations and independent Loop layer/take duplication. |
| E | Microphone Smart Finish, nearest musical length, exact target frames, original plus derived assets, comparison/bypass, single-clock boundary admission and portable references. | Smart instruments, original-based correction/reprocessing, Smart-only cycle growth/wrap PCM, ternary/Free/overdub/transfer/recovery combinations. |
| F | Local cancellable Worker onset/grid analysis with explicit ambiguity, bounded input/time and update blocker. | Production transient-aware pitch-preserving warp, material/strength controls, quality fixtures and all-studio integration. |
| G | Optional browser AEC; independently requested NS/AGC; actual/unconfirmed settings and experimental wording. | Local reference AEC, alignment/drift/room/double-talk processing, synthetic ERLE and desired-signal integrity measurements. |
| H | Consistent existing EggHeadStudio tokens/components; contextual Smart/profile controls, shared history actions and waveform state. Actual desktop/mobile review. | Exhaustive parameter/input/state/multitouch contexts and human usability/accessibility. |
| I | Fresh recording after the actual host stops; expanded resource/remount tests; real unresponsive-client update case added. | Remaining R01–R06/R08, same-producer sample organization and complete single-project journey; see final PWA verdict. |
| J | Serial frozen-source regression, deterministic builds, four-source composition plus real 1/2/4/1 Smart captures and clean-origin asset restoration. | One UI-authored composition joining every required studio/operation, Smart offline and processing/update-blocker matrix; physical and human gates. |

The timing defect was a late timer wake calling the broad source-stop path.
Increasing the lookahead was unnecessary: the existing 25 ms timer / 150 ms
horizon remains. Already sounding sources now finish on the audio thread;
original-onset keys prevent repeated notes during overlap catch-up. This cannot
guarantee on-time new events during an arbitrarily long main-thread stall.
Native capture-discard dialogs and per-track Arrangement content rescheduling
still need distinct continuity closure.

The owner's total Master-waveform disappearance was not reproduced in the
four-source baseline: its real 18.3 s output rendered. A narrower confirmed defect
cleared peaks on edits and deferred replacement throughout playback, leaving a
blank row. The previous real waveform is now retained with an Updating state.
Obsolete jobs cannot overwrite another project/revision. A mounted status node
also replaced a stale detached-node reference. Full renders remain necessary for
stateful effects; no visual summation or decorative waveform was introduced.

Pointer cancellation originally replaced nested FX objects, leaving the mounted
EQ bound to an orphan. In-place restore now preserves those identities. Capture
cleanup now clears port callbacks, stream/node/analyser references and waiter
timers. Tests retain their own original resources to verify disposal, rather
than assuming production should retain disposed nodes.

## Audio measurements and limits

- Full Node: **482/482**; focused Loop: **25/25** (overlaps the full suite).
  Eight built audio acceptance functions passed. Existing thresholds remain
  max PCM `1e-4`, RMS `1e-6`, leakage `−50 dB`, scheduler simulation `0.0001 s`.
- Four-source EHS restore: maximum/RMS sample error **0/0**, 807030 frames,
  44100 Hz stereo, six asset hashes retained. These results belong to the
  deterministic fixture, not every possible production project.
- Supplemental actual Export Studio float WAV versus the completed Master render
  and displayed peak envelope: maximum/RMS PCM error **0/0**, envelope error **0**;
  410131 frames, 44100 Hz stereo, 1117 peak bins. This fixture restores the Smart
  archive at 240 BPM and removes only its four Smart-only tracks using the real
  track menus, retaining the original four Arrangement tracks. Its 9.3 s duration
  is distinct from the 120 BPM 18.3 s baseline. Desktop/phone ready-waveform
  screenshots are retained; all existing numerical thresholds were preserved.
- Dry-capture matrix: nine configurations / 48 bins; worst digital leakage
  **−134.40489052959524 dB** against the unchanged −50 dB threshold. Difference
  from an earlier run is not claimed as a DSP improvement.
- Actual browser starvation observation: 350 ms deliberate main-thread block;
  an AudioWorklet recorded 43200 frames at 48000 Hz from the sustained keeper
  track input, before FX. Ten-ms window RMS stayed **0.12642074–0.12813634**;
  immediate source stops **0**. Lifetime diagnostics: 958 windows, one starvation,
  maximum lateness **0.22066667 s**. This verifies that source's continuity;
  it does not measure final-Master onset jitter or physical latency.
- Deterministic transport onset error **0 s** at the `0.0001 s` limit.
  Browser scheduled timestamps use their separate 25 ms tolerance. Do not equate
  callback timestamps with measured PCM onsets.
- Raw calibration: 80/440/8000 Hz × amplitudes .005/.18/.98. Actual Float32 input
  samples and saved float WAV are identical, with **0 dB gain**. A new analytic
  reference initially differed by Float32 quantization; the corrected oracle is
  the available input PCM, with the original numerical bound retained. This
  establishes no digital attenuation in that path. The cause of the owner's
  quiet physical microphone is still unestablished; no blanket boost was added.
- Actual host-stopped offline Recording capture: **43168 frames / 48000 Hz**,
  RMS **0.12727997**, measured zero-crossing frequency **523.7213 Hz** for the
  523.25 Hz fixture (±8 Hz bound). Saved EHS embeds factory and captured assets;
  offline 18.3 s WAV export succeeded.

Exact fresh browser/PWA/interaction results are in
[final regression results](../artifacts/qa04/qa045/final-regression-results.json).
Resource profiles, endpoint/EQ signals and viewport observations retain their
raw evidence; bounded forced-GC tests are not a complete memory-leak proof.
Across the latest result for each of **26 gates**, 25 exited zero; only the
explicit WebKit capability gate exited 1. Supplemental float-WAV and gallery
checks passed. **32 changed/new JS/MJS files** passed `node --check`, and final
`git diff --check` passed. The 240 frozen input hashes and all 113 distribution
manifest entries remained unchanged after acceptance. No owned QA process remained.

Actual two-build PWA update passed (`6830c97b46b0eed74675` → isolated test build
`87b010e48fa976b1e7d1`), with two same-scope clients, nine active-task blockers,
failed installation/retry and Later. An observed JS-paused second client blocked
activation and produced visible timeout/Retry guidance after **4875 ms**. Old
cached assets stayed available; resuming the client allowed safe update; project,
three recorded-take identities/PCM hashes and Loop state survived. **R09 closes
for this tested case; R07 closes for the fresh host-stopped recording.** New
Smart/analysis/processing blocker combinations remain a distinct acceptance task.
The PWA test used isolated temporary distributions; the owner candidate stayed
`6830c97b46b0eed74675` and no deployed installation was updated.

Windows / Node 24.20.0 / Edge **159.0.4402.72** ran the main suite. Fresh Firefox
**162.0** passed its library/workspace and EQ audio subset without page errors;
this is not full Smart/microphone acceptance in Firefox. Installed Windows
WebKit **27.2** launched and loaded the final build but exposed no AudioContext,
OfflineAudioContext (including prefixed native variant) or AudioWorkletNode.
Its audio gate remains **capability-limited, exit 1**. The aggregate driver exit
therefore remains nonzero even when the other named gates pass. This is fresh
evidence, not a reused unavailable-browser message.

The actual mobile production journey includes a newly saved Recording take,
mastering and independently decoded WAV/MP3, followed by EHS restore. Its
separate eight-size gesture matrix covers 16 interactions per size. It does not
include all required Smart/Loop operations, so Journey 5 remains open. Recording
state acceptance covers idle, armed, permission pending, count-in, active,
finalizing, forced save failure/recovery and completion. Recovery WAV:
40352 frames / 48000 Hz, RMS 0.12729068, frequency 522.2046 Hz for the 523.25 Hz
fixture; retry and take removal/cancel/Undo also passed.

That journey's independently decoded 48 kHz stereo WAV measured RMS
0.04763776 / peak 0.16895580; MP3 measured RMS 0.04754392 / peak 0.16874687.
The recorded 523.25 Hz component measured 0.02772702 in WAV and 0.02756278 in MP3.
Decoded MP3 contains 399986 frames versus WAV's 398401: 1585 extra frames
(33.02 ms) of aggregate encoder/decoder delay and padding. No sample-identical
lossy claim or separate delay/padding split is made; full alignment/spectral
quality acceptance remains open. The same three-track EHS restored with 0/0 PCM
error and original asset hashes. These are separate from the four-source/Smart
composition and do not close the joined Journey 5.

Forced-GC engineering observations across batches 0–4 retained 6826 DOM nodes
and 1073 event listeners at every checkpoint. Used JS heap was 9781600 bytes at
baseline and 10070468 bytes at batch 4; this bounded observation is not zero-growth
proof for all resources. The complete stream/Worker/PCM/URL ownership matrix and
4/8/16 populated-project timing profiles remain unfinished ordinary engineering.

## Smart Loop and processing quality

Free retains exact available capture duration/pitch when unsynchronized; Fixed
retains its automatic boundary. Smart microphone capture ends on manual Finish.
It chooses the nearest absolute bar length, exact ties shorter. Binary lengths
are 1/2/4/8/16; alternative lengths are 1/3/6/12. Existing 16-bar / 96-second
capacity remains; 24 bars is not enabled. The original float asset is saved
before deriving an exact-length trim or explicit silence pad with 5 ms fades.
There is **no time warp** in this operation and internal playing errors remain.

Nine tempo/rate Node cases exercise required duration inference. Actual browser
captures at 240 BPM selected **1, 2, 4, 1 bars**, with target frames
**48000, 96000, 192000, 48000** at 48000 Hz. Finish action overhead explains the
recorded durations in the evidence; requested waits are not capture timestamps.
Admission now calculates position and deadline from one captured AudioContext
time and compares integer frames. A diagnosed two-clock-read case differed by
one 128-frame quantum; this is recorded in its own diagnosis.

The 4197279-byte [Smart EHS](../artifacts/qa04/qa045/final/intelligence/smart-production.ehs)
restored on a clean origin with **all 14 original/derived asset hashes identical**.
The existing Length selector is not a certified original-based reprocessing UI.
Smart-only cycle expansion and every wrap are not certified by the mixed fixture.

Analyze timing is an **experimental analysis**, not an accepted sync engine:
5 ms channel-max RMS positive flux, refractory peak selection and grid proximity
using project BPM. A tone returned one candidate / 0% proximity and retained its
original timing. No warp quality, pitch accuracy or processing improvement is
claimed. The existing Sample Studio synchronous Hann/correlation overlap-add
stretch was source-audited, not promoted as a newly validated algorithm.

Speaker Recording requests browser AEC only. Browser preprocessing happens before
the available PCM and cannot supply an app-owned dry original. No bundled local
reference AEC was implemented; synthetic acoustic simulations were **not run**
because there is no such production processor to evaluate. There are no ERLE,
double-talk or music-quality claims. See the dedicated technical documents.

## Visual review and owner testing

[Visual gallery](../artifacts/qa04/qa045/visual-review.html) pairs actual baseline
and candidate screenshots; [inspection record](../artifacts/qa04/qa045/visual-inspection.json)
records observations and file hashes. The broad UI capture includes an early
Master Rendering state; ready-state supplemental captures distinguish this from
missing output. Full-page mobile stitches include a fixed navigation bar at its
capture position. No proprietary artwork/layout was copied; official logo and
icons are unchanged. Existing semantic colors, device shells, native controls
and circular performance surfaces remain coherent across studios.
There are **39 actual image inspection records**, including the prior-turn
workspace reviews, and **54 gallery cases** checked for successful image loading.
Loading a gallery image is not counted as human visual inspection.

**Suitable for controlled owner testing using copies/test projects on the tested
Edge path.** Save portable backups before evaluation. Experimental timing analysis
and browser Speaker processing have the limits above. This is not a deployment
recommendation or broad professional-audio certification. No unresolved critical
integrity defect was established in the named passing cases; incomplete ordinary
requirements are explicitly retained rather than called complete.

Physical iPhone/Android/Windows PWA, actual microphones/headphones/speakers,
device-route changes, low/mid-tier performance and human hearing/vision/keyboard/
screen-reader acceptance remain owner-led. Emulated touch and Windows WebKit do
not establish iPhone Safari acceptance. QA-05 was not started.

Unexecuted ordinary acceptance is listed per package above and in the remaining
gate ledger: the corresponding implementations or full combination fixtures
were not completed in this batch. In particular warp/AEC quality cannot be
measured against a processor that was not implemented, and separate passing songs
cannot certify the requested single connected composition. These are not browser
or hardware excuses. Physical/human measurements were not run because no such
devices, acoustic rig or human assessment were available in this execution.

## Exact next engineering work

1. Finish shared input gain/device/latency and reversible bounded normalization;
   consolidate Sample capture PCM, then measure percussion/vocal/noise and all
   recovery/export paths without changing Raw unity behavior.
2. Finish Smart instrument capture and correction/reprocessing from original.
   Record Smart-only 1→2→4→1 growth and actual boundary PCM, ternary/Free combinations,
   overdub/replace/history and selected/all transfers, including offline.
3. Implement and measure a channel-coherent transient-aware warp before offering
   production synchronization; only then validate quality/strength/material and
   safe-boundary switching. Keep ambiguous input unchanged.
4. Close the remaining owner/control/protected-state matrix and independent
   Loop layer/take duplication; verify current identity after cancel/restore.
5. Extend actual event-onset/performance instrumentation to 4/8/16 mixed projects,
   route-change compensation and all continuity contexts; finish Master
   invalidation/update-latency cases against float WAV.
6. Join the required complete song in one actual UI project, including newly
   recorded vocal, sample organization/edit, Smart transfers, sidechain/master,
   WAV/MP3 and clean-origin EHS. Existing passing separate fixtures are not one
   continuous journey. Finish resource and new-task PWA blocker matrices.
7. Evaluate local reference AEC with documented license/provenance, synthetic
   room/drift/double-talk fixtures and human/device listening before claiming
   accepted speaker bleed reduction.

Local verification and reviewable Git publication commands are in
[QA045_LOCAL_REVIEW.md](./QA045_LOCAL_REVIEW.md). These are recommendations;
publication commands were not executed. Technical details:
[timing](./AUDIO_TIMING.md), [Master waveform](./MASTER_WAVEFORM.md),
[recording](./RECORDING_PROFILES.md), [Smart Loop](./SMART_LOOP.md),
[analysis/sync](./INTELLIGENT_AUDIO_SYNC.md), [AEC](./ACOUSTIC_ECHO_CANCELLATION.md).
The post-v1 roadmap remains in IDEA.md, including optional local plugin bridging;
native VST binaries are not loaded in the static browser application.
