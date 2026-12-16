// Run with:  node tests/run-tests.js   (from the app folder)
const path = require('path');
const fs = require('fs');
const Scoring = require('../js/scoring.js');
const Clock = require('../js/clock.js');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/scoring.json'), 'utf8'));

let pass = 0, fail = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : `  got ${JSON.stringify(got)} want ${JSON.stringify(want)}`));
}

// 1. The 11 worked examples in scoring.json
S.test_vectors.forEach((v, i) => {
  const r = Scoring.raw(v.right, v.wrong);
  const sc = Scoring.scaled(S, v.section, r, v.level);
  const pct = {};
  for (const g of ['8', '9', '10', '11']) pct[g] = Scoring.percentile(S, v.section, sc, g);
  check(`vector ${i + 1} ${v.section} ${v.level || ''} raw`, r, v.raw);
  check(`vector ${i + 1} scaled`, sc, v.scaled);
  check(`vector ${i + 1} percentiles`, pct, v.percentile);
});

// 2. Raw never below zero; top allowance capped at 50
check('raw floor', Scoring.raw(1, 20), 0);
check('top cap', Scoring.scaled(S, 'quantitative', 50, 'top'), 800);
check('null percentile label', Scoring.percentileLabel(S, 'verbal', 505, 9), 'under 60');
check('total under lowest', Scoring.totalPercentileLabel(S, 1600, 9), 'under 60');
check('total top', Scoring.totalPercentile(S, 2400, 9), 99);

// 3. Clock: time left comes from a stored end time, so sleeping/reload cannot add time
const t0 = 1_000_000;
const sec = Clock.start(t0, 30 * 60 * 1000);
check('clock full', Clock.remaining(sec, t0), 1800000);
check('clock after 10 min', Clock.remaining(sec, t0 + 600000), 1200000);
check('clock after 1 min sleep (no ticks)', Clock.remaining(sec, t0 + 60000), 1740000);
check('clock never negative', Clock.remaining(sec, t0 + 99999999), 0);
check('clock expired', Clock.expired(sec, t0 + 1800000), true);
check('format', Clock.format(1268000), '00:21:08');
check('format rounds up partial seconds', Clock.format(1500), '00:00:02');
// catch-up: a chain of steps where the tab was closed across two of them
const steps = [{ ms: 1000 }, { ms: 2000 }, { ms: 3000 }];
const r = Clock.catchUp(steps, 0, t0, t0 + 3500);
check('catch-up lands in step 3', r.index, 2);
check('catch-up step 3 ends on time', r.endsAt, t0 + 6000);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
