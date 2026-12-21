# QA-04.6 - Intelligent music production and engineering closure

> Authorized owner-testing publication checkpoint: canonical runtime `7040025703752df39edb` (including the bundled favicon link). The owner authorized direct publication to `main` on 2026-12-21. Earlier unpublished-candidate statements and IDs below describe frozen prepublication reviews. See [deployment investigation](PAGES_DEPLOYMENT.md) for the Markdown normalization follow-up; final CI/public verification is recorded by the Pages workflow. Existing QA completion limits remain open.


## Latest continuation: Pages build determinism

The deployment/version investigation and corrected canonical build **`980e9dfdb7c6b08a8142`** are documented in [PAGES_DEPLOYMENT.md](./PAGES_DEPLOYMENT.md). Public QA-04.5 `23978...` and Windows `6830...` were reproduced from the same commit using different newline bytes; every historical public output file matches the independent LF build. The following owner-audio full regression remains evidence for **`2465...`**, not a relabelled full regression for the canonical rebuild. Runtime source inputs remain unchanged; new scoped continuation checks are recorded in the deployment report. Overall decision B and all previously open packages remain. No publication.

## Decision and identities

**B - QA-04 SUBSTANTIAL PARTIAL COMPLETION.** The final frozen-candidate run completed. Consult the final command ledger for the exact executed scope and separate WebKit capability limit. QA-04 is not closed. No commit, push, deployment or QA-05 execution is authorized by this report.

Starting HEAD: `39e98033e07451c38af17c2dd6dc4ef498ff088b` (clean). Starting runtime: `6830c97b46b0eed74675`. Baseline hashes and before screenshots are in `artifacts/qa04/qa046/`. Candidate identities, fixture freezes and commands must be read from the new final ledger, not inferred from HEAD while the worktree is dirty.

## Owner-Reported Regression - mandatory addendum (2026-12-21)

**Completed owner-audio candidate before deployment normalization: `2465c5180a9e77656085`.** The earlier final8 evidence below remains historical evidence for `e0f186ea84326ba602a2`; it must not be relabelled as evidence for this candidate. New full regression: `artifacts/qa04/qa046/owner-final5/commands.json`. Overall QA-04 decision remains B and the previously listed unfinished packages remain open.

### Version investigation

The public Pages `version.json`, HTML metadata, versioned app module, and a fresh isolated browser's loaded shell/active Service Worker all identify **`23978a0aa97cd76b3076`**. This matches the owner's screenshot prefix `23978a0aa9`. No waiting worker was observed in that fresh test. The owner's original browser worker state is inaccessible from this environment; it was not cleared or forcibly activated. The public HTTP evidence therefore establishes an older published application, and does **not** establish stale browser caching. The owner subsequently confirmed that the report concerned this older build and requested verification of the newest local implementation.

HEAD remains `39e98033e07451c38af17c2dd6dc4ef498ff088b`. All **103 public versioned runtime/asset files** returned HTTP 200 and matched HEAD **byte for byte**. Applying the existing build hash procedure to the canonical HEAD bytes and the observed asset order reproduced **`23978a0aa97cd76b3076` exactly**. The previously reproduced Windows QA-04.5 runtime `6830c97b46b0eed74675` uses that same HEAD with its recorded mixed line endings; its baseline reproduction is retained separately. Thus `23978...` versus `6830...` is a generated-input byte difference, not evidence of different application features or stale caching. The public application is the saved QA-04.5 baseline, while QA-04.6 source changes are uncommitted. The current source and versioned distribution must be compared using the addendum identity review rather than assuming HEAD identifies the running dirty worktree. No publication occurred. The hosted app therefore does not automatically acquire these local changes.

Evidence: [HTTP responses](../artifacts/qa04/qa046/owner-addendum/public-http.json), [loaded public browser and actual takes](../artifacts/qa04/qa046/owner-addendum/public-evidence.json), [identity comparison](../artifacts/qa04/qa046/owner-addendum/identity-review.json), [all 103 public assets](../artifacts/qa04/qa046/owner-addendum/public-runtime-audit.json), [exact public build reproduction](../artifacts/qa04/qa046/owner-addendum/public-build-reproduction.json).

### Master waveform: reproduction and latest-build verification

The exact visible workflow was exercised from New Project through Loop Studio, two microphone layers, real AudioWorklet PCM capture, Finish, Copy all layers to Arrangement, Arrangement before Play, Play, and Stop. The signal source was a synthetic browser MediaStream connected through the production microphone/capture/storage path; this does not certify a physical microphone. No project state injection substituted for these UI operations.

The reported unavailability did **not** reproduce in the clean public `23978...` test or the preceding local `e0f...` test: each automatically drew nontransparent waveform pixels before playback and retained a real waveform after Stop. Accordingly, the original screenshot's exception and exact root cause remain unconfirmed; neither a cache explanation nor a newly discovered audio-render fix is claimed. Existing QA-04.5/QA-04.6 rendering corrections are described in the historical report and MASTER_WAVEFORM.md. The owner has clarified that verification of the latest local candidate is now required.

The final exact two-microphone rerun on **`2465c5180a9e77656085`** succeeded through the actual New Project / Record / Finish / transfer UI. Master canvas pixels before Play / during Play / after Stop were **3,071 / 3,071 / 3,087**, with no JavaScript exceptions. HTML, loaded module and active Service Worker all matched that build. These are actual nontransparent drawn pixels from captured synthetic PCM, not a placeholder waveform. [Exact current two-microphone evidence](../artifacts/qa04/qa046/owner-addendum/final-two-mic-evidence.json), [before Play](../artifacts/qa04/qa046/owner-addendum/final-two-mic-master-before-play.png), [after Stop](../artifacts/qa04/qa046/owner-addendum/final-two-mic-master-stopped.png).

The authoritative pipeline remains `AudioEngine.render`: cloned committed Arrangement clips, source buffers, complete production graph, ordered/stateful effects and sidechain, Master bus and mastering/limiter, output PCM, real min/max peaks, then actual viewport canvas drawing. Loop-only clips and output clicks are excluded. Export selection changes draw emphasis, not full-song render length. Project identity, generation, source-buffer identity and committed musical/processing revision guard asynchronous replacement. Playback limits defer heavy work while retaining previous real peaks.

This addendum adds bounded session diagnostic history (last four failures), error events and a visible Diagnostics download next to Retry. Reports contain build/error/stack, project and render ownership, source availability/frame/rate and browser/canvas capabilities; no raw audio samples. Malformed saved diagnostic history is ignored safely. Diagnostic history also remains available in memory if sessionStorage is full or unavailable; storage failure is reported to the console. Large source descriptors are bounded and the report retains render generation and serialized revision length instead of copying the entire note/project revision. Retry and Diagnostics now occupy a shared visible viewport action group. The first implementation incorrectly reused the same absolute-position class for both buttons, causing pointer interception; actual UI fault acceptance found this and the layout was corrected before candidate regression.

A seven-track mixed-source production EHS restored through the actual UI drew **6,239** waveform pixels at 1280px. A deliberately injected renderer failure preserved those **6,239** existing pixels; a real pointer click on Retry restored **6,002** pixels in **2,804 ms**. The different recovered envelope follows the actual committed Master gain edit. Final stereo float WAV: **366,031 frames at 44.1 kHz**, sample maximum/RMS difference **0 / 0**, displayed 997-bin min/max envelope maximum difference **0**. Existing thresholds were preserved. These numbers concern the dedicated current-candidate fault/float review; the separate full production regression covers newly authored sources and playback continuity.

Evidence: [current fault/float results](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/master-float-review.json), [retained injected error](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/injected-diagnostics.json), [actual desktop waveform](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/master-ready-desktop.png), [actual phone-size waveform](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/master-ready-mobile.png), [injected failure with retained peaks](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/master-injected-failure.png), [successful visible Retry](../artifacts/qa04/qa046/owner-addendum/master-final-accepted/master-retry-recovered.png).

### Smart Loop discoverability: confirmed cause and correction

Confirmed cause: the production layer's `captureMode` selector was inside the closed contextual inspector; a new user initially saw no Smart control. The older public instrument UI also lacked the new QA-04.6 Smart instrument selector. This was a real discoverability limitation despite previous capture acceptance.

The current Loop workspace exposes **Capture mode - new layers: Free / Fixed / Smart** before adding a layer. Fixed exposes its bars; Smart exposes its compatible length family and Finish behavior. New microphone, Sampler and Drum Rack layers copy these defaults into the **existing** authoritative `layer.captureMode`, `layer.bars` and `layer.smartFamily`; there is no second capture engine or shadow recording state. Existing layers retain their saved choices. Each recording layer exposes its own override outside the inspector. Free is applicable to microphone capture; an instrument added under Free explicitly uses Fixed, with a visible explanation in the default panel. Smart instruments use the existing editable-event capture engine.

Microphone/Sampler/Drum Rack add actions are direct buttons. Imported samples/existing tracks remain under Other sources. A shared, named Microphone profile control is visible in the main toolbar, with the current profile also visible on each microphone tile. Profile choices read Studio / Raw, Smart microphone, and experimental Speaker. Boundary Auto Sync names bar alignment; Intelligent Audio Sync remains an explicitly experimental contextual internal rhythmic correction. Circular performance visualizations, existing semantic colors, original official icons, current recording/recovery handlers and the safety dock are preserved. Primary settings lock during active capture/recovery and cannot silently diverge from the session's authoritative settings. Adding a layer selects it, scrolls its actual Record action into view when necessary and focuses that existing control.

The first visual iteration made narrow tiles too tall. Opened screenshots prompted wider desktop tiles, a compact source toolbar and one-column mobile cards with the circle/status side by side and Record/Finish preceding settings. Before screenshots and intermediate failed acceptance are retained, not relabelled as the final design.

Reference review: [Loopy Pro manual](https://loopypro.com/manual/) (first loop, preset/free and clip overrides), [Ableton Live Session View](https://www.ableton.com/en/live-manual/12/session-view/) (immediate clip actions and persistent shared clock), [Ableton Note manual](https://www.ableton.com/en/note/manual/) (mobile capture and playable instruments), [Koala official help/manual entry](https://koalasampler.com/help/) and [Cubasis official overview](https://www.steinberg.net/cubasis/) (the overview required JavaScript and provided little inspectable detail). Workflow principles informed the original EggHeadStudio implementation; no proprietary artwork or exact layout was copied.

### Additional audio defect found during owner regression: late capture arming

The `owner-final2` run stopped at the transport gate after ten successful commands. A synchronized one-bar take contained **95,872 instead of 96,000 frames**, a 128-frame (2.667 ms at 48 kHz) shortfall. No tolerance was changed and that run is retained as a failure. The old Loop start calculation could select a bar boundary less than one render quantum away, leaving the capture-port start message insufficient scheduling time. The actual worklet with deliberately late arming reproduced the same 128-frame shortfall and actual first-frame offset in a deterministic test.

`planLoopCaptureStart` now guarantees at least 50 ms lead before microphone capture. Quantized modes select the next safe bar boundary; Free capture uses the same explicit lead while preserving its independent duration/phase. The calculation does not stretch, resample, synthesize or pad missing input. The processor reports requested and actual first captured frames; production capture results retain that observation. The unchanged Auto Sync exact-frame acceptance now additionally asserts equality of these two actual frame indices. The targeted twelve-bar browser transport test passed after the correction. In the new frozen run the same gate records **96,000 frames**, with **requested start 864,000 / actual first frame 864,000**; the unchanged musical/Free-period tolerances also pass. The fresh complete regression uses this stronger observation rather than weakening a frame threshold. This is a separate confirmed timing defect, not an asserted explanation for the owner's historical unavailable-waveform screenshot.

### Additional default-instrument probe: asynchronous sample assignment

The new global Smart-default probe also exercises first-time factory sample assignment before recording a new Sampler/Drum Rack. Its first attempt clicked Record before asynchronous assignment completed. The old assignment callback could then remount the layer and close the performance launcher during a capture. This race was corrected: source assignment owns a shared `audioPreparationJobs` entry, disables the affected instrument's Record control, guards the Record handler, preserves the exact project/track/layer owner and checks for active capture again before committing. A source load finishing after another take starts cannot remount that active take; its immutable loaded audio may remain cached. Project/layer replacement invalidates the old assignment. Jobs are released in `finally` and share the existing PWA preparation blocker.

The probe now observes the real Assign click synchronously to assert that Record is disabled, waits for the actual committed source and remount, then uses the visible inspector/piano/pads, native pointer performance and the safety dock. This is a separate, preserved failed attempt and a genuine product ownership correction; no audio tolerance was relaxed. The source loader does not introduce another capture-mode model.

The preceding `owner-final3` execution completed its production/audio/UI/PWA gates; its final Git check reported only a new blank line at the end of `src/production.css`. That one-byte formatting correction is documented in `stylesheet-eof-correction.json`. The subsequent assignment correction and this formatting cleanup belong to the current runtime candidate and its first `owner-final4` ledger. Its fixture failure is documented below; earlier build results are not silently relabelled.

The `owner-final4` built Drum Rack smoke then exposed a stale test reference: after awaited source assignment/remount it clicked Record on the detached old row. The new source-loading lock correctly left that old button disabled. The fixture now reacquires the connected current row, asserts its Record control is ready, and uses that control. The shared audit fixture similarly reacquires each current row after preceding asynchronous assignments. No product/audio threshold was weakened. This preserved failed gate and the subsequent eight-method diagnostic are separate from the final `owner-final5` complete run.

### Interruption diagnostic and retained uncertainty

An isolated post-assignment diagnostic on build `2465...` failed one unchanged nominal-tone check: a saved interrupted take measured 425 Hz instead of 440 Hz (limit +/-6 Hz). That attempt used a synthetic source in an independent AudioContext and did not retain the actual available input, so its original cause is **unconfirmed**. It is not attributed to either recorder corruption or source clock bridging without evidence.

The fixture now records an independent reference at the actual capture-input node and compares saved samples directly (maximum <=1e-7, RMS <=1e-8), in addition to the unchanged nominal-tone/RMS limits. The functional interruption test uses the production AudioContext for its synthetic source; a separately named cross-context diagnostic retains the independent source clock. Both passed in the retained three-method diagnostic, including four Loop interruption captures each with sample maximum/RMS differences **0 / 0**. Recording Studio interruption recovery also passed its existing checks. This stronger fixture does not retrospectively resolve the old unreferenced sample, certify physical input clocks, or weaken numerical acceptance.

Evidence: [retained anomaly measurement summary](../artifacts/qa04/qa046/owner-addendum/interruption-unreferenced-anomaly.json) (original raw stdout was not saved), [separate shared-clock and cross-context observations](../artifacts/qa04/qa046/owner-addendum/diagnostic-interruption-shared.json). Broader independent-clock and physical-input qualification remains open.

### Addendum acceptance status

A strict immediate post-Finish touch assertion at 320px found the existing remount status transient: newly mounted rows initially said Ready until the 60 ms meter poll. Current mounting initializes noncapturing row text from actual engine playback and saved material immediately; eight-size touch recording verifies the immediate previous-layer Playing state plus the running engine/context. The first new full regression was deliberately stopped after its successful production gate (`owner-final`, seven zero-exit commands) to finish new-layer focus and bounded diagnostic fallback before freezing a new candidate. The final current-build UI/matrix, complete regression command ledger and visual inspection record are complete and summarized below. Physical phones/microphones/speakers/Bluetooth and human listening/ergonomics remain separate. The original owner screenshot is not treated as a reproducible current-build failure, and the historical exception is not falsely marked root-caused. All pre-existing QA-04.6 open packages remain open; this addendum does not authorize QA-05 or publication.

### Final addendum execution on build `2465c5180a9e77656085`

The runtime and fixtures stayed frozen throughout `owner-final5`. All 30 gates ran: **29 zero exits**, with only the explicitly capability-limited Windows WebKit audio gate nonzero. Its native and prefixed OfflineAudioContext probes were unavailable; Firefox named tests passed. No thresholds were loosened. Five additional serial owner/Master/gallery commands passed after the main browser contexts closed.

| Check | Observed result |
| --- | --- |
| Node / focused Loop / built audio | **514/514**, **25/25**, all eight built methods passed. |
| Exact owner sequence | Two actual synthetic microphone captures, transfer, Arrangement before Play / Play / Stop; actual Master pixels **3,071 / 3,071 / 3,087**, no unavailable state. |
| Visible Smart default | One global Smart selection; microphone / microphone / Sampler / Drum Rack selected **1 / 2 / 4 / 1** without per-layer overrides. Both instruments retained original editable note events; actual Assign click disabled Record during loading. |
| Actual touch capture | Record / Finish at **320x740, 360x800, 390x844, 430x932, 768x1024, 844x390, 1280x900, 1920x1080**. Each selected 1 bar; prior layer immediately reported Playing with engine playing/context running. |
| Same-song production | 22 actual UI stages; seven tracks; **5,812,417-byte EHS** reopened in an empty origin, original/derived PCM and project settings verified. |
| Keeper during cycle growth | **1,156,224 frames at 48 kHz**, repeat maximum/RMS difference **0 / 0**, immediate source stops **0** while cycle grew 1 -> 2 -> 4. |
| Master injected failure / Retry | Existing **6,239** pixels retained; visible pointer Retry recovered **6,002** pixels in **2,804 ms** after actual Master gain change. Diagnostics carried the current build. |
| Float WAV / displayed envelope | Stereo **366,031 frames at 44.1 kHz**; sample maximum/RMS **0 / 0**; **997** min/max bins, maximum difference **0**. Both the restored compatibility song and fresh final-run song passed. |
| Committed playing Master change | Actual pointer/fine-arrow edit committed volume **0.8**; matching revision ready after **2,961.3 ms**, full render **2,312.6 ms**. Actual Audio Sample input PCM repeat maximum/RMS **0 / 0**, immediate source stops **0**; post-edit float WAV/envelope differences **0**. |
| Offline / PWA / formatting | Host-stopped offline production, two-client update safety including held processing work/unresponsive client, and final Git diff check passed. |
| Visual review | **55** current screenshots opened across owner, generic workspaces and dedicated Master checks; **51** gallery cases loaded all images with no gallery JavaScript exceptions. Official icons are checked against original baseline bytes during finalization. |

Evidence: [30-gate ledger](../artifacts/qa04/qa046/owner-final5/commands.json), [source/fixture freeze](../artifacts/qa04/qa046/owner-final5/source-fixture-freeze.json), [additional command ledger](../artifacts/qa04/qa046/owner-addendum/auxiliary-commands.json), [actual all-source/touch evidence](../artifacts/qa04/qa046/owner-addendum/final5-evidence.json), [committed playing change/PCM/float](../artifacts/qa04/qa046/owner-playing/master-float-review.json), [current screenshot inspection](../artifacts/qa04/qa046/owner-addendum/visual-inspection.json), [actual comparison gallery](../artifacts/qa04/qa046/owner-addendum/visual-review.html), [gallery load check](../artifacts/qa04/qa046/owner-addendum/gallery-check.json), [public version recheck](../artifacts/qa04/qa046/owner-addendum/public-final-http.json).

The all-source owner probe retained two generic resource-404 console messages without corresponding observed failing HTTP responses; its raw console is retained and no universal network-clean claim is made. Original owner-project audio was not supplied. Physical input, independent-clock qualification, human listening/ergonomics and the main report's general latency/warp/AEC/state/load packages remain open. **Decision B remains in force.** No commit, push, deployment, user storage reset, forced user-worker activation or QA-05 occurred. The root final8 measurements below remain historical.

## Five separate acceptance dimensions

| Dimension | Delivery boundary |
| --- | --- |
| Core production engineering | Substantial implementation; final regression and remaining ownership/interaction combinations are reported individually. Shared Loop/Sample latency compensation is unfinished. |
| Smart Loop | Microphone, Sampler and Drum Rack capture, original retention, bounded musical families, refit and independent duplicates implemented. All-source example has actual browser evidence; full order/boundary/max/overdub/offline matrices are not universally certified. |
| Intelligent Audio Sync | Actual rhythmic-only transient segmentation, synthetic PCM quality measurements and shared experimental UI. No general vocal/melodic/polyphonic warp claim. |
| Speaker/AEC | Browser AEC remains experimental. Local post-capture research FAILED important desired-signal/room/path cases and is disconnected from production. |
| Physical/human acceptance | Physical devices, round-trip latency, real speaker/music quality, OS installation and musician/listening acceptance remain mandatory and unexecuted in this desktop automation environment. |

## Implemented packages and source owners

- **C:** `recording-input.js`, `recording-processing*.js`, `recording-session.js`, `recording-studio.js`, active Sample Studio path in `app.js`. Shared device/profile controls, reversible -24/+24 dB digital gain, optional bounded true-peak-estimate normalization, Raw unity, original-first storage, processing Workers and recovery. Sample Studio now captures float PCM through the existing RecordingCapture AudioWorklet. Gain is post-capture and cannot change hardware gain.
- **A:** `smart-loop.js`, `loop-studio.js`, `loop-refit-view.js`, `app.js`. Smart editable instrument events with original timing, explicit seam splitting, family inference, overdub length preservation, Replace inference, original-event recovery and single-Replace refit with previews/history. Live continuous playback keeps absolute musical position during common-cycle growth. Audio Sample refit retains original source-frame regions.
- **E/F:** `audio.js`, `app.js`. Instrument admission uses the shared audio clock; old sources can continue until replacement's future boundary. Master overview performs bounded, coalesced real renders during eligible playback and explicitly defers heavier/critical-capture work. Empty/error/retry are distinct states. No stateful effect bypass or partial-history render was introduced.
- **B:** `rhythmic-sync.js`, shared timing Worker/job, `timing-correction-view.js`, SampleEditor source history. Real segment movement with exact target frames and channel coherence, original comparison, optional automatic Smart rhythmic processing, shared controls in all four applicable audio workspaces. Default-off experimental scope is visible.
- **G:** `loop-duplicate.js`, `track-duplicate.js`, existing history. Independent layer/take IDs and editable patterns, shared immutable PCM, one structural Undo operation. New nested original-event/processing metadata is copied safely in history.
- **D investigation:** `acoustic-cleanup.js` and reproducible acoustic measurement script. Delay alignment plus trained NLMS is research only. No local reference bus or production AEC is claimed.
- **H/I/J:** Original shared design grammar, responsive real-waveform processing dialogs, reachable Loop performance safety controls, portable user sample organization, protected factory import identity and the extended same-project production fixture. Existing regression/matrix harnesses are reused.

## Confirmed defects corrected in this batch

1. The legacy Arrangement Folder handler overwrote the new menu handler; Create Folder was unreachable through the ordinary button. The button now opens its actual menu.
2. Arming an instrument closed the only inspector containing its piano/pad launcher. Instrument recording keeps that launcher reachable.
3. Performance focus hid the Loop safety dock. The same Finish/Emergency/Cancel handlers now remain visible above focus with safe-area spacing.
4. Refit history omitted the layer descriptor, so Undo restored clips but retained the new period. Refit now checkpoints the complete structural owner; nested original-event/processing metadata is isolated from later edits.
5. Sample post-processing needed cancellation and owner checks after asynchronous work. A discarded/obsolete take cannot reappear when a Worker or original storage completes.
6. Importing an archive over an unloaded factory asset could replace protected identity/flags. Trusted versioned factory bytes are compared; conflicting/unverifiable imported data is remapped to a user ID.
7. Smart transport Stop now finalizes the editable take before stopping instead of discarding it; Fixed behavior remains unchanged.
8. The first absolute-clock candidate retained a previous session's absolute Free admission as a future start after Stop. The twelve-bar transport gate caught missing Free repeats. Playback now normalizes the recurring Free phase separately from one-time source admission, preserves persisted originals and tests a long-session reset explicitly.
9. Smart live common-cycle growth must not wrap away its absolute admission clock. Continuous live Loop playback retains absolute position; finite preview/render semantics remain bounded.

10. The full mobile production matrix found stacked sticky Sample workflow/preview rows intercepting waveform zoom at 844x390. Mobile rows now scroll normally; the global transport remains available. A fresh candidate and rerun verify the fix.

Failed development logs are retained. Fixture-only corrections (required track color, dynamically changing disclosure locators, detected piano octave and exact safety-dock selector) are not represented as runtime defects.

## DSP quality and limitations

Targets and fixture definitions were declared before measurement in `dsp-quality-targets.json`. They were not loosened after failure. The sync script covers 24 rhythmic tone-burst combinations (44.1/48 kHz, 80/120/180 BPM, 80/440/1000/8000 Hz) plus five unsupported-material cases. It measures actual onset thresholds, interpolated zero-crossing pitch, exact frames, stereo coherence, transient energy, aligned waveform error, peaks/boundaries, elapsed CPU time, GC-sensitive heap delta (not peak memory) and original hashes. The earlier nine-onset test reduced mean error from 27.7778 ms to 0.2222 ms. Final measurements belong to the final run's `sync/results.json`.

The processor copies transient segments at unity sample rate and trims decay tails or pads silence. Five-millisecond end fades affect transitions. It is not a universal stretch algorithm. Swing, manual anchor dragging, first-loop reference matching, natural vocals and long/polyphonic material remain open. Original PCM, zero strength and rejected material remain unchanged.

The acoustic prototype succeeded only under stable linear/trained synthetic conditions. Reverberation failed desired SNR; double-talk and changing delay failed suppression; a correlated desired signal was attenuated by roughly 59 dB. These failures prohibit enabling it as a production Speaker processor. Actual reference/desired/mixture/processed WAVs are retained for stable and changing-delay cases. Speaker recording still uses only actual supported browser AEC; neither original hardware-raw reconstruction nor universal backing removal is claimed.

## Exact remaining implementation and acceptance

| Area | Missing work / reason it remains open |
| --- | --- |
| A | Actual reverse source order and full 6/12-bar alternative production run; real near/exact/tie/max/held/sustain/cancel/emergency/BPM/pause permutations. Short overdub/Replace, visible Stop and a three-bar alternative have scoped actual UI coverage. Unit inference/event tests do not establish all UI/audio combinations. Refit supports one Replace take, not a joint multi-overdub stretch. Internal sync is a separate action rather than a Refit mode selector. |
| B | Material-specific melodic/vocal/polyphonic DSP, editable anchors, expressive/swing decisions, optional first-loop rhythmic reference and broad music listening. Current validated algorithm intentionally supports transient segments only. |
| C | Heuristic noise handling is conservative, not a general noise-floor estimator. Gain is after capture. Browser AEC remains profile-driven; a fully independent AEC toggle and physical microphone quality/feedback acceptance remain. |
| D | Robust reference-bus capture (backing/click/monitor exclusion), drift, changing/nonlinear rooms, reliable double-talk and desired-performance protection. Current failed prototype is unsuitable and must remain disconnected. |
| E | Peak extraction is still on the main thread. >16-track or >30-second playback renders defer truthfully. Complete add/remove/mute/solo/EQ/compression/navigation latency/PCM combinations and long/mobile workloads remain distinct from one passing background refresh. |
| F | Shared Loop/Sample measured/manual compensation and complete output-route invalidation. Existing Recording calibration is retained. Combined 4/8/16 capture + Smart/warp + EQ/scroll/navigation stress and exhaustive forced-GC ownership attribution are not established by scheduler simulation or UI frame-rate tests. |
| G/I | Remaining cells of the existing 21-control/29-object inventories: protected/busy/recovery/processing, held voice, stale dialog/project replacement, keyboard/wheel/reset/preset and lost-capture combinations. Existing focused tests and new duplicate/refit cases are specific evidence, not a universal matrix pass. The final8 immediate-remount status transient was subsequently corrected in the owner addendum: mounted noncapturing rows read the actual engine/material state immediately. The other control-state cells remain open. |
| H | Desktop/mobile screenshots and automated touch checks supplement, rather than replace, musician review of every workflow, physical portrait/landscape ergonomics and assistive technology. |
| Physical | No connected calibrated microphone/speaker/phone, Bluetooth route or physical OS installation is provided in this environment. No physical latency or acoustic-quality certification is inferred from generated browser streams. |

## Reproduction and publication

Use `npm.cmd test`, `npm.cmd run build` and `node scripts/verify-ui-build.mjs`. The serial QA046 driver is `scripts/run-qa046-final.mjs`; choose a fresh `EHS_QA046_RUN` label. It hashes runtime/fixtures, preserves failures, runs gates serially and stops on an unexpected failure. PWA update acceptance runs after other owned browser contexts close. Acoustic investigation command success means the investigation ran, not that AEC quality passed. Read QA046_LOCAL_REVIEW.md before any optional Git publication. Git paging is disabled in the documented commands.

The sample-first v1 roadmap remains in IDEA.md: future synths/instruments/libraries, advanced effects/automation/sidechain, groups/sends/returns, advanced warp/comping, MIDI/MIDI Learn/sustain/pitch/modulation, optional browser plugin architecture and optional local desktop VST bridge. None of those unrelated roadmap features is introduced here.

## Historical final8 candidate and executed acceptance

Starting runtime `6830c97b46b0eed74675` -> final runtime `e0f186ea84326ba602a2`. Final source/fixtures stayed frozen throughout the full `final8` run; its 30 gate executions share the same build. Earlier failures and fixture/runtime corrections remain in their original run directories. The final candidate includes the mobile Sample sticky-row fix; no prior-build pass substitutes for its final gate execution. No audio thresholds were weakened.

| Gate / observation | Actual result |
| --- | --- |
| Node / Loop / built audio | 510/510 Node, 25/25 focused Loop, eight built audio methods passed. |
| Same-song production | 22 actual UI stages; 7 tracks; 5,818,620-byte EHS. User-folder organization, sample edit/save, both instruments, Recording, Smart/overdub/Replace/transfers, sidechain/master, WAV/MP3 and empty-origin restoration passed. |
| Actual keeper during 1 -> 2 -> 4 cycle growth | 1,160,192 PCM frames at 48,000 Hz; repeat maximum/RMS difference 5.24343e-11/1.06342e-13; RMS 0.0178573; immediate source stops 0. |
| Original Master / float WAV | 366,031 frames, 44,100 Hz stereo; sample maximum/RMS 0/0; 997 envelope bins, maximum difference 0. |
| Committed playing Master change | Visible pointer plus ordinary fine arrow keys committed volume 0.8; matching revision ready after 2495.4 ms, actual full render 1678.4 ms, playback continued. Keeper maximum/RMS 0/0, zero immediate stops; post-edit float WAV/envelope differences 0. |
| Rhythmic DSP | 29 cases (24 supported + five rejected/unchanged); maximum onset 0.0226757 ms, pitch 0.00155651 cents; exact frames/original hashes; minimum transient energy ratio 0.9999875. |
| DSP preparation CPU | Maximum 69.226 ms in Node; not browser input latency. |
| Shared recording gain | Actual all-three-workspace +12 dB capture. Recording measured input peak/RMS 0.03903969/0.004086855; constant-gain output plan peak/RMS 0.1554198/0.01627006. Original retained; calibrated applied-PCM cases are in recording-level-results.json. |
| Actual twelve-bar transport | 17 Free events; maximum registered interval error 4.44089e-15 seconds. Scheduling timestamps are separate from PCM. |
| Actual live membership edits | 110,912 PCM frames at 48,000 Hz; minimum/maximum 10 ms RMS 0.1264898/0.1281629; zero source stops during remove/Undo/reorder and 12 -> 3-bar musical cycle change. |
| Offline / PWA | Fresh recording and new input/timing Workers plus editable Smart capture passed after the actual host stopped. Two-client update safety includes actual held analysis/warp/input jobs, Refit and storage, and a real JS-paused unresponsive client. R07/R09 prior accepted lineage is retained. |
| Browser scope | Desktop Edge full suite and Firefox named library/EQ cases. Installed Windows WebKit lacks native OfflineAudioContext (including prefixed probe); its audio gate is capability-limited, not passed. |
| Visual / touch | Eight viewport sizes across six main workspaces, complete existing production gesture matrix and actual desktop/mobile before/after image review. See visual-inspection.json and visual-review.html. |

The original main fixture ArrowLeft probe did not persist a Master-volume edit and is not used as that evidence. The separate final-candidate visible-fader fixture imports the exact final song archive, verifies its SHA-256, waits for the committed matching revision, captures actual PCM and exports float WAV. Native slider geometry initially landed at 0.82; precise ordinary arrow-key steps target 0.80 without changing audio thresholds. Failed diagnostic evidence is retained.

### Exact Smart capture observations

At 120 BPM and 48 kHz, actual capture frames are authoritative; UI-requested Finish durations are approximate.

| Source | Requested bars | Actual frames / bars | Selected bars | Original event count |
| --- | --- | --- | --- | --- |
| microphone | 1.13 | 110,592 / 1.152000 | 1 | Original PCM |
| microphone | 2.08 | 201,856 / 2.102667 | 2 | Original PCM |
| sampler | 3.15 | 302,592 / 3.152000 | 4 | 1 |
| drumRack | 1.04 | 101,504 / 1.057333 | 1 | 1 |

Alternative microphone Replace selected 3 bars from 3.129333 captured bars; internal sync applied: False. Uncertain alignment retains the boundary result and original timing. Original note pitch/velocity/pad/on/off data and chosen lengths are in smart-loop-results.json. Initial common phase metadata is zero; independent periods remain explicit. Held seams retrigger split notes and are not synthesis ties. Complex sustain/polyphony/order/max production acceptance remains open.

### Performance and retained-resource scope

| Measurement | Baseline | Candidate |
| --- | --- | --- |
| Workspace switch p95 / max (ms) | 43.1 / 43.1 | 54.4 / 54.4 |
| 4 playing layers: frame p95 / max (ms) | 16.8 / 17.0 | 16.9 / 17.7 |
| 8 playing layers: frame p95 / max (ms) | 16.9 / 18.7 | 17.0 / 17.7 |
| 16 playing layers: frame p95 / max (ms) | 16.9 / 18.0 | 17.0 / 17.5 |

Unforced usedJSHeapSize snapshots during 4/8/16 playing layers (baseline -> candidate): 4: 23.42 -> 62.15 MiB, 8: 20.86 -> 43.79 MiB, 16: 21.32 -> 62.27 MiB. These are GC-sensitive observations, not peak memory or proof of a leak. The single-run workspace-switch p95 increased; no global performance improvement is claimed.

Forced-GC remount heap used 9,941,080 -> 10,230,788 bytes over 5 measured batches; DOM nodes 7188, listeners 1138 and session-map counts remained stable in this fixture. Full audio/Worker/PCM retained-owner profiling remains open.

One unthrottled desktop Edge run per build, 120 animation frames per layer count, effects/sidechain preserved. This is not a statistical speedup claim, physical audio latency or simultaneous capture/processing stress acceptance. Baseline runtime bytes were matched against original recorded SHA-256 hashes, preserving historical mixed Windows line endings in an isolated temporary checkout. The original baseline is also reproduced from Git and baseline-line-endings.json alone in baseline-reproduction-check.json; no retained temporary build is required. performance-results.json records actual heaps, long tasks and forced-GC remount resources. These observations do not attribute every audio/Worker/PCM owner. Main fixture scheduler diagnostics are retained verbatim; no universal zero-starvation claim is made.

Main production diagnostics: 2742 scheduler windows, 2 starvation observations, maximum lateness 0.09 seconds. Registered scheduling timestamps and the actual keeper PCM are separate measurements; neither UI frame rate nor this finite window certifies universal zero missed notes.

### Acoustic prototype quality (not enabled)

Declared targets: steady ERLE >=12 dB, desired attenuation <=1 dB, desired SNR >=15 dB; originals unchanged. Delay-aligned, trained post-capture NLMS is research only.

| Synthetic path | ERLE (dB) | Desired gain (dB) | Desired SNR (dB) | All targets |
| --- | --- | --- | --- | --- |
| linear | 58.44 | 0.00 | 57.34 | True |
| filtered | 58.58 | 0.00 | 57.07 | True |
| reverberant | 12.59 | -0.02 | 10.79 | False |
| double-talk | -3.82 | 0.02 | -4.92 | False |
| changing-delay | -2.41 | -0.04 | -3.51 | False |
| correlated-desired | -5.18 | -59.31 | 0.01 | False |

These failures prohibit exposing the prototype as a production Speaker processor. Digital routing isolation below -50 dB remains a separate passing requirement; it does not establish acoustic backing removal.

## Smallest coherent remaining development scope

1. Finish shared Loop/Sample measured/manual latency compensation and output-route invalidation, with actual onset comparisons.
2. Close named remaining Smart ordering/boundary/sustain/refit and 21-control/29-object state/owner cells, prioritizing project replacement, held voices, recovery and processing cancellation.
3. Run combined 4/8/16-layer capture + processing + EQ/scroll/navigation, full retained-resource attribution and long/mobile Master-refresh measurements. Preserve effects and all numerical limits.
4. Extend rhythmic DSP with material-specific quality evidence. Keep failed local AEC disconnected; robust reference-bus/room/double-talk processing is a separate advanced DSP scope.

## Owner-testing and release decision

The executed scope has no known unresolved critical audio/project/update-safety defect. This candidate is suitable for controlled local owner testing using backed-up projects and the documented supported/experimental boundaries. It is not release acceptance: QA-04 remains open. Shared latency and mandatory feature/interaction/resource requirements above prevent decision A. Experimental DSP does not conceal these ordinary engineering requirements.

Physical microphone/speaker/phone/Bluetooth/installation and human music-quality/ergonomics acceptance were not executed because this environment supplies desktop browser automation and generated input, without calibrated connected hardware or a listening panel. WebKit audio was attempted and is capability-limited for the stated native API reason. General vocal/polyphonic warping and robust AEC were not certified because their implementation/quality is incomplete, not because a synthetic pass was assumed to cover them. No QA-05 execution, commit, push or deployment occurred.

Exact review, local verification and optional Git publication commands are in [QA046_LOCAL_REVIEW.md](QA046_LOCAL_REVIEW.md). Complete commands, failures, source/build hashes, preserved lineage and specific remaining gates are in [the evidence directory](../artifacts/qa04/qa046/). The original/processed canonical WAVs and final portable song remain available; byte-identical repeated intermediates were pruned with a SHA-256/provenance index. No user source or recordings were removed.
