// Word roots, practised like the word groups: a set of eight parts, two questions each.
//   1. What does the part mean? Every meaning counts as one answer, so the extra senses get learned too (in- is "not" AND "into").
//   2. Use it: a hard SSAT word built on the part, choose its closest meaning. Parts with no SSAT word ask the other way round instead.
// Two ticks per part, as everywhere else: right first time now, then again at least two days later. A miss clears the ticks.
// The parts come from data/roots.json (Peterson's and the SSATB guide's tables, every common meaning, plus a few common SSAT parts).
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const GAP = 2 * 864e5, PER = 8;
  const KINDS = [['pre', 'Prefixes', 'P'], ['root', 'Roots', 'R'], ['suf', 'Suffixes', 'S']];
  let PARTS = null, SETS = null;

  function st() { const v = Store.state.verbal || (Store.state.verbal = { words: {}, syn: {} }); if (!v.roots) v.roots = {}; return v.roots; }
  const rec = id => st()[id] || { lvl: 0 };
  const due = r => r.lvl === 1 && Date.now() - (r.at || 0) >= GAP;
  function score(id, ok) {
    const S = st(), r = S[id] || (S[id] = { lvl: 0 }), now = Date.now();
    r.seen = 1;
    if (!ok) { r.lvl = 0; r.at = 0; r.miss = now; delete r.t1; }
    else if (r.lvl === 0) { r.lvl = 1; r.at = r.t1 = now; }
    else if (due(r)) { r.lvl = 2; r.at = now; }
    Store.save();
  }
  const forms = p => p.f.replace(/\s*\(\d\)/, '');
  const label = p => forms(p) + (/\((\d)\)/.test(p.f) ? ' (' + p.f.match(/\((\d)\)/)[1] + ')' : '');
  // Each meaning is stored as "sense (example words)"; questions use the sense alone so the examples don't give it away.
  const bare = m => m.replace(/\s*\([^)]*\)/g, '');
  const meaning = p => p.m.map(bare).join('; ');
  const tokens = p => forms(p).replace(/[()]/g, ',').split(',').map(x => x.trim().replace(/^-|-$/g, '').toLowerCase()).filter(Boolean);

  function load(cb) {
    if (SETS) return cb();
    fetch('data/roots.json?v=2').then(r => r.json()).then(list => {
      PARTS = list; SETS = [];
      KINDS.forEach(([k, name, code]) => {
        const L = list.filter(p => p.k === k), order = [...L.filter(p => p.star), ...L.filter(p => !p.star)];
        for (let i = 0, n = 1; i < order.length; i += PER, n++) SETS.push({ key: code + n, kind: k, group: name, code: code + n, name: setName(order.slice(i, i + PER)), items: order.slice(i, i + PER) });
      });
      cb();
    }).catch(() => cb(true));
  }
  const setName = items => items.slice(0, 3).map(p => tokens(p)[0]).join(', ') + '…';

  function status(s) {
    const R = s.items.map(p => rec(p.id)), n = R.length, one = R.filter(r => r.lvl >= 1).length;
    const pct = Math.round(R.reduce((a, r) => a + r.lvl, 0) / (2 * n) * 100);
    let cls, lab;
    if (R.every(r => r.lvl === 2)) { cls = 'gold'; lab = 'Locked in'; }
    else if (one === n) { cls = R.some(due) ? 'due' : 'done'; lab = R.some(due) ? 'Review due' : 'Mastered'; }
    else if (R.some(r => r.seen)) { cls = 'learn'; lab = one + ' of ' + n + ' parts'; }
    else { cls = 'new'; lab = n + ' parts'; }
    return { pct, one, n, cls, label: lab, mastered: one === n };
  }
  const nextUp = () => { const L = SETS.map(s => ({ s, t: status(s) })); return (L.find(x => x.t.cls === 'due') || L.find(x => x.t.cls === 'learn') || L.find(x => !x.t.mastered) || L[0]).s; };

  // ------------------------------------------------------------ the page
  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  function page(root) {
    root.innerHTML = `<div class="plain"><div class="wrap pt"><h1>Vocabulary</h1>${Verbal.tabs('roots')}<p class="muted" data-load>Loading the word parts…</p></div></div>`;
    load(err => { if (err) { root.querySelector('[data-load]').textContent = 'Could not load the word parts. Check your connection and reload.'; return; } draw(root); });
  }
  function draw(root) {
    root = host(root);
    const all = SETS.map(s => ({ s, t: status(s) })), mastered = all.filter(x => x.t.mastered).length, dueN = all.filter(x => x.t.cls === 'due').length;
    const known = PARTS.filter(p => rec(p.id).lvl >= 1).length, nx = nextUp(), started = PARTS.some(p => rec(p.id).seen);
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Vocabulary</h1>${Verbal.tabs('roots')}${Pages.saveBar()}
      <p class="lead-in">${PARTS.length} prefixes, roots and suffixes from the SSATB guide and Peterson's, with <b>every</b> meaning. Watch the ⚠ parts: their meanings can point opposite ways (im- is "not" in improbable but "into" in import). Learn what a part means, then use it to work out a hard SSAT word. Split by parts, not syllables: peel the prefix, peel the suffix, and the root is what's left.</p>
      <div class="vb-est">${known >= 8 ? `<b>${Math.round(known / PARTS.length * 100)}%</b><span>You know ${known} of the ${PARTS.length} parts.</span>` : `<b>—</b><span>Learn ${8 - known} more part${known === 7 ? '' : 's'} to see how many you know.</span>`}</div>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${mastered}</b> of ${SETS.length} sets mastered${dueN ? ` · <span class="due">${dueN} due for review</span>` : ''}</div>
          <div class="vx-bar"><i style="width:${(mastered / SETS.length * 100).toFixed(1)}%"></i></div></div>
        <button class="pbtn go" data-go="${nx.key}">${started ? 'Continue' : 'Start'}: ${esc(nx.code)}</button>
      </div>
      ${KINDS.map(([k, name], gi) => `<section class="pt-group"><h2><span>${gi + 1}</span>${name}</h2><div class="pt-grid">
        ${all.filter(x => x.s.kind === k).map(({ s, t }) => `<button class="pt-tile ${t.cls}" data-go="${s.key}">${Patterns._ring(t.pct, t.cls)}<span class="pt-code">${esc(s.code)}</span><span class="pt-name">${esc(s.name)}</span><span class="pt-lab">${t.cls === 'done' || t.cls === 'gold' ? '✓ ' : ''}${esc(t.label)}</span></button>`).join('')}
      </div></section>`).join('')}
      <p class="muted pt-note">The first sets in each group are the parts worth most: they're in both books or build three or more SSAT words.</p>
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => intro(SETS.find(s => s.key === b.dataset.go), root));
  }

  // ------------------------------------------------------------ the set card
  function intro(s, root) {
    const V = window.Vocab, el = V.shell('test', s.code), body = el.querySelector('[data-body]'), t = status(s);
    el.querySelector('[data-prog]').style.width = t.pct + '%';
    const unseen = s.items.some(p => !rec(p.id).seen);
    const tick = r => `<span class="ticks">${r.lvl >= 1 ? '✓' : '○'}${r.lvl >= 2 ? '✓' : '○'}</span>`;
    const one = m => { const x = m.match(/^(.*?)\s*\(([^()]*)\)\s*$/); return x ? `${esc(x[1])} <span class="rt-ex">${esc(x[2])}</span>` : esc(m); };
    const senses = p => p.m.length > 1 ? p.m.map((m, i) => `<span class="rt-s"><i class="rt-n">${i + 1}</i>${one(m)}</span>`).join('') : one(p.m[0]);
    body.innerHTML = `<div class="pt-card">
      <div class="pt-card-code">${esc(s.code)} · ${esc(s.group)}</div>
      <div class="pt-card-name">${esc(s.name)}</div>
      <p class="vb-lead">${unseen ? 'Eight word parts. Learn every meaning of each: the numbers mark different meanings, and the test can use any of them.' : 'You\'ve met these. Try them before you look.'}</p>
      <ul class="vb-list${unseen ? '' : ' hid'}" data-list>${s.items.map(p => { const r = rec(p.id); return `<li class="l${r.lvl}${due(r) ? ' due' : ''}">${tick(r)}<b>${esc(label(p))}</b><span><em>${senses(p)}</em>${p.note ? `<small class="vb-root${p.opp ? ' rt-opp' : ''}">${p.opp ? '⚠ ' : ''}${esc(p.note)}</small>` : ''}${p.pos ? `<small class="vb-root">makes a ${esc(p.pos)}</small>` : ''}</span></li>`; }).join('')}</ul>
      ${unseen ? '' : '<button class="linkbtn" data-show>Show the meanings</button>'}
      <div class="vx-row"><button class="vx-btn know" data-start>${unseen ? 'Ask me' : t.mastered && t.cls !== 'due' ? 'Practise again' : 'Start'}</button></div>
      <div class="fc-keys">1–5 to answer · Enter to continue · Esc to exit</div></div>`;
    const sh = body.querySelector('[data-show]'); if (sh) sh.onclick = () => { body.querySelector('[data-list]').classList.remove('hid'); sh.remove(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter') { e.preventDefault(); go(); } };
    function close() { V.closeShell(el, key, () => draw(root)); }
    function go() { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); session(s, root); }
    el.querySelector('[data-close]').onclick = close;
    body.querySelector('[data-start]').onclick = go;
    document.addEventListener('keydown', key);
  }

  // ------------------------------------------------------------ questions
  // Wrong meanings come from parts of the same kind that share no word with the right one.
  function meaningChoices(p) {
    const words = new Set(meaning(p).toLowerCase().match(/[a-z]+/g));
    const others = shuffle(PARTS.filter(o => o.k === p.k && o.id !== p.id && !(meaning(o).toLowerCase().match(/[a-z]+/g) || []).some(w => w.length > 2 && words.has(w))));
    const out = [], seen = new Set([meaning(p)]);
    for (const o of others) { if (!seen.has(meaning(o))) { seen.add(meaning(o)); out.push(meaning(o)); } if (out.length === 4) break; }
    return shuffle([meaning(p), ...out]);
  }
  function wordChoices(w) {
    const all = Data.D.words, seen = new Set([w.s.toLowerCase(), w.w.toLowerCase()]), out = [];
    for (const o of shuffle(all.slice())) { const s = o.synonym.toLowerCase(); if (!seen.has(s) && o.word !== w.w) { seen.add(s); out.push(o.synonym); } if (out.length === 4) break; }
    return shuffle([w.s, ...out]);
  }
  function partChoices(p) {
    const mine = new Set(tokens(p)), out = [], others = shuffle(PARTS.filter(o => o.k === p.k && o.id !== p.id && !tokens(o).some(x => mine.has(x))));
    for (const o of others) { out.push(label(o)); if (out.length === 4) break; }
    return shuffle([label(p), ...out]);
  }
  // Mark the part inside the word: at the start for a prefix, the end for a suffix, anywhere for a root.
  function marked(word, p, tok) {
    const lw = word.toLowerCase(), list = [tok, ...tokens(p)].filter(Boolean);
    for (const t of list) {
      const i = p.k === 'pre' ? (lw.startsWith(t) ? 0 : -1) : p.k === 'suf' ? (lw.endsWith(t) ? lw.length - t.length : -1) : lw.indexOf(t);
      if (i >= 0) return esc(word.slice(0, i).toUpperCase()) + '<u>' + esc(word.slice(i, i + t.length).toUpperCase()) + '</u>' + esc(word.slice(i + t.length).toUpperCase());
    }
    return esc(word.toUpperCase());
  }

  // ------------------------------------------------------------ the session
  function session(s, root) {
    const V = window.Vocab, Tone = V.Tone, el = V.shell('test', s.code), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    const items = s.items.map(p => ({ p, steps: ['mean', p.w ? 'word' : 'back'], i: 0, misses: 0 }));
    const queue = items.slice();   // each part comes back for its second question a few cards later
    let cur = null, streak = 0, best = 0, locked = false;
    const was = status(s).mastered;
    const prog = () => { el.querySelector('[data-prog]').style.width = items.reduce((a, it) => a + it.i, 0) / (items.length * 2) * 100 + '%'; };

    function render() {
      prog(); sheet.hidden = true; sheet.className = 'vx-sheet'; locked = false;
      if (!queue.length) return finish();
      cur = queue.shift();
      const p = cur.p, step = cur.steps[cur.i], left = items.filter(it => it.i < 2).length;
      let kind, prompt, sub = '', ch;
      if (step === 'mean') {
        cur.ans = meaning(p); ch = meaningChoices(p);
        kind = `What does this ${p.k === 'pre' ? 'prefix' : p.k === 'suf' ? 'suffix' : 'root'} mean?`;
        prompt = esc(label(p)); sub = p.k === 'suf' ? 'every meaning is in one choice' : 'every meaning it has is in one choice';
      } else if (step === 'word') {
        cur.w = cur.w || pickOne(p.w); cur.ans = cur.w.s; ch = wordChoices(cur.w);
        kind = 'Use the part: choose the closest synonym';
        prompt = marked(cur.w.w, p, cur.w.t); sub = cur.misses ? `${esc(label(p))} = ${esc(meaning(p))}` : 'split it, add up the parts, then choose';
      } else {
        cur.sense = cur.sense || bare(pickOne(p.m)); cur.ans = label(p); ch = partChoices(p);
        kind = `Which ${p.k === 'pre' ? 'prefix' : p.k === 'suf' ? 'suffix' : 'root'} can mean this?`;
        prompt = esc(cur.sense); sub = 'one meaning of it';
      }
      body.innerHTML = `<div class="pt-q"><div class="q-kind"><span>${kind}</span><span class="pt-meta">${left} to go</span></div>
        <div class="q-prompt vb-stem${step === 'back' || step === 'mean' && prompt.length > 18 ? ' small' : ''}">${prompt}</div><div class="q-pos">${sub}</div>
        <div class="q-opts pt-opts">${ch.map((c, k) => `<button class="q-opt" data-opt="${esc(c)}"><kbd>${k + 1}</kbd><span>${esc(c)}</span></button>`).join('')}</div></div>`;
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
    }
    function pick(b) {
      if (locked) return; locked = true;
      const ok = b.dataset.opt === cur.ans, p = cur.p, step = cur.steps[cur.i];
      body.querySelectorAll('[data-opt]').forEach(x => { if (x.dataset.opt === cur.ans) { x.classList.add('good'); x.querySelector('kbd').textContent = '✓'; } });
      if (ok) { cur.i++; streak++; best = Math.max(best, streak); V.setStreak(el, streak); Tone.right(); if (streak % 5 === 0) setTimeout(Tone.streak, 200); if (cur.i < 2) queue.splice(Math.min(queue.length, 3), 0, cur); else score(p.id, !cur.misses); }
      else { b.classList.add('bad'); b.querySelector('kbd').textContent = '✕'; cur.misses++; streak = 0; V.setStreak(el, 0); Tone.wrong(); queue.splice(Math.min(queue.length, 3), 0, cur); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake'); }
      const all = p.m.length > 1 ? p.m.map((m, i) => `${i + 1}. ${esc(m)}`).join('<br>') : esc(p.m[0]);
      let line = `<b>${esc(label(p))}</b> = ${all}`;
      if (step === 'word') line = `<b>${esc(cur.w.w)}</b> = ${esc(cur.w.s)}<span class="vx-root">Parts: ${esc(cur.w.r)}</span><span class="vx-root">${esc(label(p))} = ${all}</span>`;
      if (p.opp) line += `<span class="vx-root rt-opp">⚠ ${esc(p.note)}</span>`; else if (p.note && step !== 'word') line += `<span class="vx-root">${esc(p.note)}</span>`;
      sheet.className = 'vx-sheet ' + (ok ? 'good' : 'bad');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${ok ? pickOne(['Right', 'Yes', 'Good']) : 'Not quite'}</b><p>${line}</p></div><button class="vx-btn ${ok ? 'know' : 'miss'}" data-cont>Continue</button></div>`;
      sheet.hidden = false; sheet.querySelector('[data-cont]').onclick = render; prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      cur = null;
      const clean = items.filter(it => !it.misses).length, t = status(s), nx = nextUp();
      Tone.done(); V.confetti(el);
      const tough = items.filter(it => it.misses).map(it => `<b>${esc(label(it.p))}</b> (${esc(meaning(it.p))})`);
      body.innerHTML = `<div class="vx-end">
        <div class="vx-big">${t.cls === 'gold' ? esc(s.code) + ' locked in' : t.mastered && !was ? esc(s.code) + ' mastered!' : 'All done'}</div>
        <p>${t.mastered ? 'Come back in two days and get them right again to lock them in.' : 'The parts you missed will come back next time.'}</p>
        <div class="vx-stats"><div><b>${items.length}</b>parts</div><div><b>${Math.round(clean / items.length * 100)}%</b>right first time</div><div><b>${best}</b>best streak</div></div>
        ${tough.length ? `<p class="vx-tough">Worth another look: ${tough.join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row">${nx !== s ? `<button class="vx-btn know" data-next>Next: ${esc(nx.code)}</button>` : '<button class="vx-btn know" data-next>Try again</button>'}<button class="vx-btn" data-close2>All sets</button></div></div>`;
      const n = body.querySelector('[data-next]'); if (n) n.onclick = () => V.closeShell(el, key, () => { draw(root); intro(nx, host(root)); });
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); render(); return; }
      if (locked || !cur) return;
      const i = /^[1-5]$/.test(e.key) ? +e.key - 1 : -1, b = i >= 0 && body.querySelectorAll('[data-opt]')[i]; if (b) pick(b);
    };
    function close() { V.closeShell(el, key, () => draw(root)); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    render();
  }

  window.Roots = { page, _load: load, _sets: () => SETS, _status: status, _score: score };
})();
