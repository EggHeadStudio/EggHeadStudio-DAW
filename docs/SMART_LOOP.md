# Smart Loop - QA-04.6

Smart capture supports microphone, Sampler and Drum Rack. Fixed and Free remain separate modes. Instrument captures use PerformanceInputEventStream and editable patterns, not microphone audio. Set Capture to Smart in the layer inspector, record, perform, then Finish. The piano/pad launcher remains reachable after arming. The existing safety dock also works in performance focus.

The shared AudioContext clock determines the actual duration. Supported families are 1/2/4/8/16 and 1/3/6/12 bars. Nearest absolute duration wins; ties choose the shorter length. Count-in is excluded. The 16-bar capture and 96-second preparation bounds remain. Larger compatible cycles use the existing bounded LCM policy; independent periods remain explicit. Continuous live playback retains absolute transport position while the displayed common cycle grows. Free playback normalizes its recurring phase within its own captured period after transport reset; new-capture admission is a separate session clock value. Stored originals and legacy absolute admission metadata are not overwritten.

Microphone originals are stored before processing. Digital input gain is a constant, reversible derivative; boundary fitting trims or silence-pads to exact target frames with 5 ms edge fades. Optional Smart internal sync runs the experimental rhythmic processor after boundary fitting; inadequate evidence retains boundary-only timing. No tempo is silently changed.

Instrument metadata retains original onsets, note-offs, velocity and stable pad references. Late onsets wrap into the chosen period. Held notes crossing a seam split into editable notes and retrigger there; this is explicit and is not seamless tied-note synthesis. Overdub preserves the existing layer length. Replace infers a new length. The 16-bar safety limit also closes held events. Visible Loop Stop and the global stop handler finalize Smart editable captures; unfinished Fixed capture retains its earlier cancellation policy. Explicit Cancel discards an unfinished take.

## Refit and recovery

Use Refit / change loop length for a single saved Replace take. Preview original, preview fitted, Apply or Cancel. Every refit starts from original PCM or original instrument events. Original Audio Sample regions retain their exact source-frame bounds. Multiple overdub takes are deliberately rejected by Refit to protect their shared structure. Duplicate a layer or isolate a take first. Apply is one structural Undo item. Restore original event timing creates an explicit independent period. Per-layer Undo take restores the previous layer descriptor as well as saved material.

Saved-take and layer duplication create independent editable IDs while sharing immutable audio assets. These differ from Copy to Arrangement, which preserves the Loop originals. Portable projects include all referenced originals and derivatives. Cancel aborts unfinished preparation, leaves earlier takes intact and may leave an already stored original safely available in the sample library. Storage failure retains buffered PCM, Retry and recovery WAV.

See QA046_REPORT.md for exact candidate evidence, unexecuted boundary/alternative-order matrices and physical limitations. No general professional instrument-capture certification is implied by unit tests alone.

## QA-04.7 recording alignment

New microphone captures use the shared [recording alignment](RECORDING_LATENCY.md) preference and route-specific calibration. Source phase is shifted in integer frames modulo the actual captured period; original WAV/frame ownership and Smart length inference are preserved. Previously saved loops are not retroactively moved. Sampler/Drum performance timestamp calibration is a separate open clock-domain task; a microphone loopback delay must not be blindly subtracted from touch/MIDI events.
