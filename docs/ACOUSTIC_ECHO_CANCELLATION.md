# Speaker Recording capabilities - QA-04.5

Speaker is an optional experimental shared microphone profile. It requests browser
AEC only when getSupportedConstraints reports that option. Noise suppression and
automatic gain remain separately selectable; neither is enabled implicitly. Actual
getSettings results are shown when acquired; absence means Unconfirmed. Browser
processing happens before the application receives PCM, so truly pre-browser audio
cannot be recovered or promised. Use Studio / Raw with headphones as reference.

Digital isolation remains unchanged: output/backing/click/monitor routes never
feed the saved microphone worklet input. AEC is a separate acoustic problem. No
reference subtraction or unvalidated adaptive filter was added. Local reference
AEC, delay/drift/path estimation, stereo/double-talk and changing-room simulation
remain unimplemented; no ERLE, convergence or musical-quality result is claimed.

Owner-led physical checks remain required on iPhone, Android, laptop speakers,
interfaces and monitors, using headphones as the comparison. Record desired vocal/
instrument plus playback, inspect actual browser processing, listen for transient
loss/pumping, then compare saved PCM and export. Do not equate synthetic dry-input
leakage with physical acoustic cancellation. No audio is uploaded for processing.

## Primary references consulted

The [W3C Media Capture specification](https://www.w3.org/TR/mediacapture-streams/)
distinguishes recognized constraints, device capabilities and applied settings.
The application reports the latter rather than treating an accepted request as
proof. Its simple true/false AEC request delegates reference selection to the UA.
[WebRTC audio requirements, RFC 7874](https://www.rfc-editor.org/rfc/rfc7874)
recognize that echo-control processing may be unsuitable for music and should be
controllable. The [upstream AEC3 source](https://webrtc.googlesource.com/src/+/refs/heads/main/modules/audio_processing/aec3/)
was identified as an established reference implementation, not incorporated or
benchmarked here. A WASM wrapper, reference alignment, music/double-talk evaluation,
license review and deterministic offline integration would be separate work.
