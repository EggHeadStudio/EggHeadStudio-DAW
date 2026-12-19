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
   Loop Studio. **Finish take** becomes available at the fixed loop boundary.
5. Captured notes remain editable pattern data on the same project track. If
   Loop playback was already running, the new pattern is scheduled to join on
   its next cycle. **Undo take** removes the most recent committed instrument
   take for that layer.
6. **Stop** cancels an in-progress pattern capture and stops loop playback.
   Leaving Loop Studio for another production workspace stops its transport;
   opening the piano/pad workspace keeps playback active.

Layer gain and mute refer to the normal project track. Open the track in
Arrangement for its existing track effects and full mixer. Tempo remains the
project tempo. A bounded common cycle lets independent 3- and 4-bar layers
realign every 12 bars.

## Current limits

This remains a partial instrument-pattern implementation. Microphone and
audio-sample loop layers, explicit Arrangement transfer/isolation, user-ended
capture, per-layer pan or solo, loop waveform editing, and complete undo/redo
are still open. Count-in clicks are scheduled but their audible output and
level have not been browser-measured. QA-03.1 browser, physical-device and
offline PWA acceptance are incomplete. See the [QA-03.1 report](./QA-03_1_REPORT.md),
[QA-03 history](./QA-03_REPORT.md) and [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
