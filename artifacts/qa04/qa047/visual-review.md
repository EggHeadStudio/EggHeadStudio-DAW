# QA-04.7 actual visual review

Local owner-testing build **b166b7e2818e235e130b**. Screenshots are actual built application captures. They were opened for visual inspection; numerical pixels/PCM and source identities are recorded separately. No proprietary reference artwork or official logo/icon bytes were changed.

## Master before and after

Public c349, two microphone captures transferred from Loop: unavailable output, zero Master canvas pixels, native Firefox missing-suspend error.

![Public before](p0-master/before/public-master-before-play.png)

Final local b166, actual restored seven-track mixed project, real processed stereo output:

![Final desktop](final2/master-firefox/ehs-restored.png)

Final local mobile, complete waveform remains bright with a separate export selection overlay:

![Final mobile](final2/master-firefox/width-390.png)

## Cross-workspace gallery

| Surface | Desktop | Mobile |
| --- | --- | --- |
| Arrangement / Master | [Desktop](final2/master-firefox/ehs-restored.png) | [Mobile](final2/master-firefox/width-390.png) |
| Loop Studio | [Desktop](final2/ui/loop-desktop.png) | [Mobile](final2/ui/loop-mobile.png) |
| Recording Studio | [Desktop](final2/ui/recording-desktop.png) | [Mobile](final2/ui/recording-mobile.png) |
| Sample Studio | [Desktop](final2/ui/sample-desktop.png) | [Mobile](final2/ui/sample-mobile.png) |
| Sampler / Piano Roll | [Desktop](final2/ui/sampler-piano-desktop.png) | [Mobile](final2/ui/sampler-piano-mobile.png) |
| Drum performance | [Desktop](final2/ui/rack-performance-desktop.png) | [Mobile](final2/ui/rack-performance-mobile.png) |
| Mastering Studio | [Desktop](final2/ui/master-desktop.png) | [Mobile](final2/ui/master-mobile.png) |
| Export Studio | [Desktop](final2/ui/export-desktop.png) | [Mobile](final2/ui/export-mobile.png) |

Reviewed consistency: shared teal/charcoal palette, typography, selection/recording semantics, device shells, contextual controls and mobile navigation; no waveform Retry/Diagnostics or footer internal build identifiers. Original logo/icon retained. About keeps read-only owner-testing/version information out of musical workspaces. Save/recovery controls remain in the dedicated recovery tests.

The earlier 498-pixel full-page Export capture is retained under candidate-6/ui. Blank and populated follow-up geometry and both final UI audits found 390/390 mobile bounds with no overflow. The first capture's one-off width was not assigned a speculative confirmed product cause, and no CSS workaround was added.

The alpha regression is separate: before selection dimmed both whole stereo paths to 0.22; after they stay opaque and before/after export-range canvas hashes match. This was corrected in the actual drawing function, with real unchanged peaks.

These captures do not certify every interaction state, contrast assessment, screen reader, physical device or listening condition. Automated axe results include incomplete manual color/contrast assessments; those remain release work.
