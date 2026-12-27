// Checks the "learned or new" part of the report. Run: node tests/known-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { Store: { state: {}, save() {} }, Math, Date, console, THEME: { paceLimits: {}, targets: {} } }; box.window = box; vm.createContext(box);
['data/bundle.js', 'data/verbal-2.js', 'js/scoring.js', 'js/data.js', 'js/analysis.js', 'js/verbal.js', 'js/known.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), box));
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('FAIL', m); } };
const K = box.Known, D = box.Data, DAY = 864e5, T = Date.now();
box.Report = { tile: (k, v, s) => `<t>${k}|${v}|${s}</t>` };
const stem = q => q.stem_html.replace(/<[^>]+>/g, '').toLowerCase();
const fresh = () => { box.Store.state = { attempts: {}, settings: { grade: 9 }, words: {}, retries: {}, verbal: { words: {}, syn: {}, roots: {} }, patterns: { forms: {}, qs: {}, tries: {} } }; return box.Store.state; };
// An attempt at one section: every answer right unless `pick` says otherwise
let made = 0;
function sit(test, sec, at, pick) {
  const s = D.section(test, sec), a = { id: 'a' + ++made, testId: test, mode: 'section', speed: 1, phase: 'complete', finishedAt: at, steps: [{ sectionId: sec, kind: s.kind, startedAt: 1, closedAt: 2 }], answers: {}, qtime: {}, history: {}, flags: {}, visits: {}, reasons: {}, blurs: 0 };
  D.questions(s).forEach(({ q }, i) => { const v = pick ? pick(q, i) : 'right'; if (v === 'right') a.answers[q.id] = q.answer; else if (v === 'wrong') a.answers[q.id] = 'ABCDE'.replace(q.answer, '')[0]; });
  box.Store.state.attempts[a.id] = a; return a;
}
const V = D.test('T1') && D.D.index[0].id, vsec = D.test(V).sections.find(s => s.kind === 'verbal'), syn = vsec.questions.filter(q => q.type === 'synonym'), inList = syn.filter(q => K._listed(stem(q)));

{ // learned, met, new; blanks and wrongs; later learning doesn't rewrite the report
  const S = fresh(), W = S.verbal.words, id = q => K._listed(stem(q)).word.toLowerCase(), [k1, k2, m1, late] = inList;
  W[id(k1)] = { lvl: 1, seen: 1, at: T - DAY, t1: T - DAY }; W[id(k2)] = { lvl: 2, seen: 1, at: T - DAY, t1: T - 4 * DAY, run: 3, ra: T - DAY };
  W[id(m1)] = { lvl: 0, seen: 1, miss: T - DAY }; W[id(late)] = { lvl: 1, seen: 1, at: T + DAY, t1: T + DAY };
  const a = sit(V, vsec.id, T, q => q === k2 ? 'wrong' : q === syn[syn.length - 1] ? 'blank' : 'right');
  let r = K.read(a).here.synonym; ok(r.known.n === 2 && r.met.n === 1 && r.new.n === syn.length - 3, 'old attempts use the dates words were learned: ' + JSON.stringify(r));
  K.finish(a); r = K.read(a).here.synonym;
  ok(r.known.right === 1 && r.known.wrong === 1 && r.known.net === .75, 'a learned word missed'); ok(r.new.blank === 1 && r.new.pct === 100, 'blanks are not counted as guesses');
  ok(W[id(k2)].run === 0 && box.Verbal._weak(W[id(k2)]) && W[id(k2)].lvl === 2, 'a learned word missed on a test goes to the front of the review'); ok(W[id(k1)].run == null, 'a right one is left alone');
  inList.forEach(q => { W[id(q)] = { lvl: 1, seen: 1, at: T - 9 * DAY, t1: T - 9 * DAY }; }); ok(K.read(a).here.synonym.known.n === 2, 'learning more later leaves the report alone');
  const b = sit(V, vsec.id, T + 2 * DAY); W && Object.keys(W).forEach(x => delete W[x]); K.finish(b);
  ok(K.read(b).here.synonym.new.n === 0, 'the same test again has no new words'); ok(K.read(b).all.synonym.new.n === syn.length - 3, 'running total counts each new word once');
}
{ // maths patterns
  const S = fresh(), t = D.D.index[0].id, sec = D.test(t).sections.find(s => s.kind === 'quantitative'), codes = [...new Set(sec.questions.map(q => q.pattern))], [c1, c2, c3, c4] = codes, F = S.patterns.forms;
  F[c1 + '#0'] = { lvl: 1, t1: T - DAY, at: T - DAY }; F[c2 + '#0'] = { lvl: 1, t1: T - DAY, at: T - DAY }; F[c2 + '#1'] = { lvl: 0, miss: T - DAY }; S.patterns.tries[c3] = { v: 'skip', at: T - DAY }; F[c4 + '#0'] = { lvl: 1, t1: T + DAY, at: T + DAY };
  const st = c => K._state(sec.questions.find(q => q.pattern === c), T, new Set());
  ok([c1, c2, c3, c4].map(st).join() === 'known,met,known,new', 'pattern states: ' + [c1, c2, c3, c4].map(st));
  const a = sit(t, sec.id, T); K.finish(a); const m = K.read(a).here.maths; ok(m.known.n + m.met.n + m.new.n === sec.questions.length, 'every maths question is placed');
}
{ // analogies: any unlearned listed word makes it new; everyday words are left out
  fresh(); const an = vsec.questions.filter(q => q.type === 'analogy'), s = an.map(q => K._state(q, T, new Set())); ok(s.every(x => x === null || x === 'new') && s.includes('new'), 'analogies with nothing learned');
}
// roots
const parts = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/roots.json'))); K._use([{ items: parts }]);
Object.keys(K._more).forEach(w => ok(!K._listed(w) || !K._listed(w).root, w + ' already has a root in the list'));
ok(K._parts('malleable').length === 0, 'an ending alone is not a clue'); ok(K._parts('advocate').length === 2, 'advocate: ad + voc'); ok(!K._parts('gleam').length, 'no root, no clue');
{ const S = fresh(), stems = syn.map(stem), withRoot = stems.filter(w => K._parts(w).length); S.verbal.roots[K._parts(withRoot[0])[0]] = { lvl: 1, t1: T - DAY, at: T - DAY };
  const a = sit(V, vsec.id, T, q => withRoot.includes(stem(q)) ? 'wrong' : 'right'); K.finish(a); const h = K.read(a).here;
  ok(h.clue.n === withRoot.length && h.clue.right === 0 && h.plain.n + h.clue.n === syn.length && h.had.n >= 1, 'new words split by root'); const t = K._html(a); ok(/Guessing power\|/.test(t) && /more root practice/.test(t) && !/undefined|NaN/.test(t), 'report text');
  fresh(); const r = D.test(V).sections.find(s => s.kind === 'reading'); ok(K._html(sit(V, r.id, T)) === '', 'nothing for a reading section'); }
// every section of every test renders
D.D.index.forEach(ix => { fresh(); D.test(ix.id).sections.concat(D.extras(ix.id)).filter(s => s.kind !== 'writing').forEach((s, i) => { const a = sit(ix.id, s.id, T + i, (q, j) => ['right', 'wrong', 'blank'][j % 3]); K.finish(a); const t = K._html(a); ok(!/undefined|NaN|null/.test(t), ix.id + ' ' + s.id + ' renders'); }); });
const all = new Set(D.D.index.flatMap(ix => D.test(ix.id).sections.flatMap(s => (s.questions || []).filter(q => q.type === 'synonym').map(stem)))), rooted = [...all].filter(w => K._parts(w).length);
console.log(`${n - fail} of ${n} checks good; ${rooted.length} of ${all.size} test synonyms have a taught root or prefix`); if (fail) process.exit(1);
