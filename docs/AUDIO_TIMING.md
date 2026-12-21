# Audio timing and performance - QA-04.5

The existing AudioEngine remains the only musical scheduler: 25 ms wake interval,
150 ms audio-clock horizon. No additional transport or dependency is introduced.
The old late-wake recovery stopped every source, including sounding and held
performance voices, then reconstructed overlaps. Recovery now preserves sources
already scheduled on the audio thread. Audio and instrument occurrences have
frame-rounded original-onset keys; ended/released sources relinquish those keys.
Seeking, Stop, project replacement and actual edited-track changes still release
their appropriate voices. Recovery cannot recreate an onset in the past.

`timingDiagnostics` counts scheduling windows/starvations and maximum lateness.
These are scheduler observations, not speaker/microphone physical latency or proof
of glitch-free playback on every device. The horizon and DSP quality are unchanged.
The old unit expectation requiring a restart was replaced with the stricter new
contract: same source, same original stop boundary, one occurrence, no duplication.
The previous failing log is retained under qa045/preflight/node.log.

Recording Studio already distinguishes browser-reported latency from measured
loopback round trip, stores calibration by input device/sample rate and applies
manual correction in sample frames. Shared output-device invalidation and Loop/
Sample compensation integration remain open; reported latency is not physical
end-to-end measurement. Physical-device benchmarks remain separate acceptance.

Capture release now closes the worklet port, clears processor-error handlers and
node/stream references; completed/cancelled waiter timeouts are cleared. These
changes require fresh capture/recovery/browser acceptance, recorded in qa045.

The correction does not make the main thread immune to arbitrarily long blocking:
new events cannot be emitted while JavaScript is stopped, and a source with an
already scheduled end may finish. Remaining native capture-discard confirmations
and per-track Arrangement content rescheduling require explicit continuity
closure; this batch does not certify every live-edit/dialog combination.
