# Intelligent Audio Sync analysis - QA-04.5

The new experimental Analyze timing action on audio Loop layers does not change
PCM or tempo. A local module Worker computes channel-max RMS positive flux in
5 ms windows, local-peak candidates with an 80 ms refractory interval, then maps
candidates to the known project beat grid. Four or more candidates and >=85%
within 60 ms identify proximity only. Half/double beat ambiguity is always explicit.
Steady tones, silence or weak evidence do not receive forced timing correction.

The Worker receives owned channel copies, never transfers live AudioBuffer data,
limits material to 120 seconds and has a 30-second watchdog. Cancel/remount/project
replacement terminates it, removes task ownership and leaves original PCM intact.
PWA activation blocks while analysis is active. No external service/CDN is used.

Existing Sample Studio stretch uses a 1024-sample Hann overlap-add window,
a quarter-window synthesis hop and bounded waveform correlation search shared
across stereo channels. Shorter than 32 frames falls back to resampling. It is
synchronous, with factor bounds 0.25 to 4, and has no transient/warp-anchor or
long-vocal quality guarantee. It remains unchanged; no new
production warp path or quality claim is introduced. Pitch, transients, vocals,
polyphonic quality, stereo coherence and long/mobile performance need a validated
channel-coherent stretch/warp implementation and listening/PCM acceptance.
The UI intentionally offers analysis rather than a nonfunctional Sync switch.
