# Loop Studio guide

## QA-04.4 ownership follow-up

Layer and take confirmations recheck the same project/track identity after
approval. Old sample assignments and inspector handlers cannot act on a newly
mounted editor. Input monitoring remains a session choice and returns to Off
when opening/replacing a project. See QA-04_REPORT.md for current measured
four-source continuity and mandatory remaining release gates.

## QA-04.3 performance tiles and continuous click

The circle selects a layer and opens its contextual inspector. Done or Escape
returns to the performance grid. Source, region, timing, monitoring, Overdub,
saved takes and transfer selection remain the original controls in that layer.
Phone performance uses two columns. Transfer selection is independent of the
selected editor. Layer and saved-take confirmation dialogs allow audio to keep
running while you decide; capture/recovery guards are rechecked after approval.

## Layer actions and recording click

Open **＋ Add layer** for Microphone, Audio Sample, Sampler, Drum Rack or an
existing project track. Assign samples explicitly; nothing is picked at random.
Each layer has a visible **⋯** menu beside its name:

- **Rename / track settings** opens the existing track editor.
- **Move earlier/later** changes presentation order and keeps source IDs/phase.
- **Clear Loop material** keeps the layer and its project track.
- **Remove layer** clears its Loop material and removes Loop membership. The
  project track, ordinary Arrangement clips, transferred patterns and shared
  audio assets remain. Deleting the project track is a separate Arrangement action.
- Both destructive choices name the track and ask for confirmation. **Undo edit /
  Redo edit** restores/reapplies the edit during this session. These controls use
  the shared Arrangement history, including other edits in that history.

An individual saved take can still be removed inside the circle's contextual inspector. Capture, finalizing and buffered-recovery guards protect layer/take
destruction. Removing a take from a pattern shared with Arrangement isolates
the Loop pattern before editing its notes.

The button reads **Replace take** or **Overdub: On**, with matching accessible
pressed state. Replace affects Loop takes; Overdub adds a new take. Its state is
stored on the project track. Ordinary toggle changes no longer leave a redundant
Overdub explanation row.

**Timing / click** contains count-in, Auto Sync and click level:
**Off**, **Count-in only**, **During recording**, or **Continuous**. Count-in still delays capture
when click is Off. Free recording click can run to the existing 16-bar capture
limit. Capture-specific mode/level changes apply to the next take; Off stops
scheduled clicks immediately. Continuous follows the existing Loop transport
through recording, Finish and automatic playback, with its own immediate level
control. Pause/Stop and seek/tempo scheduling reset cancel pending output nodes.
It uses the same AudioContext scheduler and never enters saved PCM or exports.


Dry capture is `MediaStreamSource → AudioWorklet`; metronome and backing output
are not connected to its input. Monitoring is a separate, initially silent
output branch. Echo cancellation, noise suppression and automatic gain control
remain explicitly disabled. Use headphones: device speakers can enter a physical
microphone acoustically even when the digital routes are isolated. Synthetic
browser tests cannot certify acoustic isolation on real hardware.

Current engineering results and release boundaries are in the
[QA-04 report](./QA-04_REPORT.md).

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

## QA-04.5: Smart microphone workflow

In the current interface, choose Smart in the visible Capture mode control and the compatible
length family. Record, play your phrase, then press Finish. Smart chooses a nearby
length, keeps your original and prepares a separate trimmed/silence-padded float
WAV. Existing layers continue; the new part waits for its own musical boundary.
Preview original/Smart or toggle Original timing in the inspector. Use the shared
Undo edit for bypass and the layer Undo take for the committed capture. The Length
control is not a reprocessing tool for an already fitted derivative.
Analyze timing is experimental information only: it never changes the performance.
This paragraph describes the earlier microphone-only delivery. QA-04.6 adds Smart
instrument capture; see the current workflow below and docs/SMART_LOOP.md.

## QA-04.6 Smart performance

Choose Smart in the visible Capture mode - new layers selector, then add a microphone, Sampler or Drum Rack. Each layer has its own visible capture override. Record, open piano/pads for instruments, then Finish when the phrase is complete. Families are 1/2/4/8/16 or 1/3/6/12. The inferred length remains visible; overdub keeps an existing period and Replace chooses a new one. Original events/audio are retained. Refit / change loop length previews and reprocesses a single saved Replace take from its original, with Cancel and shared Undo/Redo. Duplicate take and Duplicate layer are independent edits and share immutable sample bytes. Experimental Intelligent Audio Sync applies rhythmic correction only when suitable; it is separate from boundary fitting. See docs/SMART_LOOP.md and docs/QA046_REPORT.md for limits and acceptance.


## Owner addendum: immediate capture controls

Free / Fixed / Smart defaults apply to newly added layers and never rewrite saved layers. Fixed shows bars. Smart shows compatible lengths and is user-ended with Finish. Free microphone capture keeps its independent duration when Boundary Auto Sync is off; instruments added under the Free default use Fixed (select Smart on their tile for user-ended musical fitting).

Open Microphone profile in the main Loop toolbar to choose Studio / Raw, Smart microphone level/quality processing, or experimental Speaker AEC. This is separate from Smart Loop length fitting. Boundary Auto Sync aligns boundaries; Intelligent Audio Sync is experimental internal rhythmic correction. Recording, Finish and recovery use the existing capture handlers and safety dock. Copy the completed layers to Arrangement; its permanent Master row prepares the real complete output waveform automatically, without Play or a manual render.

Capture starts with a short scheduling lead (at least 50 ms). Musical capture waits for the next safe bar; if a boundary is too close, it uses the following bar. Count-in and the visible Armed/Recording states follow that actual planned start. This is scheduling headroom, not a hardware latency calibration.
