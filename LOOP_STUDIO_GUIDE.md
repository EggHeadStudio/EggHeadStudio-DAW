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
  an input, choose **Fixed length** or **Free Loop**, then Record. Count-in and
  capture use the shared AudioContext. Fixed length begins at a bar boundary
  and ends at the selected length. Free Loop aligns its boundaries when Auto
  Sync is enabled; with Auto Sync off, it starts and finishes at the current
  audio time, then repeats its original PCM duration independently of the
  musical layers. Monitoring starts off. Emergency Stop
  ends promptly. Cancel discards only the
  unfinished take. If saving fails, use Retry Save or Download recovery WAV.
  Captured dry PCM is stored as a normal project audio asset and each take is a
  separate clip.
- Both layer types expose track mute/solo/gain/pan and level metering. Track
  effects remain in the existing Arrangement Device Rack. **Copy to
  Arrangement** creates an independent clip at the selected bar; Loop-only
  audio remains excluded from ordinary Arrangement playback/render until copied.
- **Overdub** controls the next take: enabled layers add new notes or audio takes;
  disabled layers replace the previous Loop take. Undo restores the prior state.
- Each layer displays its current bar and progress against the shared transport.
  The common transport cycle follows the least common multiple of layer lengths;
  instrument layers repeat through that cycle while keeping their own phase.
  **Copy all layers to Arrangement** stages the selected bounded bar range as
  one undoable operation. Audio copies keep shared asset references; instrument
  copies get independent pattern data. Saved Loop takes can be removed one at
  a time from the saved-takes list.
- Audio sample regions repeat or trim at their original pitch to fill the loop;
  there is no time-stretch. The tempo changes loop duration. Microphone takes
  retain their captured frames/rate and musical bar length; changing project
  BPM changes the playback duration without pitch shifting.

The consolidated reliability ledger records current live Master PCM for tested
Sample/Sampler/Drum Rack and synthetic microphone flows, injected microphone
storage recovery, and a ten-minute simulated 3-/4-bar scheduler run. These
results cover only the stated automated paths. See
[QA-03 Reliability](./QA-03_RELIABILITY_REPORT.md) for measurements and open
recording, transport, connected-production, PWA and device acceptance.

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
6. To use one take in Arrangement, choose its start bar and select **Copy to
   Arrangement**. To place every current Loop layer together, choose the all-
   layer destination bar and transfer length, then select **Copy all layers to
   Arrangement**. The copies participate in Arrangement undo/redo; Loop-only
   clips stay isolated from normal Arrangement playback and export.
7. **Stop** cancels an in-progress pattern capture and stops loop playback.
   Leaving Loop Studio for another production workspace stops its transport;
   opening the piano/pad workspace keeps playback active.

Instrument capture remains available as described below. Tempo remains the
project tempo. A bounded common cycle lets independent 3- and 4-bar layers
realign every 12 bars.

## Current limits

The current candidate is incomplete. Session take history is in-memory and has
not been validated across project reload. Synthetic signal tests do not
establish physical microphone or speaker behavior. Device loss,
context/visibility interruption, pause/seek/BPM transport changes, full
connected production, live PWA update blockers, mobile and physical-device
acceptance remain open. See the [QA-03 Reliability report](./QA-03_RELIABILITY_REPORT.md),
[UI/UX audit backlog](./UI_UX_AUDIT_BACKLOG.md) and [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
