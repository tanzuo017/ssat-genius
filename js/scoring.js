/* Scoring: raw → scaled → percentile. Pure functions, no DOM.
   Works in the browser (window.Scoring) and in Node (module.exports) for tests. */
(function (root) {
  'use strict';

  function roundHalfUp(x) { return Math.floor(x + 0.5 + 1e-9); }

  // right − wrong/4, blanks 0, never below 0
  function raw(right, wrong) { return Math.max(0, right - wrong / 4); }

  function interp(points, x) {
    if (x <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1], [x2, y2] = points[i];
      if (x <= x2) return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
    }
    return points[points.length - 1][1];
  }

  // section: 'quantitative' | 'verbal' | 'reading'. For quantitative, raw is the 50-mark combined raw.
  function scaled(S, section, rawMark, level) {
    let r = rawMark;
    if (section === 'quantitative' && level === 'top') r = Math.min(50, r + S.top_level_allowance);
    return roundHalfUp(interp(S.raw_to_scaled_points[section], r));
  }

  // Returns a number, or null when below the published range.
  function percentile(S, section, scaledScore, grade) {
    const table = S.percentile_by_scaled[section][String(grade)];
    if (!table) return null;
    if (String(scaledScore) in table) return table[String(scaledScore)];
    // Not every score is listed: use the nearest listed score below.
    const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
    let best = null;
    for (const k of keys) { if (k <= scaledScore) best = k; else break; }
    return best === null ? null : table[String(best)];
  }

  function percentileLabel(S, section, scaledScore, grade) {
    const p = percentile(S, section, scaledScore, grade);
    if (p !== null && p !== undefined) return String(p);
    if (section === 'quantitative') return Number(grade) === 11 ? 'under 70' : 'under 45';
    return 'under 60';
  }

  // Total percentile: straight line between cut-offs, rounded down, never above 99.
  function totalPercentile(S, total, grade) {
    const cuts = S.total_percentile_cutoffs[String(grade)].slice().sort((a, b) => a.lowest_total - b.lowest_total);
    if (total < cuts[0].lowest_total) return null; // "under 60"
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i];
      if (total < b.lowest_total) {
        const p = a.percentile + (b.percentile - a.percentile) * (total - a.lowest_total) / (b.lowest_total - a.lowest_total);
        return Math.min(99, Math.floor(p + 1e-9));
      }
    }
    return 99;
  }
  function totalPercentileLabel(S, total, grade) {
    const p = totalPercentile(S, total, grade);
    return p === null ? 'under ' + Math.min(...S.total_percentile_cutoffs[String(grade)].map(c => c.percentile)) : String(p);
  }
  // The next cut-off above a total, for "The 98th starts at 2,364."
  function nextCutoff(S, total, grade) {
    const cuts = S.total_percentile_cutoffs[String(grade)].slice().sort((a, b) => a.lowest_total - b.lowest_total);
    return cuts.find(c => c.lowest_total > total) || null;
  }

  const api = { roundHalfUp, raw, interp, scaled, percentile, percentileLabel, totalPercentile, totalPercentileLabel, nextCutoff };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Scoring = api;
})(typeof window !== 'undefined' ? window : globalThis);
