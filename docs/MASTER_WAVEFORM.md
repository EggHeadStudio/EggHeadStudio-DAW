# Arrangement Master waveform - QA-04.5

The baseline four-source browser fixture produced a real 18.3-second stereo
waveform. The owner's complete missing-waveform report was not reproduced in
that fixture. A confirmed code path discarded peaks on any relevant change,
then refused rendering during playback, leaving an empty row until Stop.

The full AudioEngine offline render still supplies the waveform, including the
existing track/Master effects, sidechain, mastering, output gain and final limiter.
No range is passed: export selection does not crop this full-song display. Loop
clips, metronome and input monitoring are excluded by the existing renderer.

Identical pending requests now coalesce; changed requests retire obsolete work.
The previous actual peaks remain dimmed with Updating after playback / recording.
Rendering is debounced 500 ms and deferred during live playback/capture/recovery.
A project-object change immediately clears previous-project peaks. Generation and
revision guards prevent obsolete completion from publishing into a new revision.
A bounded 65536-bin, 120 bins/second stereo envelope is drawn only in the viewport.
Export range, playhead and timeline share the existing musical coordinate mapping.

Heavy full-song rendering during playback remains deliberately deferred; this
is not an incremental stateful-DSP rerender implementation. Isolated track renders
still follow the Master render. `ehs-master-waveform-ready` exposes the completed
revision and exact peak data as a DOM event for dependent observers/acceptance.
