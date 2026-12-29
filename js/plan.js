/* The Plan page: today's list, the score ruler and the days up to the test. The planning itself is in planner.js.
   Store.state.plan = { mins, goal, start: { maths, reading, verbal } (typed in by hand, until there are real results),
                        day, key, days: the plan as made that morning, ticks: { row: 1 } }
   A day's plan is made once and kept, so the list doesn't shift while it's being worked through. */
(function () {
  'use strict';
  const T = window.THEME, P = window.Planner, DAY = 864e5, GAP = 2 * DAY;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = { maths: 'Maths', reading: 'Reading', verbal: 'Verbal' };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d; };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const hm = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  const fmt = n => n.toLocaleString('en-US');
  const num = n => Number.isInteger(n) ? String(n) : String(+n.toFixed(2));
  const grade = () => Store.state.settings.grade || 9;
  const plan = () => Store.state.plan || {};
  const setPlan = o => { Store.state.plan = Object.assign({}, plan(), o); Store.save(); };
  function daysLeft() {
    const s = Store.state.settings.examDate; if (!s) return null;
    return Math.round((new Date(s + 'T00:00:00') - midnight()) / DAY);
  }

  // ------------------------------------------------------------ where you are now
  // The latest raw mark in each area, from any finished test, section or paper. One maths section counts double.
  function latest() {
    const out = {};
    Object.values(Store.state.attempts).filter(Analysis.finished).sort((a, b) => b.finishedAt - a.finishedAt).forEach(a => {
      const s = Analysis.summarize(a);
      Object.values(s.areas).forEach(x => {
        if (out[x.area] != null) return;
        const top = x.area === 'maths' && s.test.maths_level === 'top' ? Data.D.scoring.top_level_allowance : 0;
        out[x.area] = Math.min(P.MAX[x.area], x.raw * (x.partial ? 2 : 1) + top);
      });
    });
    return out;
  }
  function standing() {
    const real = latest(), typed = plan().start || {}, now = {};
    P.AREAS.forEach(a => { now[a] = real[a] != null ? real[a] : typed[a] != null ? typed[a] : Math.round(P.MAX[a] * .7); });
    return { now, known: P.AREAS.every(a => real[a] != null || typed[a] != null), guessed: P.AREAS.filter(a => real[a] == null && typed[a] == null), real };
  }
  const scale = (a, raw) => Scoring.scaled(Data.D.scoring, a === 'maths' ? 'quantitative' : a, raw, null);
  const total = m => P.AREAS.reduce((t, a) => t + scale(a, m[a]), 0);

  // ------------------------------------------------------------ what is waiting
  function misses() {
    const st = Store.state;
    return Analysis.allLatestRows().filter(r => r.status !== 'right').map(r => {
      const tries = st.retries[r.q.id] || [], last = tries[tries.length - 1];
      if (last && last.correct) return null;
      return (last ? last.ts : st.attempts[r.attemptId].finishedAt) + T.retryAfterDays * DAY;
    }).filter(Boolean);
  }
  // Times → how many come due on day 0 (or are overdue), 1, 2…
  function byDay(times) {
    const t0 = midnight(), out = [];
    times.forEach(t => { const d = Math.max(0, Math.floor((t - t0) / DAY)); if (d < 60) out[d] = (out[d] || 0) + 1; });
    return Array.from(out, n => n || 0);
  }
  function make(days, mins) {
    const st = Store.state, L = Analysis.latestBySection(), v = st.verbal || {}, forms = (st.patterns || {}).forms || {};
    const sections = [], tests = [];
    Data.D.index.forEach(ix => {
      const secs = Data.test(ix.id).sections, scored = secs.filter(s => s.scored);
      if (!scored.some(s => L[s.id])) tests.push({ id: ix.id, title: ix.title, mins: secs.reduce((a, s) => a + s.minutes, 0) });
      scored.filter(s => !L[s.id]).forEach(s => sections.push({ id: s.id, test: ix.id, testTitle: ix.title, title: s.title, area: Data.area(s), mins: s.minutes }));
    });
    const R = Object.values(v.words || {}), learnt = R.filter(r => r.lvl >= 1).length;
    const { now, real } = standing(), known = P.AREAS.filter(a => real[a] != null || (plan().start || {})[a] != null);
    const weak = known.length ? known.sort((a, b) => scale(a, now[a]) - scale(b, now[b]))[0] : null;
    return P.build({
      days, mins, horizon: 14, sections, tests, weak,
      miss: byDay(misses()), due: byDay(R.filter(r => r.lvl === 1).map(r => (r.at || 0) + GAP)),
      groups: Math.ceil((Data.D.words.length - learnt) / 8), roots: Math.max(0, 27 - Math.floor(Object.entries(v.roots || {}).filter(([id, r]) => r.lvl >= 1 && !id.startsWith('dev:')).length / 8)),
      pats: Math.max(0, 90 - Object.values(forms).filter(f => f.lvl >= 1).length)
    });
  }
  function current() {
    const days = daysLeft(), p = plan(), mins = p.mins || 60, key = [Store.state.settings.examDate, mins].join('|');
    if (days == null || days < 0) return null;
    if (p.day !== Store.today() || p.key !== key || !p.days) setPlan({ day: Store.today(), key, days: make(days, mins), ticks: {} });
    return { left: days, mins, days: plan().days, ticks: plan().ticks || {} };
  }

  // ------------------------------------------------------------ how far along each job is
  function progress(t) {
    const t0 = midnight(), st = Store.state, v = st.verbal || {}, on = o => Object.values(o || {});
    const L = t.k === 'sec' || t.k === 'test' ? Analysis.latestBySection() : null;
    if (t.k === 'sec') return L[t.id] ? 1 : 0;
    if (t.k === 'test') { const s = Data.test(t.test).sections.filter(x => x.scored); return s.filter(x => L[x.id]).length / s.length; }
    const n = t.k === 'miss' ? on(st.retries).filter(a => a.some(x => x.ts >= t0)).length
      : t.k === 'rev' ? on(v.words).filter(r => (r.lvl === 2 && r.at >= t0) || (r.mxat || 0) >= t0 || (r.miss || 0) >= t0).length
      : t.k === 'word' ? on(v.words).filter(r => (r.t1 || 0) >= t0).length
      : t.k === 'root' ? Object.entries(v.roots || {}).filter(([id, r]) => (r.t1 || 0) >= t0 && !id.startsWith('dev:')).length
      : t.k === 'pat' ? on((st.patterns || {}).qs).filter(q => (q.t || 0) >= t0).length : 0;
    return t.n ? Math.min(1, n / t.n) : 0;
  }
  function reportOf(title) {
    const ix = Data.D.index.find(x => x.title === title), a = ix && Object.values(Store.state.attempts).filter(x => Analysis.finished(x) && x.testId === ix.id).sort((x, y) => y.finishedAt - x.finishedAt)[0];
    return a ? '#report/' + a.id : '#home';
  }
  const JOB = {
    test: t => ['Sit ' + t.title + ' in full', 'One sitting, breaks included', '#sections/' + t.test],
    sec: t => [t.title, 'On the exam screen, timed', '#sections/' + t.test],
    report: t => ['Go through your ' + t.title + ' report', 'Say why you missed each one', reportOf(t.title)],
    miss: t => ['Retry ' + plural(t.n, 'mistake'), 'Questions you missed, two days on', '#errors'],
    rev: t => ['Review ' + plural(t.n, 'word'), 'Due today, so they stick', '#words'],
    word: t => ['Learn ' + plural(t.sets, 'word group'), t.n + ' new words', '#words'],
    root: t => ['Learn ' + plural(t.sets, 'set') + ' of roots', t.n + ' word parts', '#words/roots'],
    pat: t => ['Maths patterns', 'About ' + t.n + ' questions', '#patterns'],
    check: () => ['Get your things ready', 'ID, admission ticket, snack, sleep', 'blog/upper-level-ssat-test-day/']
  };

  // ------------------------------------------------------------ today's list (also on the dashboard)
  function dateAsk() {
    return `<div class="card2 pl-ask"><div><b>When is your test?</b><p class="muted">Give a date and every day up to it gets a short list of what to do.</p></div>
      <label class="field">Test date<input type="date" data-pl-date min="${Store.today()}"></label></div>`;
  }
  function todayCard(onHome) {
    const c = current();
    if (!c) return dateAsk();
    if (c.left === 0) return `<div class="card2 pl-today"><h2>Today is the day</h2><p>Nothing left to study. Read each question to the end, skip what stalls you, and come back to it.</p></div>`;
    const list = c.days[0].tasks, state = list.map((t, i) => ({ t, i, p: c.ticks[i] ? 1 : progress(t) }));
    const done = state.filter(x => x.p >= 1).length, left = state.filter(x => x.p < 1).reduce((a, x) => a + x.t.mins, 0), first = state.find(x => x.p < 1);
    return `<div class="card2 pl-today"><div class="pl-head"><h2>Today</h2><span class="muted">${done === list.length ? 'All done. Rest, or carry on if you like.' : `${done ? done + ' of ' + list.length + ' done · ' : ''}about ${hm(left)}${done ? ' left' : ''}`}</span>${onHome ? '<a class="arrow" href="#plan">Your plan</a>' : ''}</div>
      <ul class="pl-list">${state.map(({ t, i, p }) => {
        const [name, why, href] = JOB[t.k](t), full = p >= 1;
        return `<li class="${full ? 'done' : ''}"><button class="pl-tick" data-pl-tick="${i}" aria-pressed="${full}" aria-label="${full ? 'Done' : 'Mark as done'}: ${esc(name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="r" cx="12" cy="12" r="10"/>${p > 0 && !full ? `<circle class="p" cx="12" cy="12" r="10" pathLength="100" stroke-dasharray="${Math.round(p * 100)} 100"/>` : ''}<path class="c" pathLength="1" d="M7 12.6l3.4 3.3L17.2 8.6"/></svg></button>
          <div><b>${esc(name)}</b><span class="muted">${esc(why)}</span></div><span class="muted tnum">${hm(t.mins)}</span>
          <a class="pbtn sm${first && first.i === i ? ' go' : ''}" href="${href}"${!full && t.k === 'sec' ? ` data-pl-sec="${t.test}|${t.id}"` : ''}${!full && t.k === 'test' && !p ? ` data-pl-full="${t.test}"` : ''}>${full ? 'Again' : p > 0 ? 'Continue' : t.k === 'check' ? 'Read' : 'Start'}</a></li>`;
      }).join('')}</ul></div>`;
  }
  function wireToday(box, redraw) {
    const d = box.querySelector('[data-pl-date]');
    if (d) d.onchange = () => { if (!d.value || d.value < Store.today()) return; Store.state.settings.examDate = d.value; Store.save(); redraw(); };
    box.querySelectorAll('[data-pl-sec]').forEach(a => a.onclick = e => { e.preventDefault(); Pages.startSection(...a.dataset.plSec.split('|')); });
    box.querySelectorAll('[data-pl-full]').forEach(a => a.onclick = e => { e.preventDefault(); Pages.startFull(a.dataset.plFull); });
    box.querySelectorAll('[data-pl-tick]').forEach(b => b.onclick = () => {
      const i = b.dataset.plTick, ticks = Object.assign({}, plan().ticks);
      if (ticks[i]) delete ticks[i]; else if (progress(plan().days[0].tasks[i]) >= 1) return; else ticks[i] = 1;
      setPlan({ ticks });
      const old = b.closest('.pl-today'), tmp = document.createElement('div');
      tmp.innerHTML = todayCard(!!old.querySelector('a[href="#plan"]')); const neu = tmp.firstElementChild;
      if (ticks[i]) neu.querySelector(`[data-pl-tick="${i}"]`).classList.add('just');
      old.replaceWith(neu); wireToday(neu, redraw); neu.querySelector(`[data-pl-tick="${i}"]`).focus({ preventScroll: true });
    });
  }

  // ------------------------------------------------------------ the score ruler
  const PENCIL = `<svg viewBox="0 0 26 104" aria-hidden="true"><path d="M3 12h20v8H3z" fill="#b9bcc2"/><path d="M3 14.6h20M3 17.4h20" stroke="#8d9198" stroke-width="1"/><path d="M5 2h16a2 2 0 0 1 2 2v8H3V4a2 2 0 0 1 2-2z" fill="#d4432c"/>
    <path d="M3 20h6.7v54H3z" fill="#e2ad14"/><path d="M9.7 20h6.6v54H9.7z" fill="#f5c330"/><path d="M16.3 20H23v54h-6.7z" fill="#d79f0c"/><path d="M3 74q3.3-4 6.7 0q3.3-4 6.6 0q3.4-4 6.7 0L13 102z" fill="#efd9b0"/><path d="M10 93.6h6L13 102z" fill="#1e2127"/></svg>`;
  function cuts() { return Data.D.scoring.total_percentile_cutoffs[String(grade())].slice().sort((a, b) => a.lowest_total - b.lowest_total); }
  function rulerHtml(S, goal) {
    const lo = total(S.now) < 1990 ? 1500 : 1950, hi = 2400, x = v => (100 * Math.max(0, Math.min(1, (v - lo) / (hi - lo)))).toFixed(3);
    const step = lo === 1500 ? 20 : 10; let ticks = '';
    for (let v = lo; v <= hi; v += step) { const big = v % (step * 5) === 0; ticks += `<i style="left:${x(v)}%" class="${big ? 'b' : ''}"></i>`; if (v % (step * 10) === 0) ticks += `<span style="left:${x(v)}%">${fmt(v)}</span>`; }
    const marks = cuts().filter(c => (lo === 1500 ? [60, 80, 95] : [60, 70, 80, 90, 95, 99]).includes(c.percentile));
    return `<div class="pl-ruler" data-lo="${lo}" data-hi="${hi}" aria-hidden="true">
      <div class="pl-stand"><div class="pl-now" style="left:${x(total(S.now))}%"><span>${S.known ? 'now' : 'start'}</span></div><div class="pl-goal" data-goalflag><span></span></div><div class="pl-pencil" data-pencil>${PENCIL}</div></div>
      <div class="pl-line" data-line></div><div class="pl-scale"><div>${ticks}</div></div>
      <div class="pl-pcts">${marks.map(c => `<span style="left:${x(c.lowest_total)}%" class="p${c.percentile}">${c.percentile}th</span>`).join('')}</div></div>`;
  }
  function scoreBox(S) {
    const goal = plan().goal || 95, from = S.guessed.length === 3 ? 'none' : S.known ? 'all' : 'some';
    return `<h2>Your score, mark by mark</h2>
      <p class="muted pl-intro">${from === 'none' ? 'No results yet, so these are only a guess. Slide each one to your last practice mark, then save it as your starting point.' : from === 'some' ? `No result yet for ${S.guessed.map(a => NAMES[a].toLowerCase()).join(' or ')}, so that part is a guess.` : 'These are your latest results. Slide a subject to see what a few more marks would do.'}</p>
      <div class="card2 pl-score"><div class="pl-top"><div><b class="pl-total tnum" data-total></b><span class="muted" data-pct></span></div>
        <div class="pl-aim"><span class="muted">Goal</span><div class="seg" role="group" aria-label="Goal percentile">${[80, 90, 95, 98].map(g => `<button data-goal="${g}" class="${g === goal ? 'on' : ''}" aria-pressed="${g === goal}">${g}th</button>`).join('')}</div></div></div>
        ${rulerHtml(S, goal)}
        <div class="pl-subs">${P.AREAS.map(a => `<div class="pl-sub"><div class="pl-sub-h"><b>${NAMES[a]}</b><span class="tnum" data-raw="${a}"></span></div>
          <div class="pl-slide"><i style="left:calc(11px + (100% - 22px) * ${(S.now[a] / P.MAX[a]).toFixed(4)})"></i><input type="range" min="0" max="${P.MAX[a]}" step="0.25" value="${S.now[a]}" data-slide="${a}" aria-label="${NAMES[a]} marks out of ${P.MAX[a]}"></div>
          <div class="muted" data-worth="${a}"></div></div>`).join('')}</div>
        <div class="pl-route"><p data-say aria-live="polite"></p><div class="row"><button class="pbtn ink" data-route></button><button class="pbtn" data-start hidden>Save as my starting point</button><button class="linkbtn" data-reset hidden>Back to ${S.known ? 'now' : 'the start'}</button></div></div>
      </div>
      <p class="muted pl-note">Estimates. The SSAT doesn't publish how marks turn into scores. A mark is one more right answer; turning a wrong answer into a right one gives 1¼.</p>`;
  }
  function wireScore(box, S, redraw) {
    const $ = s => box.querySelector(s), what = Object.assign({}, S.now), ruler = $('.pl-ruler'), pencil = $('[data-pencil]'), line = $('[data-line]');
    const lo = +ruler.dataset.lo, hi = +ruler.dataset.hi, frac = v => Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    let goal = plan().goal || 95, at = frac(total(S.now)), lean = 0, run = 0, last = 0, anim = 0;
    const cut = () => cuts().find(c => c.percentile === goal).lowest_total;
    // The pencil follows the total: quick, and leaning into the direction it moves.
    function place() {
      const w = ruler.clientWidth, from = frac(total(S.now));
      pencil.style.transform = `translate3d(${(at * w).toFixed(1)}px,0,0) rotate(${lean.toFixed(2)}deg)`;
      line.style.transform = `translateX(${Math.min(at, from) * w}px) scaleX(${Math.abs(at - from) * w})`;
    }
    function tick(now) {
      if (!box.isConnected) return;
      const to = frac(total(what)), gap = to - at, f = last ? Math.min(6, (now - last) / 16.7) : 1; last = now;   // same speed on any screen
      at += gap * (1 - Math.pow(.76, f)); lean += (Math.max(-16, Math.min(16, gap * 160)) - lean) * (1 - Math.pow(.7, f));
      if (Math.abs(gap) < .0004 && Math.abs(lean) < .1) { at = to; lean = 0; place(); anim = last = 0; return; }
      place(); anim = requestAnimationFrame(tick);
    }
    const go = () => { if (still()) { at = frac(total(what)); place(); } else if (!anim) anim = requestAnimationFrame(tick); };
    function show() {
      const t = total(what), t0 = total(S.now), moved = P.AREAS.some(a => what[a] !== S.now[a]);
      $('[data-total]').textContent = fmt(t);
      $('[data-pct]').innerHTML = `${esc(ordinal(Scoring.totalPercentileLabel(Data.D.scoring, t, grade())))} percentile, estimated${moved && t !== t0 ? ` · <b>${t > t0 ? '+' : '−'}${Math.abs(t - t0)}</b>` : ''}`;
      const gains = P.AREAS.map(a => what[a] >= P.MAX[a] ? 0 : scale(a, Math.min(P.MAX[a], what[a] + 1)) - scale(a, what[a])), best = Math.max(...gains);
      P.AREAS.forEach((a, i) => {
        const el = $(`[data-slide="${a}"]`), d = what[a] - S.now[a];
        el.value = what[a]; el.style.setProperty('--v', what[a] / P.MAX[a]);
        el.setAttribute('aria-valuetext', `${num(what[a])} of ${P.MAX[a]}, scaled score ${scale(a, what[a])}`);
        $(`[data-raw="${a}"]`).innerHTML = `${num(what[a])}<span class="muted"> / ${P.MAX[a]}</span>${d ? ` <em>${d > 0 ? '+' : '−'}${num(Math.abs(d))}</em>` : ''}`;
        $(`[data-worth="${a}"]`).innerHTML = what[a] >= P.MAX[a] ? 'Full marks' : scale(a, what[a]) >= 800 ? 'Top score already' : gains[i] === best && best > 0 && gains.filter(g => g === best).length === 1 ? `<mark>Next mark: +${gains[i]} points</mark> the most of the three` : `Next mark: +${gains[i]} points`;
      });
      const flag = $('[data-goalflag]'); flag.style.left = frac(cut()) * 100 + '%'; flag.firstElementChild.textContent = goal + 'th'; flag.classList.toggle('met', t >= cut());
      const r = P.route(S.now, cut(), scale), need = r && P.AREAS.filter(a => r[a]);
      $('[data-route]').textContent = 'Show the way to the ' + goal + 'th'; $('[data-route]').hidden = !need || !need.length;
      $('[data-say]').innerHTML = !need ? `The ${goal}th needs ${fmt(cut())}.` : !need.length ? `<b>You're already at the ${goal}th.</b> It starts at ${fmt(cut())}.`
        : `<b>The ${goal}th starts at ${fmt(cut())}.</b> The most even way there: ${need.map(a => `${r[a]} more in ${NAMES[a].toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`;
      $('.pl-now').classList.toggle('on', Math.abs(frac(t) - frac(t0)) * ruler.clientWidth > 16);
      $('[data-reset]').hidden = !moved; $('[data-start]').hidden = !(S.guessed.length && moved);
      go();
    }
    // Slide the subjects to a set of marks together.
    function glide(to) {
      const from = Object.assign({}, what), my = ++run, t0 = performance.now(), dur = still() ? 0 : 700;
      const step = t => {
        if (my !== run || !box.isConnected) return;
        const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - Math.max(0, k), 3);
        P.AREAS.forEach(a => { what[a] = k < 1 ? Math.round((from[a] + (to[a] - from[a]) * e) * 4) / 4 : to[a]; });
        show(); if (k < 1) requestAnimationFrame(step);
      };
      if (dur) requestAnimationFrame(step); else step(0);
    }
    P.AREAS.forEach(a => {
      const el = $(`[data-slide="${a}"]`), put = v => { run++; what[a] = Math.max(0, Math.min(P.MAX[a], v)); show(); };
      el.oninput = () => { const v = +el.value; put(Math.abs(v - S.now[a]) < .5 ? S.now[a] : Math.round(v)); };   // whole marks, and it catches on where you are now
      el.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d) { e.preventDefault(); put(what[a] + d); } };
    });
    box.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => {
      goal = +b.dataset.goal; setPlan({ goal });
      box.querySelectorAll('[data-goal]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      show();
    });
    $('[data-route]').onclick = () => { const r = P.route(S.now, cut(), scale), to = {}; P.AREAS.forEach(a => { to[a] = S.now[a] + r[a]; }); glide(to); };
    $('[data-reset]').onclick = () => glide(S.now);
    $('[data-start]').onclick = () => { setPlan({ start: Object.assign({}, what), day: null }); redraw(); };
    if (window.ResizeObserver) new ResizeObserver(place).observe(ruler);
    show(); place();
  }
  function ordinal(p) { const m = /^(\D*)(\d+)$/.exec(String(p)); if (!m) return p; const n = +m[2], s = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; return m[1] + n + s; }

  // ------------------------------------------------------------ the days ahead
  function ahead(c) {
    const t0 = new Date(midnight()), day = d => { const x = new Date(t0); x.setDate(x.getDate() + d); return x; };
    const name = d => `<b>${day(d).toLocaleDateString('en-GB', { weekday: 'short' })}</b> ${day(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
    const rows = c.days.slice(1).map(d => {
      const big = d.tasks.filter(t => t.k === 'test' || t.k === 'sec'), rest = d.tasks.filter(t => !big.includes(t));
      return `<li><span class="pl-date">${name(d.d)}</span><div>${big.map(t => `<b>${esc(t.k === 'test' ? t.title + ', in full' : t.title)}</b>`).join(' · ')}${big.length && rest.length ? '<br>' : ''}<span class="muted">${rest.map(t => esc(JOB[t.k](t)[0])).join(' · ')}</span></div><span class="muted tnum">${hm(d.mins)}</span></li>`;
    }).join('');
    const more = c.left - c.days.length;
    return `<h2>The days ahead</h2><ol class="pl-days">${rows}${more > 0 ? `<li><span class="pl-date"></span><div class="muted">${plural(more, 'more day')} after this. The plan fills them in as you get closer.</div><span></span></li>` : ''}<li class="end"><span class="pl-date">${name(c.left)}</span><div><b>Test day</b></div><span></span></li></ol>
      <p class="muted pl-note">Made fresh each morning from your results: mistakes come back after two days, words when they're due, and your weakest subject goes first.${c.left > 1 ? ' The day before the test is kept light, with nothing new.' : ''}</p>`;
  }

  function page(root) {
    const c = current(), S = standing(), redraw = () => { const y = window.scrollY, el = root.isConnected ? root : document.querySelector('[data-page]'); page(el); if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); };
    root.innerHTML = `<div class="plain"><div class="wrap pl">
      <div class="hello"><div><h1>${c ? c.left === 0 ? 'Good luck today' : plural(c.left, 'day') + ' to go' : 'Your plan'}</h1></div>
        ${c && c.left ? `<div class="pl-mins noprint"><span class="muted">Time a day</span><div class="seg" role="group" aria-label="Study time a day">${[[30, '30 min'], [60, '1 h'], [120, '2 h'], [180, '3 h+']].map(([m, l]) => `<button data-mins="${m}" class="${m === c.mins ? 'on' : ''}" aria-pressed="${m === c.mins}">${l}</button>`).join('')}</div></div>` : ''}</div>
      ${Pages.saveBar()}<div data-today>${todayCard(false)}</div><section data-score>${scoreBox(S)}</section>${c && c.left ? ahead(c) : ''}</div></div>`;
    wireToday(root.querySelector('[data-today]'), redraw);
    wireScore(root.querySelector('[data-score]'), S, redraw);
    root.querySelectorAll('[data-mins]').forEach(b => b.onclick = () => { setPlan({ mins: +b.dataset.mins }); redraw(); });
  }

  window.Plan = { page, todayCard, wireToday, _make: make, _standing: standing, _progress: progress };
})();
