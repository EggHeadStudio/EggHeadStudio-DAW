# PWA update and offline architecture

Current QA-04.4 build, acceptance scope and release gates are recorded in
QA-04_REPORT.md and artifacts/qa04/qa044/.

## QA-04.3 presentation and acceptance (historical)

Shared design tokens and studio layout styles are content-versioned shell assets.
The existing update protocol, active-task blockers, output/capture graphs and
browser-local data boundary remain in force. A visual redesign does not authorize
an update reload during playback, recording, recovery, rendering or export.
Run update acceptance alone after other owned QA browser contexts close. Exact
historical build/results are recorded in artifacts/qa04/qa043/;
physical installed iOS/Android PWA acceptance remains a separate release check.


## Scope and data boundary

The GitHub Pages build is a static, local-first application. Relative URLs keep
the manifest, icons, service worker, versioned JavaScript/CSS, Workers and
AudioWorklets inside the repository subpath. Runtime code is content-versioned
under `assets/<build-version>/`.

The Sample Library's folder tree, selection and expanded folders are
browser-local metadata in `localStorage` (`pulse-sample-library-v1`). User
audio remains in the existing IndexedDB asset store. Neither is included in
the service-worker shell cache; see [Sample Library](./SAMPLE_LIBRARY.md) for
ZIP-pack limits and portability boundaries.

The service worker caches only the application shell: the built entry page,
manifest, version file, icons, versioned application/vendor assets and the nine
bundled original factory WAVs. Factory files use the same content version and
are lazy-decoded by the library; shell caching does not copy them into IndexedDB.
Referenced factory audio is embedded when saving a portable `.EHS`. It does
not cache user audio or modify IndexedDB, localStorage, recovery snapshots,
presets, takes or project schemas. A PWA update is not a backup. Use **Save
.EHS** to create a portable project archive and retain a separate copy of
important exports.

## Install, wait and obtain approval

Each build's worker has a unique cache name and embedded build version. Install
pre-caches that build's complete shell. If any shell request fails, installation
deletes its partial cache and rejects; the active worker remains in service.
Successful installation waits by default. There is no unconditional
`skipWaiting()` or `clients.claim()`.

The built application registers the worker and displays an accessible,
nonintrusive notice when a newer worker is waiting. **Later** hides the notice
for that tab's current foreground interval; it does not activate the worker.
**Update now** sends an explicit activation request to the waiting worker.
Before activation, that worker queries every live same-scope window, including
uncontrolled clients, for its build version and safety blockers. A missing,
malformed or timed-out response fails closed. Each client blocks updates during
recording, sample recording finalization, unsaved Sample Studio edits,
project changes, sample saves/imports, project import, `.EHS` operations,
audio/release export, an active edit gesture or playback. QA-03 also blocks
updates during Loop instrument or microphone capture, microphone finalization
and pending buffered recovery. Its shared transport blocks updates while
playing, and committed audio takes are persisted through the normal project
snapshot. Offline Loop use of factory/user/recorded audio and safe update
behavior with a pending recovery take still require connected PWA acceptance.

Only a successful all-client check can call `skipWaiting()`. The worker then
notifies the checked clients. Each tab reloads only after it asks the activated
worker for its version and confirms that it matches the approved build. There
is no automatic reload. Errors leave the current page running and are reported
in the UI or console. After approval, version confirmation is retried while the
new worker activates. If the approved build is still not confirmed before the
bounded wait expires, the notice returns to an actionable **Retry update** or
**Dismiss** state; it does not remain indefinitely on a switching message. A
matching version hides the notice immediately before the safe reload. This UI
recovery does not alter the all-client safety check or force activation.

Network-first navigation can load newer HTML before its worker has activated.
If the user approves that same already-loaded build, active-worker confirmation
completes switching and shows **Updated / Dismiss** without an unnecessary
reload. A different loaded version still reloads only after safe confirmation.
Matching HTML alone does not approve activation or bypass all-client blockers.

The footer displays the loaded HTML's authoritative `ehs-build` metadata, with
a short ID and the full diagnostic ID, distinguishing source/unversioned,
local built and hosted presentation. It does not substitute `version.json` or
the active worker's version for the code actually loaded, including offline.

An older open tab that does not implement the safety protocol, or a suspended
tab that cannot answer within the 2.5-second client-query window, prevents
activation. Close that tab or bring it online/reload it before retrying. This
conservative compatibility behavior favors preserving active work over forcing
an update.

## Cache retention and cleanup

Activation does not delete caches and does not claim existing clients. Each
successful install writes a build/version install-time marker into its own
shell cache. While an older worker remains active, its cleanup compares cache
markers and cannot delete a newer waiting build's cache. Versioned asset
requests are served from the current cache, then retained older caches, then
the network.

The active worker removes only older caches, and only after every live app tab
reports the active build. If a client is stale, unresponsive or incompatible,
cleanup keeps the prior caches. A newer waiting cache is never treated as an
obsolete cache merely because it is not the active worker's cache. Cache cleanup
is limited to names with the application's `ehs-shell-` prefix.

Navigation is network-first with the active build's cached application page as
an offline fallback. App-shell assets are cache-first with retained-version
fallback. The worker does not change or clear site storage during install,
activation, update or cache cleanup.

## Offline production

After the shell has installed, the cached application can reopen a locally
stored project, decode locally stored assets, edit/preview samples, edit
patterns/effects, save project data, and render WAV or `.EHS` without the
application host. Browser file pickers still allow a user to import a local
file while offline. Unbundled network-backed resources and capabilities remain unavailable offline.
Bundled factory WAVs remain available from the installed versioned shell.

The evidence and exact browser scope are recorded in
[BATCH_005B_5E_1_REPORT.md](./BATCH_005B_5E_1_REPORT.md). That local Chromium
test stopped the application server, verified a failed network probe, performed
the production edits/exports through the UI, and opened a fresh tab to confirm
local project and IndexedDB audio recovery.

[QA-01.2](./QA-01_2_REPORT.md) adds actual local waiting/approval cycles,
same-loaded-version completion, retained project/audio and offline factory
insertion/playback. These are historical results. The current QA-03 actual
worker/offline evidence is consolidated in the
[critical acceptance ledger](./QA-03_CRITICAL_ACCEPTANCE_REPORT.md).

## QA-03 executable acceptance

`npm.cmd run qa:pwa-update` builds two real deterministic versions, serves them
successively from one disposable origin/scope and operates two actual clients.
It tests a failed candidate install, repaired waiting candidate, Later, all
production recording/recovery/playback/dirty/archive blockers, explicit safe
approval, loaded/worker versions, retained source SHA-256/take metadata and safe
old-cache cleanup. Workers and all-client safety replies are not mocked.

`npm.cmd run qa:pwa-offline` stops the actual application host after installing
the shell. It restores a performed four-source project, verifies user/mic PCM,
fetches and assigns cached factory audio, plays Loop/Arrangement, saves/reopens,
creates portable EHS with factory/recorded audio and downloads/decodes WAV.
The shell does not clear or move user storage. Physical installed-device and
comprehensive Safari/Firefox checks remain release requirements; synthetic Edge
acceptance is not relabelled as that hardware/browser coverage.

## Installation acceptance checklist

These are release checks, not claims that the devices below have been tested.
Complete them against an approved GitHub Pages deployment:

| Platform | Acceptance checklist | Status |
|---|---|---|
| Android Chrome | Install prompt/launcher icon; standalone launch and subpath scope; offline project open/play/edit/save/export; A/B update prompt and multi-tab safety; storage survives update | Not physically tested |
| iOS Safari | Add to Home Screen; Apple touch icon; standalone launch; offline shell and project/audio operations; update behavior after reopening Safari; storage survives update | Not physically tested |
| Desktop Chromium | Install affordance; standalone launch; offline production; update waiting/Later/approval; multiple tabs, active-work blockers and cache cleanup | Local browser lifecycle and offline production tested; OS installation not tested |
| Firefox | Manifest/service-worker support and install affordance where available; offline production; update lifecycle and project/audio preservation | Not tested |

No deployment, commit or push is implied by these local acceptance results.

## QA-04.4 evidence location

The continuation preserves the protocol above. Exact final-candidate execution
belongs under artifacts/qa04/qa044/ and QA-04_REPORT.md. Source-tree changes do
not identify the deployed version. Check deployed version.json independently.
Standalone update acceptance runs after other owned QA browser contexts close.

## QA-04.5 processing and unresponsive clients

Local timing-analysis module Workers and their imports are versioned shell assets.
Analysis tasks block safe activation. Smart preparation remains under the existing
Loop busy/pending-recovery blocker. Raw/Smart/Speaker preferences are browser-local;
updates do not clear them or any projects/audio. A failed safety response offers
Retry update with blocker guidance. The extended acceptance pauses JavaScript in
a real second same-scope client against an actual waiting build, observes the
debugger pause, verifies no unsafe activation, then resumes it and retries.
Lifecycle freezing alone allowed SW messages and did not establish the intended
fault; that failed trial remains recorded. Read qa045 evidence for the final outcome.

## QA-04.6 processing ownership

recording-processing-worker.js and the expanded audio-timing-worker.js are versioned offline shell modules. audioPreparationJobs covers actual input processing, open unsaved Refit and Intelligent Audio Sync work; timingAnalysisJobs covers actual timing Workers. Safe activation also retains existing recording/finalizing/recovery guards. Modal cancellation terminates owned work and releases preview sources; closing an unsaved candidate is required before activation. The extended standalone update fixture pauses real Worker requests/derived-storage writes and uses real UI actions rather than inserting fake blocker flags. Consult final-candidate evidence for which cases actually passed. Physical installation remains separate.

## Pages deployment identity continuation (2026-12-21)

Canonical local runtime `980e9dfdb7c6b08a8142` remains unpublished. The public QA-04.5/Windows identifier discrepancy was traced to newline bytes, with all 113 public historical outputs matching the independent LF build. The corrected build and proposed cross-platform/artifact/public verification gates are documented in [docs/PAGES_DEPLOYMENT.md](docs/PAGES_DEPLOYMENT.md). Runtime audio/source and user-data/PWA activation safeguards remain unchanged; previous full acceptance keeps its original build label, new checks are scoped separately, and QA-04 remains B. No commit, push, deployment or QA-05.
