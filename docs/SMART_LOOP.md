# Smart Loop timing - QA-04.5

Microphone layers offer Fixed, Free and Smart. Smart starts on the shared bar clock
and records until Finish or the existing 16-bar safety limit. Finish stops at the
actual audio frame, without waiting for the next bar. Nearest absolute musical
length wins; exact ties choose the shorter length; very short captures choose one
bar. Families: 1/2/4/8/16 (default) or 1/3/6/12. The requested 24-bar alternative is
not enabled under the existing 16-bar / 96-second resource bound. Fixed and Free
remain available. Six/twelve-bar layers fit the existing maximum 64-bar LCM policy;
3/4-bar layers still have a 12-bar common cycle, never forced into a 4-bar cycle.

The original dry capture is stored first. A separate float WAV has exactly the
chosen frame count: excess audio is trimmed, missing duration is explicit silence.
Five-millisecond edge fades affect only that derivative. Preparation yields every
65536 frames and never mutates the original. This is duration fitting, not internal
beat correction or time stretching. Original and Smart previews and Original timing
bypass are available in the inspector. Both assets are packaged/remapped in EHS.

A newly saved microphone Smart clip joins at its next own musical boundary using
an AudioEngine audio-clock admission time; unrelated layers keep their sources.
The admission map is session-only and clears on Stop. Existing incremental Loop
playback handles cycle growth; independent Free audio keeps its original semantics.
Per-layer take Undo also restores the previous layer descriptor/cycle. Transfer
uses the fitted PCM through the existing shared Arrangement transfer path.

Smart instrument capture, changing an inferred result by reprocessing the original,
full four-source continuity, long-limit/recovery and end-to-end export acceptance
remain required before general production acceptance. The Length control alone is
not a validated reprocess operation for an existing derivative.

Admission uses one captured AudioContext time for both musical position and the
deadline; comparisons are rounded to sample frames. The retained deterministic
quantum diagnosis reproduces how two clock reads could otherwise defer an entire
cycle. A dedicated regression verifies the single-read/128-frame case.
