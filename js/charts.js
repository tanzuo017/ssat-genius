/* Small hand-drawn SVG charts for the report and progress pages. */
(function () {
  'use strict';
  const C = () => window.THEME.colors;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function niceMax(v) {
    const steps = [30, 45, 60, 90, 120, 150, 180, 240, 300, 420, 600];
    return steps.find(s => s >= v) || Math.ceil(v / 60) * 60;
  }

  // Bars: seconds per question, coloured right / wrong / blank, dashed line at the pace limit.
  function paceBars(rows, opts) {
    const W = 920, H = 230, L = 40, R = 10, Tp = 12, B = 30;
    const vals = rows.map(r => r.time || 0);
    const limits = rows.map(r => Data.paceLimit(r.q));
    const max = niceMax(Math.max(...vals, ...limits) * 1.08);
    const iw = W - L - R, ih = H - Tp - B;
    const bw = iw / rows.length;
    const y = v => Tp + ih - (v / max) * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title)}">`;
    const tick = max <= 120 ? 30 : max <= 300 ? 60 : 120;
    for (let v = 0; v <= max; v += tick) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e6e6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#666">${v}s</text>`;
    rows.forEach((r, i) => {
      const v = vals[i], x = L + i * bw + bw * 0.15, w = bw * 0.7;
      const col = r.status === 'right' ? C().right : r.status === 'wrong' ? C().wrong : C().blank;
      const h = Math.max(1.5, ih - (y(v) - Tp));
      s += `<rect rx="2" x="${x.toFixed(1)}" y="${(Tp + ih - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"><title>Q${r.q.number}: ${Analysis.fmtTime(r.time)} · ${r.status}${r.flagged ? ' · flagged' : ''}</title></rect>`;
      if (r.flagged) s += `<text x="${(x + w / 2).toFixed(1)}" y="${(Tp + ih - h - 3).toFixed(1)}" font-size="9" text-anchor="middle" fill="#555">⚑</text>`;
      if (rows.length <= 30 || r.q.number % 5 === 0 || i === 0) s += `<text x="${(x + w / 2).toFixed(1)}" y="${H - B + 14}" font-size="10" text-anchor="middle" fill="#666">${r.q.number}</text>`;
    });
    // pace limit line(s)
    const lim = limits[0];
    if (limits.every(l => l === lim)) s += `<line x1="${L}" x2="${W - R}" y1="${y(lim)}" y2="${y(lim)}" stroke="#333" stroke-dasharray="5 4"/><text x="${W - R}" y="${y(lim) - 4}" font-size="11" text-anchor="end" fill="#333">limit ${lim}s</text>`;
    else rows.forEach((r, i) => { const x = L + i * bw; s += `<line x1="${x}" x2="${x + bw}" y1="${y(limits[i])}" y2="${y(limits[i])}" stroke="#333" stroke-dasharray="3 3"/>`; });
    s += `<text x="${L + iw / 2}" y="${H - 2}" font-size="11" text-anchor="middle" fill="#666">question</text></svg>`;
    return s;
  }

  // Line: minutes spent so far (in question order) against the even pace.
  function cumulative(rows, allowedMin, usedMin) {
    const W = 920, H = 200, L = 40, R = 14, Tp = 12, B = 28;
    const iw = W - L - R, ih = H - Tp - B, n = rows.length;
    let acc = 0;
    const pts = rows.map((r, i) => { acc += (r.time || 0) / 60; return [i + 1, acc]; });
    const max = Math.max(allowedMin, acc) * 1.05;
    const x = i => L + (i / n) * iw, y = v => Tp + ih - (v / max) * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Time used against even pace">`;
    const tick = max > 30 ? 10 : 5;
    for (let v = 0; v <= max; v += tick) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e6e6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#666">${v}m</text>`;
    s += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(n)}" y2="${y(allowedMin)}" stroke="#888" stroke-dasharray="5 4"/>`;
    s += `<text x="${x(n) - 4}" y="${y(allowedMin) - 6}" font-size="11" text-anchor="end" fill="#666">even pace (${allowedMin} min)</text>`;
    s += `<polyline fill="none" stroke="${C().green}" stroke-width="2.2" points="${[[0, 0], ...pts].map(([i, v]) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}"/>`;
    pts.forEach(([i, v], k) => { const r = rows[k]; if (r.status !== 'right') s += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" fill="${r.status === 'wrong' ? C().wrong : C().blank}"><title>Q${r.q.number} ${r.status}</title></circle>`; });
    for (let i = 5; i <= n; i += 5) s += `<text x="${x(i)}" y="${H - B + 15}" font-size="10" text-anchor="middle" fill="#666">${i}</text>`;
    s += '</svg>';
    return s;
  }

  // Progress: raw mark by test, one line, dashed target.
  function progressLine(points, max, target, label) {
    const W = 920, H = 220, L = 40, R = 14, Tp = 14, B = 28;
    const iw = W - L - R, ih = H - Tp - B;
    const x = i => L + ((i - 1) / 11) * iw, y = v => Tp + ih - (v / max) * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} raw marks by test">`;
    const tick = max >= 50 ? 10 : 5;
    for (let v = 0; v <= max; v += tick) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e6e6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#666">${v}</text>`;
    for (let i = 1; i <= 12; i++) s += `<text x="${x(i)}" y="${H - B + 16}" font-size="11" text-anchor="middle" fill="#666">T${i}</text>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}" stroke="#333" stroke-dasharray="6 4"/><text x="${W - R}" y="${y(target) - 5}" font-size="11" text-anchor="end" fill="#333">target ${target}</text>`;
    const p = points.filter(pt => pt.v != null);
    if (p.length > 1) s += `<polyline fill="none" stroke="${C().green}" stroke-width="2.4" points="${p.map(pt => x(pt.i).toFixed(1) + ',' + y(pt.v).toFixed(1)).join(' ')}"/>`;
    p.forEach(pt => { s += `<circle cx="${x(pt.i)}" cy="${y(pt.v)}" r="4" fill="${C().green}"/><text x="${x(pt.i)}" y="${y(pt.v) - 8}" font-size="11" text-anchor="middle" fill="#333">${pt.v}</text>`; });
    if (!p.length) s += `<text x="${L + iw / 2}" y="${Tp + ih / 2}" font-size="13" text-anchor="middle" fill="#888">No marks yet</text>`;
    return s + '</svg>';
  }

  function legend() {
    return `<div class="legend2"><span><i style="background:${C().right}"></i>Right</span><span><i style="background:${C().wrong}"></i>Wrong</span><span><i style="background:${C().blank}"></i>Blank</span><span>⚑ flagged</span><span>- - - time limit</span></div>`;
  }

  window.Charts = { paceBars, cumulative, progressLine, legend };
})();
