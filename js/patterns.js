// Maths by pattern: the 68 maths patterns, each split into the "forms" it is asked in.
// Practise one pattern at a time, Duolingo style, until every form is right.
// Mastery has two ticks, as in the printed checklist:
//   tick 1: the form answered right, in 72 seconds or less;
//   tick 2: right again at least two days later (it stuck).
// A miss takes the form back to no ticks and brings a similar question back a few turns later.
// Questions from the full tests (4, 7, 9 and 11) join a pattern only after that test's maths is done.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LET = ['A', 'B', 'C', 'D', 'E'];
  const LIMIT = 72;                      // seconds per question, as on the real test
  const GAP = 2 * 864e5;                 // two days before the second tick can be earned
  const FULL = ['T4', 'T7', 'T9', 'T11'];
  let PP = null, QBYID = null;

  // ------------------------------------------------------------ data
  function load(cb) {
    if (window.PATTERN_PRACTICE) { PP = window.PATTERN_PRACTICE; return cb(); }
    const s = document.createElement('script'); s.src = 'data/pattern-practice.js?v=1';
    s.onload = () => { PP = window.PATTERN_PRACTICE; cb(); };
    s.onerror = () => cb(new Error('load'));
    document.head.appendChild(s);
  }
  function examQ(id) {
    if (!QBYID) { QBYID = {}; Object.values(Data.D.tests).forEach(t => t.sections.forEach(s => (s.questions || []).forEach(q => { QBYID[q.id] = q; }))); }
    return QBYID[id];
  }
  const testDone = id => { try { return !!Analysis.testMarks(id).maths; } catch (e) { return false; } };
  function st() {
    const s = Store.state;
    if (!s.patterns) s.patterns = { forms: {}, qs: {} };
    return s.patterns;
  }
  // The forms of a pattern, with the full-test questions added once those tests are done.
  function formsOf(P) {
    const out = P.forms.map((f, i) => ({ key: P.code + '#' + i, title: f.title, items: f.items }));
    const open = P.part2.filter(q => FULL.includes((q.ref || '').split('-')[0]) && testDone(q.ref.split('-')[0]));
    if (open.length) out.push({ key: P.code + '#full', title: 'From your full tests', items: open, full: true });
    return out;
  }
  const lockedCount = P => P.part2.filter(q => !testDone((q.ref || '').split('-')[0])).length;
  function fstate(key) { return st().forms[key] || { lvl: 0 }; }
  const due = f => f.lvl === 1 && Date.now() - (f.at || 0) >= GAP;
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
    return (list.find(x => x.s.cls === 'due') || list.find(x => x.s.cls === 'learn') || list.find(x => !x.s.mastered) || list[0]).P;
  }
  function draw(root) {
    root = host(root);
    const all = PP.patterns.map(P => ({ P, s: status(P) }));
    const mastered = all.filter(x => x.s.mastered).length, gold = all.filter(x => x.s.cls === 'gold').length;
    const dueN = all.filter(x => x.s.cls === 'due').length;
    const nx = nextUp();
    const groups = [];
    all.forEach(x => { let g = groups.find(g => g.k === x.P.group); if (!g) groups.push(g = { k: x.P.group, name: x.P.groupName, items: [] }); g.items.push(x); });
    const locked = FULL.filter(t => !testDone(t));
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Maths by pattern</h1>${Pages.saveBar()}
      <p class="lead-in">The 600 maths questions in our 12 tests fall into 68 patterns, each asked in a few set ways. Pick a pattern and keep going until each way of asking it is right, in ${LIMIT} seconds or less. Get it right again two days later and it's locked in.</p>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${mastered}</b> of ${all.length} patterns mastered${gold ? ` · <b>${gold}</b> locked in` : ''}${dueN ? ` · <span class="due">${dueN} due for review</span>` : ''}</div>
          <div class="vx-bar"><i style="width:${(mastered / all.length * 100).toFixed(1)}%"></i></div></div>
        <button class="pbtn go" data-go="${nx.code}">${mastered || all.some(x => x.s.cls === 'learn') ? 'Continue' : 'Start'}: ${esc(nx.code)} ${esc(nx.name)}</button>
      </div>
      ${groups.map(g => `<section class="pt-group"><h2><span>${esc(g.k)}</span>${esc(g.name)}</h2><div class="pt-grid">
        ${g.items.map(({ P, s }) => `<button class="pt-tile ${s.cls}" data-go="${P.code}">${ring(s.pct, s.cls)}<span class="pt-code">${esc(P.code)}</span><span class="pt-name">${esc(P.name)}</span><span class="pt-lab">${s.cls === 'done' || s.cls === 'gold' ? '✓ ' : ''}${esc(s.label)}</span></button>`).join('')}
      </div></section>`).join('')}
      <p class="muted pt-note">${locked.length ? `Questions from Tests ${locked.map(t => t.slice(1)).join(', ')} stay hidden until you've done that test's maths, so the full tests stay fresh. ` : 'Questions from your full tests are included in their patterns. '}About 400 questions come from the other eight tests, and 243 were written to fill in forms that had too few.</p>
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => intro(b.dataset.go, root));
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
      ${lk ? `<p class="pt-lock">${lk} more from your full tests unlock after you've done those tests.</p>` : ''}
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
  function pickQ(f, avoid) {
    const qs = st().qs;
    const right = q => (qs[q.part + ':' + q.id] || {}).ok;
    // the ● question first, then ones not yet got right, then the least recently seen
    const list = f.items.filter(q => q !== avoid);
    const pool = list.length ? list : f.items;
    const fresh = pool.filter(q => !right(q));
    const star = fresh.find(q => q.star);
    if (star) return star;
    if (fresh.length) return fresh[0];
    return pool.slice().sort((a, b) => ((qs[a.part + ':' + a.id] || {}).t || 0) - ((qs[b.part + ':' + b.id] || {}).t || 0))[0];
  }
  function session(P, root) {
    const V = window.Vocab, Tone = V.Tone;
    const F = formsOf(P);
    let work = F.filter(f => { const x = fstate(f.key); return x.lvl === 0 || due(x); });
    const practice = !work.length;
    if (practice) work = F.slice();
    const el = V.shell('test', P.code + ' ' + P.name);
    const body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    const items = work.map(f => ({ f, done: false, misses: 0, slow: 0, last: null }));
    let queue = items.slice(), cur = null, q = null, locked = false, t0 = 0, timer = 0;
    let streak = 0, best = 0, clean = 0;
    const was = status(P).mastered;
    const prog = () => { el.querySelector('[data-prog]').style.width = (items.filter(x => x.done).length / items.length * 100) + '%'; };

    function render() {
      prog(); sheet.hidden = true; sheet.className = 'vx-sheet'; locked = false;
      if (!queue.length) return finish();
      cur = queue.shift(); q = pickQ(cur.f, cur.last); cur.last = q;
      const eq = q.ref ? examQ(q.ref) : null;
      const stem = eq ? eq.stem_html : q.stem_html, choices = eq ? eq.choices_html : q.choices_html, fig = eq && eq.figure_html;
      const left = items.filter(x => !x.done).length;
      body.innerHTML = `<div class="pt-q">
        <div class="q-kind"><span>${esc(cur.f.title)}</span><span class="pt-meta">${left} to go${q.star ? ' · ●' : ''} · <span data-clock>0 s</span></span></div>
        ${q.img ? `<img class="pt-img" src="${esc(q.img)}" alt="Question ${esc(q.id)}">` : `<div class="pt-stem">${stem}</div>${fig ? `<div class="pt-fig">${fig}</div>` : ''}`}
        <div class="q-opts pt-opts${q.img ? ' letters' : ''}">${LET.map((L, k) => `<button class="q-opt" data-opt="${L}"><kbd>${L}</kbd>${q.img ? '' : `<span>${choices[k]}</span>`}</button>`).join('')}</div>
        <div class="pt-src">${q.ref ? 'From ' + esc(q.ref.replace(/^T(\d+)-Q(\d)-(\d+)$/, 'Test $1, Maths $2, question $3')) : 'Practice question'}</div>
      </div>`;
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
      t0 = performance.now(); clearInterval(timer);
      const clk = body.querySelector('[data-clock]');
      timer = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); clk.textContent = s + ' s'; clk.classList.toggle('over', s > LIMIT); }, 250);
    }
    function pick(b) {
      if (locked) return; locked = true; clearInterval(timer);
      const secs = Math.round((performance.now() - t0) / 1000);
      const ok = b.dataset.opt === q.answer, fast = secs <= LIMIT;
      body.querySelectorAll('[data-opt]').forEach(x => { x.disabled = true; if (x.dataset.opt === q.answer) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      const S = st(), now = Date.now(), qk = q.part + ':' + q.id;
      const qr = S.qs[qk] || (S.qs[qk] = { n: 0 }); qr.n++; qr.t = now; if (ok) qr.ok = 1;
      const fr = S.forms[cur.f.key] || (S.forms[cur.f.key] = { lvl: 0 }); fr.seen = 1;
      let r;
      if (ok && fast) {
        r = 'right'; if (!cur.misses && !cur.slow) clean++; streak++; best = Math.max(best, streak); cur.done = true;
        if (fr.lvl === 0) { fr.lvl = 1; fr.at = fr.t1 = now; } // t1 and miss let two devices' progress be combined
        else if (due(fr)) { fr.lvl = 2; fr.at = now; }
        Tone.right(); if (streak % 5 === 0) setTimeout(Tone.streak, 200);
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
      const eq = q.ref ? examQ(q.ref) : null;
      const work = q.work_html ? `<p class="pt-work">${q.work_html}</p>` : q.work_img ? `<img class="pt-wimg" src="${esc(q.work_img)}" alt="Working">` : eq && eq.solution_html ? `<p class="pt-work">${eq.solution_html}</p>` : '';
      const praise = ['Nice!', 'Great!', 'Correct!', 'You got it!', 'Spot on!'];
      const head = r === 'right' ? praise[Math.floor(Math.random() * praise.length)] + (streak >= 5 && streak % 5 === 0 ? ` ${streak} in a row!` : '') + ` <span class="pt-t">${secs} s</span>`
        : r === 'slow' ? `Right, but it took ${secs} s. One more like it, inside ${LIMIT}.` : `Not quite. The answer is ${q.answer}.`;
      sheet.className = 'vx-sheet ' + (r === 'wrong' ? 'bad' : 'good');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${head}</b>${work}</div><button class="vx-btn ${r === 'wrong' ? 'miss' : 'know'}" data-cont>Continue</button></div>`;
      sheet.hidden = false;
      sheet.querySelector('[data-cont]').onclick = render;
      prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      clearInterval(timer);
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

  window.Patterns = { page, _status: status, _forms: formsOf, _load: load, _ring: ring };
})();
