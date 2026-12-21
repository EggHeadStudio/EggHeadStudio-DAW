# GitHub Pages identity investigation and release verification

## QA-04.7 publication boundary

The starting published runtime for this batch is `c349be11e738be78c6d7`, HEAD `b6c325fedf8e95421df9c16219bf48e881785336`. Its Tests run 50860725201 and Pages run 50860725241 passed native Windows/Linux comparison, uploaded artifact verification and public verification before this batch. The older checkpoint statements below retain their historical identities. The owner has now authorized publication of the QA-04.7 owner-testing checkpoint directly to main. Fresh local checks, native CI comparison and public artifact verification are required before declaring publication successful. Local manifests using the base HEAD are verifier fixtures, not proof of a committed new build. See [QA047 report](QA047_REPORT.md) for current candidate checks. Existing user storage and PWA activation safeguards are preserved.


## Current owner-testing checkpoint

The canonical runtime is **`7040025703752df39edb`**, with a **528/528** Node baseline. The requested earlier `980e9dfdb7c6b08a8142` identifier is superseded by the Markdown/YAML correction documented below. Build fingerprints are derived from actual canonical bytes; older identifiers are not forced onto corrected output.

The already published implementation commit `9d8e803253cad0a82db9d27428bcb9b29c1b5539` completed [Tests](https://github.com/EggHeadStudio/EggHeadStudio-DAW/actions/runs/50840751825) and [Pages](https://github.com/EggHeadStudio/EggHeadStudio-DAW/actions/runs/50840751882). Native Windows and Linux manifests, the uploaded Pages artifact, public HTML, version, Service Worker, deployment provenance and all **123 release files** passed verification. Downloaded CI manifests also matched an independent clean committed-source build and fresh public HTTP bytes. Publishing source was confirmed as `workflow` without changing settings.

The owner subsequently requested a fresh canonical checkpoint verification and public Smart Loop/Master waveform browser check. This checkpoint adds an explicit project-relative favicon link to the existing official icon and regression assertions, resolving the independently observed root `/favicon.ico` 404. This HTML correction changes the fingerprint from `e68c...` to `7040025703752df39edb`. Audio runtime sources, build generation, deployment workflow, official icon bytes and PWA safety guards remain unchanged. Its own exact commit is recorded by the next Actions release manifest and `deployment.json`. This is an **owner-testing checkpoint**, with existing QA-04 physical-device and broader audio acceptance limitations still open; it does not declare stable v1.0, QA-04.7 or QA-05 readiness.

See [checkpoint verification](QA046_CANONICAL_CHECKPOINT.md) for the fresh command scopes and evidence. The following sections preserve the investigation history. ?Proposed?, ?unpublished?, ?not yet executed?, and no-publication statements in the explicitly historical sections describe the state at that time, not the current publication status.

## Publication follow-up: complete text normalization

The first authorized release commit `a4f58392847680b217d2ff1dc8fce825cf11e6ff` passed both native CI platforms and public artifact verification, producing `9879b77a08fd3f1dc4a4`. Independent local/public comparison nevertheless found that the local tree produced `980e9dfdb7c6b08a8142`. Comparing every committed runtime input with the working copy isolated **only `vendor/lamejs/README.md`**: Markdown was included in the shipped vendor tree but omitted from builder text normalization, while `.gitattributes` normalized it during staging. Thus clean Windows and Linux checkouts agreed with each other, but not with the original working copy.

The follow-up includes Markdown and YAML in canonical text handling, aligning the supported text types with `.gitattributes`. The complete standalone LF/CRLF fixture now includes vendor Markdown and both YAML extensions. Both canonical-byte and full-distribution tests failed before the correction, reproducing the missing-extension defect. The corrected local runtime is `e68c41d1e95154b71f1a`; native CI parity and actual public artifact verification remain mandatory for its publication. No audio processing or PWA activation logic changed in this follow-up. Older candidate IDs and their frozen evidence below remain historical.

Raw execution logs and exact packaged-byte snapshots are marked binary in Git to preserve their captured bytes and embedded whitespace. Application source, build scripts and tests retain normal whitespace checks. The first release's downloaded Linux/Windows manifests, Pages configuration and successful public verification report were inspected locally; its verified publishing source is `workflow`.

## Authorized checkpoint publication, 2026-12-21

The owner subsequently authorized committing this checkpoint directly to `main` and publishing it through GitHub Pages. The initial intended canonical runtime was `980e9dfdb7c6b08a8142`; the publication follow-up above supersedes it. Statements below describing an unpublished local candidate or unavailable authenticated CI evidence describe the preceding investigation, before this authorization. Publication requires fresh local tests/build/diff checks, successful Tests and Pages runs, and public verification against the actual CI release manifest. The Actions release manifests and public verification report record the final commit, build and observed public bytes; publication success must be established from those results. Existing QA completion grades and physical-device limitations remain applicable.

## Confirmed cause: nonportable build identity, 2026-12-21

`23978a0aa97cd76b3076` is the published **QA-04.5 implementation**, not evidence of an earlier feature release. The expected Windows identifier `6830c97b46b0eed74675` was generated from the same commit with different working-copy newline bytes. Build identifiers are content fingerprints, not sequential release numbers.

Exact reproduction from commit `39e98033e07451c38af17c2dd6dc4ef498ff088b`:

| Source bytes | POSIX path ordering | Windows path ordering |
| --- | --- | --- |
| Git LF bytes | `23978a0aa97cd76b3076` | `23978a0aa97cd76b3076` |
| Recorded original mixed Windows newlines | `6830c97b46b0eed74675` | `6830c97b46b0eed74675` |

The former builder hashed raw text, including its own script, and copied those bytes into the release. Git checkout conversion therefore changed both the fingerprint and text payloads. Native absolute-path sorting was also platform dependent in general, but did **not** change ordering for this historical tree. It is hardened separately.

Evidence: [four-way reproduction](../artifacts/qa04/qa046/pages-deployment/historical-identity-factorial.json). The original mixed-newline map and baseline reconstruction remain retained. A fresh archive initially inherited local Git newline conversion; the successful independent historical build uses command-local `git -c core.autocrlf=false archive`. No repository or global Git configuration was changed.

## Deployment and public-content audit

- Successful [Pages run 50763126432](https://github.com/EggHeadStudio/EggHeadStudio-DAW/actions/runs/50763126432) identifies commit `39e98033e07451c38af17c2dd6dc4ef498ff088b`. Public deployment `8721706825` identifies the same commit and the expected Pages URL.
- The run's `github-pages` artifact is `17421755400`, 2,716,054 bytes, with API-reported archive digest `d1d7bf14ee11ad9c2436544212fa14923ca899fb383faf7ae908cb98df6033ed`. Artifact metadata belongs to that run/commit. Direct archive download returned **401 Requires authentication**; its historical archive contents were not directly inspected.
- A fresh, unmodified LF archive of that commit, executed using its historical builder, produced `23978a0aa97cd76b3076`. **All 113 generated public files matched that independent build byte for byte** over fresh cache-busted HTTP requests. This includes `version.json`, explicit HTML, generated Service Worker, every versioned JavaScript/CSS/Worker/Worklet/vendor/sample asset, manifest, icons and `.nojekyll`.
- The local historical workflow correctly built and uploaded `dist`, and deployment depended on that build. The generated HTML metadata and asset namespace consistently identify `23978...`. No mismatched public artifact contents were observed.
- The unauthenticated Pages settings endpoint returned **404**. This does not establish that Pages is disabled or misconfigured; direct authenticated inspection of its publishing-source setting was unavailable. Existing successful Actions deployments and the public byte comparison are consistent with the checked workflow. The proposed workflow reads and checks the authenticated setting before deployment without enabling/changing Pages.
- Cache-busted PowerShell/Node/Python HTTP requests do not pass through a browser Service Worker. CDN headers and response hashes were retained. No stale CDN content was observed in this audit. An owner's existing browser can independently have a safely waiting worker; its original state remains inaccessible and was not reset.

Evidence: [run identity](../artifacts/qa04/qa046/pages-deployment/workflow-runs.json), [jobs/steps](../artifacts/qa04/qa046/pages-deployment/run-jobs.json), [artifact metadata](../artifacts/qa04/qa046/pages-deployment/run-artifacts.json), [restricted artifact response](../artifacts/qa04/qa046/pages-deployment/artifact-download-access.json), [deployment metadata](../artifacts/qa04/qa046/pages-deployment/deployments.json), [restricted settings response](../artifacts/qa04/qa046/pages-deployment/pages-settings.json), [all public file hashes/headers](../artifacts/qa04/qa046/pages-deployment/historical-public-full-comparison.json).

Thus the confirmed discrepancy originates in **build generation/expected-identity portability**. There is no confirmed wrong QA-04.5 feature payload, packaging error, configuration error or caching defect explaining these two identifiers. The owner's separate historical unavailable-waveform exception still has no reproduced root cause; this deployment investigation does not assert one.

## Implemented corrections

### Canonical static build

`scripts/build-static.mjs` now normalizes CRLF to LF for explicitly supported UTF-8 text types **before both hashing and writing**. This includes HTML, manifest, builder, Service Worker template and runtime text. Invalid UTF-8 in a declared text asset fails the build. Binary audio, icons and other formats are untouched. Relative POSIX paths are sorted before hashing and used consistently in URLs. No timestamp, absolute checkout location or OS-specific separator enters the identity.

`.gitattributes` declares LF for deployment text and binary treatment for audio/images/archives. No mass renormalization, staging or Git configuration mutation was performed. No attempt was made to force the old expected identifier onto different bytes.

### Release manifest and artifact gate

`scripts/pages-release.mjs` and `scripts/verify-pages.mjs` create a release manifest from the **actual generated output**, not from a hard-coded expected build. The release includes the runtime identity, supplied full commit, complete relative file list, sizes and SHA-256 digests. A generated `deployment.json` sidecar binds the runtime identity to that commit; it is not user/project data and is not required for offline music production.

The proposed `.github/workflows/pages.yml`:

1. Checks out the workflow's exact SHA on native Ubuntu and Windows runners, uses Node 22 and `npm ci`, then runs Node tests and builds.
2. Checks HEAD and tracked cleanliness before recording the CI-generated identity with `GITHUB_SHA`.
3. Retains each platform's release manifest. Only the Linux build uploads `github-pages`.
4. Reads the existing Pages configuration with read permission and enablement disabled. It requires the Actions publishing source rather than silently changing that source.
5. Downloads both current-run manifests and requires identical paths/bytes/identity/commit before deployment.
6. Downloads the actual uploaded `github-pages` artifact, extracts its tar, and verifies its complete file set, hashes, version, HTML metadata/references, Worker identity and deployment commit against the Linux manifest.
7. Deploys that artifact, then verifies the **returned public Pages URL** against the same manifest. A successful deployment action alone is insufficient to pass the workflow.

The public verifier checks `version.json`, directory HTML and explicit `index.html`, deployment provenance, Service Worker and all published files. Every request uses a fresh cache-busting parameter plus no-cache/no-store settings. Wrong versions, stale HTML, foreign provenance, missing/corrupted assets, HTTP errors and timeouts fail verification. Retries are bounded: workflow defaults are 12 attempts, 10-second delay/request timeout, and a four-minute total verification budget; the deploy job also has a 15-minute timeout. Failed convergence produces a nonzero exit and retained observations. It never redeploys or activates a browser worker on its own.

Official references: [Git attributes](https://git-scm.com/docs/gitattributes), [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [uploaded Pages archive format/action](https://github.com/actions/upload-pages-artifact/blob/v3/action.yml), [current-run artifact download](https://github.com/actions/download-artifact/blob/v4/README.md).

## Historical prepublication verification and boundaries (`980e...`)

The then-current local runtime was **`980e9dfdb7c6b08a8142`**; the later Markdown normalization follow-up supersedes this identifier. The full current source/builder was copied independently with all LF and all CRLF text; standalone builds produced the same **123-file** prepared release, including byte-identical binary assets. Both executions ran on this Windows host. Native Windows/Linux equality is enforced by the proposed CI matrix but has **not** yet been executed on GitHub.

The actual 121 runtime source/template/binary inputs are unchanged from the preceding `2465...` owner-audio candidate. Its full 30-gate evidence and screenshots remain labelled `2465...`; they are not relabelled as current-build results. The continuation runs targeted Node/build/source/browser/PWA checks on the canonical build, with exact scopes recorded separately.

Local review manifests use the current base HEAD as a supplied verifier fixture value. The worktree remains dirty: they do **not** prove the new runtime belongs to an already-created commit or to a deployed release. In CI, the manifest is generated after exact checkout/cleanliness checks and bound to that run's actual commit.

Final executed checks:

| Check | Result and scope |
| --- | --- |
| Historical identity/public delivery | Both historical IDs reproduced from the same commit; all **113** old generated files matched fresh public HTTP bytes. Directory and explicit HTML also matched. |
| Full-source newline parity | **123** prepared release files identical between standalone full LF and CRLF copies, including binary assets. Executed locally on Windows; native Linux CI remains pending. |
| Node | Final **528/528 passed**, including **14 new deployment/build cases**. |
| Frozen serial candidate checks | Six zero-exit commands: Node (527 at that point), deterministic build, source browser, exact two-microphone browser, PWA update, Git formatting. Each recorded build `980e9dfdb7c6b08a8142`; source/fixtures stayed unchanged during that run. |
| Subsequent verifier-only refinement | Four files changed after that serial run: verifier/module test, text attributes and workflow. The directory-shell check and authenticated configuration gate were then validated with final Node **528**, package/HTTP/YAML checks. Runtime and builder did not change; these later edits are recorded explicitly rather than hidden behind the earlier freeze. |
| Artifact roundtrip | Actual local **123-file** tar/extract roundtrip matched the prepared release manifest; Windows/LF/CRLF manifests passed the CLI comparator. This is a local archive test, not a claim that the restricted historical GitHub archive was downloaded. |
| Actual candidate HTTP positive | **124 requests** verified every prepared file plus the directory-shell alias over a local project subpath; all passed. |
| Live old-site negative | Final CLI expected `980e...`, observed actual public `23978...`, failed exactly **two bounded attempts**, exit **1** as intended. No deployment had occurred; this demonstrates rejection of a successful-looking but nonmatching public release. |
| Exact owner audio sequence | Synthetic two-microphone captures through the real UI/capture/storage path, transfer, Arrangement before Play / Play / Stop: **1,850 / 1,850 / 1,861** actual Master pixels; no unavailable state or JavaScript exceptions. HTML/module/active Worker matched the canonical build. Both final screenshots were opened for inspection. |
| PWA update safety | Current `980e...` and generated alternate `ff240...`, two clients, actual held capture/storage/processing work and unresponsive-client handling passed existing safety acceptance. No user browser was involved. |
| Workflow | Final YAML and gate order parsed/checked locally. New native matrix, authenticated configuration gate, actual GitHub artifact download and post-deployment check remain **unexecuted on GitHub**, since no commit/push/dispatch/deploy was authorized. |

Evidence: [final checks](../artifacts/qa04/qa046/pages-deployment/final-checks.json), [six-command ledger](../artifacts/qa04/qa046/pages-deployment/commands.json), [original serial freeze](../artifacts/qa04/qa046/pages-deployment/source-fixture-freeze.json), [explicit subsequent delta](../artifacts/qa04/qa046/pages-deployment/final-verification-only-delta.json), [final Node output](../artifacts/qa04/qa046/pages-deployment/final-node-tests.log), [full-tree parity](../artifacts/qa04/qa046/pages-deployment/full-tree-parity.json), [tar roundtrip](../artifacts/qa04/qa046/pages-deployment/package-roundtrip.json), [actual candidate HTTP positive](../artifacts/qa04/qa046/pages-deployment/actual-dist-local-http.json), [final live negative](../artifacts/qa04/qa046/pages-deployment/live-old-release-negative-final.json), [owner browser](../artifacts/qa04/qa046/pages-deployment/pages-current-evidence.json), [PWA acceptance](../artifacts/qa04/qa046/pages-deployment/qa03-pwa-update.json), [final workflow structure](../artifacts/qa04/qa046/pages-deployment/workflow-structure-final.json), [runtime-source comparison](../artifacts/qa04/qa046/pages-deployment/runtime-source-comparison.json).

The local base-commit value in review manifests must not be interpreted as a committed/published QA-04.6 revision. The proposed CI will record its own future commit after owner-approved publication. A documentation-only commit may retain the same runtime fingerprint; deployment provenance is checked separately. The original owner audio was not supplied; microphone testing uses generated MediaStreams. Physical devices, the original screenshot exception, general audio/latency/warp/AEC and unfinished QA-04 packages retain their prior limitations and decision B.

No commit, push, workflow dispatch, deployment, Pages setting mutation, user Service Worker activation, or user IndexedDB/localStorage/audio/project/recovery deletion was performed. All browser checks use owned isolated origins/profiles. Existing application update blockers and activation handlers remain unchanged.

Public HTTP verification samples the network vantage running the check; it is not a census of every CDN edge. Installed clients may intentionally retain an older active worker until existing save/capture/playback blockers are resolved. A green public HTTP check does not override those client safety guards or promise immediate activation in every browser.

## QA-04.7 final local verification

Unpublished local build **b166b7e2818e235e130b**, 573 Node tests. Full production inputs and standalone builders with LF/CRLF produced identical **127-file** prepared releases; tar extraction and bounded local project-subpath HTTP verification passed. [Canonical evidence](../artifacts/qa04/qa047/final2/canonical.json), [release manifest](../artifacts/qa04/qa047/final2/lf-release.json). This parity was executed on Windows, not a new native Linux CI run. The supplied b6c325f provenance is a local verifier fixture on a dirty worktree, not a new commit. Fresh public observation still shows c349 consistently in JSON/HTML/assets. No publication occurred. The existing CI matrix, artifact verification, post-deploy check and PWA user-data guards remain; the new peak jobs/pending preview now also participate in update blocking. Full current scope and remaining limits: [QA047 report](QA047_REPORT.md).
