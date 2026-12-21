# Shared recording profiles - QA-04.5

`recording-input.js` owns the microphone constraints for Recording Studio, Loop
Studio and the active Sample Studio recorder. Studio / Raw remains the default:
echo cancellation, noise suppression and automatic gain are requested Off.
The new shared disclosure stores preferences in this browser, outside projects.
Changing it affects the next acquisition, never an already active stream.

Smart currently means optional browser noise suppression/automatic gain only.
Both are independent and off by default. Speaker requests supported browser AEC;
it is explicitly experimental. Requested and actual booleans are distinct. Missing
MediaStreamTrack settings are reported Unconfirmed, never assumed Off or supported.
The stream owns its input observation; the controller retains no MediaStream.
Monitoring remains a separate session control, off by default.

No capture gain attenuation was found in the worklet: channel samples are averaged
and stored unchanged; raw gain is unity. Stereo anti-phase input can cancel when
summed to mono and hardware/browser preprocessing can affect available PCM. The
owner's physical low-level cause is not established by this source inspection.
The nine calibrated mono tone/level cases pass; percussion, vocal-like, silence,
noise, browser preprocessing and physical capture acceptance remain. No blanket boost,
new digital gain, application AGC, normalization or denoiser is claimed. Sample
Studio still uses its existing MediaRecorder codec; the other two use float PCM
AudioWorklet capture. Consolidating Sample Studio capture remains open.

The calibrated regression feeds 80/440/8000 Hz mono signals with peaks 0.005,
0.18 and 0.98 through the actual capture-processor module and the production
32-bit float WAV encoder. It compares every sample, input/saved RMS and gain.
This isolates worklet/encoder behavior; it does not measure a hardware microphone
or browser preprocessing before the available PCM boundary.
