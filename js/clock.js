/* Clock: every timer is a stored end time. Nothing counts ticks. */
(function (root) {
  'use strict';
  function start(now, durationMs) { return { startedAt: now, endsAt: now + durationMs }; }
  function remaining(sec, now) { return Math.max(0, sec.endsAt - now); }
  function expired(sec, now) { return now >= sec.endsAt; }
  function format(ms) {
    const s = Math.ceil(Math.max(0, ms) / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return [h, m, x].map(n => String(n).padStart(2, '0')).join(':');
  }
  // steps: [{ms}], current index i started at startedAt. Walk forward through any steps that
  // ran out while the page was closed. Each next step starts exactly when the previous ended.
  function catchUp(steps, i, startedAt, now) {
    let endsAt = startedAt + steps[i].ms;
    while (now >= endsAt && i < steps.length - 1) { i++; startedAt = endsAt; endsAt = startedAt + steps[i].ms; }
    return { index: i, startedAt, endsAt };
  }
  const api = { start, remaining, expired, format, catchUp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Clock = api;
})(typeof window !== 'undefined' ? window : globalThis);
