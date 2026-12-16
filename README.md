# SSAT Genius: Upper Level SSAT practice (unofficial)

A static website: a landing page with email-only sign-in, a dashboard, 12 full practice tests on a test-centre style exam screen, and a diagnostic report after every test or section.

## Open it

**On your own computer:** double-click `index.html`. Everything works offline, except the two web fonts and smooth scrolling, which fall back quietly.

**As a website:** upload this whole folder to any static host (Hostinger, Netlify, GitHub Pages). No server code is needed.

Each person signs in with their email only. Their results are saved in **that browser**, under that email. Nothing is sent anywhere. "Download my results" / "Load my results" on the dashboard move results between computers.

## Practise faster for testing

Add `?speed=60` to the address (for example `index.html?speed=60#home`). Every clock then runs 60 times faster, so a full test takes about 4 minutes. Reports label these runs.

## What is where

| File | What it does |
| --- | --- |
| `theme.js` | **Every colour, size, label and limit.** Change the exam look here. |
| `app.css` | The exam screen (Arial, test-centre layout). |
| `site.css` | Landing page, dashboard, reports, practice pages. |
| `js/exam.js` | The exam: clock, sections, breaks, essay, PDF Viewer, dialogs. |
| `js/analysis.js`, `js/report.js`, `js/charts.js` | Scoring, timing analysis and the report. |
| `js/pages.js` | Landing page, dashboard, progress, mistakes, vocabulary, worksheets, paper marking. |
| `js/scoring.js`, `js/clock.js` | Pure scoring and clock logic (tested). |
| `data/*.json` | The 12 tests, scoring tables, words, ideas, maths patterns. **Do not edit the test files.** |
| `data/bundle.js` | Generated from `data/*.json` so the site opens without a server. |
| `worksheets/` | Printable synonym worksheets (PDF). |

After changing anything in `data/`, rebuild the bundle (it also re-checks all 1,992 questions):

```bash
python3 tools/build-data.py
```

Run the scoring and clock tests:

```bash
node tests/run-tests.js
```

## Licence

All rights reserved: free to use for practice, but copying, hosting or building on SSAT Genius needs written permission. See `LICENSE.md`.

## Not official

Not affiliated with the SSAT, EMA or any test-centre company. Scaled scores and percentiles are estimates.
