# QA-03 Critical Acceptance Execution Ledger

Updated: 2026-12-19  
Repository: `EggHeadStudio_DAW`  
Decision: **B — Continue QA-03. Acceptance is not closed; do not start QA-04.**

## Build and regression identity

- User-confirmed deployment expectation: `515ce5148bbee7add281`. The deployment was not independently queried during this continuation.
- Current local candidate: `d33b5ae2058741fd54ff`, 84 versioned assets.
- The QA runner reports source revision `db816fdae9dff6d94e77c858facad91513880ecf`; this is the checked-out Git HEAD and does not include uncommitted changes.
- `npm.cmd test`: **390/390 passed** after this continuation.
- All built-browser executions used temporary isolated Edge profiles and confirmed loaded build identity plus fixture identity. No ordinary browser profile or existing user project was accessed.
- No commit, push or deployment was performed.

## Execution ledger

## Professional live-looping continuation (local, not release acceptance)

| Package | Result | Evidence and open criteria |
|---|---|---|
| F — Loop Studio workflow and UX | **PARTIAL** | Added responsive performance cards, circular sample/pattern views, phase and level feedback, shared transport, mic Free/Fixed modes, Auto Sync controls, focused piano/pad launch, overdub/replace choice, and individual/all-layer Arrangement copy. Unsynced Free audio repeats its actual captured duration; musical instrument layers remain scheduled against the continuing clock. Global Stop finalizes active mic PCM. `npm.cmd test`: 390/390. Full built QA suite: Audio Sample repeat/isolation/individual and all-layer transfer with one-step undo/redo; Sampler and Drum Rack live/offline pattern capture; microphone recovery; Recording Studio recovery. One populated four-source browser audit confirmed all four cards and a synthetic microphone take. The audit fixture still does not compose editable Sampler/Drum patterns in that same project or verify the full source transfer/isolation matrix. |
| G — Full Loop, Recording Studio, PWA and viewport acceptance | **PARTIAL** | Connected production/export/clean-origin archive round trip and Service Worker offline playback/WAV export passed on this candidate. Loop viewport overflow checks passed at 320x740, 360x800, 390x844, 430x932, 768x1024, 1280x900 and 844x390. Still open: real two-build/two-client waiting-worker transition and blockers, a composed four-source project transfer/isolation acceptance, remaining transport transitions and physical-device behavior. Current audit screenshots contain a completion toast during capture. |

Current local candidate build from the professional Loop continuation: `d33b5ae2058741fd54ff`, 84 assets. This ID supersedes the earlier candidate only for this worktree; it does not verify or replace the user-provided deployment expectation.

| Package | Result | Evidence and open criteria |
|---|---|---|
| A — Built browser acceptance | **PASS for the listed automation subset** | `node scripts/run-built-qa.mjs` passed on build `d33b5ae2058741fd54ff`: Audio Sample loop/transfer/PCM; Sampler and Drum Rack editable capture/live/offline PCM; Loop microphone quota recovery/download/exactly-once retry/removal; delayed Recording Studio permission cancellation, real PCM before Stop, quota recovery, retry and cleanup. `runRecordingStudioInterruptionAcceptance` also passed separately. Synthetic input only. |
| B — Recording Studio interruption and dry capture | **PARTIAL** | Permission denial, orientation, navigation lock, unexpected input end, hidden-document finalization, AudioContext suspension, stream cleanup, cancellation, Stop & Save and PCM integrity passed the synthetic browser path. The earlier `337.27 Hz` zero-crossing estimate was a measurement artifact: period autocorrelation measured `521.74 Hz` with correlation `0.997` on the same saved PCM; later rerun measured `521.74 Hz` / `0.9971`. The acceptance now uses the periodicity estimate while retaining the ±8 Hz criterion. Physical microphone behavior and full backing/metronome isolation still need real-device/product acceptance. |
| C — Transport and audible timing transitions | **PARTIAL** | Actual built Loop UI confirmed pause held its position (`0.141` to `0.149 s`), resume advanced from it (`0.311 s`), live Master RMS `0.11307`, and Arrangement leakage RMS `0`. A confirmed defect was fixed in `src/app.js`: resuming Loop playback now starts from the saved playhead instead of zero. The deterministic ten-minute scheduler tests still pass. Stop/restart, seek, BPM edit, suspend/recover, count-in/metronome, independent 3-/4-bar live phase, mixing and no-duplicate/no-stuck voice matrix remain open. |
| D — Connected production, export, clean-origin restore | **PARTIAL** | Actual built UI workflow passed: generated stereo sample import/trim/EQ/gain/save; Drum Rack and Sampler editing; two-track Arrangement and section duplicate; synthetic Recording Studio capture/review/edit/activation; Mixer and Master EQ/A-B analysis; actual WAV and MP3 download/decode; `.EHS` download and file-input import on a separate clean origin. WAV: 48 kHz stereo, 398,401 frames, RMS `0.04348565`, peak `0.159791`; MP3: 48 kHz stereo, 399,986 decoded frames, RMS `0.04339966`, peak `0.159811`. Restored source asset hashes matched and offline render was sample-identical (`maxError=0`, `RMS error=0`); no browser errors. One mobile workspace picker unexpectedly remained open during the Master interaction; the test recorded this UI finding, closed it, and continued. This workflow did **not** create and transfer all four Loop source families, prove all-layer transfer/one-step undo, verify each isolation path, or check stable saved-take removal after reload. Those mandatory D criteria remain open. |
| E — Actual PWA update safety and offline | **PARTIAL** | On build `d33b5ae2058741fd54ff`, Service Worker version matched the loaded build. Same project/track/audio IDs survived offline reload; user audio restored from IndexedDB; offline Loop render RMS `0.10561`; WAV export decoded as 48 kHz stereo, 18.3 s, RMS `0.10561`, peak `0.24776`, non-silent and unclipped. The two-build/two-client waiting-worker transition and unsafe blockers (capture, recovery, unsaved edits, active playback/archive) remain unverified. |

## Exact next execution

1. Build a two-version, same-scope/two-client Service Worker fixture. Exercise Later, each unsafe Update Now blocker, safe approval, old-cache retention, project/audio/take identity and offline behavior.
2. Extend the connected four-source project fixture so its Sampler and Drum Rack cards contain played editable notes alongside Audio Sample and microphone PCM; verify all-layer transfer, isolation, undo/redo and reload.
3. Finish the remaining actual transport transitions: seek, stop/restart, BPM change, suspension/resume, count-in, independent phase and no-stuck/no-duplicate voice checks.
4. Run physical iOS/Android and installed-PWA recording/playback checks. Browser emulation and synthetic input do not satisfy these rows.
5. Re-run full QA after the remaining implementation and update this ledger. The existing deterministic scheduler threshold remains unchanged; browser timing tolerance must be reported separately.

## Boundaries

The expected remote deployment ID is user-provided and not independently verified. Synthetic desktop Edge tests do not establish physical-device, iOS/Android, or Firefox/Safari behavior. No release action occurred. QA-04 remains sequenced after the critical acceptance gates close.
