# Mobile Arrangement Gestures

## QA-04.4 editing follow-up

Master export-range keyboard and completed pointer edits now enter structural
Undo/Redo. Pointer cancellation or lost capture restores the original range,
including the absence of an explicit range. Track deletion uses a non-blocking
Cancel/Delete dialog so waiting does not block audio scheduling. Header Mute/Solo
remain accessible after closing the phone Mixer. See the current report for the
executed eight-size precision/gesture matrix and its exact limits.

## QA-04.3 layout notes

Desktop uses the shared workspace rail and wider track-name column. Existing
musical coordinate conversion uses measured lane geometry; no fixed sidebar
subtraction is introduced. New pattern remains in the visible track action menu.
Phone gestures, focus editors and shared history retain their production paths.
Fit pattern in Piano Roll derives both note/velocity layout and pointer conversion
from the same beat width. Exact acceptance and untested gesture combinations are
recorded in QA-04_REPORT.md; this is not all-gesture certification.


## Track actions

Use the visible **⋯** beside a track name for Rename / track color, Open Mixer,
Track effects, ordering and Delete track. Instrument tracks also offer the
existing New pattern action. Mute and Solo remain directly on the header.
Desktop right click and Shift+F10 open the same track context.

Deletion names the track and asks for confirmation. Cancel preserves it; Undo
restores its clips, patterns, effects, mixer and Loop/backing references; Redo
removes the same track. Source samples remain in the library. Active recording
or buffered recovery blocks deletion. The fixed Master bus has no delete action.

**View / tools** contains zoom, range/edit modes, Follow, Mixer and Devices.
**Samples** toggles the browser without leaving the timeline. The browser and
full Device Panel start collapsed on phones. **Edit** holds clip/range commands.

## Selecting and editing a clip

1. Tap a clip to select it. Its action bar offers **Move**, **Trim**,
   **Duplicate** and **Delete**.
2. To move it without first changing modes, press and hold the clip body
   briefly, then drag. A floating preview follows the pointer across lanes and
   snaps to the current grid.
3. Alternatively, select **Move** and drag the clip body immediately.
4. Select **Trim** to activate the visible start/end handles. Drag either
   handle to resize the clip on the current grid. Dragging the start handle
   updates its source offset while retaining the opposite boundary.
5. Double-tap a clip to open its existing clip editor.

Only compatible track destinations are accepted. Rejected moves report an
error and do not silently change the clip's track.

## Zoom, scrolling and insertion

- Pinch with two fingers on the ruler, a clip, the loop control or a lane to
  zoom around the fingers' midpoint. Zoom is clamped to the existing 0.4x–4x
  range. The gesture is scoped to Arrangement; page zoom remains available
  elsewhere.
- During pinch, actual ruler/grid/clip/loop/playhead geometry updates at the
  current pixels-per-beat; labels retain their normal font size. A live Zoom %
  indicator reports the scale. No `scaleX` text-stretch preview is used.
- Release commits one zoom change. Cancelling either pointer restores the prior
  zoom and horizontal/vertical scroll. The midpoint is anchored subject to
  integer CSS-pixel scroll rounding.
- Drag on blank timeline space to use its normal scroll behavior. Clip bodies
  and resize handles reserve touch input for editing; use an empty lane when
  panning through time.
- **+** in Sample Browser inserts on the selected Audio track at the current
  playhead, snapped to the selected grid. An incompatible track is not changed.

Desktop drag/resize controls and the existing Arrangement data model remain
unchanged. These gestures do not create a second clip state or audio graph.

## Verification limits

The reported Chromium checks used emulated CDP touch input at 390x844. They
verify application handlers, not trusted physical touch, native scrolling on
every browser, mobile Safari behavior or Android/iOS device ergonomics. See
[the 5F.4 acceptance report](./BATCH_005B_5F_4_REPORT.md) for verified
gestures, test results and outstanding gates.

The 5F.5 source-app follow-up additionally verified explicit Move,
compatible/incompatible cross-track destinations, both trim handles,
Duplicate/Delete and their Undo/Redo behavior. The deterministic build verified
long-press movement, Undo/Redo and end trim. The QA-01.1 follow-up added source
Chromium checks for downward cross-track movement, pinch beginning on a clip
and ruler, and pinch cancellation over the loop. These are synthetic browser
results only. Pointer-cancellation physical behavior, lost capture, double-tap,
and native scrolling across browsers remain unaccepted; see
the [5F.5 report](./BATCH_005B_5F_5_REPORT.md) and
[QA-01.1 report](./QA-01_1_EXTENDED_REPORT.md).

QA-01.2 additionally verified source and built live pinch at nonzero horizontal
scroll: a built 1.5x gesture changed clip width 1560 -> 2340px and ruler width
2496 -> 3744px, while the 11px labels remained untransformed. Cancellation
restored both geometry and the original 300px scroll. This closes that specific
built-pinch gate, not all lost-capture/native scrolling/device gestures.
Arrangement now uses its normal mobile transport and layout instead of a
redundant Focus surface. Touch Device Panel resizing/cancellation also passed.
See [QA-01.2](./QA-01_2_REPORT.md) for exact scope and outstanding tests.

## QA-01.3 verification note

Source Chromium at 390x844 selected an Audio clip and entered Edit Clips mode.
The attempted CDP touch drag emitted `pointercancel` after the first move and
left the clip position unchanged. This is not a passing move test, and it does
not establish whether the same cancellation occurs on a physical device.
Source and built Arrangement move/resize, pinch/cancel, cross-track,
nonzero-scroll and undo/redo acceptance remain open. Do not treat the prior
pinch checks above as full gesture acceptance. See
[QA-01.3](./QA-01_3_REPORT.md).

## QA-01.4 precise trimming

The selected-clip toolbar exposes numeric start and end beats for audio,
looping and instrument clips. These boundaries bypass snap so sub-grid edits
can be entered without a narrow drag target. A clip under 12 px uses a
simplified micro presentation with a 3 px minimum visual width; this does not
change its stored duration or playback. The waveform and handles return when
zoom makes them useful. Dragging continues to use the current grid and keeps
the opposite edge fixed.

Source and built Chromium checked a synthetic touch selection, a 1/64-note
trim, zoom, Undo/Redo, a 3.05 px micro-clip, compact/expanded track heights and
Master playhead alignment. Six viewport sizes had no page-level horizontal
overflow. These checks do not certify physical touch, native scrolling,
pointer cancellation or mobile Safari. See [QA-01.4](./QA-01_4_REPORT.md) and
the [physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
