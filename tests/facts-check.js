// Quick facts: every card's answer, hint and phrase list, and how spoken answers are judged. Run: node tests/facts-check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const state = {};
const box = { window: {}, URL, document: { baseURI: 'http://localhost/' }, navigator: {}, localStorage: {}, performance, Store: { state, save() {} }, console, setTimeout, clearTimeout };
vm.createContext(box);
['js/voice.js', 'js/facts.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8') + ';Object.assign(globalThis, window);', box));
const { Voice, Facts } = box.window;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('FAIL', m); } };

// Cards
const keys = new Set();
const calc = q => { const v = q.replace(/,/g, ''); let m;
  if ((m = v.match(/^(\d+) × (\d+)$/))) return m[1] * m[2]; if ((m = v.match(/^(\d+) ÷ (\d+)$/))) return m[1] / m[2];
  if ((m = v.match(/^(\d+)²$/))) return m[1] ** 2; if ((m = v.match(/^(\d+)³$/))) return m[1] ** 3;
  if ((m = v.match(/^√(\d+)$/))) return Math.sqrt(+m[1]); if ((m = v.match(/^∛(\d+)$/))) return Math.round(Math.cbrt(+m[1])); return NaN; };
Facts._decks.forEach(d => d.cards.forEach(c => {
  ok(!keys.has(c.k), 'same key twice: ' + c.k); keys.add(c.k);
  if (c.tri) {
    const [a, b, h] = c.tri; ok(a * a + b * b === h * h && c.want === c.tri[c.miss] && (c.want > 25 ? Facts._nums : Facts._small).includes(c.want), 'triangle ' + c.a);
    ok(c.q().replace('?', c.want) === c.a, 'triangle shows ' + c.q());
    return;
  }
  for (let i = 0; i < 4; i++) { const q = c.q(); if (c.prod) ok(+q === c.prod, c.k); else ok(calc(q) === c.want, `${q} is not ${c.want}`); }
  c.a.replace(/,/g, '').split(' = ').forEach((s, i, all) => { const val = x => /^\d+$/.test(x) ? +x : calc(x); ok(val(s) === val(all[0]), c.a); });
  ok(c.hint && !/undefined|NaN/.test(c.hint), 'hint ' + c.k);
  (c.hint.match(/\d+ [×+] \d+ = \d+/g) || []).forEach(h => { const [, a, o, b, r] = h.match(/(\d+) ([×+]) (\d+) = (\d+)/); ok((o === '×' ? a * b : +a + +b) === +r, 'hint sum ' + h); });
  if (c.k[0] === 'm' || c.k[0] === 's') ok(new RegExp('\\b' + c.want + '\\b').test(c.hint) || /zeros/.test(c.hint), `hint of ${c.a} never gets there: ${c.hint}`);
  ok((c.prod ? Facts._pairs : Facts._nums).includes(c.prod ? c.parts[0] && +c.a.match(/× (\d+)/)[1] : c.want), 'not listened for: ' + c.a);
}));
ok(Facts._decks.find(d => d.id === 'core').cards.filter(c => c.k[0] === 'm').length === 15, 'fifteen core facts');

// Speech: the words heard since the question, then `quiet` seconds of silence.
const speak = s => s.split(' ').map(word => ({ word }));
const hear = (ask, s, quiet = 1) => { const r = Voice.judge(ask, speak(s), quiet); return r ? r.ok ? 'ok' : r.pass ? 'pass' : 'bad' : 'wait'; };
const N = (want, ...parts) => ({ want, parts }), P = prod => ({ prod, parts: [prod] });
[
  [N(56, 7, 8), 'fifty six', 'ok'], [N(56, 7, 8), 'is equal to fifty six', 'ok'], [N(56, 7, 8), 'seven into eight is fifty six', 'ok'], [N(56, 7, 8), 'seven eight are fifty six', 'ok'],
  [N(56, 7, 8), 'um fifty six', 'ok'], [N(56, 7, 8), 'fifty four no fifty six', 'ok'], [N(56, 7, 8), 'fifty four', 'bad'], [N(56, 7, 8), 'seven into eight', 'wait'], [N(56, 7, 8), 'seven into', 'wait'],
  [N(56, 7, 8), 'um', 'wait'], [N(56, 7, 8), 'pass', 'pass'], [N(56, 7, 8), '[unk]', 'wait'], [N(56, 7, 8), 'fifty four [unk]', 'wait'],
  [N(144, 12, 2), 'one forty four', 'ok'], [N(144, 12, 2), 'one hundred and forty four', 'ok'], [N(144, 12, 2), 'hundred forty four', 'ok'], [N(144, 12, 2), 'one four four', 'ok'], [N(105, 7, 15), 'one oh five', 'ok'],
  [N(1000, 10, 3), 'one thousand', 'ok'], [N(729, 9, 3), 'seven hundred twenty nine', 'ok'], [N(512, 8, 3), 'five twelve', 'ok'],
  [N(8, 56, 7), 'fifty six by seven is eight', 'ok'], [N(8, 56, 7), 'fifty six divided by seven', 'wait'], [N(8, 56, 7), 'eight', 'ok'], [N(8, 56, 7), 'nine', 'bad'], [N(7, 49, 7), 'seven', 'ok'],
  [N(13, 169), 'square root of one hundred sixty nine is thirteen', 'ok'], [N(13, 169), 'root one hundred sixty nine', 'wait'], [N(13, 169), 'thirteen', 'ok'],
  [P(56), 'seven into eight', 'ok'], [P(56), 'eight times seven', 'ok'], [P(56), 'seven eight', 'ok'], [P(56), 'seven', 'wait'], [P(56), 'seven into nine', 'bad'], [P(56), 'fifty six is seven by eight', 'ok'], [P(56), 'four into fourteen', 'ok'], [P(56), 'seven into nine no eight into seven', 'ok'],
  [P(56), 'seven two eight', 'ok'], [P(56), 'seven into eight is fifty six', 'ok'], [N(16, 4, 4), 'sixty', 'ok'], [N(56, 7, 8), 'fifty six I think', 'ok'], [N(12, 5, 13), 'five twelve thirteen', 'ok'], [N(5, 3, 4), 'three four', 'wait'], [N(5, 3, 4), 'three four five', 'ok'],
  [P(49), 'seven squared', 'ok'], [P(49), 'square of seven', 'ok'], [P(49), 'seven into seven', 'ok'], [P(49), 'eight squared', 'wait']
].forEach(([a, s, want]) => { const got = hear(a, s); ok(got === want, `"${s}" for ${a.prod || a.want}: ${got}, should be ${want}`); });
// Never judged while still speaking, and "fifty" waits in case "six" is coming
ok(hear(N(56, 7, 8), 'fifty four', .3) === 'wait', 'cut in too early');
ok(hear(N(50, 5, 10), 'fifty', .1) === 'wait' && hear(N(50, 5, 10), 'fifty', .3) === 'ok', 'fifty');
ok(hear(N(56, 7, 8), 'fifty six', .1) === 'ok' && hear(N(56, 7, 8), 'fifty six', .02) === 'wait', '56 is taken at once');
// A learned mishearing
Voice.setAlias({ 37: { 77: 1 } }); ok(hear(N(77, 7, 11), 'thirty seven') === 'ok' && hear(N(27, 3, 9), 'thirty seven') === 'bad', 'alias'); Voice.setAlias({});
for (let i = 1; i < 1001; i++) { const w = Voice.say(i).split(' ').map(word => ({ word })), L = Voice.numbers(w); ok(L.length === 1 && L[0].n === i, 'say ' + i + ' reads back as ' + JSON.stringify(L)); }
// Every word the lists use must be one the engine knows: checked when the engine was packed; here, just a sane size.
ok(JSON.parse(Voice.phrases(Facts._nums)).length < 700, 'phrase list too long');
// Runs: never the same card or its family too soon, a quick card once a run, a missed one back later, and the two practices never mix
ok(Facts._sets.length === 2 && Facts._sets[0].cards.length === 24, 'eight triplets');
Facts._sets.forEach(D => {
  let backs = 0; const first = {};
  for (let t = 0; t < 400; t++) {
    state.facts = { cards: {} }; if (t % 2) D.cards.forEach(c => { if (Math.random() < .7) state.facts.cards[c.k] = { lvl: Math.random() < .3 ? 1 : 0, seen: 1, q: Math.floor(Math.random() * 3), at: Date.now() }; });
    const P = Facts._picker(D), seen = [], quick = new Set();
    for (let i = 0; i < D.run; i++) {
      const c = P.next(); ok(!!c.tri === (D.id === 'tri'), 'mixed in: ' + c.a); ok(!seen.slice(-D.apart).some(x => x.fam === c.fam), 'too soon: ' + c.a); ok(!quick.has(c.k), 'quick one asked twice: ' + c.a);
      if (seen.includes(c)) backs++; if (!i) first[c.k] = 1; seen.push(c);
      if (Math.random() < .25) { Facts._score(c.k, false); P.again(c); } else { Facts._score(c.k, true, 1000); quick.add(c.k); }
    }
  }
  ok(backs > 200, D.id + ' missed ones come back: ' + backs); ok(Object.keys(first).length > (D.id === 'tri' ? 20 : 80), D.id + ' runs start the same way: ' + Object.keys(first).length);
});
state.facts = { cards: { m7x8: { lvl: 0, seen: 1, miss: 1 } } };
Facts._score('m7x8', true, 3100); ok(!state.facts.cards.m7x8.lvl, 'slow is not quick'); [1, 2].forEach(() => Facts._score('m7x8', true, 2900)); ok(!state.facts.cards.m7x8.lvl, 'two quick answers are not enough'); Facts._score('m7x8', true, 2900); ok(state.facts.cards.m7x8.lvl === 1, 'three quick answers count'); Facts._score('m7x8', false); ok(!state.facts.cards.m7x8.lvl && !state.facts.cards.m7x8.q, 'a miss starts it again');
console.log(`${keys.size} cards, ${n} checks: ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
