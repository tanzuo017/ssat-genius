/* Google sign-in and results sync through Supabase.
   Off until THEME.supabaseKey is set (theme.js), and off when the site is opened as a file.
   localStorage stays the working copy; the account holds a merged backup of it. */
(function () {
  'use strict';
  const T = window.THEME;
  const enabled = !!(T.supabaseUrl && T.supabaseKey) && window.location.protocol !== 'file:';
  let client = null, user = null, timer = 0, queue = Promise.resolve(), error = '';

  // Maths patterns: a miss on either device clears ticks earned before it; otherwise the most ticks win.
  function mergeForm(x, y) {
    if (!x || !y) return x || y;
    const miss = Math.max(x.miss || 0, y.miss || 0);
    const ticks = r => {
      const at = r.at || 0;
      if (!r.lvl || at <= miss) return { lvl: 0, at: 0 };
      if (r.lvl === 2 && r.t1 && r.t1 <= miss) return { lvl: 1, at, t1: at }; // only the later tick survives the miss
      return r.t1 ? { lvl: r.lvl, at, t1: r.t1 } : { lvl: r.lvl, at };
    };
    const p = ticks(x), q = ticks(y);
    const best = p.lvl !== q.lvl ? (p.lvl > q.lvl ? p : q) : p.at <= q.at ? p : q;
    const out = Object.assign({}, best);
    if (x.seen || y.seen) out.seen = 1;
    if (miss) out.miss = miss;
    const first = [x, y].filter(r => r.first != null); // synonyms: was the first try right? Two first tries: count the miss
    if (first.length) out.first = Math.min(...first.map(r => r.first));
    // Hidden study signals (see verbal.js and patterns.js): latest time stamps win, counts take the larger.
    ['slow', 'quick', 'tired', 'mxat'].forEach(k => { const v = Math.max(x[k] || 0, y[k] || 0); if (v) out[k] = v; });
    ['mxn', 'mxr'].forEach(k => { const v = Math.max(x[k] || 0, y[k] || 0); if (v) out[k] = v; });
    // Vocabulary: the run belongs to whichever side asked the word last.
    const l = (x.ra || 0) >= (y.ra || 0) ? x : y; if (l.ra) { out.ra = l.ra; out.run = l.run; }
    return out;
  }
  // The learner's recent answer times and how well older items held up in mixed practice: keep the longer record.
  const longer = (a, b) => ((a || []).length >= (b || []).length ? a : b) || [];
  function mergeStats(x, y) {
    const out = {};
    Object.keys(Object.assign({}, x, y)).forEach(k => { out[k] = longer((x || {})[k], (y || {})[k]); });
    return out;
  }
  function mergeQ(x, y) {
    if (!x || !y) return x || y;
    const out = { n: Math.max(x.n || 0, y.n || 0), t: Math.max(x.t || 0, y.t || 0) };
    if (x.ok || y.ok) out.ok = 1;
    return out;
  }
  const each = (a, b, f) => { const out = {}; Object.keys(Object.assign({}, a, b)).forEach(k => { out[k] = f((a || {})[k], (b || {})[k]); }); return out; };
  // Analogies: ticks as above; the later mixed score is kept.
  function mergeAna(x, y) {
    const out = each(x, y, mergeForm), m = [x && x.mix, y && y.mix].filter(Boolean).sort((a, b) => b.at - a.at)[0];
    if (m) out.mix = m; else delete out.mix;
    return out;
  }
  function mergeVerbal(x, y) {
    return { words: each(x && x.words, y && y.words, mergeForm), syn: each(x && x.syn, y && y.syn, mergeForm), cps: each(x && x.cps, y && y.cps, mergeForm), roots: each(x && x.roots, y && y.roots, mergeForm), ana: mergeAna(x && x.ana, y && y.ana),
      pace: mergeStats(x && x.pace, y && y.pace), ret: longer(x && x.ret, y && y.ret) };
  }
  function mergePatterns(x, y) {
    const later = (a, b) => (!a || !b ? a || b : (b.at || 0) > (a.at || 0) ? b : a);
    return { tries: each(x && x.tries, y && y.tries, later), forms: each(x && x.forms, y && y.forms, mergeForm), qs: each(x && x.qs, y && y.qs, mergeQ), pace: longer(x && x.pace, y && y.pace), ret: longer(x && x.ret, y && y.ret) };
  }

  // Quick facts: ticks as above, with the latest thinking time; the newer voice training wins.
  function mergeFacts(x, y) {
    if (!x || !y) return x || y;
    const card = (a, b) => { const out = mergeForm(a, b); if (!a || !b) return out; const l = Math.max(a.at || 0, a.miss || 0) > Math.max(b.at || 0, b.miss || 0) ? a : b; const ms = l.ms || a.ms || b.ms; if (ms) out.ms = ms; if (l.q) out.q = l.q; return out; };
    const v = !x.voice || !y.voice ? x.voice || y.voice : (x.voice.at || 0) > (y.voice.at || 0) ? x.voice : y.voice;
    return Object.assign({}, x, y, { cards: each(x.cards, y.cards, card) }, v ? { voice: v } : {});
  }

  // Vocabulary: days known on either side add up, unless the newer side has just missed the word.
  function mergeWord(old, neu) {
    if (!old || !neu) return old || neu;
    if (neu.weak) return Object.assign({}, old, neu);
    const days = [...new Set([...(old.goodDays || []), ...(neu.goodDays || [])])].sort();
    return Object.assign({}, old, neu, { goodDays: days, weak: !!old.weak && days.length < (T.wordCorrectDaysToClear || 2) });
  }

  // Combine two saved states. The more recently saved one wins a clash,
  // except that a finished attempt is never replaced by an unfinished copy of it.
  function merge(a, b) {
    if (!b) return a;
    const [old, neu] = (a.updatedAt || 0) <= (b.updatedAt || 0) ? [a, b] : [b, a];
    const out = Object.assign({}, old, neu);
    out.settings = Object.assign({}, old.settings);
    Object.entries(neu.settings || {}).forEach(([k, v]) => { if (v != null && v !== false) out.settings[k] = v; });
    out.deleted = Object.assign({}, old.deleted, neu.deleted);
    out.attempts = Object.assign({}, old.attempts);
    Object.entries(neu.attempts || {}).forEach(([id, att]) => {
      const was = out.attempts[id];
      if (!(was && was.phase === 'complete' && att.phase !== 'complete')) out.attempts[id] = att;
    });
    Object.keys(out.deleted).forEach(id => delete out.attempts[id]);
    const open = id => !!(id && out.attempts[id] && out.attempts[id].phase !== 'complete');
    out.active = open(neu.active) ? neu.active : open(old.active) ? old.active : null;
    out.words = {};
    Object.keys(Object.assign({}, old.words, neu.words)).forEach(w => { out.words[w] = mergeWord((old.words || {})[w], (neu.words || {})[w]); });
    if (old.patterns || neu.patterns) out.patterns = mergePatterns(old.patterns, neu.patterns);
    if (old.facts || neu.facts) out.facts = mergeFacts(old.facts, neu.facts);
    if (old.verbal || neu.verbal) out.verbal = mergeVerbal(old.verbal, neu.verbal);
    // The study plan: the newer choices win, and ticks from the same day's list on either device are both kept.
    if (old.plan || neu.plan) {
      const p = old.plan || {}, q = neu.plan || {};
      out.plan = Object.assign({}, p, q);
      if (p.day && p.day === q.day && p.key === q.key) out.plan = Object.assign(out.plan, { days: p.days, ticks: Object.assign({}, p.ticks, q.ticks) });
    }
    const union = (x, y) => [...new Map([...(x || []), ...(y || [])].map(v => [JSON.stringify(v), v])).values()];
    out.retries = {};
    Object.keys(Object.assign({}, old.retries, neu.retries)).forEach(q => { out.retries[q] = union((old.retries || {})[q], (neu.retries || {})[q]); });
    out.ideaRuns = union(old.ideaRuns, neu.ideaRuns);
    return out;
  }

  // Only ever read or write while the browser's profile is the signed-in account.
  const mine = () => !!user && !!Store.currentProfile() && Store.currentProfile().email === user.email;

  async function fetchRemote() {
    const { data, error: e } = await client.from('user_data').select('data').eq('user_id', user.id).maybeSingle();
    if (e) throw e;
    return data ? data.data : null;
  }

  // apply=true also updates this browser. Never done during a test: the exam holds live objects.
  function sync(apply) {
    queue = queue.then(async () => {
      if (!mine()) return;
      const id = user.id;
      const remote = await fetchRemote();
      if (!mine() || user.id !== id) return;
      const merged = merge(Store.state, remote);
      const st = Store.state, running = st.active && st.attempts[st.active];
      if (apply && !running) Store.replace(merged);
      const { error: e } = await client.from('user_data').upsert({ user_id: id, data: merged, updated_at: new Date().toISOString() });
      if (e) throw e;
    }).catch(e => console.warn('Could not sync results', e));
    return queue;
  }

  function schedule() {
    if (!user || timer) return;
    timer = setTimeout(() => { timer = 0; sync(false); }, 10000);
  }
  function flush() { if (timer) { clearTimeout(timer); timer = 0; return sync(false); } return queue; }

  // Coming back from Google: return to the page the visitor left, before the first page is drawn.
  const BACK = 'examroom.back';
  if (enabled && /[?&](code|error)=/.test(window.location.search || '')) {
    try {
      const back = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK);
      if (back) window.history.replaceState(null, '', window.location.pathname + window.location.search + back);
    } catch (e) { /* ignore */ }
  }

  // Move what was done before signing in into the account, then clear the guest copy.
  function adoptGuest() {
    const g = Store.guestData();
    if (!g) return;
    const named = g.settings && g.settings.name;
    if (g.settings) delete g.settings.name;
    if (Store.replace(merge(Store.state, g))) { Store.dropGuest(); if (named) Store.updateProfile({ name: named }); }
  }
  const announce = () => window.dispatchEvent(new Event('examroom:signin'));

  async function init() {
    if (!enabled || !window.supabase) return;
    const q = new URLSearchParams(window.location.search);
    error = q.get('error_description') || '';
    client = window.supabase.createClient(T.supabaseUrl, T.supabaseKey, { auth: { flowType: 'pkce' } });
    const { data, error: e } = await client.auth.getSession(); // also completes the return from Google
    if (q.has('code') || q.has('error')) window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    const u = data && data.session && data.session.user;
    if (!u) {
      // A profile made without Google must sign in properly. Stay put if the check itself failed or a test is open.
      // Guests carry on as they are: nothing to redraw, and a test may be running.
      if (!e && !Store.state.active && Store.currentProfile()) { Store.signOut(); announce(); } else if (error) announce();
      return;
    }
    user = { id: u.id, email: String(u.email).trim().toLowerCase() };
    const meta = u.user_metadata || {};
    const known = Store.profiles().find(p => p.email === user.email);
    const cur = Store.currentProfile(), fresh = !cur || cur.email !== user.email;
    Store.signIn(user.email, known && known.name ? '' : meta.full_name || meta.name || '');
    adoptGuest();
    if (fresh) announce();
    await sync(true);
    Store.onSave = schedule;
    if (window.location.hash !== '#exam') announce(); // leave a running test alone
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
      else sync(true).then(() => { if (window.location.hash !== '#exam') announce(); });
    });
  }

  async function signInWithGoogle() {
    if (!client) throw new Error('Sign-in could not load. Check your connection and reload.');
    try { sessionStorage.setItem(BACK, ['', '#welcome'].includes(window.location.hash) ? '#home' : window.location.hash); } catch (e) { /* ignore */ }
    const { error: e } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + window.location.pathname } });
    if (e) throw e;
  }

  async function signOut() {
    if (client && user) {
      await flush();
      Store.onSave = null; user = null;
      await client.auth.signOut({ scope: 'local' }).catch(e => console.warn('Sign out', e));
    }
    Store.signOut();
  }

  window.Cloud = { enabled, init, signInWithGoogle, signOut, merge, adoptGuest, get error() { return error; } };
})();
