# Loop Studio Foundation and Product Specification

**Implementation phase:** QA-03. Loop Studio is a required pre-1.0 workspace.
QA-02 adds only the shared input event interface; it does not add a second
sequencer, audio engine, project model, or playback path.

## QA-03 implementation status (2026-12-19)

The current implementation is a limited foundation: a dedicated workspace is
registered in desktop/mobile navigation; existing Sampler and Drum Rack project
tracks can be linked as layers; project BPM and the shared AudioEngine transport
are used; fixed 1/2/3/4/8/16-bar editable instrument pattern capture observes
the existing PerformanceInputEventStream; and an LCM helper bounds common-cycle
playback (3+4 bars = 12 bars, with a 64-bar maximum). Loop definitions are
additive `project.loopStudio` metadata and portable EHS retains that metadata.
See [QA-03 report](./QA-03_REPORT.md) for what was and was not verified.

This slice does **not** implement microphone/audio-loop capture, an audio
waveform loop layer, audible metronome/count-in clicks, user-ended loop capture,
overdub history beyond one instrument take, per-layer pan/effects/solo, direct
Arrangement transfer, or complete editor/transport undo semantics. The
performance surface is reached through the existing Piano/Drum Rack workspace.
Do not treat this implementation as the complete product workflow below.

## Product workflow

Choose tempo, count-in and loop length; start a quantized capture; perform on
the existing Sampler keyboard, Drum Rack pads, desktop keyboard or (later)
external MIDI; hear the captured layer loop against existing layers; overdub,
mute, solo, undo or edit; then transfer a layer or the complete composition to
Arrangement. A loop can be fixed-length or stopped by the user. The first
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
recordings. Keep scheduling outside UI rerenders and use the audio clock for
look-ahead scheduling.

## Loop length, phase and quantization

Each layer has an integer bar length and phase on a common musical clock.
Length changes must be explicit edits. A three-bar layer and four-bar layer
must continue their independent phases instead of both resetting at a
four-bar boundary. Bound any calculated common cycle to prevent overflow or
unbounded scheduling. Quantize capture start and stop to the selected musical
grid; fixed-length capture stops at its chosen boundary. Count-in and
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

Persist loop definitions, event data, phase and take metadata using an
additive, versioned `.EHS` schema change only after migration and round-trip
tests are written. Older projects continue to load unchanged. Undo/Redo covers
capture commits, overdubs, edits and transfers as coherent operations.
Offline rendering uses the same AudioEngine routing, track effects, sidechain,
Master chain and limiter as Arrangement; it must not apply processing twice.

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
