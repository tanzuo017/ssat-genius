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
  for (let i = 0; i < 4; i++) { const q = c.q(); if (c.prod) ok(+q === c.prod, c.k); else ok(calc(q) === c.want, `${q} is not ${c.want}`); }
  c.a.replace(/,/g, '').split(' = ').forEach((s, i, all) => { const val = x => /^\d+$/.test(x) ? +x : calc(x); ok(val(s) === val(all[0]), c.a); });
  ok(c.hint && !/undefined|NaN/.test(c.hint), 'hint ' + c.k);
  (c.hint.match(/\d+ [×+] \d+ = \d+/g) || []).forEach(h => { const [, a, o, b, r] = h.match(/(\d+) ([×+]) (\d+) = (\d+)/); ok((o === '×' ? a * b : +a + +b) === +r, 'hint sum ' + h); });
  if (c.k[0] === 'm' || c.k[0] === 's') ok(new RegExp('\\b' + c.want + '\\b').test(c.hint) || /zeros/.test(c.hint), `hint of ${c.a} never gets there: ${c.hint}`);
  ok((c.prod ? Facts._pairs : Facts._nums).includes(c.prod ? c.parts[0] && +c.a.match(/× (\d+)/)[1] : c.want), 'not listened for: ' + c.a);
}));
ok(Facts._decks[0].cards.filter(c => c.k[0] === 'm').length === 15, 'fifteen core facts');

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
  [P(49), 'seven squared', 'ok'], [P(49), 'square of seven', 'ok'], [P(49), 'seven into seven', 'ok'], [P(49), 'eight squared', 'wait']
].forEach(([a, s, want]) => { const got = hear(a, s); ok(got === want, `"${s}" for ${a.prod || a.want}: ${got}, should be ${want}`); });
// Never judged while still speaking, and "fifty" waits in case "six" is coming
ok(hear(N(56, 7, 8), 'fifty four', .3) === 'wait', 'cut in too early');
ok(hear(N(50, 5, 10), 'fifty', .1) === 'wait' && hear(N(50, 5, 10), 'fifty', .3) === 'ok', 'fifty');
ok(hear(N(56, 7, 8), 'fifty six', .1) === 'wait' && hear(N(56, 7, 8), 'fifty six is', 0) === 'ok', '56 settles first');
// A learned mishearing
Voice.setAlias({ 37: { 77: 1 } }); ok(hear(N(77, 7, 11), 'thirty seven') === 'ok' && hear(N(27, 3, 9), 'thirty seven') === 'bad', 'alias'); Voice.setAlias({});
for (let i = 1; i < 1001; i++) { const w = Voice.say(i).split(' ').map(word => ({ word })), L = Voice.numbers(w); ok(L.length === 1 && L[0].n === i, 'say ' + i + ' reads back as ' + JSON.stringify(L)); }
// Every word the lists use must be one the engine knows: checked when the engine was packed; here, just a sane size.
ok(JSON.parse(Voice.phrases(Facts._nums)).length < 700, 'phrase list too long');
// A run: ten cards, missed first
state.facts = { cards: { m7x8: { lvl: 0, seen: 1, miss: 1 } } };
const run = Facts._run(Facts._decks[0]); ok(run.length === 10 && run.some(c => c.k === 'm7x8'), 'run of ten with the missed one in it');
Facts._score('m7x8', true, 2000); ok(!state.facts.cards.m7x8.lvl, 'slow is not quick'); [1, 2].forEach(() => Facts._score('m7x8', true, 1400)); ok(!state.facts.cards.m7x8.lvl, 'two quick answers are not enough'); Facts._score('m7x8', true, 1400); ok(state.facts.cards.m7x8.lvl === 1, 'three quick answers count'); Facts._score('m7x8', false); ok(!state.facts.cards.m7x8.lvl && !state.facts.cards.m7x8.q, 'a miss starts it again');
console.log(`${keys.size} cards, ${n} checks: ${fail ? fail + ' problems' : 'all good'}`);
process.exit(fail ? 1 : 0);
