/* Everything is kept in this browser (localStorage). Nothing is sent anywhere.
   "Download my results" / "Load my results" write and read one JSON file. */
(function () {
  'use strict';
  // One saved record per person (keyed by email), so a shared computer keeps people apart.
  const PROFILES = 'examroom.profiles', CURRENT = 'examroom.current';
  let KEY = null;

  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const norm = e => String(e || '').trim().toLowerCase();

  function profiles() { try { return JSON.parse(lsGet(PROFILES) || '[]'); } catch (e) { return []; } }
  function currentProfile() { const e = lsGet(CURRENT); return e ? profiles().find(p => p.email === e) || null : null; }
  function signIn(email, name) {
    email = norm(email);
    const list = profiles();
    let p = list.find(x => x.email === email);
    if (!p) { p = { email, name: (name || '').trim(), createdAt: Date.now() }; list.push(p); }
    else if (name && name.trim()) p.name = name.trim();
    lsSet(PROFILES, JSON.stringify(list));
    lsSet(CURRENT, email);
    KEY = 'examroom.data:' + email;
    load();
    return p;
  }
  function updateProfile(fields) {
    const list = profiles(), e = lsGet(CURRENT);
    const p = list.find(x => x.email === e); if (!p) return;
    Object.assign(p, fields); lsSet(PROFILES, JSON.stringify(list));
  }
  function signOut() { try { localStorage.removeItem(CURRENT); } catch (e) { /* ignore */ } KEY = null; state = blank(); }
  function displayName(p) { p = p || currentProfile(); if (!p) return ''; return p.name || p.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }

  function blank() {
    return {
      version: 1,
      settings: { grade: null, tutorialDone: false, examDate: null },
      attempts: {},      // id -> attempt (full test, one section, or paper marking)
      active: null,      // id of the attempt in progress
      words: {},         // word -> { weak, goodDays: [yyyy-mm-dd], seen, lastMark }
      retries: {},       // question id -> [{ date, correct }]
      ideaRuns: []       // { date, idea, typed, matched }
    };
  }

  let state = blank();
  let warned = false;

  function load() {
    state = blank();
    if (!KEY) { const p = currentProfile(); if (p) KEY = 'examroom.data:' + p.email; }
    if (!KEY) return state;
    try {
      const raw = lsGet(KEY);
      if (raw) { const s = JSON.parse(raw); state = Object.assign(blank(), s); state.settings = Object.assign(blank().settings, s.settings); }
    } catch (e) { console.warn('Could not read saved data', e); }
    return state;
  }

  function save() {
    if (!KEY) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) {
      if (!warned) { warned = true; alert('This browser would not save your work. Use "Download my results" on the home page to keep a copy.'); }
    }
  }

  function exportFile() {
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'exam-room-results-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function importFile(file, done) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const s = JSON.parse(r.result);
        if (!s || typeof s !== 'object' || !s.attempts) throw new Error('Not an Exam Room results file');
        state = Object.assign(blank(), s);
        save(); done(null);
      } catch (e) { done(e); }
    };
    r.readAsText(file);
  }

  function newId(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  window.Store = { load, save, exportFile, importFile, newId, today, profiles, currentProfile, signIn, signOut, updateProfile, displayName, get state() { return state; } };
})();
