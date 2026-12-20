# Loop Studio guide

Current engineering results and release boundaries are in the
[QA-03 acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).

## Record and layer

During an active capture, a named safety dock keeps the existing Finish,
Emergency Stop, Cancel and available recovery actions accessible when scrolling
away from the recording layer. These buttons delegate to the same capture
handlers. Idle cards collapse disabled stopping controls and the idle microphone
waveform; the source ring, actual playback phase, source settings and monitoring
choice remain available. No recorded PCM is rewritten by this presentation.

1. Open Loop Studio and add Microphone, Audio Sample, Sampler or Drum Rack.
   Existing tracks can also become layers. Choose/preview/assign Factory or user
   audio for sample instruments; Audio Sample exposes exact source-frame bounds.
2. For microphone input, choose Fixed or Free Loop. Monitoring defaults off.
   Fixed starts/ends at musical boundaries; Auto Sync also aligns Free boundaries.
   With Auto Sync off, Free preserves the original captured duration and pitch;
   any selected count-in delays its start and is excluded from captured PCM.
   The global Sync control sets a default; each mic layer can override it.
3. Record and Finish. The saved take joins playback automatically, including the
   first Free loop. Record another layer while previous layers continue; a separate
   global Play action is unnecessary. Piano/pad buttons open focused performance
   controls and captured notes remain editable.
4. Overdub adds takes. Replace swaps the current Loop material while keeping its
   original audio assets; Undo restores the previous state in this session.
   Finish ends the take; Fixed also commits automatically. Stop cancels an active
   instrument take and finalizes buffered microphone PCM. Cancel explicitly
   discards an unfinished take; Emergency Stop saves available mic PCM promptly.
5. On a storage failure, keep the tab open and use Retry Save or Download recovery
   WAV. Previously committed takes remain identifiable. Saved-take Remove deletes
   just that Loop take; Arrangement copies and shared audio remain available.

Musical layers retain independent 3-/4-bar phases on the common clock. Unsynced
Free audio follows its own captured seconds/phase; its ring labels that duration.
Tempo changes preserve musical position and source pitch/PCM. Changing tempo or
returning to start is blocked during capture. Pause/resume retains the playhead.
General Undo/Redo history is session-scoped for v1.0; committed take metadata and
safe individual removal survive save/reload and portable project restoration.

## Arrangement backing

Open Arrangement Backing. Choose Off, Whole Arrangement or a selected range
(up to 64 bars), choose backing tracks, repeat and level. The same AudioEngine
plays ordinary Arrangement material with the Loop layers; Loop-only clips are
excluded from backing. Track mixer/effect settings are respected and unchanged.
The Arrangement toolbar's Range to Loop Studio action carries a selected range.
Configure backing before beginning a take.

## Tempo suggestion

Use Suggest tempo from latest take on rhythmic microphone material. The
conservative transient analysis may offer no suggestion for steady/non-rhythmic
material. Review confidence and half/double-tempo ambiguity; correct BPM and a
supported bar count, Accept or Reject. Existing material requires explicit
confirmation before a project-tempo change. Original PCM is preserved. Auto Sync
is boundary alignment; no pitch-preserving warping/time stretching is claimed.

## Transfer and mix

QA-04 exposes **Select layer** beside the layer name/ring. Select the layers,
then use **Copy selected layers**. Microphone **Mode** and **Auto Sync** are
visible above its recording actions; source-device, length, pan, saved takes
and individual copy remain in the layer settings. New capture clears the prior
completion message. Rings still display real source waveform/pattern data.

Layer mute/solo/level/pan edit the existing project track. Track effects remain
in the Arrangement Device Rack; Master processing is shared.

Choose a layer's destination for an individual copy. For a composition, choose
the destination and bounded 1-64-bar duration, then Copy all. Select for transfer
inside layer settings enables Copy selected. Copies preserve source frames and
shared immutable assets; instrument copies have independently editable patterns.
Original layers remain in Loop Studio, existing Arrangement clips are preserved,
and all-layer transfer is one coherent Arrangement Undo/Redo operation.

Loop-only content is excluded from ordinary Arrangement playback, Master waveform,
Recording Studio backing and full/range exports until copied. Save EHS includes
referenced Loop audio, editable notes/pads, phase and saved-take identities.
Physical input/acoustic behavior and installed-device release checks remain
separate from synthetic desktop browser acceptance.
