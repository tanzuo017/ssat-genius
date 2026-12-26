/* The planning engine: pure functions, no DOM, no clock. Works in the browser (window.Planner) and in Node for tests.
   build() lays out the days up to the test. route() finds the most even way to reach a goal score. */
(function (root) {
  'use strict';
  const MAX = { maths: 50, reading: 40, verbal: 60 };
  const AREAS = ['maths', 'reading', 'verbal'];
  const MINS = { miss: 1.5, rev: .4, word: 3, root: 8, pat: 15, report: 15, check: 10 };
  const PAT_QS = 10;   // questions in a 15-minute maths pattern block

  // What to rotate through when there is time left over, by weakest area.
  const MIX = { maths: ['pat', 'word', 'pat', 'root'], verbal: ['word', 'root', 'word', 'pat'], reading: ['word', 'pat', 'root', 'pat'] };

  /* c = { days: days until the test, mins: a day, horizon,
           sections: [{ id, test, testTitle, title, area, mins }] not yet sat, tests: [{ id, title, mins }] not yet sat in full,
           miss: [mistakes coming due on day 0, 1, …], due: [words coming due…], groups, roots, pats: how many are left to learn, weak: area | null } */
  function build(c) {
    const out = [], days = Math.max(0, c.days), study = Math.max(0, days - 1);   // the day before the test is a light one
    const left = { word: c.groups, root: c.roots, pat: c.pats };
    const mix = MIX[c.weak] || MIX.verbal;
    let owedMiss = 0, owedDue = 0, turn = 0, report = null;

    // Where the tests go. Three hours a day or more: whole tests, never two days running. Less: one section at a time.
    const slots = {};
    if (c.mins >= 180) {
      const n = Math.min(c.tests.length, Math.ceil(study / 2)), step = n ? Math.max(2, Math.floor(study / n)) : 1;
      for (let i = 0; i < n; i++) slots[i * step] = [{ k: 'test', test: c.tests[i].id, title: c.tests[i].title, mins: c.tests[i].mins }];
    } else {
      const byTest = [...new Set(c.sections.map(s => s.test))];
      const order = byTest.flatMap(t => c.sections.filter(s => s.test === t).sort((a, b) => (b.area === c.weak) - (a.area === c.weak)));
      const per = c.mins >= 120 ? 2 : 1, every = c.mins < 60 ? 2 : 1;
      const step = order.length ? Math.max(every, Math.floor(study / Math.ceil(order.length / per))) : 1;
      for (let d = 0, i = 0; d < study && i < order.length; d += step, i += per) slots[d] = order.slice(i, i + per).map(s => ({ k: 'sec', id: s.id, test: s.test, title: s.testTitle + ': ' + s.title, mins: s.mins }));
    }

    for (let d = 0; d < Math.min(days, c.horizon || 14); d++) {
      const eve = d === days - 1, tasks = (slots[d] || []).slice(), full = tasks.some(t => t.k === 'test');
      let time = (eve ? Math.min(c.mins, 40) : c.mins) - tasks.reduce((a, t) => a + t.mins, 0);
      const add = (k, n, mins) => { tasks.push({ k, n, mins: Math.max(1, Math.round(mins)) }); time -= mins; };
      owedMiss += c.miss[d] || 0; owedDue += c.due[d] || 0;
      if (eve) { tasks.push({ k: 'check', mins: MINS.check }); time -= MINS.check; }
      if (report && !full && time >= MINS.report) { tasks.push({ k: 'report', title: report, mins: MINS.report }); time -= MINS.report; report = null; }
      // Reviews before anything new. Mistakes get at most half the time that's left, so they never crowd out the rest.
      const m = Math.min(owedMiss, Math.floor(Math.max(0, time) * (eve ? .6 : .5) / MINS.miss));
      if (m) { add('miss', m, m * MINS.miss); owedMiss -= m; }
      const w = Math.min(owedDue, 40, Math.floor(Math.max(0, time) / MINS.rev));
      if (w) { add('rev', w, w * MINS.rev); owedDue -= w; }
      // Something new, never on the day before the test.
      if (!eve) {
        const got = { word: 0, root: 0, pat: 0 };
        for (let tries = 0; tries < 4 && time >= MINS.word;) {
          const k = mix[turn % mix.length]; turn++;
          if (left[k] > 0 && got[k] < 3 && time >= MINS[k]) { got[k]++; left[k]--; time -= MINS[k]; tries = 0; } else tries++;
        }
        ['pat', 'word', 'root'].forEach(k => { if (got[k]) tasks.push({ k, n: got[k] * (k === 'pat' ? PAT_QS : 8), sets: got[k], mins: got[k] * MINS[k] }); });
      }
      if (full) report = tasks[0].title;
      out.push({ d, eve, tasks, mins: tasks.reduce((a, t) => a + t.mins, 0) });
    }
    return out;
  }

  // Marks to add in each area to reach a total, sharing the work out evenly: win back the same share of the missing
  // marks in every subject, as small a share as does it, then drop any mark that isn't needed.
  // scale(area, raw) → scaled score. Returns null when the goal is out of reach.
  function route(now, goal, scale) {
    const gap = {}, n = {}; AREAS.forEach(a => { gap[a] = Math.floor(MAX[a] - now[a] + 1e-9); });
    const total = m => AREAS.reduce((t, a) => t + scale(a, now[a] + m[a]), 0);
    const at = share => { AREAS.forEach(a => { n[a] = Math.min(gap[a], Math.ceil(share * gap[a] - 1e-9)); }); return total(n); };
    const shares = [...new Set([0].concat(...AREAS.map(a => Array.from({ length: gap[a] }, (_, i) => (i + 1) / gap[a]))))].sort((x, y) => x - y);
    if (!shares.some(s => at(s) >= goal)) return null;
    for (;;) {
      const spare = AREAS.filter(a => n[a] && total(Object.assign({}, n, { [a]: n[a] - 1 })) >= goal).sort((x, y) => n[y] / gap[y] - n[x] / gap[x])[0];
      if (!spare) break;
      n[spare]--;
    }
    return Object.assign({ total: total(n) }, n);
  }

  const api = { MAX, AREAS, PAT_QS, build, route };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Planner = api;
})(typeof window !== 'undefined' ? window : globalThis);
