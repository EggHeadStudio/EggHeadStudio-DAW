# EGGHEADSTUDIO DAW — COMPLETE PRODUCT VISION AND AGENT DEVELOPMENT PLAN

## Permanent production UI rule: musical workspaces

Normal production workspaces must not expose developer diagnostics, debug/test controls, internal processing identifiers, implementation placeholders or manual refresh controls for automatic functionality. Keep technical information in internal logs and developer tools. Use concise, nonintrusive musical status or error feedback only when necessary. Do not mask failures or invent waveform/audio data.

Master waveform generation is automatic and represents the complete processed stereo Arrangement, independently of export selection. Preserve valid previous peaks during refresh; use revision guards, caching, bounded recovery and safe background work. No Retry waveform, Diagnostics or Debug controls belong on the timeline.

Preserve legitimate musical controls, accessibility announcements and essential data-recovery actions such as Retry Save, Download recovery WAV, cancel/export recovery and project protection. Recording, storage, export and integrity failures must remain visible and actionable. Unsupported or experimental musical processing requires truthful concise limits. This rule applies across all workspaces, QA-04.7 and subsequent development batches.


## Permanent visual identity (QA-04.3)

EggHeadStudio must have an original, recognizable and coherent Professional
Comic-Tech Lite identity, refined toward minimalism and professional usability.
Preserve the official logo and application icons unchanged. External DAWs teach
workflow principles and ergonomics; never copy their exact layouts, artwork or
distinctive identity. All workspaces share semantic palettes, typography,
iconography, controls, device shells, spacing, navigation, dialogs and state
presentation. Distinct functional musical surfaces remain part of one system.
Shared tokens and reusable components take precedence over contradictory local
styling. Actual desktop/mobile screenshot inspection and interaction acceptance
are required. The authoritative specification is [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

## Permanent resource ownership requirement (QA-04.4)

Workspace mounts must explicitly dispose listeners on surviving DOM roots,
ResizeObservers, cursor callbacks and owned timers before remount/navigation.
Session editor/history caches are bounded to surviving track/pattern owners and
clear across project replacement, including imports that reuse IDs. Never clear
user audio or browser storage to solve resource retention. Measure repeated
forced-GC samples and actual retained DOM/listeners, not only heap size.

## Permanent workflow requirements (QA-04.2)

**EVERY USER-CREATED OBJECT MUST HAVE A DISCOVERABLE LIFECYCLE.** Creating,
importing, assigning or duplicating an object requires visible edit and
remove/clear/disconnect/reset actions appropriate to that object. Contextual
menus and selected-object inspectors are acceptable; shortcuts, hover and
undocumented gestures alone are insufficient. Permanent buses and factory
assets remain protected. Removing an instance must preserve shared source PCM
and unrelated references. Destructive actions require appropriate confirmation,
capture/recovery guards and coherent history.

**EVERY STATEFUL CONTROL MUST COMMUNICATE ITS CURRENT STATE DIRECTLY, CLEARLY
AND CONSISTENTLY.** Render authoritative parameters through native checked state
or `aria-pressed`/selected state. Inactive is neutral, active is restrained
turquoise/green, recording is red, waiting/count-in is amber; disabled is distinct
from inactive. Preserve labels, focus, keyboard operation and reduced motion.
Do not add indicator LEDs to one-shot actions. State must survive navigation,
history and persistence wherever the underlying parameter does.

These are requirements, not a declaration that the entire audit has passed.
The current implementation and remaining acceptance scope are recorded in
[QA-04_REPORT.md](./QA-04_REPORT.md).

Version: 1.0 (2026-10-26)  
Status: Product specification + staged roadmap; repository currently contains **prototype v0.1**, not a finished professional DAW.

QA-04 continuation (2026-12-20): visible contextual track management and coherent
structural history address the owner's mobile deletion problem. Phone timeline,
Piano/Step, loaded Sample capture disclosure, Loop capture safety and Master
input layout are refined within the existing design. Current evidence and exact
remaining QA-04 scope live in QA-04_REPORT.md; QA-05 has not started. The roadmap
and later MIDI, instruments, automation and optional plugin work below remain.

**Historical document notice:** this product vision and its original agent plan
predate the current implementation authority. Current architecture remains
vanilla JavaScript/HTML/CSS, Web Audio API, AudioWorklet, static GitHub Pages,
local-first storage and portable `.EHS`; historical suggestions below about a
React/TypeScript/Vite migration or other architecture are not current
instructions. Consult `PROJECT_STATUS.md` and the active QA reports for the
current checkpoint and acceptance state.

Historical batch reports, audits and design notes are indexed in the
[documentation archive](./docs/archive/README.md). The current 005B.5 mobile
reports remain in the repository root; archiving does not change their
incomplete acceptance status.

## Current QA-04 checkpoint - 2026-12-20

Automated functional acceptance is passed for local build `c6a58c625656da29f1b9`;
see the single [authoritative ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
QA-04 was authorized and now has substantive implementation across the workspaces.
Its decision is B (partial completion); see [QA-04_REPORT.md](./QA-04_REPORT.md)
and the actionable UI_UX_AUDIT_BACKLOG.md for the remaining work. QA-05 has not started.
Older milestone/continuation entries below are historical and do not override
that current ledger. Physical/cross-browser/accessibility/performance acceptance
remains mandatory for release.

The agreed sequence is QA-04 - QA-05 Integrated Release Acceptance - REL-01
Release and Commercial Readiness - v1.0 Stable - v1.x Advanced Instruments,
Effects, Automation, MIDI and Plugins. Future MIDI remains optional: external
keys/pads/control surfaces, MIDI Learn, CC64 sustain, pitch bend, modulation and
a Shared Instrument Input Router. Preserve synthesizer/bass/brass instruments,
sound banks/presets, more effects, track pan/volume/effect/instrument/Master
automation, sidechain refinement, groups, sends/returns, high-quality warping,
Record Performance to Arrangement and browser-compatible plugins. An optional
desktop/local VST3 bridge is future work; ordinary browsers do not directly load
native VST3. None of those unrelated feature families was implemented here.

## 0. AGENT INSTRUCTIONS — READ FIRST

You are building **EggHeadStudio DAW**, a professional, mobile-first, browser-based, Ableton Arrangement-inspired digital audio workstation (DAW) that can be hosted on **GitHub Pages**. Work incrementally and preserve working features. Never claim an unfinished capability works. Read README.md, inspect the existing source, and run baseline tests before changing code. Use one batch at a time. For each batch: (1) audit current code, (2) implement the specified scope, (3) add unit/integration/browser tests, (4) run tests on desktop and mobile-sized viewports, (5) document failures and limitations, (6) update the progress table in this document and changelog, (7) commit only when asked. Never introduce server-only dependencies into the static GitHub Pages deployment. Prefer typed, modular, independently testable components and avoid giant single-file modules. Maintain backward-compatible project migrations. Do not rewrite the project wholesale unless specifically authorized.

**Current baseline:** vanilla JavaScript + Web Audio + static HTML/CSS, optional Flask static server. It is a functional starter, not the target architecture. Planned migration to React/TypeScript/Vite must be a deliberate tested batch, keeping Pages compatibility. The existing prototype can be launched without npm.

### Definition of done for any feature

- Works in a real browser with reproducible manual steps.
- Automated tests cover happy path, edge cases, and failure paths.
- Keyboard accessibility and touch behavior are addressed.
- Permission denial, missing samples, audio decode failure and storage quota errors are handled.
- No accidental upload of private samples or microphone recordings.
- Existing projects still open after schema changes, or an explicit migration is provided.
- Performance measured on representative midrange phone and desktop hardware; no unbounded memory growth.
- UI includes loading/error/empty states and no placeholder buttons that imply functionality.

## 1. PRODUCT SUMMARY

EggHeadStudio DAW is a local-first, sample-driven DAW served as a static website, including on smartphones. Its primary workspace is an **Arrangement View**. There is **NO Session View**. The core creation workflow is record or import a sound, edit it into a sample, assign it to a sampler or drum pad, compose structured note events in the piano roll, arrange patterns and audio clips, mix, master, and export. The piano roll uses internal pitch/time/duration/velocity events to control sample instruments; external MIDI hardware and MIDI files are not required. The bottom panel of Arrangement contains a contextual **Mixer & Effects / Device Chain**. Dedicated **Sample Studio** and **Mastering Studio** provide the recording/editing and finalization workflows. The app must not claim professional mastering accuracy until measurement and audio-quality tests prove it.

### Non-negotiable requirements

1. Publish static front-end on GitHub Pages (relative asset paths, client-side routing compatible with subpaths, no required backend).
2. Local-first; no cloud account, paid service, or server required for core editing, recording, playback, mixing, mastering and WAV export.
3. User-selected sample folder should be immediately browsable and usable without manually importing each sample. Preserve folder hierarchy, search, previews, favorites, indexing and drag/drop. On browsers that allow it, write finished samples back to that authorized folder. Offer fallback import/download/share where unsupported.
4. **Record Own** workflow: microphone or supported input -> capture -> nondestructive edit -> repeated audition -> choose name/format/location -> save -> immediately available in library and arrangement.
5. Responsive desktop and touch-first mobile workflows with identical project/audio engine and functional parity for essential creation tasks.
6. Multi-track arrangement with audio clips and sample-instrument patterns, internal note-event editing, optional later automation, effects chains, recording, sampler, drum rack, mixing and project persistence. External MIDI is optional and not part of the core workflow.
7. Dedicated Mastering Studio with Ozone-inspired **functional breadth** (not copied branding/UI) and scientifically defensible measurements.
8. Export WAV plus MP3 and additional feasible formats using legally compatible browser/WASM encoders, with metadata and render verification.
9. Strong undo/redo, autosave, recoverability, privacy and performance.
10. Modular architecture suitable for future cloud sync, authentication, collaboration, monetization, and optional local companion, without requiring them.

## 2. USER WORKFLOWS

### 2.1 First launch

- Open hosted URL on desktop/mobile; the built Pages app registers its service worker, caches the versioned app shell and waits for user approval before a safe update. Offline project/audio operations are browser-acceptance tested; platform installation remains an explicit verification step.
- Choose `New Project` with BPM, time signature, sample rate, project name.
- Connect a local folder if supported; otherwise select/import folder or individual files. Show clearly whether the library is a live writable folder, an imported snapshot, or a cloud library.
- Index files in worker with cancellation, progress and bounded memory; display folders, search, duration, format, tags, waveform previews and audition.
- Offer optional demo project with bundled royalty-free sample assets only when license permits.

### 2.2 Arrange a song

- Add audio and sample-instrument tracks, subject to performance budget.
- Drag/tap a sample to insert it at playhead, timeline location, or instrument pad.
- Edit clip position, trim, split, slip, duplicate, fade, crossfade, reverse, stretch, pitch, gain and warp markers where implemented.
- Snap to beat/grid, zoom horizontally/vertically, select multiple clips, group, rename, color and undo.
- Create a sample-instrument pattern; open Piano Roll; edit internal note events (pitch, velocity, duration), quantization, scales, chords and sample-instrument routing. This is not an external MIDI workflow.
- Arrange automation for volume, pan, effects and instrument parameters.
- Record vocals, instruments or a live take into an audio track with latency calibration, count-in, monitoring and take management.

### 2.3 Record Own sample (key differentiator)

1. Tap prominent `Record Own` button from browser, drum pad or arrangement.
2. Open Sample Studio; choose microphone/input (when available), recording quality, channel mode, count-in and monitoring. Request microphone access only after user gesture.
3. Show input level and clipping indicator, live waveform, elapsed time, device state, permission status.
4. Record; allow stop, discard, retry and multiple takes. Keep original capture unmodified.
5. Open nondestructive waveform editor BEFORE committing: start/end markers, zoom, scrub, selection, trim, crop, split, fade in/out, normalize, gain, silence detection, reverse, channel operations, DC removal, click removal, noise reduction, transient shaping, EQ, filter, compression, pitch shifting and time stretching (later batches).
6. Audition processed/unprocessed A/B repeatedly. Show peak/RMS and later LUFS and spectral view. Avoid irreversible effects until save/export.
7. Save dialog: unique name, file type (WAV initially; MP3/FLAC later), sample rate/bit depth, folder path/subfolder, overwrite confirmation and sample tags.
8. On browsers with a granted writable File System Access directory handle, create a new file there after permission check; never overwrite silently.
9. On unsupported browsers, use a download/share action, optionally save to OPFS for in-app availability, and explain that the browser cannot silently write to the original directory.
10. Immediately register the finished sample in the in-app library and optionally insert it in the selected track or Drum Rack pad.
11. Recover unsaved takes after accidental navigation or tab crash where technically possible; warn before destructive close.

### 2.4 Master and export

- Switch to dedicated Mastering Studio without losing arrangement context.
- Play original mix through non-destructive master chain; allow A/B bypass, loudness-matched comparison and reference-track import.
- Apply configurable modules: corrective/linear-phase EQ, dynamic EQ, multiband dynamics, exciter/saturation, stereo imaging, transient shaping, spectral diagnostics, true-peak limiter, dither, output metering and loudness targets. Build in stages; do not market simple Biquad/Compressor as Ozone equivalent.
- Analyze integrated/short-term/momentary LUFS, LRA, RMS, peak, true peak, correlation and spectrum; verify algorithms against trusted reference fixtures (ITU-R BS.1770, EBU R128 where applicable).
- Choose output sample rate, bit depth, stereo/mono, loudness target, headroom, tail duration, filename and format.
- Render in OfflineAudioContext or validated WASM DSP/encoder; show progress and cancel when feasible.
- Verify export length, channels, sample rate, clipped samples, peak and file integrity. Support WAV first, then MP3 via licensed-compatible encoder, then FLAC/OGG if practical.

## 3. DEPLOYMENT REALITIES / HARD LIMITS

GitHub Pages only hosts static HTML/CSS/JS/WASM/media. **Flask/Python cannot run on GitHub Pages.** Optional `flask_server.py` is for local development and optional companion APIs. If remote APIs become necessary, host them separately (Cloudflare Workers, Firebase Functions or another backend). Core DAW must not require these.

File System Access directory read/write support differs substantially between browsers. Chrome/Edge desktop are the primary writable-folder target; Firefox/Safari/iOS require fallbacks. User gesture and permissions are mandatory. Do not promise persistent unattended filesystem access. On mobile, prefer OPFS/IndexedDB in-app storage plus system file picker/share sheet; explicit export of edited files is acceptable fallback.

Web MIDI support and device selection vary by platform. MIDI keyboard support must degrade gracefully. Backgrounded tabs and screen lock may suspend audio; show status, persist projects and provide resume. Mobile browsers limit memory, number of audio nodes, recording formats, decoding and concurrency. Test on actual devices.

Use HTTPS for production and localhost for development. Microphone and some storage APIs require secure context. Respect copyright and licensing of user samples and encoder libraries.

## 4. TARGET ARCHITECTURE

### 4.1 Frontend

Target: Vite + React + TypeScript; CSS tokens and component library with accessible custom DAW controls; lightweight state management (e.g., Zustand) and immutable command/history model. Canvas/WebGL for waveform/timeline visualization; worker-based peak generation. Static `base` configuration for GitHub Pages repository subpaths. Prefer hash-based routing or a Pages-compatible fallback.

### 4.2 Core domain and state

Separate serializable project data from runtime state (AudioNode references, File handles, decoded buffers). Use schema validation, migrations and deterministic stable IDs. Entities: Project, Track, AudioClip, SamplePattern, NoteEvent (pitch, beat, duration, velocity), SamplerSettings, DrumPad, Asset, AutomationLane, AutomationPoint, Device, Parameter, Bus, Send, Return, MasterChain, Marker, LoopRegion, Take, Preset, ExportJob. Store schema version, BPM/time-signature/tempo-map, track order, asset identifiers, note events, sampler settings and effects. External MIDI device/file support is optional future work, not a required domain workflow. Undo/redo via reversible commands or patches with transaction grouping.

### 4.3 Audio engine

Use Web Audio graph, AudioWorklet for realtime DSP and scheduling-critical functions, WebAssembly for computationally expensive transforms. The UI must not schedule notes based on framework rerenders. Implement look-ahead scheduling with a monotonic audio clock, event queue, tempo-map mapping and bounded scheduling horizon; handle transport seek/loop/stop/edit mid-playback. Audio tracks and sample voices -> gain/pan -> device chain -> bus/returns -> master chain -> output. Include metering taps. Prevent clicks at clip boundaries with fades. Sample instruments need polyphonic voice management, pitch transposition, sample zones/looping and internal note-event scheduling. The engine must share processing semantics between live playback and offline render.

### 4.4 Media library and storage

- User directory handles where available, OPFS/IndexedDB fallback, imported snapshot semantics.
- IndexedDB for project index and metadata; OPFS for large binary media when supported. Implement quota monitoring and cleanup.
- Worker-based sample indexing, lazy decode, waveform peak cache, bounded LRU cache and audio format validation.
- Project archive `.pulsestudio` (ZIP with manifest, JSON, optional embedded assets) for portability; linked external assets may remain external if user chooses.
- Recovery of missing assets by filename, size, duration and SHA-256 hash; manual relink UI.
- Optional cloud storage adapter later; explicit opt-in only.

### 4.5 Optional services

Cloudflare Workers for small API endpoints, Firebase Auth/Firestore/Storage for opt-in sync, Stripe for optional licensing/subscriptions. Never expose secrets in GitHub Pages assets. Use authenticated server-side Stripe webhooks and server-side entitlement verification. Do not require billing for local-only baseline.

## 5. DESKTOP AND MOBILE UX

### Desktop

Header transport (BPM, time signature, play/stop/record, loop, metronome), left resizable sample browser, main arrangement with audio and sample-instrument tracks, bottom resizable contextual Device Chain/Mixer/Piano Roll/Clip Editor, optional right inspector, dedicated full-screen Sample Studio and Mastering Studio. Keyboard shortcuts, multi-select, drag/drop, zoom and scroll. External MIDI mapping is optional, not required for music creation.

### Mobile

No miniature desktop clone. Bottom navigation or tabs: Arrange, Samples, Record, Piano Roll, Mixer, Master. One main task at a time; bottom sheets for clip properties/effects; large touch targets (>=44px), two-finger timeline pinch zoom, long-press context menus, drag handles, horizontal scrolling, touch-safe trim handles and scrub. Portrait and landscape layouts; tablet intermediate layout. Support file picker and share sheet. Preserve editor selection when switching views. Handle interrupted recording, audio unlock and visibility changes.

## 6. FUNCTIONAL MODULES AND ACCEPTANCE CRITERIA

### Transport and timeline

- Play, pause, stop, seek, loop region, punch in/out, count-in, metronome, tap tempo, tempo changes and time signatures.
- Acceptance: scheduled notes/clips remain synchronized over long playback and loops within a measured tolerance; seek/stop does not leave hanging sources; BPM edits do not corrupt placement.

### Audio editing

- Nondestructive trims, split, merge/bounce, fades, crossfades, reverse, gain, time stretch, pitch shift, warping, transient detection, clip envelopes and take lanes.
- Acceptance: source media remains unchanged; rendered result agrees with preview; undo/redo returns exact prior state.

### Sample instruments and piano roll

- Internal note-event Piano Roll, pitch/velocity/duration editing, quantize, swing, scales/chords, sample-based Sampler, Drum Rack, ADSR, filters, polyphony and presets.
- Acceptance: note events produce deterministic sample audio at correct pitches/times; overlapping notes work; stop/seek releases voices; sampler presets and note patterns round-trip through save/load.
- Detect fundamental frequency only when confidence is sufficient; display note and confidence and permit manual root-key correction. Noise/percussion/chords without a stable fundamental must report no reliable pitch.
- Support sample start/end and pitched gate, one-shot and loop modes; transpose, fine tuning, velocity sensitivity, ADSR and on-screen note preview. Piano-roll note events contain pitch, beat, duration and velocity and never require MIDI devices/files.
- Piano-roll acceptance additionally includes note movement/resizing, multiple octaves, touch editing, zoom/scroll, copy/paste, undo/redo and a cursor synchronized with the shared arrangement transport.

### Drum Rack

- User-assigned sample pads with mouse/touch/keyboard triggering, per-pad level/pan/pitch, one-shot playback, simultaneous hits, editable sample references, kit persistence and a piano-roll or step-sequencer pattern.
- Acceptance: a recorded sample can be assigned to a pad and triggered immediately; two different pads produce their respective sample audio simultaneously and round-trip with the project.

### Beat grid and Arrangement

- Arrangement snap resolutions: 1 bar, 1/2 bar, quarter, eighth, sixteenth, thirty-second, sixty-fourth and off. Bar divisions and note divisions must be labeled distinctly.
- Grid, clip placement, piano-roll note timing and the transport must use the same tempo/time-signature model. Keep horizontal scrolling and zoom usable on touch screens.
- Acceptance: placement error is within the chosen grid step; snap-off preserves the requested beat; loop, seek and tempo changes do not desynchronize sample patterns.

### Mixer/effects

- Volume, pan, mute, solo, arm, meters, channel routing, sends/returns, groups, sidechain, reorderable effects, EQ, filters, compressor, gate, delay, reverb, saturation, chorus, distortion and automation.
- Acceptance: routing graph remains acyclic or safely detects feedback, all parameters persist, bypass is click-free, CPU usage measured.

### Recording

- Microphone/line input, track recording, Sample Studio, input monitoring, latency compensation, multiple takes, overdub, permission errors and interruption recovery.
- Acceptance: captured waveform can be edited and previewed before save; chosen folder write works only with explicit permission; unsupported browsers offer downloadable result.

### Mastering

- Dedicated view with validated metering, reference tracks, A/B, EQ, dynamics, imaging, exciter, limiter, loudness normalization, dithering and format export.
- Acceptance: measured LUFS/true peak within specified tolerance against reference fixtures, no unexpected clipping, export file metadata correct.

### Local persistence and export

- Keep project/note/instrument/effect metadata in a versioned project format and large sample bytes in IndexedDB/OPFS or user-selected folders, never localStorage. Preserve existing project migration behavior and clearly report missing samples.
- Provide a portable project archive as a later required batch; current JSON export is metadata-only and is not a portable project.
- WAV export is the first supported delivery target. Additional formats must use legally compatible browser codecs and pass decoded-output tests. Mastering options must affect the rendered final mix identically to live monitoring.

### GitHub Pages and device support

- Keep application assets relative and all core editing, recording, sampler playback, arrangement, effects and WAV export client-side; Flask is optional development serving only.
- Test mobile browser microphone permissions, audio-context unlock, file picker/share fallbacks, viewport scrolling, touch targets, interruption recovery and bounded memory on real devices before claiming full mobile parity.

## 7. DEVELOPMENT BATCHES (STRICT ORDER, EACH TESTED)

| Batch | Deliverable | Acceptance gate | Status |
|---|---|---|---|
| 000 | Static browser prototype: audio import, arrangement, recording, basic WAV render | Core opens without a backend | PARTIAL — browser prototype opens and renders WAV; broad integration remains untested |
| 001 | Sample Studio: non-destructive waveform selection, crop/split/delete, fades/gain/normalize/reverse, silence trim, preview, undo/redo and save/reuse | Editor operations and save/reuse tested; record permission tested in browser | PARTIAL — editor/model and generated-WAV browser smoke checks completed; microphone permission/capture remains unverified |
| 002 | Sample-based instruments, pitch detection, Piano Roll and Drum Rack sequencing | Notes/pads persist and produce sample audio | PARTIAL — sampler, internal note editor, 16-pad rack and shared step/piano pattern exist; unit tests pass, but full workflow acceptance remains incomplete |
| 003 | Professional mixing/effects architecture, arrangement clip editing, live/offline consistency | Reorderable tested device chains and equivalent live/offline signal measurements | COMPLETE — 45 local Node tests pass; generated-audio Chromium acceptance verified Sample Studio processing/save, Sampler and Drum Rack patterns, independent track effects, mixer mute/solo, non-silent WAV export, project reload, and mobile-emulated timeline seek/alignment. Physical-device checks, remote CI and quantitative live/offline parity tolerances remain release follow-ups, not claims of completion |
| 004 | Mastering Studio | Measurement-driven mastering chain, validated export and A/B | FUNCTIONALLY COMPLETE — Phases 1–6 implemented; Phase 6 boundary suite passed 110/110. Deterministic eight-track acceptance, clean IndexedDB `.EHS` restore/reopen, unchanged asset hashes, four-format mastered export and Release ZIP verified in Chromium. Independent standards/device/deployment and medium/large-project performance checks remain release/Batch 005 work; see [BATCH_004_FINAL_ACCEPTANCE.md](./docs/archive/batch-004/BATCH_004_FINAL_ACCEPTANCE.md) |
| 005 | Performance, Mobile Experience & Production Reliability (005A/005B) | Measured performance/memory improvements, safe large archives, responsive editing, reliable recovery and real-device evidence | IN PROGRESS — QA-01.3 adds the hierarchical Sample Library, a fixed Arrangement Master row and repeat-Stop behavior; 359 Node tests and two matching deterministic builds pass. Source/built Chromium checked library workflows and Master output metering. Arrangement touch-move acceptance, connected clean-origin `.EHS`, physical/installed-device and broader cross-browser gates remain open. See [QA-01.3 report](./QA-01_3_REPORT.md), [Sample Library](./SAMPLE_LIBRARY.md), [physical checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md), [QA-01.2](./QA-01_2_REPORT.md) and earlier [5F.5 report](./BATCH_005B_5F_5_REPORT.md). |
| 006 | Persistence and portable projects | Versioned save/reopen, sample relink and media archive round-trip | PARTIAL — JSON/localStorage plus versioned `.EHS` archives with embedded/deduplicated media, checksums and schema migration; automated and Chromium round-trips pass, broader compatibility/missing-media acceptance remains |
| 007 | Mobile UX, accessibility and performance | End-to-end workflow on physical desktop and mobile browsers | PARTIAL — browser-emulated responsive smoke checks only; physical devices, long recordings and memory budgets unverified |
| 008 | GitHub Pages release verification | Static deployment smoke checks at repository subpath across target browsers | PARTIAL — local static requests passed for the app, workers, worklets and vendors; the previously published revision was checked, but this unpushed worktree has not been deployed |
| 009 | Optional cloud sync, accounts and backups (opt-in) | Privacy/security review and user-controlled sync | OPTIONAL |

### Batch 003 implementation and test status

Batch 003 work added `src/sample-editor.js`: a frame-indexed non-destructive edit model over immutable decoded source audio, region split/delete/crop, reverse, gain in dB, peak normalization, fades, silence trimming, zero-crossing selection snap, undo/redo, waveform selection/zoom, A/B and loop previews, and rendering to a new buffer for save. Gain and normalization cover -60 to +120 dB; waveform metadata, duration/ruler labels, limits and gain controls refresh after edits. Microphone capture now draws a live waveform and input-level estimate, with an explicit stop-recording action. `src/sample-dsp.js` provides resampling/repitch and a waveform-similarity overlap-add time stretch; this is experimental DSP, with only synthetic sine behavior checked, not production-quality phase-vocoder processing. Sample effects render through the shared track graph into a new buffer before save. `src/waveform.js` caches frame peaks for waveform drawing. `src/timeline.js` supplies shared beat/time and ruler-coordinate conversions. `src/audio.js` builds a shared track graph for real-time playback and offline WAV rendering. Track chains support ordered/bypassable four-band peaking EQ with low/high-cut filters, compression with makeup and gain-reduction readings, tempo-synced delay, pre-delay reverb, waveshaper saturation, compressor-assisted sample-peak limiting, and Utility gain/pan/stereo width/polarity. EQ frequencies are bounded by the active context's Nyquist frequency; the response curve includes the cut filters. Effect chains can be saved/loaded as local presets and project metadata retains parameters/order. The mixer includes track volume/pan/mute/solo, live stereo track peaks and clipping warnings, plus a master fader. Arrangement clips can be moved between tracks, trimmed, split, duplicated, copied/pasted, deleted, looped, faded, gain-adjusted and snapped; clip edits have bounded undo/redo history. Real-time and offline clip scheduling share duration/fade helpers, including looped clips. The playhead now uses measured ruler origin and shared timeline scaling rather than a fixed mobile header offset.

Batch 003 is **complete for the scoped release acceptance**. The limiter combines dynamics compression and a sample-peak waveshaper ceiling (not a true-peak limiter); there is no master limiter, persistent clip history, automation or send/return routing. Track names/colors are present but do not have editing controls. The effect preset store is local to the browser. Aggressive EQ or gain can exceed full scale when limiting is bypassed. Offline Chromium checks verify observable EQ cut, compressor attenuation, delay tail, effect-order dependence, tempo-sync timing, Utility width/polarity, track volume/pan/mute/solo/master-volume routing, clip loop/fade output, and WAV decode/PCM. UI checks verify effect-preset save/load, clip split/undo/redo, and effect/mixer/clip metadata after project reload. The synthetic end-to-end workflow also verified processed sample save/reuse, sampler and drum patterns, independent track chains, mute/solo, mix export and project reload. These checks do not establish exhaustive golden-signal coverage or quantified real-time/offline parity. A synthetic boosted-sine export measured a 0.885 sample peak after limiting versus 3.096 without it; that single fixture is not a universal ceiling guarantee.

At Batch 003 acceptance, Node.js 24.20.0 ran the then-current suite; Batch 004C Phase 1 passed **59/59** with verified portable Node.js 22.23.4. The Phase 3 boundary suite passed **81/81**, Phase 4 **97/97**, and Phase 5 **109/109**. Phase 6 adds the deterministic production-archive acceptance test; the current full suite passes **110/110** using portable Node.js 22.23.4. Remote Actions was not run because this worktree has not been pushed. Sidechain offline rendering used generated kick/bass fixtures; Phase 4 measured a 25.64 dB reduction in bass transient-window RMS with a muted ghost trigger. Phase 6 Chromium verified clean `.EHS` restoration, playback, tagged four-format export and Release ZIP contents. Browser emulation is not physical-device validation. Physical output, independent loudness certification vectors, long-project/mobile memory, Pages deployment and remote CI remain release checks.

### Batch 004 — Mastering Studio (functionally complete; Phase 6 closed)

Implemented vertical slice: `src/mastering.js` builds a reusable Web Audio master graph used by live playback, offline rendering, preview and WAV export. It has six parametric EQ filters (low/high shelves and bell bands), high/low cut, response calculation and draggable graph points; 4× waveshaper saturation; mid/side width; input/output gain; presets; A/B rendering; K-weighted loudness analysis; and an optional final lookahead limiter. `src/mastering-dsp.js` implements 400 ms integrated windows/100 ms hops, -70/-10 LU gating, 3-second short-term/LRA windows, ITU channel weights, RMS/sample peak/clipping and 4× 16-tap windowed-sinc true-peak estimation. `src/mastering-processor.js` runs the stereo-linked lookahead limiter with smoothed gain and release in the shared live/offline AudioWorklet path. Offline export compensates processor latency. Project settings persist in JSON.

Phase 2's implementation is retained; independent EBU LRA/true-peak reference vectors, physical live-output equivalence, long-duration browser performance, and formal certification remain pending release validation. The limiter has a 0.1 dB detector guard and met the documented +0.15 dB tolerance in deterministic Node and Chromium fixtures, not a universal proof. The analyzer now runs in a cancellable progress-reporting Worker; transferring a rendered buffer makes one per-channel copy, and long-duration mobile memory/time behavior is unmeasured. Phase 4 adds mono/stereo 16/24-bit PCM or 32-bit float WAV at 44.1/48/88.2/96 kHz, optional integer-WAV TPDF dither, and mono/stereo CBR MP3 at 128/192/256/320 kbps at 44.1/48 kHz. MP3 encoder delay/padding is about 43–45 ms in tested Chromium decodes; gapless metadata, loudness normalization, metadata/artwork and broadcast/streaming compliance are not claimed.

Batch 004C Phase 1 stabilizes external sidechain routing. Phase 2 adds loudness analysis and a shared lookahead limiter; independent reference vectors and physical output checks remain release follow-ups. Phase 3 adds advanced mastering DSP, monitoring, chain management and Worker analysis. Phase 4 adds shared offline arrangement rendering, Worker-based WAV/MP3 encoding, rate conversion, dither, decoded-file analysis, progress and cancellation. Phase 5 adds versioned `.EHS` projects, metadata, artwork and release packaging. Phase 6's deterministic multi-track workflow, archive restore/reopen, mastered export, Release ZIP, failure-safety, reload recovery and responsive browser checks are functionally accepted. See [BATCH_004C_REPORT.md](./docs/archive/batch-004/BATCH_004C_REPORT.md) and [BATCH_004_FINAL_ACCEPTANCE.md](./docs/archive/batch-004/BATCH_004_FINAL_ACCEPTANCE.md) for evidence and outstanding release gates.

The Batch 004 closeout suite of 110 tests includes DSP, project persistence, export encoding, EHS/archive safety, release metadata and an eight-track project archive regression. Phase 6 Chromium imported a seven-asset archive with the app's local project and asset stores cleared; it restored all media, played without missing assets, saved/reopened a second edited archive and verified matching audio SHA-256 values. Four WAV/MP3 output formats decoded with consistent loudness/peak analysis, and a Release ZIP contained both formats, metadata, notes and artwork. At 360, 390, 430, 768 and 1280 CSS px, Arrangement, Sample Studio, Mastering and Export Studio had no horizontal page overflow. The browser test context did not enable touch; these checks are not physical-device evidence. Batch 004 is functionally complete. Independent standards vectors, physical live output/device tests, GitHub Pages deployment and medium/large long-project performance remain external release checks or Batch 005 priorities.

### Batch 005A — Tested optimization checkpoint; incomplete

The optimization checkpoint suite passed 119/119; the subsequent editing checkpoint brings the full suite to 141/141. A focused audit and deterministic 4-track/30-second, 12-track/3-minute and 24-track/5-minute fixtures support reproducible checks. Implemented Worker-based `.EHS` unpacking/validation/checksums and pre-commit cancellation, per-import decoded-buffer and Blob deduplication, reuse of verified local buffers, removal of an unnecessary decode-input copy, exact cached waveform range queries, preview-voice cleanup and per-block sidechain smoothing coefficients. Controlled browser checks found 84–97% faster warm waveform redraws with identical pixels, and approximately 99.7% less worst main-thread heartbeat delay during a 102 MiB archive import. Worker total memory is not measured; ZIP import/export is still buffered and limits are unchanged.

This is not full 005A acceptance. Large-archive streaming, bounded reference-aware decoded caches, lookahead scheduling, arrangement/Piano Roll virtualization, complete long-export measurements, native memory and quota/interruption recovery remain open. The earlier roadmap's arrangement move/resize/split/duplicate/copy/paste/loop/fade/gain/snap and clip-only undo/redo remain implemented; their further UI/end-to-end playback/export coverage is retained under production reliability, not removed. See [BATCH_005A_REPORT.md](./docs/archive/batch-005a/BATCH_005A_REPORT.md) for exact measurements and known limitations.

### Batch 005A.5 — Precise audio-editing checkpoint; incomplete

Implemented exact Sample Studio 0/N boundaries, inward translucent endpoint handles, frame-based numeric/fine controls and keyboard selection preview. Arrangement now shares beat/time conversions for ruler seeking, pointer-offset-correct left-edge snapping, source-aware audio trims, loop-brace edits and multi-track audio ranges. Copy/paste/duplicate/cut/delete preserve relative tracks, gaps, loop phase and sliced fade envelopes. Loop/clip undo is cleared on project replacement and does not erase tracks created after a checkpoint. The right mixer stays aligned with its track; selected-track effects remain in a collapsible bottom device surface.

Chromium mouse/synthetic-touch checks covered 360/390/430/768/1280 px, zoom/scroll, precise sample preview/save, range operations, loop gestures, mixer independence, WAV export/decode and `.EHS` save/reopen. Clip waveform bitmaps are viewport-bounded, redrawn on scroll/resize and released offscreen. The full suite passes 141/141. Shared offline rate-1 sliced loops matched within 4.5e-14 peak error; the fractional-rate fixture differed by up to 0.001552 and is not claimed sample-identical. See [BATCH_005A_5_REPORT.md](./docs/archive/batch-005a/BATCH_005A_5_REPORT.md).

Follow-up transport stabilization brings the current suite to **152/152**. Transport now continues through silence until stopped; enabled loop ranges repeat independently of clip length or content. A 150 ms audio-clock lookahead schedules exact range boundaries rather than UI-timer restarts. Already-playing track sources retain a stable input when device topology changes; mixer/effect controls update immediately without restarting voices. Clip/pattern/instrument edits reschedule at the current position, including active gated notes. Piano Roll removes duplicate scroll/pitch offsets, reparents dragged notes to their pitch lane and preserves edit scrolling. Chromium verified live UI fader/utility gain, 0.5-second scheduled repeats, rendered loop-boundary signal, scrolled mouse placement/drag and 390 px synthetic touch. Offline/export duration remains content-based; `.EHS` v1 is unchanged.

At this historical transport checkpoint, independent instrument clips were still pending; the 005A.6 integration below now completes them. Batch 005A as a whole remains open for fully inline instrument devices/mobile mixer sheet, fractional-rate boundary alignment, physical devices, broader cross-browser acceptance and performance finalization. Audio-clock scheduling removes timer-induced loop drift, but long main-thread stalls/background throttling can exhaust lookahead; recovery replaces stale voices. Structural device changes can reset tails, voice rescheduling is not guaranteed click-free, and discontinuous source waveforms can click at loop seams. Preserve `.EHS` container v1 and existing assets; project-schema compatibility is documented in [EHS_FORMAT_SPEC.md](./EHS_FORMAT_SPEC.md). This does not close the streaming, memory, long-project scheduling or recovery backlog and does not begin Batch 005B.

### Batch 005A.6 — Independent instrument Arrangement integration complete

The current suite is **198/198** (all 159 baseline tests retained). Track-scoped patterns have stable identities separate from Arrangement clip identity, position, beat duration, source offset and loop state. The actual interface supports independent/default or explicitly linked duplicates, splits/trims, compatible moves, mixed audio/instrument ranges and pattern-aware undo/redo. Selected clips open the correct Piano Roll or Drum Sequencer; names, lengths, velocities, shared-pattern feedback and unlink actions operate on that pattern. Full-height track-colored clips have bounded note/drum previews and touch resize handles. Live lookahead and offline rendering share event/voice interpretation; the existing 25 ms / 150 ms transport is unchanged.

Automatic legacy migration is enabled after measured final-note-tail and empty-pattern PCM equivalence (zero error in the executed fixtures). Typed projects use schema 2 and required feature `instrumentClips`, while `.EHS` container version 1, asset deduplication, checksums and import limits remain intact. Real UI composition and touch checks passed at 360/390/430/768/1280 px. A fresh native Edge profile began with no autosave or assets, imported an archive, continued editing, saved/reopened a second archive and decoded WAV/MP3 with unchanged asset hashes. Chromium also verified distinct melodies/drums, silent gaps, sidechain, mute/solo and mastering. Source PCM remains shared; no dependencies were added. Physical devices, formal mastering certification and deployment are not claimed. See [BATCH_005A_6_REPORT.md](./docs/archive/batch-005a/BATCH_005A_6_REPORT.md).

**Next: Batch 005A.7 — Performance finalization.** Measure long mixed projects and background scheduling; bound decoded/preview caches; improve memory-efficient and chunked archive handling without raising limits; strengthen recovery; validate latency, accessibility and physical mobile/browser behavior. The measured 1.25x native audio-source restart discrepancy remains documented rather than hidden by quality-changing rounding.

### Recording Studio — Vocal & Live Instrument Overdub Workspace

**Status (Batch 005A.6C): first slice implemented**, not Session View. A **Recording Studio** workspace records one microphone input into ordinary Audio tracks using AudioWorklet PCM capture on the AudioContext frame clock, with arm, start position, count-in (1/2/4 bars), metronome, manual offset compensation (plus reported output/base/mastering-lookahead latency), default-OFF input monitoring, session-only backing-track selection, live waveform/peak meter, and multiple takes (activate, preview, trim, fade, gain, move, delete, open in Arrangement/Sample Studio). Takes are float32 WAV assets with additive `clip.recording` metadata and survive `.EHS` round trips. **Not implemented:** punch in/out, simultaneous multi-input recording, automatic input-latency measurement, comping, per-pad effects. Verified only with a synthetic oscillator stream; no physical microphone, Bluetooth or mobile hardware was tested. Original future-scope notes follow:

- Select backing tracks, arm an Audio track, play the Arrangement through headphones and capture microphone/live-instrument input.
- Store every take as a new immutable audio asset; place its audio clip on the shared Arrangement clock after measured input/output latency compensation.
- Keep multiple takes, simple trims/fades and detailed Arrangement editing without overwriting source recordings.
- Reuse existing asset IDs and portable `.EHS` audio packaging; recording/take provenance can be additive clip metadata after compatibility validation.
- Measure synchronization and latency with real devices; do not infer hardware capture accuracy from simulated input.

The new pattern/clip separation leaves instrument configuration and audio assets independent of Arrangement placement, so later overdubs can use normal Audio tracks alongside instrument clips.

### Next batch instructions

Track setup follow-up: **+ Track / + Sampler / + Drum Rack** now provide a name/color/playback-type dialog using the existing Audio, Sampler and Drum Rack engines. Bass/Synth remain user-selected names, not new synth implementations. Existing track headers/right-mixer strips offer Edit for name/color; type is fixed after creation to protect existing content. Sampler sample selection is required; empty Drum Racks are supported. Shared creation defaults preserve Sample Studio instrument workflows and existing project compatibility. The transport shows live Arrangement minutes:seconds.milliseconds next to musical position. Seven new regressions bring the full suite to **159/159**, with JSON/`.EHS` v1 persistence, time formatting, all three creation types, rename/recolor, reload/cancel, five viewport widths and browser clock behavior verified. No new archive/schema field is needed.

1. Keep Node-based model/DSP tests running in CI; confirm the configured GitHub Actions workflow after a user-approved push and retain browser signal/UI checks as integration coverage.
2. Before release, test real microphone permissions/capture and touch behavior on physical iOS and Android devices, and measure performance with long recordings and larger projects.
3. Preserve vanilla static deployment until an independently tested architecture migration is justified; GitHub Pages must continue working without a backend.
4. Verify at 360, 390, 430, 768 and desktop viewports; test physical devices separately before claiming mobile compatibility.
5. Continue Batch 005A from the tested checkpoint: finish large-archive memory strategy, bounded sample caches, long-project scheduling/export profiling and storage recovery. Batch 005B should prioritize physical iOS/Android touch/audio, browser compatibility, latency/synchronization, accessibility and responsive workflows. Keep independent loudness/true-peak certification and deployment of the approved release as explicit release gates.

### Agent continuation prompt (copy/paste)

> Read `IDEA.md`, `README.md` and the current source. Work on the first incomplete product batch in the roadmap, preserving static GitHub Pages deployment and the local-first, sample-driven workflow. Do not require external MIDI hardware/files. Implement real audio behavior, add/update tests, run available tests, verify desktop/mobile viewports, report actual measurements and remaining limitations, and update status only when the acceptance criteria pass. Do not claim unverified features. Ask before irreversible external actions or paid-service setup.

## 8. TEST PLAN

- Unit: project schema, tempo conversion, clip math, PCM/WAV encoding, sample trim/fade, gain, resampling, export settings, permissions adapter.
- Integration: AudioWorklet graph, internal note-event scheduling, storage roundtrip, project migration, asset relink, recording take lifecycle, mastering chain bypass.
- Browser: Chrome/Edge, Firefox, Safari (supported behavior), iOS Safari, Android Chrome. Test offline, reload, backgrounding, permission denial, low storage, large sample library, empty project, sample missing, decode errors.
- Audio golden fixtures: silence, sine wave, impulses, stereo correlation, clipping, dynamic range, latency drift, loop boundary clicks, sample-rate conversion and loudness reference files.
- Performance targets (initial engineering budgets, not promises): interactive startup under 3 s on typical desktop and 5 s on midrange phone on warm cache; smooth timeline pan/zoom near 60 fps; bounded cache; no audible dropouts for realistic 8-track mobile and 32-track desktop reference projects; log actual test hardware and limits.
- Accessibility: keyboard, screen reader labels, contrast, focus, reduced motion, 44px touch targets.
- Security: CSP, dependency audit, no secrets in client, no silent upload of user files, explicit permissions and data deletion.

## 9. PROJECT FORMAT TARGET (ILLUSTRATIVE)

```json
{
  "schemaVersion": 2,
  "id": "project-uuid",
  "name": "Example",
  "sampleRate": 48000,
  "tempoMap": [{"beat": 0, "bpm": 128, "timeSignature": [4, 4]}],
  "tracks": [
    {"id": "track-uuid", "type": "audio", "name": "Kick", "clips": [
      {"id": "clip-uuid", "assetId": "sha256-or-uuid", "startBeat": 0, "durationBeats": 4,
       "sourceOffsetSeconds": 0, "gainDb": 0, "fadeInSeconds": 0.005, "fadeOutSeconds": 0.005}
    ], "devices": [], "automation": [], "routing": {"output": "master"}}
  ],
  "assets": [{"id": "sha256-or-uuid", "filename": "My_Kick.wav", "storage": "linked-or-embedded"}],
  "master": {"devices": []}
}
```

Do not replace the current v0.1 JSON schema with this without an explicit migration.

## 10. UI STYLE

Premium dark production aesthetic, neutral charcoal surfaces, subdued track colors, mint/turquoise active controls, high-contrast waveform displays, crisp typography, minimal chrome, compact but accessible controls. Original brand, iconography and interaction design; **do not copy Ableton or iZotope proprietary assets, logos, preset libraries or visual trade dress**. Device panels are docked below arrangement. No Session View. Mastering is its own tab. Recording is prominently accessible everywhere.

## 11. RELEASE, PRIVACY AND COST

- Core static site can be hosted on GitHub Pages at zero hosting cost within platform limits. Larger samples must stay user-side by default; do not store user libraries in the repository.
- GitHub Pages is public hosting; never commit private sample libraries, recordings, tokens, `.env` secrets or personal projects.
- Offline/PWA caching must exclude sensitive audio unless explicitly chosen and documented.
- Browser storage is not guaranteed permanent. Warn about quota and eviction; encourage portable backups.
- Cloud accounts, Firebase, Cloudflare, Stripe, collaboration and paid tiers are optional follow-on features. They may incur usage charges.
- Validate licensing of MP3/FLAC/WASM components and third-party DSP packages before distribution.

## 12. VERIFIED IMPLEMENTATION SNAPSHOT — Batch 002 (browser smoke checks)

The app remains a no-build vanilla JavaScript static site. The sampler has imported sample assignment, automatic pitch estimation with confidence, manual root-note adjustment, gated/one-shot/loop modes, sample range, ADSR, transpose/fine tune, and an expanded five-octave, 16-bar piano roll. The editor includes note creation, selection, pointer move/resize, copy/paste/duplicate, quantize, undo/redo, velocity, time/key zoom, snap through 1/64 and snap-off, and sample preview keys. Sampler and Drum Rack instruments share the piano-roll editor.

The 16-pad Drum Rack has sample assignment, pad preview, keyboard triggering, per-pad volume/pitch/pan/mute, a selectable 16/32/64-step one-bar sequencer, and a pattern-duplicate action. Sequencer and piano-roll events use the same pattern data. Sampler and Drum Rack patterns are included in offline WAV rendering; the Drum Rack pattern length is inferred from its note events up to 16 bars. Track filter resonance and delay are applied by live and offline paths.

Browser checks on a local HTTP server verified: the main app and modules load; a Drum Rack renders all 16 pads; its piano-roll view renders without sampler-only controls; an edited piano note persists to the project and appears as an active step; a generated A4 WAV imports, is assigned to a pad, and offline WAV export completes; a sampler can be created from that sample, a piano note can be added, and pitch detection reports an A4 estimate; and the Drum Rack layout at 390px viewport width has no page-level horizontal overflow (the sequencer itself is intentionally horizontally scrollable). These are smoke checks, not audio-quality certification or device-level mobile tests.

At the time this Batch 002 snapshot was recorded, Node/npm were unavailable and its tests had not run. The current Batch 003 release-candidate status above records the later local Node.js 24.20.0 run: 36 tests passed; the configured remote Node.js 22 workflow is still pending.

Remaining roadmap gaps include sampler voice stealing/release behavior under all stop/seek conditions, complete time-signature-aware transport, and physical-device mobile verification. Batch 004 Phase 6 acceptance is complete for the tested fixture; independent standards validation, physical checks, and medium/large-project profiling remain unverified. JSON project export remains metadata-only; portable `.EHS` bundles referenced audio. Whole-buffer decoding and buffered archive creation remain resource limits. The mastering limiter and true-peak values are not formally certified. The folder adapter does not persist handles across sessions.

Update this checklist only after relevant test evidence is recorded. A feature existing in UI is not evidence that its audio behavior is complete.

## 13. NEXT IMMEDIATE ACTION

The [005B.5D closure](./BATCH_005B_5D_REPORT.md) resolved the mastering
repeatability blocker. Batch 005B.5E added the relative-path PWA manifest,
official app icons and versioned offline shell. Batch 005B.5E.1 then verified
user-approved safe updates, failed-install recovery, multi-tab blockers/cache
retention, and an actual local-Chromium offline production workflow. The
[5E.1 report](./BATCH_005B_5E_1_REPORT.md) and
[PWA architecture guide](./PWA_ARCHITECTURE.md) contain evidence and limits.
The 005B.5D source/built mobile workflow still passes its unchanged max 1e-4 /
RMS 1e-6 audio gates. The final regression results for this follow-up are
recorded in the 5E.1 report.

The current local browser scope is complete; do not infer remote deployment or
physical Android/iOS, Firefox or Safari acceptance. The next release step is an
approved Pages deployment followed by the platform checklist in
[PWA_ARCHITECTURE.md](./PWA_ARCHITECTURE.md). Treat deployment approval as a
separate gate. The PWA update does not implement a new instrument.

Additional phone take switching/metered preview, Sample Cancel/New and protected
replacement, visible shared sample transport, numerical export progress/cancel,
metadata/artwork release packaging and New/import/reload safety are verified.
Seven-size representative interactions remain distinct from exhaustive gesture
and physical-device acceptance.
Retain the historical [005B.5C report](./BATCH_005B_5C_REPORT.md),
[interaction matrix](./BATCH_005B_5C_ACCEPTANCE_MATRIX.md),
[mobile milestone](./BATCH_005B_5_REPORT.md),
[005B.5B follow-up](./BATCH_005B_5B_REPORT.md),
[prioritized audit](./BATCH_005B_5_MOBILE_UX_AUDIT.md),
[shared-effects report](./docs/archive/batch-005b/BATCH_005B_4B_REPORT.md),
[effect audit](./docs/archive/batch-005b/BATCH_005B_4B_EFFECT_AUDIT.md),
[EQ architecture](./docs/archive/batch-005b/BATCH_005B_4_EQ_ARCHITECTURE.md),
[design system](./docs/archive/batch-005b/BATCH_005B_2_DESIGN_SYSTEM.md) and
[005A.7C reliability](./docs/archive/batch-005a/BATCH_005A_7C_REPORT.md).
Continuous-context bounded scheduling and earlier medium/large measurements
remain the foundation; only the 4-track workload was remeasured in 005B.5D.
ZIP output is chunked but input collection/extraction remain buffered.
Physical-device/cross-engine acceptance and approved deployment remain gates.


## Batch 005A.7-UX — Instrument Workflow Cleanup

Drum Racks now start with one pad and grow with Add Pad (max 32); the Piano Roll has a fixed vertical keyboard (C4=MIDI 60, C#4 directly above). See BATCH_005A_7_UX_REPORT.md. Earlier notes mentioning a fixed 16-pad rack describe the legacy default.

The collapsible Piano Roll velocity lane shares note scroll/zoom, supports mouse/touch and selected-note relative changes, and writes the existing `note.velocity`. One drag is one Undo step. JSON/.EHS and actual instrument playback use that same field; the toolbar slider remains the default for new notes.

Batch 005A.7B adds explicit storage-failure recovery, chunked ZIP output and Worklet fault handling without a new production feature or UI redesign. See its report for measured benchmarks, unresolved long-export blockers and the modular transport/device/DSP handoff to 005B.

## Batch 005A.7C - Offline rendering closure

The 12-track controlled context render improved from 546.25 s to 66.18 s; the 24-track/five-minute context render completed in 192.70 s. Retain the single continuous DSP graph and quantum-aligned source windows: do not replace them with independent audio chunks. Cancellation closes the native context after graph retirement and silent draining. The mastering right-side polarity repair is an intentional audio-integrity fix, not a quality reduction.

Static deployment now has a deterministic content-versioned asset build and a Pages Actions workflow. Switch Pages source to Actions only when deploying an approved release; local source serving remains build-free. Version checking must never clear IndexedDB/local projects. The 005B handoff should preserve device/DSP boundaries, explicit fault notifications, snapshot export semantics, archive limits and the updated browser regression fixtures. Native memory samples include retained allocator/process overhead; keep low-memory physical-device budgets and non-Chromium verification as explicit 005B gates. See [BATCH_005A_7C_REPORT.md](./docs/archive/batch-005a/BATCH_005A_7C_REPORT.md) for exact evidence and limitations.

## Batch 005B.1 - Professional UX foundation

The running-workspace audit and official Live 12 workflow comparison are in
[BATCH_005B_1_UX_AUDIT.md](./docs/archive/batch-005b/BATCH_005B_1_UX_AUDIT.md). Project actions are grouped, Arrangement commands are
context-sensitive, browser categories call existing creation handlers, and track
effects have one owner in the bottom Device Panel. Instrument workspaces retain
source/pad/note editing and navigate back to Devices/Mixer instead of duplicating
their effect and track-gain editors. Master volume belongs to the right Mixer.
Native keyboard-accessible disclosures support project, contextual commands,
presets and device folding. Shared parameter primitives demonstrate real Utility
gain/pan knobs and a numeric-enabled width slider without a second DSP model.

005B.2 now expands the tested design tokens, controls, device skins and
focus/contrast review. 005B.4 adds actual FFT analysis, DSP
response curves and draggable EQ nodes using logarithmic frequency mapping;
waveform data is not a spectrum. 005B.5 handles full-screen phone editors and
bottom sheets with physical-device acceptance. Do not silently add automation,
Session View, a framework migration or a new project schema to these UI batches.

## Batch 005B.2 - Design system and reusable real audio controls

Shared actual-value rotary/slider/fader controls now cover Utility, Compressor,
Delay, Reverb, Saturation, Limiter and existing Sampler source filter/delay.
Device shells preserve stable focus/fold/scroll across rebuilds. The Mixer has
vertical faders, numeric/pan controls and true measured peak/reduction outputs;
hidden/offscreen meter DOM work is skipped. Track-dialog focus and shortcut
isolation are explicit. No second DSP model, parameter automation, new archive
schema or new processor is introduced.

The tested 35-workspace/five-width and synthetic Drum Rack/velocity/control touch
scope is complete. Native Edge verifies clean-origin .EHS restoration, decoded
WAV/MP3 and -12 dB live/offline Utility attenuation. Tokens exceed the selected
4.5:1 text/status contrast target; this is not a complete accessibility audit.
See [BATCH_005B_2_REPORT.md](./docs/archive/batch-005b/BATCH_005B_2_REPORT.md) for exact evidence and [BATCH_005B_2_DESIGN_SYSTEM.md](./docs/archive/batch-005b/BATCH_005B_2_DESIGN_SYSTEM.md)
for tokens/API/units. Compact density is completed in 005B.3 below; physical/
cross-engine testing and dedicated phone architecture (005B.5) remain staged;
the graphical EQ is implemented in 005B.4 below.

## Batch 005B.3 - Compact production workspace workflows

Arrangement now defaults to 84 px tracks, independently expands/resizes to
220-400 px and aligns header/lane/right Mixer using one authoritative row
height. Expanded Earlier/Later actions reorder stable track objects through
Arrangement history. Compact/expanded Mixer volume uses the same native range
and actual project parameter. Device Panel height supports keyboard/touch/cancel
and compact device presentation. Layout preferences are transient, not schema
changes.

Piano Roll separates note/view/edit groups from source configuration. Drum Rack
emphasizes the existing selected-pad workflow. Sample Studio follows capture,
edit, process, preview and save; Recording prioritizes backing/arm/record/review
with advanced configuration folded but Stop/recovery visible. Mastering shows
actual module order, Output gain then fixed Limiter; Export separates audio,
release information and packaging from editable .EHS.

The full suite is 283/283. Five-width browser tests measured zero header/lane/
Mixer top delta at 300/84 px, exercised panel resize/cancel and Piano Roll touch
creation/movement/pitch/resize/scroll/Undo/Redo with no extra notes. Synthetic
recording faults/timing, clean-origin instrument .EHS and decoded WAV/MP3 passed.
Shared controls now commit discrete changes through existing native handlers;
Piano Roll keeps dragged nodes mounted through synthetic clicks.

See [BATCH_005B_3_UX_REPORT.md](./docs/archive/batch-005b/BATCH_005B_3_UX_REPORT.md) for exact measurements and limitations, and
[BATCH_005B_3_WORKFLOW_AUDIT.md](./docs/archive/batch-005b/BATCH_005B_3_WORKFLOW_AUDIT.md) for the before/after and official Live references.
The graphical EQ/real spectrum is implemented in 005B.4 below, not new DSP or
Session View. Physical devices, non-Chromium and the full 005B.5 phone
architecture remain open gates.

## Batch 005B.4 - Interactive EQ and actual FFT

The shared SVG/Canvas editor now represents four track bands or six master
bands plus cuts using native Biquad response, logarithmic valid-Nyquist
coordinates and exact selected-band controls. Mouse/touch/cancel, keyboard,
Shift-fine, wheel/visible Q, bell/shelf, enable and selected-default reset edit
the existing authoritative settings. Track bell/shelf/enable capabilities are
optional additive fields; JSON/.EHS container 1 and project schemas 1/2 remain
unchanged. Master bypass intentionally fixes the old residual cut filtering.

Lazy local Pre/Post branches measure actual live-engine audio; master taps
follow reordered modules and exclude downstream output gain/final limiting.
Mono FFT has configurable size/smoothing, decaying peak hold, On/Off, a separate
dBFS axis and explicit resolution. It is not LUFS or complete stereo power;
anti-phase content can cancel. 005B.4B adds local taps for live Sample Studio and
Mastering B auditions; offline exports do not provide live taps. Never substitute final-output analysis under a Pre-EQ
label. Existing actual compressor/limiter/multiband reduction meters remain.

All 283 previous tests plus 15 additive Node tests pass (298/298). Native
deterministic signal checks, five-width synthetic graphical interactions,
live spectrum/lifecycle and empty-origin portable/export checks have measured
results in [BATCH_005B_4_REPORT.md](./docs/archive/batch-005b/BATCH_005B_4_REPORT.md). Retain the tap/probe/disposal contracts in
[BATCH_005B_4_EQ_ARCHITECTURE.md](./docs/archive/batch-005b/BATCH_005B_4_EQ_ARCHITECTURE.md) during 005B.5. Visualization timings are not
audio-thread CPU or physical-phone budgets. Full phone workspace architecture,
physical-device and non-Chromium acceptance remain explicit next-stage gates.

## Batch 005B.5 - Mobile production foundation (incomplete)

The intake baseline of 310 tests is preserved; five additive navigation/history/
gesture rollback tests bring the Node suite to 315. This milestone adds:

- Compact mobile transport, Tempo disclosure, Project access and seven-workspace
  bottom switcher with bounded transient Back history. Desktop UI is retained.
- Existing wired editors expand without duplicating parameter/audio state.
  Expanded Piano Roll retains its tools, velocity lane and scroll across local
  note-edit redraws. Done/Back/Escape exit and keyboard focus stays in the editor.
- Draw/move, additive Select and Scroll Piano Roll modes. Native scrolling can
  begin over notes in Scroll mode; cancellation restores notes/velocities and
  exact Undo/Redo history rather than committing cancelled edits.
- Mutually exclusive Arrangement range/clip-edit modes and larger mobile step
  cells. No scheduler, sample source, clip/pattern or pad identity changes.
- Busy recording navigation guard, including sample microphone acquisition.
  Existing Recording Studio interruption saves dry buffered PCM; no claim that
  the OS permits background recording.
- Hidden/obscured EQ analyzers detach while another expanded editor covers them.

At the 005B.5B checkpoint the complete smartphone workflow was not yet verified.
005B.5B adds shared section actions with exact track/time bounds, scroll-safe
clip edges, pointer cancellation/lost-capture handling and an expanded
selected-track Mixer that retains state through Mute/Solo rerenders. Five more
tests bring the suite to **320/320**. Real 390px touch acceptance covers zoomed
move/trim, loop/seek, mixed section duplication/paste and Mixer/device controls.
A 1-32-pad test covers safe removal, orphan mappings and exact reload.
Actual phone-width .EHS/WAV/MP3 downloads pass numerical restoration checks in
isolated native Chromium. Large test payloads use lossless base64 transport
instead of expensive numeric arrays; this is a harness fix, not an archive/DSP
or audio-quality change.

The later [005B.5D closure](./BATCH_005B_5D_REPORT.md) verifies the connected
22-step workflow, numerical repeatability/restoration and high-value
Sample/Recording/Master/Export/project variants in Chromium, plus the
representative seven-size matrix. Exhaustive gestures remain separate. Visible zoom
controls remain the musical pinch alternative; there is no dedicated pinch
handler. Android, iPhone, Firefox and Safari remain untested.
See [the milestone report](./BATCH_005B_5_REPORT.md) for actual browser/audio
measurements, phase status and cross-workspace regression checklist.

## Batch 005B.4B - Shared effects, live previews and safe transport

The measured 298-test baseline is preserved with 12 additive tests (310/310).
Sample and track devices share scalar definitions, shells and units; sample
EQ reuses the four-band native-response editor and actual local FFT. Mastering
retains its six-band EQ and different multiband/limiter DSP, using the same
interaction primitives rather than a second settings model.

Sample gain/device edits update a running preview; ordinary edits retain its
source and graph. Order/bypass/add/remove retain the source but can reset tails.
Original A/B is dry. Save renders original editor data plus current processing
once, not an already-baked preview. Region/fades/reverse/normalize/speed/pitch
remain honest prepared-buffer operations on Preview, not continuous live DSP.
Automatic crossfaded prepared-buffer replacement is not implemented.
Synced sample delay follows authoritative project BPM in the existing preview
graph and in Save, including tempo changes before song playback has initialized.

Master B uses the prepared pre-master song through the shared live mastering
graph. Cached waveform/loudness/stereo readings and level matching become stale
after edits and require a new render; song edits invalidate the prepared source.
Active meters/EQ taps refer to the real audition graph. A bypasses mastering;
audition monitor modes/matching do not enter export.

Shared compact rotary/numeric controls extend to sampler ADSR/tuning and drum
pad gain/pitch, retaining pan/faders/regions/velocity as positional controls.
New-voice settings are labelled as such. Sampler legacy delay displays ms but
stores seconds. Recording backing monitoring mix updates during idle backing
playback as well as capture; captured microphone PCM remains dry.

One Space router chooses sample/master preview, idle recording backing, or
Arrangement song playback (also in instrument and export workspaces). It
excludes focused native/editable controls and duplicate starts, prevents
handled page scroll and safely blocks busy recording/unsaved-take states.
Explicit recording controls remain separate; no pattern-only transport or
Session View is invented.

The [effect audit](./docs/archive/batch-005b/BATCH_005B_4B_EFFECT_AUDIT.md) and
[verification report](./docs/archive/batch-005b/BATCH_005B_4B_REPORT.md) contain the before/after
inventory, numerical audio/portability evidence and cross-workspace checklist.
Retain this review principle in future reports: Arrangement, Sample Studio,
Sampler/Piano Roll, Drum Rack/Sequencer, Recording, Mastering and Export must
all be considered for shared control/preview changes.

005B.5 still owns dedicated mobile navigation/expanded editors and physical
phone/cross-engine acceptance. Buffered long-sample preparation and topology/
impulse changes must not be presented as seamless or cost-free. No mandatory
backend, new dependency, archive-version change or audio-quality reduction.

## Batch 005B.5F — Mobile focus/performance and scrollbar checkpoint (incomplete)

The current source adds a shared focus surface over existing editor DOM,
optional landscape suggestions with remembered per-workspace choices, a
touch/mouse Sampler keyboard, banked Drum Rack pads, live AudioEngine preview
voice methods and shared standard/WebKit scrollbar styles. Focus presentation
does not copy project parameters or construct parallel audio graphs. Pad IDs,
Sampler settings, effect routing, project storage, `.EHS` v1 and PWA behavior
remain unchanged.

The integrated Chromium browser verified focus entry/exit, orientation prompt
choices and remembered focus/continue behavior, plus Arrangement layout at
320x740, 360x800, 390x844, 430x932, 768x1024, 1280x900 and 844x390. Fourteen
added unit tests exercise preferences, pointer/sustain/cancellation races,
pad bank mapping, source-routing parameters and instrument event scheduling.
A separate browser check used the production `AudioEngine.render()` and a real
`OfflineAudioContext`: Sampler PCM measured 261.58 Hz for MIDI 60 with root
MIDI 69, and Drum Rack PCM measured 879.97 Hz for a 440 Hz sample pitched up
an octave. The later 005B.5F.2 continuation also measured live Sampler/Drum
output with an advancing 48 kHz AudioContext, verified note release,
cancellation, simultaneous pads, mute, track EQ and a 32-pad bank switch, and
restored the instrument settings and two sample assets through a clean-origin
`.EHS` import. The live browser measurements used synthetic pointer events,
not physical-device input. Installed Edge
156.0.4314.56 and Firefox 153.6.0 produced before/after scrollbar-probe images
and full-app after screenshots; these were visual/headless checks only, not
native scroll interaction, standalone-PWA or physical-device tests.

The full cross-workspace audit, actual scroll-thumb/wheel/keyboard/touch
acceptance, recording/sample/mastering/export workflows, native pointer
capture, AudioContext suspension/resume through a trusted gesture, and
physical-device/browser visual comparison remain open. See the
[5F.2 acceptance report](./BATCH_005B_5F_2_REPORT.md), [5F report](./BATCH_005B_5F_REPORT.md), [workspace audit](./BATCH_005B_5F_MOBILE_UX_AUDIT.md) and
[performance-mode guide](./MOBILE_PERFORMANCE_MODES.md). Do not mark the batch
complete until those acceptance gates pass.

The 005B.5F.3 continuation adds stage/module navigation to Sample Studio,
Mastering and Export focus, pins the existing workspace actions/transport, and
releases track-owned sources on instrument removal or source-setting changes.
The source-app Chromium checks are partial and do not close connected recording,
meaningful-audio export, built-app, trusted-input or physical-device gates.
See [BATCH_005B_5F_3_REPORT.md](./BATCH_005B_5F_3_REPORT.md) for the updated
acceptance table and explicit blockers.

The 005B.5F.4 continuation addresses mobile clip editing with tap selection,
long-press/explicit Move, Trim handles, blank-lane pinch zoom and playhead-grid
Sample Browser insertion. Chromium touch emulation verified a snapped move and
trim, pinch anchor preservation and cancellation; the deterministic built app
received a load/overflow smoke check. Cross-track moves, mobile gesture
Undo/Redo, all-viewports connected workflows, physical-device input and
remaining focus/lifecycle acceptance are still open. See
[BATCH_005B_5F_4_REPORT.md](./BATCH_005B_5F_4_REPORT.md) and
[MOBILE_ARRANGEMENT_GESTURES.md](./MOBILE_ARRANGEMENT_GESTURES.md). Do not
mark 005B.5F.4 complete based on these partial checks.

The 005B.5F.5 continuation verified source-app clip selection, explicit and
long-press movement, start/end trimming, compatible and rejected cross-track
drops, Duplicate/Delete, and their Undo/Redo paths at 390x844. The deterministic
build verified long-press movement, Undo/Redo and end trim; all seven requested
viewports received layout-only overflow checks. Host-side mobile browser
fixtures now reload after setting the mobile viewport so the app initializes
with the intended breakpoint. Connected Sample/Recording/Mastering/Export
workflows, pointer cancellation/lost capture, full multi-viewport gestures,
clean-origin connected `.EHS`, PWA regression and physical-device input remain
open. See [BATCH_005B_5F_5_REPORT.md](./BATCH_005B_5F_5_REPORT.md) and the
[user-led physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).

## QA-01.1 extended continuation

The source implementation now captures two-finger Arrangement gestures across
the ruler, clip, loop and lane surfaces; shows a floating, high-stack clip
preview during downward moves; prevents the wide playhead hit target from
blocking clips; and recovers the PWA notice when an approved build cannot be
confirmed. Sample Browser updates preserve the active filter, repeated file
imports reuse the matching local asset, and Remove only hides a library entry
while showing active reference counts and retaining audio bytes. Mobile text
controls are 16px, the single existing transport header sticks during page
scroll, compact effect cards can open their unchanged controls in an expanded
editor, and the Device Panel uses its shared height setting rather than a
second inline height.

Source Chromium at 390x844 verified imported-sample search/refresh, non-
destructive removal with one live clip reference, downward cross-track
movement, pinch over a clip and ruler, cancellation over the loop, and compact/
expanded EQ access. Desktop Chromium verified Device Panel pointer resizing
from 320px to 400px. New Node tests cover gesture cancellation and PWA
confirmation timeout/recovery. These checks are synthetic browser evidence,
not trusted phone input or an installed-PWA retest. See
[QA-01.1 report](./QA-01_1_EXTENDED_REPORT.md); physical iPhone, installed
iPhone PWA and Windows PWA retests are still user acceptance gates.

## QA-01.2 continuation - 2026-11-01

Import now separates decoding from live context activation, refreshes each
successful picker result and restores unreferenced stored samples lazily.
Arrangement pinch updates actual ruler/grid/clip/marker geometry rather than
stretching text; its normal mobile transport replaces redundant Focus layout.
Shared horizontal devices retain the approved graphical EQ/FFT and all native
DSP controls. Compact cards are 320px high, with widths appropriate to their
content; six-column Compressor composition fixes measured content overflow.
Expanded desktop/mobile editing uses the same DOM/state. Mastering retains
its real module order and graphical feedback.

Nine original deterministic factory WAVs, lazy source assignment and empty
instrument guidance now support first-use production without imported audio.
Versioned shell caching and referenced-only `.EHS` embedding preserve offline
portability. The footer reports loaded HTML build identity; same-loaded-version
worker approval completes without a needless reload or weakened safety check.
A real connected recording/orientation error from detached Focus dialogs was
fixed and covered by a browser regression.

Validation: 354 Node tests, 147 syntax checks, clean diff hygiene and matching
79-asset builds `4dfe931160a404bdb167`. Chromium measured real Sampler/Drum audio,
Master FFT/limiter/render, saved/recovered takes, unchanged original Sample
bytes, non-silent WAV/MP3 with progress/cancel/retry, clean-origin connected
`.EHS`, actual worker transitions and offline factory playback. Seven-size EQ
interactions and final all-band desktop/mobile sweeps passed.

This remains incomplete acceptance, not physical iPhone closure. Fresh musical
touch/lifecycle, deliberate worker delays, full artwork/release regression,
dedicated Edge/WebKit and installed/physical-device checks remain open.
See [QA-01.2 report](./QA-01_2_REPORT.md) and
[user test checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).

## QA-01.3 continuation - 2026-11-02

The Sample Browser now has separate Factory/User roots and nested User folders,
with in-app create/move/rename/remove dialogs, safe relative-path ZIP sample
packs, import progress/cancellation and locally persisted folder metadata.
Referenced audio remains in the existing IndexedDB store; the library tree is
not part of `.EHS`. The Arrangement now presents a fixed 84px Master row using
the existing master volume and post-mastering stereo output taps. Pressing
Stop while playing holds the current position; pressing it again returns to
the beginning.

The full Node suite passes 359/359. Two deterministic builds match at
`b016c028fb6c25deb17f` (80 assets). Source and built Chromium checked nested
ZIP import, folder operations/reload persistence, Master selection and output
meter response, and repeat-Stop behavior. Source layout checks covered
320x740, 360x800, 390x844, 430x932, 768x1024, 1280x900 and 844x390. A source
touch-move attempt received `pointercancel` before moving its clip; mobile
Arrangement gesture acceptance therefore remains open. Physical devices,
installed PWA, and a connected clean-origin `.EHS` round trip were not tested
in this continuation. Official competitor-documentation search was blocked by
an HTTP 504 response.

See [QA-01.3](./QA-01_3_REPORT.md), [Sample Library](./SAMPLE_LIBRARY.md) and
[the physical-device checklist](./MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md).
# QA-02 continuation — 2026-12-18

QA-02 verified the Sample Library's real file, directory and nested ZIP inputs,
content deduplication, preview/insertion and safe removal against project asset
references; Sample Studio save/reuse; Sampler/Drum Rack assignment and preview;
and 1/64-note duration entry. A shared event observer now records successful
instrument note/pad starts and releases without triggering duplicate audio.
The Node suite passes 372/372, and a built Chromium audio audit measured
live/offline instrument equivalence, exact legacy PCM migration, EQ/Master
behavior, cancellation cleanup and limiter output. QA-02 remains incomplete
because the connected performance-mode UI path, integrated export/.EHS flow,
physical device, cross-browser and PWA acceptance remain unverified. See
[QA-02 report](./QA-02_REPORT.md) and [Loop Studio specification](./LOOP_STUDIO_SPEC.md).

Roadmap is now QA-02 Sample and Instrument Production; QA-03 Loop Studio and
Recording Studio plus Reliability Gate; QA-04 Professional UI & UX Overhaul
across every workspace; QA-05
Integrated Release Acceptance; REL-01 Release and Commercial Readiness; v1.0
Stable Release; and v1.x Advanced Instruments, Effects, MIDI and Plugins.

### QA-04 — original planned scope (historical)

Professional UI & UX Overhaul across **all** workspaces: Arrangement, Mixer,
Master track, Sample Browser, Sample Studio, Sampler, Piano Roll, Piano
Performance Mode, Drum Rack, Step Sequencer, Drum Performance Mode, Loop
Studio, Recording Studio, Mastering Studio, Export Studio, project management,
PWA navigation/update UI, and all shared controls and Device Racks. Acceptance
must include real desktop and mobile browser use, screenshot inspection, visual
defect detection, functional interaction, fixes and retesting. CSS/overflow
checks alone do not satisfy this phase. The owner has since authorized QA-04;
current implementation and remaining scope are in QA-04_REPORT.md.

# QA-03 continuation — 2026-12-19

QA-03 adds an initial Loop Studio workspace over project Sampler/Drum Rack
tracks, AudioEngine transport and the shared performance event stream. Fixed
instrument pattern captures are editable and portable; bounded cycle math
supports independent 3- and 4-bar lengths. This remains a partial foundation.
Microphone/audio-loop capture, audible metronome, direct Arrangement transfer,
complete overdub undo, and full layer mixer/effects are outstanding. Recording
Studio was audited and remains the existing separate backing-track/take
workflow; it received no substantial completion change in this continuation.
See [QA-03 report](./QA-03_REPORT.md). QA-04 has not been started.

# QA-03 Completion continuation — 2026-12-19

Sampler and Drum Rack instrument-loop capture now has connected source/built
browser evidence, automatic fixed-length commit, session undo/redo, loop-only
Arrangement isolation, and an explicit independent-pattern copy into
Arrangement. Offline render measurements are recorded in
[QA-03 Completion](./QA-03_COMPLETION_REPORT.md). Microphone and audio-sample
Loop layers, live/physical output, long-cycle drift, interruption recovery,
full Recording Studio microphone regression, mobile/PWA and physical-device
acceptance remain open. QA-03 is incomplete; QA-04 has not been started.

# QA-03 Audio Loop & Production Closure — 2026-12-19 (historical, superseded)

## QA-03 Final acceptance continuation — 2026-12-19 (superseded)

The live browser output tap was corrected to observe the production Master
post-analyser rather than the zero-gain meter sink. Trusted CDP playback now
measures non-silent production PCM for Audio Sample Loop, Sampler pattern and
synthetic microphone Loop playback. The full Node suite passes 383/383 and two
builds match at `b7d55c79fe903d772281` (83 assets). Drum Rack live output,
recording interruption/storage recovery, browser timing, full connected
production, PWA and current-candidate physical acceptance remain open. Decision
B: test candidate with environment-limited acceptance; QA-03 remains incomplete.
See [QA-03 Final](./QA-03_FINAL_REPORT.md), superseded by the consolidated
[QA-03 Reliability report](./QA-03_RELIABILITY_REPORT.md).

## QA-03 Reliability Gate continuation — 2026-12-19

Reliability work fixed duplicate Loop audio events at scheduler boundaries and
instrument layers that previously stopped repeating after their own first pass.
Instrument takes now carry stable IDs, saved takes can be removed individually,
and all Loop layers can be copied to Arrangement in one undoable operation.
The full Node suite passes 388/388. Source Chromium verifies live Master PCM for
Audio Sample, Sampler, Drum Rack, and synthetic microphone playback. Injected
Recording Studio and Loop microphone permission/storage failures retained
recoverable PCM, produced recovery WAVs, released synthetic streams, and retried
exactly once. A ten-minute simulated scheduler run met exact 3/4-bar counts.
Other critical fault cases, complete connected export/clean-origin archive,
actual PWA update blockers and device acceptance remain open. Decision B; see
[QA-03 Reliability](./QA-03_RELIABILITY_REPORT.md). That was a historical checkpoint; QA-04 is now in progress.

Audio Sample Loop layers now reference existing assets and retain exact source
frames. Microphone Loop capture reuses the Recording Studio AudioWorklet PCM
path and supports fixed-length/user-ended captures, saved dry PCM, session take
history and Arrangement copies. Source Chromium verified synthetic 440 Hz
capture, frame counts, playback/transfer isolation and an in-memory `.EHS`
round trip; Node tests pass 383/383. Live output remains unresolved because
the headless output context was suspended and RMS was zero. Device/storage
recovery, persistent history, long-cycle transport, full production workflow,
PWA and physical-device acceptance remain open. The earlier product vision and
batch ledgers above remain historical evidence, not replacement instructions
for this current implementation state. See
[QA-03 Audio Closure](./QA-03_AUDIO_CLOSURE_REPORT.md).

## QA-04.5 architecture and roadmap preservation

One AudioEngine and musical clock continue to own scheduling. Sounding sources
must survive a delayed scheduler wake. New processing preserves available original
PCM, bounds work and retires stale owners. Browser acoustic AEC is distinct from
digital isolation and from application reference-based echo cancellation. Never
label length fitting or transient detection as validated internal audio warping.
Current acceptance authority remains QA-04_REPORT.md, with new evidence qa045.

Preserve the post-v1.0 roadmap: professional synthesizers/bass and sound libraries,
advanced FX, automation envelopes, expanded existing sidechain, groups, sends and
returns, advanced warping, take comping, optional MIDI/controllers/MIDI Learn,
sustain/pitch/modulation, optional browser plugin architecture and an optional
local desktop bridge for compatible external VSTs. Native VST binaries do not run
directly inside the static browser application. No mandatory external MIDI/backend.

## Prior QA-04.5 checkpoint (historical)

Runtime `6830c97b46b0eed74675`; **B — QA-04 SUBSTANTIAL PARTIAL COMPLETION**.
See [current delivery](./docs/QA045_REPORT.md) and
[remaining gates](./artifacts/qa04/qa045/remaining-release-gates.json).
Production improvements and original/derived Smart microphone assets are present;
Smart instruments, accepted warp/AEC and full engineering matrices remain open.
Older checkpoint labels above are historical. The agreed post-v1 roadmap and
permanent original EggHeadStudio design identity remain unchanged. QA-05 has not
started. No commit, push or deployment.

## Current QA-04.6 checkpoint - 2026-12-21

Candidate `e0f186ea84326ba602a2` completed the scoped frozen-source final regression. **B - substantial partial completion**; see docs/QA046_REPORT.md and the QA046 delta ledger. Smart editable instruments/refit, shared reversible input processing, rhythmic-only correction and independent Loop duplication now extend the sample-first production path. Experimental DSP does not replace ordinary engineering acceptance. The local acoustic prototype failed desired-signal protection and is disconnected; robust Speaker Recording remains an explicit product objective. Complete latency/interaction/resource matrices and physical/human acceptance remain open.

The permanent original Comic-Tech Lite identity, shared tokens/components, unchanged official logo/icons, existing sample-first philosophy and agreed post-v1 roadmap remain mandatory. No backend/account or second transport clock is introduced. No commit, push, deployment or automatic QA-05.

### QA-04.6 owner addendum - permanent discoverability

Loop Studio presents Free / Fixed / Smart as visible new-layer capture defaults and exposes actual per-layer overrides. Smart Loop length fitting, Boundary Auto Sync, experimental Intelligent Audio Sync and microphone input profiles are distinct controls. Keep the primary Record/Finish path direct on desktop/mobile and preserve circular performance tiles. Master output uses the actual export renderer and visible waveform pixels; errors retain actionable recovery and diagnostics. Verify the loaded build before assigning a hosted regression to current local source. No automatic deployment or storage reset.
