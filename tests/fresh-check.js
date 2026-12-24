// Checks the fresh-number generators (js/fresh.js). Run: node tests/fresh-check.js   (four processes, under a minute)
//  1. Every form has one. Its questions have five different choices, one answer, no broken markup, and friendly numbers.
//  2. When a generator happens to pick the same numbers as one of our hand-checked questions, its answer must match that key.
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const root = path.join(__dirname, '..'), SH = 4, N = +process.env.N || 400, MS = +process.env.MS || 500;
const box = { window: {} }; vm.createContext(box);
['data/pattern-practice.js', 'js/fresh.js', 'data/bundle.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), box));
const Fresh = box.window.Fresh, PP = box.window.PATTERN_PRACTICE, Q = {};
Object.values(box.window.EXAM_DATA.tests).forEach(t => t.sections.forEach(s => (s.questions || []).forEach(q => { Q[q.id] = q; })));
const forms = PP.patterns.flatMap(p => p.forms.map((f, i) => ({ key: p.code + '#' + i, f })));
const SUP = { '²': '2', '³': '3' };
const text = h => String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>/g, '[fig]').replace(/<br>/g, ' ')
  .replace(/<span class="f"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/g, '{$1/$2}').replace(/<span class="f"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/g, '{$1/$2}')
  .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/[²³]/g, c => '^' + SUP[c]).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/\b(Ravi|Elena|Priya|Maya|Owen|Leila|Sam|Nina|Omar|Rosa)\b/g, 'NAME').replace(/\s+/g, ' ').trim();
const DEC = /^(B2#0|B2#3|A7#0|A8#0|G4|H1|E5#5|H6|B1#2|B2#2|F4#2|D6#2|D4#5|G1)/;   // patterns that are about decimals

if (process.argv[2] == null) {
  let out = '', left = SH;
  for (let i = 0; i < SH; i++) cp.execFile(process.execPath, [__filename, i], { maxBuffer: 1e8 }, (e, so, se) => {
    out += so + se; if (--left) return;
    const res = out.split('\n').filter(l => l.startsWith('#')).map(l => JSON.parse(l.slice(1))), sum = k => res.reduce((a, r) => a + r[k], 0);
    out.split('\n').filter(l => l && !l.startsWith('#')).forEach(l => console.log(l));
    if (process.env.V) console.log('no replay:', res.flatMap(r => r.miss).join(' '));
    const bad = sum('fail') + (res.length === SH ? 0 : 1);
    console.log(`${sum('n')} fresh questions from ${sum('forms')} forms, ${sum('hit')} of our own questions replayed: ${bad ? bad + ' problems' : 'all good'}`);
    process.exit(bad ? 1 : 0);
  });
} else {
  let seed = 12345 + +process.argv[2]; const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const st = { n: 0, forms: 0, hit: 0, fail: 0, miss: [] }, said = {};
  const bad = (k, m) => { st.fail++; said[k] = (said[k] || 0) + 1; if (said[k] < 3) console.log('FAIL', k, m); };
  (process.env.ONLY ? forms.filter(o => (' ' + process.env.ONLY + ' ').includes(' ' + o.key + ' ')) : forms).forEach(({ key, f }, ix) => {
    if (ix % SH !== +process.argv[2]) return;
    st.forms++; if (!Fresh.has(key)) return bad(key, 'no generator');
    const seen = new Set();
    for (let i = 0; i < N; i++) {
      let r; try { r = Fresh.make(key, rng); } catch (e) { bad(key, e.message); break; }
      if (!r) { bad(key, 'gave up'); break; }
      st.n++; const S = text(r.stem_html), C = r.choices_html.map(text), all = [r.stem_html, r.figure_html, r.work_html, ...r.choices_html].join(' ');
      seen.add(S + all.length + C.join());
      if (C.length !== 5 || new Set(r.choices_html).size !== 5 || !/^[A-E]$/.test(r.answer) || C.some(c => !c && !/fig/.test(c))) bad(key, 'choices ' + C.join(' | '));
      if (/NaN|>undefined|undefined<|= undefined|Infinity|\[\[|\]\]|\bnull\b|√\{|\^\{|(^|[^_a-z])_[a-zA-Z]/.test(all)) bad(key, 'markup ' + all.replace(/<svg.*<\/svg>/, '').slice(0, 300));
      if (/\b1 (hours|feet long|miles)\b|\+ −|− −|\+ -|[^a-z]-\d/.test(text(r.stem_html) + ' ' + text(r.work_html) + ' ' + C.join(' '))) bad(key, 'wording ' + S + ' | ' + text(r.work_html));
      const nums = (S.replace(/0\.(\d{6})\1…/, '') + ' ' + C.join(' ')).match(/\$?\d[\d,]*(\.\d+)?/g) || [];
      nums.forEach(v => { const d = (v.split('.')[1] || '').length; if (d > (v[0] === '$' ? (/^F4#2/.test(key) ? 3 : 2) : DEC.test(key) ? 6 : 1)) bad(key, 'ugly number ' + v + ' in ' + S.slice(0, 120) + ' | ' + C.join(' | ')); });
    }
    if (seen.size < 4) bad(key, 'only ' + seen.size + ' different');
    // replay our own questions
    const own = f.items.map(it => ({ it, q: it.ref ? Q[it.ref] : it })).filter(x => !x.it.img && x.q.stem_html).map(x => ({ s: text(x.q.stem_html), g: x.q.figure_html && !/<table|<pre/.test(x.q.figure_html) ? 1 : 0, t: x.q.figure_html ? text(x.q.figure_html) : '', a: text(x.q.choices_html['ABCDE'.indexOf(x.it.answer)]), id: x.it.id })).filter(x => !x.g && !/\[fig\]/.test(x.a));
    const want = new Map(own.map(x => [x.s + '|' + x.t, x])), t0 = Date.now(); let left = want.size;
    while (left && Date.now() - t0 < MS) for (let i = 0; i < 200; i++) {
      const r = Fresh.make(key, rng), x = want.get(text(r.stem_html) + '|' + (r.figure_html && /<table|<pre/.test(r.figure_html) ? text(r.figure_html) : '')); if (!x || x.done) continue;
      const a = text(r.choices_html['ABCDE'.indexOf(r.answer)]); x.done = 1; left--; st.hit++;
      const same = (m, n) => m.replace(/ /g, '') === n.replace(/ /g, '');
      // "Which of the following" can have other right answers: then it's only wrong if our answer was on offer and not taken.
      if (!same(a, x.a) && (r.choices_html.some(c => same(text(c), x.a)) || !/which|then|evaluate|except|√/i.test(x.s))) bad(key, `${x.id}: key says ${x.a}, generator says ${a} | ${x.s}`);
    }
    if (![...want.values()].some(x => x.done)) st.miss.push(key);
  });
  console.log('#' + JSON.stringify(st));
}
