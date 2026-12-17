// Vocabulary: Focus mode (one big zoomable flip card) and Test mode (Quizlet-style Learn with
// repetition and Duolingo-style feedback sounds). Both open full screen over the app.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ Synthesised feedback sounds
  let ac = null;
  const muted = () => (window.Fx ? Fx.Sound.muted : false);
  function ctx() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function note(f, t0, dur, type, vol, slideTo) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, c.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(0, c.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02);
  }
  const Tone = {
    right() { if (muted()) return; note(784, 0, .14, 'triangle', .22); note(1175, .085, .28, 'triangle', .2); note(2350, .085, .2, 'sine', .04); },
    almost() { if (muted()) return; note(659, 0, .14, 'triangle', .18); note(880, .09, .22, 'triangle', .14); },
    wrong() { if (muted()) return; note(311, 0, .16, 'square', .05, 280); note(233, .12, .3, 'square', .05, 207); },
    streak() { if (muted()) return; [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .06, .22, 'triangle', .16)); },
    done() { if (muted()) return; [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .35, 'triangle', .18)); [1047, 1319, 1568].forEach(f => note(f, .5, .9, 'sine', .07)); },
    tick() { if (muted()) return; note(1400, 0, .04, 'sine', .05); },
    flip() { if (muted()) return; if (window.Fx) Fx.Sound.play('flip'); else note(900, 0, .05, 'sine', .05); }
  };

  // ------------------------------------------------------------ Shared shell
  function shell(kind, title) {
    const el = document.createElement('div');
    el.className = 'vx vx-' + kind;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="vx-top">
        <button class="vx-x" data-close aria-label="Close">×</button>
        <div class="vx-bar"><i data-prog></i></div>
        <div class="vx-tools">
          <span class="vx-streak" data-streak hidden></span>
          ${kind === 'focus' ? '<button class="vx-tool" data-zoom="-1" aria-label="Zoom out">A−</button><button class="vx-tool" data-zoom="1" aria-label="Zoom in">A+</button>' : ''}
          <button class="vx-tool" data-snd aria-label="Sound"></button>
        </div>
      </div><div class="vx-body" data-body></div><div class="vx-sheet" data-sheet hidden></div>`;
    document.body.appendChild(el);
    document.documentElement.classList.add('vx-open');
    if (window.__lenis) window.__lenis.stop();
    const snd = el.querySelector('[data-snd]');
    const paint = () => { snd.textContent = muted() ? 'Sound off' : 'Sound on'; snd.classList.toggle('off', muted()); };
    paint();
    snd.onclick = () => { if (window.Fx) Fx.Sound.muted = !Fx.Sound.muted; paint(); if (!muted()) Tone.tick(); };
    requestAnimationFrame(() => el.classList.add('in'));
    return el;
  }
  function closeShell(el, keyHandler, after) {
    document.removeEventListener('keydown', keyHandler);
    el.classList.remove('in');
    document.documentElement.classList.remove('vx-open');
    if (window.__lenis) window.__lenis.start();
    setTimeout(() => { el.remove(); if (after) after(); }, 260);
  }
  function setStreak(el, n) {
    const s = el.querySelector('[data-streak]');
    s.hidden = n < 2;
    s.textContent = n + ' in a row';
    s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump');
  }
  function confetti(el) {
    if (reduce()) return;
    const c = ['#f5c330', '#d4432c', '#1e2127', '#f9d45c', '#58a55c'];
    const w = document.createElement('div'); w.className = 'vx-conf';
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = c[i % c.length];
      p.style.animationDelay = Math.random() * .3 + 's'; p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      w.appendChild(p);
    }
    el.appendChild(w); setTimeout(() => w.remove(), 2200);
  }

  // ------------------------------------------------------------ Focus mode
  function focus(deck, opts) {
    const el = shell('focus', 'Focus mode');
    const body = el.querySelector('[data-body]');
    let queue = deck.slice(), i = 0, flipped = false, known = 0, total = deck.length, streak = 0;
    let zoom = +(localStorage.getItem('examroom.vxzoom') || 1);
    const setZoom = d => { zoom = Math.min(2, Math.max(.7, Math.round((zoom + d * .15) * 100) / 100)); el.style.setProperty('--z', zoom); try { localStorage.setItem('examroom.vxzoom', zoom); } catch (e) { /* ignore */ } };
    setZoom(0);
    el.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => { setZoom(+b.dataset.zoom); Tone.tick(); });

    function draw() {
      el.querySelector('[data-prog]').style.width = (known / total * 100) + '%';
      if (i >= queue.length) return finish();
      const w = queue[i];
      body.innerHTML = `<div class="fc-meta">${known} of ${total} known · ${queue.length - i} to go</div>
        <div class="fc" data-card tabindex="0" aria-label="Flashcard, press space to flip">
          <div class="fc-in${flipped ? ' flip' : ''}">
            <div class="fc-face"><div class="fc-word">${esc(w.word)}</div><div class="fc-pos">${esc(w.part_of_speech || '')}</div><div class="fc-hint">Tap or press space to flip</div></div>
            <div class="fc-face back"><div class="fc-syn">${esc(w.synonym)}</div><div class="fc-mean">${esc(w.meaning || '')}</div>${w.family ? `<div class="fc-fam">Family: ${esc(w.family)}</div>` : ''}</div>
          </div>
        </div>
        <div class="fc-acts">
          <button class="vx-btn miss" data-k="0"><span>←</span> Still learning</button>
          <button class="vx-btn know" data-k="1">Know it <span>→</span></button>
        </div>
        <div class="fc-keys">Space flip · ← → mark · − + zoom · Esc exit</div>`;
      const card = body.querySelector('[data-card]');
      card.onclick = flip;
      body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => answer(b.dataset.k === '1'));
    }
    function flip() { flipped = !flipped; Tone.flip(); const inner = body.querySelector('.fc-in'); if (inner) inner.classList.toggle('flip', flipped); }
    function answer(knew) {
      const w = queue[i];
      opts.mark(w.key, knew);
      const card = body.querySelector('.fc');
      if (knew) { known++; streak++; Tone.right(); if (streak % 5 === 0) setTimeout(Tone.streak, 180); }
      else { streak = 0; Tone.wrong(); queue.splice(Math.min(queue.length, i + 4), 0, w); }
      setStreak(el, streak);
      if (card) card.classList.add(knew ? 'out-r' : 'out-l');
      setTimeout(() => { i++; flipped = false; draw(); }, reduce() ? 0 : 230);
    }
    function finish() {
      Tone.done(); confetti(el);
      el.querySelector('[data-prog]').style.width = '100%';
      body.innerHTML = `<div class="vx-end"><div class="vx-big">All ${total} cards done</div><p>Cards you marked "still learning" came back until you knew them.</p>
        <div class="vx-row"><button class="vx-btn know" data-again>Go again</button><button class="vx-btn" data-close2>Back to Vocabulary</button></div></div>`;
      body.querySelector('[data-again]').onclick = () => { queue = shuffle(deck.slice()); i = 0; known = 0; streak = 0; setStreak(el, 0); draw(); };
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (i >= queue.length) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
      else if (e.key === 'ArrowRight') answer(true);
      else if (e.key === 'ArrowLeft') answer(false);
      else if (e.key === '+' || e.key === '=') setZoom(1);
      else if (e.key === '-' || e.key === '_') setZoom(-1);
    };
    function close() { closeShell(el, key, opts.onClose); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    draw();
  }

  // ------------------------------------------------------------ Test mode (Learn)
  // Each word must be answered right twice: first as multiple choice, then by typing it.
  // A miss sends the word back a few places in the queue, so it comes round again soon.
  function lev(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function test(deck, opts) {
    const el = shell('test', 'Test mode');
    const body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]');
    const pool = opts.pool;
    let items = deck.map(w => ({ w, level: 0, misses: 0 }));
    let queue = shuffle(items.slice()), cur = null, locked = false, streak = 0, best = 0, right = 0, asked = 0;
    const total = items.length * 2;
    const done = () => items.reduce((s, it) => s + it.level, 0);

    function distractors(w, field) {
      const others = shuffle(pool.filter(o => o.key !== w.key && o.family !== w.family && o[field]));
      const seen = new Set([w[field].toLowerCase()]); const out = [];
      for (const o of others) { const v = o[field]; if (!seen.has(v.toLowerCase())) { seen.add(v.toLowerCase()); out.push(v); } if (out.length === 3) break; }
      return out;
    }
    function next() {
      el.querySelector('[data-prog]').style.width = (done() / total * 100) + '%';
      sheet.hidden = true; sheet.className = 'vx-sheet'; locked = false;
      if (!queue.length) return finish();
      cur = queue.shift();
      const w = cur.w;
      if (cur.level === 0) {
        // word → synonym, or (for variety) meaning → word
        const flipQ = Math.random() < .35;
        const answerText = flipQ ? w.word : w.synonym;
        const choices = shuffle([answerText, ...distractors(w, flipQ ? 'word' : 'synonym')]);
        cur.ans = answerText;
        body.innerHTML = `<div class="q-kind">${flipQ ? 'Which word means this?' : 'Choose the closest synonym'}</div>
          <div class="q-prompt">${flipQ ? esc(w.meaning || w.synonym) : esc(w.word.toUpperCase())}</div>
          ${flipQ ? '' : `<div class="q-pos">${esc(w.part_of_speech || '')}</div>`}
          <div class="q-opts">${choices.map((c, k) => `<button class="q-opt" data-opt="${esc(c)}"><kbd>${k + 1}</kbd>${esc(c)}</button>`).join('')}</div>`;
        body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      } else {
        cur.ans = w.word;
        body.innerHTML = `<div class="q-kind">Type the word</div>
          <div class="q-prompt small">${esc(w.meaning || w.synonym)}</div>
          <div class="q-pos">${esc(w.part_of_speech || '')} · synonym: ${esc(w.synonym)} · ${w.word.length} letters, starts with “${esc(w.word[0])}”</div>
          <form class="q-type" data-form><input data-in autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer"><button class="vx-btn know" type="submit">Check</button></form>
          <button class="q-skip" data-skip>I don't know</button>`;
        const inp = body.querySelector('[data-in]'); setTimeout(() => inp.focus(), 60);
        body.querySelector('[data-form]').onsubmit = e => { e.preventDefault(); if (inp.value.trim()) typed(inp.value); };
        body.querySelector('[data-skip]').onclick = () => typed('');
      }
      body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
    }
    function pick(b) {
      if (locked) return; locked = true;
      const ok = b.dataset.opt === cur.ans;
      body.querySelectorAll('[data-opt]').forEach(x => { x.disabled = true; if (x.dataset.opt === cur.ans) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      result(ok ? 'right' : 'wrong');
    }
    function typed(v) {
      if (locked) return; locked = true;
      const a = v.trim().toLowerCase(), t = cur.ans.toLowerCase();
      const r = a === t ? 'right' : (a && t.length > 4 && lev(a, t) === 1 ? 'almost' : 'wrong');
      const inp = body.querySelector('[data-in]'); if (inp) { inp.disabled = true; inp.classList.add(r === 'wrong' ? 'bad' : 'good'); }
      result(r);
    }
    function result(r) {
      asked++;
      const w = cur.w, ok = r !== 'wrong';
      opts.mark(w.key, ok);
      if (ok) {
        right++; streak++; best = Math.max(best, streak);
        cur.level++;
        if (cur.level < 2) queue.splice(Math.min(queue.length, 2 + Math.floor(Math.random() * 3)), 0, cur);
        if (r === 'almost') Tone.almost(); else Tone.right();
        if (streak % 5 === 0) setTimeout(Tone.streak, 200);
      } else {
        streak = 0; cur.misses++;
        queue.splice(Math.min(queue.length, 3), 0, cur);
        Tone.wrong();
        const card = body; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      }
      setStreak(el, streak);
      const praise = ['Nice!', 'Great!', 'Correct!', 'You got it!', 'Spot on!'];
      sheet.className = 'vx-sheet ' + (r === 'wrong' ? 'bad' : 'good');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${r === 'right' ? praise[Math.floor(Math.random() * praise.length)] + (streak >= 5 && streak % 5 === 0 ? ` ${streak} in a row!` : '') : r === 'almost' ? 'Almost! Check the spelling.' : 'Not quite.'}</b>
        ${r !== 'right' ? `<p>${esc(w.word)} = ${esc(w.synonym)}${w.meaning ? ' · ' + esc(w.meaning) : ''}</p>` : `<p>${esc(w.word)} = ${esc(w.synonym)}</p>`}</div>
        <button class="vx-btn ${r === 'wrong' ? 'miss' : 'know'}" data-cont>Continue</button></div>`;
      sheet.hidden = false;
      sheet.querySelector('[data-cont]').onclick = next;
      el.querySelector('[data-prog]').style.width = (done() / total * 100) + '%';
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      Tone.done(); confetti(el);
      const acc = asked ? Math.round(right / asked * 100) : 0;
      const tough = items.filter(it => it.misses).sort((a, b) => b.misses - a.misses).slice(0, 8);
      body.innerHTML = `<div class="vx-end"><div class="vx-big">Session complete</div>
        <div class="vx-stats"><div><b>${items.length}</b>words mastered</div><div><b>${acc}%</b>accuracy</div><div><b>${best}</b>best streak</div></div>
        ${tough.length ? `<p class="vx-tough">Worth another look: ${tough.map(it => `<b>${esc(it.w.word)}</b> (${esc(it.w.synonym)})`).join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row"><button class="vx-btn know" data-again>New session</button><button class="vx-btn" data-close2>Back to Vocabulary</button></div></div>`;
      body.querySelector('[data-again]').onclick = () => { closeShell(el, key, () => opts.again && opts.again()); };
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); next(); return; }
      if (!locked && /^[1-4]$/.test(e.key)) { const b = body.querySelectorAll('[data-opt]')[+e.key - 1]; if (b) pick(b); }
    };
    function close() { closeShell(el, key, opts.onClose); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    next();
  }

  window.Vocab = { focus, test, Tone, shell, closeShell, setStreak, confetti };
})();
