# Smart Blink Assistant — Blink Studio 4.2

A browser-based, privacy-first computer vision experiment for understanding blinking patterns and taking screen breaks. No accounts, backend, or paid APIs.

## Features

- Five curated color palettes (Matcha after dark, Oat milk, Lavender haze, Peach soda, Deep sea) and an automatic device theme.
- Quiet mode with an accessible modal and synchronized focus timer, including timer restoration after reload.
- Quick 20-second timed breaks, a seven-day break ritual and separate CSV export. Break completion records timer expiry, not verified eye-rest behavior.
- Camera-free, clearly labeled synthetic eye-signal demo for visitors and portfolio reviewers; demo samples never enter analytics.
- Live eye-aspect-ratio trace with a bounded sample window, updated at approximately 10 Hz.
- Opt-in camera sessions with explicit stop, preview toggle, and recalibration.
- MediaPipe Face Mesh estimates eye landmarks; eye aspect ratio (EAR) is computed in image coordinates.
- 30 consecutive valid frames with a consistency check establish a personal baseline; face loss resets incomplete calibration. Separate closing/reopening thresholds and a 50–500 ms closure window reject some noise and prolonged closures. Missing faces and frame gaps disarm detection.
- Today's estimated count, tracked duration, session rate after 15 seconds of tracked time, 7/30-day history with duration-weighted rates and explicit missing-data labels, and consecutive practice days (at least one minute of tracking per day).
- Separate focus timer with selectable 5–60 minute intervals, pause/reset, optional audio and a 20-second look-away break.
- Local browser storage for session summaries, theme and preferences; CSV export and history deletion.
- Responsive themeable interface, labeled controls, keyboard focus and reduced-motion styling.

## Run locally

With Python 3 installed, run from the repository directory:

    python -m http.server 8000

Open http://localhost:8000 in a modern browser. Use HTTPS or localhost for webcam access. The model is loaded from a version-pinned jsDelivr URL only after Start tracking; an internet connection is required for the first model load. No frames or face landmarks are saved or uploaded by the application.

## Automated checks

Requires Node.js 18+ (no npm dependencies):

    node --test core.test.mjs
    node --input-type=module --check < script.js

## Browser acceptance checklist

- On initial load, no camera permission request appears. Try the synthetic demo and verify that no camera starts and analytics remain unchanged. Timer and theme work with the camera off.
- Allow and deny camera permission; verify usable recovery instructions.
- Start, calibrate with eyes open, blink naturally, briefly leave the frame, return, then end. Confirm camera indicator turns off.
- Test glasses, varied lighting, phone rotation, preview hidden, slow hardware and interrupted sessions. Compare against manually counted blinks; report false positives and missed blinks rather than claiming accuracy.
- Check timer pause, reset, interval changes, background/resume, and reminder sound. Browsers may delay reminders in background tabs.
- Verify all themes, device theme, quiet-mode keyboard focus, timer reload recovery, timed-break counting and export. Verify 7/30-day range switching, reload recovery, date rollover, CSV export, delete history, keyboard controls and small screens.

## Data and limitations

Historical v3 counts cannot reliably be mapped to dated sessions; v4 starts a new data store and leaves old data untouched unless Delete local history is used. Session summaries are saved approximately every five seconds and on page hide. An interrupted session can lose recent unsaved frames. Use one tracking tab at a time; simultaneous tabs are not synchronized. Tracking pauses when the page is hidden or a face is not detected. Camera frames are processed locally; third-party CDN requests still occur for model assets.

EAR is a heuristic, not a clinical measurement. Lighting, glasses, pose, camera quality and frame rate can cause missed or false detections. Blink rate does not establish whether someone has dry eyes or eye strain. The app is not a medical device, treatment, diagnosis or validated clinical tool. The timer is a general wellness reminder.

## Deployment

The project remains static and compatible with GitHub Pages or other HTTPS static hosting. The existing live site at https://harshadivate.github.io/SmartBlinkAssistant/ serves whichever branch is configured in GitHub Pages; the upgrade branch must be reviewed before promotion.

## Author

Harsha Divate. Educational and portfolio project.
