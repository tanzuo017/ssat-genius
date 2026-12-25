// Speech recognition for quick facts. It runs on the device (Vosk, in a worker); no audio is sent or kept.
// It only listens for numbers and the words people put around them ("seven into eight", "56 by 7", "is equal to"),
// so it is fast. Thinking time runs from the question to the moment the voice starts, however long the engine takes.
(function () {
  'use strict';
  const U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function say(n) {
    if (n < 20) return U[n];
    if (n < 100) return T[Math.floor(n / 10)] + (n % 10 ? ' ' + U[n % 10] : '');
    if (n < 1000) return U[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + say(n % 100) : '');
    return U[Math.floor(n / 1000)] + ' thousand' + (n % 1000 ? ' ' + say(n % 1000) : '');
  }
  // Words around the numbers. None of them is ever judged. Short ones (is, so, um) are left to "[unk]", which soaks up
  // anything that isn't on the list: listening for them made short answers such as "two" and "eight" harder to hear.
  const LINK = ['into', 'by', 'times', 'multiplied by', 'divided by', 'over'];
  const SAID = { num: LINK.concat('is equal to', 'equals', 'squared', 'cubed', 'square of', 'cube of'), small: ['divided by', 'is equal to', 'equals', 'square root of', 'cube root of'], pair: LINK.concat('is equal to', 'equals', 'squared', 'square of') };
  const PASS = ['pass', 'skip'];

  // Words -> numbers, each with the place of its last word. "one forty four" and "one hundred and forty four" are both 144 (see fits).
  function numbers(words) {
    const out = []; let cur = null;
    const end = () => { if (cur) out.push(cur); cur = null; };
    words.forEach((w, i) => {
      const u = w.word === 'oh' ? 0 : U.indexOf(w.word), t = T.indexOf(w.word), at = { i };
      const add = (v, open) => { cur.n += v; cur.open = open; cur.last = i; };
      if (w.word === 'hundred' || w.word === 'thousand') {
        const k = w.word === 'hundred' ? 100 : 1000;
        if (cur && cur.n < 10 && cur.n > 0) { cur.n *= k; cur.open = 100; cur.last = i; }
        else { end(); cur = Object.assign({ n: k, open: 100, last: i }, at); }
      } else if (u >= 0) {
        if (cur && u > 0 && (cur.open === 100 || (cur.open === 10 && u < 10))) add(u, 0);
        else { end(); cur = Object.assign({ n: u, open: 0, last: i }, at); }
      } else if (t > 1) {
        if (cur && cur.open === 100) add(t * 10, 10); else { end(); cur = Object.assign({ n: t * 10, open: 10, last: i }, at); }
      } else if (!(w.word === 'and' && cur && cur.open === 100)) end();
    });
    end();
    return out;
  }
  // What this learner's voice is known to be heard as: { heard: { meant: times } }
  let alias = {};
  // Fifteen and fifty sound alike and nobody mixes them up in a times table, so either is taken for the other.
  const twin = (h, want) => (want > 12 && want < 20 && h === (want - 10) * 10) || (h > 12 && h < 20 && want === (h - 10) * 10);
  const meant = (h, want) => h === want || twin(h, want) || !!(alias[h] && alias[h][want]);

  // One number wanted. The last number said counts, so a correction ("54, no, 56") or a full sentence ("7 into 8 is 56") is fine.
  // So is the answer said earlier, unless that number was in the question.
  function fits(list, want, parts) {
    if (!list.length) return null;
    const L = list[list.length - 1], P = list[list.length - 2];
    if (meant(L.n, want)) return L;
    if (P && P.n > 0 && P.n < 20 && L.n >= 10 && L.n < 100 && P.n * 100 + L.n === want) return { n: want, last: L.last };
    if (want > 9) { let s = ''; for (let i = list.length - 1; i >= 0 && s.length < 4; i--) { s = list[i].n + s; if (+s === want && s[0] !== '0') return { n: want, last: L.last }; } }
    return (parts || []).includes(want) ? null : list.find(x => x.n === want) || null;
  }
  // Two numbers wanted, any pair with this product, in any order. "Seven squared" counts as seven times seven.
  function fitsPair(list, words, prod) {
    const L = list[list.length - 1];
    if (!L) return null;
    const vals = x => [x.n].concat(Object.keys(alias[x.n] || {}).map(Number));
    // "Into" can be heard as "two", so one stray number between the pair is allowed.
    for (let i = list.length - 1; i > 0; i--) for (let j = i - 1; j >= Math.max(0, i - 2); j--)
      for (const a of vals(list[j])) for (const b of vals(list[i])) if (a > 1 && b > 1 && a * b === prod) return { a, b, last: list[i].last };
    const sq = words.some(w => /^squared?$/.test(w.word));
    if (sq && L.n > 1 && L.n * L.n === prod) return { a: L.n, b: L.n, last: words.length - 1 };
    return null;
  }

  // Judge what has been said since the question. ask = { want } or { prod }, plus parts: numbers in the question, which may be read aloud.
  // quiet = seconds since the voice was last heard; still = seconds since these words last changed.
  // Returns { ok } once sure, { bad, n }, { pass }, or null to keep listening. A right answer is taken at once; a wrong one waits.
  const PATIENCE = .75, SETTLE = .2, BLINK = .07;
  function judge(ask, W, quiet, still = quiet) {
    if (!W.length) return null;
    if (W.some(w => PASS.includes(w.word))) return { pass: true };
    const list = numbers(W), last = W[W.length - 1];
    const hit = ask.prod ? fitsPair(list, W, ask.prod) : fits(list, ask.want, ask.parts);
    if (hit) {
      // "Fifty" may become "fifty six" and "six" may become "sixty", so those wait for a short silence. Anything else is final.
      const wait = ask.prod ? 0 : ask.want % 10 === 0 ? SETTLE : ask.want < 10 ? .12 : 0;
      if (hit.last === W.length - 1 && (quiet < wait || still < BLINK)) return null;
      return { ok: true };
    }
    if (quiet < PATIENCE || !list.length) return null;             // still talking, or nothing said yet
    const L = list[list.length - 1];
    if (L.last < W.length - 1 && LINK.concat('of', 'is', 'are', 'equal', 'equals', 'to', '[unk]').includes(last.word)) return null;   // broke off mid-sentence
    if (ask.prod) { if (list.length < 2) return null; return { bad: true, n: [list[list.length - 2].n, L.n] }; }
    // Reading the question back ("seven into eight…") is not an answer.
    if ((ask.parts || []).includes(L.n) && list.every(x => ask.parts.includes(x.n)) && (list.length > 1 || W.length > 1)) return null;
    return { bad: true, n: [L.n] };
  }

  // ------------------------------------------------------------ phrases to listen for
  function phrases(nums, kind) {
    const out = new Set((SAID[kind] || LINK).concat(PASS, '[unk]'));
    nums.forEach(n => {
      out.add(say(n));
      if (n > 100 && n < 1000 && n % 100) {
        out.add(U[Math.floor(n / 100)] + ' hundred and ' + say(n % 100));
        out.add(U[Math.floor(n / 100)] + ' ' + (n % 100 < 10 ? 'oh ' : '') + say(n % 100));
      }
      if (n > 1000) out.add(say(n).replace(/hundred /, 'hundred and '));
    });
    return JSON.stringify([...out]);
  }

  // ------------------------------------------------------------ the engine
  const BASE = new URL('voice/', document.baseURI).href, KEY = 'small-en-us-1', MB = 28.3;
  let worker = null, ready = null, onMsg = {}, rid = 0;
  function load(progress) {
    if (ready) return ready;
    ready = (async () => {
      let url = BASE + 'model-en-us.tar.gz', blob = null, had = false;
      try { had = localStorage.getItem('ssat.voice') === KEY; } catch (e) { /* private window */ }
      if (!had) {                                          // first time only: 28 MB, then it stays on the device
        const r = await fetch(url); if (!r.ok) throw new Error('model');
        const rd = r.body.getReader(), parts = []; let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; progress && progress(Math.min(1, n / (MB * 1e6))); }
        blob = url = URL.createObjectURL(new Blob(parts));
      }
      worker = new Worker(BASE + 'vosk.worker.js', { type: 'module' });
      await new Promise((ok, no) => {
        worker.onerror = () => no(new Error('worker'));
        worker.onmessage = e => {
          const m = e.data || {};
          if (m.event === 'load') return m.result ? ok() : no(new Error('load'));
          if (m.event === 'error' && !m.recognizerId) return no(new Error(m.error));
          if (onMsg[m.recognizerId]) onMsg[m.recognizerId](m);
        };
        worker.postMessage({ action: 'set', key: 'logLevel', value: -2 });
        worker.postMessage({ action: 'load', modelUrl: url, wasmUrl: BASE + 'vosk.wasm', modelKey: KEY });
      });
      if (blob) URL.revokeObjectURL(blob);
      try { localStorage.setItem('ssat.voice', KEY); } catch (e) { /* ignore */ }
    })();
    ready.catch(() => { ready = null; if (worker) worker.terminate(); worker = null; });
    return ready;
  }

  const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
    constructor() { super(); this.b = new Float32Array(Math.round(sampleRate * .04)); this.n = 0; }
    process(i) { const c = i[0][0]; if (c) for (let k = 0; k < c.length; k++) { this.b[this.n++] = c[k]; if (this.n === this.b.length) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; }
  })`;
  // There is a listener per list of numbers. Only the one the question needs is fed: running all three made a slow computer
  // fall behind the voice. "Quiet" is counted in sound the engine has worked through, so a late word is never cut off.
  // opts: { lists: { num | small | pair: numbers }, onHeard(), onLevel(0..1), source } — source replaces the microphone in tests.
  async function open(opts) {
    let stream = null, ctx = null;
    const make = rate => { const C = window.AudioContext || window.webkitAudioContext; try { return new C(rate ? { sampleRate: rate, latencyHint: 'interactive' } : undefined); } catch (e) { return new C(); } };
    if (!opts.source) stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ctx = make(16000);
    let src;
    const wire = () => { src = opts.source ? opts.source(ctx) : ctx.createMediaStreamSource(stream); };
    try { wire(); } catch (e) { ctx.close(); ctx = make(0); wire(); }     // Firefox: the microphone must keep its own rate
    if (ctx.state === 'suspended') await ctx.resume();
    const rate = ctx.sampleRate, ids = {}, L = {};
    Object.keys(opts.lists).forEach(k => { ids[k] = k + (++rid); L[k] = { old: [], part: [], skip: 0, sent: 0, got: 0, stale: 0, fed: 0, gap: 0, done: 0 }; });
    // old: finished words; part: the sentence being spoken; skip: how many of its words belong to an earlier question
    let kind = Object.keys(ids)[0], total = 0, atPerf = performance.now(), floor = .004, loud = -9, onset = 0, from = 0, carry = 0, closed = false, text = '', moved = 0, first = 0;
    Object.keys(ids).forEach(k => {
      worker.postMessage({ action: 'create', recognizerId: ids[k], sampleRate: rate, grammar: phrases(opts.lists[k], k) });
      worker.postMessage({ action: 'set', recognizerId: ids[k], key: 'words', value: true });
      onMsg[ids[k]] = m => {
        if (!m.result || closed) return;
        const x = L[k];
        if (++x.got <= x.stale) return;                    // from before this list was last put away
        x.done = x.got === x.sent ? total / rate : x.done + x.step;
        if (m.event === 'result') {                        // finished words have times, so older ones drop out exactly
          x.old = x.old.concat((m.result.result || []).filter((w, i) => w.start + x.gap >= from - .05 && (i >= x.skip || w.start + x.gap >= from + .3))); x.part = []; x.skip = 0;
        } else {
          x.part = (m.result.partial || '').split(' ').filter(Boolean).map(word => ({ word }));
          if (carry) x.skip = x.part.length;
        }
        if (k !== kind) return;
        const said = x.old.concat(x.part.slice(x.skip)).map(w => w.word).join(' ');
        if (said !== text) { if (!text) first = x.done; text = said; moved = x.done; }
        opts.onHeard();
      };
    });
    const feed = data => {
      if (closed) return;
      let e = 0; for (let i = 0; i < data.length; i++) e += data[i] * data[i];
      const rms = Math.sqrt(e / data.length);
      floor = rms < floor ? floor * .8 + rms * .2 : Math.min(.03, floor * 1.004);
      total += data.length; atPerf = performance.now();
      const t = total / rate;
      if (rms > Math.max(.003, floor * 3)) { if (t - loud > .25) onset = t - data.length / rate; loud = t; }
      // Still talking when the question changed: those words, and their late arrivals, are not an answer to it.
      if (carry === 1 && (t - loud > .15 || t - from > .4)) carry = t + (t - loud > .15 ? .2 : .04);   // .4: past that it is the room, not the voice
      if (carry > 1 && (t > carry || onset > from && t > onset + .2)) carry = 0;
      if (opts.onLevel) opts.onLevel(Math.min(1, rms * 9));
      const x = L[kind], pcm = data.map(v => v * 32768); x.sent++; x.fed += data.length; x.step = data.length / rate;
      worker.postMessage({ action: 'audioChunk', recognizerId: ids[kind], data: pcm, sampleRate: rate }, [pcm.buffer]);
    };
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 1 });
    node.port.onmessage = e => feed(e.data); src.connect(node); node.connect(ctx.destination);   // silent output keeps it running
    const now = () => total / rate + Math.min(.2, (performance.now() - atPerf) / 1000);
    return {
      now, rate, src,
      words: () => { const x = L[kind]; return x.old.concat(x.part.slice(x.skip)); },
      spoke: () => onset > from,                            // something was said since the question
      think: () => onset > from - .3 ? Math.max(0, onset - from - .06) : Math.max(0, (text ? first : now()) - from - .4),   // .06: the sound's way in; .4: a voice too soft to time, so go by its first word
      quiet: () => { const t = Math.min(now(), L[kind].done + .12); return Math.max(t - loud, t - moved - .3); },   // .3: a noisy room is never silent, but the words stop
      still: () => now() - moved,
      behind: () => (L[kind].sent - L[kind].got) * (L[kind].step || 0),
      ask(k) {
        if (k !== kind) {
          const was = L[kind], x = L[k];
          if (was.fed) { was.sent++; worker.postMessage({ action: 'retrieveFinalResult', recognizerId: ids[kind] }); }   // close its sentence
          was.stale = was.sent; x.stale = x.sent; x.gap = (total - x.fed) / rate; x.done = total / rate; x.part = [];
        }
        kind = k; from = moved = now(); text = ''; carry = from - loud < .15 ? 1 : 0;
        Object.values(L).forEach(x => { x.old = []; x.skip = x.part.length; });
      },
      close() {
        if (closed) return; closed = true;
        node.port.onmessage = null; try { src.disconnect(); node.disconnect(); } catch (e) { /* already gone */ }
        if (stream) stream.getTracks().forEach(t => t.stop());
        ctx.close(); Object.values(ids).forEach(id => { delete onMsg[id]; worker.postMessage({ action: 'remove', recognizerId: id }); });
      }
    };
  }
  const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioWorkletNode && window.WebAssembly && window.indexedDB);

  window.Voice = { supported, load, open, judge, numbers, say, phrases, isReady: () => !!worker, setAlias(a) { alias = a || {}; } };
})();
