# QA-04.6 local review and optional Git publication

> Authorized owner-testing publication checkpoint: canonical runtime `7040025703752df39edb` (including the bundled favicon link). The owner authorized direct publication to `main` on 2026-12-21. Earlier unpublished-candidate statements and IDs below describe frozen prepublication reviews. See [deployment investigation](PAGES_DEPLOYMENT.md) for the Markdown normalization follow-up; final CI/public verification is recorded by the Pages workflow. Existing QA completion limits remain open.


Latest local continuation build: **`980e9dfdb7c6b08a8142`**. Read [PAGES_DEPLOYMENT.md](./PAGES_DEPLOYMENT.md) for the canonical build/version correction, current scoped checks, authenticated-settings/archive access limits and proposed CI gates. The owner-audio full regression below remains labelled `2465...`. These changes remain unpublished.

No commit, push, deployment or QA-05 device run has been performed by this batch. The current decision is B; read QA046_REPORT.md and the final command ledger for the candidate and exact open requirements. Use an unused browser origin/profile for destructive QA fixtures, which deliberately create and replace test projects.

## Review and verification (PowerShell)

```powershell
Set-Location C:\Users\mfi0alta\Desktop\SoftwareDevelopment\EggHeadStudio_DAW
git --no-pager status --short
git --no-pager diff --stat
git --no-pager diff --check
npm.cmd test
npm.cmd run build
node scripts/verify-ui-build.mjs
$env:EHS_QA046_RUN = 'owner-review-01'
node scripts/run-qa046-final.mjs
```

Choose a new run label on every rerun. Failures are retained and unexpected failures stop that run. Windows WebKit capability limits are reported separately. An acoustic-investigation exit code of zero is not AEC quality acceptance: inspect qualityPassed and productionEnabled. The production/runtime/fixture hash must match the candidate under review. Do not edit source or fixtures while a frozen batch is running. Standalone PWA update checks must run after other owned QA browser contexts close.

## Open the built application

```powershell
python -m http.server 8080 --directory dist
```

Visit http://127.0.0.1:8080/ and compare the displayed build with dist/version.json. Review Raw/Smart input gain, Sample original comparison, all-source Smart Loop capture, Refit and Undo, take/layer duplicates, real Master refresh and the resulting exports. Keep backup EHS files before owner projects are opened in an evolving candidate. General history is session-scoped; committed original/derived audio is portable. The local acoustic research module is intentionally not selectable. Close the local server with Ctrl+C.

The current owner-addendum screenshot gallery is [visual-review.html](../artifacts/qa04/qa046/owner-addendum/visual-review.html); the earlier root gallery remains historical. Physical microphone/speaker, phone/Bluetooth timing, installation and music listening remain separate release checks; synthetic streams do not certify them.

## Optional publication, only after reviewing the exact paths

The reviewed-paths manifest identifies this batch's files; inspect it against status and the source/evidence manifests before staging. Do not stage unrelated owner changes. The inspected branch is main with upstream origin/main. These commands are provided for the owner and were not executed:

```powershell
$qa046Files = Get-Content artifacts/qa04/qa046/pages-deployment/reviewed-paths.json -Raw | ConvertFrom-Json
$qa046Files
$qa046Pathspec = Join-Path $env:TEMP ("ehs-qa046-pathspec-" + [guid]::NewGuid().ToString('N') + '.txt')
[IO.File]::WriteAllText($qa046Pathspec, ($qa046Files -join "`0") + "`0", [Text.UTF8Encoding]::new($false))
git --literal-pathspecs add --pathspec-from-file=$qa046Pathspec --pathspec-file-nul
if ($LASTEXITCODE -ne 0) { throw 'Staging failed; inspect Git output before continuing.' }
Remove-Item -LiteralPath $qa046Pathspec
git --no-pager diff --cached --stat
git --no-pager diff --cached --check
git commit -m "QA-04.6 - Smart production, reversible input processing and measured rhythmic sync"
git push origin main
```

The NUL-separated pathspec file avoids the Windows command-line length limit when staging the reviewed evidence paths. Pushing does not certify or authorize deployment. QA-04 remains open while the report's mandatory engineering/integration requirements remain open. No automatic transition to QA-05 is made.

## Terminal pager

The commands above use git --no-pager to avoid the (END) view. In an existing Git pager, click the terminal and press the plain q key (no modifier). LF/CRLF warnings concern line-ending conversion; they do not mean a running audio/build job is stuck. No global Git line-ending settings were changed.

## Exact baseline reconstruction

The optional `node artifacts/qa04/qa046/benchmark-baseline.mjs --build-only` reconstructs the original 6830 runtime from Git HEAD plus the recorded mixed LF/CRLF map, checks all original hashes, and removes only its owned temporary checkout. It does not change this workspace or start a browser. The executed baseline browser benchmark and its failed reconstruction attempts remain recorded separately.


## Owner-reported regression addendum

The owner screenshot build `23978a0aa9` matches the older public deployment. The completed owner-audio candidate before deployment normalization was `2465c5180a9e77656085`; the latest canonical build is identified above and remains unpublished. Read the Owner-Reported Regression section in [QA046_REPORT.md](./QA046_REPORT.md). Its new complete regression ledger is `artifacts/qa04/qa046/owner-final5/commands.json`; the earlier final8 ledger continues to describe the earlier e0f candidate.

The new visible workflow is Capture mode - new layers > Smart > Microphone / Sampler / Drum Rack > Record > Finish > Copy all layers to Arrangement. Microphone profiles are named separately in the main toolbar. A new layer selects/focuses its actual Record action. Per-layer capture overrides remain visible. Inspect the Master row before Play: it automatically draws the real complete output. If a render fails, use Diagnostics to retain the exception/build/source metadata and Retry to rerun the authoritative renderer; do not clear project storage.


### Open the verified local distribution

Serve `dist` on a local port, for example:

```powershell
python -m http.server 8788 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8788/` and check the build identity in the footer. This serves the versioned distribution rather than the unbuilt source entry. The hosted Pages site remains the saved baseline until a separately authorized publication. Opening a different local origin does not erase projects on existing origins; use the application's portable EHS UI to review an existing composition there.
