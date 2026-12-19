# Loop Studio quick guide

## Audio Sample and microphone layers (local QA-03 candidate)

- **Audio Sample:** choose **+ Audio Sample layer**, select a Factory or My
  Samples asset, Preview, then Assign. Select a 1/2/3/4/8/16-bar musical
  length. The source waveform and Start/End frame controls edit the exact
  source region. The chosen region repeats at its original pitch until the
  musical loop ends; it is not time-stretched. Assigning a new sample replaces
  the layer's prior Loop source, and the asset remains shared with its library
  and project references.
- **Microphone / Live Audio:** choose **+ Microphone layer**, optionally select
  an input, choose fixed length or **Finish at next bar**, then Record. Count-in
  and capture use the shared AudioContext. Monitoring starts off. Finish waits
  for the next bar; Emergency Stop ends promptly. Cancel discards only the
  unfinished take. If saving fails, use Retry Save or Download recovery WAV.
  Captured dry PCM is stored as a normal project audio asset and each take is a
  separate clip.
- Both layer types expose track mute/solo/gain/pan and level metering. Track
  effects remain in the existing Arrangement Device Rack. **Copy to
  Arrangement** creates an independent clip at the selected bar; Loop-only
  audio remains excluded from ordinary Arrangement playback/render until copied.
- Audio sample regions repeat or trim at their original pitch to fill the loop;
  there is no time-stretch. The tempo changes loop duration. Microphone takes
  retain their captured frames/rate and musical bar length; changing project
  BPM changes the playback duration without pitch shifting.

The synthetic Chromium check measured 440 Hz input PCM at 48 kHz, exact fixed
96,000-frame capture, a user-ended bar boundary, offline Loop RMS 0.07953,
Arrangement leakage RMS 0 and transferred-copy RMS 0.07953 in the latest run.
These are synthetic/offline measurements. Real microphone hardware, live
speaker output, interruption/storage recovery and the full mobile/PWA workflow
remain unaccepted; see [QA-03 final acceptance report](./QA-03_FINAL_REPORT.md).

## Current workflow

1. In **Loop Studio**, choose **+ Sampler layer** or **+ Drum Rack layer**.
   You can also add an existing instrument track.
2. Choose a loaded library sample. Use **Preview**, then **Assign** to make it
   the Sampler source or the selected/first Drum Rack pad.
3. Choose 1, 2, 3, 4, 8 or 16 bars. Click **Record pattern**. The take begins at
   the next bar plus the selected count-in; scheduled click tones and capture
   use the shared AudioContext clock.
4. Choose **Open piano** or **Open pads**. Play the instrument, then return to
   Loop Studio. **Finish take** ends the take at the current time; leaving it
   recording commits automatically at the selected fixed-length boundary.
5. Captured notes remain editable pattern data on the same project track. If
   Loop playback was already running, the new pattern is scheduled to join on
   its next cycle. **Undo take** and **Redo take** step through take edits for
   the current session.
6. To use a take in Arrangement, choose its start bar and select **Copy to
   Arrangement**. The copy has independent pattern data and participates in
   Arrangement undo/redo. Loop-only clips stay isolated from normal Arrangement
   playback and export.
7. **Stop** cancels an in-progress pattern capture and stops loop playback.
   Leaving Loop Studio for another production workspace stops its transport;
   opening the piano/pad workspace keeps playback active.

Instrument capture remains available as described below. Tempo remains the
project tempo. A bounded common cycle lets independent 3- and 4-bar layers
realign every 12 bars.

## Current limits

The current candidate is incomplete. Session take history is in-memory and has
not been validated across project reload. The headless live-output analyser
had a suspended AudioContext and RMS 0, so live speaker/device output is not
claimed. Permission delay, device loss, context/visibility interruption,
storage quota recovery, long-cycle transport timing, mobile, physical-device
and offline PWA acceptance remain open. See the [QA-03 final acceptance report](./QA-03_FINAL_REPORT.md),
[UI/UX audit backlog](./UI_UX_AUDIT_BACKLOG.md) and [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
