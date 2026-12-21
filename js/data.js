/* Read-only helpers over window.EXAM_DATA. Questions are never changed or shuffled. */
(function () {
  'use strict';
  const D = window.EXAM_DATA;

  // Extra sections (Verbal 2) sit beside a test: they can be sat on their own but are never part of the full test or its marks.
  const X = window.VERBAL_2 || {};
  function test(id) { return D.tests[id]; }
  // The bank's extra verbal sections sit beside the five tests. T4, T7 and T9's are left out: their words are in Tests 1, 4 and 5.
  const MORE = { M1: ['T1', 'T2'], S1: ['T3', 'T5'], S2: ['T6', 'T8'], M2: ['T10', 'T11'], M3: ['T12'] }, XC = {};
  function extras(testId) {
    if (!MORE[testId]) return X[testId] ? [X[testId]] : [];
    return XC[testId] || (XC[testId] = MORE[testId].filter(k => X[k]).map((k, i) => Object.assign({}, X[k], { title: 'Extra verbal ' + 'AB'[i] })));
  }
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

  // Which of the five tests on show uses a question (by its own id or the bank id it was copied from).
  // Practice keeps such questions back until that test is done, so the test stays unseen.
  let OWN = null;
  function owner(qid) {
    if (!OWN) {
      OWN = {};
      D.index.forEach(ix => test(ix.id).sections.forEach(s => questions(s).forEach(({ q }) => { OWN[q.id] = { t: ix.id, id: q.id }; if (q.src) OWN[q.src] = { t: ix.id, id: q.id }; })));
    }
    return OWN[qid] ? OWN[qid].t : null;
  }
  // The id a question has in the test on show that uses it (or null).
  function shownAs(qid) { owner(qid); return OWN[qid] ? OWN[qid].id : null; }

  window.Data = { D, test, extras, section, questions, scoredSections, area, paceLimit, skillLabel, pattern, indexEntry, owner, shownAs };
})();
