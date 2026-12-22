// Run with:  node tests/planner-check.js   Tries the planner on thousands of situations and checks its promises.
const path = require('path'), fs = require('fs');
const P = require('../js/planner.js'), Sc = require('../js/scoring.js');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/scoring.json'), 'utf8'));
let bad = 0, n = 0;
const ok = (c, msg, x) => { n++; if (!c) { bad++; if (bad < 10) console.log('FAIL', msg, JSON.stringify(x).slice(0, 400)); } };
const tests = [1, 2, 3, 4, 5].map(i => ({ id: 'T' + i, title: 'Test ' + i, mins: 190 }));
const secs = tests.flatMap(t => [['Q1', 'maths', 30], ['R', 'reading', 40], ['V', 'verbal', 30], ['Q2', 'maths', 30]].map(([s, area, mins]) => ({ id: t.id + '-' + s, test: t.id, testTitle: t.title, title: s, area, mins })));
for (const days of [0, 1, 2, 3, 5, 7, 14, 40, 120]) for (const mins of [30, 60, 120, 180]) for (const weak of [null, 'maths', 'reading', 'verbal'])
  for (const done of [0, 2, 5]) for (const load of [0, 8, 60]) for (const left of [0, 95]) {
    const c = { days, mins, weak, horizon: 14, tests: tests.slice(done), sections: secs.slice(done * 4), miss: [load, 3], due: [load, 0, 5], groups: left, roots: left, pats: left }, before = JSON.stringify(c);
    const plan = P.build(c), info = { days, mins, weak, done, load, left };
    ok(JSON.stringify(c) === before, 'input unchanged', info);
    ok(plan.length === Math.min(days, 14), 'one entry a day', info);
    const seen = [];
    plan.forEach(d => {
      const big = d.tasks.filter(t => t.k === 'test' || t.k === 'sec');
      seen.push(...big.map(t => t.id || t.test));
      ok(d.mins <= Math.max(mins, big.reduce((a, t) => a + t.mins, 0)) + 2, 'fits the time', { info, d });
      ok(!d.eve || (d.d === days - 1 && d.mins <= 41 && !d.tasks.some(t => ['test', 'sec', 'word', 'root', 'pat'].includes(t.k))), 'light day before the test', { info, d });
      ok(d.tasks.every(t => t.mins > 0), 'no empty tasks', { info, d });
      if (left) ok(d.tasks.length > 0, 'something to do', { info, d });
    });
    ok(new Set(seen).size === seen.length, 'no test or section twice', info);
    if (mins >= 180) plan.forEach((d, i) => ok(!(i && [plan[i - 1], d].every(x => x.tasks.some(t => t.k === 'test'))), 'no two tests in a row', info));
  }
const scale = (a, r) => Sc.scaled(S, a === 'maths' ? 'quantitative' : a, r, null), sum = o => P.AREAS.reduce((t, a) => t + scale(a, o[a]), 0);
for (let m = 0; m <= 50; m += 6.25) for (let r = 0; r <= 40; r += 5) for (let v = 0; v <= 60; v += 7.5) for (const goal of [2094, 2268, 2316, 2364, 2382, 2400]) {
  const now = { maths: m, reading: r, verbal: v }, x = P.route(now, goal, scale), info = { now, goal, x };
  if (!x) { ok(goal > 2380 && P.AREAS.some(a => now[a] % 1), 'reachable', info); continue; }
  const to = { maths: m + x.maths, reading: r + x.reading, verbal: v + x.verbal };
  ok(P.AREAS.every(a => to[a] <= P.MAX[a] && x[a] >= 0), 'inside the paper', info);
  ok(sum(to) >= goal && sum(to) === x.total, 'reaches the goal', info);
  { const sh = P.AREAS.filter(a => P.MAX[a] - now[a] >= 8).map(a => x[a] / (P.MAX[a] - now[a])); if (sh.length > 1) ok(Math.max(...sh) - Math.min(...sh) < .4, 'no subject carries it alone', info); }
  if (sum(now) < goal) P.AREAS.forEach(a => { if (x[a]) ok(sum({ ...to, [a]: to[a] - 1 }) < goal, 'nothing wasted', info); });
  else ok(x.maths + x.reading + x.verbal === 0, 'already there', info);
}
console.log(bad ? `${bad} of ${n} checks failed` : `${n} planner checks: all good`);
process.exit(bad ? 1 : 0);
