/* Turns attempts into results: marks, timing, skills, patterns, insights. No DOM. */
(function () {
  'use strict';
  const T = window.THEME;
  const S = () => Data.D.scoring;
  const LET = ['A', 'B', 'C', 'D', 'E'];

  const finished = a => a && a.phase === 'complete';
  const grade = () => Store.state.settings.grade || 9;

  // One row per question of a closed section.
  function sectionRows(att, sec) {
    return Data.questions(sec).map(({ q, passage }) => {
      const given = att.answers[q.id] || null;
      const status = !given ? 'blank' : given === q.answer ? 'right' : 'wrong';
      const ms = att.qtime[q.id];
      const hist = att.history[q.id] || [];
      // first and every change of answer
      const vals = hist.map(h => h.v).filter(v => v);
      return {
        q, passage, sec, given, status,
        time: ms == null ? null : ms * (att.speed || 1) / 1000, // in test seconds, even on a sped-up practice run
        flagged: !!att.flags[q.id],
        visits: att.visits[q.id] || 0,
        first: vals[0] || null,
        changes: Math.max(0, vals.length - 1),
        lastAnsweredAt: hist.length ? hist[hist.length - 1].t * (att.speed || 1) / 1000 : null,
        reason: att.reasons[q.id] || null,
        attemptId: att.id
      };
    });
  }

  function closedSteps(att) {
    if (att.mode === 'paper') return att.steps;
    return att.steps.filter(s => s.closedAt && s.kind !== 'break');
  }

  // Full summary of one attempt
  function summarize(att) {
    const test = Data.test(att.testId);
    const level = test.maths_level;
    const out = { att, test, sections: [], areas: {}, rows: [] };
    closedSteps(att).forEach(step => {
      const sec = Data.section(att.testId, step.sectionId);
      if (sec.kind === 'writing') {
        out.sections.push({ sec, step, writing: true, used: step.closedAt - step.startedAt });
        return;
      }
      const rows = sectionRows(att, sec);
      const c = count(rows);
      const usedMs = step.closedAt != null ? (step.closedAt - step.startedAt) * att.speed : null;
      const allowedMs = sec.minutes * 60000;
      out.sections.push({ sec, step, rows, ...c, raw: Scoring.raw(c.right, c.wrong), used: usedMs, allowed: allowedMs, closedBy: step.closedBy });
      out.rows.push(...rows);
    });
    // areas
    ['maths', 'reading', 'verbal'].forEach(area => {
      const secs = out.sections.filter(s => s.rows && Data.area(s.sec) === area);
      if (!secs.length) return;
      const c = { right: 0, wrong: 0, blank: 0 };
      secs.forEach(s => { c.right += s.right; c.wrong += s.wrong; c.blank += s.blank; });
      const raw = Scoring.raw(c.right, c.wrong);
      const key = area === 'maths' ? 'quantitative' : area;
      const max = area === 'maths' ? 50 : area === 'reading' ? 40 : 60;
      // One maths section alone: estimate by doubling its raw mark
      const partial = area === 'maths' && secs.length === 1;
      const rawForScale = partial ? raw * 2 : raw;
      const scaled = Scoring.scaled(S(), key, rawForScale, area === 'maths' ? level : null);
      out.areas[area] = {
        area, ...c, raw, max: partial ? 25 : max, partial, scaled,
        pct: Scoring.percentileLabel(S(), key, scaled, grade())
      };
    });
    const A = out.areas;
    if (A.maths && !A.maths.partial && A.reading && A.verbal) {
      out.total = A.maths.scaled + A.reading.scaled + A.verbal.scaled;
      out.totalPct = Scoring.totalPercentileLabel(S(), out.total, grade());
      out.nextCut = Scoring.nextCutoff(S(), out.total, grade());
    }
    return out;
  }

  function count(rows) {
    const c = { right: 0, wrong: 0, blank: 0 };
    rows.forEach(r => c[r.status]++);
    return c;
  }

  // Latest result for every question across all finished attempts (for running totals)
  function allLatestRows() {
    const atts = Object.values(Store.state.attempts).filter(finished).sort((a, b) => a.finishedAt - b.finishedAt);
    const map = {};
    atts.forEach(a => summarize(a).rows.forEach(r => { map[r.q.id] = r; }));
    return Object.values(map);
  }

  // Latest closed result per section id, for the Home table and Progress
  function latestBySection() {
    const atts = Object.values(Store.state.attempts).filter(finished).sort((a, b) => a.finishedAt - b.finishedAt);
    const map = {};
    atts.forEach(a => summarize(a).sections.forEach(s => { map[s.sec.id] = { ...s, att: a }; }));
    return map;
  }

  // Per test: raw marks by area (null when not done), and the total if all three exist.
  function testMarks(testId) {
    const L = latestBySection();
    const t = Data.test(testId);
    const res = { maths: null, reading: null, verbal: null, total: null, totalPct: null, sectionsDone: [] };
    const q = t.sections.filter(s => s.kind === 'quantitative').map(s => L[s.id]).filter(Boolean);
    const sectionDone = id => !!L[id];
    t.sections.forEach(s => { if (sectionDone(s.id)) res.sectionsDone.push(s.id); });
    if (q.length === 2) {
      const right = q[0].right + q[1].right, wrong = q[0].wrong + q[1].wrong;
      const raw = Scoring.raw(right, wrong);
      res.maths = { raw, scaled: Scoring.scaled(S(), 'quantitative', raw, t.maths_level) };
    } else if (q.length === 1) res.mathsHalf = q[0].raw;
    const r = t.sections.find(s => s.kind === 'reading'), v = t.sections.find(s => s.kind === 'verbal');
    if (L[r.id]) res.reading = { raw: L[r.id].raw, scaled: Scoring.scaled(S(), 'reading', L[r.id].raw) };
    if (L[v.id]) res.verbal = { raw: L[v.id].raw, scaled: Scoring.scaled(S(), 'verbal', L[v.id].raw) };
    if (res.maths && res.reading && res.verbal) {
      res.total = res.maths.scaled + res.reading.scaled + res.verbal.scaled;
      res.totalPct = Scoring.totalPercentileLabel(S(), res.total, grade());
    }
    return res;
  }

  // Skill table: this attempt vs everything so far, weakest first
  function skillTable(rows, allRows) {
    const g = {};
    rows.forEach(r => {
      const k = Data.skillLabel(r.q);
      const e = g[k] || (g[k] = { skill: k, right: 0, total: 0, times: [], allRight: 0, allTotal: 0 });
      e.total++; if (r.status === 'right') e.right++;
      if (r.time != null) e.times.push(r.time);
    });
    allRows.forEach(r => {
      const e = g[Data.skillLabel(r.q)]; if (!e) return;
      e.allTotal++; if (r.status === 'right') e.allRight++;
    });
    return Object.values(g).map(e => ({ ...e, acc: e.right / e.total, avg: e.times.length ? avg(e.times) : null }))
      .sort((a, b) => a.acc - b.acc || b.total - a.total);
  }

  function patternTable(rows) {
    const g = {};
    rows.filter(r => r.q.pattern).forEach(r => {
      const e = g[r.q.pattern] || (g[r.q.pattern] = { code: r.q.pattern, info: Data.pattern(r.q.pattern), right: 0, total: 0, missed: [], times: [] });
      e.total++; if (r.status === 'right') e.right++; else e.missed.push(r);
      if (r.time != null) e.times.push(r.time);
    });
    return Object.values(g).sort((a, b) => (a.right / a.total) - (b.right / b.total) || b.missed.length - a.missed.length || a.code.localeCompare(b.code, undefined, { numeric: true }));
  }

  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

  function fmtTime(s) {
    if (s == null) return '—';
    s = Math.round(s);
    if (s < 60) return s + ' s';
    return Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '');
  }
  function fmtMin(ms) { return ms == null ? '—' : (ms / 60000).toFixed(ms < 600000 ? 1 : 0).replace(/\.0$/, '') + ' min'; }

  // Plain-language findings, most useful first.
  function insights(sum) {
    const out = [];
    const rows = sum.rows.filter(r => r.sec.scored);
    const timed = rows.filter(r => r.time != null);

    // 1. Pace per section
    sum.sections.filter(s => s.rows && s.sec.scored && s.used != null).forEach(s => {
      const n = s.rows.length, perQ = s.allowed / 1000 / n;
      const tail = trailingBlanks(s.rows);
      if (s.closedBy === 'time' && tail >= 2) out.push({ w: 10 + tail, html: `<b>${s.sec.title}: you ran out of time.</b> The last ${tail} questions were left blank. The target pace is ${fmtTime(perQ)} a question; skip anything that passes ${fmtTime(perQ * 1.5)} and come back to it.` });
      else if (s.allowed - s.used > s.allowed * 0.25 && (s.wrong + s.blank) >= 3) out.push({ w: 6, html: `<b>${s.sec.title}: you finished with ${fmtMin(s.allowed - s.used)} unused</b> and ${s.wrong + s.blank} marks still on the table. Use spare time to check flagged and slow questions.` });
    });

    // 2. Slow and still wrong
    const slowWrong = timed.filter(r => r.time > Data.paceLimit(r.q) && r.status !== 'right');
    if (slowWrong.length >= 2) {
      const lost = slowWrong.reduce((a, r) => a + r.time, 0);
      out.push({ w: 9, html: `<b>${slowWrong.length} questions took longer than the limit and were still missed</b> (${fmtTime(lost)} in all). That time would have bought easier marks elsewhere. They were: ${slowWrong.slice(0, 6).map(r => qName(r)).join(', ')}${slowWrong.length > 6 ? '…' : ''}.` });
    }

    // 3. Weakest skills (at least 2 questions)
    const sk = skillTable(rows, rows).filter(s => s.total >= 2 && s.acc < 0.75).slice(0, 3);
    if (sk.length) out.push({ w: 8, html: `<b>Weakest skills:</b> ${sk.map(s => `${s.skill} (${s.right} of ${s.total})`).join('; ')}.` });

    // 4. Maths patterns with a method to use next time
    const pt = patternTable(rows).filter(p => p.missed.length).slice(0, 3);
    pt.forEach(p => { if (p.info) out.push({ w: 7, html: `<b>Pattern ${p.code}, ${p.info.name}:</b> missed ${p.missed.length} of ${p.total}. Method: ${p.info.method}` }); });

    // 5. Changing answers
    const toWrong = rows.filter(r => r.changes && r.first === r.q.answer && r.status !== 'right').length;
    const toRight = rows.filter(r => r.changes && r.first && r.first !== r.q.answer && r.status === 'right').length;
    if (toWrong + toRight >= 2) out.push({ w: 5, html: `<b>Changing answers:</b> ${toRight} change${toRight === 1 ? '' : 's'} from wrong to right, ${toWrong} from right to wrong. ${toWrong > toRight ? 'Your first instinct was better: only change an answer when you find a real mistake.' : 'Your second looks paid off.'}` });

    // 6. Guessing on flagged questions
    const fl = rows.filter(r => r.flagged && r.given);
    if (fl.length >= 3) {
      const net = fl.reduce((a, r) => a + (r.status === 'right' ? 1 : -0.25), 0);
      out.push({ w: 4, html: `<b>Flagged and answered:</b> ${fl.filter(r => r.status === 'right').length} right, ${fl.filter(r => r.status === 'wrong').length} wrong, net ${net >= 0 ? '+' : ''}${net} marks. ${net > 0 ? 'Educated guesses are paying off: keep answering when you can cross out at least one choice.' : 'Guesses cost marks here: leave a question blank unless you can cross out two choices.'}` });
    }

    // 7. Rushed answers at the very end
    sum.sections.filter(s => s.rows && s.sec.scored && s.used != null).forEach(s => {
      const secLen = s.allowed / 1000; // test seconds
      const late = s.rows.filter(r => r.lastAnsweredAt != null && r.lastAnsweredAt > secLen - 120);
      if (late.length >= 4) {
        const acc = late.filter(r => r.status === 'right').length;
        out.push({ w: 3, html: `<b>${s.sec.title}: ${late.length} answers were chosen in the last two minutes</b>, ${acc} of them right.` });
      }
    });

    // 8. Reading: by passage
    const byP = {};
    rows.filter(r => r.passage && r.sec.kind === 'reading').forEach(r => {
      const e = byP[r.passage.id] || (byP[r.passage.id] = { p: r.passage, right: 0, total: 0, time: 0 });
      e.total++; if (r.status === 'right') e.right++; e.time += r.time || 0;
    });
    const worstP = Object.values(byP).filter(e => e.right / e.total < 0.7).sort((a, b) => a.right / a.total - b.right / b.total)[0];
    if (worstP) out.push({ w: 6, html: `<b>Hardest passage:</b> ${worstP.p.genre} (${worstP.p.credit.replace(/^From /, '')}): ${worstP.right} of ${worstP.total} right, ${fmtTime(worstP.time)} on its questions.` });

    if (sum.att.mode === 'full' && sum.att.blurs) out.push({ w: 2, html: `<b>The window lost focus ${sum.att.blurs} time${sum.att.blurs === 1 ? '' : 's'}.</b> At Prometric there is nothing else on the screen.` });

    if (!out.length) out.push({ w: 0, html: 'Nothing stands out: accuracy and pace were steady across the board.' });
    return out.sort((a, b) => b.w - a.w);
  }

  function trailingBlanks(rows) {
    let n = 0;
    for (let i = rows.length - 1; i >= 0 && rows[i].status === 'blank'; i--) n++;
    return n;
  }
  function qName(r) { return `${r.sec.title} ${r.q.number}`; }

  window.Analysis = { summarize, sectionRows, allLatestRows, latestBySection, testMarks, skillTable, patternTable, insights, fmtTime, fmtMin, avg, finished, trailingBlanks, qName, LET };
})();
