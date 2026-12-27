/* The score report: the diagnostic after a test or a section. */
(function () {
  'use strict';
  const T = window.THEME;
  const A = () => window.Analysis;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n2 = n => Number.isInteger(n) ? String(n) : String(+n.toFixed(2));
  const comma = n => n.toLocaleString('en-US');
  const fmt = (s) => A().fmtTime(s);

  // Keep only simple formatting from the essay (it was typed by him, but be safe).
  function cleanEssay(html) {
    const box = document.createElement('div');
    box.innerHTML = html || '';
    const ok = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, DIV: 1, P: 1, BR: 1, FONT: 1, SPAN: 1, BLOCKQUOTE: 1 };
    (function walk(n) {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 1) {
          if (!ok[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
          [...c.attributes].forEach(a => {
            const keep = (a.name === 'size' && c.tagName === 'FONT') || (a.name === 'style' && /^(\s*(text-align|margin-left|padding-left|font-size)\s*:[^;]+;?)+$/i.test(a.value));
            if (!keep) c.removeAttribute(a.name);
          });
          walk(c);
        }
      });
    })(box);
    return box.innerHTML;
  }

  function wordCount(text) { return ((text || '').trim().match(/\S+/g) || []).length; }

  function qView(r) {
    const q = r.q;
    const opts = q.choices_html.map((c, i) => {
      const l = A().LET[i];
      const cls = l === q.answer ? ' ans' : l === r.given ? ' his' : '';
      return `<div class="opt${cls}"><span>${l}</span><div>${c}</div></div>`;
    }).join('');
    const pas = r.passage ? `<div class="passage-mini">${r.passage.lines.map(l => `<div><span class="muted" style="display:inline-block;width:2.2em;text-align:right;margin-right:.6em">${l.number ?? ''}</span>${l.indent ? '&emsp;' : ''}${esc(l.text)}</div>`).join('')}</div>` : '';
    const pat = q.pattern && Data.pattern(q.pattern) ? `<p class="muted"><b>Pattern ${q.pattern}: ${esc(Data.pattern(q.pattern).name)}.</b> ${esc(Data.pattern(q.pattern).method)}</p>` : '';
    return `<div class="qview">${pas}<div class="stem${q.type === 'synonym' ? ' syn' : ''}">${q.stem_html}${q.figure_html ? `<div>${q.figure_html}</div>` : ''}</div>${opts}
      <div class="sol"><b>Working.</b> ${q.solution_html}</div>${pat}</div>`;
  }

  function render(root, attId) {
    const att = Store.state.attempts[attId];
    if (!att) { root.innerHTML = `<div class="plain"><div class="wrap"><p>No such report. <a href="#home">Back to the dashboard</a></p></div></div>`; return; }
    if (!A().finished(att)) { location.hash = '#home'; return; }
    const sum = A().summarize(att);
    const g = Store.state.settings.grade || 9;
    const test = sum.test;
    const allRows = A().allLatestRows();
    const scoredRows = sum.rows.filter(r => r.sec.scored);
    const timedSecs = sum.sections.filter(s => s.rows && s.used != null && att.mode !== 'paper');

    let h = `<div class="plain"><div class="wrap">${window.Pages ? Pages.saveBar() : ''}`;

    // ---- headline
    const what = att.mode === 'full' ? 'full test' : att.mode === 'paper' ? 'maths marked from paper' : sum.sections.map(s => s.sec.title).join(', ');
    if (sum.total) {
      h += `<h1>${esc(test.title)}: ${comma(sum.total)} out of 2,400 (estimated)</h1>`;
      h += `<p>Percentile for Grade ${g}: ${sum.totalPct} (estimated).${sum.nextCut ? ` The ${ordinal(sum.nextCut.percentile)} starts at ${comma(sum.nextCut.lowest_total)}.` : ''}</p>`;
    } else h += `<h1>${esc(test.title)}: ${esc(what)}</h1>`;
    h += `<p class="muted">${new Date(att.finishedAt).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${esc(what)}${test.maths_level === 'top' ? ' · top-percentile maths (+1.5 allowance before converting)' : ''}${att.speed !== 1 ? ` · <b>practice run at speed ×${att.speed}</b>` : ''}</p>`;
    h += `<p class="noprint row"><button class="pbtn" onclick="window.print()">Print or save as PDF</button></p>`;

    // ---- tiles
    h += `<div class="tiles">`;
    if (sum.total) h += tile('Total (est.)', comma(sum.total), `percentile ${sum.totalPct}`);
    ['maths', 'reading', 'verbal'].forEach(k => {
      const a = sum.areas[k]; if (!a) return;
      h += tile(cap(k) + (a.partial ? ' (one section)' : ''), a.scaled, `raw ${n2(a.raw)} / ${a.max} · pct ${a.pct}`);
    });
    if (timedSecs.length) {
      const used = timedSecs.reduce((x, s) => x + s.used, 0), allowed = timedSecs.reduce((x, s) => x + s.allowed, 0);
      h += tile('Time used', A().fmtMin(used), `of ${A().fmtMin(allowed)} allowed`);
    }
    if (att.mode === 'full') h += tile('Focus lost', att.blurs, att.blurs ? 'times the window lost focus' : 'stayed on the test');
    h += `</div>`;

    // ---- insights
    if (scoredRows.length) {
      h += `<h2>What to work on</h2><ol class="ins">${A().insights(sum).slice(0, 8).map(i => `<li>${i.html}</li>`).join('')}</ol>`;
    }

    // ---- learned or new (known.js)
    h += '<div data-known></div>';

    // ---- section table
    if (scoredRows.length) {
      h += `<h2>Marks by section</h2><table class="r"><tr><th>Section</th><th class="num">Right</th><th class="num">Wrong</th><th class="num">Blank</th><th class="num">Raw mark</th><th class="num">Scaled (est.)</th><th class="num">Percentile, Grade ${g} (est.)</th><th class="num">Time used</th></tr>`;
      ['maths', 'verbal', 'reading'].forEach(k => {
        const a = sum.areas[k]; if (!a) return;
        const secs = sum.sections.filter(s => s.rows && Data.area(s.sec) === k);
        const used = secs.every(s => s.used != null) && att.mode !== 'paper' ? secs.reduce((x, s) => x + s.used, 0) : null;
        const allowed = secs.reduce((x, s) => x + s.allowed, 0);
        h += `<tr><td>${cap(k)}${a.partial ? ' <span class="muted">(one of two sections; scaled from double)</span>' : ''}</td><td class="num">${a.right}</td><td class="num">${a.wrong}</td><td class="num">${a.blank}</td><td class="num">${n2(a.raw)} / ${a.max}</td><td class="num">${a.scaled}</td><td class="num">${a.pct}</td><td class="num">${used == null ? '—' : A().fmtMin(used) + ' of ' + A().fmtMin(allowed)}</td></tr>`;
      });
      const x = sum.sections.find(s => s.sec.kind === 'experimental');
      if (x) h += `<tr><td>Experimental <span class="muted">(not scored)</span></td><td class="num">${x.right}</td><td class="num">${x.wrong}</td><td class="num">${x.blank}</td><td class="num">${n2(x.raw)} / 16</td><td class="num">—</td><td class="num">—</td><td class="num">${x.used == null ? '—' : A().fmtMin(x.used)}</td></tr>`;
      h += `</table>`;
    } else if (sum.sections.some(s => s.sec.kind === 'experimental')) {
      const x = sum.sections.find(s => s.sec.kind === 'experimental');
      h += `<p>Experimental: ${x.right} right, ${x.wrong} wrong, ${x.blank} blank (not scored).</p>`;
    }

    // ---- time, section by section
    if (timedSecs.length) {
      h += `<h2>Time, section by section</h2><p class="muted">Seconds on each question. Bars above the dashed line passed the limit: maths ${T.paceLimits.maths} s, verbal ${T.paceLimits.synonym} s, reading ${T.paceLimits.reading} s.</p>`;
      timedSecs.forEach(s => {
        const timed = s.rows.filter(r => r.time != null);
        const slow = timed.filter(r => r.time > Data.paceLimit(r.q));
        const avgAll = timed.length ? A().avg(timed.map(r => r.time)) : null;
        const avgRight = timed.filter(r => r.status === 'right'), avgWrong = timed.filter(r => r.status === 'wrong');
        const tail = A().trailingBlanks(s.rows);
        h += `<h3>${esc(s.sec.title)}${s.sec.scored ? '' : ' <span class="muted">(not scored)</span>'}</h3>`;
        h += `<div class="tiles">${tile('Time used', A().fmtMin(s.used), `of ${s.sec.minutes} min · ${s.closedBy === 'time' ? 'clock ran out' : 'finished early'}`)}
          ${tile('Average a question', fmt(avgAll), `target ${fmt(s.allowed / 1000 / s.rows.length)}`)}
          ${tile('Over the limit', slow.length, `${slow.filter(r => r.status !== 'right').length} of them missed`)}
          ${tile('Right vs wrong', `${fmt(avgRight.length ? A().avg(avgRight.map(r => r.time)) : null)} / ${fmt(avgWrong.length ? A().avg(avgWrong.map(r => r.time)) : null)}`, 'average time on each')}
          ${tile('Blank at the end', tail, tail ? 'ran out before these' : 'reached the end')}</div>`;
        h += `<div class="chart"><div class="cap">Time on each question</div>${Charts.paceBars(s.rows, { title: s.sec.title + ' time per question' })}${Charts.legend()}</div>`;
        h += `<div class="chart"><div class="cap">Minutes used so far, in question order, against an even pace. Above the dashed line means behind.</div>${Charts.cumulative(s.rows, s.sec.minutes, s.used / 60000)}</div>`;
        const top = timed.slice().sort((a, b) => b.time - a.time).slice(0, 5);
        if (top.length) h += `<table class="r"><tr><th>Slowest questions</th><th>Skill</th><th class="num">Time</th><th>Result</th><th class="num">Visits</th></tr>${top.map(r => `<tr${r.status !== 'right' ? ' class="hl"' : ''}><td>${esc(A().qName(r))}</td><td>${esc(r.q.skill)}${r.q.pattern ? ' · ' + r.q.pattern : ''}</td><td class="num">${fmt(r.time)}</td><td>${r.status}${r.flagged ? ' ⚑' : ''}</td><td class="num">${r.visits}</td></tr>`).join('')}</table>`;
      });
    }

    // ---- where the marks went
    if (scoredRows.length) {
      const sk = A().skillTable(scoredRows, allRows);
      h += `<h2>Where the marks went</h2><table class="r"><tr><th>Skill</th><th>Right</th><th style="width:22%"></th><th class="num">Average time</th><th>In all tests so far</th></tr>`;
      sk.forEach(s => {
        h += `<tr${s.acc < 0.7 ? ' class="hl"' : ''}><td>${esc(s.skill)}</td><td>${s.right} of ${s.total}</td><td><div class="bar"><i style="width:${Math.round(s.acc * 100)}%"></i></div></td><td class="num">${fmt(s.avg)}</td><td>${s.allRight} of ${s.allTotal}</td></tr>`;
      });
      h += `</table>`;

      // ---- maths patterns
      const pt = A().patternTable(scoredRows);
      if (pt.length) {
        h += `<h2>Maths patterns</h2><p class="muted">Each maths question is tagged with a code from your pattern bank (A1 to G17, plus H1 to H9). Missed patterns first, with the method to use.</p>
          <table class="r"><tr><th>Code</th><th>Pattern</th><th>Right</th><th class="num">Average time</th><th>Method</th></tr>`;
        pt.forEach(p => {
          h += `<tr${p.missed.length ? ' class="hl"' : ''}><td>${p.code}</td><td>${esc(p.info ? p.info.name : '')}</td><td>${p.right} of ${p.total}</td><td class="num">${fmt(p.times.length ? A().avg(p.times) : null)}</td><td>${p.missed.length && p.info ? esc(p.info.method) : ''}</td></tr>`;
        });
        h += `</table>`;
      }

      // ---- guessing
      const fl = scoredRows.filter(r => r.flagged);
      const flA = fl.filter(r => r.given);
      const won = flA.filter(r => r.status === 'right').length, lost = flA.filter(r => r.status === 'wrong').length;
      const toRight = scoredRows.filter(r => r.changes && r.first !== r.q.answer && r.status === 'right').length;
      const toWrong = scoredRows.filter(r => r.changes && r.first === r.q.answer && r.status !== 'right').length;
      const otherChange = scoredRows.filter(r => r.changes).length - toRight - toWrong;
      h += `<h2>Guessing and second thoughts</h2><table class="r"><tr><th>What</th><th class="num">Count</th><th class="num">Marks</th></tr>
        <tr><td>Flagged and answered: right</td><td class="num">${won}</td><td class="num">+${won}</td></tr>
        <tr><td>Flagged and answered: wrong</td><td class="num">${lost}</td><td class="num">−${n2(lost / 4)}</td></tr>
        <tr><td>Flagged and left blank</td><td class="num">${fl.length - flA.length}</td><td class="num">0</td></tr>
        <tr><td><b>Net from flagged guesses</b></td><td></td><td class="num"><b>${n2(won - lost / 4)}</b></td></tr>
        <tr><td>Changed answer: wrong → right</td><td class="num">${toRight}</td><td></td></tr>
        <tr><td>Changed answer: right → wrong</td><td class="num">${toWrong}</td><td></td></tr>
        <tr><td>Changed answer: wrong → still wrong</td><td class="num">${Math.max(0, otherChange)}</td><td></td></tr></table>`;
    }

    // ---- every missed or blank question
    const missed = sum.rows.filter(r => r.status !== 'right');
    if (sum.rows.length) {
      h += `<h2>Every missed or blank question (${missed.length})</h2><p class="muted">Click a question to see it with your answer (red), the right answer (green) and the working. Then pick why you missed it.</p>`;
      h += `<table class="r"><tr><th>Question</th><th>Skill</th><th>Your answer</th><th>Right answer</th><th class="num">Time</th><th>Why?</th></tr>`;
      missed.forEach(r => {
        const why = r.q.type === 'synonym'
          ? `<span class="reasons">${reasonBtns(r)}</span> · <button class="linkbtn" data-weak="${esc(r.q.id)}">${isWeak(r) ? 'In weak words' : 'Add to weak words'}</button>`
          : `<span class="reasons">${reasonBtns(r)}</span>`;
        h += `<tr><td><details class="q"><summary>${esc(A().qName(r))}${r.sec.scored ? '' : ' <span class="muted">(not scored)</span>'}${r.flagged ? ' ⚑' : ''}</summary>${qView(r)}</details></td>
          <td>${esc(r.q.skill)}${r.q.pattern ? ' · ' + r.q.pattern : ''}</td><td>${r.given || 'Blank'}</td><td>${r.q.answer}</td><td class="num">${fmt(r.time)}</td><td>${why}</td></tr>`;
      });
      if (!missed.length) h += `<tr><td colspan="6">None. Every question right.</td></tr>`;
      h += `</table>`;
    }

    // ---- essay
    const w = sum.sections.find(s => s.writing);
    if (w) {
      const sec = w.sec, wc = wordCount(att.essay.text);
      h += `<h2>Writing Sample</h2><p>Topic ${att.essay.choice || '—'}: <i>${esc(att.essay.choice === 'B' ? sec.option_b : att.essay.choice === 'A' ? sec.option_a : 'none chosen')}</i></p>
        <p><b>${wc} words</b> · ${A().fmtMin(w.used * att.speed)} of ${sec.minutes} min ${wc < 300 ? '· <span style="color:var(--wrong)">under 300 words</span>' : wc > 450 ? '· over 450 words' : '· inside 300 to 450'}</p>
        <div class="essay-out">${cleanEssay(att.essay.html) || '<span class="muted">Nothing written.</span>'}</div>
        <h3>Five checks</h3><div class="checks">${T.essayChecks.map((c, i) => `<label><input type="checkbox" data-check="${i}" ${att.essayChecks[i] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div>`;
    }

    h += `</div></div>`;
    root.innerHTML = h;
    if (window.Known) Known.fill(root.querySelector('[data-known]'), att);

    // events
    root.querySelectorAll('[data-reason]').forEach(b => b.onclick = () => {
      const [qid, why] = b.dataset.reason.split('|');
      att.reasons[qid] = att.reasons[qid] === why ? null : why;
      if (!att.reasons[qid]) delete att.reasons[qid];
      Store.save();
      b.parentElement.querySelectorAll('[data-reason]').forEach(x => x.classList.toggle('on', att.reasons[qid] === x.dataset.reason.split('|')[1]));
    });
    root.querySelectorAll('[data-weak]').forEach(b => b.onclick = () => {
      const r = missed.find(x => x.q.id === b.dataset.weak);
      addWeakWord(r); b.textContent = 'In weak words';
    });
    root.querySelectorAll('[data-check]').forEach(c => c.onchange = () => { att.essayChecks[c.dataset.check] = c.checked; Store.save(); });
  }

  function reasonBtns(r) {
    return T.reasons.map(x => `<button data-reason="${esc(r.q.id)}|${x}" class="${r.reason === x ? 'on' : ''}">${x}</button>`).join('<span class="dot"> · </span>');
  }
  function stemWord(r) { return r.q.stem_html.replace(/<[^>]+>/g, '').trim().toLowerCase(); }
  function isWeak(r) { const w = Store.state.words[stemWord(r)]; return !!(w && w.weak); }
  function addWeakWord(r) {
    const k = stemWord(r);
    const e = Store.state.words[k] || (Store.state.words[k] = { goodDays: [] });
    e.weak = true; e.goodDays = [];
    if (!Data.D.words.some(w => w.word.toLowerCase() === k)) {
      e.custom = { word: k, synonym: r.q.choices_html['ABCDE'.indexOf(r.q.answer)].replace(/<[^>]+>/g, ''), meaning: '', part_of_speech: '' };
    }
    Store.save();
  }

  function tile(k, v, s) { return `<div class="tile"><div class="k">${esc(k)}</div><div class="v">${v}</div><div class="s">${s || ''}</div></div>`; }
  function cap(s) { return s[0].toUpperCase() + s.slice(1); }
  function ordinal(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }

  window.Report = { render, qView, cleanEssay, wordCount, tile, esc, addWeakWord };
})();
