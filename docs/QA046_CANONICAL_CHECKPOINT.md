# QA-04.6 canonical owner-testing checkpoint

## Identity and release scope

Canonical runtime: **`7040025703752df39edb`**. Node baseline: **528/528**.

The requested `980e9dfdb7c6b08a8142` was superseded by complete Markdown/YAML normalization, yielding `e68c41d1e95154b71f1a` on both native CI platforms and locally. Fresh public browser testing of that release found two console 404s. A separate CDP Network/Log diagnostic confirmed the missing resource was `https://eggheadstudio.github.io/favicon.ico`, requested implicitly by the browser. All actual application files already matched the CI artifact.

This checkpoint declares `./icons/icon-192.png` as the favicon, using the existing official icon unchanged. The static build test checks the application's real HTML, fixture output and project-relative icon resolution. The HTML correction changes the canonical fingerprint to `7040025703752df39edb`. No audio DSP, project schema, browser storage or PWA activation guard changed.

## Fresh local verification

| Check | Result |
| --- | --- |
| `npm.cmd test` | **528 passed**, 0 failed/skipped; includes all 14 canonical/deployment cases and the expanded favicon assertions. |
| `npm.cmd run build` | `7040025703752df39edb`; `version.json`, HTML metadata and versioned JS/CSS agree. |
| `git diff --check` | Passed before staging; staged files checked again before commit. |
| Full-source LF/CRLF copies | **122 inputs**, identical standalone build IDs and **123 prepared output files**; binary bytes retained. |
| `verify-pages --prepare` and `--dist` | Manifest, exact file set, SHA-256, HTML namespace, Worker identity and provenance validated. |
| `verify-pages --compare` | LF and CRLF release manifests byte-identical. |
| Tar/extract then `verify-pages --dist` | All **123 files** match the prepared manifest. |
| `verify-pages --url` against actual local candidate HTTP | Every release file and the directory HTML alias passed on the first attempt. |
| Disposable local browser | Smart selector visible; real UI captured two synthetic microphone takes with Smart lengths **1 and 2 bars**, transferred to Arrangement, and displayed Master output before/during/after Play. No JS, console or HTTP errors. HTML/module/active Worker all match `704002...`. |

Evidence: [browser](../artifacts/qa04/qa046/canonical-checkpoint/local-browser.json), [full-source parity](../artifacts/qa04/qa046/canonical-checkpoint/local-parity.json), [HTTP file verification](../artifacts/qa04/qa046/canonical-checkpoint/local-http.json), [Loop screenshot](../artifacts/qa04/qa046/canonical-checkpoint/loop-controls.png), [Master screenshot](../artifacts/qa04/qa046/canonical-checkpoint/master-waveform.png). Both screenshots were visually inspected.

These precommit manifests use base commit `9d8e803253cad0a82db9d27428bcb9b29c1b5539` as a fixture value and explicitly do not establish provenance for the modified candidate. The publication workflow records the exact new commit after checkout, compares native Windows/Linux manifests, checks the uploaded Pages artifact and verifies the actual public release. The final Actions report and public `deployment.json` carry that exact commit. Successful deployment alone is insufficient.

## Publication acceptance and limitations

After this checkpoint commit, require both Tests and Versioned Pages deployment to complete successfully. Download both CI manifests and the public verification report; compare the fresh local committed-source release with CI, and verify public version, directory/index HTML metadata, Service Worker, deployment commit and all 123 file hashes with cache-busting, bounded retries (12 attempts, 4-minute budget). Repeat the Smart Loop and Master sequence on the public URL in a new disposable browser context; inspect actual screenshots and reject console/HTTP/JS errors.

Only source/test changes, documentation and compact verification evidence are staged. Temporary builds, extracted packages, browser contexts/profiles, raw temporary logs and credentials stay outside the repository. Historical frozen evidence remains unchanged.

This is an **owner-testing checkpoint**, not stable v1.0. Desktop Chromium/Edge with synthetic streams does not establish physical microphone, phone, speaker, Bluetooth, subjective listening or general timing/warp/AEC acceptance. Existing QA-04 completion limits remain open. No existing user storage is cleared, no worker is force-activated and no QA-04.7 or QA-05 work begins.
