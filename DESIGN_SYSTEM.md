# EggHeadStudio design system

## Permanent identity requirement

EggHeadStudio has an original, recognizable Professional Comic-Tech Lite
identity. Refine it toward calm, compact professional tools. External DAWs are
references for workflow principles, hierarchy, density and ergonomics only.
Do not reproduce their artwork, distinctive graphics, exact layouts or brand.
The official EggHeadStudio logo and application icons remain unchanged.

This requirement applies to every workspace, dialog, error, loading, recording,
playback and recovery state. Distinct musical surfaces are encouraged where
they serve their task: circular loops, piano keys, pads, waveforms, EQ and meters.
They share the same shell, typography, spacing and interaction conventions.

## Sources of authority

- `src/design-tokens.css`: application semantic colors, type, spacing, radii,
  device accents, focus, motion and target dimensions. Define shared values here.
- `src/studio.css`: current responsive shell and production surface composition.
- `src/workspace.css`, `src/production.css`, `src/mobile.css`: existing shared
  controls and responsive behavior; avoid adding contradictory local tokens.
- `src/ui-controls.js`: parameter controls and numeric precision.
- `src/device-ui.js`: shared device presentation and persistent UI state.
- `src/studio-workflows.js`: contextual organization of existing functional nodes.
- `src/loop-tiles.js`: selection and contextual Loop inspector presentation.

Archived Batch 005B.2 notes describe earlier implementation. This document and
the token file supersede their source-location guidance. Consolidation is not a
claim that every historical hardcoded CSS color has been removed.

## Visual grammar

Use neutral charcoal canvas, slightly raised surfaces, fine borders and small
radii. Reserve turquoise for primary action, selection and active state. Use
red for recording/destructive emphasis and amber for waiting/count-in/warnings.
Track and device colors identify musical roles, not competing navigation themes.
Use readable labels and tabular numeric values. Avoid gradients, heavy shadows,
decorative LEDs and repeated instructional paragraphs above the musical surface.

Native checked state or authoritative `aria-pressed`/selected state communicates
toggles. Disabled must be distinct from inactive. One-shot actions have no
persistent active indicator. A label, focus ring or status text must also convey
meaning; color is not the sole signal. Respect reduced motion.

## Composition

Desktop: one compact global transport, workspace rail and remaining space for
the current musical task. Arrangement track controls stay aligned with lanes.
Sample Studio places the waveform beside Save/assign and processing. Recording
places capture beside take review. Device chains retain their order and graph
surfaces. On phones, keep one compact global row, bottom workspace navigation,
touch targets near 44 px for primary actions and contextual secondary editing.
Mastering shows a chosen real device at full width rather than a clipped chain.

Loop Studio uses compact circular performance tiles, one Add entry and one
contextual layer inspector. Record/Finish/Cancel and recovery stay visible on
the owning tile. A selected tile does not silently change transfer selection.
Keep selection, transfer scope, monitoring and transport state conceptually clear.

## Interaction and audio integrity

Preserve actual control nodes/bindings when organizing layouts. Never clone
parameter state into a second editor. Knob, numeric and graphical editing must
write the same authoritative parameter. Pointer cancellation must release held
notes and roll back unfinished edits where appropriate. Escape dismisses
contextual editing and restores useful focus.

Live-performance confirmations must be asynchronous: waiting for confirmation
must not block the shared audio scheduler. Recheck capture/recovery guards after
approval. Deleting Loop material preserves shared PCM, Arrangement copies and
the project track. Undo/Redo restores the structural edit.

The continuous metronome uses the engine's existing scheduling windows and
AudioContext clock. Its output is never a track input or offline render source.
Do not add independent transport clocks to animate UI or schedule click audio.

## Acceptance practice

Inspect actual before/after desktop and phone screenshots, populated with real
musical material. Exercise visible controls with mouse, keyboard and emulated
touch, including focus and hit targets. No overflow is a geometry check, not a
professional UX verdict. Measure active/recording/error/recovery states and
retain machine-readable results with exact build identity. Never infer that a
DOM inventory proves a control's complete interaction lifecycle.

The current acceptance decision and unresolved engineering are in
[QA-04_REPORT.md](./QA-04_REPORT.md). Physical mobile hardware, acoustic bleed and
unavailable browser engines require separate truthful release evidence.

## Official workflow references studied

- [Ableton Arrangement](https://www.ableton.com/en/live-manual/12/arrangement-view/):
  timeline hierarchy and contextual musical editing.
- [Loopy Pro manual](https://loopypro.com/manual/): circular performance objects
  and clear recording/playback state.
- [Ableton Note manual](https://www.ableton.com/en/note/manual/): compact mobile
  musical interaction.
- [Koala manual](https://manual.koalasampler.com/): sample, sequence and perform
  task organization.

The owner's Cubasis and Logic iPad references additionally inform mixer density
and touch editing. These references do not prescribe EggHeadStudio artwork.
