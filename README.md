# SSAT Genius: Upper Level SSAT practice (unofficial)

A static website: a landing page, a dashboard, 5 full practice tests on a test-centre style exam screen, and a diagnostic report after every test or section.

## Open it

**On your own computer:** double-click `index.html`. Everything works offline, except the two web fonts and smooth scrolling, which fall back quietly.

**As a website:** upload this whole folder to any static host (Hostinger, Netlify, GitHub Pages). No server code is needed.

Anyone can use everything without signing in. A guest's results stay in the browser tab and go when it is closed. "Continue with Google" saves them to an account and moves over what was already done. "Download my results" / "Load my results" on the dashboard move results between computers.

## Google sign-in and saved results

Off until you set `supabaseKey` in `theme.js`. To turn it on:

1. Supabase dashboard > SQL Editor: run `supabase/setup.sql` (kept one folder above this one, so it is not published).
2. Google Cloud console: create an OAuth client of type "Web application". Authorised redirect URI: `https://ywczzdkurtzjqqtrouky.supabase.co/auth/v1/callback`.
3. Supabase > Authentication > Sign In / Providers > Google: enable it and paste the client ID and secret.
4. Supabase > Authentication > URL Configuration: set the Site URL to `https://tanzuo017.github.io/ssat-genius/` and add `http://localhost:8000/` to the redirect URLs for testing.
5. Put the publishable key (Project Settings > API Keys) in `theme.js`, then run `node seo/build.js` to update the public wording.

Signing in does not work from a double-clicked file; that keeps email-only sign-in.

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
| `data/*.json` | The tests (5 shown in index.json; the 12 bank tests are kept hidden for practice), scoring tables, words, ideas, maths patterns. **Do not edit the test files.** |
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
