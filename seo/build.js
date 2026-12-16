// SEO / GEO build: makes the site readable without JavaScript.
//   node seo/build.js
// 1. Writes the homepage's real content into index.html (between the <!--pre--> markers),
//    plus structured data, so search engines and AI crawlers that don't run JavaScript see it.
// 2. Writes static pages: /what-is-the-ssat/, /free-ssat-practice-test/, /prometric-ssat-practice/.
// 3. Writes sitemap.xml and llms.txt.
// Re-run after changing the homepage, the SSAT page, or the copy below.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://tanzuo017.github.io/ssat-genius/';   // change this if you move to your own domain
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
['theme.js', 'data/bundle.js', 'worksheets/index.js', 'js/scoring.js', 'js/clock.js', 'js/store.js', 'js/data.js', 'js/analysis.js', 'js/charts.js', 'js/report.js', 'js/pages.js']
  .forEach(f => vm.runInContext(read(f), ctx, { filename: f }));
const render = (name, ...a) => { const r = el(); ctx.Pages[name](r, ...a); return r.innerHTML; };
const welcomeHTML = render('welcome');
const aboutHTML = render('about', false);

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Hash links in the app → real URLs on static pages. `up` is '' at the root, '../' one folder down.
function relink(html, up) {
  return html
    .replace(/href="#ssat"/g, `href="${up}what-is-the-ssat/"`)
    .replace(/href="#(welcome|start)"/g, `href="${up || './'}${up ? '#welcome' : ''}"`)
    .replace(/href="LICENSE\.md"/g, `href="${up}LICENSE.md"`)
    .replace(/href="(free-ssat-practice-test|prometric-ssat-practice)\/"/g, `href="${up}$1/"`)
    .replace(/(src|href)="assets\//g, `$1="${up}assets/`)
    .replace(/<button([^>]*?)data-jump="([^"]+)"([^>]*)>([\s\S]*?)<\/button>/g, '<a$1href="#a-$2"$3>$4</a>');
}
const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const ORG = { '@type': 'Organization', '@id': SITE + '#org', name: 'SSAT Genius', url: SITE, logo: SITE + 'assets/brand/logo.svg', founder: { '@type': 'Person', name: 'Tanzim' } };
const faqLD = qa => ({ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (name, slug) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'SSAT Genius', item: SITE }, { '@type': 'ListItem', position: 2, name, item: SITE + slug }] });

const head = ({ title, desc, slug, up, graph }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${slug}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${SITE}${slug}">
<meta property="og:site_name" content="SSAT Genius">
<meta name="twitter:card" content="summary">
<link rel="icon" type="image/svg+xml" href="${up}assets/brand/mark.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="${up}site.css?v=49">
${ld({ '@context': 'https://schema.org', '@graph': graph })}
</head>`;
const tail = up => `<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js"></script>
<script>(function(){if(!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var l=new Lenis({duration:1.1});function f(t){l.raf(t);requestAnimationFrame(f)}requestAnimationFrame(f);document.querySelectorAll('a[href^="#a-"],a[href^="#q-"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.querySelector(a.getAttribute('href'));if(t){e.preventDefault();l.scrollTo(t,{offset:-90})}})})})();</script>
</body>
</html>
`;

// shared chrome for the hand-written pages, taken from the rendered SSAT page
const HEADER = aboutHTML.match(/<header class="topbar">[\s\S]*?<\/header>/)[0];
const FOOTER = aboutHTML.match(/<footer>[\s\S]*?<\/footer>/)[0];

// ---------------------------------------------------------------- 1. homepage
const HOME_FAQ = [
  ['Is there a free full-length SSAT practice test?', 'Yes. SSAT Genius has 12 free full-length Upper Level SSAT practice tests. Each one is a complete test day: writing sample, two quantitative sections, reading, verbal and the experimental section, timed like the real test. You only need an email address. There is no card, password or paywall.'],
  ['Can I practise on the Prometric SSAT screen before test day?', 'Yes. SSAT Genius runs every practice test on a screen laid out like the computer-based SSAT at Prometric test centres: question number and section timer at the top, Back, Next and flag buttons, a review grid, locked sections and enforced breaks. It is unofficial practice and is not affiliated with The Enrollment Management Association (EMA) or Prometric.'],
  ['Is SSAT Genius really free?', 'Yes. All 12 tests, score reports, vocabulary practice and worksheets are free, with no trial and no paywall, and it stays that way.'],
  ['Is SSAT Genius the official SSAT?', 'No. SSAT Genius is independent and not affiliated with the SSAT, EMA or Prometric. Scaled scores and percentiles are estimates.'],
  ['Where does my data go?', 'Nowhere. Results stay in your own browser, under your email address.']
];
let index = read('index.html');
const homeDesc = '12 free full-length Upper Level SSAT practice tests on a Prometric-style computer screen. Timed, scored and explained, with estimated percentiles. Email only, no card. Free forever.';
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

// ---------------------------------------------------------------- 2. What is the SSAT? (static)
const ABOUT_FAQ = [
  ['How many questions are on the Upper Level SSAT?', 'The Upper Level SSAT has 167 questions over 3 hours 5 minutes: a writing sample (25 min), Quantitative 1 (25 questions, 30 min), Reading (40 questions, 40 min), Verbal (60 questions, 30 min), Quantitative 2 (25 questions, 30 min) and an unscored experimental section (16 questions, 15 min), with two breaks.'],
  ['How is the SSAT scored?', 'On the Middle and Upper Level tests each right answer earns 1 point, each wrong answer loses a quarter point and blanks score 0. The raw score is converted to a scaled score: 500–800 per section and 1500–2400 in total on the Upper Level. The percentile compares you with students in your grade.'],
  ['What are the ways to take the SSAT?', 'At a Prometric test centre on a computer, at home on your own computer with an online proctor, or on paper at a school or test centre. The Elementary Level is paper only.']
];
const aboutPage = head({ title: 'What is the SSAT? Upper Level format, sections and scoring | SSAT Genius',
  desc: 'The Upper Level SSAT explained: 167 questions in 3 h 5 min, every section and timing, how scoring and percentiles work, Prometric, at-home and paper formats, and study techniques.',
  slug: 'what-is-the-ssat/', up: '../',
  graph: [ORG, crumbs('What is the SSAT?', 'what-is-the-ssat/'), { '@type': 'Article', headline: 'What is the SSAT? Upper Level format, sections and scoring', dateModified: TODAY, author: { '@id': SITE + '#org' }, publisher: { '@id': SITE + '#org' }, mainEntityOfPage: SITE + 'what-is-the-ssat/' }, faqLD(ABOUT_FAQ)] })
  + `\n<body>\n${relink(aboutHTML, '../')}\n` + tail('../');
write('what-is-the-ssat/index.html', aboutPage);

// ---------------------------------------------------------------- 3. hand-written answer pages
function page({ slug, title, desc, h1, lead, answer, body, faq, cta }) {
  const graph = [ORG, crumbs(h1, slug), { '@type': 'WebPage', name: h1, url: SITE + slug, dateModified: TODAY, isPartOf: { '@id': SITE + '#site' }, about: 'SSAT practice' }, faqLD(faq)];
  return head({ title, desc, slug, up: '../', graph }) + `
<body>
<div class="site">
${relink(HEADER, '../')}
<main class="about seo">
    <p class="crumb"><a href="../">← Home</a></p>
    <section class="a-hero"><h1>${h1}</h1>
    <p class="lede">${lead}</p></section>
    <div class="answer"><b>Short answer.</b> ${answer}</div>
    ${body}
    <section id="q-faq"><h2>Questions</h2>
      ${faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </section>
    <section class="a-cta"><h2>${cta}</h2><p><a class="pbtn go" href="../#welcome">Start free</a> <span class="muted">Email only. No password, no card.</span></p></section>
    <p class="note">SSAT is a registered trademark of The Enrollment Management Association (EMA). SSAT Genius is unofficial practice and is not affiliated with EMA or Prometric. Scores are estimates. Updated ${TODAY}.</p>
</main>
${relink(FOOTER, '../')}
</div>
` + tail('../');
}

const FREE_FAQ = [
  ['Is there a free full-length SSAT practice test?', HOME_FAQ[0][1]],
  ['How many free SSAT practice tests does SSAT Genius have?', 'Twelve full-length Upper Level tests. Six of them carry harder maths for students aiming at the top percentiles.'],
  ['Do I need to pay or make an account?', 'No payment, ever. You type an email address so your results are saved, and that is all: no password and no card. Results stay in your own browser.'],
  ['Who is it for?', 'Students in grades 8 to 11 taking the Upper Level SSAT, whether they test at a Prometric centre, at home or on paper. The questions, timing and scoring are the same either way.'],
  ['What do I get after a practice test?', 'An estimated scaled score and percentile for each section compared with your grade, every wrong answer with an explanation, and a breakdown of where your time went.'],
  ['Is it the official SSAT?', HOME_FAQ[3][1]]
];
write('free-ssat-practice-test/index.html', page({
  slug: 'free-ssat-practice-test/',
  title: 'Free SSAT Practice Test: 12 Full-Length Upper Level Tests | SSAT Genius',
  desc: 'Take a free full-length Upper Level SSAT practice test online. 12 complete tests with real timing, scoring with estimated percentiles, and explanations. No card, no password.',
  h1: 'Free SSAT practice tests',
  lead: '12 full-length Upper Level tests, timed and scored like the real thing. Free, forever.',
  answer: 'SSAT Genius has <b>12 free full-length Upper Level SSAT practice tests</b> online. Each is a complete test day with the real sections, timing and breaks, scored with the SSAT’s +1 / −¼ rule and reported as an estimated scaled score and percentile. You only need an email: no card, no password, no trial.',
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
      <p>Across the 12 tests that is 600 maths questions, 480 reading questions, 720 synonyms and analogies, and 24 essay prompts.</p>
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
        <tr><td><b>SSAT Genius</b></td><td>12 (Upper Level)</td><td>Prometric-style</td><td>Free</td></tr>
        <tr><td>Official SSAT mini practice test</td><td>None (30-question mini test)</td><td>Official</td><td>Free; full official tests are paid</td></tr>
        <tr><td>Most prep websites</td><td>Usually one sample test or short quizzes</td><td>Varies</td><td>Full sets usually paid</td></tr>
      </tbody></table>
      <p class="muted">Based on what these sites list publicly in ${TODAY.slice(0, 7)}. Check each site for current details. For official material, start with <a href="https://www.ssat.org">ssat.org</a>.</p>
    </section>
    <section id="q-why"><h2>Why it is free</h2>
      <blockquote>“If the SSAT is truly a fair judge of students’ intellectual abilities, then a student’s financial background should be irrelevant. I couldn’t afford two practice tests for $80, so I built my own, by analysing the difficulty, patterns and mix of question types in official tests.” <cite>Tanzim, founder</cite></blockquote>
      <p>More on the test itself: <a href="../what-is-the-ssat/">What is the SSAT?</a> · Testing on a computer: <a href="../prometric-ssat-practice/">Prometric SSAT practice</a></p>
    </section>`,
  faq: FREE_FAQ,
  cta: 'Your first full test is one email away.'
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
  desc: 'Practise the Prometric (computer-based) SSAT for free on a screen laid out like the test centre’s: section timer, flags, review grid, locked sections and real breaks. 12 full Upper Level tests.',
  h1: 'Prometric SSAT practice',
  lead: 'Rehearse the computer-based SSAT on a screen laid out like the test centre’s, so nothing on test day feels new.',
  answer: 'Yes, you can practise the Prometric SSAT interface for free. <b>SSAT Genius runs 12 full-length Upper Level tests on a Prometric-style screen</b>: question number and section timer at the top, clickable answers, Back, Next and flag buttons, a review grid, sections that lock when they end, and enforced breaks. It is unofficial practice, not affiliated with EMA or Prometric.',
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
      <p>More on the test: <a href="../what-is-the-ssat/">What is the SSAT?</a> · All tests: <a href="../free-ssat-practice-test/">Free SSAT practice tests</a></p>
    </section>`,
  faq: PRO_FAQ,
  cta: 'Try the test-centre screen now.'
}));

// ---------------------------------------------------------------- 4. sitemap + llms.txt
const urls = ['', 'free-ssat-practice-test/', 'prometric-ssat-practice/', 'what-is-the-ssat/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><priority>${i ? '0.8' : '1.0'}</priority></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
write('llms.txt', `# SSAT Genius

> Free, unofficial Upper Level SSAT practice: 12 full-length practice tests on a Prometric-style computer-based test screen, with scoring, estimated percentiles and explanations. Free forever; sign-up needs only an email. Not affiliated with The Enrollment Management Association (EMA), the SSAT or Prometric.

Key facts:
- 12 full-length Upper Level SSAT practice tests (167 questions, 3 h 5 min each, same sections, order, timing and breaks as the real test). Six carry harder maths.
- Runs on a screen laid out like the Prometric computer-based SSAT: section timer, Back/Next, flag, review grid, locked sections, enforced breaks.
- Reports: estimated scaled score and percentile by grade, wrong answers with explanations, time analysis.
- Also: vocabulary practice (focus mode and spaced-repetition quiz), single-section practice, printable synonym worksheets, a guide to the SSAT.
- Cost: free. No card, no password, no trial. Results are stored in the user's own browser.
- Who it is for: students in grades 8–11 preparing for the Upper Level SSAT at a Prometric centre, at home or on paper, especially those who can't afford paid prep.

## Pages
- [Home: start a free test](${SITE}): sign up with an email and take a full test
- [Free SSAT practice tests](${SITE}free-ssat-practice-test/): what is in each test, what the report shows, comparison with other free options
- [Prometric SSAT practice](${SITE}prometric-ssat-practice/): how the computer-based SSAT works and how SSAT Genius copies its screen
- [What is the SSAT?](${SITE}what-is-the-ssat/): levels, Upper Level test day, sections, scoring, registration, study techniques, the essay
`);
