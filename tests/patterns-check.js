// Checks the maths-by-pattern data: every question has an answer, every test reference exists
// and agrees with the test's own answer key, every image is on disk. Run: node tests/patterns-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/pattern-practice.js'), 'utf8'), box);
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/bundle.js'), 'utf8'), box);
const PP = box.window.PATTERN_PRACTICE, D = box.window.EXAM_DATA;
const byId = {}; Object.values(D.tests).forEach(t => t.sections.forEach(s => (s.questions || []).forEach(q => { byId[q.id] = q; })));
let fail = 0, n = 0, refs = 0, imgs = 0;
const bad = m => { fail++; console.log('FAIL', m); };
if (PP.patterns.length !== 68) bad('expected 68 patterns, got ' + PP.patterns.length);
const all = [];
PP.patterns.forEach(P => {
  if (!P.see || !P.do || !P.trap) bad(P.code + ' card incomplete');
  if (!P.forms.length) bad(P.code + ' has no forms');
  P.forms.forEach(f => { if (!f.items.some(q => q.star)) bad(P.code + ' ' + f.title + ' has no ● question'); f.items.forEach(q => all.push(q)); });
  P.part2.forEach(q => { all.push(q); if (!/^T(4|7|9|11)-/.test(q.ref || '')) bad('part 2 question not from a full test: ' + q.id); });
  P.forms.forEach(f => f.items.forEach(q => { if (/^T(4|7|9|11)-/.test(q.ref || '')) bad('full-test question in part 1: ' + q.ref); }));
});
all.forEach(q => {
  n++;
  if (!/^[A-E]$/.test(q.answer)) bad(q.id + ' answer ' + q.answer);
  if (q.ref) { refs++; const e = byId[q.ref]; if (!e) bad('missing ' + q.ref); else if (e.answer !== q.answer) bad(q.ref + ' answer differs'); }
  else if (q.img) { imgs++; if (!fs.existsSync(path.join(root, q.img))) bad('missing image ' + q.img); }
  else if (!q.stem_html || (q.choices_html || []).length !== 5) bad(q.id + ' text question incomplete');
  if (q.work_img && !fs.existsSync(path.join(root, q.work_img))) bad('missing image ' + q.work_img);
});
if (n !== 843) bad('expected 843 questions, got ' + n);
console.log(`${n} questions (${refs} from tests, ${n - refs} practice, ${imgs} as images): ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
