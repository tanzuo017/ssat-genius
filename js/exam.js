/* The exam: full tests and single sections, in the Prometric-style frame.
   No answers or solutions are shown anywhere in here. */
(function () {
  'use strict';
  const T = window.THEME, L = T.labels;
  let att = null;            // the attempt in progress (lives in Store.state.attempts)
  let root = null;           // #root element
  let timer = null, lastTick = 0, lastSave = 0;
  let itemsCache = {};       // sectionId -> items
  let viewer = null;         // PDF Viewer state for the current section
  let frameFor = null;       // sectionId the exam frame was drawn for
  let internalClip = null;   // essay: only text copied inside the essay may be pasted
  let overlay = null;        // name of the dialog on screen

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => Date.now();
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  // ---------------------------------------------------------------- attempts
  function baseAttempt(testId, mode, speed) {
    return {
      id: Store.newId(mode), testId, mode, speed: speed || 1, createdAt: now(),
      phase: 'run', steps: [], stepIndex: -1, pos: {},
      answers: {}, crossed: {}, flags: {}, qtime: {}, visits: {}, history: {},
      essay: { choice: null, html: '', text: '' },
      blurs: 0, blurLog: [], reasons: {}, essayChecks: {},
      showExpired: false, confirmName: false, fiveDismissed: {}, finishedAt: null
    };
  }

  function createFull(testId, speed) {
    const t = Data.test(testId);
    att = baseAttempt(testId, 'full', speed);
    att.phase = 'confirm';
    att.confirmEndsAt = now() + T.confirmDetailsSeconds * 1000 / att.speed;
    att.steps = t.sections.map(s => ({ sectionId: s.id, kind: s.kind, minutes: s.minutes }));
    register();
  }

  function createSection(testId, sectionId, speed) {
    const s = Data.section(testId, sectionId);
    att = baseAttempt(testId, 'section', speed);
    att.steps = [{ sectionId: s.id, kind: s.kind, minutes: s.minutes }];
    startStep(0, now());
    register();
  }

  function register() {
    Store.state.attempts[att.id] = att;
    Store.state.active = att.id;
    itemsCache = {}; viewer = null; frameFor = null;
    Store.save();
  }

  function resume(id) {
    att = Store.state.attempts[id];
    itemsCache = {}; viewer = null; frameFor = null;
    lastTick = now();
    if (att.phase === 'confirm' && now() >= att.confirmEndsAt) att.phase = 'rules';
    if (att.phase === 'run') advanceByTime(now());
    Store.save();
  }

  const stepMs = s => s.minutes * 60000 / att.speed;
  const curStep = () => att.steps[att.stepIndex];
  const curSection = () => Data.section(att.testId, curStep().sectionId);
  const isLastSection = () => !att.steps.slice(att.stepIndex + 1).some(s => s.kind !== 'break');

  function startStep(i, at) {
    att.stepIndex = i;
    const s = att.steps[i];
    s.startedAt = at; s.endsAt = at + stepMs(s);
    if (att.pos[s.sectionId] == null) att.pos[s.sectionId] = 0;
    viewer = null;
  }

  function closeStep(by, at) {
    accumulate();
    const s = curStep();
    s.closedAt = at; s.closedBy = by;
    if (s.kind === 'writing') saveEssayFromDom();
    if (att.stepIndex < att.steps.length - 1) startStep(att.stepIndex + 1, at);
    else complete(at);
  }

  function complete(at) {
    att.phase = 'complete'; att.finishedAt = at;
    if (Store.state.active === att.id) Store.state.active = null;
    if (att.mode === 'full') Store.state.settings.tutorialDone = true;
    if (window.Known) try { Known.finish(att); } catch (e) { console.warn('Could not compare with what was learned', e); }
  }

  // Close every step whose time ran out (also after a reload or sleep).
  function advanceByTime(t) {
    let changed = false;
    while (att.phase === 'run' && t >= curStep().endsAt) {
      const kind = curStep().kind;
      closeStep('time', curStep().endsAt);
      if (kind === 'break') { att.confirmName = true; att.showExpired = false; }
      else att.showExpired = true;
      changed = true;
    }
    return changed;
  }

  // ---------------------------------------------------------------- items
  function items(sec) {
    if (itemsCache[sec.id]) return itemsCache[sec.id];
    const out = [];
    if (sec.kind === 'writing') { out.push({ t: 'info', info: 'writing' }, { t: 'essay' }); }
    else {
      const firstQuant = att.mode === 'full' && sec.kind === 'quantitative' &&
        !att.steps.slice(0, att.steps.findIndex(s => s.sectionId === sec.id)).some(s => s.kind === 'quantitative');
      if (firstQuant) out.push({ t: 'info', info: 'mc' });
      out.push({ t: 'info', info: sec.kind === 'verbal' ? 'synonyms' : sec.kind });
      let analogyPage = false;
      Data.questions(sec).forEach(({ q, passage }) => {
        if (sec.kind === 'verbal' && q.type === 'analogy' && !analogyPage) { out.push({ t: 'info', info: 'analogies' }); analogyPage = true; }
        out.push({ t: 'q', q, passage });
      });
    }
    return (itemsCache[sec.id] = out);
  }
  const curItems = () => items(curSection());
  const curPos = () => att.pos[curStep().sectionId] || 0;
  const curItem = () => curItems()[curPos()];

  // ---------------------------------------------------------------- timing
  function timeKey(it) {
    if (!it) return null;
    if (it.t === 'q') return it.q.id;
    if (it.t === 'essay') return curSection().id + ':essay';
    return curSection().id + ':info';
  }
  function accumulate() {
    const t = now();
    if (att && att.phase === 'run' && curStep() && curStep().kind !== 'break' && !overlayBlocksTime()) {
      const k = timeKey(curItem());
      const d = Math.max(0, Math.min(t - lastTick, 120000)); // a frozen tab can't pile time on one question
      if (k) att.qtime[k] = (att.qtime[k] || 0) + d;
    }
    lastTick = t;
  }
  const overlayBlocksTime = () => false; // help and dialogs still use section time, as in the real test

  // ---------------------------------------------------------------- mount / tick
  function mount(el) {
    root = el;
    lastTick = now();
    render();
    clearInterval(timer);
    timer = setInterval(tick, 250);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', onUnload);
  }
  function unmount() {
    clearInterval(timer); timer = null;
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('beforeunload', onUnload);
    frameFor = null;
  }
  function onUnload() { if (att) { accumulate(); saveEssayFromDom(); Store.save(); } }
  function onBlur() {
    if (!att || att.mode !== 'full' || att.phase !== 'run' || !T.countFocusLoss) return;
    att.blurs++; att.blurLog.push({ t: now(), section: curStep().sectionId });
    Store.save();
  }
  function onResize() { if (viewer && viewer.el) applyZoom(); checkScrollLabel(); updateRailArrows(); }

  function tick() {
    if (!att) return;
    const t = now();
    if (att.phase === 'confirm') {
      if (t >= att.confirmEndsAt) { att.phase = 'rules'; Store.save(); render(); return; }
      const el = root.querySelector('[data-confirm-clock]');
      if (el) el.textContent = Clock.format(att.confirmEndsAt - t);
      return;
    }
    if (att.phase !== 'run') return;
    accumulate();
    if (advanceByTime(t)) { Store.save(); render(); return; }
    const s = curStep();
    const rem = Clock.remaining(s, t);
    const clk = root.querySelector('[data-clock]');
    if (clk) clk.textContent = Clock.format(rem);
    if (s.kind !== 'break') {
      const five = T.fiveMinuteWarningSeconds * 1000 / att.speed;
      const box = root.querySelector('.five');
      const want = rem <= five && rem > 0 && stepMs(s) > five && !att.fiveDismissed[s.sectionId];
      if (want && !box) showFive(); else if (!want && box) box.remove();
    }
    if (t - lastSave > 2000) { saveEssayFromDom(); Store.save(); lastSave = t; }
  }

  // ---------------------------------------------------------------- render
  function render() {
    if (!att) return;
    overlay = null;
    if (att.phase === 'confirm') return renderConfirm();
    if (att.phase === 'rules') return renderRules();
    if (att.phase === 'tutorial') return renderTutorialPhase();
    if (att.phase === 'complete') return renderComplete();
    const s = curStep();
    if (s.kind === 'break') return renderBreak();
    renderSection();
  }

  function renderConfirm() {
    frameFor = null;
    root.innerHTML = `<div class="light"><div class="card">
      <h2>Confirm Details</h2>
      <div class="c">
        <p>Please confirm that these details are correct.</p>
        <table><tr><td>Name</td><td>${esc(T.candidate)}</td></tr>
        <tr><td>Exam</td><td>${esc(T.testName)} · ${esc(Data.test(att.testId).title)}</td></tr>
        <tr><td>Language</td><td>${esc(T.language)}</td></tr></table>
        <p>Time remaining to confirm: <b data-confirm-clock>${Clock.format(att.confirmEndsAt - now())}</b></p>
      </div>
      <div class="r"><button class="gb gy" data-a="cancel">Cancel</button><button class="gb" data-a="confirm">Confirm</button></div>
    </div></div>`;
    root.querySelector('[data-a=confirm]').onclick = () => { att.phase = 'rules'; Store.save(); render(); };
    root.querySelector('[data-a=cancel]').onclick = () => {
      Store.removeAttempt(att.id); att = null; unmount(); location.hash = '#home';
    };
  }

  function renderRules() {
    root.innerHTML = `<div class="light"><div class="card" style="width:760px">
      <h2>Test rules</h2>
      <div class="c rules">
        <ul>
          <li>Rough work goes on your wipeable sheet with the marker. There is no on-screen notepad.</li>
          <li>No calculator is allowed.</li>
          <li>Each section has its own clock. When it reaches zero, the section closes and the next one opens by itself.</li>
          <li>Once a section is finished, you cannot go back to it.</li>
          <li>There are two 10-minute breaks: after the Writing Sample and after Reading. The next section starts when a break ends.</li>
          <li>Wrong answers lose a quarter of a mark. Blank answers lose nothing.</li>
          <li>The Writing Sample and the Experimental section are not scored.</li>
          <li>Each time this window loses focus during the test, it is counted and shown in your report.</li>
          <li>Nothing tells you whether an answer is right until the report at the end.</li>
        </ul>
      </div>
      <div class="r"><button class="gb" data-a="agree">I agree</button></div>
    </div></div>`;
    root.querySelector('[data-a=agree]').onclick = () => { att.phase = 'tutorial'; att.tutPage = 0; Store.save(); render(); };
  }

  const TUT = [
    ['The clock and Finish Section', `<ul><li>The top bar shows <b>Section Time Remaining</b> in hours, minutes and seconds. The clock is already running on the instruction page.</li><li>At five minutes a small yellow box appears under the clock. Close it with its X.</li><li><b>Finish Section</b> (top right) ends the section early. You cannot come back to it.</li><li>When the clock reaches zero, the section closes by itself.</li></ul>`],
    ['Number buttons and the flag', `<ul><li>The column on the left has one button per question. <b>i</b> is the instruction page.</li><li>Light green: not answered. Dark grey with a folded corner: answered. Green arrow: where you are.</li><li>The <b>flag</b> button (bottom right) marks the question for review. A small flag appears on its number.</li><li>Click any number to go to it. <b>‹ Back</b> and <b>Next ›</b> move one at a time.</li></ul>`],
    ['Choosing and crossing out', `<ul><li>Left-click a choice to select it. Click another to change. Click the same one again to clear it.</li>${T.crossOutEnabled ? '<li>Right-click a choice to draw a line through it. Right-click again to remove the line.</li>' : ''}<li>Use the mouse. There are no keyboard shortcuts.</li></ul>`],
    ['The PDF Viewer', `<ul><li>In Reading, the passage opens in a <b>PDF Viewer</b> on the left. Line numbers match the questions.</li><li>Use − and + or the zoom list to change the size. The hand drags the page.</li><li>The pin unpins the viewer so you can drag it by its dark header. Pin it again to put it back.</li><li>If you close it, the <b>Reading</b> link under the question opens it again.</li></ul>`]
  ];

  function tutorialHtml(p, closable) {
    return `<div class="dlg tut"><h2>Tutorial ${p + 1} of ${TUT.length}: ${TUT[p][0]}</h2>
      <div class="body">${TUT[p][1]}</div>
      <div class="r"><div>${closable ? '<button class="gb gy" data-t="close">Close</button>' : (Store.state.settings.tutorialDone ? '<button class="gb gy" data-t="skip">Skip tutorial</button>' : '')}</div>
      <div class="row"><button class="gb" data-t="back" ${p === 0 ? 'disabled' : ''}>‹ Back</button><button class="gb" data-t="next">${p === TUT.length - 1 ? (closable ? 'Close' : 'Start the test') : 'Next ›'}</button></div></div></div>`;
  }

  function renderTutorialPhase() {
    const p = att.tutPage || 0;
    root.innerHTML = `<div class="light">${tutorialHtml(p, false)}</div>`;
    const go = () => { Store.state.settings.tutorialDone = true; att.phase = 'run'; startStep(0, now()); lastTick = now(); Store.save(); render(); };
    root.querySelector('[data-t=next]').onclick = () => { if (p === TUT.length - 1) go(); else { att.tutPage = p + 1; Store.save(); render(); } };
    root.querySelector('[data-t=back]').onclick = () => { att.tutPage = Math.max(0, p - 1); render(); };
    const sk = root.querySelector('[data-t=skip]'); if (sk) sk.onclick = go;
  }

  function renderBreak() {
    frameFor = null;
    const s = curStep();
    root.innerHTML = `<div class="dark" oncontextmenu="return false">
      <div><h1>Scheduled break</h1>
      <div>Break Time Remaining</div>
      <div class="big" data-clock>${Clock.format(Clock.remaining(s, now()))}</div>
      <p style="max-width:520px;margin:0 auto 24px;color:#ddd">Stand up, drink some water, wipe your sheet. The next section starts by itself when the break ends.</p>
      <button class="gb" data-a="resume">${esc(L.resume)}</button></div></div>`;
    root.querySelector('[data-a=resume]').onclick = () => {
      closeStep('resume', now()); att.confirmName = true; att.showExpired = false; Store.save(); render();
    };
    if (att.showExpired) showExpired();
  }

  function renderComplete() {
    frameFor = null; unmountTimerOnly();
    root.innerHTML = `<div class="light"><div style="text-align:center">
      <p style="font-size:20px">${esc(L.completed)}</p>
      <p><button class="pbtn go" data-a="report">See my report</button></p></div></div>`;
    root.querySelector('[data-a=report]').onclick = () => { const id = att.id; att = null; unmount(); location.hash = '#report/' + id; };
  }
  function unmountTimerOnly() { clearInterval(timer); timer = null; }

  // ---------------------------------------------------------------- the exam frame
  const ICON_CLOCK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const ICON_FLAG = '<svg viewBox="0 0 16 18"><path d="M2 1v16" stroke="#fff" stroke-width="2"/><path d="M3 2h10l-2.5 3.5L13 9H3z" fill="#fff"/></svg>';
  const RAIL_FLAG = '<svg class="fl" viewBox="0 0 12 14"><path d="M1 0v14"/><path d="M1 1h9l-2 3 2 3H1z"/></svg>';

  function renderSection() {
    const sec = curSection();
    if (frameFor !== sec.id || !root.querySelector('.app')) drawFrame(sec);
    updateView(true);
    if (att.showExpired) showExpired();
    else if (att.confirmName) showConfirmName();
  }

  function drawFrame(sec) {
    frameFor = sec.id;
    const t = Data.test(att.testId);
    root.innerHTML = `<div class="app" data-sec="${sec.id}">
      <div class="top"><div data-label></div>
        <div class="clk">${ICON_CLOCK}<span>${esc(L.timeRemaining)}</span><b data-clock></b></div>
        <button class="fin" data-a="finish"></button></div>
      <div class="strip"><span>${esc(L.test)} ${esc(T.testName)} · ${esc(t.title)}${att.speed !== 1 ? ' · speed ×' + att.speed : ''}</span><span>${esc(L.candidate)} ${esc(T.candidate)}</span></div>
      <div class="rail"><button class="n ar" data-a="up">▲</button><div class="list"></div><button class="n ar" data-a="down">▼</button></div>
      <div class="main" data-main></div>
      <div class="bot"><button class="qbtn" data-a="help" title="Tutorial">?</button><div class="sp"></div>
        <button class="gb" data-a="flag" title="Flag for review">${ICON_FLAG}</button>
        <button class="gb" data-a="back">${esc(L.back)}</button>
        <button class="gb" data-a="next">${esc(L.next)}</button></div>
      <div class="scr" hidden>${esc(L.needsScrolling)}</div>
    </div>`;
    const app = root.querySelector('.app');
    app.addEventListener('contextmenu', e => e.preventDefault());
    app.addEventListener('mousedown', e => { if (e.target.closest('button,.opt,.wopt,.n')) e.preventDefault(); });
    app.addEventListener('keydown', blockKeys, true);
    app.querySelector('[data-a=finish]').onclick = openFinish;
    app.querySelector('[data-a=help]').onclick = openHelp;
    app.querySelector('[data-a=flag]').onclick = toggleFlag;
    app.querySelector('[data-a=back]').onclick = () => go(curPos() - 1);
    app.querySelector('[data-a=next]').onclick = () => { if (curPos() >= curItems().length - 1) openFinish(); else go(curPos() + 1); };
    const list = app.querySelector('.rail .list');
    app.querySelector('[data-a=up]').onclick = () => { list.scrollTop -= 5 * (T.sizes.railButton + 5); updateRailArrows(); };
    app.querySelector('[data-a=down]').onclick = () => { list.scrollTop += 5 * (T.sizes.railButton + 5); updateRailArrows(); };
    list.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
    const main = app.querySelector('[data-main]');
    main.addEventListener('click', onMainClick);
    main.addEventListener('contextmenu', onMainRight);
    main.addEventListener('scroll', hideScrollLabel, true);
  }

  // No keyboard shortcuts: only typing in the essay, and scrolling keys.
  function blockKeys(e) {
    if (e.target.closest && e.target.closest('.ta')) return;
    const allow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'];
    if (!allow.includes(e.key) && !e.metaKey && !e.ctrlKey) e.preventDefault();
  }

  function go(i) {
    const n = curItems().length;
    if (i < 0 || i >= n) return;
    accumulate();
    att.pos[curStep().sectionId] = i;
    const it = curItem();
    if (it.t === 'q') att.visits[it.q.id] = (att.visits[it.q.id] || 0) + 1;
    Store.save();
    updateView(true);
  }

  function updateView(full) {
    const app = root.querySelector('.app'); if (!app) return;
    const it = curItem(), sec = curSection();
    app.querySelector('[data-label]').textContent = it.t === 'info' ? L.pageInfo : `${L.question} ${it.t === 'essay' ? 1 : it.q.number}`;
    app.querySelector('[data-a=finish]').textContent = isLastSection() && att.mode === 'full' ? L.finishTest : L.finishSection;
    app.querySelector('[data-clock]').textContent = Clock.format(Clock.remaining(curStep(), now()));
    app.querySelector('[data-a=back]').disabled = curPos() === 0;
    app.querySelector('[data-a=flag]').disabled = it.t !== 'q';
    renderRail();
    if (full) renderMain();
  }

  function railLabel(it) { return it.t === 'info' ? 'i' : it.t === 'essay' ? '1' : it.q.number; }
  function isAnswered(it) {
    if (it.t === 'q') return !!att.answers[it.q.id];
    if (it.t === 'essay') return !!(att.essay.text || '').trim();
    return false;
  }
  function renderRail() {
    const list = root.querySelector('.rail .list');
    const pos = curPos();
    list.innerHTML = curItems().map((it, i) => {
      const cls = ['n'];
      if (i === pos) cls.push('cur'); else if (isAnswered(it)) cls.push('att');
      const fl = it.t === 'q' && att.flags[it.q.id] ? RAIL_FLAG : '';
      return `<button class="${cls.join(' ')}" data-i="${i}">${fl}${railLabel(it)}</button>`;
    }).join('');
    const cur = list.children[pos];
    if (cur) {
      const top = cur.offsetTop - list.offsetTop;
      if (top < list.scrollTop) list.scrollTop = top - 2;
      else if (top + cur.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + cur.offsetHeight - list.clientHeight + 2;
    }
    updateRailArrows();
  }
  function updateRailArrows() {
    const rail = root.querySelector('.rail'); if (!rail) return;
    const list = rail.querySelector('.list');
    const over = list.scrollHeight > list.clientHeight + 2;
    rail.querySelector('[data-a=up]').style.visibility = over ? 'visible' : 'hidden';
    rail.querySelector('[data-a=down]').style.visibility = over ? 'visible' : 'hidden';
  }

  // ---------------------------------------------------------------- main area
  function renderMain() {
    const main = root.querySelector('[data-main]');
    const it = curItem();
    main.className = 'main';
    if (it.t === 'info') { main.innerHTML = infoPage(it.info); main.scrollTop = 0; }
    else if (it.t === 'essay') renderEssay(main);
    else if (it.passage) renderPassageQuestion(main, it);
    else { main.innerHTML = questionHtml(it.q); main.scrollTop = 0; }
    requestAnimationFrame(checkScrollLabel);
  }

  function choicesHtml(q) {
    const sel = att.answers[q.id], out = att.crossed[q.id] || [];
    return q.choices_html.map((c, i) => {
      const l = LETTERS[i];
      return `<div class="opt${sel === l ? ' sel' : ''}${out.includes(l) ? ' out' : ''}" data-l="${l}"><span>${l}</span><div>${c}</div></div>`;
    }).join('');
  }
  function questionHtml(q) {
    const syn = q.type === 'synonym' ? ' syn' : '';
    return `<div class="stem${syn}">${q.stem_html}${q.figure_html ? `<div class="figwrap">${q.figure_html}</div>` : ''}</div>
      <div class="choices">${choicesHtml(q)}</div>`;
  }

  function onMainClick(e) {
    const opt = e.target.closest('.opt');
    if (opt && opt.closest('.choices')) return choose(opt.dataset.l);
    const w = e.target.closest('.wopt');
    if (w) return chooseEssayOption(w.dataset.o);
    if (e.target.closest('.lnk')) { if (viewer) { viewer.open = true; renderMain(); } }
  }
  function onMainRight(e) {
    e.preventDefault();
    if (!T.crossOutEnabled) return;
    const opt = e.target.closest('.opt');
    if (!opt || !opt.closest('.choices')) return;
    const q = curItem().q, l = opt.dataset.l;
    const arr = att.crossed[q.id] || (att.crossed[q.id] = []);
    const k = arr.indexOf(l);
    if (k >= 0) arr.splice(k, 1); else arr.push(l);
    Store.save(); refreshChoices();
  }
  function choose(l) {
    const it = curItem(); if (it.t !== 'q') return;
    const q = it.q;
    const prev = att.answers[q.id] || null;
    const next = prev === l ? null : l;
    if (next) att.answers[q.id] = next; else delete att.answers[q.id];
    if (next && att.crossed[q.id]) att.crossed[q.id] = att.crossed[q.id].filter(x => x !== next);
    (att.history[q.id] || (att.history[q.id] = [])).push({ t: now() - curStep().startedAt, v: next });
    Store.save(); refreshChoices(); renderRail();
  }
  function refreshChoices() {
    const box = root.querySelector('.choices'); if (box) box.innerHTML = choicesHtml(curItem().q);
  }
  function toggleFlag() {
    const it = curItem(); if (it.t !== 'q') return;
    if (att.flags[it.q.id]) delete att.flags[it.q.id]; else att.flags[it.q.id] = true;
    Store.save(); renderRail();
  }

  function checkScrollLabel() {
    const lab = root.querySelector('.scr'); if (!lab) return;
    const main = root.querySelector('[data-main]');
    const pane = main.classList.contains('two') ? main.querySelector('.qpane') : main;
    lab.hidden = !(pane && pane.scrollHeight > pane.clientHeight + 4);
  }
  function hideScrollLabel(e) {
    if (e.target.closest && e.target.closest('.pg')) return;
    const lab = root.querySelector('.scr'); if (lab) lab.hidden = true;
  }

  // ---------------------------------------------------------------- info pages
  function sampleOpts(arr, sel) {
    return arr.map((c, i) => `<div class="opt${i === sel ? ' sel' : ''}"><span>${LETTERS[i]}</span><div>${c}</div></div>`).join('');
  }
  function infoPage(kind) {
    const sec = curSection();
    const mins = sec.minutes, n = Data.questions(sec).length;
    const begin = '<p><b>Please click Next to begin.</b></p>';
    const P = {
      mc: `<h1>Multiple-choice questions</h1><p>Each question has five answer choices, A to E. Choose the best one.</p>
        <p>Left-click a choice to select it. Click a different choice to change your answer, or the same one to clear it.${T.crossOutEnabled ? ' Right-click a choice to cross it out.' : ''}</p>
        <p>Use the flag button to mark a question you want to look at again. You can move to any question in this section with the number buttons on the left.</p>
        <p>A wrong answer loses a quarter of a mark. A blank loses nothing.</p>`,
      quantitative: `<h1>${esc(sec.title)}</h1><p>You have ${mins} minutes for ${n} questions. Work each problem on your sheet, then choose the best answer. You may not use a calculator.</p>
        <p>Figures are drawn as accurately as possible unless a question says otherwise.</p>
        <h2>Sample question</h2><div class="samp"><div class="stem">If 3<i>n</i> + 4 = 19, what is the value of <i>n</i>?</div>${sampleOpts(['3', '5', '7', '15', '23'], 1)}</div>
        <p>The answer is B. When you choose B, it looks like the example above.</p>`,
      reading: `<h1>Reading</h1><p>You have ${mins} minutes for ${n} questions. Each passage opens in the PDF Viewer on the left. Read it, then answer the questions about it. Questions may refer to line numbers.</p>
        <h2>Sample question</h2><div class="samp"><div class="stem">The passage is mainly about</div>${sampleOpts(['how bees choose a new home', 'why honey is sweet', 'the life of a beekeeper', 'flowers in early spring', 'the dangers of bee stings'], -1)}</div>`,
      synonyms: `<h1>Verbal: Synonyms</h1><p>You have ${mins} minutes for ${n} questions: 30 synonyms, then 30 analogies.</p>
        <p>Each synonym question has a word in capital letters. Choose the word or phrase whose meaning is closest to it.</p>
        <h2>Sample question</h2><div class="samp"><div class="stem syn">CHILLY</div>${sampleOpts(['lofty', 'cool', 'sad', 'random', 'bitter'], 1)}</div>`,
      analogies: `<h1>Verbal: Analogies</h1><p>The following questions ask you to find relationships between words. Choose the answer that best completes the meaning of the sentence.</p>
        <h2>Sample question</h2><div class="samp"><div class="stem">Kitten is to cat as</div>${sampleOpts(['fawn is to colt', 'puppy is to dog', 'cow is to bull', 'wolf is to bear', 'hen is to rooster'], 1)}</div>
        <p>A kitten is a young cat, just as a puppy is a young dog.</p>`,
      experimental: `<h1>Experimental</h1><p>You have ${mins} minutes for ${n} questions. This section tries out new questions. It does not count toward your score, but answer every question as well as you can.</p>
        <p>Questions 1 to 11 are verbal and maths. Questions 12 to 16 are about a passage that opens in the PDF Viewer.</p>`,
      writing: `<h1>Writing Sample</h1><p>You have ${mins} minutes. Choose <b>one</b> of the two topics on the next page and write an essay or story about it in the box below the topics.</p>
        <p>Your writing is not scored, but schools receive a copy. Write clearly, plan before you start, and leave time to reread.</p>
        <p>The box has buttons for text size, bold, italic, underline, alignment, indent, undo and redo. There is no spell-checker.</p>`
    };
    return `<div class="info">${P[kind] || ''}${begin}</div>`;
  }

  // ---------------------------------------------------------------- essay
  function renderEssay(main) {
    const sec = curSection();
    main.innerHTML = `<div class="stem" style="font-size:16px">Choose one topic. Click it to select it. Then type your response in the box below.</div>
      <div class="wopt${att.essay.choice === 'A' ? ' sel' : ''}" data-o="A">(A)&nbsp; ${esc(sec.option_a)}</div>
      <div class="wopt${att.essay.choice === 'B' ? ' sel' : ''}" data-o="B">(B)&nbsp; ${esc(sec.option_b)}</div>
      <div class="wb">
        <div class="tb">
          <select data-cmd="fontSize" title="Text size"><option value="">A&#8202;I ▾</option><option value="2">Small</option><option value="3">Normal</option><option value="4">Large</option><option value="5">Larger</option></select>
          <button data-cmd="bold" title="Bold"><b>B</b></button><button data-cmd="italic" title="Italic"><i>I</i></button><button data-cmd="underline" title="Underline"><u>U</u></button>
          <span class="gap"></span>
          <button data-cmd="justifyLeft" title="Align left">${alignIcon('l')}</button><button data-cmd="justifyCenter" title="Centre">${alignIcon('c')}</button><button data-cmd="justifyRight" title="Align right">${alignIcon('r')}</button><button data-cmd="justifyFull" title="Justify">${alignIcon('j')}</button>
          <span class="gap"></span>
          <button data-cmd="outdent" title="Decrease indent">⇤</button><button data-cmd="indent" title="Increase indent">⇥</button>
          <span class="gap"></span>
          <button data-cmd="undo" title="Undo">↶</button><button data-cmd="redo" title="Redo">↷</button>
        </div>
        <div class="ta" contenteditable="true" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" translate="no"></div>
      </div>`;
    const ta = main.querySelector('.ta');
    ta.innerHTML = att.essay.html || '';
    main.querySelectorAll('.tb button').forEach(b => {
      b.addEventListener('mousedown', e => e.preventDefault());
      b.onclick = () => { ta.focus(); document.execCommand(b.dataset.cmd, false, null); saveEssaySoon(); };
    });
    const sel = main.querySelector('.tb select');
    sel.onchange = () => { if (sel.value) { ta.focus(); document.execCommand('fontSize', false, sel.value); } sel.value = ''; saveEssaySoon(); };
    ta.addEventListener('input', saveEssaySoon);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); }
    });
    ta.addEventListener('copy', () => { internalClip = String(window.getSelection()); });
    ta.addEventListener('cut', () => { internalClip = String(window.getSelection()); setTimeout(saveEssaySoon, 0); });
    ta.addEventListener('paste', e => {
      const txt = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      if (!internalClip || txt !== internalClip) { e.preventDefault(); }
    });
    ta.addEventListener('drop', e => e.preventDefault());
    ta.addEventListener('dragover', e => e.preventDefault());
    main.scrollTop = 0;
  }
  function alignIcon(k) {
    const rows = { l: [14, 9, 14, 9], c: [14, 9, 14, 9], r: [14, 9, 14, 9], j: [14, 14, 14, 14] }[k];
    const x = w => k === 'l' || k === 'j' ? 1 : k === 'r' ? 15 - w : (16 - w) / 2;
    return `<svg width="16" height="14" viewBox="0 0 16 14">${rows.map((w, i) => `<rect x="${x(w)}" y="${1 + i * 3.4}" width="${w}" height="1.6" fill="#333"/>`).join('')}</svg>`;
  }
  let essayTimer = null;
  function saveEssaySoon() { clearTimeout(essayTimer); essayTimer = setTimeout(() => { saveEssayFromDom(); Store.save(); renderRail(); }, 400); }
  function saveEssayFromDom() {
    if (!att || !root) return;
    const ta = root.querySelector('.ta'); if (!ta) return;
    att.essay.html = ta.innerHTML;
    att.essay.text = ta.innerText;
  }
  function chooseEssayOption(o) {
    att.essay.choice = att.essay.choice === o ? att.essay.choice : o;
    root.querySelectorAll('.wopt').forEach(w => w.classList.toggle('sel', w.dataset.o === att.essay.choice));
    Store.save();
  }

  // ---------------------------------------------------------------- PDF Viewer
  const ZOOMS = ['Automatic Zoom', 'Actual Size', 'Page Fit', 'Page Width', '50%', '75%', '100%', '125%', '150%', '200%', '300%', '400%'];
  const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

  function ensureViewer() {
    const sid = curStep().sectionId;
    if (viewer && viewer.sec === sid) return viewer;
    viewer = { sec: sid, el: null, passageId: null, mode: 'Page Width', zoom: 1, top: 0, left: 0, pinned: true, open: true, hand: false, x: 30, y: 16, w: 560, h: 520 };
    const el = document.createElement('div');
    el.className = 'pdfv';
    el.innerHTML = `<div class="pdfh"><span>${esc(L.pdfViewer)}</span><span class="ic">
        <button data-v="pin" title="Pin or unpin">📌</button><button data-v="close" title="Close">✕</button></span></div>
      <div class="pdft"><button data-v="hand" title="Hand tool">✋</button><button data-v="minus" title="Zoom out">−</button><button data-v="plus" title="Zoom in">+</button>
        <select data-v="zoom">${ZOOMS.map(z => `<option>${z}</option>`).join('')}<option value="custom" hidden></option></select></div>
      <div class="pg"><div class="sheet"></div></div>`;
    viewer.el = el;
    const pg = el.querySelector('.pg');
    // (a detached viewer reports scroll 0; ignore that so its place survives a trip to another page)
    pg.addEventListener('scroll', () => { if (!el.isConnected || !el.parentNode) return; viewer.top = pg.scrollTop; viewer.left = pg.scrollLeft; });
    el.querySelector('[data-v=pin]').onclick = () => { viewer.pinned = !viewer.pinned; layoutViewer(); };
    el.querySelector('[data-v=close]').onclick = () => { viewer.open = false; renderMain(); };
    el.querySelector('[data-v=hand]').onclick = () => { viewer.hand = !viewer.hand; el.querySelector('[data-v=hand]').classList.toggle('on', viewer.hand); pg.classList.toggle('hand', viewer.hand); };
    el.querySelector('[data-v=minus]').onclick = () => stepZoom(-1);
    el.querySelector('[data-v=plus]').onclick = () => stepZoom(1);
    el.querySelector('[data-v=zoom]').onchange = e => { viewer.mode = e.target.value; applyZoom(); };
    // hand tool: drag the page
    let drag = null;
    pg.addEventListener('mousedown', e => { if (!viewer.hand) return; e.preventDefault(); drag = { x: e.clientX, y: e.clientY, t: pg.scrollTop, l: pg.scrollLeft }; pg.classList.add('drag'); });
    window.addEventListener('mousemove', e => { if (drag) { pg.scrollTop = drag.t - (e.clientY - drag.y); pg.scrollLeft = drag.l - (e.clientX - drag.x); } });
    window.addEventListener('mouseup', () => { drag = null; pg.classList.remove('drag'); });
    // move the unpinned viewer by its header
    const head = el.querySelector('.pdfh');
    let mv = null;
    head.addEventListener('mousedown', e => { if (viewer.pinned || e.target.closest('button')) return; e.preventDefault(); mv = { x: e.clientX, y: e.clientY, ox: viewer.x, oy: viewer.y }; });
    window.addEventListener('mousemove', e => { if (mv) { viewer.x = Math.max(0, mv.ox + e.clientX - mv.x); viewer.y = Math.max(0, mv.oy + e.clientY - mv.y); el.style.left = viewer.x + 'px'; el.style.top = viewer.y + 'px'; } });
    window.addEventListener('mouseup', () => { mv = null; });
    return viewer;
  }

  function fillSheet(p) {
    const sheet = viewer.el.querySelector('.sheet');
    sheet.innerHTML = p.lines.map(ln =>
      `<span class="ln">${ln.number == null ? '' : ln.number}</span><span class="${ln.indent ? 'ind' : ''}">${ln.text ? esc(ln.text) : '&nbsp;'}</span>`
    ).join('') + (p.credit ? `<span class="cred">${esc(p.credit)}</span>` : '');
  }

  function applyZoom() {
    if (!viewer || !viewer.el || !viewer.el.isConnected) return;
    const pg = viewer.el.querySelector('.pg'), sheet = viewer.el.querySelector('.sheet');
    const sel = viewer.el.querySelector('[data-v=zoom]');
    const base = T.sizes.passage;
    let z = viewer.zoom;
    if (/%$/.test(viewer.mode)) z = parseInt(viewer.mode, 10) / 100;
    else if (viewer.mode === 'Actual Size') z = 1;
    else if (viewer.mode !== 'custom') {
      sheet.style.fontSize = base + 'px'; sheet.style.minWidth = '0';
      const natW = sheet.scrollWidth, natH = sheet.scrollHeight;
      sheet.style.minWidth = '';
      const availW = pg.clientWidth - 26, availH = pg.clientHeight - 26;
      const fitW = availW / natW, fitH = availH / natH;
      if (viewer.mode === 'Page Width') z = fitW;
      else if (viewer.mode === 'Page Fit') z = Math.min(fitW, fitH);
      else z = Math.min(fitW, 1.25); // Automatic Zoom
      z = Math.max(0.25, z);
    }
    viewer.zoom = z;
    sheet.style.fontSize = (base * z).toFixed(2) + 'px';
    sheet.style.lineHeight = T.sizes.passageLineHeight;
    sheet.querySelectorAll('.ln').forEach(n => { n.style.fontSize = '0.8em'; });
    if (ZOOMS.includes(viewer.mode)) sel.value = viewer.mode;
    else { const o = sel.querySelector('option[value=custom]'); o.textContent = Math.round(z * 100) + '%'; sel.value = 'custom'; }
  }
  function stepZoom(dir) {
    const z = viewer.zoom;
    let nz = dir > 0 ? STEPS.find(s => s > z + 0.001) : STEPS.slice().reverse().find(s => s < z - 0.001);
    if (!nz) return;
    viewer.mode = Math.round(nz * 100) + '%';
    if (!ZOOMS.includes(viewer.mode)) { viewer.zoom = nz; viewer.mode = 'custom'; }
    applyZoom();
  }

  function layoutViewer() {
    const main = root.querySelector('[data-main]'); if (!main || !viewer) return;
    main.classList.toggle('unpinned', !viewer.pinned);
    const el = viewer.el;
    el.classList.toggle('float', !viewer.pinned);
    el.querySelector('[data-v=pin]').classList.toggle('on', !viewer.pinned);
    if (viewer.pinned) { el.style.cssText = ''; }
    else { Object.assign(el.style, { left: viewer.x + 'px', top: viewer.y + 'px', width: viewer.w + 'px', height: viewer.h + 'px', resize: 'both' }); }
    applyZoom();
  }

  function renderPassageQuestion(main, it) {
    ensureViewer();
    main.className = 'main two' + (viewer.open ? '' : ' closed');
    const q = it.q;
    const qpane = `<div class="qpane"><div class="stem">${q.stem_html}<div><span class="lnk"><b>PDF</b> ${esc(L.readingLink)}</span></div></div>
      <div class="choices">${choicesHtml(q)}</div></div>`;
    const changed = viewer.passageId !== it.passage.id;
    if (changed) { fillSheet(it.passage); viewer.passageId = it.passage.id; viewer.top = 0; viewer.left = 0; }
    // Same passage and the viewer is already on screen: leave it exactly where it is.
    if (viewer.open && viewer.el.parentNode === main) {
      main.classList.toggle('unpinned', !viewer.pinned);
      main.querySelector('.qpane').remove();
      main.insertAdjacentHTML('beforeend', qpane);
      main.querySelector('.qpane').addEventListener('scroll', hideScrollLabel);
      if (changed) { const pg = viewer.el.querySelector('.pg'); pg.scrollTop = 0; pg.scrollLeft = 0; applyZoom(); }
      return;
    }
    main.innerHTML = '';
    if (viewer.open) {
      main.appendChild(viewer.el);
      // remember the floating size when he resizes it
      if (!viewer.ro && window.ResizeObserver) {
        const v = viewer;
        v.ro = new ResizeObserver(() => {
          if (viewer !== v || !v.el.isConnected) return;
          if (!v.pinned) { v.w = v.el.offsetWidth; v.h = v.el.offsetHeight; }
          if (/Page|Automatic/.test(v.mode)) applyZoom();
        });
        v.ro.observe(v.el);
      }
    }
    main.insertAdjacentHTML('beforeend', qpane);
    if (viewer.open) {
      layoutViewer();
      const pg = viewer.el.querySelector('.pg');
      pg.scrollTop = viewer.top; pg.scrollLeft = viewer.left;
    }
    main.querySelector('.qpane').addEventListener('scroll', hideScrollLabel);
  }

  // ---------------------------------------------------------------- dialogs
  function veil(html) {
    closeVeil();
    const app = root.querySelector('.app') || root.firstElementChild;
    const v = document.createElement('div');
    v.className = 'veil'; v.innerHTML = html;
    v.addEventListener('contextmenu', e => e.preventDefault());
    app.appendChild(v);
    return v;
  }
  function closeVeil() { root.querySelectorAll('.veil').forEach(v => v.remove()); overlay = null; }

  const WARN = '<svg class="warn" viewBox="0 0 44 40"><path d="M22 2 L42 38 H2 Z" fill="#e0a526"/><rect x="20" y="13" width="4" height="14" fill="#fff"/><circle cx="22" cy="32" r="2.4" fill="#fff"/></svg>';

  function openFinish() {
    if (overlay) return;
    overlay = 'finish';
    const sec = curSection(), its = curItems();
    const qs = its.filter(i => i.t === 'q');
    const lastTest = isLastSection() && att.mode === 'full';
    let unatt, flagged = 0, answered;
    if (sec.kind === 'writing') { answered = (att.essay.text || '').trim() ? 1 : 0; unatt = answered ? 0 : 1; }
    else {
      answered = qs.filter(i => att.answers[i.q.id]).length;
      unatt = qs.length - answered;
      flagged = qs.filter(i => att.flags[i.q.id]).length;
    }
    const rem = Clock.remaining(curStep(), now());
    const facts = [];
    if (unatt) facts.push(sec.kind === 'writing' ? 'not written a response' : 'unattempted questions');
    if (flagged) facts.push('flagged questions');
    if (rem > 1000) facts.push('time still remaining');
    const joined = facts.length > 1 ? facts.slice(0, -1).join(', ') + ' and ' + facts[facts.length - 1] : facts[0];
    const what = lastTest ? 'the test' : 'the section';
    let body = '';
    if (facts.length) body += `<p>You have <b>${joined}</b> in this section.</p>`;
    if (sec.scored && answered === 0) body += `<p><b>You have not answered any questions.</b> On the real test you must answer at least one question in every section.</p>`;
    body += `<p>If you select ${lastTest ? 'Finish Test' : 'Finish Section'}, you will not be able to return to ${what}.</p>`;
    if (T.reviewGridInFinishDialog && qs.length) {
      body += `<div class="legend"><span><i style="background:var(--answered)"></i>Answered ${answered}</span><span><i style="background:var(--greenLight)"></i>Unanswered ${unatt}</span><span><i style="outline:2px solid var(--gold);outline-offset:-2px;background:#fff"></i>Flagged ${flagged}</span></div>
        <div class="grid">${its.map((it, i) => it.t !== 'q' ? '' : `<button data-go="${i}" class="${att.answers[it.q.id] ? 'att' : ''}${att.flags[it.q.id] ? ' flg' : ''}" title="Go to question ${it.q.number}">${it.q.number}</button>`).join('')}</div>`;
    }
    body += `<p>Are you sure you would like to finish ${lastTest ? 'the test' : 'this section'}?</p>`;
    const v = veil(`<div class="dlg"><h2>Confirm ${lastTest ? 'Finish Test' : 'Finish Section'}</h2>
      <div class="c">${WARN}<div>${body}</div></div>
      <div class="r"><button class="gb gy" data-a="no">${esc(lastTest ? L.finishTestNo : L.finishNo)}</button>
      <button class="gb" data-a="yes">${esc(lastTest ? L.finishTestYes : L.finishYes)}</button></div></div>`);
    v.querySelector('[data-a=no]').onclick = closeVeil;
    v.querySelector('[data-a=yes]').onclick = () => { closeVeil(); closeStep('finish', now()); Store.save(); render(); };
    v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeVeil(); go(+b.dataset.go); });
  }

  function showExpired() {
    overlay = 'expired';
    const v = veil(`<div class="dlg"><h2>Section Time Expired</h2>
      <div class="c">${WARN}<div><p>The time for the previous section has expired. Your answers have been saved.</p></div></div>
      <div class="r"><button class="gb" data-a="close">Close</button></div></div>`);
    v.querySelector('[data-a=close]').onclick = () => {
      att.showExpired = false; Store.save(); closeVeil();
      if (att.confirmName && root.querySelector('.app')) showConfirmName();
    };
  }

  function showConfirmName() {
    overlay = 'name';
    const v = veil(`<div class="dlg"><h2>Confirm your name</h2>
      <div class="c"><span></span><div><p>Are you <b>${esc(T.candidate)}</b>?</p><p data-msg hidden>Please raise your hand. The test administrator will help you.</p></div></div>
      <div class="r" style="flex-direction:row;justify-content:flex-end"><button class="gb gy" data-a="no">No</button><button class="gb" data-a="yes">Yes</button></div></div>`);
    v.querySelector('[data-a=yes]').onclick = () => { att.confirmName = false; Store.save(); closeVeil(); };
    v.querySelector('[data-a=no]').onclick = () => { v.querySelector('[data-msg]').hidden = false; };
  }

  function openHelp() {
    if (overlay) return;
    overlay = 'help';
    let p = 0;
    const draw = () => {
      const v = veil(tutorialHtml(p, true));
      overlay = 'help';
      v.querySelector('[data-t=close]').onclick = closeVeil;
      v.querySelector('[data-t=back]').onclick = () => { p = Math.max(0, p - 1); draw(); };
      v.querySelector('[data-t=next]').onclick = () => { if (p === TUT.length - 1) closeVeil(); else { p++; draw(); } };
    };
    draw();
  }

  function showFive() {
    const app = root.querySelector('.app'); if (!app) return;
    const d = document.createElement('div');
    d.className = 'five';
    d.innerHTML = `<span>${esc(L.fiveMinutes)}</span><button title="Close">✕</button>`;
    d.querySelector('button').onclick = () => { att.fiveDismissed[curStep().sectionId] = true; Store.save(); d.remove(); };
    d.addEventListener('mousedown', e => e.preventDefault());
    app.appendChild(d);
  }

  // ---------------------------------------------------------------- public
  window.Exam = {
    startFull(testId, speed) { createFull(testId, speed); },
    startSection(testId, sectionId, speed) { createSection(testId, sectionId, speed); },
    resume, mount, unmount,
    get attempt() { return att; },
    isRunning() { return !!(att && att.phase !== 'complete'); }
  };
})();
