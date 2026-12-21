# Actual Master output waveform - QA-04.6

The overview uses the full committed offline render, including stateful effects, sidechain and mastering. It is not a fabricated live meter or an invalid isolated-section render. Existing float WAV equivalence thresholds are unchanged.

Invalidation retains previous real peaks, dims them and labels Updating or Deferred. Generation/project/revision guards prevent obsolete results from replacing current peaks. Empty projects show an explicit empty state. A failed render exposes Retry waveform. Zoom/scroll redraw cached peaks without re-rendering audio.

A bounded full-render policy now permits background refresh during playback for projects with <=16 tracks and <=30 seconds estimated duration. Requests coalesce over 500 ms with at least two seconds between starts. Recording, finalization and buffered recovery defer the work. Larger playing projects remain truthfully deferred until Stop. Isolated track waveform work is skipped while playing. These are preparation limits, not reductions in audio quality or effect bypasses.

The ready event reports actual render milliseconds and whether playback was active. Peak extraction is still on the main thread; a dedicated peak Worker and general long-song mobile performance certification remain open. Read QA046_REPORT.md for actual update latency, continuity and float-render evidence on the final candidate.

## Owner-reported regression diagnostics

The owner addendum separately verifies loaded/public/local build identities and real visible waveform pixels. A failed overview render retains up to four diagnostic records in sessionStorage (metadata and stack, no raw audio samples). Diagnostics downloads the report; Retry uses the existing authoritative renderer. Recovery actions share a viewport-positioned group, so horizontal timeline width does not place Retry offscreen or beneath the right mixer. Previous real peaks remain visible/dimmed through failure and recovery. No storage/project clearing or forced worker activation is part of troubleshooting. See QA046_REPORT.md, Owner-Reported Regression, for actual fault-injection, float-WAV and historical-build boundaries.

The owner regression also found a separate near-boundary microphone arm race: the capture start message could arrive one render quantum late. Loop capture now chooses a safely future start and records requested/actual first-frame diagnostics. Its exact-frame tests remain unchanged and gained an additional first-frame equality check. This defect did not reproduce the historical Master-unavailable exception and must not be presented as that exception's proven cause.
