# Loop Studio Foundation and Product Specification

**Implementation phase:** QA-03. Loop Studio is a required pre-1.0 workspace.
QA-02 adds only the shared input event interface; it does not add a second
sequencer, audio engine, project model, or playback path.

## QA-03 implementation status (2026-12-19)

### Latest verification — build `d33b5ae2058741fd54ff`

The focused Loop suite passes 17/17 and the full Node suite passes 390/390.
Built Edge QA passed the Audio Sample, Sampler, Drum Rack, Loop microphone,
Recording Studio recovery, connected export/archive restore and offline PWA
subsets. Loop Studio page overflow checks passed at 320x740, 360x800, 390x844,
430x932, 768x1024, 1280x900 and 844x390. These results supersede the earlier
388-test/a4bc build notes below. Full acceptance remains open for a composed
four-source transfer/isolation project, multi-client PWA updates, remaining
transport transitions and physical-device input.

### Earlier implementation record (historical)

The following paragraphs record the initial implementation slice. Their build
IDs and test counts are historical; see “Latest verification” above for the
current candidate and acceptance status.

### Professional Loop Studio UX and live timing update

The current local work adds a responsive card-based performance surface with
radial source/pattern displays, shared transport, per-layer phase/meter/mute/
solo/gain/pan, in-card piano/pad focus, individual and all-layer Arrangement
copy controls, and Free/Fixed microphone capture. Fixed capture and Auto Sync
align boundaries to the shared bar clock; unsynced Free Loop keeps its recorded
PCM duration and repeats independently while musical layers continue. The
Overdub switch now selects additive takes versus replacing the previous Loop
take, and Stop finalizes active microphone capture. Loop Studio focused tests
pass (17/17), and an actual built Edge audit produced desktop/mobile populated
screenshots for build `a4bc5b1867a0e8cd967e`. Current verification is listed
above.

This remains a partial acceptance candidate. The current browser fixture
assigns the same synthetic sample to Sampler, Drum Rack and Audio Sample, then
records one synthetic microphone take; it does not yet create a meaningful
editable Sampler/Drum arrangement, exercise every Auto Sync/Free transition,
or establish the end-to-end four-source transfer/isolation matrix. Recording
Studio physical input, a composed four-source transfer/isolation matrix, the
multi-client PWA update blockers and physical-device behavior remain open.

The current local slice has a dedicated workspace in desktop/mobile navigation;
direct Sampler and Drum Rack layer creation; loaded-sample preview and
assignment; shared AudioContext click scheduling; fixed and user-ended
instrument-pattern capture; and a bounded common cycle. Connected source and
built Chromium flows verified Sampler and Drum Rack capture, auto-commit,
in-session take undo/redo, loop/Arrangement isolation and explicit copy to
Arrangement with independent pattern data. See
[QA-03 Completion](./QA-03_COMPLETION_REPORT.md) for measurements and limits.

The current local candidate also implements audio sample layers with shared
asset references, frame-index source regions, repeating musical loops, track
mix controls and independent Arrangement copies. Microphone layers reuse
RecordingCapture/AudioWorklet, save original dry PCM, support fixed and
bar-quantized user-ended takes, permission denial, retry/download recovery
controls, cancellation and session take Undo/Redo. Synthetic Chromium measured
48 kHz/440 Hz PCM and non-silent offline Loop/transfer renders. This is partial
acceptance: device loss, delayed permission, context/visibility/storage
failures, long-cycle transport behavior, persisted history and the full
connected production workflow are still open. A headless live-output run had a
suspended context and analyser RMS 0. See
[QA-03 final acceptance report](./QA-03_FINAL_REPORT.md).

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
recordings. Audio loops preserve source frame boundaries and shared asset IDs;
they repeat/trim at 1x source rate and never warp. Keep scheduling outside UI
rerenders and use the audio clock for look-ahead scheduling.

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
