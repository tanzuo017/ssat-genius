// What you had learned when you sat a test, set against how you did.
//   Synonyms: the word was learned here, met but not learned, or new. Marks on the new ones are the guessing power.
//   Analogies: the same, from the listed words in the question and its right answer. Everyday words alone say nothing, so those are left out.
//   Maths: the question's pattern was right in practice, still being practised, or new.
// The answer is saved with the attempt when it ends (att.met), so learning a word later doesn't rewrite an old report.
// Attempts from before this was added are worked out from the dates words were learned.
(function () {
  'use strict';
  const LUCK = 20;     // five choices: blind guessing gets one in five
  const ENOUGH = 8;    // fewer new words than this is too few to judge
  const text = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' ').trim().toLowerCase();
  // Roots for test words that are not in the vocabulary list, only where a part really points to the meaning.
  const MORE = {
    aboriginal: 'origin (beginning)', avert: 'a (away) + vert (turn)', bellicose: 'bell (war)', collaborate: 'co (together) + labor (work)',
    comprehensible: 'com (together) + prehens (grasp)', convert: 'con (with) + vert (turn)', dehydrated: 'de (away) + hydr (water)', exhilarate: 'ex (thoroughly) + hilar (cheerful)',
    illumination: 'il (in) + lumin (light)', imprudent: 'im (not) + prudent (wise)', impertinent: 'im (not) + pertinent (fitting)', memento: 'mem (remember)', motive: 'mot (move)',
    preserve: 'pre (before) + serv (keep)', retain: 're (back) + tain (hold)', retort: 're (back) + tort (twist)', solitary: 'sol (alone)',
    stringent: 'string (draw tight)', synthesis: 'syn (together) + thes (put)', tacit: 'tac (silent)', venerable: 'vener (respect) + able'
  };

  let LIST = null;
  function listed(w) {
    if (!LIST) LIST = new Map(Data.D.words.map(o => [o.word.toLowerCase(), o]));
    if (LIST.has(w)) return LIST.get(w);
    // endorsement → endorse, debilitated → debilitate, listlessness → listless
    for (const [end, put] of [['ness', ''], ['ment', ''], ['ly', ''], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['ing', ''], ['ing', 'e']])
      if (w.endsWith(end) && w.length - end.length > 3 && LIST.has(w.slice(0, -end.length) + put)) return LIST.get(w.slice(0, -end.length) + put);
    return null;
  }
  const verbal = () => Store.state.verbal || {};
  const learnedBy = (r, at) => !!r && r.lvl >= 1 && (r.t1 || r.at || 0) <= at;
  const triedBy = (r, at) => !!r && (learnedBy(r, at) || (r.miss || Infinity) <= at);
  function wordState(w, at) {
    const o = listed(w), r = o && (verbal().words || {})[o.word.toLowerCase()];
    return learnedBy(r, at) ? 'known' : triedBy(r, at) ? 'met' : 'new';
  }
  function patternState(code, at) {
    const P = Store.state.patterns || {}, t = (P.tries || {})[code], F = Object.keys(P.forms || {}).filter(k => k.split('#')[0] === code).map(k => P.forms[k]);
    const good = F.filter(f => learnedBy(f, at)).length, lost = F.some(f => !learnedBy(f, at) && (f.miss || Infinity) <= at), tried = !!t && t.at <= at;
    return !lost && (good || (tried && t.v === 'skip')) ? 'known' : lost || good || tried ? 'met' : 'new';
  }
  // before: words and questions already seen in an earlier test
  function stateOf(q, at, before) {
    if (q.type === 'maths') return q.pattern ? patternState(q.pattern, at) : null;
    if (q.type === 'synonym') {
      const s = wordState(text(q.stem_html), at); if (s !== 'new') return s;
      const S = verbal().syn || {}, seen = [q.id, q.src].some(id => id && triedBy(S[id], at));
      return seen || before.has(text(q.stem_html)) ? 'met' : 'new';
    }
    if (q.type === 'analogy') {
      const all = (text(q.stem_html) + ' ' + text(q.choices_html['ABCDE'.indexOf(q.answer)])).split(/[^a-z-]+/).filter(w => w.length > 3 && listed(w));
      if (!all.length) return null;
      const s = [...new Set(all)].map(w => wordState(w, at));
      if (s.every(x => x === 'known')) return 'known';
      return s.includes('new') && !before.has(q.src || q.id) ? 'new' : 'met';
    }
    return null;
  }
  const keyOf = q => q.type === 'synonym' ? text(q.stem_html) : q.src || q.id;
  const done = () => Object.values(Store.state.attempts).filter(Analysis.finished).sort((a, b) => a.finishedAt - b.finishedAt);
  function seenBefore(att) {
    const out = new Set();
    done().forEach(a => { if (a.id !== att.id && a.finishedAt < att.finishedAt) Analysis.summarize(a).rows.forEach(r => out.add(keyOf(r.q))); });
    return out;
  }
  const rootsBy = at => Object.entries(verbal().roots || {}).filter(([, r]) => learnedBy(r, at)).map(([id]) => id);
  function work(att, rows) {
    const before = seenBefore(att), q = {};
    rows.forEach(r => { const s = stateOf(r.q, att.finishedAt, before); if (s) q[r.q.id] = s; });
    return { q, roots: rootsBy(att.finishedAt) };
  }
  // Called once, as an attempt ends. A learned word missed on a test goes to the front of the vocabulary review.
  function finish(att) {
    const rows = Analysis.summarize(att).rows; att.met = work(att, rows);
    rows.forEach(r => {
      if (r.q.type !== 'synonym' || r.status === 'right' || att.met.q[r.q.id] !== 'known') return;
      const o = listed(text(r.q.stem_html)), k = o && (verbal().words || {})[o.word.toLowerCase()];
      if (k) { k.run = 0; k.ra = att.finishedAt; }
    });
  }

  // ------------------------------------------------------------ roots
  // The taught word parts (not endings) inside a word: [{ id, part, sense }]
  let PARTS = null;
  function useParts(sets) {
    if (PARTS || !sets) return;
    PARTS = sets.flatMap(s => s.items).filter(p => p.k !== 'suf').map(p => ({ id: p.id, k: p.k, t: p.f.replace(/\s*\(\d\)/, '').split(/[,()]/).map(x => x.trim().replace(/^-|-$/g, '').toLowerCase()).filter(Boolean) }));
  }
  function rootOf(w) { const o = listed(w); return MORE[w] || (o && o.root) || ''; }
  function partsOf(w) {
    if (!PARTS) return [];
    return [...rootOf(w).toLowerCase().matchAll(/([a-z]+) \(/g)].map(m => m[1]).map(x => PARTS.find(p => p.t.includes(x)) || (x.length > 3 && PARTS.find(p => p.k === 'root' && p.t.some(t => t.length > 3 && (t.startsWith(x) || x.startsWith(t)))))).filter(Boolean).map(p => p.id);
  }

  // ------------------------------------------------------------ sums
  const tally = rows => { const c = { n: rows.length, right: 0, wrong: 0, blank: 0 }; rows.forEach(r => c[r.status]++); c.tried = c.right + c.wrong; c.pct = c.tried ? Math.round(c.right / c.tried * 100) : null; c.net = c.right - c.wrong / 4; return c; };
  function rowsOf(att) {
    const rows = Analysis.summarize(att).rows, m = att.met || work(att, rows);
    return rows.filter(r => m.q[r.q.id]).map(r => {
      const o = { r, status: r.status, type: r.q.type, state: m.q[r.q.id] };
      if (o.type === 'synonym') { o.word = text(r.q.stem_html); o.root = rootOf(o.word); const p = partsOf(o.word); o.clue = p.length > 0; o.had = p.some(id => m.roots.includes(id)); }
      return o;
    });
  }
  function read(att) {
    const here = rowsOf(att), all = done().flatMap(a => a.id === att.id ? here : rowsOf(a));
    const sum = L => {
      const pick = (t, s) => tally(L.filter(o => o.type === t && o.state === s)), fresh = L.filter(o => o.type === 'synonym' && o.state === 'new');
      return { synonym: { known: pick('synonym', 'known'), met: pick('synonym', 'met'), new: pick('synonym', 'new') }, analogy: { known: pick('analogy', 'known'), met: pick('analogy', 'met'), new: pick('analogy', 'new') },
        maths: { known: pick('maths', 'known'), met: pick('maths', 'met'), new: pick('maths', 'new') },
        clue: tally(fresh.filter(o => o.clue)), had: tally(fresh.filter(o => o.had)), plain: tally(fresh.filter(o => !o.clue)) };
    };
    return { rows: here, here: sum(here), all: sum(all) };
  }

  // ------------------------------------------------------------ the report section
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = { synonym: ['Words you had learned', 'Words met but not learned yet', 'New words'], analogy: ['Analogies: words you had learned', 'Analogies: with a word still being learned', 'Analogies: with a new word'], maths: ['Maths: patterns you had right in practice', 'Maths: patterns still in practice', 'Maths: patterns not practised yet'] };
  // One line on how much root practice the results ask for.
  function advice(A, H) {
    const g = A.synonym.new, c = A.clue, lost = c.n - c.right, hadLost = A.had.n - A.had.right;
    if (!g.n) return 'No new words came up, so there was nothing to guess.';
    if (g.n < ENOUGH) return `Only ${g.n} new word${g.n === 1 ? '' : 's'} so far. It takes about ${ENOUGH} before this says much.`;
    if (g.tried < g.n / 2) return `You left ${g.blank} of ${g.n} new words blank. If you can cross out even one choice, guess.`;
    if (PARTS && lost) {
      const s = `${lost} of the ${g.n - g.right} new words you didn't get had a root you can use.`;
      if (hadLost * 2 > lost) return `${s} You had already learned the root in ${hadLost} of them, so practise using roots, not more of them.`;
      return lost * 3 >= g.n - g.right ? `${s} Most of those roots are ones you haven't learned yet, so more root practice should pay off.` : `${s} Roots would help a little, but learning more words will help more.`;
    }
    return g.pct >= 60 ? 'You guess new words well. Keep going with new words.' : 'Learning more words will help most here.';
  }
  function html(att) {
    const D = read(att), H = D.here, A = D.all, tile = Report.tile, of = c => c.n ? `${c.right} of ${c.n}` : '—';
    if (!D.rows.length) return '';
    let h = '<h2>What you had learned, and what was new</h2>', g = H.synonym.new;
    if (Object.values(H.synonym).some(c => c.n)) {
      h += `<div class="tiles">${tile('Guessing power', g.pct == null ? '—' : g.pct + '%', g.tried ? `${g.right} of ${g.tried} new words you tried · luck alone is ${LUCK}%` : 'no new words tried')}
        ${PARTS ? tile('New, with a root to use', of(H.clue), `you'd learned the root in ${H.had.n}`) + tile('New, no root to use', of(H.plain), 'context and elimination only') : ''}
        ${A.synonym.new.n > g.n ? tile('Guessing power, all tests', A.synonym.new.pct == null ? '—' : A.synonym.new.pct + '%', `${A.synonym.new.right} of ${A.synonym.new.tried} tried`) : ''}</div>`;
      const say = advice(A, H); h += `<p><b>${say}</b>${/practise using roots|more root practice/.test(say) ? ' <a href="#words/roots">Practise roots</a>' : /earning more words|new words\.$/.test(say) ? ' <a href="#words">Learn words</a>' : ''}</p>`;
    }
    h += '<table class="r"><tr><th></th><th class="num">Right</th><th class="num">Wrong</th><th class="num">Blank</th><th class="num">Marks</th><th class="num">In all tests so far</th></tr>';
    ['synonym', 'analogy', 'maths'].forEach(t => ['known', 'met', 'new'].forEach((s, i) => { const c = H[t][s]; if (c.n) h += `<tr><td>${NAMES[t][i]}</td><td class="num">${c.right} of ${c.n}</td><td class="num">${c.wrong}</td><td class="num">${c.blank}</td><td class="num">${String(+c.net.toFixed(2)).replace('-', '−')}</td><td class="num">${of(A[t][s])}</td></tr>`; }));
    h += '</table>';
    const miss = D.rows.filter(o => o.status !== 'right'), ans = o => text(o.r.q.choices_html['ABCDE'.indexOf(o.r.q.answer)]);
    const slip = miss.filter(o => o.type === 'synonym' && o.state === 'known'), pats = [...new Set(miss.filter(o => o.type === 'maths' && o.state === 'known').map(o => o.r.q.pattern))], fresh = miss.filter(o => o.type === 'synonym' && o.state === 'new').sort((a, b) => b.clue - a.clue);
    if (slip.length) h += `<p><b>Learned, but missed here:</b> ${slip.map(o => `${esc(o.word)} (${esc(ans(o))})`).join(', ')}. ${att.met ? 'They come first in your next vocabulary review.' : ''}</p>`;
    if (pats.length) h += `<p><b>Patterns you had right in practice, but missed here:</b> ${pats.map(c => `${c} ${esc((Data.pattern(c) || {}).name || '')}`).join(', ')}.</p>`;
    if (fresh.length) h += `<details class="q"><summary>New words you didn't get (${fresh.length})</summary><table class="r"><tr><th>Word</th><th>Meaning</th><th>Root</th></tr>${fresh.map(o => `<tr><td>${esc(o.word)}</td><td>${esc(ans(o))}</td><td>${esc(o.root)}${o.had ? ' <span class="muted">(learned)</span>' : ''}</td></tr>`).join('')}</table></details>`;
    return h;
  }
  // Fills the box at once, then again with the roots once their list has loaded.
  function fill(box, att) {
    if (!box) return; box.innerHTML = html(att);
    if (!PARTS && window.Roots) Roots._load(err => { if (!err) { useParts(Roots._sets()); if (box.isConnected) box.innerHTML = html(att); } });
  }
  window.Known = { finish, read, fill, _state: stateOf, _parts: partsOf, _use: useParts, _more: MORE, _listed: listed, _html: html, _advice: advice };
})();
