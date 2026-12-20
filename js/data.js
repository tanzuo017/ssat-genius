/* Read-only helpers over window.EXAM_DATA. Questions are never changed or shuffled. */
(function () {
  'use strict';
  const D = window.EXAM_DATA;

  // Extra sections (Verbal 2) sit beside a test: they can be sat on their own but are never part of the full test or its marks.
  const X = window.VERBAL_2 || {};
  function test(id) { return D.tests[id]; }
  function extras(testId) { return X[testId] ? [X[testId]] : []; }
  function section(testId, sectionId) { return test(testId).sections.concat(extras(testId)).find(s => s.id === sectionId); }

  // All questions of a section in number order, each with its passage (if any).
  function questions(sec) {
    const out = [];
    (sec.questions || []).forEach(q => out.push({ q, passage: null }));
    (sec.passages || []).forEach(p => p.questions.forEach(q => out.push({ q, passage: p })));
    out.sort((a, b) => a.q.number - b.q.number);
    return out;
  }

  function scoredSections(t) { return t.sections.filter(s => s.scored); }

  // Which scoring table a section uses
  function area(sec) {
    if (sec.kind === 'quantitative') return 'maths';
    if (sec.kind === 'reading') return 'reading';
    if (sec.kind === 'verbal') return 'verbal';
    return null;
  }

  function paceLimit(q) { return window.THEME.paceLimits[q.type] || 60; }

  function skillLabel(q) {
    if (q.type === 'maths') return 'Maths: ' + q.skill;
    if (q.type === 'reading') return 'Reading: ' + q.skill;
    return q.skill;
  }

  function pattern(code) { return code ? D.patterns[code] || null : null; }

  function indexEntry(id) { return D.index.find(t => t.id === id); }

  window.Data = { D, test, extras, section, questions, scoredSections, area, paceLimit, skillLabel, pattern, indexEntry };
})();
