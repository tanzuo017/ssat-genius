// SEO / GEO build: makes the site readable without JavaScript.
//   node seo/build.js
// 1. Writes the homepage's real content into index.html (between the <!--pre--> markers),
//    plus structured data, so search engines and AI crawlers that don't run JavaScript see it.
// 2. Writes static pages: /free-ssat-practice-test/, /prometric-ssat-practice/, and the blog (/blog/,
//    one page per topic, one per post from seo/posts.js, and an RSS feed).
// 3. Writes sitemap.xml and llms.txt.
// Re-run after changing the homepage, the SSAT page, or the copy below.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
// The site's address. When you move to your own domain, build with: SITE_URL=https://yourdomain.com/ node seo/build.js
// (or change the default here), and see seo/README-seo.md for the rest of the checklist.
const SITE = (process.env.SITE_URL || 'https://tanzuo017.github.io/ssat-genius/').replace(/\/?$/, '/');
const TODAY = new Date().toISOString().slice(0, 10);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); console.log('wrote', f, s.length); };

// ---------------------------------------------------------------- render the real pages in Node
const stub = () => new Proxy(function () {}, { get: (t, k) => k === 'innerHTML' ? '' : k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : (k === 'dataset' || k === 'style') ? {} : stub(), set: () => true, apply: () => stub() });
const el = () => ({ innerHTML: '', style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, querySelector: () => stub(), querySelectorAll: () => [], addEventListener() {}, setAttribute() {}, appendChild() {}, dataset: {} });
const ctx = { console, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), navigator: {}, location: { hash: '', protocol: 'https:' },
  document: { createElement: el, querySelector: () => null, querySelectorAll: () => [], documentElement: el(), body: el(), addEventListener() {}, getElementById: () => null },
  requestAnimationFrame() {}, IntersectionObserver: function () { return { observe() {}, disconnect() {} }; } };
ctx.window = ctx; ctx.addEventListener = () => {}; ctx.removeEventListener = () => {};
vm.createContext(ctx);
['theme.js', 'data/bundle.js', 'worksheets/index.js', 'js/scoring.js', 'js/clock.js', 'js/store.js', 'js/cloud.js', 'js/data.js', 'js/analysis.js', 'js/charts.js', 'js/report.js', 'js/pages.js']
  .forEach(f => vm.runInContext(read(f), ctx, { filename: f }));
const render = (name, ...a) => { const r = el(); ctx.Pages[name](r, ...a); return r.innerHTML; };
const welcomeHTML = render('welcome');

// Sign-up wording follows theme.js: Google accounts once supabaseKey is set.
const GOOGLE = !!ctx.THEME.supabaseKey;
const SIGNUP_SHORT = GOOGLE ? 'No sign-up. No card.' : 'Email only. No password, no card.';

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Hash links in the app → real URLs on static pages. `up` is '' at the root, '../' one folder down.
function relink(html, up) {
  return html
    .replace(/href="#ssat"/g, `href="${up}blog/what-is-the-ssat/"`)
    .replace(/href="blog\//g, `href="${up}blog/`)
    .replace(/<button[^>]*data-sound[^>]*>[\s\S]*?<\/button>/g, '')
    .replace(/href="#(home|start)"/g, `href="${up}#home"`)
    .replace(/href="#(welcome)"/g, `href="${up || './'}${up ? '#welcome' : ''}"`)
    .replace(/href="LICENSE\.md"/g, `href="${up}LICENSE.md"`)
    .replace(/href="(free-ssat-practice-test|prometric-ssat-practice)\/"/g, `href="${up}$1/"`)
    .replace(/(src|href)="assets\//g, `$1="${up}assets/`)
    .replace(/<button([^>]*?)data-jump="([^"]+)"([^>]*)>([\s\S]*?)<\/button>/g, '<a$1href="#a-$2"$3>$4</a>');
}
const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const ORG = { '@type': 'Organization', '@id': SITE + '#org', name: 'SSAT Genius', url: SITE, logo: SITE + 'assets/brand/logo.svg', founder: { '@type': 'Person', name: 'Tanzim' } };
const faqLD = qa => ({ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (name, slug, mid) => ({ '@type': 'BreadcrumbList', itemListElement: [[ 'SSAT Genius', '' ], ...(mid || []), [name, slug]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });

const head = ({ title, desc, slug, up, graph, type, extra }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${slug}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${type || 'article'}">${extra || ''}
<link rel="alternate" type="application/rss+xml" title="SSAT Genius blog" href="${SITE}blog/feed.xml">
<meta property="og:url" content="${SITE}${slug}">
<meta property="og:site_name" content="SSAT Genius">
<meta name="twitter:card" content="summary">
<link rel="icon" type="image/svg+xml" href="${up}assets/brand/mark.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="${up}site.css?v=80">
${ld({ '@context': 'https://schema.org', '@graph': graph })}
</head>`;
const tail = up => `<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js"></script>
<script>(function(){if(!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var l=new Lenis({duration:1.1});function f(t){l.raf(t);requestAnimationFrame(f)}requestAnimationFrame(f);document.querySelectorAll('a[href^="#a-"],a[href^="#q-"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.querySelector(a.getAttribute('href'));if(t){e.preventDefault();l.scrollTo(t,{offset:-90})}})})})();</script>
</body>
</html>
`;

// shared chrome for the static pages, taken from the rendered homepage
const HEADER = welcomeHTML.match(/<header class="topbar">[\s\S]*?<\/header>/)[0].replace(/ data-focus/g, '');
const FOOTER = welcomeHTML.match(/<footer>[\s\S]*?<\/footer>/)[0];

// ---------------------------------------------------------------- 1. homepage
const HOME_FAQ = [
  ['Is there a free full-length SSAT practice test?', 'Yes. SSAT Genius has 8 free full-length Upper Level SSAT practice tests. Each one is a complete test day: writing sample, two quantitative sections, reading and verbal, timed like the real test, and three also include the unscored experimental section. ' + (GOOGLE ? 'You can start without signing up. There is no card or paywall, and you only continue with Google if you want to save your progress.' : 'You only need an email address. There is no card, password or paywall.')],
  ['Can I practise on the Prometric SSAT screen before test day?', 'Yes. SSAT Genius runs every practice test on a screen laid out like the computer-based SSAT at Prometric test centres: question number and section timer at the top, Back, Next and flag buttons, a review grid, locked sections and enforced breaks. It is unofficial practice and is not affiliated with The Enrollment Management Association (EMA) or Prometric.'],
  ['Is SSAT Genius really free?', 'Yes. All 8 tests, score reports, vocabulary practice and worksheets are free, with no trial and no paywall, and it stays that way.'],
  ['Is SSAT Genius the official SSAT?', 'No. SSAT Genius is independent and not affiliated with the SSAT, EMA or Prometric. Scaled scores and percentiles are estimates.'],
  ['Where does my data go?', GOOGLE ? 'Nowhere, unless you choose to save it. Without an account, results stay in your browser tab and go when you close it. If you continue with Google, they are saved to your account and in your browser, and other users cannot see them. Sign-in uses your Google name and email.' : 'Nowhere. Results stay in your own browser, under your email address.']
];
let index = read('index.html');
const homeDesc = '8 free full-length Upper Level SSAT practice tests on a Prometric-style computer screen. Timed, scored and explained, with estimated percentiles. ' + (GOOGLE ? 'No sign-up, no card.' : 'Email only, no card.') + ' Free forever.';
const homeTitle = 'Free SSAT Practice Tests (Upper Level) on a Prometric-Style Screen | SSAT Genius';
const homeGraph = [
  ORG,
  { '@type': 'WebSite', '@id': SITE + '#site', name: 'SSAT Genius', url: SITE, publisher: { '@id': SITE + '#org' } },
  { '@type': ['WebApplication', 'LearningResource'], name: 'SSAT Genius', url: SITE, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)',
    description: homeDesc, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    educationalLevel: 'Grades 8–11 (Upper Level SSAT)', learningResourceType: 'Practice test', inLanguage: 'en',
    teaches: ['SSAT Quantitative', 'SSAT Reading', 'SSAT Verbal: synonyms and analogies', 'SSAT Writing sample'],
    publisher: { '@id': SITE + '#org' } },
  faqLD(HOME_FAQ)
];
const homeHead = `<!--seo-->
<link rel="canonical" href="${SITE}">
<meta property="og:url" content="${SITE}">
<meta property="og:site_name" content="SSAT Genius">
<meta name="robots" content="index, follow, max-snippet:-1">
<link rel="alternate" type="application/rss+xml" title="SSAT Genius blog" href="${SITE}blog/feed.xml">
${ld({ '@context': 'https://schema.org', '@graph': homeGraph })}
<!--/seo-->`;
index = index.replace(/<title>[^<]*<\/title>/, `<title>${esc(homeTitle)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(homeDesc)}">`)
  .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(homeTitle)}">`)
  .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(homeDesc)}">`);
index = index.includes('<!--seo-->') ? index.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, homeHead) : index.replace('</head>', homeHead + '\n</head>');
// the snapshot is replaced by the live page as soon as the app starts
const snap = `<div id="root"><!--pre-->${relink(welcomeHTML, '')}<!--/pre--></div>`;
index = index.replace(/<div id="root">(<!--pre-->[\s\S]*?<!--\/pre-->)?<\/div>/, snap);
write('index.html', index);

// ---------------------------------------------------------------- 2. old address → blog
const moved = to => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved: SSAT Genius</title><link rel="canonical" href="${SITE}${to}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=../${to}"></head><body><p>This page has moved to <a href="../${to}">${SITE}${to}</a>.</p></body></html>\n`;
write('what-is-the-ssat/index.html', moved('blog/what-is-the-ssat/'));

// ---------------------------------------------------------------- 3. hand-written answer pages
function page({ slug, title, desc, h1, lead, answer, body, faq, cta }) {
  const graph = [ORG, crumbs(h1, slug), { '@type': 'WebPage', name: h1, url: SITE + slug, dateModified: TODAY, isPartOf: { '@id': SITE + '#site' }, about: 'SSAT practice' }, faqLD(faq)];
  return head({ title, desc, slug, up: '../', graph }) + `
<body>
<div class="site">
${relink(HEADER, '../')}
<main class="about seo">
    <p class="crumb"><a href="../">← Home</a> · <a href="../blog/">Blog</a></p>
    <section class="a-hero"><h1>${h1}</h1>
    <p class="lede">${lead}</p></section>
    <div class="answer"><b>Short answer.</b> ${answer}</div>
    ${body}
    <section id="q-faq"><h2>Questions</h2>
      ${faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </section>
    <section class="a-cta"><h2>${cta}</h2><p><a class="pbtn go" href="../#home">Start free</a> <span class="muted">${SIGNUP_SHORT}</span></p></section>
    <p class="note">SSAT is a registered trademark of The Enrollment Management Association (EMA). SSAT Genius is unofficial practice and is not affiliated with EMA or Prometric. Scores are estimates. Updated ${TODAY}.</p>
</main>
${relink(FOOTER, '../')}
</div>
` + tail('../');
}

const FREE_FAQ = [
  ['Is there a free full-length SSAT practice test?', HOME_FAQ[0][1]],
  ['How many free SSAT practice tests does SSAT Genius have?', 'Twelve full-length Upper Level tests. Six of them carry harder maths for students aiming at the top percentiles.'],
  ['Do I need to pay or make an account?', GOOGLE ? 'No, to both. Every test is free and opens without an account. If you want to keep your progress, continue with Google and it is saved to your account. No card.' : 'No payment, ever. You type an email address so your results are saved, and that is all: no password and no card. Results stay in your own browser.'],
  ['Who is it for?', 'Students in grades 8 to 11 taking the Upper Level SSAT, whether they test at a Prometric centre, at home or on paper. The questions, timing and scoring are the same either way.'],
  ['What do I get after a practice test?', 'An estimated scaled score and percentile for each section compared with your grade, every wrong answer with an explanation, and a breakdown of where your time went.'],
  ['Is it the official SSAT?', HOME_FAQ[3][1]]
];
write('free-ssat-practice-test/index.html', page({
  slug: 'free-ssat-practice-test/',
  title: 'Free SSAT Practice Test: 5 Full-Length Upper Level Tests | SSAT Genius',
  desc: 'Take a free full-length Upper Level SSAT practice test online. 5 complete tests with real timing, scoring with estimated percentiles, and explanations. No card, no password.',
  h1: 'Free SSAT practice tests',
  lead: '8 full-length Upper Level tests, timed and scored like the real thing. Free, forever.',
  answer: 'SSAT Genius has <b>8 free full-length Upper Level SSAT practice tests</b> online. Each is a complete test day with the real sections, timing and breaks, scored with the SSAT’s +1 / −¼ rule and reported as an estimated scaled score and percentile. ' + (GOOGLE ? 'You can start without signing up: no card, no trial.' : 'You only need an email: no card, no password, no trial.'),
  body: `
    <section id="q-whats-in"><h2>What is in each test</h2>
      <table class="day"><thead><tr><th>Section</th><th>Questions</th><th>Time</th></tr></thead><tbody>
        <tr><td>Writing sample</td><td>1 of 2 prompts</td><td>25 min</td></tr>
        <tr><td>Quantitative 1</td><td>25</td><td>30 min</td></tr>
        <tr><td>Reading</td><td>40</td><td>40 min</td></tr>
        <tr><td>Verbal (synonyms and analogies)</td><td>60</td><td>30 min</td></tr>
        <tr><td>Quantitative 2</td><td>25</td><td>30 min</td></tr>
        <tr><td>Experimental (unscored)</td><td>16</td><td>15 min</td></tr>
        <tr><th>Total</th><th>167</th><th>3 h 5 min, plus breaks</th></tr>
      </tbody></table>
      <p>Across the 8 tests that is 400 maths questions, 320 reading questions, 480 synonyms and analogies, and 16 essay prompts.</p>
    </section>
    <section id="q-after"><h2>What you get after each test</h2>
      <ul class="ticks">
        <li><b>Scores for your grade.</b> An estimated scaled score (500–800 per section) and percentile, compared with students in your grade.</li>
        <li><b>Every wrong answer, explained.</b> Grouped by question type, so you know what to study next.</li>
        <li><b>Where your time went.</b> The timer stays silent during the test, then the report shows which questions slowed you down.</li>
        <li><b>Practice between tests.</b> Vocabulary flashcards with a focus mode and a spaced-repetition quiz, single sections, and printable synonym worksheets.</li>
      </ul>
    </section>
    <section id="q-compare"><h2>Free SSAT practice options compared</h2>
      <table class="day"><thead><tr><th></th><th>Free full-length tests</th><th>Computer test screen</th><th>Cost</th></tr></thead><tbody>
        <tr><td><b>SSAT Genius</b></td><td>5 (Upper Level)</td><td>Prometric-style</td><td>Free</td></tr>
        <tr><td>Official SSAT mini practice test</td><td>None (30-question mini test)</td><td>Official</td><td>Free; full official tests are paid</td></tr>
        <tr><td>Most prep websites</td><td>Usually one sample test or short quizzes</td><td>Varies</td><td>Full sets usually paid</td></tr>
      </tbody></table>
      <p class="muted">Based on what these sites list publicly in ${TODAY.slice(0, 7)}. Check each site for current details. For official material, start with <a href="https://www.ssat.org">ssat.org</a>.</p>
    </section>
    <section id="q-why"><h2>Why it is free</h2>
      <blockquote>“If the SSAT is truly a fair judge of students’ intellectual abilities, then a student’s financial background should be irrelevant. I couldn’t afford two practice tests for $80, so I built my own, by analysing the difficulty, patterns and mix of question types in official tests.” <cite>Tanzim, founder</cite></blockquote>
      <p>More on the test itself: <a href="../blog/what-is-the-ssat/">What is the SSAT?</a> · Testing on a computer: <a href="../prometric-ssat-practice/">Prometric SSAT practice</a> · <a href="../blog/how-to-study-for-the-ssat/">How to study for the SSAT</a></p>
    </section>`,
  faq: FREE_FAQ,
  cta: `Your first full test is one ${GOOGLE ? 'click' : 'email'} away.`
}));

const PRO_FAQ = [
  ['Can my student practise the Prometric computer-based SSAT interface?', HOME_FAQ[1][1]],
  ['What is a Prometric SSAT?', 'It is the computer-based SSAT taken at a Prometric test centre. The questions, sections and scoring match the paper test; the difference is that you read and answer on a computer instead of a test booklet and answer sheet, and you type the essay.'],
  ['What does the Prometric SSAT screen look like?', 'Each section shows one question at a time with the question number and the time remaining at the top, answer choices you click, Back and Next buttons, a way to flag questions, and a review screen before you finish the section. Once a section ends you cannot go back to it.'],
  ['Is computer or paper better for the SSAT?', 'Neither is easier. Slow typists may prefer paper for the essay; students who make bubbling slips may prefer the computer. Try a practice test both ways.'],
  ['When do Prometric SSAT scores come out?', 'Computer-based scores usually arrive within a few business days; paper scores take about two weeks.'],
  ['Is SSAT Genius made by Prometric or the SSAT?', HOME_FAQ[3][1]]
];
write('prometric-ssat-practice/index.html', page({
  slug: 'prometric-ssat-practice/',
  title: 'Prometric SSAT Practice: Free Computer-Based SSAT on a Test-Centre Screen | SSAT Genius',
  desc: 'Practise the Prometric (computer-based) SSAT for free on a screen laid out like the test centre’s: section timer, flags, review grid, locked sections and real breaks. 8 full Upper Level tests.',
  h1: 'Prometric SSAT practice',
  lead: 'Rehearse the computer-based SSAT on a screen laid out like the test centre’s, so nothing on test day feels new.',
  answer: 'Yes, you can practise the Prometric SSAT interface for free. <b>SSAT Genius runs 8 full-length Upper Level tests on a Prometric-style screen</b>: question number and section timer at the top, clickable answers, Back, Next and flag buttons, a review grid, sections that lock when they end, and enforced breaks. It is unofficial practice, not affiliated with EMA or Prometric.',
  body: `
    <section id="q-what"><h2>What changes at a Prometric centre</h2>
      <ul class="ticks">
        <li><b>Same test, new medium.</b> The sections, timing and scoring are the same as on paper. You read on screen and click your answers: no bubbling.</li>
        <li><b>You type the essay.</b> The writing sample is typed, so typing speed matters.</li>
        <li><b>Adults around you.</b> You sit in a test centre alongside adults taking other exams.</li>
        <li><b>Scratch work is off-screen.</b> The centre provides scratch materials; you cannot write on the question.</li>
        <li><b>Faster scores.</b> Computer scores usually arrive within a few business days.</li>
      </ul>
    </section>
    <section id="q-screen"><h2>What SSAT Genius copies from the test screen</h2>
      <table class="day"><thead><tr><th>On test day</th><th>In SSAT Genius</th></tr></thead><tbody>
        <tr><td>Question number and section time remaining at the top</td><td>Same layout, same plain Arial look</td></tr>
        <tr><td>Back and Next between questions</td><td>Back and Next buttons</td></tr>
        <tr><td>Flag a question to return to it</td><td>Flag button and a review grid showing answered, blank and flagged</td></tr>
        <tr><td>A section closes when time ends</td><td>Strict section locks: no going back</td></tr>
        <tr><td>Scheduled breaks</td><td>Enforced 5- and 10-minute breaks in the real order</td></tr>
        <tr><td>Typed writing sample</td><td>Typed essay, timed at 25 minutes</td></tr>
      </tbody></table>
      <p class="muted">SSAT Genius is built to look like the test-centre screen; it is not the official software.</p>
    </section>
    <section id="q-tips"><h2>Five tips for the computer-based SSAT</h2>
      <ol class="ticks">
        <li><b>Sit at least one full test on screen.</b> Three hours of reading from a monitor is different from a booklet.</li>
        <li><b>Use the flag, then the review grid.</b> Skip a slow question, flag it, and come back with the time left.</li>
        <li><b>Leave blanks on purpose.</b> A wrong answer costs a quarter point; a blank costs nothing.</li>
        <li><b>Practise typing the essay in 25 minutes.</b> Plan for 5, write for 15, check for 5.</li>
        <li><b>Do the maths on scratch paper.</b> Copy figures down rather than working in your head.</li>
      </ol>
      <p>More on the test: <a href="../blog/what-is-the-ssat/">What is the SSAT?</a> · <a href="../blog/ssat-prometric-home-or-paper/">Prometric, at home or paper</a> · All tests: <a href="../free-ssat-practice-test/">Free SSAT practice tests</a></p>
    </section>`,
  faq: PRO_FAQ,
  cta: 'Try the test-centre screen now.'
}));

// ---------------------------------------------------------------- 3b. blog
const { CATS, POSTS } = require('./posts.js');
const BY_SLUG = Object.fromEntries(POSTS.map(p => [p.slug, p]));
const words = h => h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const AUTHOR = { '@type': 'Person', name: 'Tanzim', jobTitle: 'Founder, SSAT Genius', url: SITE };
// The two practice landing pages are listed in the blog under "Practice"
const EXTRA = [
  { href: 'free-ssat-practice-test/', cat: 'practice', title: 'Free SSAT practice tests: 8 full-length Upper Level tests', desc: 'What is in each free test, what the report shows, and how it compares with other free options.' },
  { href: 'prometric-ssat-practice/', cat: 'practice', title: 'Prometric SSAT practice: the computer-based test screen', desc: 'What changes at a Prometric centre and how to rehearse the test-centre screen for free.' }
];
const card = (p, up) => p.href
  ? `<a class="bcard" href="${up}${p.href}"><span class="bcat">${esc(CATS[p.cat].name)}</span><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></a>`
  : `<a class="bcard" href="${up}blog/${p.slug}/"><span class="bcat">${esc(CATS[p.cat].name)} · ${Math.max(2, Math.round(words(p.body) / 200))} min read</span><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></a>`;
const inCat = c => [...POSTS.filter(p => p.cat === c), ...EXTRA.filter(e => e.cat === c)];
const shell = (up, inner) => `
<body>
<div class="site">
${relink(HEADER, up).replace(/href="([^"]*)blog\/"/, 'href="$1blog/" aria-current="page"')}
<main class="about seo blog">
${inner}
</main>
${relink(FOOTER, up)}
</div>
` + tail(up);
const topics = (up, on) => `<nav class="toc topics" aria-label="Blog topics"><a href="${up}blog/"${on ? '' : ' class="on"'}>All</a>${Object.entries(CATS).map(([k, c]) => `<a href="${up}blog/${k}/"${on === k ? ' class="on"' : ''}>${esc(c.name)}</a>`).join('')}</nav>`;

// the blog home
write('blog/index.html', head({
  title: 'SSAT Blog: Guides to the SSAT Format, Scoring, Registration and Study | SSAT Genius',
  desc: 'Plain, accurate guides to the SSAT: test day, sections, scoring and guessing, Prometric vs at-home vs paper, study plans, and techniques for verbal, reading, maths and the essay.',
  slug: 'blog/', up: '../', type: 'website',
  graph: [ORG, crumbs('Blog', 'blog/'), { '@type': 'Blog', '@id': SITE + 'blog/#blog', name: 'SSAT Genius blog', url: SITE + 'blog/', publisher: { '@id': SITE + '#org' },
    blogPost: POSTS.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + 'blog/' + p.slug + '/', datePublished: p.date, author: AUTHOR })) }]
}) + shell('../', `
  <p class="crumb"><a href="../">← Home</a></p>
  <section class="a-hero"><h1>SSAT blog</h1>
  <p class="lede">Short, accurate guides to the SSAT, from what is on the test to how to answer each question type.</p>
  ${topics('../', '')}</section>
  <section class="start-here"><h2>Start here</h2><div class="bcards">${['what-is-the-ssat', 'what-is-a-good-ssat-score', 'how-long-to-study-for-the-ssat', 'ssat-vs-isee'].map(s => card(BY_SLUG[s], '../')).join('')}</div></section>
  ${Object.entries(CATS).map(([k, c]) => `<section id="t-${k}"><h2><a href="${k}/">${esc(c.name)}</a></h2><p class="muted">${esc(c.blurb)}</p><div class="bcards">${inCat(k).map(p => card(p, '../')).join('')}</div></section>`).join('\n  ')}
  <section class="a-cta"><h2>Put it into practice on a full Upper Level test.</h2><p><a class="pbtn go" href="../#home">Start free</a> <span class="muted">${SIGNUP_SHORT}</span></p></section>`));

// one page per topic
Object.entries(CATS).forEach(([k, c]) => {
  const list = inCat(k);
  write(`blog/${k}/index.html`, head({
    title: `SSAT ${c.name === 'The test' ? 'Format and Test Day' : c.name}: Guides and Tips | SSAT Genius Blog`,
    desc: `${c.blurb} ${list.length} guide${list.length > 1 ? 's' : ''} from the SSAT Genius blog.`,
    slug: `blog/${k}/`, up: '../../', type: 'website',
    graph: [ORG, crumbs(c.name, `blog/${k}/`, [['Blog', 'blog/']]), { '@type': 'CollectionPage', name: `SSAT ${c.name}`, url: `${SITE}blog/${k}/`, isPartOf: { '@id': SITE + 'blog/#blog' },
      hasPart: list.map(p => ({ '@type': p.href ? 'WebPage' : 'BlogPosting', name: p.title, url: SITE + (p.href || `blog/${p.slug}/`) })) }]
  }) + shell('../../', `
  <p class="crumb"><a href="../../">← Home</a> · <a href="../">Blog</a></p>
  <section class="a-hero"><h1>${esc(c.name)}</h1><p class="lede">${esc(c.blurb)}</p>${topics('../../', k)}</section>
  <section><div class="bcards">${list.map(p => card(p, '../../')).join('')}</div></section>
  <section class="a-cta"><h2>Try it on a full Upper Level test.</h2><p><a class="pbtn go" href="../../#home">Start free</a></p></section>`));
});

// Calls to action inside each post, by topic: one SSAT Genius tool that fits the post, placed before the
// third heading, plus a short list of other reputable practice sources before the FAQ.
const CTA = {
  test: ['Try the real format, free.', 'Take a full Upper Level practice test with the same sections, order, timing and breaks.', '#home', 'Start a free test'],
  scores: ['Find out where you stand.', 'Take a full practice test and get an estimated scaled score and percentile for your grade.', '#home', 'Get my estimated score'],
  registering: ['Testing on a computer?', 'Rehearse on a screen laid out like the Prometric computer-based test, with the timer, flags and review grid.', 'prometric-ssat-practice/', 'See the test screen'],
  study: ['Start with a diagnostic.', 'One full timed test shows which section to work on first. Free, no sign-up.', '#home', 'Take a diagnostic test'],
  verbal: ['Build vocabulary the fast way.', '2,335 SSAT words in 256 small groups, with roots and one quick review that brings older words back.', '#words', 'Learn words free'],
  reading: ['Practise reading under time.', 'Full reading sections with explanations for every answer, on the computer-based test screen.', '#home', 'Start a free test'],
  maths: ['Practise maths by pattern.', 'Upper Level maths sorted into 68 patterns, each practised until it is quick and right.', '#patterns', 'Practise maths patterns'],
  essay: ['Practise the full test, essay included.', 'Every SSAT Genius test opens with a 25-minute writing sample, just like the real one.', '#home', 'Start a free test'],
  practice: ['Ready to practise?', 'Five full-length Upper Level tests, free forever.', '#home', 'Start free']
};
const OFFICIAL = ['ssat.org: the official SSAT site', 'https://www.ssat.org/', 'Registration, dates, fees, score reports and the test makers\' own Official Guide and practice tests.'];
const MORE = {
  test: [OFFICIAL, ['ERB: the ISEE', 'https://www.erblearn.org/', 'Official ISEE information and practice, if your schools accept both tests.'], ['Khan Academy maths', 'https://www.khanacademy.org/math', 'Free lessons for the maths the SSAT tests.']],
  scores: [OFFICIAL, ['CommonLit', 'https://www.commonlit.org/', 'Free reading practice, often the section with most room to grow at the top.']],
  registering: [OFFICIAL, ['Prometric', 'https://www.prometric.com/', 'Test centre locations and what to expect at a centre.']],
  study: [OFFICIAL, ['Khan Academy maths', 'https://www.khanacademy.org/math', 'Free lessons for pre-algebra, algebra 1 and geometry, the maths the SSAT tests.'], ['CommonLit', 'https://www.commonlit.org/', 'Free reading passages with questions, good for building reading stamina.']],
  verbal: [['Merriam-Webster', 'https://www.merriam-webster.com/', 'Definitions with example sentences; check the word history for roots.'], ['Etymonline', 'https://www.etymonline.com/', 'Where words come from, the quickest way to look up a root.'], OFFICIAL],
  reading: [['CommonLit', 'https://www.commonlit.org/', 'Free fiction, poetry and non-fiction passages with comprehension questions.'], ['Project Gutenberg', 'https://www.gutenberg.org/', 'Free classic fiction and essays, close to the older literary passages on the SSAT.'], OFFICIAL],
  maths: [['Khan Academy maths', 'https://www.khanacademy.org/math', 'Free lessons and practice for pre-algebra, algebra 1 and geometry.'], OFFICIAL],
  essay: [['Purdue OWL', 'https://owl.purdue.edu/', 'Free, reliable guides to essay structure, grammar and punctuation.'], OFFICIAL],
  practice: [OFFICIAL]
};
const ctaBox = (c, up) => { const [h, t, href, btn] = CTA[c]; return `<aside class="a-cta in-post"><b>${esc(h)}</b> ${esc(t)} <a class="pbtn go" href="${up}${href}">${esc(btn)}</a></aside>`; };
const withCta = (body, c, up) => { let n = 0; return body.replace(/<h2>/g, m => (++n === 3 ? ctaBox(c, up) + '\n' : '') + m); };
const moreBox = c => `<section class="more-src"><h2>Other good practice sources</h2><ul>${MORE[c].map(([n, u, d]) => `<li><a href="${u}" rel="noopener">${esc(n)}</a>: ${esc(d)}</li>`).join('')}</ul><p class="muted">SSAT Genius is not affiliated with these sites. We link to them because they are free or official and reliable.</p></section>`;

// the posts
POSTS.forEach((p, i) => {
  const up = '../../', c = CATS[p.cat], wc = words(p.body);
  const prev = POSTS[i - 1], next = POSTS[i + 1];
  write(`blog/${p.slug}/index.html`, head({
    title: `${p.seo} | SSAT Genius`, desc: p.desc, slug: `blog/${p.slug}/`, up,
    extra: `\n<meta property="article:published_time" content="${p.date}">\n<meta property="article:modified_time" content="${p.updated || p.date}">\n<meta property="article:section" content="${esc(c.name)}">\n<meta name="author" content="Tanzim">`,
    graph: [ORG, crumbs(p.title, `blog/${p.slug}/`, [['Blog', 'blog/'], [c.name, `blog/${p.cat}/`]]),
      { '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated || p.date, author: AUTHOR, publisher: { '@id': SITE + '#org' },
        mainEntityOfPage: `${SITE}blog/${p.slug}/`, articleSection: c.name, wordCount: wc, inLanguage: 'en', isPartOf: { '@id': SITE + 'blog/#blog' },
        about: { '@type': 'Thing', name: 'SSAT (Secondary School Admission Test)' } },
      faqLD(p.faq)]
  }) + shell(up, `
  <article>
  <p class="crumb"><a href="${up}">← Home</a> · <a href="../">Blog</a> · <a href="../${p.cat}/">${esc(c.name)}</a></p>
  <header class="a-hero post-head"><h1>${esc(p.title)}</h1>
  <p class="byline">By <b>Tanzim</b>, founder of SSAT Genius · <time datetime="${p.updated || p.date}">${p.updated ? 'Updated' : 'Published'} ${nice(p.updated || p.date)}</time> · ${Math.max(2, Math.round(wc / 200))} min read</p></header>
  <div class="answer keys"><b>Key points</b><ul>${p.keys.map(k => `<li>${k.replace(/&(?!\w+;)/g, '&amp;')}</li>`).join('')}</ul></div>
  <div class="post-body">${withCta(p.body, p.cat, up)}</div>
  ${moreBox(p.cat)}
  <section id="q-faq"><h2>Frequently asked questions</h2>
    ${p.faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n    ')}
  </section>
  <p class="note src">Facts checked against ${p.both ? 'the <i>SSAT Prep Guide</i> by Test Innovators (used with permission), the SSATB\'s <i>Official Guide to the Upper Level SSAT</i>, Peterson\'s <i>Master the SSAT &amp; ISEE</i>,' : p.books ? 'the SSATB\'s <i>Official Guide to the Upper Level SSAT</i>, Peterson\'s <i>Master the SSAT &amp; ISEE</i>,' : 'the <i>SSAT Prep Guide</i> by Test Innovators (used with permission)'} and <a href="https://www.ssat.org">ssat.org</a>. Dates, fees and retake rules change each season, so confirm them on ssat.org before you register. Examples are our own. SSAT is a registered trademark of The Enrollment Management Association; SSAT Genius is unofficial practice and is not affiliated with EMA or Prometric.</p>
  </article>
  <section class="a-cta"><h2>Try it on a full Upper Level test.</h2><p><a class="pbtn go" href="${up}#home">Start free</a> <span class="muted">8 full tests on a Prometric-style screen. Free forever.</span></p></section>
  <section class="related"><h2>Keep reading</h2><div class="bcards">${p.related.map(s => card(BY_SLUG[s], up)).join('')}</div></section>
  <nav class="pn">${prev ? `<a href="../${prev.slug}/">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="../${next.slug}/">${esc(next.title)} →</a>` : '<span></span>'}</nav>`));
});

// RSS
write('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>SSAT Genius blog</title>
<link>${SITE}blog/</link>
<atom:link href="${SITE}blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Guides to the SSAT: format, scoring, registration and study techniques.</description>
<language>en</language>
${POSTS.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}blog/${p.slug}/</link><guid>${SITE}blog/${p.slug}/</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><category>${esc(CATS[p.cat].name)}</category><description>${esc(p.desc)}</description></item>`).join('\n')}
</channel>
</rss>
`);

// ---------------------------------------------------------------- 4. sitemap + llms.txt
const urls = ['', 'free-ssat-practice-test/', 'prometric-ssat-practice/', 'blog/', ...Object.keys(CATS).map(c => `blog/${c}/`), ...POSTS.map(p => `blog/${p.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => { const p = BY_SLUG[u.replace(/^blog\/|\/$/g, '')]; return `  <url><loc>${SITE}${u}</loc><lastmod>${p && u.startsWith('blog/') ? (p.updated || p.date) : TODAY}</lastmod><priority>${i ? '0.8' : '1.0'}</priority></url>`; }).join('\n')}
</urlset>
`);
// Search engines and AI answer engines are welcome: they are how families find free practice.
write('robots.txt', `User-agent: *\nAllow: /\n\n# AI search and answer engines (allowed by the rule above; named so the intent is clear)\n${['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot'].map(b => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE}sitemap.xml\n`);
// llms-full.txt: every post as plain text, for AI tools that read a site in one go.
const plain = h => h.replace(/<\/(p|li|h2|h3|tr)>/g, '\n').replace(/<(td|th)>/g, ' | ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
write('llms-full.txt', `# SSAT Genius: the full blog\n\n> Free, unofficial Upper Level SSAT practice at ${SITE}. Below is every guide on the blog as plain text. Facts come from the SSAT's official guide, Peterson's and ssat.org; score tables are SSAT Genius estimates. Not affiliated with EMA, the SSAT or Prometric.\n\n` +
  POSTS.map(p => `## ${p.title}\nURL: ${SITE}blog/${p.slug}/\nUpdated: ${p.updated || p.date}\n\nKey points:\n${p.keys.map(k => '- ' + k).join('\n')}\n\n${plain(p.body)}\n\nFAQ:\n${p.faq.map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n')}`).join('\n\n---\n\n') + '\n');
write('llms.txt', `# SSAT Genius

> Free, unofficial Upper Level SSAT practice: 8 full-length practice tests on a Prometric-style computer-based test screen, with scoring, estimated percentiles and explanations. Free forever; ${GOOGLE ? 'no sign-up needed (a Google account is used only to save progress).' : 'sign-up needs only an email.'} Not affiliated with The Enrollment Management Association (EMA), the SSAT or Prometric.

Key facts:
- 8 full-length Upper Level SSAT practice tests (same sections, order, timing and breaks as the real test; six include the unscored experimental section).
- Runs on a screen laid out like the Prometric computer-based SSAT: section timer, Back/Next, flag, review grid, locked sections, enforced breaks.
- Reports: estimated scaled score and percentile by grade, wrong answers with explanations, time analysis.
- Maths by pattern: the 600 maths questions sorted into 68 patterns, practised until every form is right.
- Vocabulary in groups: 2,335 words in 256 small groups by meaning, with one combined review and an estimated mastery level; 396 synonym questions.
- Mistakes list: every missed question returns two days later until it is right.
- Also: single-section practice, an extra verbal section for each test, printable synonym worksheets, a guide to the SSAT.
- Method follows published research on problem types (Peltier and Vannest, 2017, doi:10.3102/0034654317720163), mixed practice (Rohrer et al., 2020, doi:10.1037/edu0000367) and self-testing (Roediger and Karpicke, 2006, doi:10.1111/j.1467-9280.2006.01693.x). Those studies tested the methods, not SSAT Genius.
- Cost: free. No card, no password, no trial. ${GOOGLE ? "No account needed. Progress is saved only if the user continues with Google." : "Results are stored in the user's own browser."}
- Who it is for: students in grades 8–11 preparing for the Upper Level SSAT at a Prometric centre, at home or on paper, especially those who can't afford paid prep.

## Pages
- [Home: start a free test](${SITE}): ${GOOGLE ? 'start without signing up' : 'sign up with an email'} and take a full test
- [Free SSAT practice tests](${SITE}free-ssat-practice-test/): what is in each test, what the report shows, comparison with other free options
- [Prometric SSAT practice](${SITE}prometric-ssat-practice/): how the computer-based SSAT works and how SSAT Genius copies its screen
- [SSAT blog](${SITE}blog/): guides to the SSAT, by topic

## Full text\n- [All blog guides as plain text](${SITE}llms-full.txt): every post in one file, with key points and FAQs\n\n## Blog posts
${POSTS.map(p => `- [${p.title}](${SITE}blog/${p.slug}/): ${p.desc}`).join('\n')}
`);
