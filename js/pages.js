/* Pages outside the exam: Home, one-section picker, paper marking, Progress, Error log, Word trainer. */
(function () {
  'use strict';
  const T = window.THEME;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n2 = n => n == null ? '' : Number.isInteger(n) ? String(n) : String(+n.toFixed(2));
  const speed = () => { const m = /[?&]speed=(\d+)/.exec(location.search); return m ? Math.max(1, +m[1]) : 1; };

  // The top bar is drawn by Pages.shell(); inside pages, nav() returns nothing.
  function nav() { return ''; }
  // ---- Illustrations: flat colours with soft shading, so they read as slightly 3D. Shared gradients live in ILL_DEFS.
  const ILL_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe08a"/><stop offset=".32" stop-color="#f7cf4c"/><stop offset=".34" stop-color="#f5c330"/><stop offset=".66" stop-color="#f0b923"/><stop offset=".68" stop-color="#e2a90f"/><stop offset="1" stop-color="#c99206"/></linearGradient>
    <linearGradient id="pm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".45" stop-color="#b9bdc4"/><stop offset="1" stop-color="#7f858e"/></linearGradient>
    <linearGradient id="pe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef7a63"/><stop offset=".5" stop-color="#d4432c"/><stop offset="1" stop-color="#a93220"/></linearGradient>
    <linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2c2"/><stop offset="1" stop-color="#d9b384"/></linearGradient>
    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7079"/><stop offset="1" stop-color="#2a2d33"/></linearGradient>
    <linearGradient id="rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6" stop-opacity=".95"/><stop offset="1" stop-color="#ece7da" stop-opacity=".95"/></linearGradient>
  </defs></svg>`;
  const PENCIL = `<circle cx="1" cy="12" r="17" fill="#f5c330" opacity=".22"/><path d="M-14 1.5l-3.2-2.6M-16.5 12h-4M-14 22.5l-3.2 2.6M1 -6.5v-3.5M1 30.5v3.5" stroke="#e2a90f" stroke-width="1.8" stroke-linecap="round"/><path d="M14 5.5C10 5.5 9 -1 1 -1A13 13 0 0 0 1 25C9 25 10 18.5 14 18.5Z" fill="#fff7d6" stroke="#e8cf86" stroke-width="1.2"/><path d="M-5 13.5q2.2-5.5 4.4 0t4.4 0t4.4 0" fill="none" stroke="#e2a90f" stroke-width="1.6" stroke-linecap="round"/><path d="M-6.5 4.5A9 9 0 0 1 1.5 2.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><rect x="14" width="10" height="24" fill="#c4c8ce"/><rect x="14" width="10" height="8" fill="#e3e6ea"/><path d="M16.5 0l2 24M20 0l2 24" stroke="#9aa0a8" stroke-width="1.2"/><path d="M92 0L116 12L92 24Z" fill="#f2d3a6"/><path d="M92 0L116 12L92 8Z" fill="#f8e2c1"/><rect x="24" width="68" height="8" fill="#f9d45c"/><rect x="24" y="8" width="68" height="8" fill="#f5c330"/><rect x="24" y="16" width="68" height="8" fill="#e2a90f"/><path d="M92 0Q97.5 4 92 8Z" fill="#f9d45c"/><path d="M92 8Q97.5 12 92 16Z" fill="#f5c330"/><path d="M92 16Q97.5 20 92 24Z" fill="#e2a90f"/><path d="M108 8L116 12L108 16Z" fill="#2a2d33"/>`;
  function pencil() { return `<svg viewBox="-22 -10 138 44" width="100%" aria-hidden="true" style="overflow:visible">${PENCIL}</svg>`; }
  function eraser() {
    return `<svg viewBox="0 0 160 110" width="100%" aria-hidden="true"><path d="M10 50L90 20L150 44L70 76Z" fill="#f08a76"/><path d="M10 50L70 76L70 104L10 78Z" fill="#d4432c"/><path d="M70 76L150 44L150 72L70 104Z" fill="#b5361f"/><path d="M34 41L114 11L132 18L52 49Z" fill="#e9ebee"/><path d="M34 41L52 49L52 77L34 69Z" fill="#c9cdd3"/><path d="M52 49L132 18L132 46L52 77Z" fill="#a9aeb6"/></svg>`;
  }
  function ruler() {
    let t = '';
    for (let i = 0; i <= 30; i++) t += `<path d="M${10 + i * 12} 0v${i % 5 ? 7 : 13}" stroke="#7d828a" stroke-width="1"/>`;
    return `<svg viewBox="0 0 380 40" width="100%" aria-hidden="true"><rect width="380" height="40" rx="3" fill="url(#rl)" stroke="#d6d1c4"/>${t}</svg>`;
  }
  function graphSheet() {
    let g = '';
    for (let i = 1; i < 24; i++) g += `<path d="M${i * 20} 0v320" stroke="${i % 5 ? '#e3ecf2' : '#c9dbe7'}"/>`;
    for (let i = 1; i < 16; i++) g += `<path d="M0 ${i * 20}h480" stroke="${i % 5 ? '#e3ecf2' : '#c9dbe7'}"/>`;
    return `<svg viewBox="0 0 480 320" width="100%" aria-hidden="true"><rect width="480" height="320" fill="#fff"/>${g}<path d="M40 0v320" stroke="#f2a3a3"/><path d="M60 280h400M100 300V30" stroke="#8a9099" stroke-width="1.4"/><path d="M120 60Q260 520 420 60" fill="none" stroke="#d4432c" stroke-width="2.4" stroke-linecap="round"/><text x="330" y="70" font-family="Host Grotesk,Arial" font-size="18" fill="#3a3f47">y = x²</text></svg>`;
  }
  function flashBack() {
    return `<svg viewBox="0 0 220 150" width="100%" aria-hidden="true"><rect width="220" height="150" fill="#fdf2cc"/><text x="16" y="34" font-family="Host Grotesk,Arial" font-size="12" fill="#6c7078">In a sentence</text><text x="16" y="66" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#1e2127">The climb was arduous,</text><text x="16" y="88" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#1e2127">but the view was worth it.</text><text x="16" y="128" font-family="Host Grotesk,Arial" font-size="11" fill="#d4432c">720 words like this inside</text></svg>`;
  }
  function flashcard() {
    let l = '';
    for (let i = 0; i < 4; i++) l += `<path d="M12 ${74 + i * 16}h196" stroke="#cfe0ee" stroke-width="1"/>`;
    return `<svg viewBox="0 0 220 150" width="100%" aria-hidden="true"><rect width="220" height="150" fill="#fff"/><path d="M12 40h196" stroke="#e7a3a3" stroke-width="1.2"/>${l}<text x="16" y="31" font-family="Host Grotesk,Arial" font-size="20" font-weight="600" letter-spacing="1" fill="#1e2127">ARDUOUS</text><text x="150" y="31" font-family="Host Grotesk,Arial" font-size="11" fill="#9a9ea5">adj.</text><text x="16" y="68" font-family="Host Grotesk,Arial" font-size="13" fill="#3a3f47">very hard, needing effort</text><text x="16" y="86" font-family="Host Grotesk,Arial" font-size="13" fill="#d4432c">≈ strenuous, gruelling</text></svg>`;
  }
  function notepad() {
    let lines = '', rings = '';
    for (let i = 0; i < 9; i++) lines += `<path d="M0 ${52 + i * 19}h200" stroke="#cfe0ee"/>`;
    for (let i = 0; i < 9; i++) rings += `<circle cx="${18 + i * 21}" cy="10" r="5" fill="none" stroke="#9aa0a8" stroke-width="2"/>`;
    return `<svg viewBox="0 0 200 240" width="100%" aria-hidden="true"><rect y="10" width="200" height="230" fill="#fff"/>${lines}<path d="M30 10v230" stroke="#e7a3a3"/>${rings}
      <text x="38" y="47" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#3a3f47">Something I changed</text>
      <text x="38" y="66" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#3a3f47">my mind about...</text>
      <path d="M38 84q20-4 40 0t40 0t40-2M38 103q24-4 48 0t48 0M38 122q18-4 36 0t40 0t44-2M38 141q22-4 44 0t30 0" fill="none" stroke="#9aa0a8" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M38 103h58" stroke="#d4432c" stroke-width="1.2" opacity=".0"/></svg>`;
  }
  function cardFan() {
    const card = (w, d, rot, x) => `<g transform="translate(${x} 20) rotate(${rot} 80 110)"><rect width="160" height="104" y="58" fill="#fff" stroke="#e6e2d8"/><path d="M10 92h140" stroke="#e7a3a3"/><path d="M10 116h140M10 134h140" stroke="#cfe0ee"/><text x="12" y="84" font-family="Host Grotesk,Arial" font-weight="600" font-size="17" letter-spacing="1" fill="#1e2127">${w}</text><text x="12" y="112" font-family="Host Grotesk,Arial" font-size="11.5" fill="#6c7078">${d}</text></g>`;
    return `<svg viewBox="0 0 240 200" width="100%" aria-hidden="true" style="overflow:visible">${card('ZEAL', 'great energy for a cause', -14, 6)}${card('TERSE', 'short, to the point', -4, 34)}${card('LUCID', 'clear, easy to follow', 8, 62)}</svg>`;
  }
  // Homepage features: one drawing each, in the style of the app's own screens.
  const ft = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-family="Host Grotesk,Arial" font-size="13" fill="#1e2127" ${o}>${t}</text>`;
  const fbox = (x, y, w, h, o = 'fill="#fff" stroke="#e0dcd2"') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${o}/>`;
  const ftick = (x, y, c = '#3f8a44') => `<path d="M${x - 5} ${y}l4 4 7-8" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fring = (x, y, pct, c) => `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#ebe8df" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${c}" stroke-width="4" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 ${x} ${y})"/>`;
  const fsvg = (inner, w = 440) => `<svg viewBox="0 0 ${w} 200" width="100%" aria-hidden="true">${inner}</svg>`;
  const FEAT = {
    // one shape of question, asked three ways, filling one ring
    pattern: () => {
      const q = (x, y, rot, t) => `<g transform="rotate(${rot} ${x + 78} ${y + 18})">${fbox(x, y, 156, 36)}${ft(x + 14, y + 23, t)}</g>`;
      return fsvg(`${q(14, 22, -3, '20% of 50 is ?')}${q(30, 80, 2, '10 is 20% of ?')}${q(12, 138, -2, '10 is ?% of 50')}
        <path d="M186 42C214 46 222 78 244 92M200 99h44M184 156C212 152 222 122 244 108" fill="none" stroke="#c9c5bb" stroke-width="1.4" stroke-dasharray="4 5"/>
        ${fbox(254, 62, 172, 76, 'fill="#fff" stroke="#f5c330" stroke-width="2" rx="8"')}${fring(284, 100, 67, '#f5c330')}${ft(308, 96, 'Percents', 'font-weight="600"')}${ft(308, 115, '2 of 3 ways', 'style="font-size:12px;fill:#6c7078"')}`);
    },
    // three groups, then one mixed checkpoint
    vocab: () => {
      const col = (x, t, w) => `${ft(x + 59, 24, t, 'font-weight="600" text-anchor="middle"')}${w.map((k, i) => `${fbox(x, 36 + i * 30, 118, 24)}${ft(x + 59, 52 + i * 30, k, 'text-anchor="middle" style="font-size:12.5px"')}`).join('')}`;
      return fsvg(`${col(22, 'Praise', ['laud', 'extol'])}${col(161, 'Criticize', ['berate', 'rebuke'])}${col(300, 'Reduce', ['abate', 'dwindle'])}
        <path d="M81 98C81 126 160 112 178 138M220 98v36M359 98C359 126 280 112 262 138" fill="none" stroke="#c9c5bb" stroke-width="1.4" stroke-dasharray="4 5"/>
        ${fbox(120, 142, 200, 40, 'fill="#f5c330"')}${ft(220, 167, 'Checkpoint: all mixed', 'font-weight="600" text-anchor="middle"')}`);
    },
    // the same progress on two screens
    save: () => fsvg(`${fbox(18, 46, 158, 104, 'fill="#fff" stroke="#1e2127" stroke-width="2" rx="6"')}<path d="M4 158h186" stroke="#1e2127" stroke-width="4" stroke-linecap="round"/>
        ${ft(34, 74, 'Test 3', 'font-weight="600"')}${fbox(34, 86, 124, 7, 'fill="#ebe8df"')}${fbox(34, 86, 82, 7, 'fill="#f5c330"')}${fbox(34, 104, 96, 5, 'fill="#ebe8df"')}${fbox(34, 117, 70, 5, 'fill="#ebe8df"')}
        <path d="M184 84C200 62 218 62 234 80" fill="none" stroke="#c9c5bb" stroke-width="1.4" stroke-dasharray="4 5"/>
        ${fbox(230, 72, 56, 98, 'fill="#fff" stroke="#1e2127" stroke-width="2" rx="8"')}${fbox(239, 90, 38, 6, 'fill="#ebe8df"')}${fbox(239, 90, 25, 6, 'fill="#f5c330"')}${fbox(239, 105, 30, 4, 'fill="#ebe8df"')}${fbox(239, 115, 22, 4, 'fill="#ebe8df"')}
        <circle cx="209" cy="46" r="15" fill="#3f8a44"/>${ftick(208, 46, '#fff')}`, 300),
    // seconds on each question, against the limit
    report: () => fsvg(`${[38, 56, 30, 92, 48, 64, 112, 42, 58, 34].map((h, i) => `<rect x="${22 + i * 26}" y="${168 - h}" width="16" height="${h}" fill="${h > 80 ? '#d4432c' : '#1e2127'}" opacity="${h > 80 ? 1 : .82}"/>`).join('')}
        <path d="M14 88h272" stroke="#e2ad14" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M14 168h272" stroke="#c9c5bb"/>${ft(286, 80, 'limit', 'text-anchor="end" style="font-size:12px;fill:#8a6a00"')}${ft(14, 30, 'Seconds per question', 'style="font-size:12.5px;fill:#6c7078"')}${ft(22, 188, '1', 'style="font-size:11px;fill:#6c7078"')}${ft(254, 188, '10', 'style="font-size:11px;fill:#6c7078"')}`, 300),
    // missed on Monday, back on Wednesday
    mistakes: () => fsvg(`${['Mon', 'Tue', 'Wed'].map((d, i) => `${fbox(18 + i * 92, 78, 80, 88, i === 2 ? 'fill="#fdf2cc" stroke="#f5c330" stroke-width="1.6"' : undefined)}${ft(58 + i * 92, 100, d, 'text-anchor="middle" style="font-size:12.5px;fill:#6c7078"')}`).join('')}
        <path d="M48 122l20 20M68 122l-20 20" stroke="#d4432c" stroke-width="3" stroke-linecap="round"/><path d="M232 132l8 9 15-18" fill="none" stroke="#3f8a44" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M58 68C92 22 204 22 238 62" fill="none" stroke="#1e2127" stroke-width="1.5"/><path d="M229 56l9 7 2-11" fill="none" stroke="#1e2127" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`, 300)
  };
  const STUDIES = [
    // the type of problem stays the same while the story changes
    { art: () => fsvg(`${[['3 pens cost $6', 22], ['5 apples cost $4', 78], ['2 books cost $9', 134]].map(([t, y]) => `${fbox(10, y, 132, 38)}${ft(76, y + 24, t, 'text-anchor="middle"')}`).join('')}
        <path d="M150 41C172 44 174 84 190 94M150 97h40M150 153C172 150 174 110 190 100" fill="none" stroke="#c9c5bb" stroke-width="1.4" stroke-dasharray="4 5"/>
        ${fbox(198, 70, 92, 54, 'fill="#f5c330"')}${ft(244, 94, 'Same', 'font-weight="600" text-anchor="middle"')}${ft(244, 111, 'pattern', 'font-weight="600" text-anchor="middle"')}`, 300),
      h: 'Spot the pattern', p: 'Students solve problems better when they learn to recognise each type.', l: '21 studies, reviewed in 2017', t: 'Peltier and Vannest, A Meta-Analysis of Schema Instruction on the Problem-Solving Performance of Elementary School Students', u: 'https://doi.org/10.3102/0034654317720163' },
    // the two test scores, to scale
    { art: () => fsvg(`${ft(10, 40, 'Mixed practice', 'font-weight="600"')}${fbox(10, 52, 280, 34, 'fill="#ebe8df"')}${fbox(10, 52, 171, 34, 'fill="#f5c330"')}${ft(171, 75, '61%', 'font-weight="600" text-anchor="end" style="font-size:17px"')}
        ${ft(10, 124, 'One type at a time', 'style="fill:#6c7078"')}${fbox(10, 136, 280, 34, 'fill="#ebe8df"')}${fbox(10, 136, 106, 34, 'fill="#cfcabd"')}${ft(106, 159, '38%', 'text-anchor="end" style="font-size:17px"')}`, 300),
      h: 'Then mix it up', p: 'Students who mixed question types scored far higher on a surprise test a month later.', l: '54 maths classes, 2020', t: 'Rohrer, Dedrick, Hartwig and Cheung, A Randomized Controlled Trial of Interleaved Mathematics Practice', u: 'https://doi.org/10.1037/edu0000367' },
    // reading again, or answering
    { art: () => fsvg(`<g opacity=".55"><path d="M72 62C54 50 32 48 14 54v86c18-6 40-4 58 8 18-12 40-14 58-8V54c-18-6-40-4-58 8zM72 62v86" fill="#fff" stroke="#9a9ea5" stroke-width="1.6"/><path d="M26 74q18-4 34 3M26 90q18-4 34 3M26 106q18-4 34 3M84 77q18-7 34-3M84 93q18-7 34-3M84 109q18-7 34-3" fill="none" stroke="#c9c5bb" stroke-width="1.6"/></g>
        ${ft(72, 178, 'Read again', 'text-anchor="middle" style="fill:#6c7078"')}
        ${fbox(168, 40, 120, 108, 'fill="#fff" stroke="#f5c330" stroke-width="2" rx="6"')}${ft(228, 66, 'LAUD = ?', 'font-weight="600" text-anchor="middle"')}${fbox(182, 80, 92, 22, 'fill="#fdf2cc" stroke="#f5c330"')}${ft(194, 95, 'praise', 'style="font-size:12px"')}${ftick(259, 91)}${fbox(182, 110, 92, 22)}${ft(194, 125, 'blame', 'style="font-size:12px;fill:#6c7078"')}
        ${ft(228, 178, 'Quiz yourself', 'font-weight="600" text-anchor="middle"')}`, 300),
      h: 'Quiz, don\'t reread', p: 'A week later, students who tested themselves remembered more than those who read it again.', l: 'Two experiments, 2006', t: 'Roediger and Karpicke, Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention', u: 'https://doi.org/10.1111/j.1467-9280.2006.01693.x' }
  ];
  // Faint line drawings for section backgrounds.
  const DOODLE = {
    triangle: `<svg viewBox="0 0 200 170" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M20 150L180 150L20 20Z"/><path d="M20 132h18v18"/><path d="M60 150a40 40 0 0 0-10-26"/><text x="66" y="142" font-size="13" fill="currentColor" stroke="none" font-family="Arial">θ</text><text x="92" y="166" font-size="12" fill="currentColor" stroke="none" font-family="Arial">8</text><text x="2" y="90" font-size="12" fill="currentColor" stroke="none" font-family="Arial">6</text></svg>`,
    protractor: `<svg viewBox="0 0 220 120" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 110a100 100 0 0 1 200 0Z"/><path d="M50 110a60 60 0 0 1 120 0"/>${[...Array(19)].map((_, i) => { const a = Math.PI * i / 18, c = Math.cos(a), s = Math.sin(a); return `<path d="M${110 - 100 * c} ${110 - 100 * s}L${110 - (i % 3 ? 92 : 86) * c} ${110 - (i % 3 ? 92 : 86) * s}"/>`; }).join('')}<circle cx="110" cy="110" r="3"/></svg>`,
    compass: `<svg viewBox="0 0 160 180" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="80" cy="20" r="8"/><path d="M75 27L40 150M85 27L120 150M40 150l-4 16M120 150l2 14"/><path d="M58 90h44"/><path d="M20 168a70 22 0 0 0 130 0" stroke-dasharray="4 5"/></svg>`,
    symbols: `<svg viewBox="0 0 220 120" fill="currentColor" font-family="Arial"><text x="0" y="40" font-size="34">π</text><text x="70" y="30" font-size="24">x²</text><text x="140" y="56" font-size="28">Aa</text><text x="30" y="100" font-size="26">∑</text><text x="110" y="104" font-size="22">a/b</text><text x="176" y="110" font-size="26">¶</text></svg>`,
    book: `<svg viewBox="0 0 220 140" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M110 24C86 10 44 8 12 16v106c32-8 74-6 98 8 24-14 66-16 98-8V16c-32-8-74-6-98 8z"/><path d="M110 24v106"/>${[40, 54, 68, 82, 96].map(y => `<path d="M28 ${y}q36-6 66 4M126 ${y + 4}q30-10 66-4"/>`).join('')}</svg>`,
    analogy: `<svg viewBox="0 0 240 60" fill="currentColor" font-family="Arial" font-size="19"><text x="0" y="24">seed : tree</text><text x="98" y="24">::</text><text x="122" y="24">egg : ?</text><path d="M122 34h70" stroke="currentColor" stroke-width="1.4"/><text x="0" y="56" font-size="14">synonym · analogy · main idea</text></svg>`,
    quote: `<svg viewBox="0 0 160 110" fill="currentColor" font-family="Georgia,serif"><text x="0" y="70" font-size="96">“</text><text x="64" y="106" font-size="96">”</text><text x="40" y="58" font-size="30" font-family="Arial">Aa</text></svg>`,
    cube: `<svg viewBox="0 0 140 140" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M70 10L128 40V100L70 130L12 100V40Z"/><path d="M12 40L70 70L128 40M70 70V130"/><path d="M41 55V115M99 55V115" stroke-dasharray="3 5"/></svg>`
  };
  const doodle = (k, style, par) => `<div class="doodle" data-par="${par || 0.04}" style="${style}" aria-hidden="true">${DOODLE[k]}</div>`;
  const WORDMARK = `<path transform="translate(0 0)" d="M25 9.5C23 6 19 4 14 4C8 4 3.5 7.5 3.5 13C3.5 18.5 8 21 14 23C20.5 25 25.5 28 25.5 34C25.5 40 20.5 44 14 44C8 44 4 41.5 2.5 37.5" fill="none" stroke="#1e2127" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(31 0)" d="M25 9.5C23 6 19 4 14 4C8 4 3.5 7.5 3.5 13C3.5 18.5 8 21 14 23C20.5 25 25.5 28 25.5 34C25.5 40 20.5 44 14 44C8 44 4 41.5 2.5 37.5" fill="none" stroke="#1e2127" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(61 0)" d="M0 44L13 4L26 44M6 30.5H20" fill="none" stroke="#1e2127" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(93 0)" d="M0 4H26M13 4V44" fill="none" stroke="#1e2127" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(136 0)" d="M27 11C24.5 6.5 20 4 15 4C8 4 3 10 3 24C3 38 8 44 15 44C21 44 26 40 27 33V25H18" fill="none" stroke="#1e2127" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(170 0)" d="M3 29H25C25 20 20.5 14 14 14C7 14 3 20 3 29C3 38 8 44 14.5 44C19 44 22.5 42 24.5 38.5" fill="none" stroke="#1e2127" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(201 0)" d="M3 14V44M3 27C3 18.5 7 14 13 14C19 14 23 18 23 25V44" fill="none" stroke="#1e2127" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(247.5 0)" d="M3 14V33C3 40 7 44 13 44C19 44 23 40 23 33M23 14V44" fill="none" stroke="#1e2127" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(277 0)" d="M21 18.5C19.5 15.5 16 14 12.5 14C7.5 14 4 16.5 4 20.5C4 24.5 7.5 26 12.5 27.5C17.5 29 21.5 31 21.5 36C21.5 41 17.5 44 12.5 44C7.5 44 4 42 2.5 38.5" fill="none" stroke="#1e2127" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(232 0)"><circle cx="5" cy="4.5" r="8" fill="#f5c330" opacity=".28"/><path d="M5 -6.5v-2.5M-4.5 -1.5l-2-1.5M14.5 -1.5l2-1.5" stroke="#e2a90f" stroke-width="1.6" stroke-linecap="round"/><circle cx="5" cy="4.5" r="4.8" fill="#f5c330"/><path d="M2.6 3.3A2.8 2.8 0 0 1 5 1.8" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><rect x="0.5" y="13" width="9" height="4.5" fill="#b9bec6"/><path d="M0.5 15.2h9" stroke="#8f959d" stroke-width=".8"/><rect x="0.5" y="17.5" width="9" height="18.5" fill="#f5c330"/><rect x="6.5" y="17.5" width="3" height="18.5" fill="#e2a90f"/><path d="M0.5 36H9.5L5 44.5Z" fill="#f1d3a1"/><path d="M3.4 41.4H6.6L5 44.5Z" fill="#1e2127"/></g>`;
  const BRAND = `<a class="brand" href="#welcome" aria-label="SSAT Genius home"><svg viewBox="-4 -10 306 58" height="34" aria-hidden="true">${WORDMARK}</svg></a>`;
  const FOOTER = `<footer><span>© 2026 SSAT Genius · Unofficial SSAT practice. Not affiliated with EMA or Prometric.</span><span><a href="free-ssat-practice-test/">Free SSAT practice tests</a> · <a href="prometric-ssat-practice/">Prometric SSAT practice</a> · <a href="blog/">SSAT blog</a> · <a href="LICENSE.md">Licence</a></span></footer>`;

  // ------------------------------------------------------------ Saving: the only place Google sign-in is asked for
  const guest = () => !!(window.Cloud && Cloud.enabled) && !Store.currentProfile();
  const LATER = 'examroom.later';
  const doneCount = () => Object.values(Store.state.attempts).filter(a => a.phase === 'complete').length;
  function saveLater() { try { sessionStorage.setItem(LATER, String(doneCount())); } catch (e) { /* ignore */ } }
  // Asks once there is something to lose. After "Not now" it stays quiet until another test is finished.
  function saveBar() {
    if (!guest() || !Store.hasProgress()) return '';
    let later = null; try { later = sessionStorage.getItem(LATER); } catch (e) { /* ignore */ }
    if (later != null && doneCount() <= +later && !Cloud.error) return '';
    return `<div class="banner noprint" data-ask><div><b>Do you want to save your progress?</b> It's only in this tab for now, and goes when you close it.<div class="err" data-err>${esc(Cloud.error)}</div></div><div class="row" style="margin-left:auto"><button class="pbtn go" data-google>Continue with Google</button><button class="linkbtn" data-savelater>Not now</button></div></div>`;
  }
  function dialog(html) {
    const d = document.createElement('dialog');
    d.className = 'savedlg'; d.setAttribute('data-ask', ''); d.setAttribute('aria-labelledby', 'savedlg-t');
    d.innerHTML = html;
    document.body.appendChild(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close], a')) d.close(); });
    d.showModal();
  }
  // The test screen copies a desktop screen, so it can't be used on a phone. Everything else can.
  const phone = () => Math.min(screen.width, screen.height) < 600;
  const phoneDialog = () => dialog(`<h2 id="savedlg-t">Switch to a computer</h2><p>The practice tests copy the Prometric screen, so they don't work on a phone. Open SSAT Genius on a laptop or desktop to sit one. Vocabulary and maths patterns work fine here.</p>
      <div class="row"><a class="pbtn go" href="#words">Practise vocabulary</a><a class="pbtn" href="#patterns">Maths patterns</a><button class="linkbtn" data-close>Close</button></div>`);
  function saveDialog() {
    dialog(`<h2 id="savedlg-t">Save your progress</h2><p>Without an account, your progress goes when you close this tab. Saved before? This brings it back.</p>
      <div class="row"><button class="pbtn go" data-google>Continue with Google</button><button class="linkbtn" data-close>Not now</button></div><div class="err" data-err></div>`);
  }

  function topbar(on) {
    const items = [['home', 'Dashboard'], ['plan', 'Plan'], ['progress', 'Progress'], ['errors', 'Mistakes'], ['words', 'Vocabulary'], ['patterns', 'Maths patterns'], ['worksheets', 'Worksheets']];
    const p = Store.currentProfile();
    const name = Store.displayName();
    return `<header class="topbar noprint"><div class="in">${BRAND}
      <nav class="nav">${items.map(([k, l]) => `<a href="#${k}" class="${on === k ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <div class="who">${p ? `<button class="acct" data-acct aria-haspopup="true" aria-expanded="false"><span>${esc(name)}</span><span class="avatar"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" fill="#f3f1ea"/><path d="M4 0v32M0 4h32" stroke="#e6e2d8" stroke-width=".6"/><path d="M8 0v32M0 8h32" stroke="#e6e2d8" stroke-width=".6"/><path d="M12 0v32M0 12h32" stroke="#e6e2d8" stroke-width=".6"/><path d="M16 0v32M0 16h32" stroke="#d8d3c6" stroke-width=".6"/><path d="M20 0v32M0 20h32" stroke="#e6e2d8" stroke-width=".6"/><path d="M24 0v32M0 24h32" stroke="#e6e2d8" stroke-width=".6"/><path d="M28 0v32M0 28h32" stroke="#e6e2d8" stroke-width=".6"/><g transform="translate(17 14) rotate(135) scale(.19) translate(-47 -12)">${PENCIL}</g><path d="M9 27.2q3-2 6 0t6 0t5-.5" fill="none" stroke="#d4432c" stroke-width=".9" stroke-linecap="round" opacity=".7"/></svg></span></button><div class="acct-menu" data-acct-menu hidden><div class="acct-email">${esc(p.email)}</div><a href="blog/">SSAT blog</a><button data-logout>Log out</button></div>` : guest() ? '<button class="pbtn sm" data-savedlg>Save progress</button>' : ''}</div></div></header>`;
  }
  function daysToTest() {
    const ds = Store.state.settings.examDate;
    if (!ds) return null;
    const d = new Date(ds + 'T00:00:00'), t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((d - t) / 86400000);
  }


  // ------------------------------------------------------------ What is the SSAT? (public)
  function about(el, signedIn) {
    const row = (a, b, c) => `<tr><td>${a}</td><td class="num">${b}</td><td class="num">${c}</td></tr>`;
    const brk = t => `<tr class="brk"><td>Break</td><td></td><td class="num">${t}</td></tr>`;
    const toc = [['basics', 'Basics'], ['day', 'Test day'], ['sections', 'Sections'], ['scoring', 'Scoring'], ['register', 'Registering'], ['study', 'How to study'], ['tech', 'Techniques'], ['writing', 'The essay']];
    const tcard = (t, body, ex) => `<div class="tcard2"><b>${t}</b><p>${body}</p>${ex ? `<div class="ex">${ex}</div>` : ''}</div>`;
    const body = `<div class="about">
      <p class="crumb"><a href="${signedIn ? '#home' : '#welcome'}">← ${signedIn ? 'Dashboard' : 'Home'}</a></p>
      <section class="a-hero" data-rv>
        <h1>What is the SSAT?</h1>
        <p class="lede">The Secondary School Admission Test. Private and boarding schools, mostly in North America plus some international schools, use it to compare applicants from different schools for grades 4 to 12.</p>
        <p class="muted">It is run by the Enrollment Management Association (EMA). It is <b>not</b> the SAT, which is the College Board's test for university.</p>
        <nav class="toc">${toc.map(([k, l]) => `<button data-jump="${k}">${l}</button>`).join('')}</nav>
      </section>

      <section id="a-basics" data-rv>
        <h2>Three levels, by grade</h2>
        <div class="levels four">
          <div><b>Elementary 3</b><span>In grade 3</span><small>Applying to grade 4 · paper only</small></div>
          <div><b>Elementary 4</b><span>In grade 4</span><small>Applying to grade 5 · paper only</small></div>
          <div><b>Middle</b><span>In grades 5–7</span><small>Applying to grades 6–8</small></div>
          <div class="on"><b>Upper</b><span>In grades 8–11</span><small>Applying to grades 9–12 · what SSAT Genius covers</small></div>
        </div>
        <ul class="facts">
          <li>You are only compared with students <b>in your own grade</b>, so an 8th grader is not up against 10th graders.</li>
          <li>But everyone at one level sits the same paper, so some Upper Level questions are written to separate the strongest 11th graders. <b>Skipping them is normal</b>; don't let them eat your time.</li>
          <li>The score is one part of the application, next to your transcript, interview, recommendations and essays. Still, a low score can hold you back at very competitive schools.</li>
        </ul>
      </section>

      <section id="a-day" data-rv>
        <h2>The Upper Level test day</h2>
        <p class="muted note top">Middle Level has the same layout.</p>
        <table class="r day"><thead><tr><th>Section</th><th class="num">Questions</th><th class="num">Time</th></tr></thead><tbody>
          ${row('Writing sample', '1 of 2 prompts', '25 min')}
          ${brk('5 min')}
          ${row('Quantitative 1', '25', '30 min')}
          ${row('Reading', '40', '40 min')}
          ${brk('10 min')}
          ${row('Verbal', '60', '30 min')}
          ${row('Quantitative 2', '25', '30 min')}
          ${row('Experimental <span class="tag">not scored</span>', '16', '15 min')}
          <tr class="tot"><td>Total</td><td class="num">167</td><td class="num">3 h 5 min</td></tr>
        </tbody></table>
        <details class="more"><summary>Elementary Level layout</summary>
          <table class="r day"><tbody>
            ${row('Quantitative', '30', '30 min')}${row('Verbal', '30', '20 min')}${brk('15 min')}${row('Reading', '28', '30 min')}${row('Writing sample (picture prompt)', '1', '15 min')}${row('Experimental <span class="tag">not scored</span>', '15–17', '15 min')}
            <tr class="tot"><td>Total</td><td class="num">89</td><td class="num">2 h 5 min</td></tr>
          </tbody></table>
        </details>
        <div class="split3">
          <div><b>Bring</b><p>A snack and water in a clear bag with your name. You can only reach them in the breaks.<br>Paper test: admission ticket and four #2 pencils with erasers. Prometric: your confirmation email. At home: one pencil and two sheets of blank scratch paper.</p></div>
          <div><b>Leave at home</b><p>Calculators, phones, notes, backpacks. Computer sites give you scratch paper and a pencil. On paper, you work in the test booklet.</p></div>
          <div><b>The day before</b><p>No cramming. Sleep well all week, eat breakfast and arrive 30 minutes early. Testing at home? Set up the room and check your computer and internet the day before.</p></div>
        </div>
      </section>

      <section id="a-sections" data-rv>
        <h2>What each section tests</h2>
        <div class="secs">
          <div><b>Verbal · 60 in 30 min</b><p>First half <b>synonyms</b>: pick the word closest in meaning. Second half <b>analogies</b>, in two forms: "A is to B as…" with five pairs to choose from, or "A is to B as C is to…" with five single words.</p></div>
          <div><b>Reading · 40 in 40 min</b><p>About <b>8 passages</b>, roughly 5 questions each, from fiction, humanities, science and social studies. Question types: main idea, supporting detail, inference, vocabulary in context, tone and figurative language, organisation and logic.</p></div>
          <div><b>Quantitative · 2 × 25 in 30 min</b><p><b>No calculator.</b> Number and operations, algebra, geometry, measurement, data analysis and probability, problem solving. Expect some topics you haven't been taught yet, and some you haven't used in years.</p></div>
          <div><b>Writing · 25 min, not scored</b><p>Choose one of two prompts: a <b>personal</b> one ("Who do you admire, and why?") or a <b>general</b> one ("Should students have to learn a second language?"). Middle Level offers a creative story prompt instead of the general one. A copy goes to every school you send scores to.</p></div>
        </div>
        <p class="muted note">Schools read the essay for topic choice, structure, examples and details, and spelling, punctuation and grammar. Some compare it with your application essays, so write those yourself.</p>
      </section>

      <section id="a-scoring" data-rv>
        <h2>How it is scored</h2>
        <div class="pts">
          <div><span>+1</span>right</div>
          <div class="neg"><span>−¼</span>wrong</div>
          <div><span>0</span>blank</div>
        </div>
        <p class="muted note top">Middle and Upper Level. Elementary has no penalty for wrong answers.</p>
        <table class="r day"><thead><tr><th>Level</th><th class="num">Each section</th><th class="num">Total</th></tr></thead><tbody>
          ${row('Elementary', '300–600', '900–1800')}${row('Middle', '440–710', '1320–2130')}<tr class="hl"><td>Upper</td><td class="num">500–800</td><td class="num">1500–2400</td></tr>
        </tbody></table>
        <ul class="facts">
          <li><b>Raw score → scaled score.</b> The conversion evens out harder and easier test forms, so a lower raw score on a hard form can equal a higher one on an easy form. Verbal, Reading and Quantitative add up to the total.</li>
          <li><b>Percentile is the number that matters.</b> It compares you with students in your grade. 60th means you beat 60% of them. The report shows a second percentile by grade and gender, which schools rarely use.</li>
          <li><b>Don't judge by right and wrong counts.</b> Half right can be excellent on a hard form, and SSAT takers are a strong group, so 50th means the middle of a talented pack.</li>
          <li>The report also breaks each section down by question type: right, wrong and blank. That breakdown tells you what to study next.</li>
          <li>Schools see every report you send. There is no superscoring across dates, but you can see your scores first and choose where they go.</li>
        </ul>
      </section>

      <section id="a-register" data-rv>
        <h2>Registering and ways to take it</h2>
        <div class="secs three">
          <div><b>Prometric centre</b><p>On a computer at a test centre, alongside adults sitting other exams. You type the essay and click answers on screen: no bubbling.</p></div>
          <div><b>At home</b><p>On your own computer with an online proctor. Needs a quiet room and a steady connection. Can be taken more often in a season than the other formats.</p></div>
          <div><b>On paper</b><p>At a school or test centre with students your age. You bubble an answer sheet and handwrite the essay. Elementary is paper only.</p></div>
        </div>
        <ul class="facts">
          <li><b>Pick the format that suits you.</b> Slow typist? Paper may be better. Messy handwriting or bubbling slips? Computer. Try a practice test both ways.</li>
          <li><b>Plan to test twice</b>, 3–4 weeks apart. Book the first sitting at least a month before the last date that meets your schools' deadlines. Later dates also mean more maths covered in class.</li>
          <li><b>Don't list schools when you register.</b> Wait until you've seen your scores, then send them.</li>
          <li>Computer scores usually arrive within a few business days; paper within about two weeks.</li>
          <li><b>Fee waivers</b> come from the schools you apply to: ask their admissions offices.</li>
          <li><b>Accommodations</b> need a documented learning difference that your school already supports. The most common is 50% extra time; others include large print, marking answers in the booklet, a laptop for the essay, a small group room and a reader or scribe. Schools never see that you had them. Approval can take two weeks and must come before you register, so apply early.</li>
        </ul>
        <p class="muted note">Dates, fees and retake limits change each season. Check <a href="https://www.ssat.org" target="_blank" rel="noopener">ssat.org</a> before you register.</p>
      </section>

      <section id="a-study" class="special" data-rv>
        <p class="kicker">The part that moves your score</p>
        <h2>How to study</h2>
        <ol class="loop">
          <li><span>1</span><b>Sit a full test first.</b><p>A timed diagnostic shows the question types, difficulty, timing and scoring before anything else. Take it as early as you can; it is never too late.</p></li>
          <li><span>2</span><b>Find your weak spots.</b><p>Start with section percentiles: say Verbal 88th, Reading 46th, Maths 15th means maths first. Then drill into topics (2 of 9 on algebra?) and timing: did you run out?</p></li>
          <li><span>3</span><b>Review every miss.</b><p>For each wrong or skipped question, know why the right answer is right <i>and</i> why your answer was wrong. Add new words, including words from wrong choices, to your list.</p></li>
          <li><span>4</span><b>Practise the gaps, then test again.</b><p>Targeted practice on the exact question types you miss beats sitting section after section. Then take the next full test to measure progress, and repeat.</p></li>
        </ol>
        <div class="split3">
          <div><b>Little and often</b><p>One hour every week beats four hours once a month. Stop when you stop absorbing.</p></div>
          <div><b>Start early</b><p>Six months is ideal, but a week of learning the format alone can lift a score.</p></div>
          <div><b>Build stamina</b><p>The day is over three hours. Sit at least one full test, breaks included, in the format you'll use.</p></div>
        </div>
      </section>

      <section id="a-tech" class="special" data-rv>
        <p class="kicker">Proven techniques</p>
        <h2>Whole test</h2>
        <div class="techs">
          ${tcard('Eliminate first', 'The right answer is always on screen. Cross out what is definitely wrong before you choose; two eliminations take a guess from 1 in 5 to 1 in 3.')}
          ${tcard('Guess smartly', 'Pure random guessing breaks even: on 5 questions, 1 right (+1) and 4 wrong (−1) = 0. So any elimination tips the odds your way. If you can rule out one choice, guess.')}
          ${tcard('Easy first, hard later', 'Every question is worth the same. Ask "do I know how to do this?" If not, flag it and move on. Come back to flagged questions at the end. Three easy points beat one hard one.')}
        </div>

        <h2 class="sub">Verbal</h2>
        <div class="techs">
          ${tcard('10–15 minutes of words a day', 'Short daily sessions build vocabulary best. Flashcards, your own sentences, saying words aloud and quick sketches all work: find yours.', 'Practise with the <a href="#words">760 words in groups</a> in SSAT Genius.')}
          ${tcard('Break unknown words apart', 'Roots carry meaning. Spot a piece you know from another word, then pick the choice that fits it.', '<b>BENEVOLENT</b>: "bene" as in benefit, so something good → <i>kind</i>.')}
          ${tcard('Feel the charge', 'Even if you can\'t define it, decide if a word is positive, negative or neutral. The answer should match. In analogies, both pairs should match too.', '<b>MALICIOUS</b> feels negative → rule out <i>cheerful</i>, <i>generous</i>.')}
          ${tcard('Predict before you look', 'Cover the choices and think of your own word, phrase or even a sentence you\'ve heard it in. Then pick the closest. This beats tempting look-alikes.', '<b>DORMANT</b>: "a dormant volcano" → sleeping → <i>inactive</i>.')}
          ${tcard('Build a bridge sentence', 'Link the first pair in a short sentence, then test every choice in that same sentence. Only one should still make sense.', '<b>Petal : flower</b> → "a petal is part of a flower" → <i>key : keyboard</i>.')}
          ${tcard('Order and parts of speech', 'Puppy : dog is not dog : puppy. And noun : adjective must be answered by noun : adjective. Wrong order or wrong word types? Eliminate.')}
        </div>
        <div class="atypes">
          <b>The 8 analogy relationships</b>
          <div>
            <span><i>Same meaning</i> brave : bold</span><span><i>Opposite</i> generous : stingy</span>
            <span><i>Part to whole</i> page : book</span><span><i>Cause and effect</i> drought : famine</span>
            <span><i>Degree</i> warm : scorching</span><span><i>Type of</i> oak : tree</span>
            <span><i>Characteristic</i> ice : cold</span><span><i>Purpose</i> ladder : climb</span>
          </div>
        </div>

        <h2 class="sub">Maths</h2>
        <div class="techs">
          ${tcard('Read slowly, underline', 'Misreading is the most common lost point. Underline numbers and words like <i>twice</i>, <i>less than</i>, <i>product</i> and especially <i>not</i>. Then check you answered what was asked, not a step on the way.')}
          ${tcard('Work backwards', 'Plug the answer choices in, starting with the middle one (C). If it\'s too big or too small, you know which way to go.', '15 vehicles, 36 wheels, bikes and trikes. How many trikes? Try C = 6: 9 bikes × 2 + 6 × 3 = 36. Done.')}
          ${tcard('Estimate first', 'Before solving, ask: positive or negative? Whole number or fraction? Bigger or smaller than the numbers given? Words like "about" are a hint.', '¾ of a job takes 6 hours. The rest must take less than 6, so cross out anything bigger.')}
          ${tcard('Pick easy numbers', 'For percent changes or variables, swap in friendly values and test the choices. For percentages, use 10% (move the decimal one place) as your anchor.', 'Price +20% then −20%: 100 → 120 → 96. A 4% drop, not 0%.')}
        </div>

        <h2 class="sub">Reading</h2>
        <div class="techs">
          ${tcard('It\'s all in the passage', 'Treat every question as a hunt for the line that proves the answer. If any word of a choice isn\'t supported, it\'s wrong.')}
          ${tcard('Predict, then avoid extremes', 'Answer in your head first. Be wary of <i>always</i>, <i>never</i>, <i>only</i>, <i>best</i>: SSAT passages are moderate.')}
          ${tcard('Main idea', 'Say it in your own words after reading. Torn between two? Pick the one more of the passage is about.')}
          ${tcard('Tone', 'Positive, negative or neutral? Follow the adjectives. Neutral tends to be "informative"; <i>should</i>, <i>must</i> and <i>ought to</i> mean persuasive.')}
          ${tcard('Vocabulary in context', 'Cover the word, read the sentence, put in your own word, then find the closest choice and plug it back in.')}
        </div>
      </section>

      <section id="a-writing" class="special" data-rv>
        <p class="kicker">25 minutes</p>
        <h2>The essay</h2>
        <div class="plan">
          <div style="flex:3.5"><b>Plan</b><span>2–5 min</span></div>
          <div style="flex:17.5" class="on"><b>Write</b><span>15–20 min</span></div>
          <div style="flex:3.5"><b>Revise</b><span>2–5 min</span></div>
        </div>
        <div class="secs">
          <div><b>Choose what you know</b><p>Pick the prompt you can fill with real stories from your life, and that shows schools who you are outside class. Try both prompt types in practice to find yours.</p></div>
          <div><b>Introduction · 4–5 sentences</b><p>A hook (a question, image or moment), a sentence that answers the prompt, then one sentence for each of your two or three reasons.</p></div>
          <div><b>Body · 5–7 sentences each</b><p>One reason per paragraph, backed by a specific example from your experience. Use details of sight, sound and touch. Stay on topic.</p></div>
          <div><b>Conclusion</b><p>Restate your points in fresh words and add something new, such as what this means for what you'll do next.</p></div>
          <div><b>Creative prompt (Middle Level)</b><p>One setting, one or two characters, one problem. Setup, then a confrontation with some dialogue, then a full resolution where the character changes. No cliffhangers.</p></div>
          <div><b>Revise</b><p>Fix spelling, capitals and punctuation. Swap weak words for vivid ones: "walked" → "dashed". On paper, write neatly enough to read.</p></div>
        </div>
      </section>

      <section class="a-cta" data-rv>
        <h2>Put it into practice on a full Upper Level test.</h2>
        <a class="pbtn go" href="#home">${signedIn ? 'Go to my tests' : 'Start free'}</a>
      </section>
    </div>`;
    const wire = scope => scope.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
      const t = scope.querySelector('#a-' + b.dataset.jump); if (!t) return;
      if (window.__lenis) window.__lenis.scrollTo(t, { offset: -90 }); else t.scrollIntoView({ behavior: 'smooth' });
    }));
    if (signedIn) { el.innerHTML = body; wire(el); return; }
    el.innerHTML = `<div class="site">
      <header class="topbar"><div class="in">${BRAND}<div class="who"><a class="toplink" href="#welcome">Home</a><a class="toplink on" href="#ssat">What is the SSAT?</a><a class="pbtn sm" href="#home">Start free</a></div></div></header>
      ${body}${FOOTER}</div>`;
    wire(el);
  }

  // ------------------------------------------------------------ Landing (no profile yet)
  function welcome(root) {
    const google = !!(window.Cloud && Cloud.enabled);
    const prev = Store.profiles();
    const joinForm = (id) => google ? `<p class="start"><a class="pbtn go big" href="#home" id="${id}">Start practising</a></p>` : `<form class="join" data-join><input type="email" required placeholder="Your email" autocomplete="email" aria-label="Email" id="${id}"><button class="pbtn go" type="submit">Start free</button></form><div class="err" data-err></div>`;
    root.innerHTML = `<div class="site">${ILL_DEFS}
      <header class="topbar"><div class="in">${BRAND}<div class="who"><a class="toplink" href="blog/">Blog</a><a class="pbtn sm" href="${google ? '#home' : '#start'}"${google ? '' : ' data-focus'}>Start free</a></div></div></header>
      <div class="hero">
        <div data-rv>
          <h1>Practise the SSAT on the screen <span class="hl">you'll actually see.<span class="hl-pen" aria-hidden="true">${pencil()}</span></span></h1>
          <p class="lede">8 full-length Upper Level tests. Timed, scored and explained. Free, forever.</p>
          ${joinForm('email-top')}
          <p class="fine">${google ? 'No sign-up. No card.' : 'Email only. No password, no card.'}</p>
          ${prev.length && google ? `<p class="fine" data-ask style="margin-top:14px">Saved your progress before? <button class="linkbtn" data-google>Continue with Google</button> to open it.<span class="err" data-err>${esc(Cloud.error)}</span></p>` : prev.length ? `<p class="fine" style="margin-top:14px">Welcome back: ${prev.slice(-3).map(p => `<button class="linkbtn" data-as="${esc(p.email)}">${esc(p.email)}</button>`).join(' · ')}</p>` : ''}
        </div>
        <div class="stage" data-rv>
          <div class="ill sheet" data-par="-0.03" data-tilt="-0.006">${graphSheet()}</div>
          <div class="ill ruler" data-par="-0.05" data-tilt="0.018">${ruler()}</div>
          <div class="mock" data-mock aria-hidden="true"><div class="scaler">${mockExam()}</div></div>
          <div class="ill eraser" data-par="-0.07" data-tilt="-0.03">${eraser()}</div>
          <div class="ill card" data-par="-0.05" data-tilt="-0.012" role="button" aria-label="Flip the flashcard"><div class="card-in"><div class="face">${flashcard()}</div><div class="face back">${flashBack()}</div></div></div>
          <div class="ill pen" data-par="-0.1"><div class="pen3d" data-pencil3d></div><div class="float">${pencil()}</div></div>
        </div>
      </div>

      <section style="padding-top:24px">
        <div class="bento" data-stagger>
          <div><svg class="deco" viewBox="0 0 120 70" aria-hidden="true">${[12, 20, 16, 30, 26, 40, 36, 52, 48, 64].map((h, i) => `<rect x="${i * 12}" y="${70 - h}" width="7" height="${h}" fill="#f0eee8"/>`).join('')}</svg><b>600</b><span>Maths questions</span></div>
          <div><svg class="deco" viewBox="0 0 120 70" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="0" y="${i * 10}" width="${[120, 112, 118, 96, 116, 104, 60][i]}" height="3" fill="#f0eee8"/>`).join('')}</svg><b>480</b><span>Reading questions</span></div>
          <div><svg class="deco" viewBox="0 0 130 30" aria-hidden="true">${'ABCDE'.split('').map((l, i) => `<circle cx="${13 + i * 26}" cy="15" r="11" fill="${i === 2 ? '#f5c330' : 'none'}" stroke="${i === 2 ? '#f5c330' : '#d9d5cb'}"/><text x="${13 + i * 26}" y="19" font-size="11" text-anchor="middle" fill="${i === 2 ? '#1e2127' : '#b5b2aa'}" font-family="Arial">${l}</text>`).join('')}</svg><b>720</b><span>Synonyms and analogies</span></div>
          <div class="y tall"><div class="deco" style="width:70%;rotate:-28deg;right:-14px;top:40px">${pencil()}</div><b>$0</b><span>Forever</span></div>
          <div><svg class="deco" viewBox="0 0 120 70" aria-hidden="true" fill="none" stroke="#d9d5cb"><path d="M0 14h120M0 34h120M0 54h120"/><path d="M4 30c14-10 22 6 34-2s18-8 30-2" stroke="#d4432c"/></svg><b>24</b><span>Essay prompts</span></div>
          <div class="wide"><div class="mini-day" aria-hidden="true"><i style="flex:25">W</i><i class="b" style="flex:10"></i><i style="flex:30">Q</i><i style="flex:40">R</i><i class="b" style="flex:10"></i><i style="flex:30">V</i><i style="flex:30">Q</i><i style="flex:15">X</i></div><b>5</b><span>Full tests, each a complete test day</span></div>
        </div>
      </section>

      <section id="features">
        <h2 data-rv>Everything you need to improve</h2>
        <div class="feats" data-stagger>
          <div class="half"><div class="fill">${FEAT.pattern()}</div><b>Maths by pattern</b><p>Hundreds of test questions come down to 68 patterns. Learn the method, then get every version of it right.</p>${google ? '<a href="#patterns">Try a pattern</a>' : ''}</div>
          <div class="half"><div class="fill">${FEAT.vocab()}</div><b>Words in groups</b><p>2,335 words in small groups that share a meaning. Checkpoints mix in everything you've learned so far.</p>${google ? '<a href="#words">Learn your first group</a>' : ''}</div>
          ${google ? `<div><div class="fill">${FEAT.save()}</div><b>Save your progress</b><p>Start without an account. Continue with Google when you want your tests, words and mistakes kept.</p></div>` : ''}
          <div><div class="fill">${FEAT.report()}</div><b>Reports that show why</b><p>Estimated score and percentile, time on every question, and a worked answer for each one.</p></div>
          <div><div class="fill">${FEAT.mistakes()}</div><b>Mistakes come back</b><p>Every question you miss returns two days later, until you get it right.</p></div>
        </div>
      </section>

      <section class="has-doodle" id="research">
        ${doodle('book', 'right:-116px;top:10px;width:100px', 0.05)}
        <h2 data-rv>Practice <span class="hl2">grounded in research</span></h2>
        <div class="feats" data-stagger>
          ${STUDIES.map(x => `<div><div class="fill">${x.art()}</div><b>${x.h}</b><p>${x.p}</p><a class="src" href="${x.u}" target="_blank" rel="noopener" title="${esc(x.t)}" aria-label="Read the study: ${esc(x.t)}">${x.l}</a></div>`).join('')}
        </div>
        <p class="muted split-note" data-rv>SSAT Genius is built on these methods. The studies didn't test the site itself.</p>
      </section>

      <section class="has-doodle">
        ${doodle('triangle', 'right:-10px;top:-30px;width:170px')}${doodle('protractor', 'left:-116px;top:150px;width:100px', 0.05)}
        <h2 data-rv>As close to the real test as practice gets</h2>
        <div class="who" data-stagger>
          <div><b>The real blueprint</b><p>Same sections, order, timing and breaks, and the same question mix and spread of difficulty.</p></div>
          <div><b>Harder maths too</b><p>Six tests carry tougher maths, for students aiming at the top percentiles.</p></div>
          <div><b>Scores for your grade</b><p>An estimated scaled score and percentile for every section, compared with your grade.</p></div>
        </div>
      </section>

      <section class="has-doodle">
        <div class="head-row"><h2 data-rv>English is <span class="hl2">two-thirds</span> of your score.</h2>
        <div class="side-ill pad" data-par="-0.03" data-tilt="0.008"><div>${notepad()}<div class="pad-pen">${pencil()}</div></div></div></div>
        <div class="split" data-rv>
          <div class="en"><b>Verbal</b><span>800</span></div>
          <div class="en"><b>Reading</b><span>800</span></div>
          <div class="ma"><b>Maths</b><span>800</span></div>
        </div>
        <p class="muted split-note" data-rv>Three scored sections, equal weight. The essay goes to schools unscored.</p>
      </section>

      <section class="has-doodle">
        ${doodle('compass', 'left:-116px;top:16px;width:90px', 0.05)}
        <div class="head-row"><h2 data-rv>Built for every SSAT student</h2>
        <div class="side-ill fan" data-par="-0.03" data-tilt="-0.008">${cardFan()}</div></div>
        <div class="who" data-stagger>
          <div><b>At a Prometric centre</b><p>Rehearse on the same screen layout, so nothing on test day feels new.</p></div>
          <div><b>At home or on paper</b><p>The same questions, timing and scoring.</p></div>
          <div><b>No budget for prep</b><p>Every test, report and worksheet is free.</p></div>
        </div>
      </section>

      <section class="has-doodle">
        ${doodle('analogy', 'right:-116px;top:6px;width:108px', 0.06)}
        <div class="label" data-rv>How it works</div>
        <div class="steps" data-stagger>
          <div><i>1</i><b>${google ? 'Pick a test' : 'Enter your email'}</b></div>
          <div><i>2</i><b>${google ? 'Sit it, timed' : 'Sit a timed test'}</b></div>
          <div><i>3</i><b>Read your report</b></div>
        </div>
      </section>

      <section class="has-doodle">
        ${doodle('quote', 'right:-116px;top:-10px;width:100px', 0.05)}
        <div class="quote" data-rv>
          <div class="q photo"><img src="assets/brand/founder.png" alt="Tanzim, founder" width="150" height="160" loading="lazy"><span class="badge"><svg width="16" height="13" viewBox="0 0 34 28" aria-hidden="true"><path fill="#1e2127" d="M0 28V16C0 6 5 1 14 0l1 5c-5 1-7 4-7 9h6v14zm19 0V16c0-10 5-15 14-16l1 5c-5 1-7 4-7 9h6v14z"/></svg></span></div>
          <div><p>If the SSAT is truly a fair judge of students' intellectual abilities, then a student's financial background should be irrelevant. I couldn't afford two practice tests for $80, so I built my own, by analysing the difficulty, patterns and mix of question types in official tests.</p>
          <div class="sig"><b>Tanzim</b> · Founder</div></div>
        </div>
      </section>

      <section class="has-doodle">
        ${doodle('symbols', 'left:-116px;top:60px;width:100px', 0.04)}
        <div class="label" data-rv>Questions</div>
        <div class="faq" data-stagger>
          <div><b>Is it really free?</b><span>Yes. No trial, no paywall, and it stays that way.</span></div>
          <div><b>Is this the official SSAT?</b><span>No. ${esc(T.appName)} is independent and not affiliated with the SSAT, EMA or Prometric. Scores are estimates.</span></div>
          <div><b>Where does my data go?</b><span>${google ? 'Nowhere, unless you choose to save it. Without an account, results stay in your browser tab and go when you close it. If you continue with Google, they are saved to your account and in this browser, and other users cannot see them. Sign-in uses your Google name and email.' : 'Nowhere. Results stay in this browser, under your email.'}</span></div>
          <div><b>Can I reuse ${esc(T.appName)}?</b><span>Practise and print freely. Copying, hosting or building on it needs written permission${T.contactEmail ? `: <a href="mailto:${esc(T.contactEmail)}">${esc(T.contactEmail)}</a>` : ''}. <a href="LICENSE.md">Licence</a></span></div>
        </div>
      </section>

      <section>
        <div class="cta-band" data-rv><div class="grid"></div><div class="band-pen" aria-hidden="true">${pencil()}</div>
          <h2>Your first full test is one ${google ? 'click' : 'email'} away.</h2>
          <div>${joinForm('email-bottom')}<p class="fine">Free forever.</p></div>
        </div>
      </section>

      ${FOOTER}
    </div>`;
    const fit = () => { const m = root.querySelector('[data-mock]'); if (m) m.querySelector('.scaler').style.transform = `scale(${m.clientWidth / 1280})`; };
    fit(); window.removeEventListener('resize', window.__fitMock || (() => {})); window.__fitMock = fit; window.addEventListener('resize', fit);
    const fo = root.querySelector('[data-focus]'); if (fo) fo.onclick = e => { e.preventDefault(); const i = root.querySelector('#email-top'); i.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    root.querySelectorAll('[data-join]').forEach(form => form.onsubmit = e => {
      e.preventDefault();
      const v = form.querySelector('input').value.trim();
      const err = form.nextElementSibling;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.textContent = 'Please enter a valid email address.'; return; }
      Store.signIn(v); window.dispatchEvent(new Event('examroom:signin')); location.hash = '#home';
    });
    root.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { Store.signIn(b.dataset.as); window.dispatchEvent(new Event('examroom:signin')); location.hash = '#home'; });
  }

  // A still picture of the exam screen, drawn with the real exam styles.
  function mockExam() {
    const rail = ['i', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((n, i) =>
      `<span class="n${i > 0 && i < 6 ? ' att' : ''}${i === 6 ? ' cur' : ''}">${i === 3 ? '<svg class="fl" viewBox="0 0 12 14"><path d="M1 0v14"/><path d="M1 1h9l-2 3 2 3H1z"/></svg>' : ''}${n}</span>`).join('');
    return `<div class="app" style="user-select:none">
      <div class="top"><div>Question: 6</div><div class="clk"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Section Time Remaining:</span><b>00:21:08</b></div><span class="fin">Finish Section</span></div>
      <div class="strip"><span>Test: Upper Level SSAT (unofficial practice)</span><span>Candidate: You</span></div>
      <div class="rail"><span class="n ar" style="visibility:hidden">▲</span><div class="list">${rail}</div></div>
      <div class="main"><div class="stem">In the figure, a circle fits exactly inside a square with side 8. What is the area of the shaded region?
        <svg class="fig" width="130" height="130" viewBox="0 0 130 130" style="margin-top:12px"><rect x="5" y="5" width="120" height="120" class="sh"/><circle cx="65" cy="65" r="60" class="w"/></svg></div>
        ${['64 − 8π', '16π', '64 − 64π', '32 − 8π', '64 − 16π'].map((c, i) => `<div class="opt${i === 4 ? ' sel' : ''}${i < 2 ? ' out' : ''}"><span>${'ABCDE'[i]}</span><div>${c}</div></div>`).join('')}</div>
      <div class="bot"><span class="qbtn">?</span><div class="sp"></div><span class="gb">⚑</span><span class="gb">‹ Back</span><span class="gb">Next ›</span></div></div>`;
  }

  // Start a test, or one section of it. A test already running has to be finished or abandoned first.
  function ready() {
    if (phone()) return phoneDialog();
    if (Store.state.active) { alert('Finish or abandon the test in progress first (see the dashboard).'); return; }
    return true;
  }
  function startFull(id) {
    if (!ready()) return;
    if (!Store.state.settings.grade) { alert('Choose your grade on the dashboard first, so percentiles make sense.'); return; }
    Exam.startFull(id, speed()); location.hash = '#exam';
  }
  function startSection(testId, sectionId) {
    if (!ready()) return;
    if (!Store.state.settings.grade) Store.state.settings.grade = 9;
    Exam.startSection(testId, sectionId, speed()); location.hash = '#exam';
  }

  // ------------------------------------------------------------ Dashboard
  function home(root) {
    const st = Store.state;
    const active = st.active && st.attempts[st.active];
    const name = Store.displayName();
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const dtt = daysToTest();
    const past = Object.values(st.attempts).filter(Analysis.finished).sort((a, b) => b.finishedAt - a.finishedAt);
    const marks = Data.D.index.map(ix => ({ ix, m: Analysis.testMarks(ix.id) }));
    const totals = marks.filter(x => x.m.total);
    const latest = totals.length ? totals.map(x => ({ ...x, at: Math.max(...past.filter(a => a.testId === x.ix.id).map(a => a.finishedAt)) })).sort((a, b) => b.at - a.at)[0] : null;
    const allRows = Analysis.allLatestRows().filter(r => r.sec.scored);
    const weakest = Analysis.skillTable(allRows, allRows).filter(s => s.total >= 3)[0];
    const timed = allRows.filter(r => r.time != null);
    const slowShare = timed.length ? Math.round(100 * timed.filter(r => r.time > Data.paceLimit(r.q)).length / timed.length) : null;

    let h = `<div class="plain"><div class="wrap">
      <div class="hello"><div>${name ? `<p class="muted" style="margin:0">${greet},</p><h1>${esc(name)}</h1>` : `<h1>${greet}</h1>`}
        <p class="muted">${dtt == null ? '' : dtt > 0 ? `<b style="color:var(--s-ink)">${dtt} day${dtt === 1 ? '' : 's'}</b> until your test.` : dtt === 0 ? '<b>Test day. Good luck.</b>' : 'Your test date has passed. Update it below if you are sitting again.'}</p></div>
        <div class="row noprint"><a class="pbtn" href="#worksheets">Worksheets</a><a class="pbtn${dtt > 0 && !active ? '' : ' go'}" href="#" data-next>${nextLabel()}</a></div></div>`;
    h += saveBar();
    if (active) {
      const t = Data.test(active.testId);
      const step = active.steps[active.stepIndex];
      const where = active.phase === 'run' && step ? Data.section(active.testId, step.sectionId).title : 'the start screens';
      h += `<div class="banner"><div><b>${esc(t.title)} is still running</b> (${active.mode === 'full' ? 'full test' : 'one section'}, at ${esc(where)}). Its clock kept going while you were away.</div><div class="row" style="margin-left:auto"><button class="pbtn go" data-continue>Continue</button><button class="linkbtn" data-abandon>Abandon</button></div></div>`;
    }
    if (!st.settings.grade) {
      h += `<div class="banner ok"><div><b>Which grade are you in?</b> Percentiles compare you with students in the same grade.</div><div class="seg" style="margin-left:auto">${[8, 9, 10, 11].map(g => `<button data-grade="${g}">Grade ${g}</button>`).join('')}</div></div>`;
    }
    h += `<div data-today>${Plan.todayCard(true)}</div>`;
    h += `<div class="tiles">
      ${Report.tile('Latest total (est.)', latest ? latest.m.total.toLocaleString('en-US') : '—', latest ? `${esc(latest.ix.title)} · percentile ${latest.m.totalPct}` : 'finish a full test to see one')}
      ${Report.tile('Tests finished', `${totals.length}<span class="muted" style="font-size:20px"> / ${Data.D.index.length}</span>`, `${past.length} report${past.length === 1 ? '' : 's'} in all`)}
      ${Report.tile('Weakest skill', weakest ? `${Math.round(weakest.acc * 100)}%` : '—', weakest ? esc(weakest.skill) : 'needs a few more answers')}
      ${Report.tile('Over the time limit', slowShare == null ? '—' : slowShare + '%', 'of questions answered')}
    </div>`;

    h += `<h2>Practice tests</h2><div class="tests">`;
    marks.forEach(({ ix, m }) => {
      const t = Data.test(ix.id);
      const secs = t.sections.filter(s => s.kind !== 'break');
      const done = secs.filter(s => m.sectionsDone.includes(s.id)).length;
      const rep = past.find(a => a.testId === ix.id);
      h += `<div class="tcard"><div class="t"><b>${esc(ix.title)}${ix.star ? '<span class="star" role="img" aria-label="Starred">★</span>' : ''}</b>${ix.maths_level === 'top' ? '<span class="pill amber">harder maths</span>' : ''}</div>
        <div class="dots" title="${done} of ${secs.length} sections done">${secs.map(s => `<span class="${m.sectionsDone.includes(s.id) ? 'on' : ''}" title="${esc(s.title)}"></span>`).join('')}</div>
        <div class="row" style="justify-content:space-between;align-items:baseline">
          ${m.total ? `<span class="sc">${m.total.toLocaleString('en-US')}</span><span class="muted">pct ${m.totalPct}</span>` : `<span class="muted" style="font-size:14px">${done ? `${done} of ${secs.length} sections done` : 'Not started'}</span>`}</div>
        <div class="muted tnum" style="font-size:13.5px">${['maths', 'reading', 'verbal'].map(k => `${k[0].toUpperCase() + k.slice(1)} ${m[k] ? n2(m[k].raw) : k === 'maths' && m.mathsHalf != null ? n2(m.mathsHalf) + '/25' : '–'}`).join(' · ')}</div>
        <div class="acts"><a class="pbtn go sm" href="#" data-full="${ix.id}">Full test</a><a class="pbtn sm" href="#sections/${ix.id}">One section</a>${rep ? `<a class="pbtn sm" href="#report/${rep.id}">Report</a>` : ''}</div>
        <div style="font-size:13px"><a href="#paper/${ix.id}">Did the maths on paper? Enter answers</a></div></div>`;
    });
    h += `</div>`;

    if (past.length) {
      h += `<h2>Recent reports</h2><table class="r"><tr><th>When</th><th>Test</th><th>What</th><th class="num">Result</th><th></th></tr>`;
      past.slice(0, 12).forEach(a => {
        const sum = Analysis.summarize(a);
        const what = a.mode === 'full' ? 'Full test' : a.mode === 'paper' ? 'Paper maths' : a.steps.map(s => Data.section(a.testId, s.sectionId).title).join(', ');
        const res = sum.total ? sum.total.toLocaleString('en-US') : Object.values(sum.areas).map(x => `${n2(x.raw)}/${x.max}`).join(' · ') || '—';
        h += `<tr><td>${new Date(a.finishedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(Data.test(a.testId).title)}</td><td>${esc(what)}${a.speed !== 1 ? ' <span class="pill">speed ×' + a.speed + '</span>' : ''}</td><td class="num">${res}</td><td class="num"><a href="#report/${a.id}">Open</a> · <button class="linkbtn" data-del="${a.id}">Delete</button></td></tr>`;
      });
      h += `</table>`;
    }

    const prof = Store.currentProfile();
    h += `<h2>Your details</h2><div class="card2"><div class="settings-grid">
        <label class="field">Name on the exam screen<input data-name value="${esc(prof ? prof.name || '' : name)}" placeholder="${esc(name || 'Candidate')}"></label>
        <label class="field">Grade<select data-gradesel><option value="">Choose…</option>${[8, 9, 10, 11].map(g => `<option ${st.settings.grade === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
        <label class="field">Test date<input type="date" data-date value="${esc(st.settings.examDate || '')}"></label>
        ${prof ? `<div class="field">Signed in as<span style="color:var(--s-ink);font-weight:400;padding:10px 0">${esc(prof.email)} · <button class="linkbtn" data-signout>Switch account</button></span></div>`
          : `<div class="field">Progress<span style="color:var(--s-ink);font-weight:400;padding:10px 0">Not saved · <button class="linkbtn" data-savedlg>Save it</button></span></div>`}
      </div>
      <p class="muted" style="margin-top:16px">${guest() ? 'Kept in this tab only, until you close it.' : window.Cloud && Cloud.enabled ? 'Saved to your account and in this browser.' : 'Saved in this browser only.'}</p>
      <p class="row"><button class="pbtn" data-export>Download my results</button><label class="pbtn" style="cursor:pointer">Load my results<input type="file" accept=".json,application/json" data-import hidden></label></p>
      ${speed() !== 1 ? `<p class="banner">Speed ×${speed()} is on: every clock runs ${speed()} times faster. Remove <code>?speed=${speed()}</code> from the address for real timing.</p>` : ''}
    </div></div></div>`;
    root.innerHTML = h;

    Plan.wireToday(root.querySelector('[data-today]'), () => home(root));
    const saveG = g => { st.settings.grade = g; Store.save(); home(root); };
    root.querySelectorAll('[data-grade]').forEach(b => b.onclick = () => saveG(+b.dataset.grade));
    root.querySelector('[data-gradesel]').onchange = e => saveG(e.target.value ? +e.target.value : null);
    root.querySelector('[data-date]').onchange = e => { st.settings.examDate = e.target.value || null; Store.save(); home(root); };
    root.querySelector('[data-name]').onchange = e => { Store.updateProfile({ name: e.target.value.trim() }); T.candidate = Store.displayName() || 'Candidate'; home(root); };
    const so = root.querySelector('[data-signout]'); if (so) so.onclick = () => { (window.Cloud ? Cloud.signOut() : Promise.resolve(Store.signOut())).then(() => window.dispatchEvent(new Event('examroom:signin'))); };
    const c = root.querySelector('[data-continue]'); if (c) c.onclick = () => { if (phone()) return phoneDialog(); location.hash = '#exam'; };
    const ab = root.querySelector('[data-abandon]'); if (ab) ab.onclick = () => {
      if (!confirm('Abandon this attempt? Its answers will be deleted.')) return;
      Store.removeAttempt(st.active); home(root);
    };
    root.querySelectorAll('[data-full]').forEach(a => a.onclick = e => { e.preventDefault(); startFull(a.dataset.full); });
    root.querySelector('[data-next]').onclick = e => { e.preventDefault(); const n = nextTest(); if (st.active && !phone()) location.hash = '#exam'; else startFull(n); };
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm('Delete this report?')) { Store.removeAttempt(b.dataset.del); home(root); } });
    root.querySelector('[data-export]').onclick = Store.exportFile;
    if (!st.settings.tourDone && !st.active && !document.querySelector('.tour')) setTimeout(() => { if (root.isConnected) tour(root); }, 900);
    root.querySelector('[data-import]').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      if (!confirm('Replace all your current results with this file?')) return;
      Store.importFile(f, err => { if (err) alert('Could not load that file: ' + err.message); else home(root); });
    };
  }

  // ------------------------------------------------------------ First-visit tour (3 short steps, Esc or Skip to leave)
  function tour(root) {
    const st = Store.state;
    const steps = [
      { el: () => root.querySelector('.tcard'), text: 'Each test is a full test day: about 3 hours, breaks included.' },
      { el: () => document.querySelector('.topbar .nav'), text: 'Your reports, mistakes and vocabulary live here after each test.' },
      { el: () => root.querySelector('[data-next]'), text: 'Start with Test 1.', last: true }
    ];
    const ov = document.createElement('div');
    ov.className = 'tour';
    ov.innerHTML = '<div class="tour-hole"></div><div class="tour-card" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(ov);
    const hole = ov.querySelector('.tour-hole'), card = ov.querySelector('.tour-card');
    let i = 0, raf = 0;
    const end = () => { st.settings.tourDone = true; Store.save(); cancelAnimationFrame(raf); document.removeEventListener('keydown', key); ov.classList.remove('on'); setTimeout(() => ov.remove(), 350); };
    const key = e => { if (e.key === 'Escape') end(); };
    document.addEventListener('keydown', key);
    const place = () => {
      const t = steps[i].el(); if (!t) return;
      const r = t.getBoundingClientRect(), pad = 8;
      Object.assign(hole.style, { top: r.top - pad + 'px', left: r.left - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
      const below = r.bottom + 16 + card.offsetHeight < innerHeight;
      card.style.top = (below ? r.bottom + 16 : Math.max(16, r.top - 16 - card.offsetHeight)) + 'px';
      card.style.left = Math.min(Math.max(16, r.left), innerWidth - card.offsetWidth - 16) + 'px';
      raf = requestAnimationFrame(place);
    };
    const show = () => {
      const s = steps[i], t = s.el();
      if (!t) { end(); return; }
      if (window.__lenis) window.__lenis.scrollTo(t, { offset: -160 }); else t.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const needGrade = s.last && !st.settings.grade;
      card.innerHTML = `<div class="tour-n">${i + 1} / ${steps.length}</div><p>${s.text}</p>
        ${needGrade ? `<div class="tour-n" style="margin-bottom:6px">Your grade</div><div class="seg" style="margin:0 0 14px">${[8, 9, 10, 11].map(g => `<button data-g="${g}">${g}</button>`).join('')}</div>` : ''}
        <div class="tour-acts">${s.last ? `<button class="pbtn go sm" data-go ${needGrade ? 'disabled' : ''}>Start Test 1</button><button class="linkbtn" data-skip>Later</button>` : `<button class="pbtn ink sm" data-nx>Next</button><button class="linkbtn" data-skip>Skip</button>`}</div>`;
      card.querySelector('[data-skip]').onclick = end;
      const nx = card.querySelector('[data-nx]'); if (nx) nx.onclick = () => { i++; show(); };
      card.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        st.settings.grade = +b.dataset.g; Store.save();
        card.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b));
        card.querySelector('[data-go]').disabled = false;
      });
      const go = card.querySelector('[data-go]'); if (go) go.onclick = () => { end(); const b = root.querySelector('[data-next]'); if (b) b.click(); };
    };
    show();
    requestAnimationFrame(() => { ov.classList.add('on'); place(); });
  }

  function nextTest() {
    const done = new Set(Object.values(Store.state.attempts).filter(a => Analysis.finished(a) && a.mode === 'full').map(a => a.testId));
    const ix = Data.D.index.find(x => !done.has(x.id)) || Data.D.index[0];
    return ix.id;
  }
  function nextLabel() {
    if (Store.state.active) return 'Continue your test';
    return 'Sit ' + Data.indexEntry(nextTest()).title;
  }


  // ------------------------------------------------------------ Worksheets (printable PDFs)
  function worksheets(root) {
    const W = window.WORKSHEETS || [];
    let h = `<div class="plain"><div class="wrap"><h1>Worksheets</h1>
      <div class="ws">`;
    W.forEach(w => {
      h += `<div class="card2"><b>${esc(w.title)}</b><span class="muted">${esc(w.note)}</span>
        <div class="row" style="margin-top:8px"><a class="pbtn go sm" href="${esc(w.questions)}" target="_blank" rel="noopener">Questions (PDF)</a><a class="pbtn sm" href="${esc(w.answers)}" target="_blank" rel="noopener">Answer key (PDF)</a></div></div>`;
    });
    h += `</div></div></div>`;
    root.innerHTML = h;
  }

  // ------------------------------------------------------------ One section
  function sections(root, testId) {
    const t = Data.test(testId), st = Store.state;
    const L = Analysis.latestBySection();
    let h = `<div class="plain"><div class="wrap"><p class="muted" style="margin:0"><a href="#home">Dashboard</a> / ${esc(t.title)}</p><h1>One section</h1>${nav('')}
      <p>The same exam screen with the true time limit, and a report at the end.</p>
      <table class="r"><tr><th>Section</th><th class="num">Minutes</th><th class="num">Questions</th><th>Last result</th><th></th></tr>`;
    t.sections.filter(s => s.kind !== 'break').concat(Data.extras(testId)).forEach(s => {
      const n = s.kind === 'writing' ? 1 : Data.questions(s).length;
      const last = L[s.id];
      h += `<tr><td>${esc(s.title)}${s.extra ? ' <span class="muted">(extra practice: 60 more synonyms and analogies, not scored)</span>' : s.scored ? '' : ' <span class="muted">(not scored)</span>'}</td><td class="num">${s.minutes}</td><td class="num">${n}</td>
        <td>${last ? (last.rows ? `${last.right} right, ${last.wrong} wrong, ${last.blank} blank` : 'done') + ` · <a href="#report/${last.att.id}">report</a>` : ''}</td>
        <td><a href="#" data-sec="${s.id}">Start</a></td></tr>`;
    });
    h += `</table></div></div>`;
    root.innerHTML = h;
    root.querySelectorAll('[data-sec]').forEach(a => a.onclick = e => {
      e.preventDefault(); startSection(testId, a.dataset.sec);
    });
  }

  // ------------------------------------------------------------ Paper maths marking
  function paper(root, testId) {
    const t = Data.test(testId);
    const qsecs = t.sections.filter(s => s.kind === 'quantitative');
    let h = `<div class="plain"><div class="wrap"><p class="muted" style="margin:0"><a href="#home">Dashboard</a> / ${esc(t.title)}</p><h1>Enter paper maths answers</h1>${nav('')}
      <p>Type the letter you circled on paper for each question. Leave blank if you left it blank. Answers are only shown in the report after you save.</p>`;
    qsecs.forEach(s => {
      h += `<h2>${esc(s.title)}</h2><p><label>Minutes you actually used: <input type="number" min="0" max="${s.minutes}" step="1" data-min="${s.id}" style="width:70px;font:14px Arial"></label> <span class="muted">(optional)</span></p><div class="grid50">`;
      Data.questions(s).forEach(({ q }) => {
        h += `<label>Question ${q.number}<select data-q="${q.id}"><option value="">blank</option>${'ABCDE'.split('').map(l => `<option>${l}</option>`).join('')}</select></label>`;
      });
      h += `</div>`;
    });
    h += `<p><button class="pbtn go" data-save>Save and see the report</button></p></div></div>`;
    root.innerHTML = h;
    root.querySelector('[data-save]').onclick = () => {
      const a = { id: Store.newId('paper'), testId, mode: 'paper', speed: 1, createdAt: Date.now(), phase: 'complete', finishedAt: Date.now(),
        steps: [], stepIndex: 0, pos: {}, answers: {}, crossed: {}, flags: {}, qtime: {}, visits: {}, history: {}, essay: {}, blurs: 0, blurLog: [], reasons: {}, essayChecks: {} };
      qsecs.forEach(s => {
        const mins = +root.querySelector(`[data-min="${s.id}"]`).value || null;
        a.steps.push({ sectionId: s.id, kind: s.kind, minutes: s.minutes, startedAt: 0, closedAt: mins ? mins * 60000 : null, closedBy: 'paper' });
      });
      root.querySelectorAll('[data-q]').forEach(sel => { if (sel.value) a.answers[sel.dataset.q] = sel.value; });
      Store.state.attempts[a.id] = a; if (window.Known) Known.finish(a); Store.save();
      location.hash = '#report/' + a.id;
    };
  }

  // ------------------------------------------------------------ Progress
  function progress(root) {
    let h = `<div class="plain"><div class="wrap"><h1>Progress</h1>${nav('progress')}${saveBar()}`;
    const marks = Data.D.index.map((ix, i) => ({ i: i + 1, m: Analysis.testMarks(ix.id) }));
    const series = [['Maths', 'maths', 50], ['Reading', 'reading', 40], ['Verbal', 'verbal', 60]];
    series.forEach(([label, k, max]) => {
      h += `<h2>${label} raw mark by test</h2><div class="chart">${Charts.progressLine(marks.map(x => ({ i: x.i, v: x.m[k] ? +n2(x.m[k].raw) : null })), max, T.targets[k], label)}</div>`;
    });
    const all = Analysis.allLatestRows().filter(r => r.sec.scored);
    const sk = Analysis.skillTable(all, all).filter(s => s.total >= 3).slice(0, 5);
    h += `<h2>Weakest five skills, all tests</h2>`;
    h += sk.length ? `<table class="r"><tr><th>Skill</th><th>Right</th><th style="width:25%"></th><th class="num">Average time</th></tr>${sk.map(s => `<tr><td>${esc(s.skill)}</td><td>${s.right} of ${s.total}</td><td><div class="bar"><i style="width:${Math.round(s.acc * 100)}%"></i></div></td><td class="num">${Analysis.fmtTime(s.avg)}</td></tr>`).join('')}</table>` : '<p class="muted">Not enough answers yet.</p>';
    // pace trend
    const L = Analysis.latestBySection();
    const rowsT = Data.D.index.map(ix => {
      const t = Data.test(ix.id);
      const cell = kind => {
        const ss = t.sections.filter(s => s.kind === kind).map(s => L[s.id]).filter(x => x && x.rows && x.att.mode !== 'paper');
        const times = ss.flatMap(x => x.rows.filter(r => r.time != null).map(r => r.time));
        return times.length ? Analysis.fmtTime(Analysis.avg(times)) : '';
      };
      return `<tr><td>${esc(ix.title)}</td><td class="num">${cell('quantitative')}</td><td class="num">${cell('reading')}</td><td class="num">${cell('verbal')}</td></tr>`;
    }).join('');
    h += `<h2>Average time a question</h2><p class="muted">Targets: maths 72 s, reading 60 s, verbal 30 s.</p><table class="r"><tr><th>Test</th><th class="num">Maths</th><th class="num">Reading</th><th class="num">Verbal</th></tr>${rowsT}</table>`;
    const pt = Analysis.patternTable(all).filter(p => p.missed.length).slice(0, 8);
    if (pt.length) h += `<h2>Maths patterns missed most</h2><table class="r"><tr><th>Code</th><th>Pattern</th><th>Right</th><th>Method</th></tr>${pt.map(p => `<tr><td>${p.code}</td><td>${esc(p.info ? p.info.name : '')}</td><td>${p.right} of ${p.total}</td><td>${esc(p.info ? p.info.method : '')}</td></tr>`).join('')}</table>`;
    h += `</div></div>`;
    root.innerHTML = h;
  }

  // ------------------------------------------------------------ Error log
  function daysSince(ts) { return (Date.now() - ts) / 86400000; }
  function errors(root) {
    const st = Store.state;
    const all = Analysis.allLatestRows().filter(r => r.status !== 'right');
    const attTime = id => st.attempts[id].finishedAt;
    const retries = st.retries;
    const lastRetry = id => (retries[id] || [])[(retries[id] || []).length - 1];
    const due = all.filter(r => {
      const lr = lastRetry(r.q.id);
      if (lr && lr.correct) return false;
      const since = lr ? daysSince(lr.ts) : daysSince(attTime(r.attemptId));
      return since >= T.retryAfterDays;
    });
    const fixed = all.filter(r => { const lr = lastRetry(r.q.id); return lr && lr.correct; });
    let h = `<div class="plain"><div class="wrap"><h1>Mistakes</h1>${nav('errors')}${saveBar()}
      <p class="muted">Each miss comes back ${T.retryAfterDays} days later, until you get it right.</p>
      <div class="tiles">${Report.tile('Misses logged', all.length, '')}${Report.tile('Due today', due.length, '')}${Report.tile('Fixed on retry', fixed.length, '')}</div>`;
    if (due.length) h += `<p><button class="pbtn go" data-retry>Retry the ${due.length} due question${due.length === 1 ? '' : 's'}</button></p>`;
    const byReason = {}; all.forEach(r => { const k = r.reason || 'No reason yet'; byReason[k] = (byReason[k] || 0) + 1; });
    h += `<p class="muted">By reason: ${Object.entries(byReason).map(([k, v]) => `${esc(k)} ${v}`).join(' · ') || 'none'}</p>`;
    h += `<table class="r"><tr><th>Question</th><th>Test</th><th>Skill</th><th>Reason</th><th>Status</th></tr>`;
    all.sort((a, b) => attTime(b.attemptId) - attTime(a.attemptId)).forEach(r => {
      const lr = lastRetry(r.q.id);
      const status = lr ? (lr.correct ? 'Fixed' : 'Missed again') : due.includes(r) ? 'Due' : `Back in ${Math.max(1, Math.ceil(T.retryAfterDays - daysSince(attTime(r.attemptId))))} day(s)`;
      h += `<tr><td><details class="q"><summary>${esc(Analysis.qName(r))}</summary>${Report.qView(r)}</details></td><td>${esc(Data.test(r.q.id.split('-')[0]).title)}</td><td>${esc(r.q.skill)}${r.q.pattern ? ' · ' + r.q.pattern : ''}</td><td>${esc(r.reason || '')}</td><td>${status}</td></tr>`;
    });
    if (!all.length) h += `<tr><td colspan="5">No misses logged yet.</td></tr>`;
    h += `</table></div></div>`;
    root.innerHTML = h;
    const rb = root.querySelector('[data-retry]');
    if (rb) rb.onclick = () => retry(root, due.slice(), 0, 0);
  }

  function retry(root, list, i, right) {
    if (i >= list.length) {
      root.innerHTML = `<div class="plain"><div class="wrap"><h1>Retry done</h1>${nav('errors')}<p>${right} of ${list.length} right this time.</p><p><a href="#errors">Back to your mistakes</a></p></div></div>`;
      return;
    }
    const r = list[i], q = r.q;
    let chosen = null;
    const pas = r.passage ? `<div class="passage-mini" style="max-height:340px">${r.passage.lines.map(l => `<div><span class="muted" style="display:inline-block;width:2.2em;text-align:right;margin-right:.6em">${l.number ?? ''}</span>${esc(l.text)}</div>`).join('')}</div>` : '';
    root.innerHTML = `<div class="plain"><div class="wrap"><h1>Retry ${i + 1} of ${list.length}</h1>${nav('errors')}
      <p class="muted">${esc(Analysis.qName(r))} · ${esc(r.q.skill)}</p>${pas}
      <div class="qview"><div class="stem${q.type === 'synonym' ? ' syn' : ''}">${q.stem_html}${q.figure_html ? `<div>${q.figure_html}</div>` : ''}</div>
      <div class="choices">${q.choices_html.map((c, k) => `<div class="opt" data-l="${'ABCDE'[k]}" style="cursor:pointer"><span>${'ABCDE'[k]}</span><div>${c}</div></div>`).join('')}</div></div>
      <p class="row"><button class="pbtn go" data-check disabled>Check</button></p><div data-out></div></div></div>`;
    const opts = root.querySelectorAll('.opt');
    opts.forEach(o => o.onclick = () => { if (root.querySelector('[data-check]').disabled && chosen && root.dataset.done) return; chosen = o.dataset.l; opts.forEach(x => x.classList.toggle('sel', x === o)); root.querySelector('[data-check]').disabled = false; });
    root.querySelector('[data-check]').onclick = () => {
      const ok = chosen === q.answer;
      (Store.state.retries[q.id] || (Store.state.retries[q.id] = [])).push({ ts: Date.now(), correct: ok });
      Store.save();
      opts.forEach(x => { x.classList.remove('sel'); if (x.dataset.l === q.answer) x.classList.add('ans'); else if (x.dataset.l === chosen) x.classList.add('his'); x.onclick = null; });
      root.querySelector('[data-out]').innerHTML = `<p><b>${ok ? 'Right.' : 'Not yet. The answer is ' + q.answer + '.'}</b></p><div class="sol"><b>Working.</b> ${q.solution_html}</div><p><button class="pbtn go" data-next>Next</button></p>`;
      root.querySelector('[data-check]').remove();
      root.querySelector('[data-next]').onclick = () => retry(root, list, i + 1, right + (ok ? 1 : 0));
    };
  }

  // ------------------------------------------------------------ Word trainer
  function allWords() {
    const base = Data.D.words.map(w => ({ ...w, key: w.word.toLowerCase() }));
    Object.entries(Store.state.words).forEach(([k, v]) => { if (v.custom && !base.some(b => b.key === k)) base.push({ ...v.custom, key: k, list: 'added' }); });
    return base;
  }
  let wt = { mode: 'list', list: 1, deck: [], i: 0, shown: false, size: 10, score: { knew: 0, missed: 0 } };

  function words(root) {
    const W = allWords();
    const weak = W.filter(w => (Store.state.words[w.key] || {}).weak);
    const lists = [...new Set(Data.D.words.map(w => w.list))];
    let h = `<div class="plain"><div class="wrap"><h1>Vocabulary</h1>${Verbal.tabs('cards')}${saveBar()}
      <div class="vmodes">
        <button class="vmode" data-vx="focus"><b>Focus mode</b><span>One big card at a time. Zoom in, flip with space, arrows to mark.</span></button>
        <button class="vmode hot" data-vx="test"><b>Test mode</b><span>Multiple choice, then type it. Misses come back until you've got them.</span></button>
        <div class="vsize"><span>Words per test</span>${[10, 20, 0].map(n => `<button class="${wt.size === n ? 'on' : ''}" data-size="${n}">${n || 'All'}</button>`).join('')}</div>
      </div>
      <p class="muted">Pick a list below, then choose a mode. Or use the quick cards underneath: say the synonym out loud, then reveal.</p>
      <div class="tiles">${Report.tile('Words', W.length, `${lists.length} lists`)}${Report.tile('Weak pile', weak.length, 'missed and not yet cleared')}${Report.tile('This session', `${wt.score.knew} / ${wt.score.knew + wt.score.missed}`, 'knew it')}</div>
      <p class="row"><b>Practise:</b> <select class="pbtn" data-list aria-label="Word list">${lists.map(l => `<option value="${l}"${wt.list === l ? ' selected' : ''}>${l > 11 ? esc(Data.D.topics[l - 12].title) : 'List ' + l}</option>`).join('')}</select>
      <button class="pbtn${wt.mode === 'weak' ? ' go' : ''}" data-weakmode ${weak.length ? '' : 'disabled'}>Weak pile (${weak.length})</button>
      <button class="pbtn${wt.mode === 'ideas' ? ' go' : ''}" data-ideas>Ideas: name eight words</button></p><div data-card></div></div></div>`;
    root.innerHTML = h;
    if (window.Fx) Fx.Sound.preload();
    const current = () => wt.mode === 'weak' ? weak.slice() : W.filter(w => w.list === wt.list);
    root.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { wt.size = +b.dataset.size; words(root); });
    root.querySelectorAll('[data-vx]').forEach(b => b.onclick = () => {
      const base = current(); if (!base.length) return;
      const reopen = () => words(root);
      if (b.dataset.vx === 'focus') return Vocab.focus(shuffle(base.slice()), { mark, onClose: reopen });
      const start = () => {
        // weak and unseen words first, then the rest
        const rank = w => { const e = Store.state.words[w.key]; return !e ? 1 : e.weak ? 0 : 2; };
        const pickd = shuffle(base.slice()).sort((a, c) => rank(a) - rank(c));
        const deck = wt.size ? pickd.slice(0, wt.size) : pickd;
        Vocab.test(deck, { mark, pool: W, onClose: reopen, again: start });
      };
      start();
    });
    root.querySelectorAll('[data-list]').forEach(b => b.onchange = () => { wt.mode = 'list'; wt.list = +b.value; wt.deck = shuffle(W.filter(w => w.list === wt.list)); wt.i = 0; wt.shown = false; words(root); });
    const wb = root.querySelector('[data-weakmode]'); if (wb) wb.onclick = () => { wt.mode = 'weak'; wt.deck = shuffle(weak.slice()); wt.i = 0; wt.shown = false; words(root); };
    root.querySelector('[data-ideas]').onclick = () => { wt.mode = 'ideas'; wt.idea = Math.floor(Math.random() * Data.D.ideas.length); wt.shown = false; words(root); };
    const box = root.querySelector('[data-card]');
    if (wt.mode === 'ideas') return ideaCard(box, root);
    if (!wt.deck.length) { wt.deck = shuffle(W.filter(w => w.list === wt.list)); wt.i = 0; }
    if (wt.i >= wt.deck.length) { box.innerHTML = `<div class="card-word"><p>Done with this pile: ${wt.score.knew} knew, ${wt.score.missed} missed.</p><button class="pbtn go" data-again>Go again</button></div>`; box.querySelector('[data-again]').onclick = () => { wt.deck = shuffle(wt.deck); wt.i = 0; words(root); }; return; }
    const w = wt.deck[wt.i];
    box.innerHTML = `<div class="card-word"><div class="muted">${wt.i + 1} of ${wt.deck.length}${w.family ? ' · family: ' + esc(w.family) : ''}</div>
      <div class="w">${esc(w.word.toUpperCase())}</div><div class="pos">${esc(w.part_of_speech || '')}</div>
      ${wt.shown ? `<div class="ans"><b>${esc(w.synonym)}</b>${w.meaning ? ' — ' + esc(w.meaning) : ''}</div><p class="row" style="justify-content:center;margin-top:18px"><button class="pbtn go" data-k="1">Knew it</button><button class="pbtn" data-k="0">Missed</button></p>`
        : `<p style="margin-top:18px"><button class="pbtn go" data-reveal>Reveal</button></p>`}</div>`;
    const rv = box.querySelector('[data-reveal]'); if (rv) rv.onclick = () => { wt.shown = true; words(root); };
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { mark(w.key, b.dataset.k === '1'); wt.i++; wt.shown = false; words(root); });
  }
  function mark(key, knew) {
    const e = Store.state.words[key] || (Store.state.words[key] = { goodDays: [] });
    const d = Store.today();
    e.seen = (e.seen || 0) + 1; e.lastMark = knew ? 'knew' : 'missed';
    if (knew) { wt.score.knew++; if (!e.goodDays.includes(d)) e.goodDays.push(d); if (e.weak && e.goodDays.length >= T.wordCorrectDaysToClear) e.weak = false; }
    else { wt.score.missed++; e.weak = true; e.goodDays = []; }
    Store.save();
  }
  function ideaCard(box, root) {
    const idea = Data.D.ideas[wt.idea];
    const allW = idea.shades.flatMap(s => s.words.map(w => w.toLowerCase()));
    box.innerHTML = `<div class="card-word" style="text-align:left;max-width:760px"><div class="muted">${esc(idea.group)}</div>
      <div class="w" style="font-size:30px">${esc(idea.idea)}</div>
      <p>Type eight words that mean this, one per line or separated by commas.</p>
      <textarea data-typed rows="5" style="width:100%;font:16px Arial" spellcheck="false"></textarea>
      <p class="row"><button class="pbtn go" data-show>Check</button><button class="pbtn" data-next>Another idea</button></p><div data-res></div></div>`;
    box.querySelector('[data-next]').onclick = () => { wt.idea = Math.floor(Math.random() * Data.D.ideas.length); words(root); };
    box.querySelector('[data-show]').onclick = () => {
      const typed = box.querySelector('[data-typed]').value.split(/[\n,;]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
      const hit = typed.filter(t => allW.includes(t));
      Store.state.ideaRuns.push({ date: Store.today(), idea: idea.idea, typed: typed.length, matched: hit.length }); Store.save();
      box.querySelector('[data-res]').innerHTML = `<p><b>${hit.length} of 8</b> matched the list${typed.length - hit.length ? ` (${typed.length - hit.length} others may still be fine)` : ''}.</p>` +
        idea.shades.map(s => `<p><b>${esc(s.label)}:</b> ${s.words.map(w => hit.includes(w.toLowerCase()) ? `<b style="color:var(--right)">${esc(w)}</b>` : esc(w)).join(', ')}</p>`).join('');
    };
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  window.Pages = { startFull, startSection, phone, phoneDialog, markWord: mark, saveBar, saveDialog, saveLater, home, welcome, about, topbar, worksheets, sections, paper, progress, errors, words };
})();
