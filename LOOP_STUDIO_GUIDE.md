# Loop Studio quick guide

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

Layer gain and mute refer to the normal project track. Open the track in
Arrangement for its existing track effects and full mixer. Tempo remains the
project tempo. A bounded common cycle lets independent 3- and 4-bar layers
realign every 12 bars.

## Current limits

This remains a partial instrument-pattern implementation. Microphone and
audio-sample loop layers, per-layer pan/solo, waveform editing, phase display,
long-run drift checks, and recovery through suspension/device loss remain open.
Undo/redo is in-memory and has not been validated across project reload. Offline
audio render metrics passed, but the headless live-output analyser returned
RMS 0, so no live speaker/device output is claimed. Mobile, physical-device and
offline PWA acceptance remain incomplete. See the [QA-03 Completion report](./QA-03_COMPLETION_REPORT.md),
[UI/UX audit backlog](./UI_UX_AUDIT_BACKLOG.md) and [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
