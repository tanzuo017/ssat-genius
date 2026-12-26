// Analogies: every pair, sentence and built question. Run: node tests/analogies-check.js   (V=1 prints every sentence)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), box = { window: {}, Store: { state: {}, save() {} }, document: {}, console };
vm.createContext(box); ['data/analogies.js', 'data/bridges.js', 'js/analogies.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8') + ';Object.assign(globalThis, window);', box));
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
// The bridges: ten usual, four rarer, a lesson for each, then every pair in one run
const T = A._types(), B = A._all(), E = A._every();
ok(T.length === 10 && B.length === 306 && new Set(B.map(x => x.id)).size === 306, 'ten bridges, 306 different pairs');
T.forEach(t => ok(T.filter(o => A._apart(t.id, o.id)).length >= 3, t.id + ' needs three clear wrong names'));
ok(E.length === 14, 'fourteen bridges'); let lq = 0;
E.forEach(t => { for (let i = 0; i < 400; i++) { const Q = A._lesson(t.id); ok(Q.length === 7, t.id + ' lesson length');
  const fit = Q.filter(q => q.kind === 'fit'), pick = Q.filter(q => q.kind === 'pick'); ok(fit.length === 4 && pick.length === 3 && fit.filter(q => q.yes).length === 2, t.id + ' mix');
  const has = (g, a, b) => g.pairs.some(p => p[0] === a && p[1] === b);
  fit.forEach(q => { lq++; ok(q.a && q.b && q.g.say, t.id + ' empty'); ok(q.yes === has(q.g, q.a, q.b), `${t.id} ${q.a}:${q.b}`); ok(q.yes || q.back ? !q.back || has(q.g, q.b, q.a) : A._apart(t.id, q.t), t.id + ' unfair no'); });
  pick.forEach(q => { lq++; const c = q.choices, w = [q.a, q.b, ...c.filter(x => !x.back).flatMap(x => [x.a, x.b])];
    ok(c.length === 4 && c.filter(x => x.ok).length === 1 && has(q.g, q.a, q.b), t.id + ' pick'); ok(new Set(w).size === w.length, 'a word twice: ' + w);
    c.forEach(x => ok(x.ok ? has(q.g, x.a, x.b) : x.back ? has(q.g, x.b, x.a) : A._apart(t.id, x.t), `${t.id} choice ${x.a}:${x.b}`)); }); } });
// The order: every lesson, then the mixed check, then the long run, which stays shut until both are done
A._next(); { const S = box.Store.state.verbal.ana, now = Date.now(), put = id => { S[id] = { lvl: 1, at: now, seen: 1 }; };
  E.forEach(t => { ok(A._next().key === 't:' + t.id && !A._ready(), 'lesson order ' + t.id); put('t:' + t.id); });
  ok(A._next().key === 'check' && !A._ready(), 'then the check'); E.forEach(t => put('c:' + t.id)); ok(A._next().key === 'all' && A._ready(), 'then every analogy');
  B.slice(1).forEach(x => put(x.id)); ok(A._next().key === 'all', 'one left is not finished'); put(B[0].id); ok(A._next().key !== 'all', 'finished'); Object.keys(S).forEach(k => delete S[k]); }
B.forEach(x => { ok(T.some(t => t.id === x.type) && x.m.length === 2 && /\.$/.test(x.say), x.id);
  for (let i = 0; i < 40; i++) { const q = A._ask(x), c = q.choices, k = c.map(y => y.a + ':' + y.b);
    ok(c.length === 5 && new Set(k).size === 5 && c.filter(y => y.ok).length === 1 && q.names.length === 4 && q.names.filter(t => t.id === x.type).length === 1, x.id + ' question ' + k);
    ok(c.every(y => y.ok || y.back || A._apart(x.type, y.y.type)), x.id + ' unfair choice'); } });
console.log(`${L.length} links, ${Object.keys(all).length} pairs, ${W.length} everyday words, ${lq} lesson questions, ${n} checks: ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
