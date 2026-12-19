# QA-03 Critical Acceptance Execution Ledger

Updated: 2026-12-19  
Repository: `EggHeadStudio_DAW`  
Decision: **B — Continue QA-03. Acceptance is not closed; do not start QA-04.**

## Build and regression identity

- User-confirmed deployment expectation: `515ce5148bbee7add281`. The deployment was not independently queried during this continuation.
- Local candidate: `74a050c46fc3d01df693`, 83 versioned assets. Two consecutive `npm.cmd run build` executions matched.
- Current source revision reported by the harness: `64b82a50960f0a2eedfbee13e2fbad0bfdba7590`.
- `npm.cmd test`: **388/388 passed**.
- All built-browser executions used temporary isolated Edge profiles and confirmed loaded build identity plus fixture identity. No ordinary browser profile or existing user project was accessed.
- No commit, push or deployment was performed.

## Execution ledger

| Package | Result | Evidence and open criteria |
|---|---|---|
| A — Built browser acceptance | **PARTIAL on final rerun** | The first four functions passed against the final candidate: Audio Sample Master/transfer PCM (`loopRmsFirst=0.11064047`, Arrangement leakage `0`); Sampler Master RMS `0.06244367`, offline RMS `0.04862089`, leakage `0`; Drum Rack live Master RMS `0.05811815`, rendered RMS `0.10716071`; Loop microphone quota recovery (`19,712` frames, RMS `0.12722662`, `440.75 Hz`), exactly-once retry and asset removal. The fifth `runRecordingStudioFaultRecoveryAcceptance` timed out while waiting for retry recovery to return to idle; UI status was “Buffered take not saved — retry or cancel”. It had passed in an earlier run, so final candidate A is not fully repeatable yet. The earlier baseline's five-function pass is retained as historical evidence, not used to erase this rerun failure. |
| B — Recording Studio interruption and dry capture | **PARTIAL / OPEN** | Navigation is disabled during capture and the active capture/stream/frames/take IDs remain intact; the old toast assertion was a harness assumption, corrected to inspect the disabled control and actual state. Permission denial, orientation, unexpected input end, hidden-document finalization, AudioContext suspension, stream cleanup and cancellation reached the PCM check. Three interruption takes measured `522.58`, `523.39`, and `527.34 Hz` with RMS about `0.127`. The Stop & Save take was non-silent (`RMS 0.10199`) but its zero-crossing estimate was `337.27 Hz` versus the synthetic `523.25 Hz`, failing the existing ±8 Hz criterion. Cause (capture contamination vs. measurement artifact) is unresolved. Dry backing/metronome isolation, remaining faults and ordinary take editing still need acceptance. |
| C — Transport and audible timing transitions | **PARTIAL** | Actual built Loop UI confirmed pause held its position (`0.141` to `0.149 s`), resume advanced from it (`0.311 s`), live Master RMS `0.11307`, and Arrangement leakage RMS `0`. A confirmed defect was fixed in `src/app.js`: resuming Loop playback now starts from the saved playhead instead of zero. The deterministic ten-minute scheduler tests still pass. Stop/restart, seek, BPM edit, suspend/recover, count-in/metronome, independent 3-/4-bar live phase, mixing and no-duplicate/no-stuck voice matrix remain open. |
| D — Connected production, export, clean-origin restore | **PARTIAL** | Actual built UI workflow passed: generated stereo sample import/trim/EQ/gain/save; Drum Rack and Sampler editing; two-track Arrangement and section duplicate; synthetic Recording Studio capture/review/edit/activation; Mixer and Master EQ/A-B analysis; actual WAV and MP3 download/decode; `.EHS` download and file-input import on a separate clean origin. WAV: 48 kHz stereo, 398,401 frames, RMS `0.04348565`, peak `0.159791`; MP3: 48 kHz stereo, 399,986 decoded frames, RMS `0.04339966`, peak `0.159811`. Restored source asset hashes matched and offline render was sample-identical (`maxError=0`, `RMS error=0`); no browser errors. One mobile workspace picker unexpectedly remained open during the Master interaction; the test recorded this UI finding, closed it, and continued. This workflow did **not** create and transfer all four Loop source families, prove all-layer transfer/one-step undo, verify each isolation path, or check stable saved-take removal after reload. Those mandatory D criteria remain open. |
| E — Actual PWA update safety and offline | **PARTIAL** | Actual Service Worker-controlled offline acceptance passed on the local candidate: active worker and loaded build both reported `74a050c46fc3d01df693`; same project and track/audio IDs survived reload while CDP network was offline; user audio restored from IndexedDB; offline Loop playback Master PCM RMS `0.11213075`; offline WAV decoded as 48 kHz stereo, 18.3 s, RMS `0.1056112`, peak `0.247761`, non-silent and unclipped. Offline shell, referenced asset, Loop render and WAV export were exercised. The required two-valid-build/two-client waiting-worker transition and blockers (capture, recovery, unsaved edits, active playback/archive) were not run. Arrangement offline playback and offline `.EHS` creation/reopen were not fully verified. |

## Exact next execution

1. Implement or reuse a local two-build, same-scope/two-client Service Worker browser fixture. Exercise Later, unsafe Update Now blockers, safe approval, retained older assets, project/audio/take identities and offline behavior. Entry point: extend `scripts/run-built-connected-qa.mjs` and `scripts/qa-acceptance-server.mjs`; current offline subset: `npm.cmd run qa:pwa-offline`.
2. Expand `npm.cmd run qa:transport` to cover the remaining C transitions and measured Master output; preserve the existing deterministic `0.0001 s` scheduler threshold and report browser timing tolerance separately.
3. Expand `npm.cmd run qa:connected` for the four Loop source families, complete transfer/isolation matrix, and persisted take identity/removal. Do not mark the current connected subset as full D.
4. Investigate B's Stop & Save PCM frequency discrepancy using aligned PCM/FFT inspection and separately verify backing/metronome exclusion. Do not relax the existing ±8 Hz check without evidence.
5. Re-run `runRecordingStudioFaultRecoveryAcceptance` once with diagnostics for the retry-state timeout, then rerun the final regression and update this ledger. Current direct command: `node scripts/run-built-qa.mjs runRecordingStudioFaultRecoveryAcceptance`.

## Boundaries

The expected remote deployment ID is user-provided and not independently verified. Synthetic desktop Edge tests do not establish physical-device, iOS/Android, or Firefox/Safari behavior. No release action occurred. QA-04 remains sequenced after the critical acceptance gates close.
