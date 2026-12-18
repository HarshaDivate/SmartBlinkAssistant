# Blink Studio — Smart Blink Assistant v4.2

A browser-based blink-tracking and screen-break companion by Harsha Divate.

**Live demo:** [blink-studio-preview.vercel.app](https://blink-studio-preview.vercel.app)

**GitHub Pages:** [harshadivate.github.io/SmartBlinkAssistant](https://harshadivate.github.io/SmartBlinkAssistant/)

## Features

- Camera-based, local blink estimation using MediaPipe Face Mesh and eye aspect ratio (EAR), with calibration, session tracking, and an optional live preview.
- A clearly labeled simulated signal demo that does not count toward real tracking data.
- Configurable focus timer, quiet mode, optional reminder tone, and a 20-second break timer that works without camera access.
- Seven- and thirty-day activity summaries, duration-weighted blink rates, streaks, recent session history, and CSV exports for blink sessions and timed breaks.
- Six theme choices including system preference, responsive layout, and browser-local preferences and history.

## Run locally

1. Clone this repository.
2. Run `python -m http.server 8000` from the repository root.
3. Open `http://localhost:8000` in a modern browser.
4. Choose **Try demo** to explore without a camera, or **Start tracking** to grant camera access.

Camera access requires a secure context (HTTPS or localhost), a supported browser, and permission. MediaPipe Face Mesh is downloaded from a pinned CDN version; Internet access is needed for the first model load. Frames are processed in the browser rather than uploaded to a server. Session summaries and preferences remain in browser local storage; deleting local history clears tracking history. Export CSV files if you want to keep a copy.

## Architecture

- `index.html` — responsive, accessible dashboard markup
- `style.css` — themes and responsive visual system
- `script.js` — camera lifecycle, demo, timers, views, storage, CSV exports
- `core.mjs` — blink detection and analytics helpers
- `favicon.svg` — app icon

The five application files match the v4.2 Vercel production deployment. Previous versions remain available in the Git history.

## Limitations

Blink counts are estimates, not clinical measurements. Lighting, glasses, head angle and frame rate can affect detection. Completed break timers indicate a timer finished, not that the user looked away. No medical or diagnostic claims are made.

## Author

Harsha Divate · BCA graduate, REVA University

Educational and portfolio project.
