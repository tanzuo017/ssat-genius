// Maths by pattern: the 68 maths patterns, each split into the "forms" it is asked in.
// Practise one pattern at a time, Duolingo style, until every form is right.
// Mastery has two ticks, as in the printed checklist:
//   tick 1: the form answered right, in 72 seconds or less;
//   tick 2: right again at least two days later (it stuck).
// A miss takes the form back to no ticks and brings a similar question back a few turns later.
// "Try first" sorts the patterns fast: one question each, no hints, commonest patterns first. Right: skip it, or practise more.
// Wrong or "I don't know": it goes on the practice list.
// Once a form's own questions have been seen, repeats come from fresh.js: the same pattern with new numbers.
// Questions used in Tests 1–5 join a pattern only after that test's maths is done; unused bank questions are always in.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LET = ['A', 'B', 'C', 'D', 'E'];
  const LIMIT = 72;                      // seconds per question, as on the real test
  const GAP = 2 * 864e5;                 // two days before the second tick can be earned
  let PP = null, QBYID = null;

  // ------------------------------------------------------------ data
  // The practice questions, and the generators that write the same forms with new numbers. Without the generators, old questions repeat.
  function load(cb) {
    if (window.PATTERN_PRACTICE && window.Fresh) { PP = window.PATTERN_PRACTICE; return cb(); }
    let left = 2, bad = false;
    const add = (src, must) => {
      const s = document.createElement('script'); s.src = src;
      const end = err => { if (err && must) bad = true; if (--left) return; PP = window.PATTERN_PRACTICE; cb(bad ? new Error('load') : undefined); };
      s.onload = () => end(false); s.onerror = () => end(true);
      document.head.appendChild(s);
    };
    add('data/pattern-practice.js?v=1', true); add('js/fresh.js?v=1', false);
  }
  function examQ(id) {
    if (!QBYID) { QBYID = {}; Object.values(Data.D.tests).forEach(t => t.sections.forEach(s => (s.questions || []).forEach(q => { QBYID[q.id] = q; }))); }
    return QBYID[id];
  }
  let DONE = null;   // worked out once per redraw: every question asks
  const testDone = id => {
    if (!DONE) { DONE = {}; setTimeout(() => { DONE = null; }, 0); }
    if (!(id in DONE)) { try { DONE[id] = !!Analysis.testMarks(id).maths; } catch (e) { DONE[id] = false; } }
    return DONE[id];
  };
  function st() {
    const s = Store.state;
    if (!s.patterns) s.patterns = { forms: {}, qs: {} };
    if (!s.patterns.pace) s.patterns.pace = []; if (!s.patterns.ret) s.patterns.ret = [];
    if (!s.patterns.tries) s.patterns.tries = {};
    return s.patterns;
  }
  // Maths questions from the tests on show that were not copied from the bank (the SSATB and Peterson's ones), by pattern.
  let SHOWN = null;
  function shownQs(code) {
    if (!SHOWN) {
      SHOWN = {};
      Data.D.index.forEach(ix => Data.test(ix.id).sections.forEach(s => (s.questions || []).forEach(q => {
        if (q.type === 'maths' && q.pattern && !q.src) (SHOWN[q.pattern] = SHOWN[q.pattern] || []).push({ id: q.id, part: 2, ref: q.id, answer: q.answer, work_html: q.solution_html });
      })));
    }
    return SHOWN[code] || [];
  }
  // A test question is open once the test that uses it is done; a bank question no test uses is always open.
  const isOpen = q => { const o = Data.owner(q.ref); return !o || testDone(o); };
  // A question already seen comes back as the same form with new numbers, so the answer can't be remembered.
  // A test question borrows the form of its pattern that its wording is closest to.
  const words = h => new Set(String(h).replace(/<svg[\s\S]*?<\/svg>|<[^>]+>|&\w+;/g, ' ').toLowerCase().match(/[a-z]{2,}/g) || []);
  function twin(f) {
    if (!f.full) return f.key;
    const src = f.items[Math.floor(Math.random() * f.items.length)], w = words(examQ(src.ref).stem_html), P = PP.patterns.find(p => p.code === f.key.split('#')[0]);
    let best = null, top = -1;
    P.forms.forEach((g, i) => g.items.forEach(q => {
      const s = q.ref ? (examQ(q.ref) || {}).stem_html : q.stem_html; if (!s) return;
      const v = words(s); let n = 0; v.forEach(x => { if (w.has(x)) n++; });
      const r = n / (w.size + v.size - n || 1); if (r > top) { top = r; best = P.code + '#' + i; }
    }));
    return best || P.code + '#0';
  }
  function freshQ(f) { try { return window.Fresh ? Fresh.make(twin(f)) : null; } catch (e) { return null; } }
  const extraQs = P => P.part2.concat(shownQs(P.code));
  // The forms of a pattern, with the test questions added once they are open.
  function formsOf(P) {
    const out = P.forms.map((f, i) => ({ key: P.code + '#' + i, title: f.title, items: f.items.filter(q => !q.ref || isOpen(q)) })).filter(f => f.items.length);
    const open = extraQs(P).filter(isOpen);
    if (open.length) out.push({ key: P.code + '#full', title: 'From the tests', items: open, full: true });
    return out;
  }
  const lockedCount = P => extraQs(P).concat(...P.forms.map(f => f.items.filter(q => q.ref))).filter(q => !isOpen(q)).length;
  // "From Test 2, Quantitative 1, question 3" for a test on show; bank questions just say where they came from.
  function srcLabel(ref) {
    const t = Data.owner(ref), id = t && Data.shownAs(ref);
    if (!id) return 'From the question bank';
    const [, sec, n] = id.split('-');
    return 'From ' + Data.indexEntry(t).title + ', ' + Data.section(t, t + '-' + sec).title + ', question ' + n;
  }
  function fstate(key) { return st().forms[key] || { lvl: 0 }; }
  const due = f => f.lvl === 1 && Date.now() - (f.at || 0) >= GAP;
  const Study = () => window.Vocab && window.Vocab.Study;
  // Hidden signals on a form (see verbal.js): answered right but slowly, or learned late in a long sitting, and not yet proved in a mix.
  const flagged = x => (x.slow || 0) > (x.quick || 0) || (x.tired || 0) > (x.mxat || 0);

  // ------------------------------------------------------------ mixed review
  // Forms already learned, from different patterns, with no pattern name on show: the test itself is mixed.
  // Lost or due forms first, then shaky ones, then the oldest (longest since learned or last right in a mix).
  function mixPool() {
    const out = [];
    // a form lost in a mix (mxn) stays in the mix until it's back
    PP.patterns.forEach(P => formsOf(P).forEach(f => { const x = fstate(f.key); if (x.lvl >= 1 || x.mxn) out.push({ P, f, x }); }));
    return out;
  }
  const canMix = () => new Set(mixPool().map(o => o.P.code)).size >= 2;
  function mixList() {
    const S = Study(), sit = S ? S.sitNow() : {};
    let n = 10; if (sit.long) n += 4; if (S && S.heldUp(st().ret) < .8) n += 4;
    const rank = o => (o.x.lvl === 0 || due(o.x) ? 0 : 2) + (flagged(o.x) ? 0 : 1) + (o.x.mxat || o.x.t1 || o.x.at || 0) / 1e13;
    const pool = mixPool().sort((a, b) => rank(a) - rank(b)), out = [], used = new Set();
    pool.forEach(o => { if (out.length < n && !used.has(o.P.code)) { used.add(o.P.code); out.push(o); } });   // one per pattern first
    pool.forEach(o => { if (out.length < n && !out.includes(o)) out.push(o); });
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  function status(P) {
    const F = formsOf(P), s = F.map(f => fstate(f.key));
    const sum = s.reduce((a, x) => a + x.lvl, 0), seen = s.some(x => x.seen);
    const pct = Math.round(sum / (2 * F.length) * 100);
    const one = s.filter(x => x.lvl >= 1).length;
    let label, cls;
    if (s.every(x => x.lvl === 2)) { label = 'Locked in'; cls = 'gold'; }
    else if (s.every(x => x.lvl >= 1)) { label = s.some(due) ? 'Review due' : 'Mastered'; cls = s.some(due) ? 'due' : 'done'; }
    else if (seen) { label = one + ' of ' + F.length + ' forms'; cls = 'learn'; }
    else { label = F.length + ' forms'; cls = 'new'; }
    return { pct, label, cls, mastered: s.every(x => x.lvl >= 1), forms: F.length, one };
  }

  // ------------------------------------------------------------ try first
  // Known, needs practice, or not tried yet (null). A miss after a skip puts the pattern back on the practice list.
  function verdict(P, s) {
    if ((s || status(P)).mastered) return 'known';
    const t = st().tries[P.code]; if (!t) return null;
    return t.v === 'skip' && !formsOf(P).some(f => (fstate(f.key).miss || 0) > t.at) ? 'known' : 'more';
  }
  // Patterns by how often they come up in the tests on show, commonest first.
  let ORDER = null;
  function byUse() {
    if (!ORDER) {
      const n = {};
      Data.D.index.forEach(ix => Data.test(ix.id).sections.forEach(s => s.scored && (s.questions || []).forEach(q => { if (q.pattern) n[q.pattern] = (n[q.pattern] || 0) + 1; })));
      ORDER = PP.patterns.slice().sort((a, b) => (n[b.code] || 0) - (n[a.code] || 0));
    }
    return ORDER;
  }
  const untried = () => byUse().filter(P => !verdict(P));
  const toDo = () => byUse().filter(P => verdict(P) === 'more');
  // The question to try: not seen before if possible, and on the harder side, so a right answer means something.
  function tryQ(P) {
    const qs = st().qs, all = [];
    formsOf(P).forEach(f => f.items.forEach(q => {
      const d = q.ref ? examQ(q.ref).difficulty || 2 : 2;
      all.push({ f, q, r: (qs[q.part + ':' + q.id] ? 100 : 0) + (q.img ? 10 : 0) + Math.abs(3 - d) * 2 + (q.star ? 0 : 1) });
    }));
    const top = all.sort((a, b) => a.r - b.r)[0], nu = top.r >= 100 && freshQ(top.f);
    return nu ? { f: top.f, q: nu } : top;
  }
  function tryFirst(list, root) {
    const V = window.Vocab, Tone = V.Tone, one = list.length === 1;
    const el = V.shell('test', 'Try first'), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    let i = -1, P = null, c = null, locked = false, t0 = 0, res = null;
    const count = { known: 0, more: 0 };
    function next() {
      i++; sheet.hidden = true; locked = false; res = null;
      el.querySelector('[data-prog]').style.width = (i / list.length * 100) + '%';
      if (i >= list.length) return finish();
      P = list[i]; c = tryQ(P);
      body.innerHTML = qHtml(c.q, `<span>${one ? 'Solve it from scratch' : `${i + 1} of ${list.length}`}</span>`) ;
      body.querySelector('.pt-q').insertAdjacentHTML('beforeend', '<button class="linkbtn pt-dunno" data-dunno>I don’t know this</button>');
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => answer(b));
      body.querySelector('[data-dunno]').onclick = () => answer(null);
      body.scrollTop = 0; body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
      t0 = performance.now();
    }
    function answer(b) {
      if (locked) return; locked = true;
      const secs = Math.round((performance.now() - t0) / 1000), q = c.q, ok = !!b && b.dataset.opt === q.answer, fast = secs <= LIMIT;
      body.querySelectorAll('[data-opt]').forEach(x => { x.disabled = true; if (x.dataset.opt === q.answer) x.classList.add('good'); });
      body.querySelector('[data-dunno]').hidden = true;
      if (b && !ok) b.classList.add('bad');
      const S = st(), now = Date.now(), qr = qrec(q), fr = S.forms[c.f.key] || (S.forms[c.f.key] = { lvl: 0 });
      qr.n++; qr.t = now; if (ok) qr.ok = 1; fr.seen = 1;
      if (!ok) { fr.lvl = 0; fr.at = 0; fr.miss = now; delete fr.t1; }
      res = { ok, fast, now };
      S.tries[P.code] = { at: now, v: ok && fast ? 'skip' : 'more' };   // kept if you leave before choosing
      Store.save();
      if (ok) Tone.right(); else if (b) Tone.wrong();
      const head = ok ? (fast ? 'Right.' : `Right, but it took ${secs} s.`) : (b ? 'Not quite. ' : '') + `The answer is ${q.answer}.`;
      const more = one ? 'Practise more of this' : 'Practise more';
      const btns = !ok ? `<button class="vx-btn know" data-v="more">${one ? 'Practise this' : 'Next'}</button>`
        : fast ? `<button class="vx-btn" data-v="more">${more}</button><button class="vx-btn know" data-v="skip">Skip, I know it</button>`
        : `<button class="vx-btn" data-v="skip">Skip, I know it</button><button class="vx-btn know" data-v="more">${more}</button>`;
      sheet.className = 'vx-sheet ' + (ok ? 'good' : 'bad');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${head}</b><p class="pt-work"><b>${esc(P.code)} ${esc(P.name)}</b>${ok || one ? '' : ' is on your practice list.'}</p>${ok ? '' : workHtml(q) + `<p class="pt-work">${esc(P.do)}</p>`}</div><div class="pt-pick">${btns}</div></div>`;
      sheet.hidden = false;
      sheet.querySelectorAll('[data-v]').forEach(x => x.onclick = () => decide(x.dataset.v));
      setTimeout(() => { const k = sheet.querySelector('.know'); if (k && !sheet.hidden) k.focus(); }, 30);
    }
    function decide(v) {
      if (!res) return;
      const S = st(), fr = S.forms[c.f.key];
      S.tries[P.code] = { at: res.now, v };
      if (v === 'skip' && res.fast) { if (!fr.lvl) { fr.lvl = 1; fr.at = fr.t1 = res.now; } else if (due(fr)) { fr.lvl = 2; fr.at = res.now; } }
      Store.save(); count[v === 'skip' ? 'known' : 'more']++;
      if (one) { const p = P; return v === 'more' ? leave(() => session(p, host(root))) : close(); }
      next();
    }
    function finish() {
      const L = toDo(); Tone.done();
      body.innerHTML = `<div class="vx-end"><div class="vx-big">${L.length ? L.length + ' to practise' : 'Nothing to practise'}</div>
        <p>You know ${PP.patterns.filter(p => verdict(p) === 'known').length} of ${PP.patterns.length} patterns.</p>
        ${L.length ? `<p class="vx-tough">${L.map(p => `<b>${esc(p.code)} ${esc(p.name)}</b>`).join(', ')}</p>` : ''}
        <div class="vx-row">${L.length ? `<button class="vx-btn know" data-prac>Practise ${esc(L[0].name)}</button>` : ''}<button class="vx-btn" data-close2>All patterns</button></div></div>`;
      const p = body.querySelector('[data-prac]'); if (p) p.onclick = () => leave(() => intro(L[0].code, host(root)));
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (locked || i >= list.length || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase(), n = /^[1-5]$/.test(k) ? +k - 1 : LET.indexOf(k);
      if (n >= 0) { const b = body.querySelectorAll('[data-opt]')[n]; if (b) answer(b); }
    };
    const leave = then => V.closeShell(el, key, () => { draw(root); if (then) then(); });
    const close = () => leave();
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    next();
  }

  // ------------------------------------------------------------ the page
  function page(root) {
    root.innerHTML = '<div class="plain"><div class="wrap"><h1>Maths by pattern</h1><p class="muted">Loading the patterns…</p></div></div>';
    load(err => {
      if (err || !PP) { root.querySelector('.muted').textContent = 'Could not load the maths patterns. Check your connection and reload.'; return; }
      draw(root);
    });
  }
  // A sync can redraw the page under an open session, so go back to the page that is there now.
  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  function ring(pct, cls) {
    const r = 17, c = 2 * Math.PI * r;
    return `<svg class="pt-ring ${cls}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="${r}" class="bg"/><circle cx="22" cy="22" r="${r}" class="fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}"/></svg>`;
  }
  function nextUp() {
    const list = PP.patterns.map(P => ({ P, s: status(P) }));
    return toDo()[0] || (list.find(x => x.s.cls === 'due') || list.find(x => x.s.cls === 'learn' && !verdict(x.P, x.s)) || list.find(x => !verdict(x.P, x.s)) || list[0]).P;
  }
  function draw(root) {
    root = host(root);
    const all = PP.patterns.map(P => { const s = status(P); return { P, s, v: verdict(P, s) }; });
    const known = all.filter(x => x.v === 'known').length, more = toDo().map(P => all.find(x => x.P === P)), left = untried(), gold = all.filter(x => x.s.cls === 'gold').length;
    const dueN = all.filter(x => x.s.cls === 'due').length;
    const nx = nextUp();
    const groups = [];
    all.forEach(x => { let g = groups.find(g => g.k === x.P.group); if (!g) groups.push(g = { k: x.P.group, name: x.P.groupName, items: [] }); g.items.push(x); });
    const locked = Data.D.index.filter(ix => !testDone(ix.id)).map(ix => ix.title.replace('Test ', ''));
    const tile = ({ P, s, v }) => {
      const skip = v === 'known' && !s.mastered, cls = skip ? 'done' : s.cls;
      return `<button class="pt-tile ${cls}${v ? ' v-' + v : ''}" data-go="${P.code}">${ring(skip ? 100 : s.pct, cls)}<span class="pt-code">${esc(P.code)}</span><span class="pt-name">${esc(P.name)}</span><span class="pt-lab">${skip ? '✓ Known' : v === 'more' ? 'Practise · ' + s.one + ' of ' + s.forms : (s.mastered ? '✓ ' : '') + esc(s.label)}</span></button>`;
    };
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Maths by pattern</h1>${Facts.tabs('')}${Pages.saveBar()}
      <p class="lead-in">Our maths questions fall into 68 patterns, each asked in a few set ways. Try one question from each. Skip what you know and practise the rest.</p>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${known}</b> known · <b>${more.length}</b> to practise · <b>${left.length}</b> not tried${gold ? ` · <b>${gold}</b> locked in` : ''}${dueN ? ` · <span class="due">${dueN} due for review</span>` : ''}</div>
          <div class="vx-bar"><i style="width:${(known / all.length * 100).toFixed(1)}%"></i></div></div>
        <div class="pt-acts">${left.length ? `<button class="pbtn go" data-try>Try first: ${left.length} left</button>` : ''}
        ${more.length || !left.length ? `<button class="pbtn${left.length ? '' : ' go'}" data-go="${nx.code}">Practise: ${esc(nx.code)} ${esc(nx.name)}</button>` : ''}
        ${canMix() ? '<button class="pbtn" data-mix>Mixed review</button>' : ''}</div>
      </div>
      ${more.length ? `<section class="pt-group"><h2>To practise, commonest first</h2><div class="pt-grid">${more.map(tile).join('')}</div></section>` : ''}
      ${groups.map(g => `<section class="pt-group"><h2><span>${esc(g.k)}</span>${esc(g.name)}</h2><div class="pt-grid">
        ${g.items.map(tile).join('')}
      </div></section>`).join('')}
      <p class="muted pt-note">${locked.length ? `Questions used in Test${locked.length > 1 ? 's' : ''} ${locked.join(', ')} stay hidden until you've done that test's maths, so the tests stay fresh. ` : 'Questions from all the tests are now included in their patterns. '}The rest come from our question bank, with 243 written to fill in forms that had too few.</p>
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
      const x = all.find(y => y.P.code === b.dataset.go);
      if (x.v || x.s.cls !== 'new') intro(x.P.code, root); else tryFirst([x.P], root);
    });
    const tr = root.querySelector('[data-try]'); if (tr) tr.onclick = () => tryFirst(untried(), root);
    const mx = root.querySelector('[data-mix]'); if (mx) mx.onclick = () => session(null, root, mixList());
  }

  // ------------------------------------------------------------ the pattern card
  function intro(code, root) {
    const P = PP.patterns.find(p => p.code === code);
    const V = window.Vocab;
    const el = V.shell('test', P.code + ' ' + P.name);
    const body = el.querySelector('[data-body]');
    const s = status(P), F = formsOf(P), lk = lockedCount(P);
    el.querySelector('[data-prog]').style.width = s.pct + '%';
    body.innerHTML = `<div class="pt-card">
      <div class="pt-card-code">${esc(P.code)} · ${esc(P.groupName)}</div>
      <div class="pt-card-name">${esc(P.name)}</div>
      <dl><dt>Spot it</dt><dd>${esc(P.see)}</dd><dt>Do</dt><dd>${esc(P.do)}</dd><dt>Trap</dt><dd>${esc(P.trap)}</dd></dl>
      <ol class="pt-forms">${F.map(f => { const x = fstate(f.key); return `<li class="l${x.lvl}${due(x) ? ' due' : ''}"><span class="ticks">${x.lvl >= 1 ? '✓' : '○'}${x.lvl >= 2 ? '✓' : '○'}</span>${esc(f.title)}</li>`; }).join('')}</ol>
      ${lk ? `<p class="pt-lock">${lk} more from the tests unlock after you've done those tests.</p>` : ''}
      <div class="vx-row"><button class="vx-btn know" data-start>${s.mastered && !F.some(f => due(fstate(f.key))) ? 'Practise again' : s.pct ? 'Keep going' : 'Start'}</button></div>
      <div class="fc-keys">1–5 or A–E to answer · Enter to continue · Esc to exit</div>
    </div>`;
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter') { e.preventDefault(); go(); } };
    function close() { V.closeShell(el, key, () => draw(root)); }
    function go() { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); session(P, root); }
    el.querySelector('[data-close]').onclick = close;
    body.querySelector('[data-start]').onclick = go;
    document.addEventListener('keydown', key);
  }

  // ------------------------------------------------------------ a session
  // Only our own questions keep a record; new-number ones would fill the saved data up.
  function qrec(q) { if (q.fresh) return {}; const S = st(), k = q.part + ':' + q.id; return S.qs[k] || (S.qs[k] = { n: 0 }); }
  function pickQ(f, avoid) {
    const qs = st().qs;
    // the ● question first, then ones not seen yet, then the same form with new numbers
    const unseen = f.items.filter(q => q !== avoid && !qs[q.part + ':' + q.id]);
    if (unseen.length) return unseen.find(q => q.star) || unseen[0];
    const nu = freshQ(f); if (nu) return nu;
    const right = q => (qs[q.part + ':' + q.id] || {}).ok;
    const list = f.items.filter(q => q !== avoid);
    const pool = list.length ? list : f.items;
    const fresh = pool.filter(q => !right(q));
    const star = fresh.find(q => q.star);
    if (star) return star;
    if (fresh.length) return fresh[0];
    return pool.slice().sort((a, b) => ((qs[a.part + ':' + a.id] || {}).t || 0) - ((qs[b.part + ':' + b.id] || {}).t || 0))[0];
  }
  // The question itself, shared by practice and "try first".
  function qHtml(q, head) {
    const eq = q.ref ? examQ(q.ref) : null, src = eq || q, fig = src.figure_html;
    return `<div class="pt-q">
        <div class="q-kind">${head}</div>
        ${q.img ? `<img class="pt-img" src="${esc(q.img)}" alt="Question ${esc(q.id)}">` : `<div class="pt-stem">${src.stem_html}</div>${fig ? `<div class="pt-fig">${fig}</div>` : ''}`}
        <div class="q-opts pt-opts${q.img ? ' letters' : ''}">${LET.map((L, k) => `<button class="q-opt" data-opt="${L}"><kbd>${L}</kbd>${q.img ? '' : `<span>${src.choices_html[k]}</span>`}</button>`).join('')}</div>
        <div class="pt-src">${q.ref ? esc(srcLabel(q.ref)) : q.fresh ? 'New numbers' : 'Practice question'}</div>
      </div>`;
  }
  function workHtml(q) {
    const eq = q.ref ? examQ(q.ref) : null;
    return q.work_html ? `<p class="pt-work">${q.work_html}</p>` : q.work_img ? `<img class="pt-wimg" src="${esc(q.work_img)}" alt="Working">` : eq && eq.solution_html ? `<p class="pt-work">${eq.solution_html}</p>` : '';
  }
  function session(P, root, list) {
    const V = window.Vocab, Tone = V.Tone, MIX = !!list;
    const F = MIX ? [] : formsOf(P);
    let work = MIX ? [] : F.filter(f => { const x = fstate(f.key); return x.lvl === 0 || due(x); });
    const practice = !MIX && !work.length;
    if (practice) work = F.slice();
    const el = V.shell('test', MIX ? 'Mixed review' : P.code + ' ' + P.name);
    const body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    const items = MIX ? list.map(o => ({ f: o.f, P: o.P, done: false, misses: 0, slow: 0, last: null })) : work.map(f => ({ f, P, done: false, misses: 0, slow: 0, last: null }));
    let queue = items.slice(), cur = null, q = null, locked = false, t0 = 0, timer = 0;
    let streak = 0, best = 0, clean = 0;
    const was = MIX ? false : status(P).mastered;
    const prog = () => { el.querySelector('[data-prog]').style.width = (items.filter(x => x.done).length / items.length * 100) + '%'; };

    function render() {
      prog(); sheet.hidden = true; sheet.className = 'vx-sheet'; locked = false;
      if (!queue.length) return finish();
      cur = queue.shift(); q = pickQ(cur.f, cur.last); cur.last = q;
      const left = items.filter(x => !x.done).length;
      body.innerHTML = qHtml(q, `<span>${esc(MIX ? 'Which pattern is this? Solve it.' : cur.f.title)}</span><span class="pt-meta">${left} to go${q.star ? ' · ●' : ''}${MIX ? '' : ' · <span data-clock>0 s</span>'}</span>`);
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
      t0 = performance.now(); clearInterval(timer);
      const clk = body.querySelector('[data-clock]');
      if (clk) timer = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); clk.textContent = s + ' s'; clk.classList.toggle('over', s > LIMIT); }, 250);
    }
    function pick(b) {
      if (locked) return; locked = true; clearInterval(timer);
      const secs = Math.round((performance.now() - t0) / 1000);
      const ok = b.dataset.opt === q.answer, fast = secs <= LIMIT;
      body.querySelectorAll('[data-opt]').forEach(x => { x.disabled = true; if (x.dataset.opt === q.answer) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      const S = st(), now = Date.now(), qr = qrec(q); qr.n++; qr.t = now; if (ok) qr.ok = 1;
      const fr = S.forms[cur.f.key] || (S.forms[cur.f.key] = { lvl: 0 }); fr.seen = 1;
      // How quick a right answer was, for this learner (hidden; the 72-second rule above is the visible one).
      const ms = performance.now() - t0, Sy = Study();
      if (Sy) Sy.sitting(false);   // every answer keeps the sitting going
      let quick = false;
      if (ok && fast && Sy && ms < 5 * 60e3) { quick = Sy.pace(S.pace, ms, 40000, LIMIT * 1000, 30000) === 'fast'; Sy.keep(S.pace, ms); }
      if (ok && fast) { if (quick) fr.quick = now; } else if (ok) fr.slow = now;
      // A form's first answer in a mixed review shows whether it held up.
      if (MIX && !cur.tried) { cur.tried = 1; fr.mxn = (fr.mxn || 0) + 1; if (ok && fast) { fr.mxr = (fr.mxr || 0) + 1; fr.mxat = now; } if (Sy) Sy.remember(S.ret, ok && fast); }
      let r;
      if (ok && fast) {
        r = 'right'; if (!cur.misses && !cur.slow) clean++; streak++; best = Math.max(best, streak); cur.done = true;
        if (fr.lvl === 0) { fr.lvl = 1; fr.at = fr.t1 = now; if (Sy && Sy.sitting(true).long) fr.tired = now; } // t1 and miss let two devices' progress be combined
        else if (due(fr)) { fr.lvl = 2; fr.at = now; }
        if (quick && Tone.great) Tone.great(); else Tone.right();
        if (streak % 5 === 0) setTimeout(Tone.streak, 200);
      } else if (ok) {
        r = 'slow'; cur.slow++; streak = 0;
        queue.splice(Math.min(queue.length, 2), 0, cur); Tone.almost();
      } else {
        r = 'wrong'; streak = 0; cur.misses++; fr.lvl = 0; fr.at = 0; fr.miss = now; delete fr.t1;
        queue.splice(Math.min(queue.length, 2 + Math.floor(Math.random() * 2)), 0, cur);
        Tone.wrong(); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
      }
      Store.save();
      V.setStreak(el, streak);
      const work = workHtml(q);
      const praise = quick ? ['Brilliant!', 'Superb!', 'Outstanding!', 'Nailed it!', 'Excellent!'] : ['Nice!', 'Great!', 'Correct!', 'You got it!', 'Spot on!'];
      const which = MIX ? `<p class="pt-work">Pattern: <b>${esc(cur.P.code)} ${esc(cur.P.name)}</b> · ${esc(cur.f.title)}</p>` : '';
      const head = r === 'right' ? praise[Math.floor(Math.random() * praise.length)] + (streak >= 5 && streak % 5 === 0 ? ` ${streak} in a row!` : '') + (MIX ? '' : ` <span class="pt-t">${secs} s</span>`)
        : r === 'slow' ? (MIX ? 'Right. One more like it later.' : `Right, but it took ${secs} s. One more like it, inside ${LIMIT}.`) : `Not quite. The answer is ${q.answer}.`;
      sheet.className = 'vx-sheet ' + (r === 'wrong' ? 'bad' : 'good');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${head}</b>${which}${work}</div><button class="vx-btn ${r === 'wrong' ? 'miss' : 'know'}" data-cont>Continue</button></div>`;
      sheet.hidden = false;
      sheet.querySelector('[data-cont]').onclick = render;
      prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      clearInterval(timer);
      if (MIX) {
        const held = items.filter(x => !x.misses && !x.slow).length, lost = items.filter(x => x.misses).map(x => x.P);
        Tone.done(); V.confetti(el);
        body.innerHTML = `<div class="vx-end">
          <div class="vx-big">Mixed review done</div>
          <p><b>${held} of ${items.length}</b> held up first time.${held < items.length * .8 ? ' The next mixed review will bring back more of your older patterns.' : ''}</p>
          ${lost.length ? `<p class="vx-tough">Go back over: ${[...new Set(lost)].map(P => `<b>${esc(P.code)} ${esc(P.name)}</b>`).join(', ')}</p>` : '<p>No misses at all.</p>'}
          <div class="vx-row"><button class="vx-btn know" data-again>Another mixed review</button><button class="vx-btn" data-close2>All patterns</button></div></div>`;
        body.querySelector('[data-again]').onclick = () => V.closeShell(el, key, () => { draw(root); session(null, host(root), mixList()); });
        body.querySelector('[data-close2]').onclick = close;
        return;
      }
      const s = status(P), acc = Math.round(clean / items.length * 100);
      const newly = s.mastered && !was;
      Tone.done(); V.confetti(el);
      const tough = items.filter(x => x.misses || x.slow).map(x => x.f.title);
      const nx = nextUp();
      body.innerHTML = `<div class="vx-end">
        <div class="vx-big">${s.cls === 'gold' ? `${esc(P.code)} locked in` : newly ? `${esc(P.code)} mastered!` : practice ? 'Practice done' : 'Every form right'}</div>
        <p>${s.cls === 'gold' ? 'Right again days later. This one has stuck.' : s.mastered ? `Come back in two days and get them right again to lock ${esc(P.code)} in.` : ''}</p>
        <div class="vx-stats"><div><b>${items.length}</b>forms</div><div><b>${acc}%</b>right first time</div><div><b>${best}</b>best streak</div></div>
        ${tough.length ? `<p class="vx-tough">Took a few goes: ${tough.map(t => `<b>${esc(t)}</b>`).join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row">${nx.code !== P.code ? `<button class="vx-btn know" data-next>Next: ${esc(nx.code)} ${esc(nx.name)}</button>` : ''}<button class="vx-btn" data-close2>All patterns</button></div></div>`;
      const n = body.querySelector('[data-next]'); if (n) n.onclick = () => V.closeShell(el, key, () => { draw(root); intro(nx.code, host(root)); });
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); render(); return; }
      if (locked || !cur) return;
      const k = e.key.toUpperCase(), i = /^[1-5]$/.test(k) ? +k - 1 : LET.indexOf(k);
      if (i >= 0 && i < 5) { const b = body.querySelectorAll('[data-opt]')[i]; if (b) pick(b); }
    };
    function close() { clearInterval(timer); V.closeShell(el, key, () => draw(root)); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    render();
  }

  window.Patterns = { page, _status: status, _forms: formsOf, _load: load, _ring: ring, _verdict: verdict, _tryQ: tryQ, _order: byUse };
})();
