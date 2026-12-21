# Loop Studio Foundation and Product Specification

## QA-04.4 view and source ownership

Loop mounts explicitly abort prior handlers on the surviving workspace root.
Layer/take approval rechecks the same project and surviving track identity.
Session editor/monitor choices are pruned on deletion and reset on project
replacement. This changes neither the musical clock nor PCM/container formats.
The current engineering/evidence authority is QA-04_REPORT.md; QA-03 sections
below retain historical foundation context.

## QA-04.3 lifecycle, performance tiles and authoritative control states

The permanent lifecycle and stateful-control requirements are specified in
[IDEA.md](./IDEA.md). Loop membership owns only `loopStudio` clips and exclusively
referenced Loop patterns. Clear removes that material; Remove also removes the
layer descriptor. Neither operation deletes a project track, backing selection,
ordinary Arrangement clip or IndexedDB asset. Shared patterns remain referenced;
individual take removal isolates a pattern if Arrangement also references it.
Structural shared history restores membership, order and material atomically.
History is session-scoped, not serialized to EHS.

Each layer exposes a native modal actions dialog with named heading, visible
buttons, Escape dismissal and focus return. Destructive handlers recheck current
capture/recovery state after confirmation and resolve membership by stable ID.
There is one visible Add layer disclosure. Source-derived rings and shared-clock
phase remain real; no new rendering/audio clock or processing engine is added.

Optional `loopStudio.clickMode` is `off`, `count-in`, `take` or `continuous` (`take` is legacy/default
behavior); `clickVolume` is finite 0…0.5. Old projects retain their default click.
Clicks connect only to the AudioContext output and are canceled on capture stop
or explicit Off; they do not enter dry capture, offline render or portable PCM.
QA-04.3 implements Continuous through `OutputClick`, driven only by existing
AudioEngine scheduling windows. It connects to output, not capture or offline
render. Capture-specific click is disabled in this mode to avoid doubled beats.
Pending output nodes cancel on Off/Stop and on seek/tempo scheduling reset,
and disconnect naturally after ending.

Live Loop updates compare immutable per-track musical signatures. Only changed
tracks release/refill their scheduling horizon; unaffected sources continue.
When the common cycle changes, transport position is normalized modulo the new
cycle. Explicit seeks, BPM changes and Arrangement retain their existing reset
path. Loop confirmation is asynchronous so a musician can wait without blocking
the lookahead scheduler. Numerical acceptance belongs to QA-04_REPORT.md.
See the guide for exact user-visible behavior and QA-04_REPORT.md for evidence.

**Implementation phase:** QA-03. Loop Studio is a required pre-1.0 workspace.
QA-02 adds only the shared input event interface; it does not add a second
sequencer, audio engine, project model, or playback path.

## QA-03 implementation status

The professional circular interface is retained. Current automated acceptance,
measured evidence and release limits are maintained only in the
[critical acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).

Implemented: performed editable Sampler/Drum takes; Audio Sample frame regions;
Fixed and Free mic recording; global/default and per-layer Auto Sync; independent
free-period playback; live track mixing; compact Arrangement backing; conservative
transient tempo suggestions; individual/selected/all transfer; persisted removable
take identity; and session-scoped Undo/Redo. Original PCM and shared asset ownership
are preserved. No warping or pitch-preserving time stretching is implemented.

## Product workflow

Choose tempo, count-in and loop length; start a quantized capture; perform on
the existing Sampler keyboard, Drum Rack pads, desktop keyboard or (later)
external MIDI; hear the captured layer loop against existing layers; overdub,
mute, solo, undo or edit; then transfer a layer or the complete composition to
Arrangement. A loop can be fixed-length or stopped by the user. With Auto Sync disabled,
Free microphone capture retains its exact duration instead of rounding to bars. The first
release should support predictable 1, 2, 4, 8 and 16 bar lengths.

## Desktop and mobile UX

Desktop presents compact synchronized layers with per-layer name, length,
phase, record, mute, solo, level, pan and edit actions. Mobile presents the
same actions as large touch controls, keeps transport and recording status
visible, and uses a focused performance layout without hiding interruption
or recovery state. Portrait and landscape must remain usable; never lock device
orientation. Visual state must distinguish armed, recording, playing, muted,
overdubbing and recovery-required states.

## Shared clock and event capture

Use the existing AudioEngine and its monotonic `AudioContext.currentTime` as
the scheduling clock. Convert audio timestamps to musical beats through the
transport's tempo mapping at capture time. The small QA-02
`PerformanceInputEventStream` reports actual successfully started voice
events and their release/cancel transitions: type, stable sequence, note or
pad kind, track ID, source, pointer ID, pitch or stable pad ID, velocity,
audio time and musical position. It observes current instrument handlers;
it must never trigger audio itself. Loop capture consumes these events and
stores editable note/pad events. Playback remains owned by existing instrument
pattern scheduling, avoiding duplicate triggering.

Reuse the existing recording AudioWorklet/buffering and recovery path for
microphone layers. Instrument notes are timestamped events, not microphone
recordings. Audio loops preserve source frame boundaries and shared asset IDs;
they repeat/trim at 1x source rate and never warp. Keep scheduling outside UI
rerenders and use the audio clock for look-ahead scheduling.

## Loop length, phase and quantization

Musical layers have an integer bar length and phase on a common musical clock.
Unsynced Free audio instead repeats its original captured frame count/sample rate;
its seconds-based phase is independent of the musical reference length.
Length changes must be explicit edits. A three-bar layer and four-bar layer
must continue their independent phases instead of both resetting at a
four-bar boundary. Bound any calculated common cycle to prevent overflow or
unbounded scheduling. Fixed and Auto Sync capture align start/finish to musical boundaries; unsynced
Free capture does not. Fixed-length capture stops at its chosen boundary. Count-in and
metronome share the same clock.

## Overdub, edit and history

Overdub appends events to a layer without replacing its existing events.
Undo Last Take removes exactly the latest committed take in one undo step.
Individual notes remain editable through Piano Roll; pad events retain stable
pad IDs and velocity. Layer mute/solo/level/pan use existing track/mixer
semantics. No parallel effects or mixer state is introduced.

## Interruption and recovery

On page hide, AudioContext suspension, device route change or unexpected
recording stop, stop scheduling safely, retain completed takes and buffered
microphone data, and offer explicit recovery. Never silently replace a saved
project or discard an unfinished take. On resume, show whether the clock
continues, restarts at a bar boundary, or requires user action; test this on
real mobile browsers before claiming acceptance.

## Arrangement transfer and asset ownership

Transfer creates standard editable Arrangement clips/patterns referencing
existing project tracks and assets. It must preserve each layer's bar length,
phase, gain and event data. Copy or link behavior must be explicit and
undoable. User audio remains in the existing IndexedDB asset store and
portable `.EHS` bundles embed every referenced asset. Factory assets remain
available offline. Loop Studio does not own a duplicate asset library.

## Project format, undo and offline rendering

Loop definitions, event data, free-duration phase and take metadata persist as
additive version-1 Loop metadata within existing project schemas 1/2 and EHS ZIP
format 1. Round-trip and compatibility tests cover the added fields. Older projects continue to load unchanged. Undo/Redo covers
capture commits, overdubs, edits and transfers as coherent operations.
Offline rendering uses the same AudioEngine routing, track effects, sidechain,
Master chain and limiter as Arrangement; it must not apply processing twice.

## Arrangement backing and tempo suggestion

Backing is an ephemeral projection of ordinary Arrangement clips into the same
AudioEngine clock and existing track graphs. Off/Whole/range, selected tracks,
range repeat and level do not rewrite track mute/solo/effects. Repeated backing
is expanded only within the scheduling window. Arrangement's Range to Loop Studio
action carries a bounded selected range into these controls.

Auto Sync means boundary alignment, with per-layer override of the global default.
The optional tempo suggestion uses transient spacing and confidence; steady tones
receive no forced suggestion. Accept/correct/reject is explicit, and existing
material requires confirmation before tempo changes. Suggestion never rewrites
PCM or substitutes resampling for future professional time stretching.

## Performance limits

Bound simultaneous voices, scheduled event horizon, layer count and recovery
buffer memory. Reclaim ended/cancelled voices and listeners. Avoid decoding the
same asset repeatedly. Benchmark representative mobile projects before
setting numeric product limits; do not lower sample rate or audio quality as
an unmeasured optimization.

## Acceptance criteria

- Capture and play synchronized Sampler and Drum Rack events without a second
  voice or timing drift; verify against the AudioContext clock.
- 1/2/4/8/16-bar fixed and user-ended capture; count-in, metronome, overdub,
  mute/solo and undo-last-take work.
- Independent 3-bar and 4-bar layers preserve phase across multiple cycles.
- Note/pad edits, velocity, quantization and Arrangement transfer preserve
  editable project state and sound.
- Microphone take recovery survives a simulated interruption without data
  loss; physical mobile interruption behavior is separately tested.
- `.EHS` save, clean-origin restore, old-version migration and offline playback
  retain all audio and loop data.
- Offline render matches live routing semantics within the established audio
  tolerances; WAV/MP3 exports are audible and have correct duration/channels.
- Desktop and all required viewport workflows pass, followed by physical
  iOS/Android and installed-PWA acceptance. QA-03 must record exact browser,
  device, build and measured evidence.

## QA-04.5 microphone Smart capture

See docs/SMART_LOOP.md for the exact length/tie/frame policy, original/derived
ownership, 16-bar bound, 1/3/6/12 alternative, session boundary admission and open
instrument/processing acceptance. Analysis is separate: docs/INTELLIGENT_AUDIO_SYNC.md.
The existing Free, Fixed, independent and bounded-LCM policies remain available.
New microphone profiles use the shared recording-input controller, never output
capture. Reference-based acoustic cancellation is not implemented.

## QA-04.6 implementation delta

Smart instrument capture uses the existing performance event stream and exact audio-clock timing. Pattern metadata retains original events; seam fitting wraps late onsets and splits held notes. Overdub pins the saved layer period; Replace infers a supported family length. Continuous live playback retains an absolute engine position and per-clip/track admission boundaries during common-cycle growth. Default bounded offline Loop previews retain their previous cycle behavior. Refit and independent take/layer duplication use existing structural history and portable references. See docs/SMART_LOOP.md for source bounds, explicit multi-take restriction and current acceptance.

## QA-04.6 owner addendum: capture start safety

Microphone capture reserves at least 50 ms for delivery of its AudioWorklet start command. Quantized Fixed / Smart / Boundary Auto Sync capture chooses the next safe bar boundary; Free uses an explicit 50 ms lead and retains its own captured duration/phase. A near boundary must be skipped when its lead is insufficient. Never conceal a late start by relaxing exact-frame acceptance or adding fabricated recorded input. The processor reports requested and actual first captured frames; browser acceptance compares them. This scheduling lead is distinct from input/output latency compensation, which retains its separately documented delivery status.
