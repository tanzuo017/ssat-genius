// Checks the vocabulary and synonym practice data. Run: node tests/verbal-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { Store: { state: {}, save() {} }, Math, Date, THEME: { paceLimits: {} } }; box.window = box; vm.createContext(box);
const run = f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), box);
run('data/bundle.js'); run('data/verbal-practice.js'); run('js/data.js'); box.Analysis = { testMarks: () => ({}) }; run('js/verbal.js');
const V = box.Verbal; let fail = 0; const bad = m => { fail++; console.log('FAIL', m); };
const sets = V._words(), q = {};
Object.values(box.EXAM_DATA.tests).forEach(t => t.sections.forEach(s => (s.questions || []).forEach(x => { q[x.id] = x; })));
const topics = box.EXAM_DATA.topics, first = sets.filter(s => s.unit <= V._units.length), later = sets.filter(s => s.unit > V._units.length);
if (first.length !== 95 || first.some(s => s.items.length !== 8)) bad('expected 95 first groups of 8 words');
if (later.length !== topics.reduce((a, t) => a + t.families.length, 0) || later.some(s => s.items.length < 7 || s.items.length > 11)) bad('later groups should hold 7 to 11 words');
if (sets.reduce((a, s) => a + s.items.length, 0) !== box.EXAM_DATA.words.length) bad('a word is in no group');
{ const ids = box.EXAM_DATA.words.map(w => w.word.toLowerCase()); if (new Set(ids).size !== ids.length) bad('repeated words: ' + ids.filter((w, i) => ids.indexOf(w) !== i)); }
box.EXAM_DATA.words.forEach(w => { if (!w.word || !w.synonym || !w.meaning || !w.part_of_speech) bad(w.word + ' incomplete'); });
const fams = new Set(box.EXAM_DATA.words.map(w => w.family));
V._near.flat().forEach(f => { if (!fams.has(f)) bad('unknown family ' + f); });
const inUnits = V._units.flat(), firstFams = new Set(first.map(s => s.family));
if (new Set(inUnits).size !== 95 || inUnits.length !== 95 || inUnits.some(f => !firstFams.has(f))) bad('every group must be in exactly one unit');
const near = (a, b) => V._near.some(g => g.includes(a) && g.includes(b));
const checkMix = old => V._path().filter(s => s.kind === 'cps').forEach(c => { for (let i = 0; i < 8; i++) {
  const m = V._mix(c), n = c.groups.length, back = m.filter(o => o.x.g.unit < c.unit), cover = new Set(back.map(o => o.x.g)).size;
  if (m.length !== (old && c.unit > 1 ? n * 4 + 10 : n * 6)) bad(c.key + ' checkpoint length ' + m.length);
  if (old && cover !== Math.min(10, V._words().filter(g => g.unit < c.unit).length)) bad(c.key + ' should cover earlier groups');
  if (new Set(m.map(o => o.x.id)).size !== m.length) bad(c.key + ' repeats a word');
  if (m.some(o => o.x.g.unit > c.unit)) bad(c.key + ' uses a group not met yet');
  m.filter(o => o.x.c).forEach(o => { if (new Set(o.x.c.map(s => s.toLowerCase())).size !== 5 || !o.x.c.includes(o.x.a)) bad(c.key + ' ' + o.x.id + ' choices'); });
  m.filter(o => o.x.o).forEach(o => { if (!o.x.o.includes(o.x.g) || new Set(o.x.o).size !== o.x.o.length || o.x.o.length < 3 || o.x.o.some(g => g !== o.x.g && !o.x.g.mates.includes(g) && near(g.family, o.x.g.family))) bad(c.key + ' ' + o.x.id + ' sort choices'); });
} });
checkMix(false);
if (V._review().items.length) bad('nothing met, so nothing to review');
V._words().forEach(g => g.items.forEach(x => { box.Store.state.verbal.words[x.id] = { lvl: 1, seen: 1, at: 1, t1: Date.now() }; }));
checkMix(true);
{ // one review: every due word, once; then its checkpoints clear; then every finished word
  const S = box.Store.state.verbal; let R = V._review();
  if (R.due !== box.EXAM_DATA.words.length || new Set(R.items.map(x => x.id)).size !== R.due) bad('the review should hold every due word once');
  S.cps.praise = { lvl: 1, at: 1 }; V._clear(); if (S.cps.praise.lvl !== 1) bad('checkpoint cleared too early');
  first.slice(0, 3).forEach(g => g.items.forEach(x => V._score('words', x.id, true))); V._clear();
  if (S.cps.praise.lvl !== 2) bad('a due checkpoint should clear with its words');
  if (V._review().due !== R.due - 24) bad('reviewed words should leave the review');
  Object.values(S.words).forEach(r => { r.at = Date.now(); r.lvl = 1; }); R = V._review(); if (R.due || R.items.length !== box.EXAM_DATA.words.length) bad('with nothing due, review everything finished');
  V._words().forEach(g => g.items.forEach(x => { for (let i = 0; i < 4; i++) { const q = V._ask(x, g).x; if (new Set(q.c.map(c => c.toLowerCase())).size !== 5 || !q.c.includes(q.a)) { bad(x.id + ' review choices ' + q.c); break; } } }));
} delete box.Store.state.verbal;
sets.forEach(s => s.items.forEach(({ w }) => ['synonym', 'word'].forEach(f => {
  for (let i = 0; i < 20; i++) { const x = V._wrongs(w, f); if (x.length !== 3 || new Set([...x, w[f]]).size !== 4) { bad(w.word + ' has too few wrong answers'); break; } }
})));
V._load(() => {});
const syn = box.VERBAL_PRACTICE.synonyms;
if (syn.length !== 396) bad('expected 396 synonyms');
syn.forEach(s => {
  if (!q[s.id] || q[s.id].stem_html.toLowerCase() !== s.w) bad(s.id + ' does not match the test');
  if (new Set(s.c).size !== 5 || !'ABCDE'.includes(s.a)) bad(s.id + ' choices');
  if (s.o && (!s.c.includes(s.o) || s.o === s.c['ABCDE'.indexOf(s.a)])) bad(s.id + ' opposite');
});
// Peterson's questions, and the word data they correct
const book = box.VERBAL_PRACTICE.book || [], allW = box.EXAM_DATA.words, names = new Set(allW.map(w => w.word));
if (book.length < 50) bad('expected the book questions');
book.forEach(b => { if (!names.has(b.w) || b.c.length < 4 || new Set(b.c.map(v => v.toLowerCase())).size !== b.c.length || !'ABCDE'.slice(0, b.c.length).includes(b.a)) bad(b.id + ' book question'); });
allW.forEach(w => {
  if (!w.synonym || w.synonym === w.word || w.synonym.toLowerCase() === w.meaning.toLowerCase()) bad(w.word + ' synonym repeats');
  if (w.root !== undefined && !/\w \(/.test(w.root) && !/^[A-Z]/.test(w.root)) bad(w.word + ' root format');
});
if (allW.filter(w => w.root).length < 400) bad('roots missing');
// Verbal 2: 12 extra sections beside the tests
run('data/verbal-2.js'); let v2 = 0;
Object.entries(box.VERBAL_2).forEach(([t, s]) => {
  if (s.questions.length !== 60 || s.id !== t + '-V2') bad(s.id + ' should have 60 questions');
  s.questions.forEach((x, i) => {
    v2++;
    if (q[x.id]) bad(x.id + ' clashes with a test question');
    if (x.number !== i + 1 || x.type !== (i < 30 ? 'synonym' : 'analogy') || new Set(x.choices_html).size !== 5 || !x.solution_html) bad(x.id + ' incomplete');
    const a = x.choices_html['ABCDE'.indexOf(x.answer)];
    if (!a || !x.solution_html.includes(a.split(' ').pop())) bad(x.id + ' answer does not match its explanation');
  });
  if (Object.values(box.EXAM_DATA.tests).some(T => T.sections.some(y => y.id === s.id))) bad(s.id + ' is inside a full test');
});
if (v2 !== 720) bad('expected 720 Verbal 2 questions');
console.log(`${v2} Verbal 2 questions, ${sets.length} word sets, ${V._syn().length} synonym sets, ${syn.length} synonym questions: ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
