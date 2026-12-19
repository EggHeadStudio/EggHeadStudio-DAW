# Loop Studio quick guide

## Current workflow

1. In Arrangement, open the Instruments browser and create a Sampler or Drum
   Rack track. Assign a sample in that instrument's editor first.
2. Open **Loop Studio**, choose that track under **Existing instrument track**,
   and click **Add layer**.
3. Choose 1, 2, 3, 4, 8 or 16 bars. Click **Record pattern**. The take begins at
   the next bar plus the selected count-in; the project AudioEngine provides
   the shared clock.
4. Choose **Open piano** or **Open pads**. Play the instrument, then return to
   Loop Studio. **Finish take** becomes available at the fixed loop boundary.
5. **Play loops** auditions the linked loop layers through the existing track,
   effect and Master routing. Captured notes remain editable pattern data on
   the same project track. **Undo take** removes the most recent committed
   instrument take for that layer.
6. **Stop** cancels an in-progress pattern capture and stops loop playback.
   Leaving Loop Studio for another production workspace stops its transport;
   opening the piano/pad workspace keeps playback active.

Layer gain and mute refer to the normal project track. Open the track in
Arrangement for its existing track effects and full mixer. Tempo remains the
project tempo. A bounded common cycle lets independent 3- and 4-bar layers
realign every 12 bars.

## Current limits

This is the QA-03 instrument-pattern slice. It does not record microphone or
audio loops, provide audible count-in clicks, user-ended capture, per-layer pan
or solo, loop waveform editing, direct Arrangement transfer, or full undo/redo
for all loop operations. Performance capture requires an assigned, loaded
sample. Physical microphone, mobile multitouch and offline PWA acceptance have
not been completed. See [QA-03 report](./QA-03_REPORT.md) and the
[physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
