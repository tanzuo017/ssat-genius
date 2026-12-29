// Vocabulary and synonyms, practised like the maths patterns: one small set at a time until it's mastered.
//   Words:    small groups that share a meaning. See the group, then choose each synonym once; only misses come back.
//             Units 1-31 come from the first word lists and have checkpoints. Later topics (data/word-topics.json) don't.
//   Review:   one short run (40 words at most) over everything met. Weak words first, strong ones in rotation. See reviewSet.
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
  const PER_SET = 11;

  // ------------------------------------------------------------ progress
  // { words: { word: rec }, syn: { questionId: rec }, cps: { checkpoint: rec }, pace: { step: [ms…] }, ret: [1|0…] }
  // rec = { lvl, at, t1, miss, seen, first } (see mergeForm in cloud.js), plus hidden signals on words:
  //   slow / quick: when it was last answered right but slowly / quickly (for this learner); slow wins while it's the later one
  //   tired: learned late in a long sitting; mxat / mxn / mxr: last time right in a mixed checkpoint, tries and rights there
  //   run / ra: right first answers in a row, on different days, and when it was last asked. They set how soon the review brings it back.
  function st() {
    const s = Store.state; if (!s.verbal) s.verbal = { words: {}, syn: {} };
    if (!s.verbal.cps) s.verbal.cps = {}; if (!s.verbal.pace) s.verbal.pace = {}; if (!s.verbal.ret) s.verbal.ret = [];
    return s.verbal;
  }
  const Study = () => window.Vocab && window.Vocab.Study;
  // Answer time is never shown. Per step: starting guess, slowest that still counts as normal, fastest that counts as quick (ms).
  const PACE = { sort: [3500, 9000, 4000], pick: [4500, 12000, 5000], ssat: [6000, 15000, 6500] };
  let shownMark = 0;   // the last half-hour of this sitting that got a well-done line
  const grind = () => Study() ? Study().sitNow() : { mins: 0, learned: 0 };
  const flagged = k => (k.slow || 0) > (k.quick || 0) || (k.tired || 0) > (k.mxat || 0);
  const due = r => r.lvl === 1 && Date.now() - (r.at || 0) >= GAP;
  const rec = (kind, id) => (st()[kind][id]) || { lvl: 0 };
  function score(kind, id, ok) {
    const S = st()[kind], r = S[id] || (S[id] = { lvl: 0 }), now = Date.now();
    r.seen = 1;
    if (!ok) { r.lvl = 0; r.at = 0; r.miss = now; delete r.t1; }
    else if (r.lvl === 0) { r.lvl = 1; r.at = r.t1 = now; if (kind === 'words' && Study() && Study().sitting(true).long) r.tired = now; }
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
    ['beauty', 'boring', 'rare', 'people'], ['strong', 'weak', 'change'], ['qualities', 'harmful', 'movement'],
    // List 11: harder words from Peterson's synonym list (Appendix A)
    ['secret', 'open and convincing', 'wrongdoing'], ['blame', 'escape and excuse', 'irritate'], ['soothe and mild', 'lively', 'sluggish and fading'],
    ['abundant', 'empty and lacking', 'unneeded and pointless'], ['self-important', 'proper and respected', 'wild and unpredictable'],
    ['support and back', 'force and burden', 'charm and harmony'], ['hold back', 'differ and stray', 'skilled or not'],
    ['unsure', 'damaging', 'fixed and lasting', 'spread and merge']
  ];
  const UNITS_LISTS = 11;                // words in later lists have no example sentences yet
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
    // The later topics: many groups each, no checkpoint, so every minute goes on new words.
    (Data.D.topics || []).forEach((t, k) => {
      const n = UNITS.length + k + 1, groups = t.families.map((f, i) => Object.assign(by.get(f), { family: f, unit: n, code: n + '.' + (i + 1), key: 'w' + n + '-' + (i + 1), group: t.title, mates: [] }));
      wordSets.push(...groups); path.push(...groups);
    });
    return wordSets;
  }
  const wordPath = () => { words(); return path; };
  function load(cb) {
    const ready = () => {
      // Bank questions no test uses are always open. Each test's synonyms (bank copies, SSATB and Peterson's) open once its verbal is done.
      const by = {}, free = [];
      window.VERBAL_PRACTICE.synonyms.forEach(q => { const o = Data.owner(q.id); (o ? (by[o] = by[o] || []) : free).push({ id: q.id, q }); });
      Data.D.index.forEach(ix => Data.test(ix.id).sections.forEach(sec => (sec.questions || []).forEach(q => {
        if (q.type === 'synonym' && !q.src) (by[ix.id] = by[ix.id] || []).push({ id: q.id, q: { id: q.id, w: q.stem_html.toLowerCase(), c: q.choices_html, a: q.answer, og: /SSATB/.test(q.source || '') } });
      })));
      synSets = [];
      const add = (list, test, group, n) => { for (let i = 0; i < list.length; i += PER_SET) synSets.push({ kind: 'syn', test, group, n, items: list.slice(i, i + PER_SET) }); };
      add(free, null, 'Question bank', '★');
      Data.D.index.forEach(ix => add(by[ix.id] || [], ix.id, ix.title + (/SSATB/.test(ix.source || '') ? ' · SSATB' : ''), ix.title.replace('Test ', '')));
      synSets.forEach((s, i) => { s.key = 's' + (i + 1); s.code = 'Set ' + (i + 1); s.name = s.items.slice(0, 2).map(x => cap(x.q.w)).join(', ') + '…'; });
      cb();
    };
    if (synSets) return cb();
    if (window.VERBAL_PRACTICE) return ready();
    const s = document.createElement('script'); s.src = 'data/verbal-practice.js?v=3';
    s.onload = ready; s.onerror = () => cb(new Error('load'));
    document.head.appendChild(s);
  }
  const verbalDone = t => { try { return !!Analysis.testMarks(t).verbal; } catch (e) { return false; } };
  const learned = g => g.items.every(x => rec('words', x.id).lvl >= 1);
  const locked = s => s.kind === 'cps' ? !rec('cps', s.items[0].id).lvl && !s.groups.every(learned) : s.kind === 'syn' && !!s.test && !verbalDone(s.test);
  function status(s) {
    const R = s.items.map(x => rec(s.kind, x.id)), n = R.length;
    const pct = Math.round(R.reduce((a, r) => a + r.lvl, 0) / (2 * n) * 100), one = R.filter(r => r.lvl >= 1).length;
    const what = s.kind === 'words' ? 'words' : 'questions';
    let cls, label;
    if (locked(s)) { cls = 'new shut'; label = s.kind === 'cps' ? 'Learn the groups first' : 'After ' + Data.indexEntry(s.test).title; }
    else if (R.every(r => r.lvl === 2)) { cls = 'gold'; label = 'Locked in'; }
    else if (one === n) { cls = R.some(due) ? 'due' : 'done'; label = R.some(due) ? 'Review due' : s.kind === 'cps' ? 'Passed' : 'Mastered'; }
    else if (s.kind === 'cps') { cls = 'learn ready'; label = R[0].seen ? 'Try again' : 'Ready'; }
    else if (R.some(r => r.seen)) { cls = 'learn'; label = one + ' of ' + n + ' ' + what; }
    else { cls = 'new'; label = n + ' ' + what; }
    return { pct, one, n, cls, label, mastered: one === n && !locked(s) };
  }
  function nextUp(sets) {
    // Due words have their own button (one review for all of them), and checkpoints are optional, so neither holds up new words.
    const L = sets.filter(s => !locked(s) && s.kind !== 'cps').map(s => ({ s, t: status(s) }));
    return ((L[0].s.kind === 'syn' && L.find(x => x.t.cls === 'due')) || L.find(x => x.t.cls === 'learn') || L.find(x => !x.t.mastered) || L[0]).s;
  }

  // After a group: the next unfinished one further down the same path, so choosing a topic means staying in it.
  const onward = s => { const P = wordPath().filter(x => x.kind === 'words'); return P.slice(P.indexOf(s) + 1).find(x => !status(x).mastered); };

  // ------------------------------------------------------------ one short review for everything met
  // Each word has a half-life: how long it can wait before it is likely to slip. Each right answer on another day makes it
  // longer; a miss drops it back to a few hours. Slow answers and past misses shorten it, quick ones stretch it.
  const HOUR = 36e5, REVIEW = 40, ROTATE = 8, REST = 3 * HOUR, HALF = [6, 24, 72, 192, 480, 1080];   // hours, by run
  const lastAsked = r => Math.max(r.ra || 0, r.at || 0, r.t1 || 0, r.mxat || 0, r.miss || 0, r.slow || 0, r.quick || 0);
  // Words answered before runs were counted: work it out from their ticks.
  const runOf = r => !r.lvl ? 0 : r.run != null ? r.run : r.miss ? (r.lvl === 2 || (r.mxat || 0) > r.miss ? 1 : 0) : r.lvl + (!flagged(r) && r.quick ? 1 : 0);
  const slips = r => Math.max(0, (r.mxn || 0) - (r.mxr || 0));
  // Weak: missed and not yet right again on a later try, slow last time, or missed in reviews again and again.
  const weak = r => !r.lvl || runOf(r) === 0 || flagged(r) || (slips(r) > 1 && runOf(r) < 3);
  function risk(r) {
    const wait = (Date.now() - lastAsked(r)) / HOUR, n = runOf(r);
    if (!r.lvl) return 1e6 + wait;
    return wait / (HALF[n] * (flagged(r) ? .4 : n && r.quick ? 1.6 : 1) * Math.pow(.8, Math.min(slips(r), 5)));
  }
  // The first answer to a word in a session. Asking twice in one day proves little, so a run grows only after half a day.
  function tally(r, ok, slow) {
    const now = Date.now(), n = runOf(r);
    r.run = !ok ? 0 : slow ? Math.min(n, 2) : !n || now - lastAsked(r) >= 12 * HOUR ? Math.min(HALF.length - 1, n + 1) : n;
    r.ra = now;
  }
  // Up to 32 weak words, likeliest to slip first, and at least 8 strong ones in turn. Anything just asked waits for the next round.
  function reviewSet() {
    const met = [];
    words().forEach(g => g.items.forEach(x => { const r = rec('words', x.id); if (r.seen) met.push({ x, g, k: risk(r), weak: weak(r), rest: !!r.lvl && Date.now() - lastAsked(r) < REST }); }));
    const by = f => shuffle(met.filter(f)).sort((a, b) => b.k - a.k), W = by(p => p.weak && !p.rest), S = by(p => !p.weak && !p.rest);
    const s = S.slice(0, Math.max(ROTATE, REVIEW - W.length)), w = W.slice(0, REVIEW - s.length), more = by(p => p.rest).slice(0, REVIEW - s.length - w.length);
    // Weak words early, a strong one among every few, so stopping halfway still covers what matters.
    const pool = [], step = Math.max(1, Math.floor(w.length / (s.length || 1)));
    for (let i = 0, j = 0; i < w.length || j < s.length;) { pool.push(...w.slice(i, i + step)); i += step; if (j < s.length) pool.push(s[j++]); }
    pool.push(...more);
    return { kind: 'rev', key: 'rev', name: 'Review', code: 'Review', group: 'Every group you have met', weak: pool.filter(p => p.weak).length, pool, items: pool.map(p => p.x) };
  }
  // A checkpoint that is due clears itself once every word in its groups has been reviewed.
  function clearCheckpoints() {
    wordPath().forEach(s => { if (s.kind === 'cps' && due(rec('cps', s.items[0].id)) && s.groups.every(g => g.items.every(x => { const r = rec('words', x.id); return r.lvl && !due(r); }))) score('cps', s.items[0].id, true); });
  }

  // ------------------------------------------------------------ estimates
  // Words: how many of the list you would know today. Locked in counts fully, learned a little less,
  // learned but due for review less again, missed a little, never met not at all.
  function wordEstimate() {
    let n = 0, learned = 0;
    words().forEach(s => s.items.forEach(x => { const r = rec('words', x.id); if (r.lvl) learned++; n += r.lvl === 2 ? 1 : r.lvl === 1 ? (due(r) ? .7 : .85) : r.seen ? .25 : 0; }));
    const total = Data.D.words.length;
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
  const tabs = on => `<div class="seg vb-tabs noprint">${[['', 'Learn words'], ['roots', 'Roots'], ['synonyms', 'Synonyms'], ['analogies', 'Analogies'], ['devices', 'Literary devices'], ['cards', 'Flashcards']].map(([k, l]) => `<a href="#words${k ? '/' + k : ''}" class="${on === k ? 'on' : ''}"${on === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div>`;
  function page(root, tab) {
    if (tab === 'synonyms') {
      root.innerHTML = `<div class="plain"><div class="wrap pt"><h1>Vocabulary</h1>${tabs('synonyms')}<p class="muted" data-load>Loading the questions…</p></div></div>`;
      load(err => { if (err) { root.querySelector('[data-load]').textContent = 'Could not load the synonym questions. Check your connection and reload.'; return; } draw(root, 'syn'); });
    } else draw(root, 'words');
  }
  const label = s => s.kind === 'rev' ? 'Review' : s.kind === 'cps' ? 'Checkpoint ' + s.unit : s.kind === 'words' ? s.name : s.code;
  function draw(root, kind) {
    if (kind === 'cps' || kind === 'rev') kind = 'words';
    root = host(root);
    const W = kind === 'words', sets = W ? wordPath() : synSets;
    const all = sets.map(s => ({ s, t: status(s) }));
    // Reviews are one button now, so a finished group just reads as finished.
    const rv = W ? reviewSet() : null;
    if (W) all.forEach(x => { if (x.t.cls === 'due') Object.assign(x.t, { cls: 'done', label: x.s.kind === 'cps' ? 'Passed' : 'Mastered' }); });
    const G = all.filter(x => x.s.kind !== 'cps'), C = all.filter(x => x.s.kind === 'cps'), passed = C.filter(x => x.t.mastered).length;
    const mastered = G.filter(x => x.t.mastered).length, gold = G.filter(x => x.t.cls === 'gold').length, dueN = all.filter(x => x.t.cls === 'due').length;
    const nx = nextUp(sets), started = mastered || all.some(x => x.t.cls === 'learn');
    const groups = [];
    all.forEach(x => { let g = groups.find(g => g.k === x.s.group); if (!g) groups.push(g = { k: x.s.group, n: x.s.unit || x.s.n, items: [] }); g.items.push(x); });
    let est = '';
    if (W) { const e = wordEstimate(); est = e.learned >= 8 ? `<b>${e.pct}%</b><span>Estimated mastery. You'd know about ${e.known} of the ${e.total} words today.</span>` : `<b>—</b><span>Learn ${8 - e.learned} more word${e.learned === 7 ? '' : 's'} to see your estimated mastery.</span>`; }
    else { const e = synEstimate(); est = e.tried >= 20 ? `<b>${e.pct}%</b><span>Right first time on new questions. That's about ${e.of30} of the 30 synonyms on a test (estimated).</span>` : `<b>—</b><span>Try ${20 - e.tried} more question${e.tried === 19 ? '' : 's'} to see your estimated mark out of 30.</span>`; }
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Vocabulary</h1>${tabs(W ? '' : 'synonyms')}${Pages.saveBar()}
      <p class="lead-in">${W ? `${Data.D.words.length.toLocaleString('en-US')} words in ${words().length} small groups, each sharing a meaning. Read a group, then answer once on each word.`
        : `Synonym questions the way the test asks them: one word, five choices. Answer each one right in ${LIMIT} seconds or less, then again two days later to lock it in.`}</p>
      <div class="vb-est">${est}</div>
      <div class="pt-head">
        <div class="pt-meter"><div class="pt-meter-n"><b>${mastered}</b> of ${G.length} ${W ? 'groups' : 'sets'} mastered${W ? ` · <b>${passed}</b> of ${C.length} checkpoints passed` : ''}${gold ? ` · <b>${gold}</b> locked in` : ''}${dueN ? ` · <span class="due">${dueN} due for review</span>` : ''}</div>
          <div class="vx-bar"><i style="width:${((mastered + passed) / all.length * 100).toFixed(1)}%"></i></div></div>
        <div class="pt-acts"><button class="pbtn go" data-go="${nx.key}">${started ? 'Continue' : 'Start'}: ${esc(label(nx))}</button>${rv && rv.items.length ? `<button class="pbtn" data-review>Review ${rv.items.length} word${rv.items.length === 1 ? '' : 's'}</button>` : ''}</div>
      </div>
      ${groups.map(g => {
        const tiles = `<div class="pt-grid">${g.items.map(({ s, t }) => `<button class="pt-tile ${t.cls}${s.kind === 'cps' ? ' cp' : ''}" data-go="${s.key}"${locked(s) ? ' disabled' : ''}>${Patterns._ring(t.pct, t.cls)}<span class="pt-code">${esc(s.code)}</span><span class="pt-name">${esc(s.name)}</span><span class="pt-lab">${t.cls === 'done' || t.cls === 'gold' ? '✓ ' : ''}${esc(t.label)}</span></button>`).join('')}</div>`;
        if (!W) return `<section class="pt-group"><h2><span>${esc(g.n)}</span>${esc(g.k)}</h2>${tiles}</section>`;
        const own = g.items.filter(x => x.s.kind === 'words'), ok = own.filter(x => x.t.mastered).length;
        return `<details class="pt-group vb-unit"${g.items.some(x => x.s === nx) ? ' open' : ''}><summary><h2><span>${esc(g.n)}</span>${esc(g.k)}</h2><small>${ok === own.length ? '✓ Done' : `${ok} of ${own.length}`}</small></summary>${tiles}</details>`;
      }).join('')}
      ${W ? '' : '<p class="muted pt-note">Each test\'s synonyms stay shut until you\'ve done that test\'s verbal section, so the tests stay fresh. Question bank sets are always open.</p>'}
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => intro(sets.find(s => s.key === b.dataset.go), root));
    const rb = root.querySelector('[data-review]'); if (rb) rb.onclick = () => load(() => session(reviewSet(), root));
  }

  let SENT = null;
  function sentences(cb) { if (SENT) return cb(SENT); fetch('data/sentences.json?v=1').then(r => r.json()).then(d => { SENT = d; cb(d); }).catch(() => {}); }

  // ------------------------------------------------------------ the set card
  function intro(s, root) {
    const V = window.Vocab, W = s.kind === 'words', CP = s.kind === 'cps', t = status(s);
    const el = V.shell('test', label(s)), body = el.querySelector('[data-body]');
    el.querySelector('[data-prog]').style.width = t.pct + '%';
    const unseen = W && s.items.some(x => !rec('words', x.id).seen);
    const tick = r => `<span class="ticks">${r.lvl >= 1 ? '✓' : '○'}${r.lvl >= 2 ? '✓' : '○'}</span>`;
    // Word rows draw the two progress marks as circles; the right one, filled yellow, is also the button that opens the sentences.
    const dots = (r, plain) => `<span class="ticks tk"><i class="${r.lvl >= 1 ? 'on' : ''}">${r.lvl >= 1 ? '✓' : ''}</i><i class="${plain ? '' : 'tk-ex '}${r.lvl >= 2 ? 'on' : ''}">${r.lvl >= 2 ? '✓' : ''}</i></span>`;
    const li = (r, html, ex) => `<li class="l${r.lvl}${due(r) ? ' due' : ''}"${ex && ex !== '-' ? ` data-ex="${esc(ex)}" tabindex="0" role="button" aria-expanded="false" aria-label="${esc(ex)}: show two example sentences"` : ''}>${ex ? dots(r, ex === '-') : tick(r)}${html}</li>`;
    let mid;
    // A group opens with all eight words on show. Once they've been met the meanings are covered, so going back is a real test.
    if (W) mid = `<p class="vb-lead">${unseen ? 'Read them through once, then answer.' : 'You\'ve met these. Try them before you look.'}</p>
      <ul class="vb-list${unseen ? '' : ' hid'}" data-list>${s.items.map(x => li(rec('words', x.id), `<b>${esc(x.w.word)}</b><span><em>${esc(x.w.synonym)}</em>${esc(x.w.meaning)}${x.w.root ? `<small class="vb-root">${esc(x.w.root)}</small>` : ''}</span>${x.w.list > UNITS_LISTS ? '' : '<div class="vb-ex"><div class="vb-ex-in"></div></div>'}`, x.w.list > UNITS_LISTS ? '-' : x.w.word)).join('')}</ul>${unseen ? '' : '<button class="linkbtn" data-show>Show the meanings</button>'}`;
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
    // Two example sentences per word, each using it a different way; loaded the first time one is opened.
    // Tap a word's row to see it in two sentences. Not while the meanings are covered, so a revisit stays a real test.
    if (W) sentences(() => {}); // fetch early so the first tap opens at once
    body.querySelectorAll('[data-ex]').forEach(row => {
      const toggle = () => {
        if (row.closest('.hid')) return;
        const box = row.querySelector('.vb-ex-in'), open = row.getAttribute('aria-expanded') !== 'true';
        const fill = d => { const ex = d[row.dataset.ex]; if (!ex || box.innerHTML) return; const mark = t => esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>'); box.innerHTML = `<p>${mark(ex[0])}</p><p>${ex[2] ? `<i class="vb-ex-tag">${esc(ex[2])}</i>` : ''}${mark(ex[1])}</p>`; };
        if (SENT) fill(SENT); else sentences(fill);
        row.setAttribute('aria-expanded', open);
      };
      row.onclick = toggle;
      row.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggle(); } };
    });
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
    ['hinder', 'end', 'harm', 'stubborn', 'conflict', 'reduce', 'disagree', 'building and breaking', 'weak'], ['places', 'order', 'large', 'building and breaking'],
    ['secret', 'hide', 'deceive', 'wrongdoing', 'quiet'], ['open and convincing', 'clear', 'reveal', 'honest'],
    ['wrongdoing', 'cruel', 'deceive', 'blame', 'harmful', 'damaging', 'hate'], ['blame', 'criticize', 'escape and excuse', 'disagree', 'hate', 'anger'],
    ['escape and excuse', 'end', 'hide', 'hold back', 'disagree'], ['irritate', 'anger', 'harm', 'force and burden', 'sad', 'conflict', 'criticize'],
    ['soothe and mild', 'calm', 'kind', 'quiet', 'help', 'humble', 'happy'], ['lively', 'happy', 'talkative', 'strong', 'begin', 'hardworking', 'feelings'],
    ['sluggish and fading', 'lazy', 'weak', 'boring', 'end', 'calm', 'quiet', 'sad', 'reduce'],
    ['abundant', 'large', 'wealthy', 'amounts', 'increase', 'kind', 'spread and merge'], ['empty and lacking', 'small', 'poor', 'sad', 'weak', 'boring', 'reduce', 'amounts'],
    ['unneeded and pointless', 'foolish', 'common', 'boring', 'small', 'careless'], ['self-important', 'proud', 'social rank', 'people'],
    ['proper and respected', 'social rank', 'honest', 'common', 'experts', 'careful', 'humble', 'beauty'],
    ['wild and unpredictable', 'temporary', 'change', 'careless', 'anger', 'cruel', 'rare', 'people', 'brave'],
    ['support and back', 'help', 'praise', 'agree', 'increase', 'strong', 'kind'], ['force and burden', 'hinder', 'harm', 'hardworking', 'strong', 'cruel'],
    ['charm and harmony', 'agree', 'kind', 'beauty', 'people', 'happy', 'praise'], ['hold back', 'hinder', 'hide', 'quiet', 'end', 'reduce', 'lazy', 'humble', 'fearful'],
    ['differ and stray', 'rare', 'disagree', 'change', 'movement', 'confusing', 'conflict'],
    ['skilled or not', 'clever', 'experts', 'strong', 'foolish', 'speech', 'beginner', 'weak', 'qualities'],
    ['unsure', 'confusing', 'change', 'think', 'fearful', 'ideas', 'temporary'], ['damaging', 'harmful', 'harm', 'cruel', 'sad', 'building and breaking', 'weak'],
    ['fixed and lasting', 'lasting', 'stubborn', 'strong', 'order', 'brave', 'qualities', 'hardworking'],
    ['spread and merge', 'movement', 'increase', 'reduce', 'change', 'building and breaking', 'large']
  ];
  // Later groups name the early families (or a shared topic) they sit close to.
  let TAGS = null;
  function tags(f) {
    if (!TAGS) { TAGS = {}; (Data.D.topics || []).forEach((t, k) => t.families.forEach(x => { TAGS[x] = [x, 'topic ' + k, ...t.near[x]]; })); }
    return TAGS[f] || [f];
  }
  const near1 = (a, b) => a === b || NEAR.some(g => g.includes(a) && g.includes(b));
  const memo = new Map();
  const near = (a, b) => {
    const k = a < b ? a + '|' + b : b + '|' + a; let v = memo.get(k);
    if (v === undefined) memo.set(k, v = tags(a).some(x => tags(b).some(y => near1(x, y))));
    return v;
  };
  // Two words whose definitions share a root word can't be fair choices beside each other, whatever group they are in.
  const DULL = new Set(['make', 'made', 'some', 'that', 'with', 'from', 'very', 'person', 'thing', 'things', 'someone', 'something', 'than', 'your', 'into', 'being', 'people', 'used', 'have', 'having', 'more', 'like', 'without', 'when', 'what', 'they', 'their', 'other', 'others', 'over', 'part', 'much', 'able', 'every', 'will', 'does', 'done', 'which', 'about', 'full', 'kind', 'small', 'large', 'move', 'feel', 'feeling', 'showing', 'give', 'giving', 'given', 'take', 'taking', 'keep', 'place', 'time', 'long', 'word', 'words', 'good', 'great']);
  const roots = (...t) => t.join(' ').toLowerCase().split(/[^a-z]+/).filter(x => x.length > 3 && !DULL.has(x)).map(x => x.slice(0, 5));
  const sig = w => w._sig || (Object.defineProperty(w, '_sig', { value: { core: new Set(roots(w.word, w.synonym)), all: new Set(roots(w.word, w.synonym, w.meaning)) } }), w._sig);
  const overlap = (a, b) => { const A = sig(a), B = sig(b); for (const x of A.core) if (B.all.has(x)) return true; for (const x of B.core) if (A.all.has(x)) return true; return false; };
  // Every group a term turns up in, as a word or as a synonym: "deny" is unfair beside "disprove" even when it comes from another group.
  let HOME = null, POS = null; const CLOSE = new Map();
  function closeTerm(term, family) {
    if (!HOME) { HOME = new Map(); Data.D.words.forEach(w => [w.word, w.synonym].forEach(t => { t = t.toLowerCase(); if (!HOME.has(t)) HOME.set(t, new Set()); HOME.get(t).add(w.family); })); }
    const k = term + '|' + family; let v = CLOSE.get(k);
    if (v === undefined) CLOSE.set(k, v = [...HOME.get(term) || []].some(f => near(f, family)));
    return v;
  }
  // Choices should look alike: phrases beside phrases, objects beside objects.
  const OBJECTS = 24;                     // the later topics from here on are things, places and jobs
  const thing = w => w.list >= UNITS_LISTS + OBJECTS;
  // There are only a few adverbs, so they borrow wrong answers from here.
  const LY = { synonym: ['loudly', 'cheerfully', 'fairly', 'rarely', 'secretly'], word: ['humbly', 'frequently', 'timidly', 'sparsely', 'covertly'] };
  // Wrong answers of the same kind of word, taken from the groups in `from` first.
  function wrongs(w, field, n, from) {
    const out = [], seen = new Set([w[field].toLowerCase(), w.word.toLowerCase(), w.synonym.toLowerCase()]), mate = o => !!from && from.includes(o.family);
    if (!POS) { POS = {}; Data.D.words.forEach(o => (POS[o.part_of_speech] = POS[o.part_of_speech] || []).push(o)); }
    const all = shuffle((POS[w.part_of_speech] || []).slice());
    const odd = o => (/ /.test(o[field]) !== / /.test(w[field]) ? 2 : 0) + (thing(o) !== thing(w) ? 1 : 0);
    // the groups in `from` first, then the best-matched kinds of choice
    const line = [[], [], [], [], []]; all.forEach(o => line[mate(o) ? 0 : odd(o) + 1].push(o));
    for (const o of line.flat()) {
      const v = o[field].toLowerCase();
      // groups in the same unit are there because they contrast
      if (o.family === w.family || (!mate(o) && near(o.family, w.family)) || seen.has(v) || overlap(w, o) || (!mate(o) && closeTerm(v, w.family))) continue;
      seen.add(v); out.push(o[field]); if (out.length === (n || 3)) break;
    }
    if (w.part_of_speech === 'adverb') for (const v of shuffle(LY[field].slice())) if (out.length < (n || 3) && !seen.has(v)) out.push(v);
    return out;
  }
  // Groups from earlier units that have been met.
  const earlier = s => words().filter(g => g.unit < s.unit && g.items.some(x => rec('words', x.id).seen));
  // A checkpoint: words from its own groups plus a spread from every earlier one, first to sort, then as five-choice test questions.
  const OLD = 10;                        // how many of the questions come from earlier groups
  // More of them late in a long sitting (the last words learned stick less), and when older words have been slipping.
  function oldCount() {
    const S = Study(); if (!S) return OLD;
    const sit = S.sitNow(); let n = OLD;
    if (sit.long) n += 4; if (sit.veryLong) n += 4; if (S.heldUp(st().ret) < .8) n += 4;
    return Math.min(n, 20);
  }
  // A real question beats a made-up one: the SSATB guide first, then Peterson's (both editor-checked), then the question bank.
  // A question used in one of the tests on show only counts once that test's verbal is done.
  let REAL = null;
  function realQ(id) {
    const VP = window.VERBAL_PRACTICE || {}, open = i => { const o = Data.owner(i); return !o || verbalDone(o); };
    if (!REAL) {
      REAL = new Map(); const add = (w, q, free) => { if (!REAL.has(w)) REAL.set(w, []); REAL.get(w).push([q, free]); };
      (synSets || []).forEach(s => s.items.forEach(it => { if (it.q.og) add(it.q.w, it.q); }));
      (VP.book || []).forEach(q => add(q.w, q, true)); (VP.synonyms || []).forEach(q => add(q.w, q));
    }
    const hit = (REAL.get(id) || []).find(([q, free]) => free || open(q.id)); return hit && hit[0];
  }
  function ask5(x, g, from) {
    const q = realQ(x.id), more = wrongs(x.w, 'synonym', 4, from);
    let c = q ? q.c.slice() : shuffle([x.w.synonym, ...more]);
    // Some book questions have four choices (the ISEE's format). The SSAT has five, so add one wrong one in a random place.
    if (q && c.length < 5) { const has = new Set(c.map(v => v.toLowerCase())); more.filter(v => !has.has(v.toLowerCase())).slice(0, 5 - c.length).forEach(v => c.splice(Math.floor(Math.random() * (c.length + 1)), 0, v)); }
    return { x: { id: x.id, w: x.w, g, c, a: q ? q.c[LET.indexOf(q.a)] : x.w.synonym, m: x.w.meaning, book: !!(q && q.id[0] === 'P'), fix: !!(q && q.fix) }, steps: ['ssat'] };
  }
  function mix(s) {
    const sort = [], ask = [], old = earlier(s), pool = [...s.groups, ...old];
    const apart = g => pool.filter(o => o !== g && (g.mates.includes(o) || !near(o.family, g.family)));
    const addSort = (x, g) => {
      const o = apart(g), m = shuffle(o.filter(k => g.mates.includes(k))), rest = shuffle(o.filter(k => !g.mates.includes(k)));
      sort.push({ x: { id: x.id, w: x.w, g, o: shuffle([g, ...shuffle([...m.slice(0, rest.length ? 2 : 3), ...rest]).slice(0, 3)]) }, steps: ['sort'] });
    };
    const addAsk = (x, g) => ask.push(ask5(x, g, apart(g).map(o => o.family)));
    const n = old.length ? 2 : 3;
    s.groups.forEach(g => { const it = shuffle(g.items.slice()); it.slice(0, n).forEach(x => addSort(x, g)); it.slice(n, 2 * n).forEach(x => addAsk(x, g)); });
    // Earlier words: lost or due ones first, then the ones not asked for longest, spread over as many groups as possible.
    // then words answered slowly or learned late in a long sitting, then the oldest: longest since learned or last right in a mix.
    const rank = x => { const k = rec('words', x.id); return (k.lvl === 0 || due(k) ? 0 : 2) + (flagged(k) ? 0 : 1) + (k.mxat || k.t1 || k.at || 0) / 1e13; };
    const lines = shuffle(old.slice()).map(g => ({ g, it: shuffle(g.items.filter(x => rec('words', x.id).seen)).sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => rank(a.it[0]) - rank(b.it[0]));
    const picks = [];
    const many = oldCount();
    for (let k = 0; picks.length < many && lines.some(l => l.it[k]); k++) lines.forEach(l => { if (l.it[k] && picks.length < many) picks.push([l.it[k], l.g]); });
    picks.forEach(([x, g], k) => (k % 2 ? addSort : addAsk)(x, g));
    return [...shuffle(sort), ...shuffle(ask)].map(o => Object.assign(o, { i: 0, misses: 0, slow: 0, old: o.x.g.unit < s.unit }));
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const plain = v => v.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');   // spaces, hyphens and accents don't matter when typing
  const alike = (a, b) => lev(a, b) <= 3 && Math.min(a.length, b.length) >= 5 || (a.length > 4 && b.length > 4 && a.slice(0, 4) === b.slice(0, 4));

  // ------------------------------------------------------------ a session
  function session(s, root) {
    const V = window.Vocab, Tone = V.Tone, W = s.kind === 'words', RV = s.kind === 'rev', CP = s.kind === 'cps' || RV;
    const el = V.shell('test', label(s)), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    let work = RV ? s.items : s.items.filter(x => { const r = rec(s.kind, x.id); return r.lvl === 0 || due(r); });
    const practice = !CP && !work.length;
    if (practice) work = s.items.slice();
    // Learning a group is one answer per word: only a miss comes back, asked the other way round. Typing belongs to the review:
    // a quarter of its words, weakest first, plus any word missed or answered slowly in it.
    // The review builds each question as it is reached, so a long one opens at once.
    const items = (RV ? s.pool.map((p, k) => ({ x: { id: p.x.id, w: p.x.w, g: p.g }, p, steps: k < Math.ceil(s.pool.length / 4) ? ['ssat', 'type'] : ['ssat'] })) : CP ? mix(s) : (W ? shuffle(work.slice()) : work).map(x => ({ x, steps: ['pick'] })))
      .map(o => Object.assign(o, { i: 0, misses: 0, slow: 0 }));
    const total = items.reduce((a, it) => a + it.steps.length, 0);
    let queue = items.slice(), cur = null, locked2 = false, t0 = 0, timer = 0, streak = 0, best = 0, clean = 0;
    const was = RV || status(s).mastered;
    const prog = () => { el.querySelector("[data-prog]").style.width = items.reduce((a, it) => a + it.i, 0) / items.reduce((a, it) => a + it.steps.length, 0) * 100 + "%"; };
    const later = k => queue.splice(Math.min(queue.length, k), 0, cur);

    function render() {
      clearInterval(timer); prog(); sheet.hidden = true; sheet.className = 'vx-sheet'; locked2 = false;
      if (!queue.length) return finish();
      cur = queue.shift();
      if (cur.p) { cur.x = ask5(cur.p.x, cur.p.g).x; cur.p = null; }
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
        // From the meaning to the word. After a slip the hint grows.
        const show = w.word.slice(0, cur.typo ? 3 : 1);
        cur.ans = w.word;
        body.innerHTML = `<div class="q-kind">Type the word · ${left} to go</div><div class="q-prompt small">${esc(w.meaning)}</div>
          <div class="q-pos">${esc(w.part_of_speech)} · synonym: ${esc(w.synonym)} · ${plain(w.word).length} letters, starts with “${esc(show)}”</div>
          <form class="q-type" data-form><input data-in style="min-width:0" aria-label="The word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Your answer"><button class="vx-btn know" type="submit">Check</button></form>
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
      // Words and checkpoints: how quick a right answer was, for this learner. Never shown; a minute or more means they stepped away.
      let pace = 'ok';
      const step = cur.steps[cur.i], P = PACE[step], ms = performance.now() - t0;
      if (Study()) Study().sitting(false);   // every answer keeps the sitting going
      if ((W || CP) && ok && P && ms < 60000 && Study()) { const log = st().pace[step] || (st().pace[step] = []); pace = Study().pace(log, ms, P[0], P[1], P[2]); Study().keep(log, ms); }
      result(!ok ? 'wrong' : !W && !CP && secs > LIMIT ? 'slow' : 'right', secs, b.dataset.opt, pace);
    }
    function typed(v) {
      if (locked2) return; locked2 = true; if (Study()) Study().sitting(false);
      const a = plain(v), t = plain(cur.ans), r = a === t ? 'right' : a && t.length > 4 && lev(a, t) === 1 ? 'almost' : 'wrong';
      const inp = body.querySelector('[data-in]'); inp.disabled = true; inp.classList.add(r === 'wrong' ? 'bad' : 'good');
      body.querySelector('[data-skip]').disabled = true;
      result(r, 0, a);
    }
    function result(r, secs, chose, pace) {
      const typing = cur.steps[cur.i] === 'type';
      const id = cur.x.id, quick = r === 'right' && pace === 'fast';
      if (W || CP) {
        const wr = st().words[id] || (st().words[id] = { lvl: 0 }), now = Date.now();
        // Sorting a word into its group is too easy to count as knowing it, but a miss there counts.
        if (!cur.told) { cur.told = 1; if (r === 'wrong' || cur.steps[cur.i] !== 'sort') tally(wr, r !== 'wrong', pace === 'slow'); }
        if (pace === 'slow') wr.slow = now; else if (quick) wr.quick = now;
        // A word's first answer in a mix (or brought back late in a sitting) shows whether it held up.
        if ((CP || cur.back) && !cur.tried) {
          cur.tried = 1; wr.mxn = (wr.mxn || 0) + 1;
          if (r !== 'wrong') { wr.mxr = (wr.mxr || 0) + 1; wr.mxat = now; }
          if (cur.old && Study()) Study().remember(st().ret, r !== 'wrong');
        }
      }
      if (r === 'wrong' && typing) {
        // The test never asks for spelling, so a slip here brings the word back but doesn't mark it weak.
        streak = 0; cur.typo = 1; later(3); Tone.wrong(); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
      } else if (r === 'wrong') {
        streak = 0; cur.misses++; score(CP ? 'words' : s.kind, id, false);
        // A missed word also goes on the weak pile under Cards and lists.
        if (W || CP) Pages.markWord(id, false);
        if (RV) { cur.steps = ['type']; cur.i = 0; }   // the choices have been seen now, so it comes back to be typed
        later(3); Tone.wrong(); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
      } else if (r === 'slow') { streak = 0; cur.slow++; later(2); Store.save(); Tone.almost(); }
      else {
        streak++; best = Math.max(best, streak);
        if (RV && pace === 'slow' && cur.steps.length === 1) cur.steps.push('type');   // hesitated: type it once to fix it
        cur.i++;
        // Knowing the meaning is what earns the tick, so it's saved before any typing.
        if (RV && !typing && cur.i < cur.steps.length) { score('words', id, true); Pages.markWord(id, true); }
        if (cur.i >= cur.steps.length) { if (!cur.misses && !cur.slow) clean++;
          // Sorting alone doesn't earn a tick; it only gives back one lost to a miss just now.
          if (typing ? cur.misses : !CP || cur.steps[0] === 'ssat' || cur.misses) { score(CP ? 'words' : s.kind, id, true); if (W || CP) Pages.markWord(id, true); } }
        else later(4);
        if (r === 'almost') Tone.almost(); else if (quick && Tone.great) Tone.great(); else Tone.right();
        if (streak % 5 === 0) setTimeout(Tone.streak, 200);
      }
      V.setStreak(el, streak);
      // Words: a right answer moves straight on. Only a miss stops to explain.
      if ((W || CP) && r === 'right') { prog(); const me = cur; setTimeout(() => { if (cur === me && el.isConnected && sheet.hidden) render(); }, 420); return; }
      const praise = quick ? ['Brilliant!', 'Superb!', 'Outstanding!', 'Nailed it!', 'Excellent!'] : ['Nice!', 'Great!', 'Correct!', 'You got it!', 'Spot on!'];
      const head = r === 'right' ? praise[Math.floor(Math.random() * praise.length)] + (streak >= 5 && streak % 5 === 0 ? ` ${streak} in a row!` : '')
        : r === 'almost' ? 'Almost! Check the spelling.' : r === 'slow' ? `Right, but it took ${secs} s. Once more, inside ${LIMIT}.` : 'Not quite.';
      let line;
      let wd;
      if (CP) { const w = wd = cur.x.w, a = cur.x.a && !typing && cur.steps[0] !== 'sort' ? cur.x.a : w.synonym; line = `${esc(w.word)} = ${esc(a)}${r === 'right' ? '' : ' · ' + esc(w.meaning)}. Group: <b>${esc(cur.x.g.name)}</b>`; }
      else if (W) { const w = wd = cur.x.w; line = `${esc(w.word)} = ${esc(w.synonym)}${r === 'right' ? '' : ' · ' + esc(w.meaning)}`; }
      else {
        const q = cur.x.q; wd = Data.D.words.find(o => o.word === q.w);
        line = `${esc(q.w)} = ${esc(cur.ans)}${q.m ? ` (${esc(q.m)})` : ''}`;
        if (r === 'wrong') line += chose === q.o ? `. <b>${esc(cap(chose))}</b> is the opposite.` : alike(chose, q.w) ? `. <b>${esc(cap(chose))}</b> only looks like it.` : '';
      }
      // The word's root, so the meaning can be worked out next time. And credit for a question taken from a book.
      if (wd && wd.root && cur.steps[cur.i - (r === 'wrong' ? 0 : 1)] !== 'sort') line += `<span class="vx-root">Root: ${esc(wd.root)}</span>`;
      if (CP && cur.x.book && !typing) line += `<span class="vx-src">Question from Peterson's Master the SSAT &amp; ISEE${cur.x.fix ? ', with its answer corrected' : ''}</span>`;
      sheet.className = 'vx-sheet ' + (r === 'wrong' ? 'bad' : 'good');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${head}</b><p>${line}</p></div><button class="vx-btn ${r === 'wrong' ? 'miss' : 'know'}" data-cont>Continue</button></div>`;
      sheet.hidden = false; sheet.querySelector('[data-cont]').onclick = render; prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      cur = null;
      const pass = clean / items.length >= PASS;
      if (RV) clearCheckpoints(); else if (CP) score('cps', s.items[0].id, pass);
      const V2 = W || CP, t = RV ? { cls: '', mastered: true } : status(s), name = label(s), nx = (W && onward(s)) || nextUp(V2 ? wordPath() : synSets), e = V2 ? wordEstimate() : synEstimate();
      Tone.done(); if (!CP || pass) V.confetti(el);
      const weakG = CP && !RV ? [...new Set(items.map(it => it.x.g))].map(g => ({ g, n: items.filter(it => it.x.g === g && it.misses).length })).filter(x => x.n).sort((a, b) => b.n - a.n) : [];
      // Every half hour of a sitting gets a line of credit, once.
      const g = grind(), mark = Math.floor(g.mins / 30); let cheer = '';
      if (mark < shownMark) shownMark = 0;   // a new sitting
      if (V2 && mark > shownMark && mark >= 1) { shownMark = mark; cheer = `${mark * 30} minutes of focused study in one go, with ${g.learned} new words. Most people stop long before this.`; }
      const oldN = items.filter(it => it.old).length, oldOk = items.filter(it => it.old && !it.misses).length;
      const tough = items.filter(it => it.misses).map(it => V2 ? `<b>${esc(it.x.w.word)}</b> (${esc(it.x.w.synonym)})` : `<b>${esc(it.x.q.w)}</b> (${esc(it.x.q.c[LET.indexOf(it.x.q.a)])})`);
      body.innerHTML = `<div class="vx-end">
        <div class="vx-big">${RV ? 'Review done' : CP && !pass ? 'Not yet' : CP && t.cls !== 'gold' ? esc(name) + ' passed!' : t.cls === 'gold' ? esc(name) + ' locked in' : t.mastered && !was ? esc(name) + ' mastered!' : practice ? 'Practice done' : 'All done'}</div>
        <p>${RV ? 'Words you missed or took longer on come back first, a few hours from now. The ones you know well can wait.' : CP && !pass ? `You need ${Math.ceil(PASS * items.length)} of ${items.length} right first time. ${weakG[0] ? `Look over <b>${esc(weakG[0].g.name)}</b>, then try again.` : ''}` : CP && t.cls !== 'gold' ? 'You can tell these groups apart. Come back in two days to lock it in.' : t.cls === 'gold' ? 'Right again days later. These have stuck.' : t.mastered ? 'Come back in two days and get them right again to lock them in.' : ''}</p>
        <div class="vx-stats"><div><b>${items.length}</b>${W ? 'words' : 'questions'}</div><div><b>${Math.round(clean / items.length * 100)}%</b>right first time</div><div><b>${best}</b>best streak</div></div>
        ${V2 && e.learned >= 8 ? `<p>Estimated mastery: <b>${e.pct}%</b>, about ${e.known} of ${e.total} words.</p>` : !V2 && e.tried >= 20 ? `<p>Estimated: about <b>${e.of30} of 30</b> synonyms on a test.</p>` : ''}
        ${cheer ? `<p class="vb-grind">${esc(cheer)}</p>` : ''}
        ${CP && !RV && oldN ? `<p>Words from earlier groups: <b>${oldOk} of ${oldN}</b> remembered first time.${oldOk < oldN * .8 ? ' The next checkpoints will bring back more of them.' : ''}</p>` : ''}
        ${tough.length ? `<p class="vx-tough">Worth another look: ${tough.join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row">${nx !== s ? `<button class="vx-btn know" data-next>Next: ${esc(label(nx))}</button>` : CP && !RV && !pass ? '<button class="vx-btn know" data-next>Try again</button>' : ''}<button class="vx-btn" data-close2>${V2 ? 'All groups' : 'All sets'}</button></div></div>`;
      const n = body.querySelector('[data-next]'); if (n) { n.onclick = () => V.closeShell(el, key, () => { draw(root, s.kind); intro(nx, host(root)); }); setTimeout(() => n.focus(), 60); }
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); render(); return; }
      if (locked2 || !cur || e.target.matches && e.target.matches('input')) return;
      const k = e.key.toUpperCase(), i = /^[1-5]$/.test(k) ? +k - 1 : W || (CP && cur.steps[0] === 'sort') ? -1 : LET.indexOf(k);
      const b = i >= 0 && body.querySelectorAll('[data-opt]')[i]; if (b) pick(b);
    };
    function close() { clearInterval(timer); if (RV) clearCheckpoints(); V.closeShell(el, key, () => draw(root, s.kind)); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    render();
  }

  window.Verbal = { page, tabs, _status: status, _words: words, _path: wordPath, _units: UNITS, _mix: mix, _load: load, _syn: () => synSets, _wrongs: wrongs, _est: { words: wordEstimate, syn: synEstimate }, _score: score, _near: NEAR, _close: near, _overlap: overlap, _review: reviewSet, _tally: tally, _weak: weak, _ask: ask5, _clear: clearCheckpoints };
})();
