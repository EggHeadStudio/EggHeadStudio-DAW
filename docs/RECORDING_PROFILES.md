# Shared recording input - QA-04.6

Recording Studio, Loop Studio and the active Sample Studio recorder use recording-input.js and float PCM AudioWorklet capture. Sample Studio no longer relies on MediaRecorder's compressed codec. The available mono capture boundary still averages channels; anti-phase stereo can cancel. Browser/hardware preprocessing precedes that boundary and cannot be undone.

Open Shared microphone profile to choose the input device, profile, digital gain and Smart Level. Preferences are shared in this browser and affect the next acquisition only. Requested AEC, NS and AGC are separate from actual MediaStreamTrack settings; absent settings are unconfirmed. Monitoring is separate and off by default.

- Studio / Raw: requests browser preprocessing off, application gain exactly unity, no normalization. Available PCM remains bit-identical, including over-range samples.
- Smart Recording: independently optional NS/browser AGC, digital gain -24 to +24 dB, optional post-capture normalization. Software gain cannot control hardware gain or recover clipping.
- Speaker: supported browser AEC only, explicitly experimental. No universal backing-track removal or certified local acoustic canceller is exposed.

## Digital gain and Smart Level

recording-processing.js measures sample peak, RMS, crest and 20 ms RMS variation. Processing uses constant gain after capture, avoiding live pumping. Optional normalization uses the existing 4x true-peak estimate, targets -1 dBTP estimate and bounds positive gain at +24 dB. Silence below -70 dBFS RMS and conservatively detected stationary noise receive no automatic positive boost. This heuristic is not a trained noise-floor or speech classifier. Manual processing is also peak protected. Gain does not apply automatic EQ and is spectrally constant.

Original float WAV storage precedes creation of any derivative. Recording and Loop clips reference original and processed assets. Sample Studio uses reversible editor gain and retains its original source; saving creates an independent processed sample and portable original/derived references. Original/Processed controls compare available input, not unrecoverable pre-browser raw audio. Completed processed captures report measured input peak/RMS, clipping, applied gain and estimated output peak in the shared disclosure.

Input processing runs in an owned Worker with a five-minute bound and 60-second timeout. Original storage/encoding and derivative storage retain resumable progress. Failures leave buffered PCM with Retry and original recovery WAV. Sample cancellation aborts the Worker and checks the owner after asynchronous storage/processing; discarded takes cannot reappear. Do not close a tab containing an unsaved buffered take.

## Acoustic investigation

acoustic-cleanup.js is isolated research code and is NOT connected to production capture. Its delay-aligned NLMS experiment requires an echo-only training lead-in and a stable linear path. Synthetic reverberant, simultaneous double-talk, changing-delay and correlated-desired cases failed predeclared quality targets; correlated desired material can be removed. Actual mixture/processed WAVs and numerical failures are retained under the QA046 artifacts. Browser Speaker AEC is the only selectable acoustic option. Reference-bus integration, clock drift, robust double-talk/nonlinear paths and physical speaker/music acceptance remain open. No audio is uploaded.

Shared recording alignment and route calibration are described in [Recording latency](RECORDING_LATENCY.md).
