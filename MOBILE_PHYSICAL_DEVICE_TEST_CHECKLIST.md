# QA-04.4 device acceptance handoff

The new practical owner checklist is [QA-05_DEVICE_ACCEPTANCE.md](./QA-05_DEVICE_ACCEPTANCE.md).
It is preparation only; QA-05 has not started. Preserve all historical records
below. Execute the current candidate separately on iPhone, Android and Windows
PWA, including the Recording safety dock in landscape, recovery downloads,
header Mute/Solo after Mixer close and user preset management. Engine availability
has changed since QA-04.3: read the new browser-engine report, not old unavailable
executable messages. Current automated results/build are in QA-04_REPORT.md.

# Mobile Physical-Device Test Checklist

## QA-04.3 physical checks - pending

- Inspect the shared shell and all workspaces on real iOS/Android phones/tablets.
- Check two-column circular Loop targets, context inspector, Done/Escape or Back,
  visibility of Finish/Emergency/Cancel/recovery while scrolling and rotating.
- Hold Loop remove confirmation while audio plays; approve/cancel and Undo.
  Listen for discontinuity while different-length layers change the common cycle.
- Continuous click: first take, Finish, subsequent overdub, Pause/resume, Stop,
  count-in, level, Off and BPM; record silence at the input with output active.
- Test real microphone/headphones for acoustic bleed and monitor feedback.
- Check Fit pattern note/velocity coordinates, pinch/scroll/draw, held notes,
  multitouch pads/keys, cancellation, focus and screen-reader labels.
- Exercise the mobile Master device picker, full-width EQ and precision controls.
- Measure retained memory, frame pacing, long tasks and audio on representative
  low/mid-range hardware; test background/interruptions and installed PWA updates.

Desktop Edge emulation is not a pass for this list. See QA-04_REPORT.md.


## QA-04.2 additional physical checks — all pending

- [ ] iPhone Safari, installed iPhone PWA, Android hardware when available,
  Windows browser and installed PWA: perform four-source layering, Find **⋯**,
  cancel/remove/clear a layer, remove a saved take, Undo/Redo, reorder, reload and
  restore EHS. Verify Arrangement copies and shared samples remain audible.
- [ ] Headphones and device speakers separately: record with click Off,
  Count-in only and During recording; backing/other loops off/on; monitoring
  off/on. Listen to the saved dry take and exported WAV/MP3. Record acoustic bleed
  separately from digital leakage; do not infer physical isolation from synthesis.
- [ ] Check red recording, amber waiting/count-in, finalizing and buffered
  recovery with the safety dock while scrolling, rotating and using a keyboard.
  Try stale open deletion menus in each protected state; verify focus return.
- [ ] Check active/inactive/disabled toggle labels with VoiceOver/TalkBack,
  keyboard and reduced motion; confirm all important controls remain reachable.

## QA-04 follow-up (not physically executed)

### Track management continuation (2026-12-20; physical checks pending)

- [ ] At 320/360/390/430 CSS px and landscape, find the visible **⋯** beside an
  ordinary track name. Verify Mute/Solo and the timeline stay usable.
- [ ] Open track actions by touch, long press, desktop right click and
  Shift+F10. Scroll a track header without accidentally opening its menu.
- [ ] Rename/color, move earlier/later, open selected-track Mixer and effects;
  close with Cancel, Escape and backdrop; check focus and software keyboard.
- [ ] Delete an empty and populated Audio, Sampler, Drum and Loop-linked track.
  Check the named confirmation; Cancel changes nothing; Undo restores the whole
  track and Redo deletes the same ID. The Master must have no delete action.
- [ ] Check shared samples remain in the browser, other clips/layers continue,
  sidechain/backing references are removed and restored by Undo, then reload
  and restore a portable EHS. Check actual audio, including held voices.
- [ ] Verify active capture, finalizing and buffered-recovery states cannot lose
  data through track deletion or history navigation.
- [ ] During Loop capture, scroll away from its layer. Use the fixed named
  Finish/Emergency Stop/Cancel/Retry/Recovery controls in portrait and landscape.
- [ ] Verify Tempo remains closed after ordinary edits and cannot cover Undo.

The following existing records are retained; unchecked entries are not passes.

Use the candidate identity in [QA-04_REPORT.md](./QA-04_REPORT.md). Disposable
Edge viewport/axe/PCM evidence is not physical-device acceptance.

- [ ] Rotate during Piano/Drum performance and during Sample/Recording capture;
  no orientation suggestion may cover active controls or an existing dialog.
- [ ] Reach sticky preview/Stop/Finish controls while scrolled, with browser
  chrome, safe areas, the software keyboard and installed PWA navigation.
- [ ] Open/close Project and Tempo, use native text selection/zoom and screen
  reader navigation, and verify focus returns after dialogs and expanded editors.
- [ ] Use phone Mixer toggle and selected-track Mixer; verify status, touch
  targets, actual fader/pan changes and return to Arrangement.
- [ ] Open source/tone/pattern disclosures; play and edit visible notes; return
  from Drum performance directly to the selected pad inspector.
- [ ] Confirm Export's selected Master range, choose Full song, undo the reset,
  and independently check the downloaded audio duration and portable backup.
- [ ] Complete the open workspace/device/error state matrix in the QA-04 backlog.

## QA-03 Loop Studio physical-device acceptance (not yet run)

Current local candidate: `c6a58c625656da29f1b9`. Automated engineering acceptance
passed within the scope in the [current ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).
This physical checklist has **not been run** for that candidate. Missing physical
hardware is a release-coverage limitation, not a confirmed application defect.
Retain historical device records unchanged.

- [ ] On iPhone and Android, add Audio Sample, Microphone, Sampler and Drum
  Rack layers; select an input where the browser supports device selection.
- [ ] Preview/assign Factory and user audio, adjust exact source frames, and
  verify the selected musical length repeats at original pitch.
- [ ] Record fixed 1/2/3/4/8/16-bar and user-ended microphone takes; verify
  count-in, input meter/waveform, dry PCM, raw Free versus Auto Sync finish and default-off
  monitoring.
- [ ] Record one-bar and two-bar performances while a prior loop continues.
- [ ] Verify keyboard/pad multitouch, pointer cancellation and held-note release.
- [ ] Verify 3-bar plus 4-bar phase realignment after 12 bars.
- [ ] Stop during capture, rotate the device, background the tab, and confirm
  take state/recovery is explicit and no voices remain stuck.
- [ ] Verify track mute/solo/gain/pan/effects audibly, pattern/source editing,
  Arrangement transfer and headphone monitoring with a real microphone and
  interface.
- [ ] Deny/delay permission; unplug the input; suspend/background/rotate during
  capture; trigger storage-full and cancel. Confirm prior takes survive and
  buffered PCM can be retried/downloaded without duplicate takes.
- [ ] Repeat in installed/offline PWA after a clean-origin `.EHS` restore.

## Browser evidence and physical boundary

Actual built Edge tests cover performed Sampler/Drum notes, Audio Sample source
frames, synthetic dry mic capture, Free/Fixed/Auto Sync, live stereo mixing,
transport/recovery, two-client PWA updates and offline mixed-source production.
Those results do not prove physical latency, acoustic speaker isolation, route
changes or installed-device behavior. Historical user-led iPhone records are
preserved and are not acceptance of this candidate.

Active capture and populated projects were visually inspected at 1280x900 and
390x844. Resizing between those viewports did not interrupt capture. Completion
notifications are inline and no longer overlap microphone controls. Page overflow
checks passed at 320x740, 360x800, 390x844, 430x932, 768x1024, 1280x900 and 844x390;
this is not a complete seven-viewport gesture audit or a physical-device Pass.

Add checks for Arrangement backing/track selection, selected transfer, tempo
suggestion accept/reject/confirmation, headphone monitoring and new-take feedback
when executing the physical workflow above.

## Test record

- Tester: ______________________________
- Test date/time and time zone: ______________________________
- Device manufacturer/model: ______________________________
- OS and version: ______________________________
- Browser and version: ______________________________
- Installed PWA or browser tab: ______________________________
- App/source or build version: ______________________________
- Screen size, orientation and display scale: ______________________________
- Audio output/headphones and interface: ______________________________
- Microphone/input and permission state: ______________________________
- Network/offline state: ______________________________
- Project/archive copy used (never a personal-only original): ______________________________
- Evidence location (screenshots, screen recording, audio, logs): ______________________________

## How to run and report

QA-01.4 source/build Chromium measurements do not populate any physical Pass
result here. QA-01.4 checked precise 1/64-note trimming, micro-clip selection,
Master range export, compact rows and responsive layouts. Long-press movement,
pointer cancellation, native scrolling and the complete device/browser matrix
still need real-device coverage. Retest the approved deployed build, not merely
the older user-tested release; record the footer's full build ID and actual
browser/PWA version. See [QA-01.4](./QA-01_4_REPORT.md) and
[QA-01.2 scope](./QA-01_2_REPORT.md).

1. Use a disposable project or a verified `.EHS` backup. Do not clear browser
   storage, uninstall the PWA, or overwrite the only copy of user work.
2. Record the device, OS, browser, app version, viewport/orientation and
   whether the test used a browser tab or installed PWA.
3. Perform the actions in order. Record **Pass**, **Fail** or **Not tested** for
   each row, plus the exact reproduction steps and evidence file.
4. For a failure, note the first incorrect result, whether it is repeatable,
   severity (**Critical / High / Medium / Low**) and whether audio/project data
   was affected. Stop if the next action could overwrite or discard work.
5. A browser page load or screenshot alone is not workflow acceptance. Verify
   the expected saved project state, actual audio or export where applicable.

## Arrangement and Mixer

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Clip selection and actions | Open Arrangement; tap one audio clip once, then tap it again after selection. | One tap selects only that clip and reveals Move, Trim, Duplicate and Delete without opening the editor. | High | Not tested | |
| Long-press move | Hold a clip body for at least 350 ms; drag horizontally by one grid step; release. | Clip moves to the snapped beat; source offset and duration stay unchanged; Undo/Redo restore both positions. | High | Not tested | |
| Explicit Move | Select a clip, choose Move, drag it without a long hold. | Clip moves once, snaps to the selected grid and is undoable. | High | Not tested | |
| Start/end trim | Select Trim; move each handle by one grid step; inspect clip editor values. | Start trim changes source offset and preserves the far edge; end trim preserves the near edge; Undo/Redo restore exact values. | High | Not tested | |
| Precise short trim | Select a very short clip; enter a fractional beat boundary in the selected-clip numeric Start/End controls, including a 1/64-note duration; zoom in/out; Undo/Redo. | Entered beat values remain exact and unsnapped; zoom changes only presentation; micro-clips stay visible/selectable; opposite edge/source bounds and history remain correct. | High | Not tested | |
| Cross-track compatibility | Move an audio clip to another Audio track, then attempt an Audio-to-instrument drop. | Compatible move preserves source range; incompatible drop is rejected with a clear message and no project change. | High | Not tested | |
| Duplicate/Delete | Duplicate a selected clip; Undo/Redo; Delete the duplicate; Undo/Redo. | Exactly one copy is added/removed at each operation; history restores the prior state. | High | Not tested | |
| Double-tap and cancellation | Double-tap a clip; then separately cancel a move and a trim using OS/app pointer cancellation or by interrupting capture. | Double-tap opens the existing editor. Cancelled gestures leave clip data and history unchanged; no stuck gesture state. | High | Not tested | |
| Timeline gestures | Pinch on blank lane; cancel a second pinch; pan horizontally and vertically at nonzero scroll; set loop and seek playhead. | Pinch zoom anchors at the fingers; cancellation restores prior zoom; panning does not edit clips; loop and playhead align with the grid. | High | Not tested | |
| Pinch hit zones and page zoom | Pinch starting on a clip, the ruler and the loop control; cancel one pinch; then pinch/zoom a non-Arrangement page area. | Arrangement zoom works from each timeline surface, cancellation restores prior zoom, and browser/page zoom remains usable outside Arrangement. | High | Not tested | |
| Downward drag visibility | Select Move; drag a clip down across several compatible lanes, then release on one. | Floating preview stays above lane contents; destination remains visible; only the selected destination receives the clip. | High | Not tested | |
| Sample insertion | Select an Audio track, set a non-default grid, seek to a nonzero beat, use Sample Browser **+**. | New clip appears on the selected track at the snapped playhead and retains the correct source. | High | Not tested | |
| Mixer access | Select a track; open Selected track Mixer; adjust volume/pan; mute/solo; return to Arrangement. | Selected controls remain usable; mute/solo affect playback; opening/closing Mixer does not move clips or hide essential controls. | High | Not tested | |
| Permanent Master row | Scroll to the bottom of Arrangement; select Master; adjust its volume and play a non-silent clip while watching both output channels. | Master remains a fixed, non-removable row; the fader changes the shared output; stereo meters respond to actual output. | High | Not tested | |
| Master range and effects | Select Master; set precise start/end beat values; enable/reorder/bypass an effect; save `.EHS`; export WAV and MP3. | Range and ordered effects persist; exports contain the selected material and effect tail with expected duration; full-song export remains available with range cleared. | High | Not tested | |
| Master row resize alignment | Minimize and expand Master and ordinary tracks while watching the playhead and mixer rows. | Playhead continues to end at the Master row; 36 px compact and 84 px expanded presentation stays aligned. | Medium | Not tested | |
| Stop position | Start playback; tap Stop once, note the playhead, then tap Stop again. Also use To Start. | First Stop holds the position; second Stop and To Start return to zero without interrupting recording safety. | Medium | Not tested | |
| Device Panel resize/compact | Drag the Device Panel separator up and down; use Arrow keys/Home/End; enable Compact devices and open a long effect editor. | Panel follows the pointer and keyboard within its bounds; compact cards remain horizontal without nested vertical scrolling; full parameters remain reachable in the expanded editor. | Medium | Not tested | |
| Live pinch geometry | At nonzero scroll, pinch on a clip/ruler/loop; watch labels and markers during the gesture; cancel another pinch. | Clip/ruler/grid/loop/playhead scale together without stretched fonts; Zoom % updates; midpoint stays anchored; cancellation restores zoom and scroll. | High | Not tested | |
| Graphical EQ and all bands | Add EQ; play non-silent audio; select and drag every band plus Low/High Cut; edit Frequency/Gain/Q; toggle band/device bypass; scroll the rack to Expand; repeat after rotation. | Response curve and actual FFT remain visible; axes/nodes stay aligned; applicable numeric controls synchronize and audio changes; full editor is reachable with no distorted coordinates. | High | Not tested | |
| Few/many-parameter card fit | Add Reverb, Delay, Compressor, Utility and EQ; scroll horizontally; open sidechain/expanded controls; fold/reorder/remove a disposable effect. | Compact controls fit inside equal-height cards without hidden spill or vertical body scrolling; graphs/meters remain useful; complex settings remain accessible and order affects audio. | High | Not tested | |
| Viewports/orientation | Repeat representative selection, move, trim, scroll, Mixer and Focus entry/exit at 320x740, 360x800, 390x844, 430x932, 768x1024, 1280x900 and 844x390 landscape where available. | Essential controls remain visible, no page-level horizontal overflow, editing remains accurate after rotation. | Medium | Not tested | |

## Sample Browser

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Import and search | Import a disposable audio file through the picker; search by part of its filename. | Sample appears once, search returns the correct item, and the library remains available after workspace changes. | Medium | Not tested | |
| Nested folders and persistence | Create two User folders; move one inside the other; rename it; browse the nested samples; remove the folder; reload the app. | Folder actions work in the in-app dialogs; removal preserves audio and moves samples to the parent; folder state persists after reload. | Medium | Not tested | |
| ZIP sample pack | Import a disposable ZIP containing samples in at least two nested folders; browse each folder; cancel a larger import if needed. | Safe relative folder paths are preserved, samples decode and appear once, and cancellation leaves completed entries intact without changing project references. | High | Not tested | |
| Immediate refresh and repeat import | Import a sample while the browser is open; repeat the same import and keep a search filter active. | New item appears immediately without changing workspaces; repeated import does not create duplicate visible entries; filter remains useful. | Medium | Not tested | |
| Preview and insertion | Preview the sample; choose an Audio track; set a nonzero playhead and grid; tap **+**. | Preview is audible; insertion uses the selected track and snapped playhead. | High | Not tested | |
| Non-destructive library removal | Add a sample to a clip or instrument, use its Remove action, then play the project and reload. | Library entry is hidden; a reference warning is shown; the active project and stored audio remain playable and unchanged. | Critical | Not tested | |
| Touch and scroll | Scroll a long library, change categories, use search and operate preview/add controls. | Rows remain tappable; scrolling does not trigger neighboring actions or page zoom. | Medium | Not tested | |
| Factory/User and offline | Inspect Factory/User entries; preview Kick, Snare and pitched factory sounds; go offline after shell installation; insert Sub Bass C2 on an Audio track and play it. | Factory sounds appear without file import, are distinct from User audio, and remain audible offline without duplicate library rows. | High | Not tested | |
| Reload after picker | With a filter active, import two files, immediately preview/add one, reload and reopen the library. | Per-file results appear without workspace/recording workarounds; filter and referenced audio remain valid; no duplicates or storage clearing. | High | Not tested | |

## Sample Studio

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Import and edit | Open a copy of a non-silent sample; set start/end handles, zoom and exact numeric boundaries. | Waveform updates, boundaries are frame-accurate, zoom/scroll does not change the selection unexpectedly. | High | Not tested | |
| Preview and effects | Start preview; change an effect and gain; compare Original/Processed; try loop preview. | Transport stays accessible while editing effects; live preview changes; A/B and loop affect actual audio. | High | Not tested | |
| Save and cancel | Save as a new name, then reopen the original; separately cancel/discard another edit. | Saved asset contains processing; original remains intact; Cancel preserves the original and does not lose unrelated edits. | Critical | Not tested | |
| Recording/replacement safety | Record a short take; attempt a sample replacement with unsaved edits; cancel once and confirm once. | Declining replacement preserves edits; confirmed replacement is explicit; no buffered recording or sample is silently discarded. | High | Not tested | |

## Recording Studio

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Arm and backing | Select backing track and recording track; arm; grant microphone permission after the prompt. | Correct track is armed; input meter responds only to the actual input; backing remains audible at the selected level. | High | Not tested | |
| Record and emergency Stop | Record a short real take; rotate the device during capture; press Emergency Stop. | Rotation does not interrupt capture; Stop ends capture promptly and preserves buffered audio for review/recovery. | Critical | Not tested | |
| Review and recovery | Preview the take; save it; simulate an interruption using a disposable project and follow recovery prompts. | Saved take is non-silent and correctly placed; recovery offers the buffered take without overwriting existing project data. | Critical | Not tested | |

## Sampler and Piano Roll

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Performance keyboard | Assign a sample; enter Performance Mode; play one note, release, then play two notes simultaneously. | Correct pitch, polyphony and note-off; no stuck voice after pointer cancellation or focus exit. | High | Not tested | |
| Piano Roll and sustain | Create/move/resize a note; change velocity; use Sustain and octave controls. | Note geometry and velocity persist; playback follows note edits; sustain and octave changes release or retain voices correctly. | High | Not tested | |
| Lifecycle | During a sounding note, replace the sample, remove the instrument track and leave the workspace; keep an unrelated track playing. | Old voice decays/releases; no orphaned node remains; unrelated playback continues. | Critical | Not tested | |
| Performance Mode input capture | Open Sampler Performance Mode; play/release one key, hold two keys, toggle sustain, then cancel a pointer and exit focus. Repeat on Drum Rack pads. | Controls launch; actual voices sound once; note-on/off/cancel state is correct; no stuck voices; instrument events retain pitch/stable pad ID, velocity and timing. | Critical | Not tested | |
| Short pattern duration | Create a Sampler pattern, set the grid to 1/64, draw and resize a note, then save/reload the project. | The duration remains 0.0625 beat and the note remains editable after reload. | High | Not tested | |
| Empty onboarding and native long press | Create an empty Sampler, choose Soft Saw C4, preview/assign it, create a pattern/note; long-press and move the note; play multiple keyboard fingers and interrupt/cancel capture. | No automatic unrelated sample; contextual setup works; no native callout/magnifier or accidental page zoom; note edit is correct and voices release. | High | Not tested | |

## Drum Rack

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Pad assignment and sound | Assign two different samples to pads; trigger each in the editor and Performance Mode. | Each pad plays its assigned sample with its own gain, pitch, pan and mute settings. | High | Not tested | |
| Banks and touch | Expand to 32 pads; switch banks while triggering pads; rotate portrait/landscape. | Bank 1 and 2 map to Pads 1–16 and 17–32; controls remain reachable and bank changes release active voices. | High | Not tested | |
| Active-pad lifecycle | Remove/replace an active pad sample, remove the pad or rack track, and leave the workspace. | Triggered voice stops/releases safely; no stuck sample; other tracks continue. | Critical | Not tested | |
| Empty factory rack | Create an empty Rack; choose Kick/Snare for two pads; create a step pattern; long-hold and simultaneously trigger pads; interrupt capture. | Correct assignments and actual audio; no native text/callout interference or stuck voices; fields remain normally editable. | High | Not tested | |

## Mastering

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| EQ, FFT and modules | Load a non-silent project; inspect FFT; change EQ; navigate modules; audition A/B. | FFT and analysis are measured; parameter changes affect actual audio; A/B returns to the matching state. | High | Not tested | |
| Limiter and render | Adjust limiter; render; review peak/loudness and listen to the result. | Render uses the existing mastering DSP order; reported metrics match the rendered audio; no decorative/fake meter. | High | Not tested | |

## Export

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| WAV and MP3 | Export the same non-silent project as WAV and MP3; decode/listen to both. | Correct format and quality; both decoded files contain the expected non-silent material and metadata where supported. | Critical | Not tested | |
| Progress, cancel and retry | Start a long export; cancel; verify the project; retry to completion. | Progress reflects render work; cancellation stops cleanly; retry succeeds without duplicate or damaged project state. | High | Not tested | |
| Portable project distinction | Save `.EHS` separately from audio export; reopen the archive in a clean browser origin. | `.EHS` contains project/media; audio export is a separate deliverable; neither action silently substitutes for the other. | Critical | Not tested | |

## Project and PWA

| Check | Exact user actions | Expected result | Severity | Result (Pass / Fail / Not tested) | Reproduction / evidence |
|---|---|---|---|---|---|
| Project persistence | Save a disposable `.EHS`; use a separate clean browser profile/origin; import it through the UI. | Track identities, clips, instrument patterns, sample assignments, effects, recorded audio and mastering state restore. | Critical | Not tested | |
| Playback and export after restore | Play the restored project and export a non-silent WAV. | Restored project plays and exports the same intended material; no missing media or altered settings. | Critical | Not tested | |
| Offline shell and updates | Install/open the PWA; go offline; edit/save locally; then test a waiting update using the app's safe-update prompts. | Shell opens offline; local project/audio remains; update waits for safe work state and never clears user data. | Critical | Not tested | |
| Installed layout and navigation | Repeat workspace entry/exit, orientation, back navigation and sample/project access in standalone presentation. | No hidden essential controls; no accidental page zoom; safe areas and bottom navigation remain usable. | Medium | Not tested | |
| Focused form fields and persistent transport | Focus project/search/numeric fields; scroll Arrangement; rotate portrait/landscape. | Text controls do not trigger iOS automatic focus zoom; the existing transport remains reachable while Arrangement is scrolled. | Medium | Not tested | |
| Loaded build versus worker | Record footer short/full ID; reopen offline; bring a waiting update online; choose Later, then approve only with saved/inactive work. Repeat when new HTML is already loaded but old worker is active. | Footer identifies loaded code, not newest network version; approval checks every client; switching resolves to Updated/Dismiss or safe retry without clearing audio or needless same-build reload. | Critical | Not tested | |
| Factory .EHS portability | Save a project referencing factory Sampler/Rack sounds and a recorded take; import on a separate clean origin/profile; reopen sources and play/export. | Referenced factory bytes, roots, pads/patterns, effects, takes and mastering restore; User/Factory identity remains clear; audio export remains separate from portable saving. | Critical | Not tested | |
