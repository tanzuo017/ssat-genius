// Analogies by logic.
//   0. Bridges, in one fixed order (data/bridges.js): a short lesson with seven small questions for each bridge, a mixed check,
//      then every pair in one long run that stays unfinished until each has been answered right first time. A worksheet sums them up.
// Then three short drills, in the order they pay off on the test:
//   1. Logic: ten families of links, commonest on the official tests first. Name the link as a sentence, then find the pair that fits it.
//   2. Good or bad: does a hard word feel positive or negative? Enough to rule out choices without knowing its exact meaning.
//   3. Everyday words: young animals, tools, containers… the plain English words analogies expect.
// Questions are built from pairs each time, so the logic has to be learned, not the answer.
// Two ticks as everywhere else: right first time now, then again at least two days later. A miss clears them.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const GAP = 2 * 864e5, MIX = 15;
  let TYPES = null, MORE = null, EVERY = null, ALL = null, CLOSE = null, LESSON = null;
  let FAM = null, LINKS = null, WORDS = null, SIGNS = null, MEAN = null, BARE = null, NEAR = null;

  function st() { const v = Store.state.verbal || (Store.state.verbal = { words: {}, syn: {} }); if (!v.ana) v.ana = {}; return v.ana; }
  const rec = id => st()[id] || { lvl: 0 };
  const due = r => r.lvl === 1 && Date.now() - (r.at || 0) >= GAP;
  function score(id, ok) {
    const S = st(), r = S[id] || (S[id] = { lvl: 0 }), now = Date.now(); r.seen = 1;
    if (!ok) { r.lvl = 0; r.at = 0; r.miss = now; delete r.t1; }
    else if (r.lvl === 0) { r.lvl = 1; r.at = r.t1 = now; }
    else if (due(r)) { r.lvl = 2; r.at = now; }
    Store.save();
  }

  // ------------------------------------------------------------ data
  function build() {
    const A = window.ANALOGIES, rows = A.links.trim().split('\n');
    LINKS = [];
    for (let i = 0; i < rows.length; i += 2) {
      const [id, fam, name, say, avoid] = rows[i].split('|');
      LINKS.push({ id, fam, name, say, avoid: avoid.split(','), pairs: rows[i + 1].split(', ').map(p => p.split(':')) });
    }
    FAM = A.families.map(([id, name, rule, n]) => ({ id, name, rule, n, links: LINKS.filter(l => l.fam === id) }));
    BARE = new Set(A.bare.split(','));
    NEAR = {}; A.near.split(';').forEach(x => { const [id, v] = x.split('='); NEAR[id] = v.split(' '); });
    MEAN = {}; A.mean.split('; ').forEach(x => { const [w, m] = x.split('='); MEAN[w] = m; });
    SIGNS = A.good.split(' ').map(w => ({ w, good: true })).concat(A.bad.split(' ').map(w => ({ w, good: false })));
    WORDS = A.words.map(([name, list], i) => ({ id: 'e' + (i + 1), name, items: list.split('; ').map(x => { const [w, m, pair] = x.split('='); return { w, m, pair }; }) }));
  }
  function load(cb) {
    if (LINKS && ALL) return cb();
    if (!window.BRIDGES) return script('data/bridges.js?v=1', cb);
    if (!ALL) buildBridges();
    if (window.ANALOGIES) { build(); return cb(); }
    script('data/analogies.js?v=2', cb);
  }
  function script(src, cb) { const s = document.createElement('script'); s.src = src; s.onload = () => load(cb); s.onerror = () => cb(new Error('load')); document.head.appendChild(s); }

  // ------------------------------------------------------------ the ten bridges
  function buildBridges() {
    const B = window.BRIDGES, row = ([id, name, say, ex, ex2, trap]) => ({ id, name, say, ex, ex2, trap }); CLOSE = {}; LESSON = {};
    TYPES = B.types.map(row); MORE = B.more.map(row); EVERY = TYPES.concat(MORE);
    Object.entries(B.close).forEach(([k, v]) => { CLOSE[k] = v.split(' '); });
    Object.entries(B.lessons).forEach(([k, v]) => { LESSON[k] = v.map(g => { const [say, list] = g.split('|'); return { say, pairs: list.split(' ').map(p => p.split(':')) }; }); });
    ALL = B.pairs.trim().split('\n').map(l => { const [a, b, type, say, match] = l.split('|'); return { id: 'b:' + a + ':' + b, a, b, type, say, m: match.split(':') }; });
  }
  const type = id => EVERY.find(t => t.id === id);
  const apart = (a, b) => a !== b && !CLOSE[a].includes(b) && !CLOSE[b].includes(a);
  // The bridge first, among three that clearly don't fit; then the pair that crosses the same bridge.
  function ask(x) {
    const names = shuffle([type(x.type), ...shuffle(TYPES.filter(t => apart(x.type, t.id))).slice(0, 3)]);
    const used = new Set([x.a, x.b, ...x.m].map(w => w.toLowerCase())), wrong = [];
    const put = (a, b, y, back) => { if ([a, b].some(w => used.has(w.toLowerCase()))) return; used.add(a.toLowerCase()); used.add(b.toLowerCase()); wrong.push({ a, b, y, back }); };
    const all = shuffle(ALL.slice());
    // Where order matters, one choice has the right bridge the wrong way round, as the test does.
    if (['deg', 'part', 'kind'].includes(x.type)) { const [a, b] = x.m; wrong.push({ a: b, b: a, back: true }); }
    for (const y of all) { if (wrong.length >= 4) break; if (apart(x.type, y.type) && !wrong.some(w => w.y && w.y.type === y.type)) put(y.m[0], y.m[1], y); }
    for (const y of all) { if (wrong.length >= 4) break; if (apart(x.type, y.type)) put(y.m[0], y.m[1], y); }
    return { names, choices: shuffle([{ a: x.m[0], b: x.m[1], ok: true }, ...wrong]) };
  }
  const marked = t => esc(t.say).replace(/\b(A|B)\b/g, '<i>$1</i>');
  const leave = (el, key) => { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); };
  function sheet(root) {
    root = host(root); const V = window.Vocab, B = window.BRIDGES, el = V.shell('test', 'The bridges'), body = el.querySelector('[data-body]'), nx = nextUp();
    const list = L => L.map(t => `<li><b>${esc(t.name)}</b><p>${marked(t)}</p><span>${esc(t.ex)}</span><span>${esc(t.ex2)}</span><small><b>Watch for:</b> ${esc(t.trap)}</small></li>`).join('');
    body.innerHTML = `<div class="pt-card br-sheet"><div class="pt-card-name">The 10 bridges</div>
      <ol class="br-steps">${B.steps.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <ol class="br-list">${list(TYPES)}</ol><h3 class="br-more">Four rarer ones</h3><ol class="br-list" style="counter-reset:n ${TYPES.length}">${list(MORE)}</ol>
      <div class="vx-row"><button class="vx-btn know" data-start>Next: ${esc(nx.name)}</button></div></div>`;
    const key = e => { if (e.key === 'Escape') V.closeShell(el, key, () => draw(root)); };
    el.querySelector('[data-close]').onclick = () => V.closeShell(el, key, () => draw(root));
    body.querySelector('[data-start]').onclick = () => { leave(el, key); go(nx.key, root); };
    document.addEventListener('keydown', key); body.scrollTop = 0;
  }
  // One bridge: what it is, then seven small questions. Four ask "does this pair fit the sentence?", three are little analogies.
  const fill = (say, a, b) => cap(say.replace(/\b[AB]\b/g, x => x === 'A' ? a : b));
  // A noun and its quality ("miser : stingy") reads too much like a synonym to be a fair "no".
  const fair = (a, b) => apart(a, b) && !(a === 'same' && b === 'trait') && !(a === 'trait' && b === 'same');
  const sided = id => id !== 'same' && id !== 'opp';   // does the order of the pair matter?
  function lessonQs(id) {
    const G = LESSON[id], used = new Set(), qs = [], turn = shuffle(G.slice());
    const free = p => !p.some(w => used.has(w)), hold = p => { p.forEach(w => used.add(w)); return p; };
    const from = g => { const L = g.pairs.filter(free); return hold(pickOne(L.length ? L : g.pairs)); };
    const others = seen => { const out = []; for (const t of shuffle(EVERY.filter(t => fair(id, t.id)))) { const p = pickOne(LESSON[t.id].flatMap(g => g.pairs).filter(p => !p.some(w => seen.has(w)))); if (p) { p.forEach(w => seen.add(w)); out.push({ a: p[0], b: p[1], t: t.id }); } } return out; };
    const far = others(new Set(G.flatMap(g => g.pairs.flat())));
    for (let i = 0; i < 2; i++) { const g = turn[i % turn.length], [a, b] = from(g); qs.push({ kind: 'fit', g, a, b, yes: true }); }
    if (sided(id)) { const g = turn[turn.length - 1], [a, b] = from(g); qs.push({ kind: 'fit', g, a: b, b: a, yes: false, back: true }); } else qs.push({ kind: 'fit', g: turn[0], ...far[1], yes: false });
    qs.push({ kind: 'fit', g: turn[0], ...far[0], yes: false });
    const easy = shuffle(qs.splice(0)), pick = [];
    for (let i = 0; i < 3; i++) {
      const g = turn[i % turn.length], L = shuffle(g.pairs.slice()), [s, r, x] = L, seen = new Set([...s, ...r, ...x]), wrong = sided(id) ? [{ a: x[1], b: x[0], back: true }] : [];
      pick.push({ kind: 'pick', g, a: s[0], b: s[1], choices: shuffle([{ a: r[0], b: r[1], ok: true }, ...wrong.concat(others(seen)).slice(0, 3)]) });
    }
    return easy.concat(pick);
  }
  function lesson(t, root) {
    root = host(root); const V = window.Vocab, el = V.shell('test', t.name), body = el.querySelector('[data-body]'), k = EVERY.indexOf(t) + 1;
    body.innerHTML = `<div class="pt-card"><p class="muted">Bridge ${k} of ${EVERY.length}</p><div class="pt-card-name">${esc(t.name)}</div>
      <ul class="an-links">${LESSON[t.id].map(g => { const [a, b] = g.pairs[0]; return `<li><span>${esc(a)} : ${esc(b)}</span>${esc(fill(g.say, '\u0001', '\u0002')).replace('\u0001', bold(a)).replace('\u0002', bold(b)).replace(/^(<b>)?(\w)/, (m, x, c) => (x || '') + c.toUpperCase())}</li>`; }).join('')}</ul>
      <p class="vb-lead"><b>Watch for:</b> ${esc(t.trap)}</p>
      <div class="vx-row"><button class="vx-btn know" data-start>Try it</button></div></div>`;
    const start = () => { leave(el, key); drill(t, root); };
    const key = e => { if (e.key === 'Escape') V.closeShell(el, key, () => draw(root)); else if (e.key === 'Enter') { e.preventDefault(); start(); } };
    el.querySelector('[data-close]').onclick = () => V.closeShell(el, key, () => draw(root));
    body.querySelector('[data-start]').onclick = start; document.addEventListener('keydown', key);
  }
  function drill(t, root) {
    const got = [], Q = lessonQs(t.id);
    // learned with at most two slips; otherwise it stays next in line
    const done = ok => { got.push(ok); if (got.length === Q.length) score('t:' + t.id, got.filter(x => !x).length <= 2); };
    run(t.name, Q.map(q => ({ q, done })), root, (it, R) => {
      const q = it.q, rule = `<div class="q-pos an-say">${esc(q.g.say)}</div>`;
      if (q.kind === 'fit') {
        R.html(`<div class="pt-q an-q">${stem(q.a, q.b)}${rule}<div class="q-opts pt-opts an-opts">${['Fits', 'Does not fit'].map((x, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${x}</span></button>`).join('')}</div></div>`);
        return choices(R, '.q-opt', (i, b, B) => {
          B.forEach((x, k) => { x.disabled = true; if ((k === 0) === q.yes) x.classList.add('good'); });
          if ((i === 0) === q.yes) return R.right();
          b.classList.add('bad'); R.wrong(q.yes ? `<b>It fits</b><p>${esc(fill(q.g.say, q.a, q.b))}</p>` : `<b>It does not fit</b><p>${q.back ? `The order is wrong. It should be ${esc(q.b)} : ${esc(q.a)}.` : `${esc(cap(q.a))} : ${esc(q.b)} is ${esc(type(q.t).name.toLowerCase())}.`}</p>`);
        });
      }
      R.html(`<div class="pt-q an-q">${stem(q.a, q.b)}<div class="q-pos an-say">${esc(fill(q.g.say, q.a, q.b))}</div>
        <div class="q-opts pt-opts an-opts">${q.choices.map((c, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${esc(cap(c.a))} <i>is to</i> ${esc(c.b)}</span></button>`).join('')}</div></div>`);
      choices(R, '.q-opt', (i, b, B) => {
        const c = q.choices[i], r = q.choices.find(x => x.ok); B.forEach((x, k) => { x.disabled = true; if (q.choices[k].ok) x.classList.add('good'); });
        if (c.ok) return R.right();
        b.classList.add('bad'); R.wrong(`<b>${esc(fill(q.g.say, r.a, r.b))}</b><p>${c.back ? 'Yours is the wrong way round.' : `Yours is ${esc(type(c.t).name.toLowerCase())}.`}</p>`);
      });
    });
  }
  const stem = (a, b) => `<div class="q-prompt small an-stem">${esc(cap(a))} <i>is to</i> ${esc(b)}</div>`;
  const nameQ = (a, b, names) => `<div class="pt-q an-q">${stem(a, b)}<div class="q-pos an-say">Which bridge?</div>
        <div class="q-opts pt-opts an-opts br-opts">${names.map((t, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${esc(t.name)}<small>${esc(t.say)}</small></span></button>`).join('')}</div></div>`;
  function check(root) {
    const left = EVERY.filter(t => !rec('c:' + t.id).lvl), list = left.length ? left : EVERY.slice();
    run('Mixed check', shuffle(list).map(t => ({ t, done: ok => score('c:' + t.id, ok) })), root, (it, R) => {
      const t = it.t, [a, b] = pickOne(LESSON[t.id].flatMap(g => g.pairs)), names = shuffle([t, ...shuffle(EVERY.filter(o => fair(t.id, o.id))).slice(0, 3)]);
      R.html(nameQ(a, b, names));
      choices(R, '.q-opt', (i, el, B) => {
        B.forEach((x, k) => { x.disabled = true; if (names[k] === t) x.classList.add('good'); });
        if (names[i] === t) return R.right(); el.classList.add('bad'); R.wrong(`<b>${esc(t.name)}</b><p>${esc(t.say)} ${esc(t.trap)}</p>`);
      });
    });
  }
  const togo = R => `<div class="an-left">${R.left()} to go</div>`;
  const open = x => { const r = rec(x.id); return !r.lvl || due(r); };
  function everything(root) {
    // Pairs not met yet come first, then misses and due ones. Each answer is saved, so it can be left and picked up at any point.
    const left = ALL.filter(open), list = shuffle(left.length ? left : ALL.slice()).sort((a, b) => (rec(a.id).seen || 0) - (rec(b.id).seen || 0));
    run('Every analogy', list.map(x => ({ x, done: ok => score(x.id, ok) })), root, (it, R) => {
      const x = it.x, q = ask(x), t = type(x.type);
      const second = () => {
        R.html(togo(R) + `<div class="pt-q an-q">${stem(x.a, x.b)}<div class="q-pos an-say"><b>${esc(x.say)}</b></div>
          <div class="q-opts pt-opts an-opts">${q.choices.map((c, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${esc(cap(c.a))} <i>is to</i> ${esc(c.b)}</span></button>`).join('')}</div></div>`);
        choices(R, '.q-opt', (i, b, B) => {
          const c = q.choices[i]; B.forEach((y, k) => { y.disabled = true; if (q.choices[k].ok) y.classList.add('good'); });
          if (c.ok) return R.right();
          b.classList.add('bad'); R.wrong(`<b>${esc(cap(x.m[0]))} : ${esc(x.m[1])}</b><p>${c.back ? 'Yours is the right pair the wrong way round.' : `Same bridge as “${esc(x.say)}” Yours is ${esc(type(c.y.type).name.toLowerCase())}.`}</p>`);
        });
      };
      R.html(togo(R) + nameQ(x.a, x.b, q.names));
      choices(R, '.q-opt', (i, b) => {
        if (q.names[i] === t) { Vocab.Tone.tick(); return second(); }
        b.classList.add('bad'); b.disabled = true; it.miss++; Vocab.Tone.wrong();
      });
    }, list => { const bad = list.filter(x => x.miss); return bad.length ? `<p class="vx-tough">Look again: ${bad.map(o => `${bold(o.x.a + ' : ' + o.x.b)} (${esc(type(o.x.type).name.toLowerCase())})`).join(', ')}</p>` : ''; });
  }
  const link = id => LINKS.find(l => l.id === id);
  const even = l => l.id === 'syn' || l.id === 'opp';   // the order of the pair doesn't matter
  const bold = s => `<b>${esc(s)}</b>`;
  // "a A lives in a B" -> "a rabbit lives in a burrow", with the right a or an
  function sentence(l, a, b, mark) {
    const f = mark ? bold : esc, art = w => BARE.has(w) ? '' : /^[aeiou]/i.test(w) ? 'an ' : 'a ';
    const s = l.say.replace(/\b(a )?([AB])\b/g, (m, an, x) => { const w = x === 'A' ? a : b; return (an ? art(w) : '') + f(w); });
    return s.replace(/^((?:<b>)?)(\w)/, (m, t, c) => t + c.toUpperCase()) + '.';
  }

  // ------------------------------------------------------------ building a question
  let recent = [];   // pairs used lately, so a session keeps meeting new ones
  function pairFrom(l, used) {
    const free = l.pairs.filter(p => !used.has(p[0]) && !used.has(p[1]) && !recent.includes(p.join(':')));
    const p = pickOne(free.length ? free : l.pairs.filter(q => !used.has(q[0]) && !used.has(q[1])));
    if (!p) return null;
    used.add(p[0]); used.add(p[1]); recent.push(p.join(':')); if (recent.length > 120) recent.shift();
    return p;
  }
  const clash = (l, o) => o === l || l.avoid.includes(o.id) || (o.avoid.includes(l.id) && !(o.id === 'syn' && l.fam === 'degree'));
  function make(l) {
    const used = new Set(), stem = pairFrom(l, used), right = pairFrom(l, used), wrong = [];
    // The commonest trap on the test: the right link, the wrong way round.
    if (!even(l) && Math.random() < .6) { const p = pairFrom(l, used); if (p) wrong.push({ a: p[1], b: p[0], l, back: true }); }
    // For degree questions, a pair that merely means the same.
    if (l.fam === 'degree' && Math.random() < .6) { const p = pairFrom(link('syn'), used); if (p) wrong.push({ a: p[0], b: p[1], l: link('syn') }); }
    for (const o of shuffle(LINKS.slice())) {
      if (wrong.length >= 4) break;
      if (clash(l, o) || wrong.some(w => w.l === o)) continue;
      const p = pairFrom(o, used); if (p) wrong.push({ a: p[0], b: p[1], l: o });
    }
    const right1 = { a: right[0], b: right[1], l, ok: true };
    // Naming the link: the right sentence among three that don't fit
    const others = NEAR[l.id].map(link);
    return { l, stem, choices: shuffle([right1, ...wrong]), names: shuffle([l, ...others]) };
  }

  // ------------------------------------------------------------ status
  function status(ids) {
    const R = ids.map(rec), n = R.length, one = R.filter(r => r.lvl >= 1).length, pct = Math.round(R.reduce((a, r) => a + r.lvl, 0) / (2 * n) * 100);
    if (R.every(r => r.lvl === 2)) return { pct, one, n, cls: 'gold', label: '✓ Locked in' };
    if (one === n) return R.some(due) ? { pct, one, n, cls: 'due', label: 'Review due' } : { pct, one, n, cls: 'done', label: '✓ Mastered' };
    return R.some(r => r.seen) ? { pct, one, n, cls: 'learn', label: `${one} of ${n}` } : { pct, one, n, cls: 'new', label: '' };
  }
  const famIds = f => f.links.map(l => 'l:' + l.id), wordIds = g => g.items.map(x => 'w:' + x.w), signIds = () => SIGNS.map(x => 's:' + x.w);
  // What to do next: each bridge, the mixed check, every analogy, then the older drills; anything due first.
  function steps() {
    return EVERY.map(t => ({ key: 't:' + t.id, name: t.name, s: status(['t:' + t.id]) })).concat({ key: 'check', name: 'Mixed check', s: status(EVERY.map(t => 'c:' + t.id)) },
      { key: 'all', name: `All ${ALL.length} analogies`, s: status(ALL.map(x => x.id)) }, FAM.map(f => ({ key: f.id, name: f.name, s: status(famIds(f)) })))
      .concat({ key: 'signs', name: 'Good or bad?', s: status(signIds()) }, WORDS.map(g => ({ key: g.id, name: g.name, s: status(wordIds(g)) })));
  }
  // The long run opens once every bridge has been taught and checked.
  const ready = () => EVERY.every(t => rec('t:' + t.id).seen && rec('c:' + t.id).seen);
  const nextUp = () => { const L = steps(); return L.find(x => x.s.cls === 'learn' || x.s.cls === 'new') || L.find(x => x.s.cls === 'due') || L[0]; };

  // ------------------------------------------------------------ the page
  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  function page(root) {
    root.innerHTML = `<div class="plain"><div class="wrap pt"><h1>Vocabulary</h1>${Verbal.tabs('analogies')}<p class="muted" data-load>Loading…</p></div></div>`;
    load(err => { if (err) { root.querySelector('[data-load]').textContent = 'Could not load the analogies. Check your connection and reload.'; return; } draw(root); });
  }
  function draw(root) {
    root = host(root);
    const all = steps(), done = all.filter(x => x.s.one === x.s.n).length, nx = nextUp(), m = st().mix;
    const tile = (key, code, name, s, wait) => `<button class="pt-tile ${s.cls}" data-go="${key}"${wait ? ' disabled' : ''}>${Patterns._ring(s.pct, s.cls)}<span class="pt-code">${code}</span><span class="pt-name">${esc(name)}</span><span class="pt-lab">${wait || s.label}</span></button>`;
    const get = k => all.find(x => x.key === k).s, learn = status(EVERY.map(t => 't:' + t.id)), left = ALL.filter(open).length;
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Vocabulary</h1>${Verbal.tabs('analogies')}${Pages.saveBar()}
      <p class="lead-in">Say the link as a sentence. Then find the pair that fits the same sentence, in the same order.</p>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${done}</b> of ${all.length} done${m ? ` · last mix <b>${m.ok}</b> of ${m.n}` : ''}</div><div class="vx-bar"><i style="width:${(done / all.length * 100).toFixed(1)}%"></i></div></div>
        <div class="pt-acts"><button class="pbtn go" data-go="${nx.key}">${nx.s.cls === 'new' ? 'Start' : 'Continue'}: ${esc(nx.name)}</button><button class="pbtn" data-go="mix">Mixed: ${MIX} questions</button></div>
      </div>
      <section class="pt-group"><h2><span>1</span>Learn the bridges</h2><div class="pt-grid">${tile('learn', `${EVERY.length} short lessons`, 'One bridge at a time', learn)}${tile('check', EVERY.length + ' questions', 'Mixed check', get('check'))}${tile('bridges', 'Worksheet', 'All on one page', { pct: 0, cls: 'new', label: '' })}</div></section>
      <section class="pt-group"><h2><span>2</span>Finish every analogy</h2><div class="pt-grid">${tile('all', left ? `${left} of ${ALL.length} left` : 'All done', `All ${ALL.length} analogies`, get('all'), !ready() && 'After step 1')}</div></section>
      <details class="pt-group vb-unit"${ready() && !left ? ' open' : ''}><summary><h2><span>3</span>More practice</h2><small>Logic, good or bad, everyday words</small></summary>
      <section class="pt-group"><h2>The logic, commonest first</h2><div class="pt-grid">${FAM.map(f => tile(f.id, f.n ? `${f.n} of 60 official` : 'just facts', f.name, get(f.id))).join('')}</div></section>
      <section class="pt-group"><h2>Good or bad?</h2><div class="pt-grid">${tile('signs', '+ or −', 'Does the word feel good or bad?', get('signs'))}</div></section>
      <section class="pt-group"><h2>Everyday words</h2><div class="pt-grid">${WORDS.map(g => tile(g.id, g.items.length + ' words', g.name, get(g.id))).join('')}</div></section>
      <p class="muted pt-note">“Official” counts the 60 analogies in the SSATB guide's two practice tests, sorted by us.</p></details>
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, root));
  }
  function go(key, root) {
    if (key === 'mix') return logic(null, root);
    if (key === 'signs') return signs(root);
    if (key === 'bridges') return sheet(root);
    if (key === 'learn') { const t = EVERY.find(t => open({ id: 't:' + t.id })) || EVERY[0]; return lesson(t, root); }
    if (key.startsWith('t:')) return lesson(type(key.slice(2)), root);
    if (key === 'check') return check(root);
    if (key === 'all') return everything(root);
    const f = FAM.find(x => x.id === key); if (f) return card(f, root);
    words(WORDS.find(g => g.id === key), root);
  }

  // ------------------------------------------------------------ the shared run: a queue that brings misses back
  function run(title, items, root, show, endLine) {
    const V = window.Vocab, Tone = V.Tone, el = V.shell('test', title), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    const queue = items.slice(), total = items.length; let cur = null, streak = 0, done = 0, timer = 0, keys = null;
    items.forEach(it => { it.miss = 0; });
    const R = {
      body, el,
      html(h) { body.innerHTML = h; body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in'); },
      opts(n) { keys = n; },
      left: () => queue.length + 1,
      right(note) {
        keys = null; done++; streak++; V.setStreak(el, streak); Tone.right(); if (streak % 5 === 0) setTimeout(Tone.streak, 200);
        cur.done(!cur.miss); prog();
        if (note) return pause('good', note); timer = setTimeout(next, 650);
      },
      wrong(note) {
        keys = null; streak = 0; cur.miss++; V.setStreak(el, 0); Tone.wrong(); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
        if (cur.once) { done++; cur.done(false); prog(); } else queue.splice(Math.min(queue.length, 3), 0, cur);
        pause('bad', note);
      }
    };
    const prog = () => { el.querySelector('[data-prog]').style.width = done / total * 100 + '%'; };
    function pause(cls, note) {
      sheet.className = 'vx-sheet ' + cls;
      sheet.innerHTML = `<div class="vx-sheet-in"><div>${note}</div><button class="vx-btn ${cls === 'good' ? 'know' : 'miss'}" data-cont>Continue</button></div>`;
      sheet.hidden = false; sheet.querySelector('[data-cont]').onclick = next;
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function next() {
      clearTimeout(timer); sheet.hidden = true; sheet.className = 'vx-sheet'; prog();
      if (!queue.length) return end();
      cur = queue.shift(); body.scrollTop = 0; show(cur, R);
    }
    function end() {
      const clean = items.filter(it => !it.miss).length, nx = nextUp(); keys = null; Tone.done(); if (clean >= total * .8) V.confetti(el);
      body.innerHTML = `<div class="vx-end"><div class="vx-big">${clean} of ${total} first time</div>${endLine ? endLine(items) : ''}
        <div class="vx-row"><button class="vx-btn know" data-next>Next: ${esc(nx.name)}</button><button class="vx-btn" data-x>Done</button></div></div>`;
      body.querySelector('[data-next]').onclick = () => close(() => go(nx.key, host(root))); body.querySelector('[data-x]').onclick = () => close();
      body.querySelector('[data-next]').focus();
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); return next(); }
      if (keys) keys(e);
    };
    function close(then) { clearTimeout(timer); V.closeShell(el, key, () => { draw(root); if (then) then(); }); }
    el.querySelector('[data-close]').onclick = () => close(); document.addEventListener('keydown', key);
    next();
  }
  // Choices as buttons: numbers 1–5 or letters answer them
  function choices(R, sel, pick) {
    const B = [...R.body.querySelectorAll(sel)]; B.forEach((b, i) => { b.onclick = () => pick(i, b, B); });
    R.opts(e => { const k = /^[1-5]$/.test(e.key) ? +e.key - 1 : 'abcde'.indexOf(e.key.toLowerCase()); if (k >= 0 && B[k] && !B[k].disabled && !e.metaKey && !e.ctrlKey) B[k].click(); });
  }

  // ------------------------------------------------------------ 1. logic
  function card(f, root) {
    const V = window.Vocab, el = V.shell('test', f.name), body = el.querySelector('[data-body]');
    body.innerHTML = `<div class="pt-card"><div class="pt-card-name">${esc(f.name)}</div><p class="vb-lead">${esc(f.rule)}</p>
      <ul class="an-links">${f.links.map(l => { const p = l.pairs[0]; return `<li><span>${esc(p[0])} : ${esc(p[1])}</span>${sentence(l, p[0], p[1], true)}</li>`; }).join('')}</ul>
      <div class="vx-row"><button class="vx-btn know" data-start>Start</button></div></div>`;
    const key = e => { if (e.key === 'Escape') V.closeShell(el, key, () => draw(root)); else if (e.key === 'Enter') { e.preventDefault(); start(); } };
    function start() { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); logic(f, root); }
    el.querySelector('[data-close]').onclick = () => V.closeShell(el, key, () => draw(root));
    body.querySelector('[data-start]').onclick = start; document.addEventListener('keydown', key);
  }
  // A family: every link at least twice, naming it first. Mixed: test style, weighted by how often each family is asked.
  function logic(f, root) {
    const marks = {}, items = [];
    const add = (l, once) => items.push({ l, once, done(ok) { (marks[l.id] = marks[l.id] || []).push(ok); if (!f) { if (!ok) score('l:' + l.id, false); } else if (marks[l.id].length === per) score('l:' + l.id, marks[l.id].every(Boolean)); } });
    const per = f ? Math.max(2, Math.ceil(6 / f.links.length)) : 1;
    if (f) for (let i = 0; i < per; i++) shuffle(f.links.slice()).forEach(l => add(l));
    else {
      // commoner families more often, and links missed before twice as likely
      const pool = []; FAM.forEach(g => g.links.forEach(l => { const r = rec('l:' + l.id), w = Math.ceil((g.n + 2) / g.links.length * 2) * (r.miss && !r.lvl ? 2 : 1); for (let i = 0; i < w; i++) pool.push(l); }));
      while (items.length < MIX) { const l = pickOne(pool); if (items.filter(x => x.l === l).length < 2) add(l, true); }
    }
    run(f ? f.name : 'Mixed analogies', items, root, (it, R) => {
      const q = make(it.l), head = `<div class="q-prompt small an-stem">${esc(cap(q.stem[0]))} <i>is to</i> ${esc(q.stem[1])}</div>`;
      const second = () => {
        R.html(`<div class="pt-q an-q">${head}<div class="q-pos an-say">${f ? sentence(q.l, q.stem[0], q.stem[1], true) : 'as'}</div>
          <div class="q-opts pt-opts an-opts">${q.choices.map((c, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${esc(c.a)} <i>is to</i> ${esc(c.b)}</span></button>`).join('')}</div></div>`);
        choices(R, '.q-opt', (i, b, B) => {
          const c = q.choices[i]; B.forEach((x, k) => { x.disabled = true; if (q.choices[k].ok) x.classList.add('good'); });
          if (c.ok) return R.right();
          b.classList.add('bad'); const ok = q.choices.find(x => x.ok);
          R.wrong(`<b>${sentence(q.l, ok.a, ok.b)}</b><p>${c.back ? `Yours is the wrong way round: it should be ${esc(c.b)} : ${esc(c.a)}.` : `Yours has another link. ${sentence(c.l, c.a, c.b)}`}</p>`);
        });
      };
      if (!f) return second();
      R.html(`<div class="pt-q an-q">${head}<div class="q-pos an-say">What is the link?</div>
        <div class="q-opts pt-opts an-opts">${q.names.map((l, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${sentence(l, q.stem[0], q.stem[1])}</span></button>`).join('')}</div></div>`);
      choices(R, '.q-opt', (i, b) => {
        if (q.names[i] === q.l) { Vocab.Tone.tick(); return second(); }
        b.classList.add('bad'); b.disabled = true; it.miss++; Vocab.Tone.wrong();   // try again: the link is the thing to learn
      });
    }, list => {
      const bad = [...new Set(list.filter(x => x.miss).map(x => x.l))];
      if (!f) { st().mix = { ok: list.filter(x => !x.miss).length, n: list.length, at: Date.now() }; Store.save(); }
      return bad.length ? `<p class="vx-tough">Look again: ${bad.map(l => bold(f ? l.name : FAM.find(g => g.id === l.fam).name)).filter((x, i, a) => a.indexOf(x) === i).join(', ')}</p>` : '';
    });
  }

  // ------------------------------------------------------------ 2. good or bad
  function signs(root) {
    const rank = x => { const r = rec('s:' + x.w); return r.lvl === 0 && r.seen ? 0 : due(r) ? 1 : r.lvl === 0 ? 2 : 3; };
    const list = shuffle(SIGNS.slice()).sort((a, b) => rank(a) - rank(b)).slice(0, 15);
    run('Good or bad?', shuffle(list).map(x => ({ x, done: ok => score('s:' + x.w, ok) })), root, (it, R) => {
      const { w, good } = it.x;
      R.html(`<div class="q-prompt">${esc(w)}</div><div class="an-signs"><button class="q-opt" aria-label="Good">+</button><button class="q-opt" aria-label="Bad">−</button></div><div class="fa-note" data-note></div>`);
      const pick = (i, b, B) => {
        const ok = (i === 0) === good; B.forEach((x, k) => { x.disabled = true; if ((k === 0) === good) x.classList.add('good'); });
        if (ok) { R.body.querySelector('[data-note]').textContent = MEAN[w]; return R.right(); }
        b.classList.add('bad'); R.wrong(`<b>${esc(cap(w))} is ${good ? 'good' : 'bad'}</b><p>${esc(cap(MEAN[w]))}.</p>`);
      };
      choices(R, '.q-opt', pick);
      const B = [...R.body.querySelectorAll('.q-opt')];
      R.opts(e => { const i = { ArrowLeft: 0, '+': 0, '=': 0, 1: 0, ArrowRight: 1, '-': 1, 2: 1 }[e.key]; if (i != null) B[i].click(); });
    }, list => { const bad = list.filter(x => x.miss); return bad.length ? `<p class="vx-tough">Look again: ${bad.map(x => `${bold(x.x.w)} (${esc(MEAN[x.x.w])})`).join(', ')}</p>` : ''; });
  }

  // ------------------------------------------------------------ 3. everyday words
  function words(g, root) {
    run(g.name, shuffle(g.items.slice()).map(x => ({ x, done: ok => score('w:' + x.w, ok) })), root, (it, R) => {
      const x = it.x, opts = shuffle([x, ...shuffle(g.items.filter(o => o !== x)).slice(0, 3)]);
      R.html(`<div class="pt-q an-q"><div class="q-prompt">${esc(x.w)}</div>
        <div class="q-opts pt-opts an-opts">${opts.map((o, k) => `<button class="q-opt"><kbd>${k + 1}</kbd><span>${esc(o.m)}</span></button>`).join('')}</div><div class="fa-note" data-note></div></div>`);
      choices(R, '.q-opt', (i, b, B) => {
        B.forEach((y, k) => { y.disabled = true; if (opts[k] === x) y.classList.add('good'); });
        if (opts[i] === x) { R.body.querySelector('[data-note]').textContent = x.pair; return R.right(); }
        b.classList.add('bad'); R.wrong(`<b>${esc(cap(x.w))}: ${esc(x.m)}</b><p>${esc(x.pair)}. You chose the meaning of ${esc(opts[i].w)}.</p>`);
      });
    }, list => { const bad = list.filter(y => y.miss); return bad.length ? `<p class="vx-tough">Look again: ${bad.map(y => `${bold(y.x.w)} (${esc(y.x.m)})`).join(', ')}</p>` : ''; });
  }

  window.Analogies = { _types: () => TYPES, _every: () => EVERY, _all: () => ALL, _lesson: lessonQs, _next: nextUp, _ready: ready, _ask: ask, _apart: apart, page, _load: load, _make: make, _links: () => LINKS, _clash: clash, _sentence: sentence, _fam: () => FAM, _words: () => WORDS, _signs: () => SIGNS };
})();
