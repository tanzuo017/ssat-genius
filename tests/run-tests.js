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

// sync: combining this browser's results with the account's
global.window = { THEME: {}, location: { protocol: 'file:' } };
require('../js/cloud.js');
const merge = global.window.Cloud.merge;
const A = { updatedAt: 1, settings: { grade: 8 }, deleted: {}, attempts: { a: { phase: 'complete' }, b: { phase: 'run' } }, active: 'b', words: {}, retries: { q: [{ ts: 1 }] }, ideaRuns: [] };
const B = { updatedAt: 2, settings: { grade: null }, deleted: { b: 2 }, attempts: { a: { phase: 'run' }, c: { phase: 'complete' } }, active: null, words: {}, retries: { q: [{ ts: 1 }, { ts: 2 }] }, ideaRuns: [] };
const M = merge(A, B);
check('sync keeps both sides, drops deleted', Object.keys(M.attempts).sort(), ['a', 'c']);
check('sync never un-finishes a test', M.attempts.a.phase, 'complete');
check('sync clears a deleted active test', M.active, null);
check('sync keeps grade when newer side has none', M.settings.grade, 8);
check('sync joins retries once each', M.retries.q.length, 2);
check('sync order does not matter', merge(B, A).attempts, M.attempts);

// sync: maths pattern progress from two devices
const pat = (u, forms, qs) => ({ updatedAt: u, patterns: { forms, qs: qs || {} } });
const both = (x, y) => {
  const one = merge(pat(1, { f: x }), pat(2, { f: y })).patterns.forms.f;
  check('sync pattern form is the same from either device', merge(pat(1, { f: y }), pat(2, { f: x })).patterns.forms.f, one);
  return one;
};
const two = merge(pat(1, { A2: { lvl: 1, at: 10, t1: 10 } }), pat(2, { D1: { lvl: 1, at: 20, t1: 20 } })).patterns.forms;
check('sync keeps patterns from both devices', Object.keys(two).sort(), ['A2', 'D1']);
check('sync keeps a locked-in form', both({ lvl: 2, at: 50, t1: 10 }, { lvl: 1, at: 60, t1: 60 }).lvl, 2);
check('sync keeps the earlier first tick', both({ lvl: 1, at: 10, t1: 10 }, { lvl: 1, at: 30, t1: 30 }).at, 10);
check('sync: a later miss clears the ticks', both({ lvl: 2, at: 50, t1: 10 }, { lvl: 0, at: 0, miss: 60 }).lvl, 0);
check('sync: an earlier miss does not', both({ lvl: 1, at: 50, t1: 50 }, { lvl: 0, at: 0, miss: 40 }).lvl, 1);
check('sync: a miss between ticks leaves one', both({ lvl: 2, at: 50, t1: 10 }, { lvl: 0, at: 0, miss: 40 }).lvl, 1);
check('sync: progress saved before miss dates still counts', both({ lvl: 2, at: 50, seen: 1 }, { lvl: 0, at: 0, seen: 1 }).lvl, 2);
const tr = (u, t) => ({ updatedAt: u, patterns: { forms: {}, qs: {}, tries: t } });
check('sync keeps the later try-first answer and both devices\' patterns', merge(tr(5, { A1: { at: 9, v: 'skip' }, B1: { at: 1, v: 'more' } }), tr(6, { A1: { at: 3, v: 'more' } })).patterns.tries, { A1: { at: 9, v: 'skip' }, B1: { at: 1, v: 'more' } });
check('sync joins question history', merge(pat(1, {}, { q: { n: 3, t: 5, ok: 1 } }), pat(2, {}, { q: { n: 1, t: 9 } })).patterns.qs.q, { n: 3, t: 9, ok: 1 });
const again = merge(pat(1, { f: { lvl: 2, at: 50, t1: 10 } }), pat(2, { f: { lvl: 0, at: 0, miss: 40 } }));
check('sync twice changes nothing', merge(again, again).patterns, again.patterns);
check('sync copes with no pattern progress', merge(A, pat(3, { f: { lvl: 1, at: 1 } })).patterns.forms.f.lvl, 1);


// sync: vocabulary from two sides
const word = (u, w) => ({ updatedAt: u, words: { w } });
check('sync adds up days a word was known', merge(word(1, { goodDays: ['2026-01-01'], weak: true }), word(2, { goodDays: ['2026-01-03'] })).words.w, { goodDays: ['2026-01-01', '2026-01-03'], weak: false });
check('sync: a fresh miss resets the word', merge(word(1, { goodDays: ['2026-01-01'] }), word(2, { goodDays: [], weak: true })).words.w, { goodDays: [], weak: true });
const vb = merge({ updatedAt: 1, verbal: { words: { laud: { lvl: 1, at: 5, t1: 5 } }, syn: { q: { lvl: 1, at: 5, t1: 5, first: 1 } } } }, { updatedAt: 2, verbal: { words: { zeal: { lvl: 1, at: 6, t1: 6 } }, syn: { q: { lvl: 0, at: 0, miss: 9, seen: 1, first: 0 } } } }).verbal;
check('sync keeps words learned on both devices', Object.keys(vb.words).sort(), ['laud', 'zeal']);
const run = merge({ updatedAt: 1, verbal: { words: { laud: { lvl: 1, at: 5, t1: 5, run: 3, ra: 5 } } } }, { updatedAt: 2, verbal: { words: { laud: { lvl: 1, at: 9, t1: 9, miss: 8, run: 0, ra: 9 } } } }).verbal.words.laud;
check('sync keeps the latest run of a word', [run.run, run.ra], [0, 9]);
check('sync: a later synonym miss clears its tick', [vb.syn.q.lvl, vb.syn.q.first], [0, 0]);

// guests: everything works signed out, and signing in moves the progress over
const vm = require('vm');
function browser(opts) {
  const box = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
  const b = { local: opts.local || box(), tab: opts.tab || box(), remote: opts.remote || null, user: opts.user || null, events: 0 };
  b.open = (search, hash) => {
    const loc = { protocol: 'https:', origin: 'https://x.test', pathname: '/', search: search || '', hash: hash || '' };
    const ctx = { console, setTimeout: () => 1, clearTimeout() {}, URLSearchParams, Event: function (t) { this.type = t; }, localStorage: b.local, sessionStorage: b.tab, location: loc, alert() {},
      THEME: { supabaseUrl: 'u', supabaseKey: 'k', wordCorrectDaysToClear: 2 }, document: { addEventListener() {} }, dispatchEvent() { b.events++; },
      history: { replaceState(a, t, url) { const u = new URL(url, 'https://x.test'); loc.search = u.search; loc.hash = u.hash; } },
      supabase: { createClient: () => ({
        auth: { getSession: async () => ({ data: { session: b.user ? { user: b.user } : null } }), signInWithOAuth: async () => ({}), signOut: async () => { b.user = null; } },
        from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: b.remote && { data: JSON.parse(b.remote) } }) }) }), upsert: async r => { b.remote = JSON.stringify(r.data); return {}; } }) }) } };
    ctx.window = ctx; vm.createContext(ctx);
    ['js/store.js', 'js/cloud.js'].forEach(f => vm.runInContext(fs.readFileSync(__dirname + '/../' + f, 'utf8'), ctx));
    ctx.Store.load(); return ctx;
  };
  return b;
}
(async () => {
  const b = browser({ remote: JSON.stringify({ updatedAt: 5, settings: { grade: 9 }, attempts: { old: { phase: 'complete' } }, words: { zeal: { goodDays: ['2026-01-01'] } }, retries: {}, ideaRuns: [], deleted: {}, active: null }) });
  let w = b.open('', '#home');
  check('guest starts with nothing to save', w.Store.hasProgress(), false);
  await w.Cloud.init();
  check('guest is left alone when the page loads', [b.events, b.remote.includes('new')], [0, false]);
  w.Store.state.attempts.new = { phase: 'complete' }; w.Store.state.words.zeal = { goodDays: ['2026-01-02'] }; w.Store.save();
  check('guest has progress to save', w.Store.hasProgress(), true);
  check('guest progress is not uploaded or kept in the browser', [b.remote.includes('new'), b.local.getItem('examroom.data:me@x.test')], [false, null]);
  check('guest progress survives a refresh', Object.keys(b.open('', '#home').Store.state.attempts), ['new']);
  check('guest progress is gone in a new tab', Object.keys(browser({ local: b.local }).open().Store.state.attempts), []);
  w.location.hash = '#report/new'; await w.Cloud.signInWithGoogle();
  b.user = { id: '1', email: 'Me@x.test', user_metadata: { full_name: 'Me' } };
  w = b.open('?code=abc', '');
  check('Google returns to the page you left', w.location.hash, '#report/new');
  await w.Cloud.init();
  check('signing in joins guest and account results', Object.keys(w.Store.state.attempts).sort(), ['new', 'old']);
  check('signing in saves them to the account', Object.keys(JSON.parse(b.remote).attempts).sort(), ['new', 'old']);
  check('signing in keeps the grade and words', [w.Store.state.settings.grade, w.Store.state.words.zeal.goodDays.length], [9, 2]);
  check('guest copy is cleared after the move', b.tab.getItem('examroom.guest'), null);
  const live = w.Store.state; w.Store.signIn('me@x.test');
  check('signing in again keeps the live state', w.Store.state === live, true);
  await w.Cloud.signOut();
  check('logging out leaves nothing for the next guest', [w.Store.hasProgress(), w.Store.currentProfile()], [false, null]);

  const pl = (o, at) => ({ updatedAt: at, settings: {}, attempts: {}, words: {}, retries: {}, ideaRuns: [], deleted: {}, active: null, plan: o });
  const day = { day: '2026-12-22', key: 'x|60', days: [1] };
  const mp = w.Cloud.merge(pl({ ...day, mins: 60, goal: 90, ticks: { 0: 1 } }, 1), pl({ ...day, mins: 60, goal: 95, ticks: { 2: 1 } }, 2)).plan;
  check('plan sync keeps both devices\' ticks and the newer goal', [Object.keys(mp.ticks), mp.goal], [['0', '2'], 95]);
  const mp2 = w.Cloud.merge(pl({ ...day, day: '2026-12-21', ticks: { 0: 1 } }, 1), pl({ ...day, ticks: {} }, 2)).plan;
  check('yesterday\'s ticks do not carry over', [mp2.day, Object.keys(mp2.ticks)], ['2026-12-22', []]);
  check('a device with no plan does not wipe it', w.Cloud.merge(pl({ ...day, goal: 98 }, 1), pl(undefined, 2)).plan && 1, 1);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
