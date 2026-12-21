# EggHeadStudio design system

## Permanent production UI rule: musical workspaces

Normal production workspaces must not expose developer diagnostics, debug/test controls, internal processing identifiers, implementation placeholders or manual refresh controls for automatic functionality. Keep technical information in internal logs and developer tools. Use concise, nonintrusive musical status or error feedback only when necessary. Do not mask failures or invent waveform/audio data.

Master waveform generation is automatic and represents the complete processed stereo Arrangement, independently of export selection. Preserve valid previous peaks during refresh; use revision guards, caching, bounded recovery and safe background work. No Retry waveform, Diagnostics or Debug controls belong on the timeline.

Preserve legitimate musical controls, accessibility announcements and essential data-recovery actions such as Retry Save, Download recovery WAV, cancel/export recovery and project protection. Recording, storage, export and integrity failures must remain visible and actionable. Unsupported or experimental musical processing requires truthful concise limits. This rule applies across all workspaces, QA-04.7 and subsequent development batches.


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

## QA-04.4 ownership and lifecycle rules

Shared workspace roots survive navigation. Every listener mounted on such a root
must have explicit teardown (an AbortController is suitable). Dispose observers,
cursor hooks and scheduled view callbacks before replacing their DOM. Session
editor caches retain only current track/pattern IDs and clear on project replacement;
removed objects must not retain old UI or notes. Do not clear the user's library.

Track and Recording-take confirmations use the same asynchronous dialog grammar:
Cancel initially focused, Escape cancels, focus returns to a surviving trigger,
identity/protection rechecked on approval, original shared audio retained. A
removed track focuses the next surviving track menu. Applied device settings
remain independent of user preset library management. Factory names are protected.

On phones, header Mute/Solo and the track menu remain available after closing an
expanded Mixer, irrespective of the desktop Mixer's remembered visibility.

Recording's original capture and recovery controls form one safety region. It is
fixed above phone navigation while busy, and pinned as a unit in Focus Mode.
Inline status/error notices must not cover Stop, Cancel, Retry or Download.
Recording hides the legacy global toast throughout the workspace, including
permission and count-in, so a preceding workspace's fading notice cannot cover
its original controls. New Recording notices use its inline live region.
Command popovers clamp to the mobile viewport and scroll internally on short
screens; closing an expanded Mixer must also dismiss its launching disclosure.

Selected clips expose the same exact beat boundary fields on desktop and phone.
A minimum visual width never changes musical duration. Repeated keyboard edits
retain the focused range handle; completed edits use structural history.
Finished Loop capture subscriptions are disposed immediately, and old project
captures/timers/idle input ownership are released during project replacement.
User preset destinations cannot shadow factory names; legacy user-name collisions
remain manageable through the separate user library.

A selected mobile Mastering device uses the full available width with vertically
flowing controls. Desktop rack minimum widths and two-column EQ internals must
not leak into that editor. Check each selected module's content and control bounds,
including Multiband, rather than only checking the page's overflow. Retain the
complete graphical EQ, analyzer and precise controls.

## QA-04.5 shared interaction rules

Shared parameter history resolves the authoritative owner behind range, numeric,
reset and EQ controls. A completed drag is one session transaction; cancellation
restores that owner's fields. Never restore unrelated captured clips from a mixer
edit. Structural history and field transactions share the existing history order.
Microphone profile disclosures share one model across studios. Actual capability
is separate from a requested profile. Smart capture, boundary sync and experimental
timing analysis have distinct labels; an analysis action is not a Sync toggle.
Retained Master peaks are dimmed and explicitly marked Updating. New-project
views must never display previous-project waveform peaks. Official artwork stays
unchanged. See docs/MASTER_WAVEFORM.md and docs/RECORDING_PROFILES.md.

EQ cancellation restores values while preserving effect/parameter/band identities
held by live editors. Direct EQ keyboard callbacks commit on key release; wheel
bursts group with a bounded 180 ms completion timer, disposed with their owner.
Recording and Mastering expose the same session Undo/Redo in their own workspace.

## QA-04.6 shared processing interactions

Smart, input-level and timing controls reuse the existing tokens, parameter controllers and native contextual dialogs. Processing dialogs share the audio-processing-dialog shell, responsive real waveform canvas, wrapped 44px actions and status output. They introduce no new identity, icon artwork or workspace-specific palette. Neutral surfaces, turquoise active states, red capture and amber waiting states retain text/pressed/checked semantics. Loop piano/pad recording keeps its launcher reachable; Finish, Emergency Stop and Cancel remain visible above performance focus through the one existing safety dock and its original handlers. Preserve the official logo and all application icons unchanged. Actual desktop/mobile comparison evidence belongs to the candidate report.

On mobile, Sample workflow navigation and preview controls scroll with the editor. Stacking them as sticky rows obscured real waveform tools in short landscape viewports. Preserve access to the shared global transport and use actual pointer/touch checks to verify editing controls remain reachable.

## Primary Loop capture discoverability

Capture mode defaults and per-layer overrides belong on the primary Loop performance surface. Keep compatible Smart lengths and Fixed bar lengths visible in context, with the shared microphone profile named separately. Record/Finish precede optional settings on compact mobile cards. Keep circular loop visualizations. Defaults initialize the existing layer model; do not introduce independent UI recording state. A long timeline must not move actionable waveform Retry/Diagnostics behind the mixer or outside the visible viewport.
