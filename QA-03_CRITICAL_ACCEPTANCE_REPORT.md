# QA-03 Critical Acceptance Closure

Updated: 2026-12-19  
Repository: `EggHeadStudio_DAW`  
Latest user-confirmed deployment: QA-03; deployed build ID not supplied. No deployment, commit, or push was performed.

## Decision

**B — Continue QA-03. Do not mark the critical acceptance gate closed or begin QA-04 yet.** The built browser harness is repaired and meaningful audio paths pass, but Recording Studio navigation during active capture remains unresolved, and Packages C–E have not been executed.

## Final candidate and regression

- Source revision: `dd6c08b18acd90c32d21084fa003786d89f8f73a`.
- Built candidate: `515ce5148bbee7add281`, 83 versioned assets.
- `npm.cmd test`: **388/388 passed**.
- `npm.cmd run build`, twice: same build ID and asset count.
- Built-browser runs use a fresh disposable Edge profile, serve `dist`, compare build and fixture identity, use bounded CDP operations, and clean up their owned browser process. No ordinary browser profile or stored user project was used.
- Latest built browser fixture revision used for the Recording Studio interruption attempt: `86c80741dbea97eabedfcb33bf4116c7b0112e860464c1b8a7192b738e984685`.

## Acceptance ledger

| Package | Result | Evidence / remaining work |
|---|---|---|
| A — Built browser acceptance | **PASS** | Correct versioned `dist` modules and fixture identity; five built audio acceptance functions passed, including Master PCM, Sampler, Drum Rack, Loop microphone quota recovery, and Recording Studio delayed-permission/quota recovery. Isolated Edge profiles were used. |
| B — Recording interruption and recovery | **PARTIAL / OPEN** | Loop Studio synthetic capture passed permission denial, orientation event, blocked navigation, Emergency Stop, unexpected track end, hidden-document finalization, and AudioContext suspension. Four saved takes decoded with expected non-silent ~440 Hz PCM; streams ended. Recording Studio permission-denial and its earlier delayed-permission/quota recovery pass. New interruption run **failed** at the navigation-blocker feedback assertion after synthetic capture began; it observed the stale permission-denied toast and timed out while status remained `RECORDING`. Root cause has not been established. Recording Studio track-end/hidden/suspend/cancel and active backing/metronome dry-capture isolation remain unverified. |
| C — Transport and audible timing transitions | **NOT TESTED** | Existing 388-test deterministic scheduler regression remains green, including the 0.0001 s simulation threshold and 3-/4-bar 12-bar cycle. The requested actual built-browser pause/resume, seek, BPM edit, suspension, count-in/metronome, mixing and live Master output matrix was not run. |
| D — Connected production, export, clean-origin restore | **NOT TESTED** | Actual UI sequence spanning all four Loop source families, Recording Studio, full Arrangement transfer, WAV/MP3 decode, portable `.EHS` restore in a fresh profile, source-asset hashes, and deterministic re-render was not run. Existing unit-level archive and audio integrity regressions remain green but do not substitute for this gate. |
| E — PWA update and offline acceptance | **NOT TESTED** | No two-client, two-build service-worker transition or offline production workflow was run. Existing service-worker safety behavior was not changed. |

## Built audio observations

The production Master analyser tap reported non-silent PCM in the built acceptance paths. The synthetic sources and measurements were:

- Audio Sample Loop: Master RMS about `0.111`; exact source frames `[1200, 36000]`; offline repeat RMS `0.11064047`; Arrangement leakage `0`.
- Sampler: Master RMS `0.0866483`; offline RMS `0.0486209`; Arrangement leakage `0`.
- Drum Rack: performance PCM RMS `0.031105` at `178.71 Hz` for a 180 Hz source; recorded pad PCM RMS `0.047077` at `172.85 Hz`.
- Loop microphone recovery: `18,816` frames, RMS `0.12728`, `441.33 Hz`; retry once and stream release passed.
- Recording Studio permission/quota recovery: `6,305` frames, RMS `0.14129`, `525.30 Hz` for 523.25 Hz; recovery download, retry once, and stream release passed.
- Loop interruption recovery: four saved takes, each non-silent, measured around 440 Hz; tracks ended after completion.

These are synthetic local-browser measurements, not physical-device or latency claims.

## Harness changes

Added `scripts/qa-acceptance-server.mjs` and `scripts/run-built-qa.mjs`, an `npm run qa:built` entry, build/fixture identity checks in `tests/run-browser-check.mjs`, and versioned built-module loading plus Loop and Recording Studio interruption acceptance functions in `tests/loop-studio-browser.js`.

## Exact continuation

1. Reproduce the Recording Studio navigation assertion with runtime logging of selected workspace, `RecordingStudio.state`/`busy`, active capture, and toast before and after the navigation action. Determine whether the stale toast is a harness timing/selector issue or a product guard failure; fix only a confirmed defect and rerun the full interruption function.
2. Complete Recording Studio interruption cases and both workspaces' dry-capture isolation using distinct synthetic mic, backing and metronome frequencies.
3. Execute Package C against the actual built application and record browser timing tolerances separately from the deterministic scheduler tolerance.
4. Execute the complete Package D UI workflow, including decoded WAV/MP3 and clean-profile `.EHS` restoration with samplewise comparisons.
5. Execute Package E using two same-scope clients and two valid builds, then the offline workflow.
6. Run the required final syntax, diff, deterministic build, affected built-browser and connected-workflow checks after any source change; update this report and status documents with the final candidate identity.

## Scope tracked for later phases

Full viewport/accessibility matrices, comprehensive cross-browser coverage, physical-device/PWA validation, extended multi-layer performance profiling, and the complete workspace visual overhaul remain assigned to QA-04/QA-05 as appropriate. These items were not tested in this closure.
