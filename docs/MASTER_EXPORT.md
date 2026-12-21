# Master Track and Export Range

## QA-04 scope controls

Export Studio identifies **Full song** or **Selected Master range**, including
the exact beat boundaries and selected program duration. Expected output duration
also includes the existing effect tail. **Edit Master range** opens the shared
Master's precise Start/End controls in Arrangement. **Export full song** clears
the custom range, saves that change and records it in Arrangement Undo history.
It does not delete clips, source audio or processing settings. Release metadata
and artwork are in a separate disclosure; Save EHS remains the editable project
backup operation. See the current QA-04 report for acceptance and remaining UI work.

## Shared output path

Arrangement's permanent Master row controls the existing shared output bus.
Track gain/pan/effects are mixed once, then the ordered Master Track Effects
chain, existing master EQ/compressor and Mastering Studio processing feed the
stereo output. Master volume and the existing mastering/limiter order remain on
that bus. Master waveform peaks describe the rendered processed output; they
are a summary display, not a real-time FFT. The graphical EQ spectrum remains
the actual FFT view.

The compact Arrangement Master panel is a context for the shared controls. It
does not create another engine or effect chain. Numeric Start/End fields edit
the custom export range in beats without snap. Dragging the range on the
timeline continues to use the current grid. The minimum valid range is one
beat; clearing the range restores the existing full-song export behavior.

## Ranged render semantics

WAV and MP3 range exports render the arrangement content intersecting the
selected beat range. Audio and instrument clips are sliced using their existing
source-offset and loop-phase logic. The temporary render project is then
cropped to the selected duration plus the configured Master effect tail. The
transport loop controls playback; it does not repeat the export range. A
selected range intersecting a looping clip preserves the clip's source phase
for that slice.

Range and effect state are stored in the normal project object and in `.EHS`
`project.json`; the `.EHS` container version does not change. Older projects
without `masterFx` use an empty Master Track Effects chain. Older projects
without `masterRange` use the existing full-song export path. Invalid imported
ranges are rejected by project validation.

## QA-01.4 browser measurements

Source and deterministic-built Chromium on the same headless Edge runtime both
passed a connected `.EHS` import, Master FX processing check, numeric range
edit/save, WAV/MP3 export and `.EHS` round trip. For the test range 0.125–4.625
beats at 120 BPM with a 0.3 s delay tail, WAV decoded to 2.550 s and MP3 to
2.586 s. Master gain at 0.5 produced exactly 0.5 of the unity RMS. Removing
the Master delay changed the rendered samples by a maximum of 0.0561. Eight
rapid delay edits triggered two debounced output-waveform renders (the final
mix and one isolated track stem), measured at 1204 ms and 24 ms in source
Chromium on the test host. These measurements are not device performance
guarantees and do not replace physical output listening.

See [QA-01.4](../QA-01_4_REPORT.md) for the complete scope and limitations.

## QA-04.5 waveform update policy

The full rendered Arrangement waveform is retained dimmed while changes wait for
safe rendering. Export range remains only an overlay; Loop-only and preview/input
signals stay excluded. See MASTER_WAVEFORM.md for revision ownership, debounce,
current-view status updates and remaining acceptance. Export processing/order and
existing deterministic numerical limits are unchanged.
