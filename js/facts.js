// Quick facts: times tables, division, squares, cubes, their roots and the four common right triangles, in one shuffled practice.
// Answered by voice or by typing. The target is 3 seconds from seeing the card to starting the answer.
// Nothing stops the run: a miss shows the answer and moves on. A card is never asked again soon: a missed or slow one returns
// after at least eight others, and a quick one not until another run, so the three quick answers it needs are three real recalls.
// One more quick answer at least two days later locks it in. A miss starts it again.
(function () {
  'use strict';
  const TARGET = 3000, TIMES = 3, GAP = 2 * 864e5, RUN = 25, APART = 8;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const nf = n => n >= 1000 ? n.toLocaleString('en-US') : String(n);

  // ------------------------------------------------------------ hints: a quick way to rebuild each fact
  function hintMul(a, b) {
    if (a > b) [a, b] = [b, a];
    const p = a * b, s = {
      '7x8': '5, 6, 7, 8: 56 = 7 × 8.', '6x8': '6 × 8 rhymes: six eights are forty-eight, 48.', '6x7': '6 × 6 = 36, and one more 6 is 42.',
      '7x7': '7 × 7 = 49, one less than 50.', '8x8': '8 × 4 = 32, doubled is 64.', '6x6': 'Six sixes are thirty-six, 36.', '3x7': '7, 14, 21.', '4x7': '14 doubled is 28.', '3x8': '8, 16, 24.', '4x8': '16 doubled is 32.', '3x4': '12 = 3 × 4: 1, 2, 3, 4.'
    }[a + 'x' + b];
    if (s) return s;
    const by = (n, t, op) => `${n} × 10 = ${n * 10}, ${op} ${t}`;
    if (b === 15 && a !== 12) return `10 × ${a} = ${10 * a}, and half of that is ${5 * a}. Add them: ${p}.`;
    if (b === 16) return `8 × ${a} = ${8 * a}, doubled is ${p}.`;
    if (b > 12) return `10 × ${a} = ${10 * a}, ${b - 10} × ${a} = ${(b - 10) * a}. Add them: ${p}.`;
    if (b === 12) return `10 × ${a} = ${10 * a}, 2 × ${a} = ${2 * a}. Add them: ${p}.`;
    if (b === 11) return a < 10 ? `${a} twice: ${p}.` : `10 × ${a} = ${10 * a}, and one more ${a} is ${p}.`;
    if (b === 9 || a === 9) { const n = a === 9 ? b : a; return by(n, n, 'take away') + `: ${p}.`; }
    if (a === 5) return `Half of ${b * 10}: ${p}.`;
    if (a === 4) return `Double ${b}, then double again: ${2 * b}, ${p}.`;
    if (a === 3) return `${b} + ${b} = ${2 * b}, and one more ${b} is ${p}.`;
    if (a === 6) return `5 × ${b} = ${5 * b}, and one more ${b} is ${p}.`;
    return `${a} × ${b} = ${p}.`;
  }
  function hintSq(n) {
    if (n % 10 === 5) { const t = (n - 5) / 10; return `${t} × ${t + 1} = ${t * (t + 1)}, then write 25: ${n * n}.`; }
    if (n === 20) return '2 × 2 = 4, then two zeros.';
    if (n < 15) return `10 × ${n} = ${10 * n}, ${n - 10} × ${n} = ${(n - 10) * n}. Add them: ${n * n}.`;
    return `20 × ${n} = ${20 * n}, take away ${20 - n} × ${n} = ${(20 - n) * n}: ${n * n}.`;
  }
  const hintCube = n => n === 10 ? 'Three zeros.' : `${n} × ${n} = ${n * n}, times ${n} is ${nf(n ** 3)}.`;

  // ------------------------------------------------------------ decks
  // A card: { k: key, q: what it shows, a: the whole fact, want | prod, parts: numbers on show, hint }
  const mul = (a, b) => ({ k: `m${a}x${b}`, q: () => Math.random() < .5 ? `${a} × ${b}` : `${b} × ${a}`, a: `${a} × ${b} = ${a * b}`, want: a * b, parts: [a, b], hint: hintMul(a, b) });
  function back(p, pairs) { return { k: 'b' + p, q: () => `${p}`, two: true, a: `${p} = ` + pairs.map(([a, b]) => `${a} × ${b}`).join(' = '), prod: p, parts: [p], hint: hintMul(...pairs[pairs.length - 1]) }; }
  const asked = new Set();
  function table(pairs) {
    const by = {}; pairs.forEach(([a, b]) => (by[a * b] = by[a * b] || []).push([a, b]));
    return pairs.map(p => mul(...p)).concat(Object.keys(by).filter(p => !asked.has(p) && asked.add(p)).map(p => back(+p, by[p])));   // 36 is asked once, any pair will do
  }
  const pairsOf = (A, B) => { const out = []; A.forEach(a => B.forEach(b => { if (a <= b) out.push([a, b]); })); return out; };
  const core = pairsOf([3, 4, 6, 7, 8], [3, 4, 6, 7, 8]).sort((p, q) => q[0] * q[1] - p[0] * p[1]);   // hardest first
  const isCore = ([a, b]) => core.some(([c, d]) => c === a && d === b);
  const S12 = [3, 4, 5, 6, 7, 8, 9, 11, 12], by = (n, list) => list.map(a => a < n ? [a, n] : [n, a]);
  const twelve = by(12, S12), fifteen = by(15, [2, 3, 4, 5, 6, 7, 8, 9, 12]), sixteen = by(16, [2, 3, 4, 5, 6, 7, 8, 9, 12]);
  const rest = pairsOf(S12, S12).filter(p => !isCore(p) && p[1] !== 12 && !(p[0] === 5 && p[1] === 5));
  const big = []; [13, 14].forEach(b => range(3, 9).forEach(a => big.push([a, b])));
  const div = (a, b) => ({ k: `d${a * b}:${b}`, q: () => `${a * b} ÷ ${b}`, a: `${a * b} ÷ ${b} = ${a}`, want: a, parts: [a * b, b], hint: `${b} × ${a} = ${a * b}.` });
  const divs = []; core.concat(twelve.filter(([a]) => a !== 11 && a !== 5), rest.filter(([a, b]) => a !== 5 && b !== 11)).forEach(([a, b]) => { divs.push(div(a, b)); if (a !== b) divs.push(div(b, a)); });
  const sq = n => [{ k: 's' + n, q: () => `${n}²`, a: `${n}² = ${n * n}`, want: n * n, parts: [n, 2], hint: hintSq(n) }, { k: 'r' + n, q: () => `√${n * n}`, a: `√${n * n} = ${n}`, want: n, parts: [n * n], hint: `${n} × ${n} = ${n * n}.` }];
  const cube = n => [{ k: 'c' + n, q: () => `${n}³`, a: `${n}³ = ${nf(n ** 3)}`, want: n ** 3, parts: [n, 3], hint: hintCube(n) }, { k: 'q' + n, q: () => `∛${nf(n ** 3)}`, a: `∛${nf(n ** 3)} = ${n}`, want: n, parts: [n ** 3], hint: hintCube(n) }];
  // The right triangles worth knowing by sight. One side is missing; the drawing is flipped and turned at random.
  function drawing(s, miss, how, full) {
    const [x, y] = how & 1 ? [s[1], s[0]] : [s[0], s[1]], W = x > y ? 230 : 110, H = x > y ? 120 : 155, L = how & 2 ? 165 + W / 2 : 165 - W / 2, R = 330 - L, B = 175, T = B - H, side = how & 2 ? 1 : -1;
    const t = (n, px, py, a) => `<text x="${px}" y="${py}" text-anchor="${a}"${n === s[miss] ? ' class="ask"' : ''}>${n === s[miss] && !full ? '?' : n}</text>`;
    return `<svg class="fa-tri" viewBox="0 0 330 215" role="img" aria-label="${full ? `Right triangle ${s.join(', ')}` : `Right triangle: ${s.filter((n, i) => i !== miss).map((n, i) => (miss === 2 || !i ? 'leg ' : 'longest side ') + n).join(', ')}. Find the third side`}"><path d="M${L} ${T}V${B}H${R}Z"/><path class="sq" d="M${L} ${B - 18}h${-side * 18}v18"/>${t(y, L + side * 12, B - H / 2 + 10, side < 0 ? 'end' : 'start')}${t(x, L - side * W / 2, B + 34, 'middle')}${t(s[2], L - side * (W / 2 + 14), B - H / 2 - 12, side < 0 ? 'start' : 'end')}</svg>`;
  }
  const tri = (a, b, c) => [2, 0, 1].map(miss => { const s = [a, b, c]; return { k: `t${c}:${miss}`, fam: 't' + c, tri: s, miss, q: how => drawing(s, miss, how), full: how => drawing(s, miss, how, true), a: s.join(', '), want: s[miss], parts: s.filter((n, i) => i !== miss), hint: `${a}, ${b}, ${c}: ${a * a} + ${b * b} = ${c * c}.` }; });
  const DECKS = [
    { id: 'tri', name: 'Common triangles', cards: [].concat(tri(3, 4, 5), tri(5, 12, 13), tri(8, 15, 17), tri(7, 24, 25)) },
    { id: 'core', name: 'The hard fifteen', cards: table(core) },
    { id: 't12', name: '12 times table', cards: table(twelve) },
    { id: 'squares', name: 'Squares and square roots', cards: [].concat(...range(11, 20).concat(25).map(sq)) },
    { id: 'div', name: 'Fast division', cards: divs },
    { id: 'rest', name: '5, 9 and 11 times', cards: table(rest) },
    { id: 't15', name: '15 times table', cards: table(fifteen) },
    { id: 't16', name: '16 times table', cards: table(sixteen) },
    { id: 'cubes', name: 'Cubes and cube roots', cards: [].concat(...range(2, 10).map(cube)) },
    { id: 'big', name: '13 and 14 times', cards: table(big) }
  ];
  const ALL = [].concat(...DECKS.map(d => d.cards));
  // Cards that give each other away (7 × 8, 56 = ? × ?, 56 ÷ 7) share a family and are kept apart.
  ALL.forEach(c => { if (!c.fam) c.fam = 'n' + (c.prod || (/^[ms]/.test(c.k) ? c.want : c.k[0] === 'c' ? c.want : c.parts[0])); });

  // Numbers worth listening for: every answer, its near misses, and the small numbers.
  const NUMS = [...new Set(range(1, 25).concat(ALL.map(c => c.want || c.prod), ...ALL.filter(c => c.k[0] === 'm').map(c => [c.want - c.parts[0], c.want + c.parts[0], c.want - c.parts[1], c.want + c.parts[1]]), range(1, 10).map(n => n * 10), range(2, 25).map(n => n * n)))].filter(n => n > 0);
  const SMALL = range(1, 25);
  const PAIRS = range(1, 25).concat([28, 30, 32, 35, 36, 40, 45, 50]);

  // ------------------------------------------------------------ progress
  // { cards: { key: { lvl, at, t1, miss, seen, ms, q } }, voice: { alias, at }, mode }   ms = latest thinking time when right, q = quick answers so far
  function st() { const s = Store.state; if (!s.facts) s.facts = { cards: {} }; if (!s.facts.cards) s.facts.cards = {}; return s.facts; }
  const rec = k => st().cards[k] || { lvl: 0 };
  const due = r => r.lvl === 1 && Date.now() - (r.at || 0) >= GAP;
  function score(k, ok, ms) {
    const S = st().cards, r = S[k] || (S[k] = { lvl: 0 }), now = Date.now(); r.seen = 1;
    if (ok) r.ms = Math.round(ms);
    if (!ok) { r.lvl = 0; r.at = 0; r.miss = now; r.q = 0; delete r.t1; }
    else if (ms <= TARGET) { r.q = Math.min(TIMES, (r.q || 0) + 1); if (!r.lvl) { if (r.q >= TIMES) { r.lvl = 1; r.at = r.t1 = now; } } else if (due(r)) { r.lvl = 2; r.at = now; } }
    Store.save();
  }
  // Chooses the cards of one run, each when it is needed. again(c) brings a card back later in the run.
  const KINDS = [['mb', .45], ['d', .17], ['sr', .15], ['t', .15], ['cq', .08]];
  function picker() {
    const used = new Set(), last = [], back = []; let i = 0;
    const one = (list, w) => { let t = list.reduce((a, x) => a + w(x), 0) * Math.random(); return list.find(x => (t -= w(x)) < 0) || list[list.length - 1]; };
    const near = c => last.slice(0, APART).includes(c.fam);
    function choose() {
      const b = back.findIndex(x => x.at <= i && !near(x.c)); if (b >= 0) return back.splice(b, 1)[0].c;
      const free = ALL.filter(c => !used.has(c.k) && !near(c)), G = { miss: [], on: [], due: [], nu: [], done: [] };
      free.forEach(c => { const r = rec(c.k); G[due(r) ? 'due' : r.lvl ? 'done' : !r.seen ? 'nu' : r.q ? 'on' : 'miss'].push(c); });
      const open = [['miss', .3], ['on', .3], ['due', .15], ['nu', .25]].filter(g => G[g[0]].length);
      if (!open.length) return one(G.done, c => rec(c.k).ms || 1);          // everything is quick: the slowest come up most
      const list = G[one(open, g => g[1])[0]], kinds = KINDS.map(([k, w]) => [list.filter(c => k.includes(c.k[0])), w]).filter(x => x[0].length);
      return one(one(kinds, x => x[1])[0], c => isHard(c) ? 2 : 1);
    }
    return {
      next() { const c = choose(); used.add(c.k); last.unshift(c.fam); i++; return c; },
      again(c) { back.push({ c, at: i + APART + Math.floor(Math.random() * 5) }); }
    };
  }
  const isHard = c => c.k[0] === 'm' && isCore(c.parts) || c.k[0] === 'b' && core.some(([a, b]) => a * b === c.prod);

  // ------------------------------------------------------------ the page
  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  const tabs = on => `<div class="seg vb-tabs noprint">${[['', 'Patterns'], ['facts', 'Quick facts']].map(([k, l]) => `<a href="#patterns${k ? '/' + k : ''}" class="${on === k ? 'on' : ''}"${on === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div>`;
  const mode = () => st().mode || (window.Voice && Voice.supported() ? 'voice' : 'type');
  function page(root) {
    root = host(root);
    const quick = ALL.filter(c => rec(c.k).lvl).length, times = ALL.map(c => rec(c.k)).filter(r => r.ms).map(r => r.ms), avg = times.length ? (times.reduce((a, b) => a + b, 0) / times.length / 1000).toFixed(1) : '';
    const m = mode(), can = window.Voice && Voice.supported(), trained = st().voice && st().voice.at;
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Quick facts</h1>${tabs('facts')}${Pages.saveBar()}
      <p class="lead-in">Tables, division, squares, cubes and triangles, all mixed. Start answering within 3 seconds.</p>
      <div class="pt-head fa-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${quick}</b> of ${ALL.length} known${avg ? ` · <b>${avg} s</b> on average` : ''}</div><div class="vx-bar"><i style="width:${(ALL.reduce((a, c) => a + (rec(c.k).lvl ? 1 : (rec(c.k).q || 0) / TIMES), 0) / ALL.length * 100).toFixed(1)}%"></i></div></div>
        <div class="pt-acts"><button class="pbtn go" data-go>Start</button>
          <div class="seg" role="group" aria-label="How to answer"><button data-mode="voice" class="${m === 'voice' ? 'on' : ''}" aria-pressed="${m === 'voice'}"${can ? '' : ' disabled'}>Speak</button><button data-mode="type" class="${m === 'type' ? 'on' : ''}" aria-pressed="${m === 'type'}">Type</button></div></div>
      </div>
      ${m === 'voice' ? `<p class="muted pt-note">Say it your way: “seven into eight”, “seven eights”, “56 by 7”. Say “pass” if you don't know. Your voice stays on this device. <button class="linkbtn" data-train>${trained ? 'Teach it my voice again' : 'Teach it my voice'}</button></p>` : ''}
    </div></div>`;
    root.querySelector('[data-go]').onclick = () => start(root);
    root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { st().mode = b.dataset.mode; Store.save(); page(root); });
    const t = root.querySelector('[data-train]'); if (t) t.onclick = () => withVoice(root, false, (el, mic) => train(el, mic, () => mic.end()));
  }

  // ------------------------------------------------------------ microphone
  // Opens the overlay, loads the voice engine, then hands over { ear, end, el, ... }. Falls back to typing if anything is missing.
  function start(root) {
    if (mode() === 'type') return play(shell('Quick facts', root), null, root);
    withVoice(root, true, (S, mic) => { if (st().voice && st().voice.at) play(S, mic, root); else train(S, mic, () => play(S, mic, root)); });
  }
  function shell(title, root) {
    const V = window.Vocab, el = V.shell('test', title), S = { el, body: el.querySelector('[data-body]'), prog: el.querySelector('[data-prog]'), onKey: null, stop: [] };
    const key = e => { if (e.key === 'Escape') return S.close(); if (S.onKey) S.onKey(e); };
    S.close = then => { S.dead = true; S.stop.forEach(f => f()); S.stop = []; V.closeShell(el, key, () => { page(root); if (typeof then === 'function') then(); }); };
    el.classList.add('fa'); el.querySelector('[data-close]').onclick = () => S.close(); document.addEventListener('keydown', key);
    return S;
  }
  async function withVoice(root, run, go) {
    const S = shell(run ? 'Quick facts' : 'Teach it my voice', root);
    const first = !Voice.isReady();
    S.body.innerHTML = `<div class="fa-load"><p>${first ? 'Getting the voice engine ready…' : 'Listening…'}</p><div class="vx-bar"><i data-dl></i></div><p class="muted" data-note></p></div>`;
    const bar = S.body.querySelector('[data-dl]'), note = S.body.querySelector('[data-note]');
    const mic = { ear: null, heard: () => {}, level: () => {}, end: () => S.close() };
    try {
      // Ask for the microphone while the engine downloads
      await Voice.load(p => { if (S.dead) return; bar.style.width = (p * 100).toFixed(0) + '%'; note.textContent = p < 1 ? 'First time only, 28 MB. After this it opens in seconds.' : ''; });
      if (S.dead) return;
      Voice.setAlias((st().voice || {}).alias);
      const ear = await Voice.open({ lists: { num: NUMS, small: SMALL, pair: PAIRS }, source: window.__voiceSource, onHeard: () => mic.heard(), onLevel: v => mic.level(v) });
      if (S.dead) return ear.close();
      mic.ear = ear; S.stop.push(() => ear.close());
      go(S, mic);
    } catch (e) {
      if (S.dead) return;
      const no = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError'), none = e && e.name === 'NotFoundError';
      S.body.innerHTML = `<div class="vx-end"><div class="vx-big">${no ? 'The microphone is blocked' : none ? 'No microphone found' : 'The voice engine didn’t load'}</div><p>${no ? 'Allow it in your browser’s address bar, then try again.' : none ? 'Plug one in, or type your answers.' : 'Check your connection and try again.'}</p><div class="vx-row">${run ? '<button class="vx-btn know" data-type>Type instead</button>' : ''}<button class="vx-btn" data-x>Close</button></div></div>`;
      const t = S.body.querySelector('[data-type]'); if (t) t.onclick = () => play(S, null, root);
      S.body.querySelector('[data-x]').onclick = () => S.close();
    }
  }
  const dot = '<div class="fa-mic" data-mic aria-hidden="true"><i></i></div>';
  function wireDot(S, mic) { const i = S.body.querySelector('[data-mic] i'); let v = 0; mic.level = x => { v = Math.max(x, v * .8); if (i) i.style.transform = `scale(${(1 + v * 1.6).toFixed(2)})`; }; }

  // ------------------------------------------------------------ teaching it a voice
  // Read a number aloud; the app keeps what the engine heard. A steady mishearing (77 heard as 37) is then understood.
  const READ = [56, 13, 30, 77, 72, 16, 60, 49, 144, 15, 50, 42, 17, 70, 63, 18, 80, 64, 14, 40, 36, 19, 90, 27, 169, 48];
  function train(S, mic, done) {
    const said = {}; let i = -1, timer = 0, lock = false;
    const finish = () => {
      clearInterval(timer); mic.heard = () => {}; S.onKey = null;
      const right = {}; Object.keys(said).forEach(w => said[w].forEach(h => { if (h === +w) right[h] = (right[h] || 0) + 1; }));
      const alias = {};
      // never learn a mishearing that is itself a number said clearly
      Object.keys(said).forEach(w => said[w].forEach(h => { if (h !== +w && !right[h]) { alias[h] = alias[h] || {}; alias[h][w] = (alias[h][w] || 0) + 1; } }));
      st().voice = { alias, at: Date.now() }; Voice.setAlias(alias); Store.save(); done();
    };
    function next() {
      i++; lock = false; S.prog.style.width = (i / READ.length * 100) + '%';
      if (i >= READ.length) return finish();
      S.body.innerHTML = `<div class="q-kind">Read it aloud, the way you normally say it</div><div class="fa-q">${READ[i]}</div>${dot}<button class="linkbtn" data-skip>${i ? 'Skip this one' : 'Skip the training'}</button>`;
      wireDot(S, mic); S.body.querySelector('[data-skip]').onclick = () => { if (i) next(); else { st().voice = Object.assign({ alias: {} }, st().voice, { at: Date.now() }); Store.save(); clearInterval(timer); mic.heard = () => {}; done(); } };
      mic.ear.ask('num');
    }
    function look() {
      if (lock || S.dead) return;
      const W = mic.ear.words(), L = Voice.numbers(W); if (!L.length) return;
      const last = L[L.length - 1], r = Voice.judge({ want: READ[i] }, W, mic.ear.quiet());
      const ok = r && r.ok;
      if (!ok && mic.ear.quiet() < .8) return;
      lock = true; (said[READ[i]] = said[READ[i]] || []).push(ok ? READ[i] : last.n);
      S.body.querySelector('.fa-q').classList.add('ok'); Vocab.Tone.tick(); setTimeout(() => { if (!S.dead) next(); }, 220);
    }
    mic.heard = look; timer = setInterval(look, 60); S.stop.push(() => clearInterval(timer));
    next();
  }

  // ------------------------------------------------------------ a run
  function play(S, mic, root) {
    const Tone = window.Vocab.Tone, pick = picker(), run = [], hard = new Set(), best = [];
    let cur = null, t0 = 0, keyAt = 0, locked = true, timer = 0, tmr = 0, streak = 0, quickN = 0, heard = null;
    S.prog.style.width = 0;
    S.body.innerHTML = `<div class="q-kind">${RUN} questions, as fast as you can</div><div class="fa-q">${mic ? 'Say the answer' : 'Type the answer'}</div>`;
    function next() {
      if (S.dead) return;
      S.prog.style.width = run.length / RUN * 100 + '%'; if (run.length >= RUN) return finish();
      cur = { c: pick.next(), how: Math.floor(Math.random() * 4) }; run.push(cur); locked = false; keyAt = 0; heard = null;
      const c = cur.c, two = !!c.two;
      S.body.innerHTML = `<div class="fa-card" data-card><div class="fa-q">${c.q(cur.how)}${two ? '<small>= ? × ?</small>' : ''}</div></div>
        <div class="fa-under" data-under>${mic ? dot : two ? '<input class="fa-in" data-a inputmode="numeric" autocomplete="off" aria-label="First number"><span>×</span><input class="fa-in" data-b inputmode="numeric" autocomplete="off" aria-label="Second number">' : '<input class="fa-in" data-a inputmode="numeric" autocomplete="off" aria-label="Your answer">'}</div>
        <div class="fa-note" data-note></div><button class="linkbtn" data-pass>${mic ? 'Pass' : 'I don’t know'}</button>`;
      S.body.querySelector('[data-pass]').onclick = () => miss();
      t0 = performance.now();
      if (mic) { wireDot(S, mic); mic.ear.ask(two ? 'pair' : c.want <= 25 ? 'small' : 'num'); }
      else typing(c);
    }
    // Typed answers: the clock stops at the first key, the same moment as the first word when speaking.
    function typing(c) {
      const a = S.body.querySelector('[data-a]'), b = S.body.querySelector('[data-b]'); a.focus();
      const val = x => +x.value.replace(/\D/g, '');
      const check = enter => {
        if (locked) return; if (!keyAt && (a.value || (b && b.value))) keyAt = performance.now();
        if (!b) { if (val(a) === c.want) return right(keyAt - t0); if (enter && a.value) miss([val(a)]); return; }
        if (val(a) > 1 && val(b) > 1 && val(a) * val(b) === c.prod) return right(keyAt - t0);
        if (enter && a.value && b.value) return miss([val(a), val(b)]);
        if (document.activeElement === a && a.value && val(a) > 1 && c.prod % val(a) === 0 && (enter || !range(10 * val(a), 10 * val(a) + 9).some(n => c.prod % n === 0 && n < c.prod))) b.focus();
      };
      [a, b].forEach(x => { if (!x) return; x.oninput = () => check(false); x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === '*' || e.key === 'x') { e.preventDefault(); check(true); if (x === a && b && a.value && !locked) b.focus(); } }; });
    }
    // A wrong number is not a miss yet: it may have been misheard. It is shown, and there are two seconds to say it again.
    function look() {
      if (locked || S.dead || !mic) return;
      const c = cur.c, W = mic.ear.words(), text = W.map(w => w.word).join(' '), note = S.body.querySelector('[data-note]');
      if (heard && heard.text === text) { if (performance.now() - heard.at > 2000 && mic.ear.quiet() > .5) miss(heard.n); return; }
      const r = Voice.judge(c.prod ? { prod: c.prod, parts: c.parts } : { want: c.want, parts: c.parts }, W, mic.ear.quiet(), mic.ear.still());
      if (!r) {
        const L = Voice.numbers(W);
        if (mic.ear.quiet() > .9) { if (c.prod && L.length === 1 && c.prod % L[0].n === 0 && L[0].n > 1) note.textContent = `${L[0].n} × what?`; else if (mic.ear.spoke() && !L.length) note.textContent = 'Say that again?'; }
        return;
      }
      if (r.ok) return right(mic.ear.think() * 1000);
      if (r.pass) return miss();
      if (heard) return miss(r.n);
      heard = { text, n: r.n, at: performance.now() }; note.innerHTML = `Heard <b>${r.n.join(' × ')}</b>. Try again?`;
    }
    const pips = r => `<span class="fa-pips" aria-label="${r.q || 0} of ${TIMES} quick">${range(1, TIMES).map(i => `<i${i <= (r.q || 0) ? ' class="on"' : ''}></i>`).join('')}</span>`;
    function show(cls, note) {
      S.body.querySelector('[data-card]').className = 'fa-card ' + cls;
      const q = S.body.querySelector('.fa-q'); if (cur.c.full) q.innerHTML = cur.c.full(cur.how); else q.textContent = cur.c.a;
      S.body.querySelector('[data-note]').innerHTML = note;
      const u = S.body.querySelector('[data-under]'); if (!mic) u.style.visibility = 'hidden';
      S.body.querySelector('[data-pass]').style.visibility = 'hidden';
    }
    function right(ms) {
      locked = true; const quick = ms <= TARGET, now = cur, sec = (ms / 1000).toFixed(1) + ' s';
      score(now.c.k, true, ms);
      if (quick) { quickN++; streak++; } else { streak = 0; pick.again(now.c); }
      best.push(ms);
      if (quick) (streak % 5 === 0 ? Tone.streak : Tone.tick)(); else Tone.almost();
      Vocab.setStreak(S.el, streak);
      show(quick ? 'good' : 'slow', `<b>${sec}</b>${pips(rec(now.c.k))}`);
      tmr = setTimeout(next, quick ? 420 : 800);
    }
    function miss(said) {
      locked = true; const now = cur, k = now.c.k, was = Object.assign({}, st().cards[k]);
      score(k, false); streak = 0; pick.again(now.c); hard.add(now.c.a); Tone.wrong(); Vocab.setStreak(S.el, 0);
      const meant = now.c.prod ? null : now.c.want;
      show('bad', `${said ? `<span>Heard ${said.join(' × ')}.</span> `.replace('Heard', mic ? 'Heard' : 'You typed') : ''}${now.c.hint}${mic && said && meant ? ` <button class="linkbtn" data-mine>I said ${meant}</button>` : ''}`);
      const b = S.body.querySelector('[data-mine]');
      // The engine misheard: undo the miss, and remember this mishearing for this voice.
      if (b) b.onclick = () => {
        clearTimeout(tmr); st().cards[k] = was.lvl == null ? { lvl: 0, seen: 1 } : was; hard.delete(now.c.a);
        const v = st().voice = Object.assign({ alias: {}, at: Date.now() }, st().voice), h = said[said.length - 1];
        v.alias[h] = v.alias[h] || {}; v.alias[h][meant] = (v.alias[h][meant] || 0) + 1; Voice.setAlias(v.alias); Store.save(); next();
      };
      const go = () => { if (S.dead) return; if (mic && mic.ear.quiet() < .3) { tmr = setTimeout(go, 150); return; } next(); };   // never cut in while you repeat it
      tmr = setTimeout(go, 2400);
    }
    function finish() {
      clearInterval(timer); if (mic) mic.heard = () => {}; S.onKey = null;
      const avg = best.length ? (best.reduce((a, b) => a + b, 0) / best.length / 1000).toFixed(1) : '–';
      const known = ALL.filter(c => rec(c.k).lvl).length;
      Tone.done(); if (quickN >= RUN * .8) Vocab.confetti(S.el);
      S.body.innerHTML = `<div class="vx-end"><div class="vx-big">${quickN} of ${RUN} quick</div>
        <div class="vx-stats"><div><b>${avg} s</b>average</div>${known ? `<div><b>${known}</b>known</div>` : ''}</div>
        ${hard.size ? `<p class="vx-tough">Look again: ${[...hard].map(h => `<b>${h}</b>`).join('; ')}</p>` : ''}
        <div class="vx-row"><button class="vx-btn know" data-more>Next ${RUN}</button><button class="vx-btn" data-x>Done</button></div></div>`;
      S.body.querySelector('[data-more]').onclick = () => play(S, mic, root); S.body.querySelector('[data-x]').onclick = () => S.close();
      S.body.querySelector('[data-more]').focus();
    }
    if (mic) { mic.heard = look; timer = setInterval(look, 60); }
    S.stop.push(() => { clearInterval(timer); clearTimeout(tmr); });
    tmr = setTimeout(next, 900);
  }

  window.Facts = { page, tabs, _decks: DECKS, _all: ALL, _nums: NUMS, _small: SMALL, _pairs: PAIRS, _picker: picker, _score: score, _run: RUN };
})();
