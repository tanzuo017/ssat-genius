// Analogies: every pair, sentence and built question. Run: node tests/analogies-check.js   (V=1 prints every sentence)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), box = { window: {}, Store: { state: {}, save() {} }, document: {}, console };
vm.createContext(box); ['data/analogies.js', 'js/analogies.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8') + ';Object.assign(globalThis, window);', box));
const A = box.window.Analogies; A._load(() => {});
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('FAIL', m); } };
const L = A._links(), ids = L.map(l => l.id);
ok(new Set(ids).size === ids.length, 'link ids repeat');
ok(A._fam().every(f => f.links.length) && A._fam().reduce((a, f) => a + f.n, 0) === 60, 'families cover the 60 official analogies');
const all = {};
L.forEach(l => {
  l.avoid.forEach(x => ok(ids.includes(x), `${l.id} avoids unknown ${x}`)); ok(l.pairs.length >= 10, l.id + ' has few pairs');
  ok(new Set(l.pairs.map(String)).size === l.pairs.length, l.id + ' repeats a pair');
  l.pairs.forEach(([a, b]) => { ok(a && b && a !== b, l.id); const s = A._sentence(l, a, b); ok(s.toLowerCase().includes(a.toLowerCase()) && s.toLowerCase().includes(b.toLowerCase()) && !/\bB\b|  |\ban? an? /.test(s), s); if (process.env.V) console.log(s);
    const k = a + ':' + b; (all[k] = all[k] || []).push(l.id); });
});
// The same pair under two links may only happen if those links never meet
Object.entries(all).forEach(([k, v]) => v.length > 1 && ok(A._clash(L.find(l => l.id === v[0]), L.find(l => l.id === v[1])), k + ' in ' + v));
for (let i = 0; i < 40000; i++) {
  const l = L[i % L.length], q = A._make(l), c = q.choices;
  ok(c.length === 5 && c.filter(x => x.ok).length === 1, l.id + ' choices');
  const w = [...q.stem, ...c.flatMap(x => [x.a, x.b])]; ok(new Set(w).size === 12, 'a word twice: ' + w);
  c.forEach(x => ok(x.ok || x.back || x.l !== l && !l.avoid.includes(x.l.id), `${l.id} offered ${x.l.id}`));
  ok(q.names.length === 4 && new Set(q.names).size === 4 && q.names.includes(l), l.id + ' names');
}
A._words().forEach(g => { ok(g.items.length === 10, g.name + ' ' + g.items.length); ok(new Set(g.items.map(x => x.m)).size === 10, g.name + ' same meaning twice'); g.items.forEach(x => ok(x.w && x.m && / : /.test(x.pair), x.w)); });
const W = A._words().flatMap(g => g.items.map(x => x.w)); ok(new Set(W).size === W.length, 'a word in two groups');
ok(A._signs().filter(x => x.good).length === A._signs().filter(x => !x.good).length, 'as many good as bad');
console.log(`${L.length} links, ${Object.keys(all).length} pairs, ${W.length} everyday words, ${n} checks: ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
