/* The working copy is kept in this browser (localStorage). js/cloud.js backs it up to the account if sign-in is on.
   "Download my results" / "Load my results" write and read one JSON file. */
(function () {
  'use strict';
  // One saved record per person (keyed by email), so a shared computer keeps people apart.
  // Nobody signed in: a guest record in sessionStorage. It survives a refresh and the trip to Google
  // and back, and goes when the tab is closed.
  const PROFILES = 'examroom.profiles', CURRENT = 'examroom.current', GUEST = 'examroom.guest';
  let KEY = null;

  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const read = k => { if (k !== GUEST) return lsGet(k); try { return sessionStorage.getItem(k); } catch (e) { return null; } };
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
    // Already open: keep the live copy, a test may be running on it.
    if (KEY !== 'examroom.data:' + email) load();
    return p;
  }
  function updateProfile(fields) {
    const list = profiles(), e = lsGet(CURRENT);
    const p = list.find(x => x.email === e);
    if (!p) { if ('name' in fields) { state.settings.name = fields.name; save(); } return; }
    Object.assign(p, fields); lsSet(PROFILES, JSON.stringify(list));
  }
  function signOut() { try { localStorage.removeItem(CURRENT); } catch (e) { /* ignore */ } dropGuest(); load(); }
  function dropGuest() { try { sessionStorage.removeItem(GUEST); } catch (e) { /* ignore */ } }
  // The guest record, if there is one, for moving into an account.
  function guestData() { try { return JSON.parse(read(GUEST) || 'null'); } catch (e) { return null; } }
  function hasProgress() {
    return !!(Object.keys(state.attempts).length || Object.keys(state.words).length || Object.keys(state.retries).length
      || state.ideaRuns.length || (state.verbal && (Object.keys(state.verbal.syn || {}).length || Object.keys(state.verbal.ana || {}).length))
      || (state.patterns && Object.keys(state.patterns.qs || {}).length)
      || (state.facts && Object.keys(state.facts.cards || {}).length));
  }
  function displayName(p) { p = p || currentProfile(); if (!p) return state.settings.name || ''; return p.name || p.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }

  function blank() {
    return {
      version: 1,
      updatedAt: 0,
      deleted: {},       // attempt id -> when removed, so sync does not bring it back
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
    const p = currentProfile();
    KEY = p ? 'examroom.data:' + p.email : GUEST;
    try {
      const raw = read(KEY);
      if (raw) { const s = JSON.parse(raw); state = Object.assign(blank(), s); state.settings = Object.assign(blank().settings, s.settings); }
    } catch (e) { console.warn('Could not read saved data', e); }
    return state;
  }

  function save() {
    if (!KEY) return;
    state.updatedAt = Date.now();
    write();
    if (api.onSave) api.onSave();
  }

  function write() {
    try { (KEY === GUEST ? sessionStorage : localStorage).setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) {
      if (!warned) { warned = true; alert('This browser would not save your work. Use "Download my results" on the home page to keep a copy.'); }
      return false;
    }
  }

  // Swap in a synced state without marking it as a new change.
  function replace(s) { if (!KEY) return false; state = Object.assign(blank(), s); return write(); }
  function removeAttempt(id) { delete state.attempts[id]; state.deleted[id] = Date.now(); if (state.active === id) state.active = null; save(); }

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

  const api = window.Store = { onSave: null, replace, removeAttempt, load, save, exportFile, importFile, newId, today, profiles, currentProfile, signIn, signOut, updateProfile, displayName, dropGuest, guestData, hasProgress, get state() { return state; } };
})();
