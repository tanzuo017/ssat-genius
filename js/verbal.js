// Vocabulary and synonyms, practised like the maths patterns: one small set at a time until it's mastered.
//   Words:    70 groups of 8 words that share a meaning. See all eight, then choose each synonym and type each word.
//             After every three contrasting groups, a checkpoint mixes them with every earlier group: which group, and test-style questions.
//   Synonyms: 396 test-style questions (5 choices), in sets of 11 that get harder from test to test.
// Two ticks each, as in maths: right now, then right again at least two days later. A miss clears the ticks.
// Synonyms from the full tests (4, 7, 9 and 11) open only after that test's verbal is done.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const LET = ['A', 'B', 'C', 'D', 'E'];
  const LIMIT = 30;                      // seconds per synonym: 60 verbal questions in 30 minutes
  const GAP = 2 * 864e5;
  const FULL = ['T4', 'T7', 'T9', 'T11'];
  const PER_SET = 11;

  // ------------------------------------------------------------ progress
  // { words: { word: rec }, syn: { questionId: rec }, cps: { checkpoint: rec } }, rec = { lvl, at, t1, miss, seen, first } (see mergeForm in cloud.js)
  function st() { const s = Store.state; if (!s.verbal) s.verbal = { words: {}, syn: {} }; if (!s.verbal.cps) s.verbal.cps = {}; return s.verbal; }
  const due = r => r.lvl === 1 && Date.now() - (r.at || 0) >= GAP;
  const rec = (kind, id) => (st()[kind][id]) || { lvl: 0 };
  function score(kind, id, ok) {
    const S = st()[kind], r = S[id] || (S[id] = { lvl: 0 }), now = Date.now();
    r.seen = 1;
    if (!ok) { r.lvl = 0; r.at = 0; r.miss = now; delete r.t1; }
    else if (r.lvl === 0) { r.lvl = 1; r.at = r.t1 = now; }
    else if (due(r)) { r.lvl = 2; r.at = now; }
    Store.save();
  }

  // ------------------------------------------------------------ sets
  // Each unit sets groups against each other (often opposites), in the order of the ten word lists.
  const UNITS = [
    ['praise', 'criticize', 'reduce'], ['flexible', 'stubborn', 'speech'], ['kind', 'cruel', 'quiet'], ['brave', 'fearful', 'social rank'],
    ['hardworking', 'lazy', 'talkative'], ['honest', 'deceive', 'increase'], ['clever', 'foolish', 'end'], ['happy', 'sad', 'large'],
    ['better or worse', 'hinder', 'begin'], ['calm', 'anger', 'building and breaking'], ['clear', 'confusing', 'small'], ['help', 'harm', 'hide'],
    ['thrifty', 'greedy', 'places'], ['wealthy', 'poor', 'feelings'], ['humble', 'proud', 'temporary'], ['lasting', 'conflict', 'ideas'],
    ['experts', 'order', 'amounts'], ['reveal', 'hate', 'beginner'], ['careful', 'careless', 'common'], ['agree', 'disagree', 'think'],
    ['beauty', 'boring', 'rare', 'people'], ['strong', 'weak', 'change'], ['qualities', 'harmful', 'movement']
  ];
  const PASS = .8;                       // a checkpoint needs 80% right first time
  let wordSets = null, path = null, synSets = null;
  function words() {
    if (wordSets) return wordSets;
    const by = new Map();
    Data.D.words.forEach(w => { if (!by.has(w.family)) by.set(w.family, { kind: 'words', name: cap(w.family), group: 'List ' + w.list, items: [] }); by.get(w.family).items.push({ id: w.word.toLowerCase(), w }); });
    path = []; wordSets = [];
    UNITS.forEach((fams, u) => {
      const n = u + 1, groups = fams.map((f, i) => Object.assign(by.get(f), { family: f, unit: n, code: n + '.' + (i + 1), key: 'w' + n + '-' + (i + 1) }));
      const title = groups.map((g, i) => i ? g.name.charAt(0).toLowerCase() + g.name.slice(1) : g.name).join(', ');
      groups.forEach(g => { g.group = title; g.mates = groups.filter(x => x !== g); });
      wordSets.push(...groups);
      path.push(...groups, { kind: 'cps', unit: n, group: title, groups, code: 'Checkpoint', name: n === 1 ? 'Mix of all three' : 'Mix of everything so far', key: 'c' + n, items: [{ id: fams[0] }] });
    });
    return wordSets;
  }
  const wordPath = () => { words(); return path; };
  function load(cb) {
    const ready = () => {
      const by = {};
      window.VERBAL_PRACTICE.synonyms.forEach(q => { const t = q.id.split('-')[0]; (by[t] = by[t] || []).push({ id: q.id, q }); });
      synSets = [];
      Object.keys(by).forEach(t => { for (let i = 0; i < by[t].length; i += PER_SET) synSets.push({ kind: 'syn', test: t, group: 'Test ' + t.slice(1), items: by[t].slice(i, i + PER_SET) }); });
      synSets.forEach((s, i) => { s.key = 's' + (i + 1); s.code = 'Set ' + (i + 1); s.name = s.items.slice(0, 2).map(x => cap(x.q.w)).join(', ') + '…'; });
      cb();
    };
    if (synSets) return cb();
    if (window.VERBAL_PRACTICE) return ready();
    const s = document.createElement('script'); s.src = 'data/verbal-practice.js?v=1';
    s.onload = ready; s.onerror = () => cb(new Error('load'));
    document.head.appendChild(s);
  }
  const verbalDone = t => { try { return !!Analysis.testMarks(t).verbal; } catch (e) { return false; } };
  const learned = g => g.items.every(x => rec('words', x.id).lvl >= 1);
  const locked = s => s.kind === 'cps' ? !rec('cps', s.items[0].id).lvl && !s.groups.every(learned) : s.kind === 'syn' && FULL.includes(s.test) && !verbalDone(s.test);
  function status(s) {
    const R = s.items.map(x => rec(s.kind, x.id)), n = R.length;
    const pct = Math.round(R.reduce((a, r) => a + r.lvl, 0) / (2 * n) * 100), one = R.filter(r => r.lvl >= 1).length;
    const what = s.kind === 'words' ? 'words' : 'questions';
    let cls, label;
    if (locked(s)) { cls = 'new shut'; label = s.kind === 'cps' ? 'Learn the groups first' : 'After Test ' + s.test.slice(1); }
    else if (R.every(r => r.lvl === 2)) { cls = 'gold'; label = 'Locked in'; }
    else if (one === n) { cls = R.some(due) ? 'due' : 'done'; label = R.some(due) ? 'Review due' : s.kind === 'cps' ? 'Passed' : 'Mastered'; }
    else if (s.kind === 'cps') { cls = 'learn ready'; label = R[0].seen ? 'Try again' : 'Ready'; }
    else if (R.some(r => r.seen)) { cls = 'learn'; label = one + ' of ' + n + ' ' + what; }
    else { cls = 'new'; label = n + ' ' + what; }
    return { pct, one, n, cls, label, mastered: one === n && !locked(s) };
  }
  function nextUp(sets) {
    const L = sets.filter(s => !locked(s)).map(s => ({ s, t: status(s) }));
    return (L.find(x => x.t.cls === 'due') || L.find(x => x.t.cls === 'learn') || L.find(x => !x.t.mastered) || L[0]).s;
  }

  // ------------------------------------------------------------ estimates
  // Words: how many of the list you would know today. Locked in counts fully, learned a little less,
  // learned but due for review less again, missed a little, never met not at all.
  function wordEstimate() {
    let n = 0, learned = 0;
    words().forEach(s => s.items.forEach(x => { const r = rec('words', x.id); if (r.lvl) learned++; n += r.lvl === 2 ? 1 : r.lvl === 1 ? (due(r) ? .7 : .85) : r.seen ? .25 : 0; }));
    const total = words().length * 8;
    return { learned, total, known: Math.round(n), pct: Math.round(n / total * 100) };
  }
  // Synonyms: how often the first try at a new question is right, which is what the test asks.
  function synEstimate() {
    const R = Object.values(st().syn).filter(r => r.first != null);
    const right = R.filter(r => r.first).length;
    return { tried: R.length, pct: R.length ? Math.round(right / R.length * 100) : 0, of30: R.length ? Math.round(right / R.length * 30) : 0 };
  }

  // ------------------------------------------------------------ the pages
  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  const tabs = on => `<div class="seg vb-tabs noprint">${[['', 'Learn words'], ['synonyms', 'Synonyms'], ['cards', 'Flashcards']].map(([k, l]) => `<a href="#words${k ? '/' + k : ''}" class="${on === k ? 'on' : ''}"${on === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div>`;
  function page(root, tab) {
    if (tab === 'synonyms') {
      root.innerHTML = `<div class="plain"><div class="wrap pt"><h1>Vocabulary</h1>${tabs('synonyms')}<p class="muted" data-load>Loading the questions…</p></div></div>`;
      load(err => { if (err) { root.querySelector('[data-load]').textContent = 'Could not load the synonym questions. Check your connection and reload.'; return; } draw(root, 'syn'); });
    } else draw(root, 'words');
  }
  const label = s => s.kind === 'cps' ? 'Checkpoint ' + s.unit : s.kind === 'words' ? s.name : s.code;
  function draw(root, kind) {
    if (kind === 'cps') kind = 'words';
    root = host(root);
    const W = kind === 'words', sets = W ? wordPath() : synSets;
    const all = sets.map(s => ({ s, t: status(s) }));
    const G = all.filter(x => x.s.kind !== 'cps'), C = all.filter(x => x.s.kind === 'cps'), passed = C.filter(x => x.t.mastered).length;
    const mastered = G.filter(x => x.t.mastered).length, gold = G.filter(x => x.t.cls === 'gold').length, dueN = all.filter(x => x.t.cls === 'due').length;
    const nx = nextUp(sets), started = mastered || all.some(x => x.t.cls === 'learn');
    const groups = [];
    all.forEach(x => { let g = groups.find(g => g.k === x.s.group); if (!g) groups.push(g = { k: x.s.group, n: x.s.unit || x.s.test.slice(1), items: [] }); g.items.push(x); });
    let est = '';
    if (W) { const e = wordEstimate(); est = e.learned >= 8 ? `<b>${e.pct}%</b><span>Estimated mastery. You'd know about ${e.known} of the ${e.total} words today.</span>` : `<b>—</b><span>Learn ${8 - e.learned} more word${e.learned === 7 ? '' : 's'} to see your estimated mastery.</span>`; }
    else { const e = synEstimate(); est = e.tried >= 20 ? `<b>${e.pct}%</b><span>Right first time on new questions. That's about ${e.of30} of the 30 synonyms on a test (estimated).</span>` : `<b>—</b><span>Try ${20 - e.tried} more question${e.tried === 19 ? '' : 's'} to see your estimated mark out of 30.</span>`; }
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Vocabulary</h1>${tabs(W ? '' : 'synonyms')}${Pages.saveBar()}
      <p class="lead-in">${W ? '560 words in 70 groups, eight words with a shared meaning in each. See the group first, then answer on it. After every three groups, a checkpoint mixes them with everything before, SSAT style. Get it all right again two days later and it\'s locked in.'
        : `Synonym questions the way the test asks them: one word, five choices. Answer each one right in ${LIMIT} seconds or less, then again two days later to lock it in.`}</p>
      <div class="vb-est">${est}</div>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${mastered}</b> of ${G.length} ${W ? 'groups' : 'sets'} mastered${W ? ` · <b>${passed}</b> of ${C.length} checkpoints passed` : ''}${gold ? ` · <b>${gold}</b> locked in` : ''}${dueN ? ` · <span class="due">${dueN} due for review</span>` : ''}</div>
          <div class="vx-bar"><i style="width:${((mastered + passed) / all.length * 100).toFixed(1)}%"></i></div></div>
        <button class="pbtn go" data-go="${nx.key}">${started ? 'Continue' : 'Start'}: ${esc(label(nx))}</button>
      </div>
      ${groups.map(g => `<section class="pt-group"><h2><span>${esc(g.n)}</span>${esc(g.k)}</h2><div class="pt-grid">
        ${g.items.map(({ s, t }) => `<button class="pt-tile ${t.cls}${s.kind === 'cps' ? ' cp' : ''}" data-go="${s.key}"${locked(s) ? ' disabled' : ''}>${Patterns._ring(t.pct, t.cls)}<span class="pt-code">${esc(s.code)}</span><span class="pt-name">${esc(s.name)}</span><span class="pt-lab">${t.cls === 'done' || t.cls === 'gold' ? '✓ ' : ''}${esc(t.label)}</span></button>`).join('')}
      </div></section>`).join('')}
      ${W ? '' : '<p class="muted pt-note">Questions for Tests 4, 7, 9 and 11 stay shut until you\'ve done that test\'s verbal section, so the full tests stay fresh. The wrong answers here differ from the ones in the tests.</p>'}
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => intro(sets.find(s => s.key === b.dataset.go), root));
  }

  // ------------------------------------------------------------ the set card
  function intro(s, root) {
    const V = window.Vocab, W = s.kind === 'words', CP = s.kind === 'cps', t = status(s);
    const el = V.shell('test', label(s)), body = el.querySelector('[data-body]');
    el.querySelector('[data-prog]').style.width = t.pct + '%';
    const unseen = W && s.items.some(x => !rec('words', x.id).seen);
    const tick = r => `<span class="ticks">${r.lvl >= 1 ? '✓' : '○'}${r.lvl >= 2 ? '✓' : '○'}</span>`;
    const li = (r, html) => `<li class="l${r.lvl}${due(r) ? ' due' : ''}">${tick(r)}${html}</li>`;
    let mid;
    // A group opens with all eight words on show. Once they've been met the meanings are covered, so going back is a real test.
    if (W) mid = `<p class="vb-lead">${unseen ? 'Eight words that share a meaning. Read them through, then answer on them.' : 'You\'ve met these. Try them before you look.'}</p>
      <ul class="vb-list${unseen ? '' : ' hid'}" data-list>${s.items.map(x => li(rec('words', x.id), `<b>${esc(x.w.word)}</b><span><em>${esc(x.w.synonym)}</em>${esc(x.w.meaning)}</span>`)).join('')}</ul>${unseen ? '' : '<button class="linkbtn" data-show>Show the meanings</button>'}`;
    else if (CP) mid = `<p class="vb-lead">${earlier(s).length ? `These groups, mixed with words from ${earlier(s).length === 1 ? 'the earlier group' : `all ${earlier(s).length} earlier groups`} you\'ve met.` : 'Can you tell these groups apart?'} Quick sorts first, then SSAT-style questions. Get ${Math.round(PASS * 100)}% right first time to pass.</p>
      <ul class="pt-forms">${s.groups.map(g => `<li class="${learned(g) ? 'l1' : ''}"><span class="ticks">${learned(g) ? '✓' : '○'}</span>${esc(g.name)}</li>`).join('')}</ul>`;
    // A synonym set shows its words only once they've been met, so the first try stays a real one.
    else mid = `<dl><dt>First</dt><dd>Think of your own word for it before you read the choices.</dd><dt>Then</dt><dd>Pick the choice closest to your word.</dd><dt>Traps</dt><dd>A word that only looks similar, a word from the same topic, or the opposite.</dd></dl>
      <ol class="pt-forms two">${s.items.map(x => { const r = rec('syn', x.id); return li(r, r.seen ? esc(x.q.w) : '<i>new</i>'); }).join('')}</ol>`;
    body.innerHTML = `<div class="pt-card">
      <div class="pt-card-code">${esc(CP ? 'Unit ' + s.unit : s.code)} · ${esc(s.group)}</div>
      <div class="pt-card-name">${esc(W ? s.name : CP ? 'Checkpoint ' + s.unit : s.items.length + ' synonyms')}</div>
      ${mid}
      <div class="vx-row"><button class="vx-btn know" data-start>${unseen ? 'Ask me' : CP ? 'Start' : t.mastered && t.cls !== 'due' ? 'Practise again' : t.pct ? 'Keep going' : 'Start'}</button></div>
      <div class="fc-keys">${W ? '1–4' : CP ? 'Number keys' : '1–5 or A–E'} to answer · Enter to continue · Esc to exit</div></div>`;
    const sh = body.querySelector('[data-show]'); if (sh) sh.onclick = () => { body.querySelector('[data-list]').classList.remove('hid'); sh.remove(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter') { e.preventDefault(); go(); } };
    function close() { V.closeShell(el, key, () => draw(root, s.kind)); }
    function go() { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); if (CP) load(() => session(s, root)); else session(s, root); }
    el.querySelector('[data-close]').onclick = close;
    body.querySelector('[data-start]').onclick = go;
    document.addEventListener('keydown', key);
  }

  // Families too close in meaning to be fair wrong answers for each other.
  const NEAR = [
    ['criticize', 'anger', 'hate', 'disagree', 'conflict', 'cruel', 'harm', 'harmful', 'feelings', 'order', 'people', 'deceive'],
    ['kind', 'help', 'happy', 'calm', 'praise', 'agree', 'feelings', 'qualities', 'better or worse', 'people', 'ideas', 'order'],
    ['quiet', 'calm', 'humble', 'fearful', 'careful', 'people', 'thrifty'],
    ['large', 'increase', 'strong', 'wealthy', 'amounts', 'common', 'better or worse', 'beauty', 'qualities'],
    ['small', 'reduce', 'weak', 'poor', 'end', 'temporary', 'amounts', 'rare', 'calm'],
    ['clever', 'experts', 'careful', 'think', 'ideas', 'clear', 'honest', 'reveal', 'qualities', 'hardworking'],
    ['foolish', 'careless', 'beginner', 'lazy', 'weak', 'boring', 'qualities', 'feelings'],
    ['deceive', 'hide', 'confusing', 'ideas', 'people', 'speech', 'careful'],
    ['stubborn', 'brave', 'proud', 'hardworking', 'strong', 'lasting', 'qualities', 'feelings'],
    ['begin', 'beginner', 'change', 'movement', 'increase', 'building and breaking', 'places'],
    ['change', 'better or worse', 'building and breaking', 'harm', 'reduce', 'harmful', 'flexible'],
    ['greedy', 'thrifty', 'poor', 'wealthy', 'cruel'], ['sad', 'feelings', 'fearful', 'boring', 'order'],
    ['people', 'social rank', 'experts', 'beginner', 'wealthy', 'proud'], ['speech', 'talkative', 'criticize', 'praise', 'clear'],
    ['end', 'change', 'disagree', 'hate', 'hide', 'reduce'], ['boring', 'common', 'foolish'], ['boring', 'lasting'], ['harmful', 'strong'],
    ['hide', 'reduce', 'hinder'], ['reveal', 'praise'], ['confusing', 'foolish'], ['temporary', 'change'], ['help', 'reduce'], ['lazy', 'quiet', 'calm', 'boring'],
    ['hinder', 'end', 'harm', 'stubborn', 'conflict', 'reduce', 'disagree', 'building and breaking', 'weak'], ['places', 'order', 'large', 'building and breaking']
  ];
  const near = (a, b) => a === b || NEAR.some(g => g.includes(a) && g.includes(b));
  // Wrong answers of the same kind of word, taken from the groups in `from` first.
  function wrongs(w, field, n, from) {
    const out = [], seen = new Set([w[field].toLowerCase(), w.word.toLowerCase(), w.synonym.toLowerCase()]), all = Data.D.words, mate = o => from && from.includes(o.family);
    for (const o of shuffle(all.filter(mate)).concat(shuffle(all.filter(o => !mate(o))))) {
      const v = o[field].toLowerCase();
      // groups in the same unit are there because they contrast
      if (o.part_of_speech !== w.part_of_speech || o.family === w.family || (!mate(o) && near(o.family, w.family)) || seen.has(v)) continue;
      seen.add(v); out.push(o[field]); if (out.length === (n || 3)) break;
    }
    return out;
  }
  // Groups from earlier units that have been met.
  const earlier = s => words().filter(g => g.unit < s.unit && g.items.some(x => rec('words', x.id).seen));
  // A checkpoint: words from its own groups plus a spread from every earlier one, first to sort, then as five-choice test questions.
  const OLD = 10;                        // how many of the questions come from earlier groups
  function mix(s) {
    const sort = [], ask = [], old = earlier(s), pool = [...s.groups, ...old];
    const apart = g => pool.filter(o => o !== g && (g.mates.includes(o) || !near(o.family, g.family)));
    const real = x => ((window.VERBAL_PRACTICE || {}).synonyms || []).find(q => q.w === x.id && !(FULL.includes(q.id.split('-')[0]) && !verbalDone(q.id.split('-')[0])));
    const addSort = (x, g) => {
      const o = apart(g), m = shuffle(o.filter(k => g.mates.includes(k))), rest = shuffle(o.filter(k => !g.mates.includes(k)));
      sort.push({ x: { id: x.id, w: x.w, g, o: shuffle([g, ...shuffle([...m.slice(0, rest.length ? 2 : 3), ...rest]).slice(0, 3)]) }, steps: ['sort'] });
    };
    const addAsk = (x, g) => {
      const q = real(x), c = q ? q.c : shuffle([x.w.synonym, ...wrongs(x.w, 'synonym', 4, apart(g).map(o => o.family))]);
      ask.push({ x: { id: x.id, w: x.w, g, c, a: q ? q.c[LET.indexOf(q.a)] : x.w.synonym, m: x.w.meaning }, steps: ['ssat'] });
    };
    const n = old.length ? 2 : 3;
    s.groups.forEach(g => { const it = shuffle(g.items.slice()); it.slice(0, n).forEach(x => addSort(x, g)); it.slice(n, 2 * n).forEach(x => addAsk(x, g)); });
    // Earlier words: lost or due ones first, then the ones not asked for longest, spread over as many groups as possible.
    const rank = x => { const k = rec('words', x.id); return k.lvl === 0 || due(k) ? 0 : k.at || 1; };
    const lines = shuffle(old.slice()).map(g => ({ g, it: shuffle(g.items.filter(x => rec('words', x.id).seen)).sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => rank(a.it[0]) - rank(b.it[0]));
    const picks = [];
    for (let k = 0; picks.length < OLD && lines.some(l => l.it[k]); k++) lines.forEach(l => { if (l.it[k] && picks.length < OLD) picks.push([l.it[k], l.g]); });
    picks.forEach(([x, g], k) => (k % 2 ? addSort : addAsk)(x, g));
    return [...shuffle(sort), ...shuffle(ask)].map(o => Object.assign(o, { i: 0, misses: 0, slow: 0 }));
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const alike = (a, b) => lev(a, b) <= 3 && Math.min(a.length, b.length) >= 5 || (a.length > 4 && b.length > 4 && a.slice(0, 4) === b.slice(0, 4));

  // ------------------------------------------------------------ a session
  function session(s, root) {
    const V = window.Vocab, Tone = V.Tone, W = s.kind === 'words', CP = s.kind === 'cps';
    const el = V.shell('test', label(s)), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    let work = s.items.filter(x => { const r = rec(s.kind, x.id); return r.lvl === 0 || due(r); });
    const practice = !CP && !work.length;
    if (practice) work = s.items.slice();
    // Learning a word: pick, then type. A review: pick only.
    const items = CP ? mix(s) : (W ? shuffle(work.slice()) : work).map(x => { const r = rec(s.kind, x.id); return { x, steps: !W || practice || due(r) ? ['pick'] : ['pick', 'type'], i: 0, misses: 0, slow: 0 }; });
    const total = items.reduce((a, it) => a + it.steps.length, 0);
    let queue = items.slice(), cur = null, locked2 = false, t0 = 0, timer = 0, streak = 0, best = 0, clean = 0;
    const was = status(s).mastered;
    const prog = () => { el.querySelector('[data-prog]').style.width = items.reduce((a, it) => a + it.i, 0) / total * 100 + '%'; };
    const later = k => queue.splice(Math.min(queue.length, k), 0, cur);

    function render() {
      clearInterval(timer); prog(); sheet.hidden = true; sheet.className = 'vx-sheet'; locked2 = false;
      if (!queue.length) return finish();
      cur = queue.shift();
      const w = cur.x.w, step = cur.steps[cur.i];
      const left = items.filter(it => it.i < it.steps.length).length;
      if (step === 'sort') {
        cur.ans = cur.x.g.name;
        body.innerHTML = `<div class="q-kind">Which group does it belong to?</div><div class="q-prompt">${esc(w.word.toUpperCase())}</div><div class="q-pos">${esc(w.part_of_speech)}</div>
          <div class="q-opts">${cur.x.o.map((g, k) => `<button class="q-opt" data-opt="${esc(g.name)}"><kbd>${k + 1}</kbd>${esc(g.name)}</button>`).join('')}</div>`;
      } else if (step === 'ssat') {
        cur.ans = cur.x.a;
        const ch = cur.misses ? shuffle(cur.x.c.slice()) : cur.x.c;
        body.innerHTML = `<div class="pt-q"><div class="q-kind"><span>Choose the closest synonym</span><span class="pt-meta">${left} to go</span></div>
          <div class="q-prompt vb-stem">${esc(w.word.toUpperCase())}</div>
          <div class="q-opts pt-opts">${ch.map((c, k) => `<button class="q-opt" data-opt="${esc(c)}"><kbd>${LET[k]}</kbd><span>${esc(c)}</span></button>`).join('')}</div></div>`;
      } else if (step === 'type') {
        cur.ans = w.word;
        body.innerHTML = `<div class="q-kind">Type the word</div><div class="q-prompt small">${esc(w.meaning)}</div>
          <div class="q-pos">${esc(w.part_of_speech)} · synonym: ${esc(w.synonym)} · ${w.word.length} letters, starts with “${esc(w.word[0])}”</div>
          <form class="q-type" data-form><input data-in aria-label="The word" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer"><button class="vx-btn know" type="submit">Check</button></form>
          <button class="q-skip" data-skip>I don't know</button>`;
        const inp = body.querySelector('[data-in]'); setTimeout(() => inp.focus(), 60);
        body.querySelector('[data-form]').onsubmit = e => { e.preventDefault(); if (inp.value.trim()) typed(inp.value); };
        body.querySelector('[data-skip]').onclick = () => typed('');
      } else if (W) {
        const back = cur.misses % 2 === 1;   // after a miss, ask it the other way round
        cur.ans = back ? w.word : w.synonym;
        const ch = shuffle([cur.ans, ...wrongs(w, back ? 'word' : 'synonym', 3, s.mates.filter(g => !practice && learned(g)).map(g => g.family))]);
        body.innerHTML = `<div class="q-kind">${back ? 'Which word means this?' : 'Choose the closest synonym'}</div><div class="q-prompt${back ? ' small' : ''}">${esc(back ? w.meaning : w.word.toUpperCase())}</div><div class="q-pos">${esc(w.part_of_speech)}</div>
          <div class="q-opts">${ch.map((c, k) => `<button class="q-opt" data-opt="${esc(c)}"><kbd>${k + 1}</kbd>${esc(c)}</button>`).join('')}</div>`;
      } else {
        const q = cur.x.q; cur.ans = q.c[LET.indexOf(q.a)];
        // Same letters as the test the first time; reshuffled after that so the letter can't be remembered.
        const ch = rec('syn', q.id).seen ? shuffle(q.c.slice()) : q.c;
        body.innerHTML = `<div class="pt-q"><div class="q-kind"><span>Choose the closest synonym</span><span class="pt-meta">${left} to go · <span data-clock>0 s</span></span></div>
          <div class="q-prompt vb-stem">${esc(q.w.toUpperCase())}</div>
          <div class="q-opts pt-opts">${ch.map((c, k) => `<button class="q-opt" data-opt="${esc(c)}"><kbd>${LET[k]}</kbd><span>${esc(c)}</span></button>`).join('')}</div></div>`;
        const clk = body.querySelector('[data-clock]');
        timer = setInterval(() => { const n = Math.floor((performance.now() - t0) / 1000); clk.textContent = n + ' s'; clk.classList.toggle('over', n > LIMIT); }, 250);
      }
      t0 = performance.now();
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      body.scrollTop = 0; body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
    }
    function pick(b) {
      if (locked2) return; locked2 = true; clearInterval(timer);
      const ok = b.dataset.opt === cur.ans, secs = Math.round((performance.now() - t0) / 1000);
      body.querySelectorAll('[data-opt]').forEach(x => { x.disabled = true; if (x.dataset.opt === cur.ans) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      if (!W && !CP && !practice) { const S = st().syn, id = cur.x.id; if (!S[id]) S[id] = { lvl: 0, seen: 1, first: ok ? 1 : 0 }; }
      result(!ok ? 'wrong' : !W && !CP && secs > LIMIT ? 'slow' : 'right', secs, b.dataset.opt);
    }
    function typed(v) {
      if (locked2) return; locked2 = true;
      const a = v.trim().toLowerCase(), t = cur.ans.toLowerCase();
      const r = a === t ? 'right' : a && t.length > 4 && lev(a, t) === 1 ? 'almost' : 'wrong';
      const inp = body.querySelector('[data-in]'); inp.disabled = true; inp.classList.add(r === 'wrong' ? 'bad' : 'good');
      body.querySelector('[data-skip]').disabled = true;
      result(r, 0, a);
    }
    function result(r, secs, chose) {
      const id = cur.x.id;
      if (r === 'wrong') {
        streak = 0; cur.misses++; score(CP ? 'words' : s.kind, id, false);
        // A missed word also goes on the weak pile under Cards and lists.
        if (W || CP) Pages.markWord(id, false);
        if (W && cur.steps.length === 1) cur.steps.push('type');   // a review you missed has to be learned again
        else if (W && cur.steps[cur.i] === 'type') cur.i = cur.steps.indexOf('pick');
        later(3); Tone.wrong(); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
      } else if (r === 'slow') { streak = 0; cur.slow++; later(2); Store.save(); Tone.almost(); }
      else {
        streak++; best = Math.max(best, streak); cur.i++;
        if (cur.i >= cur.steps.length) { if (!cur.misses && !cur.slow) clean++;
          // Sorting alone doesn't earn a tick; it only gives back one lost to a miss just now.
          if (!CP || cur.steps[0] === 'ssat' || cur.misses) { score(CP ? 'words' : s.kind, id, true); if (W || CP) Pages.markWord(id, true); } }
        else later(3);
        if (r === 'almost') Tone.almost(); else Tone.right();
        if (streak % 5 === 0) setTimeout(Tone.streak, 200);
      }
      V.setStreak(el, streak);
      const praise = ['Nice!', 'Great!', 'Correct!', 'You got it!', 'Spot on!'];
      const head = r === 'right' ? praise[Math.floor(Math.random() * praise.length)] + (streak >= 5 && streak % 5 === 0 ? ` ${streak} in a row!` : '')
        : r === 'almost' ? 'Almost! Check the spelling.' : r === 'slow' ? `Right, but it took ${secs} s. Once more, inside ${LIMIT}.` : 'Not quite.';
      let line;
      if (CP) { const w = cur.x.w; line = `${esc(w.word)} = ${esc(w.synonym)}${r === 'right' ? '' : ' · ' + esc(w.meaning)}. Group: <b>${esc(cur.x.g.name)}</b>`; }
      else if (W) { const w = cur.x.w; line = `${esc(w.word)} = ${esc(w.synonym)}${r === 'right' ? '' : ' · ' + esc(w.meaning)}`; }
      else {
        const q = cur.x.q;
        line = `${esc(q.w)} = ${esc(cur.ans)}${q.m ? ` (${esc(q.m)})` : ''}`;
        if (r === 'wrong') line += chose === q.o ? `. <b>${esc(cap(chose))}</b> is the opposite.` : alike(chose, q.w) ? `. <b>${esc(cap(chose))}</b> only looks like it.` : '';
      }
      sheet.className = 'vx-sheet ' + (r === 'wrong' ? 'bad' : 'good');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${head}</b><p>${line}</p></div><button class="vx-btn ${r === 'wrong' ? 'miss' : 'know'}" data-cont>Continue</button></div>`;
      sheet.hidden = false; sheet.querySelector('[data-cont]').onclick = render; prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      cur = null;
      const pass = clean / items.length >= PASS;
      if (CP) score('cps', s.items[0].id, pass);
      const V2 = W || CP, t = status(s), name = label(s), nx = nextUp(V2 ? wordPath() : synSets), e = V2 ? wordEstimate() : synEstimate();
      Tone.done(); if (!CP || pass) V.confetti(el);
      const weakG = CP ? [...new Set(items.map(it => it.x.g))].map(g => ({ g, n: items.filter(it => it.x.g === g && it.misses).length })).filter(x => x.n).sort((a, b) => b.n - a.n) : [];
      const tough = items.filter(it => it.misses).map(it => V2 ? `<b>${esc(it.x.w.word)}</b> (${esc(it.x.w.synonym)})` : `<b>${esc(it.x.q.w)}</b> (${esc(it.x.q.c[LET.indexOf(it.x.q.a)])})`);
      body.innerHTML = `<div class="vx-end">
        <div class="vx-big">${CP && !pass ? 'Not yet' : CP && t.cls !== 'gold' ? esc(name) + ' passed!' : t.cls === 'gold' ? esc(name) + ' locked in' : t.mastered && !was ? esc(name) + ' mastered!' : practice ? 'Practice done' : 'All done'}</div>
        <p>${CP && !pass ? `You need ${Math.ceil(PASS * items.length)} of ${items.length} right first time. ${weakG[0] ? `Look over <b>${esc(weakG[0].g.name)}</b>, then try again.` : ''}` : CP && t.cls !== 'gold' ? 'You can tell these groups apart. Come back in two days to lock it in.' : t.cls === 'gold' ? 'Right again days later. These have stuck.' : t.mastered ? 'Come back in two days and get them right again to lock them in.' : ''}</p>
        <div class="vx-stats"><div><b>${items.length}</b>${W ? 'words' : 'questions'}</div><div><b>${Math.round(clean / items.length * 100)}%</b>right first time</div><div><b>${best}</b>best streak</div></div>
        ${V2 && e.learned >= 8 ? `<p>Estimated mastery: <b>${e.pct}%</b>, about ${e.known} of ${e.total} words.</p>` : !V2 && e.tried >= 20 ? `<p>Estimated: about <b>${e.of30} of 30</b> synonyms on a test.</p>` : ''}
        ${tough.length ? `<p class="vx-tough">Worth another look: ${tough.join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row">${nx !== s ? `<button class="vx-btn know" data-next>Next: ${esc(label(nx))}</button>` : CP && !pass ? '<button class="vx-btn know" data-next>Try again</button>' : ''}<button class="vx-btn" data-close2>${V2 ? 'All groups' : 'All sets'}</button></div></div>`;
      const n = body.querySelector('[data-next]'); if (n) n.onclick = () => V.closeShell(el, key, () => { draw(root, s.kind); intro(nx, host(root)); });
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); render(); return; }
      if (locked2 || !cur || e.target.matches && e.target.matches('input')) return;
      const k = e.key.toUpperCase(), i = /^[1-5]$/.test(k) ? +k - 1 : W || (CP && cur.steps[0] === 'sort') ? -1 : LET.indexOf(k);
      const b = i >= 0 && body.querySelectorAll('[data-opt]')[i]; if (b) pick(b);
    };
    function close() { clearInterval(timer); V.closeShell(el, key, () => draw(root, s.kind)); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    render();
  }

  window.Verbal = { page, tabs, _status: status, _words: words, _path: wordPath, _units: UNITS, _mix: mix, _load: load, _syn: () => synSets, _wrongs: wrongs, _est: { words: wordEstimate, syn: synEstimate }, _score: score, _near: NEAR };
})();
