# EggHeadStudio Portable Project (`.ehs`) Format

## Optional QA-04.2 Loop recording-click settings

`project.loopStudio.clickMode`, when present, is `off`, `count-in`, `take` or `continuous`.
`project.loopStudio.clickVolume`, when present, is finite and between 0 and 0.5.
Missing values retain the existing during-take click and 0.15 level. These are
recording/output preferences, not new audio assets or processing baked into PCM.
The portable format version stays 1; old projects without these fields still load.

Loop layer removal changes membership and Loop-owned material, not project-track
identity or shared IndexedDB files. Exports include referenced audio as before;
unreferenced local library audio is not implicitly added to an EHS. Undo history
is session-scoped and is not part of the archive. Refer to LOOP_STUDIO_GUIDE.md
for Clear, Remove and individual take semantics.

Version 1 is a ZIP-compatible, self-contained project archive. It is generated and opened locally by the static browser application; it does not require a server or account.

## Archive layout

Required entries:

```text
manifest.json
project.json
README.txt
```

Optional entries:

```text
assets/audio/<sha256>.<extension>
assets/artwork/<sha256>.<extension>
assets/artwork/original-<sha256>.<extension>
presets/<safe-name>.json
```

`project.json` preserves the existing project model and references audio by asset ID. The `manifest.json` binds those IDs to embedded audio records and describes the project schema, artwork, presets, compatibility, and every payload file. Payload records contain byte length and lowercase SHA-256. Audio is deduplicated by content hash, stored without ZIP compression to avoid pathological ratios for silence and already-compressed media, and embedded losslessly. When an original source file is unavailable but a decoded buffer is available, the archive stores a 32-bit float WAV without downsampling. Saving from the application includes every custom mastering preset currently stored in that browser's local preset library.

The Sample Library's folder hierarchy and browser selection are separate
local-browser organization metadata and are not serialized into `.EHS`.
Archives include only audio assets referenced by the project; they do not
export the entire User Library. See [Sample Library](./SAMPLE_LIBRARY.md).

Version 1 manifest fields include:

- `format: "EggHeadStudioProject"` and `formatVersion: 1`.
- `applicationVersion`, `projectSchemaVersion`, `projectId`, `projectName`, timestamps, and a minimum-application compatibility marker.
- `assets`: asset ID to archive path, size, SHA-256, source name, MIME type, and optional source sample-rate/channel details.
- `artwork` and `artworkSource`: prepared and original cover records when present.
- `presets`: custom mastering preset names and paths.
- `files`: path, size, and SHA-256 for each entry except the manifest itself.
- `limits`: payload byte count and file count.

The manifest is descriptive, not a cryptographic signature: SHA-256 detects accidental or malicious modification relative to the manifest but does not prove who created the project.

## Master and export state

`project.json` carries the ordinary project model, including the ordered
`masterFx.effects` chain and optional `masterRange: {startBeat, endBeat}`.
These are project fields inside the existing formatVersion 1 archive; adding
them does not change the `.EHS` container version or invent a parallel audio
graph. Projects that predate `masterFx` use an empty chain, and projects that
predate `masterRange` retain full-song export. A present range must have a
finite non-negative start and an end at least one beat later. See
[Master Track and Export Range](./docs/MASTER_EXPORT.md) for render and loop
semantics.

## Import validation and migration

Import checks ZIP directory/header agreement, UTF-8 paths, duplicate entries, local-record overlap, CRC-32, SHA-256, declared sizes, required files, project references, image signatures, preset references, and supported compression methods before accepting the project. Encrypted, symbolic-link, multi-disk, ZIP64, traversal, and unsupported-path entries are rejected. The importer enforces a 256 MiB compressed archive limit, 512 MiB total uncompressed limit, 4,096 entries, a maximum 200:1 per-entry compression ratio, a 16 MiB project JSON limit, and 2 MiB manifest/preset JSON limits. Artwork is limited to 25 MiB per image.

Schema 0/legacy project objects are migrated to schema 1 on import. Schema 2 is reserved for projects containing typed instrument clips; a schema-2 archive must declare `compatibility.requiredFeatures: ["instrumentClips"]`. Archives with schema 2 are rejected by older application versions that only support schema 1. Invalid or unknown schema versions are rejected without replacing the active project. Every referenced audio clip, sampler, and Drum Rack pad asset must be present. Conflicting local asset IDs are remapped after content comparison rather than overwriting different cached bytes. Decoding and validation are staged before a single IndexedDB write transaction and project swap. Imported artwork is stored under project-scoped keys; project data without artwork clears stale artwork keys.

## Optional audio-clip editing metadata

Archive format remains **version 1**. Projects without typed instrument clips use project schema 1; projects with typed instrument clips use project schema 2. Existing audio clip fields keep their meanings: `bar` is the Arrangement start in bars (four beats per bar), `start`/`end` are source seconds, `rate` is source playback rate, and a loop clip's `duration` is its Arrangement duration in seconds.

Non-destructive slicing can add these optional, finite, non-negative numeric fields:

- `loopOffset`: source seconds elapsed from the loop's source start, wrapped within `end - start`. It preserves the phase when copying or splitting a loop.
- `envelopeOffset`: Arrangement seconds elapsed within the original clip's gain/fade envelope.
- `envelopeDuration`: original envelope duration in Arrangement seconds, so a partial copy does not restart or stretch its fades.

Missing offsets default to zero; missing envelope duration uses the clip's normal duration. Both live and offline scheduling consume these fields. Import rejects invalid optional numeric fields before replacement. Existing v1 archives remain readable. Older app revisions may ignore the new fields and therefore play sliced loops/fades differently; forward playback equivalence with older renderers is not guaranteed.

Selection, clipboard, insertion marker and panel layout are transient workspace state, not portable project fields. Project loop start/end remain bar-based. The application supplies safe defaults for missing/invalid legacy loop fields without changing the general JSON parser's round-trip behavior.

## Optional Loop Studio definitions (QA-03)

The additive `project.loopStudio` object uses `{version: 1, layers: [...]}`.
Each current layer entry contains a stable `trackId`, integer `bars` from 1 to
16, and `phaseBars` in `[0, bars)`. A microphone layer may include
`sourceType: "microphone"`; audio sample layers use the referenced Audio track
and ordinary audio clips. Audio clip source regions may persist integer
`startFrame`, `endFrame` and `sourceSampleRate` alongside compatible seconds
fields. Captured take metadata remains attached to the ordinary recording clip
and its audio asset ID. There is no separate Loop audio database. The importer
validates the version, unique track references, length/phase bounds, source
frame/rate mapping and that each referenced track exists. Older projects
without this optional object load unchanged. The EHS ZIP container stays
version 1 and project schemas stay 1/2. Future loop metadata versions remain
unsupported until explicitly migrated.

Optional `loopStudio.autoSync` and each layer's `autoSync` carry the global
default and per-layer override. Unsynced Free recording clips preserve
`freeDurationSeconds` (captured frames divided by sample rate) and
`freePhaseSeconds`, independently of the integer musical reference length.
Musical layers still use `loopBars`/`phaseBars`. Source PCM and frame boundaries
are authoritative; no tempo estimate or BPM edit rewrites audio bytes.

`loopStudio.backing` optionally contains `mode` (`off`, `whole`, `range`),
zero-based `startBar`/exclusive `endBar`, `repeat`, `level` and selected `trackIds`.
The selected range is bounded to 64 bars. Playback derives backing clips without
serializing duplicate clips/audio or changing mixer/effect settings. Deleting a
track removes its Loop and backing references.

Captured instrument notes preserve `takeId` and optional stable `padId` alongside
ordinary MIDI-note/velocity/time fields. Saved recording clip IDs and take
metadata remain addressable after reload. Arrangement copies have independent
instrument pattern/note IDs and shared audio references; Free copy phase is
represented by the ordinary source-region `loopOffset`. General Undo stacks are
session memory and are not serialized into the archive. Mixed-source built UI
round-trip and raw source SHA-256/samplewise-render evidence is recorded in the
[current QA-03 ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).

## Optional track EQ capabilities (additive, Batch 005B.4)

Track EQ effect `params.bands` entries may include `type` (`peaking`, `lowshelf`
or `highshelf`) and boolean `enabled`. Missing fields mean the legacy peaking
type and enabled state. Optional boolean `params.lowCutEnabled` and
`params.highCutEnabled` default to true. Existing frequency, gain and Q fields
keep their meanings; disabling a band preserves its stored gain. Shelves ignore
Q in native Web Audio; the stored Q is retained for switching back to a bell.
Master EQ retains its existing normalized six-band/cut settings.

These are preserved by JSON, chain presets and portable .EHS serialization.
Container v1 and project schemas 1/2, PCM assets, integrity checks and archive
limits are unchanged. Older renderers may ignore the additive fields and play
them differently; no forward audio equivalence with older code is promised.
Graph selection, FFT size/smoothing/hold, analyzer On/Off and drawing statistics
are transient workspace state and are not written into the archive.

Batch 005B.4B live sample/master audition graphs and Spacebar pause offsets are
also transient; they add no project fields or container version. Sample Studio
Save produces one processed float-WAV library asset using the existing asset
format. That asset can be referenced by audio clips, Sampler and Drum Rack
without serializing or applying its editor processing a second time. Unsaved
sample editor history is not a portable project asset. Mastering audition uses
the existing authoritative mastering settings; only those settings, not cached
analysis or a separate live-preview model, belong in the project.

## Typed instrument clips (project schema 2)

Project schema 2 supports `track.patterns` and Arrangement clips tagged `kind: "instrument"`. A pattern has a non-empty track-scoped ID, a name, `lengthBeats` from greater than zero through 64, and note events with unique IDs, beat positions, MIDI pitches (0–127), positive durations and velocities (0–1). An instrument clip references a pattern on the same track and stores its ID, bar position, positive `durationBeats`, non-negative `offsetBeats`, boolean loop state and optional non-negative gain. Instrument sample/pad configuration remains on the track. Audio clips retain their source asset and second-based fields. Sampler and Drum Rack asset references, audio clips, typed pattern references and note/clip/pattern limits are validated before an archive is accepted. Project safety limits remain 256 tracks, 100,000 clips, 100,000 patterns and 1,000,000 notes.

The portable container stays format version 1. Schema-2 manifests declare `compatibility.requiredFeatures: ["instrumentClips"]`; this explicitly signals that older applications rejecting schema versions above 1 cannot open the project. Schema 1 archives and the existing project factory remain unchanged. The explicit `migrateInstrumentArrangement(project, idFactory)` helper converts representable legacy whole-track patterns into independent typed pattern/clip data and is idempotent. Migrated clips carry `legacyTail: true` so the final note retains its legacy voice tail beyond the clip boundary. Moving an unchanged clip preserves this behavior; partial slicing and deliberate resizing remove `legacyTail`, so the edited clip boundary constrains note tails. Empty legacy patterns do not extend the prior default render duration; migration sizes their silent clip to the existing project/audio duration. Use `normalizeProjectSchema(project)` after migration or typed-clip creation to validate typed references and stamp schema 2 (or schema 1 when no typed clips exist). `createProjectTrack(settings, id, {instrumentClipModel: true})` creates a Sampler/Drum Rack track with an empty `patterns` collection while leaving the default factory behavior unchanged.

## Recording take metadata and clip mute (additive, Batch 005A.6C)

Audio clips may carry an optional boolean `mute` and an optional `recording` object: `takeId` (must equal the clip `id`), non-empty `groupId` (≤128 chars), `name` (≤120 chars), integer `frames` > 0, integer `startFrame` ≥ 0, `sampleRate` 8,000–192,000, `positionSeconds` ≥ 0, `offsetMs` within ±2,000, and non-negative `inputLatency`/`outputLatency`. These fields are validated on import (`validateRecordingClip`). The recording itself is a normal 32-bit float WAV asset referenced by `clip.asset`, so existing asset packaging, checksums and limits apply. Muted clips are excluded from live playback and offline rendering. Container format version 1 and project schemas 1/2 are unchanged; older applications ignore the unknown fields and would play all takes, including muted alternates.

## Release metadata and audio tags

The release editor stores validated metadata in the project. Exported MP3 files receive ID3v2.3 text frames using UTF-16LE with a byte-order mark, an APIC front-cover frame, a Producer TXXX frame, and a COMM comment frame. WAV files receive RIFF LIST/INFO metadata before the audio data chunk; RIFF sizes are updated and encoded PCM bytes are preserved. Release ZIPs include the selected mastered WAV/MP3 files, their matching metadata, human-readable release notes, and optional cover art. Audio formats in one package are encoded from the same offline arrangement render.

This implementation does not claim BWF/iXML, RF64, ID3v2.4, gapless MP3 metadata, embedded WAV artwork, or broadcast/streaming certification. Existing MP3 encoder delay/padding remains. WAV INFO and ID3 metadata are limited to the supported fields documented in the Release Studio.

## Browser and memory model

ZIP compression runs in a module Worker when available, with a synchronous fallback. Import also runs ZIP preflight, unpacking, CRC/SHA verification and manifest/reference validation in a module Worker; the main page passes an immutable Blob and receives verified asset Blobs and project metadata rather than a full extracted byte-array map. Worker failures are reported, not silently retried on the main thread. The no-Worker fallback retains the same validation, with cancellation checks between verification steps; its synchronous unpacking cannot be interrupted mid-step.

Import reports progress and can be cancelled during validation or audio staging. Cancellation terminates the import Worker and leaves the active project untouched. The UI disables cancellation when the final IndexedDB write transaction begins. Identical embedded audio paths/MIME types reuse an immutable Blob; restoration reuses decoded audio for identical hashes and for matching local buffers known to have been decoded from the same packaged bytes. Matching a stored file alone does not establish that an edited in-memory buffer has identical PCM. Decoding consumes the staging ArrayBuffer directly instead of copying it first.

ZIP output uses fflate's incremental writer: stored audio/artwork and compressed metadata are pushed in at most 1 MiB input slices, with output collected as Blob parts instead of one contiguous output Uint8Array. Version-1 ZIP data descriptors are checked against the central directory on import. The output byte budget is enforced as chunks arrive. Export also rejects oversized stored assets before reading/encoding them when their size is known, and enforces the existing JSON limits before creating an archive.

This is **chunked ZIP output, not end-to-end streaming**. Source payload collection, SHA-256 calls and import extraction still need complete buffers. Blob parts and collected payloads may coexist, and Worker/native memory is additional to the page's reported heap. No archive limit was raised. Audio entries are stored to keep the compression ratio predictable, so `.ehs` size can approach the uncompressed media size. The limits and UI warning are safeguards, not a guarantee that every browser/device can process an archive near those limits. Do not treat archive import/export as a cloud backup; the browser's IndexedDB remains the app's local working cache.

Export cancellation stops the ZIP Worker (or checks between chunks in the no-Worker path). It snapshots project metadata before packaging; edits made afterward are not marked backed up by that older export. Import writes verified assets before persisting the incoming metadata and swapping the active project. Metadata quota failure does not swap the active project; verified cache entries may remain. IndexedDB and localStorage cannot form one cross-storage transaction, so browser/process termination during this commit is not claimed to be fully crash-atomic.

## Verification

`tests/release-package.test.js` covers metadata validation, Unicode ID3 frames and cover art, WAV LIST/INFO preservation, archive asset deduplication and checksum verification, float-WAV fallback, schema migration, traversal and tampering rejection, artwork validation, compression-ratio rejection, and Release ZIP contents. Browser round-trip behavior and responsive UI are acceptance checks recorded in [BATCH_004C_REPORT.md](./docs/archive/batch-004/BATCH_004C_REPORT.md); independent media-player tag interoperability and physical-device memory/performance remain release validation.

## Batch 005A.7-UX additive fields (format version stays 1)

- drumRack.visibleCount (integer, optional): floor for how many leading pads are displayed.
- drumRack.pads[].id (string, stable): pad identity. Pad `note` remains the note mapping used by pattern notes.
- Step notes may carry padId.
- Pad cap raised from 16 to 32. Legacy 16-pad racks load unchanged; trailing untouched default pads are hidden, never deleted. Older app versions ignore the new fields and re-pad to 16.
- The Piano Roll velocity lane edits the existing note `velocity` (0-1). It adds no archive/schema field; collapsed state, zoom and scroll remain editor state. The toolbar slider still supplies the default for newly created notes.

## Batch 005A.7C runtime changes (no format change)

Offline source windows, render progress/cancellation, processor disposal and deployment content versions add no project or archive field. Track effects and mastering settings retain their existing definitions; one continuous graph preserves their state across source-scheduling boundaries. Container v1, schema 1/2, embedded media, integrity/deduplication and archive limits are unchanged. The stereo-imager right-side polarity correction changes previously incorrect playback, not saved settings; older renderers can still produce their old duplicated-channel result from the same archive. The native interrupted-import test verifies rollback before asset-transaction commit, not atomicity across IndexedDB and localStorage or power-loss durability.

## QA-04.4 local UI and preset management

Editor selection/history, microphone monitoring and Recording arm/punch choices
are session state. Project replacement clears their old owners; these do not add
portable fields. User effect-chain presets retain their existing browser-local
array store. User mastering presets retain their existing named object store and
existing EHS inclusion. Library rename/duplicate/remove never modifies settings
already applied to a track or master. No format version or PCM encoding changed.

## QA-04.5 optional Smart Loop fields

Container version stays 1. Optional layer `captureMode`: fixed/user/smart;
`smartFamily`: binary/ternary. Optional clip `audioProcessing` version 1 records
kind smart-loop, originalAssetId, processedAssetId, bars, actualBars, targetFrames,
trimFrames, padFrames, family, policy trim-or-silence-pad, fadeMs and optional
bypassed state. Recording metadata continues to describe the original acquisition.
Clip source-frame boundaries describe its currently selected asset. Both original
and derived IDs are collected, packaged and remapped on import. Undo transactions,
analysis Workers, temporary admissions and input-device preferences are session/
browser state, not portable engine clocks. Old projects without these fields retain
their previous behavior. Do not remove a shared audio asset with one clip instance.

## QA-04.6 optional production metadata

The container remains version 1. Audio clips may carry version-1 audioProcessing kinds smart-loop, recording-input or rhythmic-sync with originalAssetId, processedAssetId and exact targetFrames. Optional input plans describe constant gain; sourceRegion preserves original Audio Sample frame bounds; sync records experimental rhythmic analysis/processing. Project derivedAudio references retain Sample Studio originals and derivatives. All referenced PCM is packaged and remapped on asset conflict.

Instrument clips may store instrumentCaptures containing immutable original Smart note events, take ID, measured frames/sample rate/BPM/family and chosen bars. Editable playback remains in authoritative patterns. Import validates finite bounded metadata before project replacement. Project sampleOrganization maps packaged asset IDs to safe user-folder paths; import remaps IDs and merges folders without overwriting existing local organization. Factory IDs/flags remain protected: conflicting/unverifiable imported bytes receive a user-asset ID. Shared PCM is not duplicated merely because a track/layer/take is duplicated.


### QA-04.6 optional Loop capture defaults

`project.loopStudio` may include `captureMode` (`fixed`, `user`, `smart`), `captureBars` (1/2/3/4/6/8/12/16), and `smartFamily` (`binary`, `ternary`). They initialize new layers into the existing concrete layer capture fields. Missing fields preserve legacy Fixed / 1 bar / binary behavior; changing a default does not rewrite existing layers. Free (`user`) applies to microphone capture; an instrument initialized under Free explicitly uses Fixed. Invalid optional defaults are rejected before project replacement. The portable container remains version 1. Runtime `RecordingCapture` first-frame observations are diagnostic results, not a second project recording model.

## Optional QA-04.7 recording alignment metadata

Loop microphone `clip.recording.compensation` can include `classification` (measured, estimated, manual or unavailable), integer `shiftFrames`, `sampleRate` and `routeKey`, alongside existing `source` and `seconds`. `recording.offsetMs` retains the signed manual component. Playback uses the ordinary integer-frame-derived `clip.loopOffset`; metadata is descriptive and never replaces an original source asset. Old projects without these fields retain their existing placement/phase. Hardware route preferences and local calibration are not portable proof of another device's latency. Format version remains 1.
