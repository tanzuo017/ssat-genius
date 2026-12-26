// Blog posts. Facts are checked against the SSAT Prep Guide by Test Innovators (used with
// written permission) and ssat.org. Examples are our own. Edit here, then run: node seo/build.js
// Fields: slug, cat, title (H1), seo (title tag), desc (meta), date, updated, keys (key points),
// body (HTML), faq ([q, a] pairs, plain text), related (slugs)

const CATS = {
  test: { name: 'The test', blurb: 'What the SSAT is, its levels, its sections and what happens on test day.' },
  scores: { name: 'Scores', blurb: 'How raw scores become scaled scores and percentiles, and how to read the report.' },
  registering: { name: 'Registering', blurb: 'Formats, dates, sending scores, fee waivers and accommodations.' },
  study: { name: 'Study plan', blurb: 'How to prepare: when to start, what to practise and how to use practice tests.' },
  verbal: { name: 'Verbal', blurb: 'Synonyms, analogies and building vocabulary for the verbal section.' },
  reading: { name: 'Reading', blurb: 'Passage types, question types and how to find the answer in the text.' },
  maths: { name: 'Maths', blurb: 'The two quantitative sections, without a calculator.' },
  essay: { name: 'Essay', blurb: 'The 25-minute writing sample: choosing a prompt, structure and revising.' },
  practice: { name: 'Practice', blurb: 'Free full-length practice tests and the computer-based test screen.' }
};

const D = '2026-12-16';
const POSTS = [
{
  slug: 'what-is-the-ssat', cat: 'test', date: D,
  title: 'What is the SSAT? A plain guide for families',
  seo: 'What Is the SSAT? Levels, Format and Scoring Explained',
  desc: 'The SSAT is the admission test for private and boarding schools, grades 4 to 12. Levels, sections, scoring, formats and how schools use it, in one page.',
  keys: [
    'The SSAT (Secondary School Admission Test) is used by private and boarding schools to compare applicants for grades 4 to 12.',
    'There are three levels: Elementary, Middle and Upper. Students are compared only with others in the same grade.',
    'The Upper Level test has 167 questions over 3 hours 5 minutes. Verbal, Reading and Quantitative are scored; the essay is not.'
  ],
  body: `
<h2>Who uses the SSAT?</h2>
<p>Independent day and boarding schools, mostly in the United States and Canada and some international schools, ask applicants to sit the SSAT. Students come from very different schools with different grading, so the SSAT gives admissions teams one common measure. It is run by The Enrollment Management Association (EMA).</p>
<p>It is not the SAT. The SAT is the College Board's test for university admission; the SSAT is for entry to secondary school.</p>

<h2>Which level should my child take?</h2>
<table class="day"><thead><tr><th>Level</th><th>Taken in</th><th>Applying to</th><th>Formats</th></tr></thead><tbody>
<tr><td>Elementary 3</td><td>Grade 3</td><td>Grade 4</td><td>Paper only</td></tr>
<tr><td>Elementary 4</td><td>Grade 4</td><td>Grade 5</td><td>Paper only</td></tr>
<tr><td>Middle</td><td>Grades 5–7</td><td>Grades 6–8</td><td>Computer or paper</td></tr>
<tr><td>Upper</td><td>Grades 8–11</td><td>Grades 9–12</td><td>Computer or paper</td></tr>
</tbody></table>
<p>Everyone at one level sits the same paper, so an 8th grader and an 11th grader see the same Upper Level questions. Scores are only compared within a grade, which is why the percentile matters more than the raw count. It also means some questions are written to separate the strongest older students. Skipping a few of those is normal.</p>

<h2>What is on the test?</h2>
<p>Three scored sections (Verbal, Reading, Quantitative), an unscored writing sample that is sent to schools, and an unscored experimental section that EMA uses to try out new questions. The full timetable is in <a href="../upper-level-ssat-test-day/">Upper Level SSAT test day</a>, and what each section asks is in <a href="../ssat-sections-explained/">What each SSAT section tests</a>.</p>

<h2>How much does the score matter?</h2>
<p>It is one part of an application, next to the school transcript, interview, recommendations and the family's essays. Still, at very competitive schools a low score can hold an application back, so it is worth preparing. Scoring is explained in <a href="../how-the-ssat-is-scored/">How the SSAT is scored</a>.</p>

<h2>Where to go next</h2>
<ul>
<li>Choosing a format and a date: <a href="../ssat-prometric-home-or-paper/">Prometric, at home or paper</a></li>
<li>Making a plan: <a href="../how-to-study-for-the-ssat/">How to study for the SSAT</a></li>
<li>Trying it: <a href="../../free-ssat-practice-test/">8 free full-length Upper Level practice tests</a></li>
</ul>`,
  faq: [
    ['Is the SSAT the same as the SAT?', 'No. The SSAT is for admission to private and boarding secondary schools (grades 4 to 12). The SAT is the College Board test for university admission.'],
    ['What grades take the Upper Level SSAT?', 'Students in grades 8 to 11 who are applying for grades 9 to 12.'],
    ['Is the SSAT hard?', 'It is designed to be challenging because everyone at a level sits the same test. Younger students will meet questions on topics they have not been taught yet; their score is compared only with students in their own grade.'],
    ['Who runs the SSAT?', 'The Enrollment Management Association (EMA). Registration, dates and fees are on ssat.org.']
  ],
  related: ['upper-level-ssat-test-day', 'ssat-sections-explained', 'how-the-ssat-is-scored']
},
{
  slug: 'upper-level-ssat-test-day', cat: 'test', date: D,
  title: 'Upper Level SSAT test day: sections, timing and breaks',
  seo: 'Upper Level SSAT Test Day: Sections, Timing, Breaks and What to Bring',
  desc: 'The Upper Level SSAT runs 3 h 5 min: 167 questions in six sections with two breaks. The exact order and timing, what to bring and what to leave at home.',
  keys: [
    'Upper Level: 167 questions in 3 hours 5 minutes, plus a 5-minute and a 10-minute break.',
    'Order: writing sample, Quantitative 1, Reading, break, Verbal, Quantitative 2, experimental.',
    'No calculators or phones. Bring a snack and water in a clear bag, plus what your format needs.'
  ],
  body: `
<h2>What is the order of sections?</h2>
<p>The Middle Level follows the same layout.</p>
<table class="day"><thead><tr><th>Section</th><th>Questions</th><th>Time</th></tr></thead><tbody>
<tr><td>Writing sample</td><td>1 of 2 prompts</td><td>25 min</td></tr>
<tr><td><i>Break</i></td><td></td><td>5 min</td></tr>
<tr><td>Quantitative 1</td><td>25</td><td>30 min</td></tr>
<tr><td>Reading</td><td>40</td><td>40 min</td></tr>
<tr><td><i>Break</i></td><td></td><td>10 min</td></tr>
<tr><td>Verbal</td><td>60</td><td>30 min</td></tr>
<tr><td>Quantitative 2</td><td>25</td><td>30 min</td></tr>
<tr><td>Experimental (not scored)</td><td>16</td><td>15 min</td></tr>
<tr><th>Total</th><th>167</th><th>3 h 5 min</th></tr>
</tbody></table>
<p>Look at the pace this asks for. Verbal is 60 questions in 30 minutes, so 30 seconds each. Reading allows about a minute per question, but that includes reading eight passages. Maths gives just over a minute per question. Practising with a timer is the only way to get used to these speeds.</p>

<h2>What about the Elementary Level?</h2>
<p>Elementary is shorter: Quantitative (30 questions, 30 min), Verbal (30, 20 min), a 15-minute break, Reading (28, 30 min), a picture-prompt writing sample (15 min) and an experimental section (15–17 questions, 15 min). 89 questions in 2 hours 5 minutes, on paper only.</p>

<h2>What should I bring?</h2>
<ul>
<li><b>Every format:</b> a snack and water in a clear bag with your name on it. You can only reach them during breaks.</li>
<li><b>Paper test:</b> your admission ticket and four sharpened #2 pencils with erasers.</li>
<li><b>Prometric test centre:</b> your confirmation email.</li>
<li><b>At home:</b> one pencil and two sheets of blank scratch paper.</li>
</ul>
<p>Leave calculators, phones, notes and backpacks at home. Test centres provide scratch materials, and on paper you work in the test booklet.</p>

<h2>What should I do the day before?</h2>
<p>Don't cram. Sleep well the whole week, not only the night before. Eat breakfast and arrive at least 30 minutes early. If you are testing at home, set up the room and check your computer and internet connection the day before.</p>

<h2>How do I build stamina for a three-hour test?</h2>
<p>Sit at least one complete practice test with the breaks, in the format you will use. Every practice test on SSAT Genius runs the sections in this order with the breaks enforced, so you feel the length before test day.</p>`,
  faq: [
    ['How long is the Upper Level SSAT?', '3 hours 5 minutes of testing plus two breaks (5 and 10 minutes), so plan for about three and a half hours.'],
    ['How many questions are on the Upper Level SSAT?', '167: one writing sample, 25 + 25 quantitative, 40 reading, 60 verbal and 16 unscored experimental questions.'],
    ['Can I use a calculator on the SSAT?', 'No. Calculators are not allowed on any section.'],
    ['Is the experimental section scored?', 'No. It is used to test new questions, but you will not know which questions are which, so treat it seriously.']
  ],
  related: ['ssat-sections-explained', 'ssat-prometric-home-or-paper', 'how-to-study-for-the-ssat']
},
{
  slug: 'ssat-sections-explained', cat: 'test', date: D,
  title: 'What each SSAT section tests',
  seo: 'SSAT Sections Explained: Verbal, Reading, Quantitative and Writing',
  desc: 'What the SSAT Verbal, Reading, Quantitative and Writing sections ask, with the question types in each, the timing and what schools look for in the essay.',
  keys: [
    'Verbal: 60 questions in 30 minutes, the first half synonyms and the second half analogies.',
    'Reading: about 8 passages, around 5 questions each, across six question types.',
    'Quantitative: two sections of 25 questions, no calculator, including topics not yet taught.'
  ],
  body: `
<h2>Verbal: synonyms and analogies</h2>
<p>60 questions in 30 minutes. The first half are synonyms: pick the word closest in meaning to the word in capitals. The second half are analogies in two forms: "A is to B as…" with five pairs to choose from, or "A is to B as C is to…" with five single words. Techniques for each: <a href="../ssat-synonyms-techniques/">synonyms</a> and <a href="../ssat-analogies-guide/">analogies</a>.</p>

<h2>Reading: eight passages</h2>
<p>40 questions in 40 minutes. Expect around 8 passages, each with roughly 5 questions, drawn from fiction, humanities, science and social studies. The question types are:</p>
<ul>
<li>Main idea</li><li>Supporting detail</li><li>Inference</li><li>Vocabulary in context</li><li>Tone, style and figurative language</li><li>Organisation and logic</li>
</ul>
<p>How to answer each type: <a href="../ssat-reading-section/">SSAT reading section</a>.</p>

<h2>Quantitative: two maths sections</h2>
<p>25 questions in 30 minutes, twice. No calculator. Topics are numbers and operations, algebra, geometry, measurement, data analysis and probability, and problem solving. Because one test covers grades 8 to 11, younger students will see some topics they haven't been taught, and everyone will see some they haven't used in years. Techniques: <a href="../ssat-math-without-a-calculator/">SSAT maths without a calculator</a>.</p>

<h2>Writing sample: not scored, but read</h2>
<p>25 minutes, one of two prompts: a personal one (for example "Who do you admire, and why?") or a general one (for example "Should students have to learn a second language?"). Middle Level offers a creative story prompt instead of the general one. The essay is not scored, but a copy goes to every school that receives your scores. Schools look at topic choice, structure, examples and details, and spelling, punctuation and grammar. Some compare it with the application essays, so those should be the student's own work. More in <a href="../ssat-essay-writing-sample/">the SSAT writing sample</a>.</p>

<h2>Experimental: not scored</h2>
<p>16 questions in 15 minutes at the end. EMA uses them to try out new questions. You won't know which questions are experimental, so give them full effort.</p>`,
  faq: [
    ['How many sections does the SSAT have?', 'Six on the Upper and Middle Levels: writing sample, two quantitative sections, reading, verbal and an experimental section. Three are scored: Verbal, Reading and Quantitative (the two maths sections together).'],
    ['Is the SSAT essay scored?', 'No, but it is sent to every school that receives your scores, and schools read it.'],
    ['What maths is on the Upper Level SSAT?', 'Numbers and operations, algebra, geometry, measurement, data analysis and probability, and problem solving, without a calculator.'],
    ['How many reading passages are on the SSAT?', 'About 8 on the Middle and Upper Levels, with around 5 questions each.']
  ],
  related: ['ssat-synonyms-techniques', 'ssat-reading-section', 'ssat-math-without-a-calculator']
},
{
  slug: 'how-the-ssat-is-scored', cat: 'scores', date: D,
  title: 'How the SSAT is scored: raw scores, scaled scores and percentiles',
  seo: 'How the SSAT Is Scored: Raw, Scaled Scores and Percentiles Explained',
  desc: 'SSAT scoring: +1 for right, −¼ for wrong, 0 for blank. How raw scores become scaled scores (500–800 per Upper Level section) and why the grade percentile matters most.',
  keys: [
    'Middle and Upper Level: +1 per right answer, −¼ per wrong answer, 0 for a blank. Elementary has no penalty.',
    'Upper Level scaled scores run 500–800 per section and 1500–2400 in total.',
    'The grade percentile is the number schools focus on. It compares you only with students in your grade.'
  ],
  body: `
<h2>How is the raw score worked out?</h2>
<p>Each right answer earns 1 point. On the Middle and Upper Levels each wrong answer loses a quarter of a point, and a blank scores 0. The Elementary Level has no penalty for wrong answers.</p>
<div class="ex"><b>Example.</b> On the 60-question Verbal section you get 40 right, 12 wrong and leave 8 blank. Raw score = 40 − 12 × ¼ = 37.</div>
<p>Should you guess, given the penalty? Usually yes, once you can rule out a choice. The maths is in <a href="../should-you-guess-on-the-ssat/">Should you guess on the SSAT?</a></p>

<h2>What is a scaled score?</h2>
<p>Each raw score is converted to a scaled score. The conversion evens out differences between harder and easier versions of the test, so a lower raw score on a hard form can equal a higher raw score on an easy one. Verbal, Reading and Quantitative each get a scaled score, and the three add up to the total.</p>
<table class="day"><thead><tr><th>Level</th><th>Each section</th><th>Total</th></tr></thead><tbody>
<tr><td>Elementary</td><td>300–600</td><td>900–1800</td></tr>
<tr><td>Middle</td><td>440–710</td><td>1320–2130</td></tr>
<tr><td>Upper</td><td>500–800</td><td>1500–2400</td></tr>
</tbody></table>

<h2>Why does the percentile matter most?</h2>
<p>The scaled score doesn't account for grade: 11th graders taking the Upper Level will usually score higher than 9th graders. The percentile does. It compares you only with students in your grade. A 60th percentile means you scored higher than 60% of them. The report also shows a percentile by grade and gender, which schools rarely use.</p>

<h2>Why does my score look low?</h2>
<p>Two reasons. First, the number right isn't a good guide: on a hard form, half right can be an excellent result. Second, SSAT takers are a strong group, so the 50th percentile is the middle of a talented pool, not an average student.</p>

<h2>What else is on the report?</h2>
<p>Each section is broken down by question type, with how many you got right, wrong or left blank. That breakdown is the most useful part for studying, because it shows exactly what to practise next. See <a href="../how-to-study-for-the-ssat/">How to study for the SSAT</a>.</p>

<h2>Can I choose which scores schools see?</h2>
<p>You can see your scores before sending them, and choose where they go. There is no superscoring across dates: a school sees the whole report for each test you send. So don't list schools when you register. Wait until you have your scores.</p>`,
  faq: [
    ['What is a good SSAT score?', 'It depends on the schools you apply to. Look at the grade percentile rather than the scaled score, and compare it with what your target schools say about their admitted students.'],
    ['Is there a penalty for wrong answers on the SSAT?', 'On the Middle and Upper Levels, yes: a wrong answer loses a quarter point. Blank answers score 0. The Elementary Level has no penalty.'],
    ['What is the highest SSAT score?', 'On the Upper Level, 800 per section and 2400 in total. On the Middle Level, 710 per section and 2130 in total.'],
    ['Does the SSAT superscore?', 'No. Schools see the complete report for each test date you send, though you can choose which reports to send.']
  ],
  related: ['should-you-guess-on-the-ssat', 'ssat-prometric-home-or-paper', 'how-to-study-for-the-ssat']
},
{
  slug: 'should-you-guess-on-the-ssat', cat: 'scores', date: D,
  title: 'Should you guess on the SSAT? The quarter-point penalty, worked out',
  seo: 'Should You Guess on the SSAT? The Wrong-Answer Penalty Explained',
  desc: 'With five choices and a quarter-point penalty, random guessing breaks even on the SSAT. Rule out one choice and guessing pays. The maths, with examples.',
  keys: [
    'A random guess on a five-choice question breaks even on average: the −¼ penalty cancels the 1-in-5 chance.',
    'Rule out one choice and guessing gains points on average. Rule out two and the odds become 1 in 3.',
    'Blind guessing on questions you haven\'t read gains nothing on average, so use leftover time on questions you can narrow down.'
  ],
  body: `
<h2>Why does random guessing break even?</h2>
<p>Every SSAT question has five choices. Guess on five questions at random and on average you get one right (+1) and four wrong (4 × −¼ = −1). Net: 0. The penalty is designed to cancel out pure luck, not to punish good guesses.</p>

<h2>What happens when you eliminate a choice?</h2>
<table class="day"><thead><tr><th>Choices left</th><th>Chance of being right</th><th>Average points per guess</th></tr></thead><tbody>
<tr><td>5</td><td>1 in 5</td><td>0</td></tr>
<tr><td>4</td><td>1 in 4</td><td>+0.06</td></tr>
<tr><td>3</td><td>1 in 3</td><td>+0.17</td></tr>
<tr><td>2</td><td>1 in 2</td><td>+0.38</td></tr>
</tbody></table>
<p>Average points = chance right × 1 − chance wrong × ¼. With three choices left: ⅓ − ⅔ × ¼ = 0.17.</p>
<div class="ex"><b>Example.</b> You narrow ten verbal questions down to two choices each and guess. On average you get five right (+5) and five wrong (−1.25): a gain of 3.75 raw points over leaving them blank.</div>

<h2>So what is the rule?</h2>
<p>If you can rule out at least one answer, guess. If you have no idea at all, a blank and a guess are worth the same on average, so leave it blank and spend the time on a question you can narrow down.</p>

<h2>How do I eliminate quickly?</h2>
<ul>
<li><b>Verbal:</b> decide whether the word feels positive, negative or neutral, and cross out choices with the wrong charge. See <a href="../ssat-synonyms-techniques/">synonym techniques</a>.</li>
<li><b>Maths:</b> estimate first. If the answer must be less than 6, cross out everything above 6. See <a href="../ssat-math-without-a-calculator/">maths techniques</a>.</li>
<li><b>Reading:</b> cross out any choice with a word the passage doesn't support, and be wary of extremes like always and never. See <a href="../ssat-reading-section/">reading techniques</a>.</li>
</ul>

<h2>Does this apply to the Elementary Level?</h2>
<p>No. The Elementary Level has no wrong-answer penalty, so students should answer every question.</p>`,
  faq: [
    ['Should I leave questions blank on the SSAT?', 'Only when you can\'t rule out any choice. If you can eliminate even one, guessing gains points on average.'],
    ['How much do you lose for a wrong answer on the SSAT?', 'A quarter of a point on the Middle and Upper Levels. Nothing on the Elementary Level.'],
    ['Does guessing hurt your SSAT score?', 'Random guessing neither helps nor hurts on average. Guessing after eliminating at least one choice helps.']
  ],
  related: ['how-the-ssat-is-scored', 'ssat-synonyms-techniques', 'ssat-math-without-a-calculator']
},
{
  slug: 'ssat-prometric-home-or-paper', cat: 'registering', date: D,
  title: 'Prometric, at home or paper: choosing how to take the SSAT',
  seo: 'SSAT at Prometric, at Home or on Paper: How to Choose and When to Register',
  desc: 'The three ways to take the SSAT compared: Prometric test centre, at home with an online proctor, and paper. How to choose, when to register and when to send scores.',
  keys: [
    'Middle and Upper Level students can test at a Prometric centre, at home with an online proctor, or on paper.',
    'Plan to test twice, 3–4 weeks apart, with the first sitting at least a month before your last usable date.',
    'Don\'t list schools when you register. See your scores first, then send them.'
  ],
  body: `
<h2>What are the three formats?</h2>
<table class="day"><thead><tr><th></th><th>Prometric centre</th><th>At home</th><th>Paper</th></tr></thead><tbody>
<tr><td>Where</td><td>A test centre, alongside adults sitting other exams</td><td>Your own computer, with an online proctor</td><td>A school or test centre, with students your age</td></tr>
<tr><td>Answers</td><td>Clicked on screen</td><td>Clicked on screen</td><td>Bubbled on an answer sheet</td></tr>
<tr><td>Essay</td><td>Typed</td><td>Typed</td><td>Handwritten</td></tr>
<tr><td>Scores</td><td>Usually within a few business days</td><td>Usually within a few business days</td><td>About two weeks</td></tr>
</tbody></table>
<p>The Elementary Level is paper only. The at-home format needs a quiet room and a steady internet connection, and it can usually be taken more times in a season than the other formats. Retake limits, dates and fees change each season, so check <a href="https://www.ssat.org">ssat.org</a> before you register.</p>

<h2>Which format is best?</h2>
<p>None is easier. Match the format to the student. A slow typist may do better on paper, where the essay is handwritten. A student who makes bubbling slips or has messy handwriting may do better on a computer. If you aren't sure, sit one practice test each way. For the computer formats, see <a href="../../prometric-ssat-practice/">Prometric SSAT practice</a>.</p>

<h2>When should I register?</h2>
<p>Plan to test twice, 3–4 weeks apart. It takes the pressure off one date, and if the first test goes well you don't need the second. Find the last test date that meets your schools' deadlines, then book your first sitting at least a month before it. Later dates have one more advantage: more maths will have been covered in class.</p>

<h2>When should I send scores?</h2>
<p>When you register you can list schools to receive scores. Leave it blank. You can see your scores first and then choose where to send them. Schools see the full report for every date you send; there is no superscoring.</p>

<h2>Are there fee waivers?</h2>
<p>Yes, from the schools you are applying to, not from the SSAT directly. Ask their admissions offices.</p>

<h2>What about extra time?</h2>
<p>Accommodations have their own process and must be approved before you register. See <a href="../ssat-accommodations/">SSAT accommodations</a>.</p>`,
  faq: [
    ['What is the Prometric SSAT?', 'The computer-based SSAT taken at a Prometric test centre. The questions and scoring match the paper test; you answer on screen and type the essay.'],
    ['Is the SSAT at home easier?', 'No. The content and scoring are the same. It suits students who test better in a familiar room and have a quiet space and reliable internet.'],
    ['How many times can you take the SSAT?', 'Limits depend on the format and change each season. Check ssat.org for current rules.'],
    ['How long do SSAT scores take?', 'Computer-based scores usually arrive within a few business days; paper scores within about two weeks.']
  ],
  related: ['ssat-accommodations', 'how-the-ssat-is-scored', 'upper-level-ssat-test-day']
},
{
  slug: 'ssat-accommodations', cat: 'registering', date: D,
  title: 'SSAT accommodations: who qualifies and how to apply',
  seo: 'SSAT Accommodations: Extra Time, Eligibility and How to Apply',
  desc: 'Who qualifies for SSAT accommodations such as 50% extra time, what is available, how long approval takes, and whether schools can see it.',
  keys: [
    'You need a documented learning difference or disability and current accommodations at your school.',
    'The most common accommodation is 50% extra time on each section.',
    'Approval can take up to two weeks and must come before you register. Schools never see it on the report.'
  ],
  body: `
<h2>Who is eligible?</h2>
<p>Students with a documented learning difference or disability who already receive accommodations at school for that need.</p>

<h2>What accommodations are available?</h2>
<ul>
<li>50% extra time on each section (the most common)</li>
<li>Permission to mark answers in the test booklet</li>
<li>Large-print booklet and materials</li>
<li>A laptop with a spelling aid for the writing sample</li>
<li>A small-group room</li>
<li>A reader or scribe, provided by the family</li>
</ul>

<h2>How do I apply, and when?</h2>
<p>Apply through ssat.org with your documentation. Processing can take up to two weeks, and the request must be approved before you can register for a date with accommodations. Test sites that offer accommodations often fill up before the registration deadline, so send the documents as early as you can.</p>

<h2>Will schools know?</h2>
<p>No. Accommodations do not appear on the score report that schools receive.</p>

<h2>How should I practise with extra time?</h2>
<p>Practise with the same timing you will get. With 50% extra time, the 30-minute Verbal section becomes 45 minutes, so a practice routine built around 30 seconds a question no longer fits. Rehearse your own pace.</p>`,
  faq: [
    ['Can you get extra time on the SSAT?', 'Yes, if you have a documented learning difference or disability and currently receive accommodations at school. The usual amount is 50% extra time.'],
    ['Do schools see SSAT accommodations?', 'No. They are not shown on the score report sent to schools.'],
    ['How long does SSAT accommodation approval take?', 'Up to two weeks, and it must be approved before you register.']
  ],
  related: ['ssat-prometric-home-or-paper', 'upper-level-ssat-test-day', 'how-to-study-for-the-ssat']
},
{
  slug: 'how-to-study-for-the-ssat', cat: 'study', date: D,
  title: 'How to study for the SSAT: a four-step loop',
  seo: 'How to Study for the SSAT: A Four-Step Plan That Works',
  desc: 'A simple SSAT study plan: sit a full practice test, find weak spots in the report, review every miss, practise the gaps, then test again. Timelines and examples.',
  keys: [
    'Start with a timed full-length test. It shows the format, your timing and your weak spots.',
    'Use section percentiles, then topic breakdowns, to decide what to study first.',
    'Review every miss until you know why the right answer is right and why yours was wrong.'
  ],
  body: `
<h2>Step 1: Sit a full practice test</h2>
<p>A timed diagnostic shows the question types, the difficulty, the pace and the scoring before you do anything else. Take it as early as you can. It is never too late to start: even a week of learning the format can lift a score.</p>

<h2>Step 2: Find your weak spots</h2>
<p>Start with section percentiles. Suppose your report shows:</p>
<div class="ex">Verbal 88th · Reading 46th · Quantitative 15th</div>
<p>Maths comes first, then reading. Next, drill into topics. If the quantitative breakdown shows algebra 2 of 9, data and probability 2 of 4, geometry 4 of 5, then algebra is the priority. Finally, check timing: did you run out of time, or rush and make careless errors?</p>

<h2>Step 3: Review every miss</h2>
<p>This is where the learning happens. For each wrong or skipped question, make sure you could answer it if you saw it again: know why the right answer is right and why the one you chose is wrong.</p>
<ul>
<li><b>Verbal:</b> add every unknown word to your list, including words from the wrong choices.</li>
<li><b>Maths:</b> name the skill each miss tested. Review topics you've seen before first, then learn the new ones.</li>
<li><b>Reading:</b> find the line that proves each right answer, and what in the passage rules out each wrong one.</li>
</ul>

<h2>Step 4: Practise the gaps, then test again</h2>
<p>Targeted practice on the question types you miss works better than sitting section after section. Then take the next full test to measure progress, and repeat the loop.</p>

<h2>How long should I study?</h2>
<p>Six months is ideal because there is time to learn without rushing, but start whenever you can. Consistency beats volume: one hour every week works better than four hours once a month. Stop a session when you stop taking things in.</p>

<h2>Should I practise on paper or on screen?</h2>
<p>Both, weighted to your test format. On paper, practise bubbling an answer sheet so a bubbling slip happens in practice, not on the day. On a computer, practise reading from a screen for three hours. Online practice also gives timing feedback for either format.</p>

<h2>How SSAT Genius fits the loop</h2>
<p>Each of the <a href="../../free-ssat-practice-test/">8 free practice tests</a> ends with a report: estimated percentiles by section, every wrong answer, and where your time went. Missed words go to a weak pile for the <a href="../ssat-synonyms-techniques/">vocabulary practice</a>, and single sections let you practise one gap at a time.</p>`,
  faq: [
    ['How long does it take to prepare for the SSAT?', 'Six months is ideal, but any amount helps. Even a week spent learning the format and timing can raise a score.'],
    ['How many practice tests should I take before the SSAT?', 'Enough to run the loop several times: a diagnostic first, then a full test after each round of targeted practice. Sit at least one with the breaks, in your test format.'],
    ['How many hours a week should I study for the SSAT?', 'Consistency matters more than hours. One focused hour every week beats four hours once a month; add 10–15 minutes of vocabulary a day if you have more than two weeks.']
  ],
  related: ['how-the-ssat-is-scored', 'ssat-synonyms-techniques', 'ssat-math-without-a-calculator']
},
{
  slug: 'ssat-synonyms-techniques', cat: 'verbal', date: D,
  title: 'SSAT synonyms: five techniques for words you don\'t know',
  seo: 'SSAT Synonyms: 5 Techniques for Unknown Words (with Examples)',
  desc: 'How to answer SSAT synonym questions, even with words you don\'t know: break words apart, feel the charge, predict first, eliminate, and build vocabulary daily.',
  keys: [
    'Synonyms are the first 30 of the 60 Verbal questions, at about 30 seconds each.',
    'Unknown word? Use roots, the word\'s positive or negative charge, and a sentence you\'ve heard it in.',
    'Study 10–15 minutes of words a day. Short daily sessions build vocabulary best.'
  ],
  body: `
<h2>1. Break unknown words apart</h2>
<p>Roots carry the core meaning; prefixes and suffixes adjust it. Look for a piece you recognise from another word.</p>
<div class="ex"><b>BENEVOLENT</b>: "bene" as in <i>benefit</i>, something good → <b>kind</b>.</div>
<div class="ex"><b>INCREDULOUS</b>: "in" (not) + "cred" as in <i>credible</i>, believable → <b>disbelieving</b>.</div>

<h2>2. Feel the charge</h2>
<p>Even if you can't define a word, you can often tell whether it's positive, negative or neutral. The answer must have the same charge, so cross out the rest.</p>
<div class="ex"><b>MALICIOUS</b> feels negative → rule out <i>cheerful</i> and <i>generous</i> straight away.</div>

<h2>3. Predict before you look</h2>
<p>Cover the choices and think of your own word, or a phrase you've heard the word in. Then pick the closest choice. This protects you from look-alike traps.</p>
<div class="ex"><b>DORMANT</b>: "a dormant volcano" → sleeping → <b>inactive</b>.</div>

<h2>4. Eliminate, then guess</h2>
<p>Each choice you rule out improves the odds. With one choice gone, a guess gains points on average despite the quarter-point penalty. See <a href="../should-you-guess-on-the-ssat/">Should you guess on the SSAT?</a></p>

<h2>5. Build vocabulary every day</h2>
<p>If you have more than two weeks, vocabulary study pays off. Do 10–15 minutes a day; short, regular sessions work better than long ones. Try different methods and keep the ones that stick:</p>
<ul>
<li>Flashcards</li>
<li>Writing your own sentence with each word</li>
<li>Saying words aloud and using them in conversation</li>
<li>Quick sketches for words that are easy to picture</li>
</ul>
<p>Add every word you miss in practice, including words from the wrong choices.</p>

<h2>Practise with SSAT Genius</h2>
<p>SSAT Genius has 480 synonym and analogy questions across its eight tests, and 2,335 vocabulary words in small groups by meaning. Focus mode shows one large flashcard at a time. Test mode asks multiple choice first, then has you type the word, and brings missed words back until you know them.</p>`,
  faq: [
    ['How many synonym questions are on the SSAT?', 'The first half of the 60-question Verbal section, so about 30, on the Middle and Upper Levels.'],
    ['How do you study vocabulary for the SSAT?', '10–15 minutes a day with flashcards, your own sentences and saying words aloud. Add every word you miss in practice, including words from the wrong answer choices.'],
    ['What if I don\'t know the word on an SSAT synonym question?', 'Look for a familiar root, decide whether the word feels positive or negative, think of a phrase you\'ve heard it in, and eliminate choices before guessing.']
  ],
  related: ['ssat-analogies-guide', 'should-you-guess-on-the-ssat', 'how-to-study-for-the-ssat']
},
{
  slug: 'ssat-analogies-guide', cat: 'verbal', date: D,
  title: 'SSAT analogies: bridge sentences and the 8 relationships',
  seo: 'SSAT Analogies: Bridge Sentences and the 8 Relationship Types',
  desc: 'How to solve SSAT analogy questions: build a bridge sentence, check order and parts of speech, and learn the eight relationships that come up most, with examples.',
  keys: [
    'Analogies are the second half of the Verbal section, in two forms: pair to pair, or A : B as C : ?',
    'Link the first pair in a short sentence, then test every choice in that sentence.',
    'Order and parts of speech must match: puppy : dog is not dog : puppy.'
  ],
  body: `
<h2>What do SSAT analogy questions look like?</h2>
<p>Two forms. "A is to B as…" with five word pairs to choose from, or "A is to B as C is to…" with five single words. Either way, you are matching a relationship, not a topic.</p>

<h2>Build a bridge sentence</h2>
<p>Describe how the first two words are linked in one short, specific sentence. Then put each choice into the same sentence. Only one should still make sense.</p>
<div class="ex"><b>Petal : flower</b> → "A petal is part of a flower." Test the choices: key : keyboard → "a key is part of a keyboard" ✓. Fish : river ✗.</div>
<p>If two choices fit, make the sentence more specific. "Part of" might become "one of many identical parts of".</p>

<h2>Check order and parts of speech</h2>
<p>Puppy : dog (young to adult) is not dog : puppy. If the first pair is noun : adjective, the answer must be noun : adjective too. Any choice with the wrong order or wrong word types can be eliminated.</p>

<h2>Learn the eight common relationships</h2>
<table class="day"><thead><tr><th>Relationship</th><th>Example</th></tr></thead><tbody>
<tr><td>Same meaning</td><td>brave : bold</td></tr>
<tr><td>Opposite</td><td>generous : stingy</td></tr>
<tr><td>Part to whole</td><td>page : book</td></tr>
<tr><td>Cause and effect</td><td>drought : famine</td></tr>
<tr><td>Degree</td><td>warm : scorching</td></tr>
<tr><td>Type of</td><td>oak : tree</td></tr>
<tr><td>Characteristic</td><td>ice : cold</td></tr>
<tr><td>Purpose</td><td>ladder : climb</td></tr>
</tbody></table>
<p>Naming the relationship first makes the bridge sentence quicker to write.</p>

<h2>Use the charge</h2>
<p>As with synonyms, notice whether the words are positive or negative. If the first pair goes from neutral to negative, the right answer usually does too.</p>`,
  faq: [
    ['How many analogy questions are on the SSAT?', 'The second half of the 60-question Verbal section, so about 30, on the Middle and Upper Levels.'],
    ['What is a bridge sentence?', 'A short sentence that states how the first two words are related, such as "a petal is part of a flower". You then test each answer choice in the same sentence.'],
    ['What types of analogies are on the SSAT?', 'Common ones are same meaning, opposite, part to whole, cause and effect, degree, type of, characteristic and purpose.']
  ],
  related: ['ssat-synonyms-techniques', 'ssat-sections-explained', 'should-you-guess-on-the-ssat']
},
{
  slug: 'ssat-reading-section', cat: 'reading', date: D,
  title: 'SSAT reading section: question types and how to answer them',
  seo: 'SSAT Reading Section: Passage Types, Question Types and Strategies',
  desc: 'The SSAT reading section has about 8 passages and 40 questions in 40 minutes. The six question types and a technique for each, from main idea to tone.',
  keys: [
    '40 questions in 40 minutes, from about 8 passages: fiction, humanities, science and social studies.',
    'Every answer is supported by the passage. If any word of a choice isn\'t, it\'s wrong.',
    'Predict an answer before reading the choices, and be wary of extremes like always and never.'
  ],
  body: `
<h2>What is in the reading section?</h2>
<p>Around 8 passages with about 5 questions each, from fiction, humanities, science and social studies. That is one minute per question including the reading, so you can't reread whole passages.</p>

<h2>The rule that answers most questions</h2>
<p>Treat every question as a hunt for the line that proves the answer. The right choice is supported by the text; you don't need outside knowledge. If any part of a choice isn't supported, cross it out.</p>

<h2>Technique for each question type</h2>
<h3>Main idea</h3>
<p>After reading, say the main point to yourself in one sentence. Torn between two choices? Pick the one that more of the passage is about, not one detail.</p>
<h3>Supporting detail</h3>
<p>Go back to the passage and find the line. Don't answer from memory.</p>
<h3>Inference</h3>
<p>The answer is not stated directly but must follow from what is. Choose the smallest step from the text, not a dramatic leap.</p>
<h3>Vocabulary in context</h3>
<p>Cover the word, reread the sentence, and put in your own word. Pick the closest choice and plug it back in to check. The common meaning of the word is often a trap.</p>
<h3>Tone, style and figurative language</h3>
<p>Ask: positive, negative or neutral? Follow the adjectives. Neutral passages tend to be "informative". Words like should, must and ought to signal a persuasive passage.</p>
<h3>Organisation and logic</h3>
<p>Ask why the author included a paragraph or sentence: to introduce, give an example, contrast, or conclude.</p>

<h2>Avoid extremes</h2>
<p>SSAT passages are moderate. Choices with always, never, only or best are usually wrong unless the passage says exactly that.</p>

<h2>How to practise</h2>
<p>When you review, find the line number that supports each right answer and what rules out each wrong one. Doing this for every missed question trains you to look for evidence on test day.</p>`,
  faq: [
    ['How many passages are in the SSAT reading section?', 'About 8 on the Middle and Upper Levels, with around 5 questions each. The Elementary Level has 7 passages with 4 questions each.'],
    ['How long is the SSAT reading section?', '40 minutes for 40 questions on the Upper Level.'],
    ['What types of questions are on SSAT reading?', 'Main idea, supporting detail, inference, vocabulary in context, tone, style and figurative language, and organisation and logic.']
  ],
  related: ['ssat-sections-explained', 'ssat-synonyms-techniques', 'how-to-study-for-the-ssat']
},
{
  slug: 'ssat-math-without-a-calculator', cat: 'maths', date: D,
  title: 'SSAT maths without a calculator: four techniques',
  seo: 'SSAT Math (Quantitative) Tips: 4 Techniques Without a Calculator',
  desc: 'Four techniques for the SSAT quantitative sections: read carefully, work backwards from the answers, estimate first and pick easy numbers. With worked examples.',
  keys: [
    'Two quantitative sections, 25 questions in 30 minutes each, with no calculator.',
    'Most lost points come from misreading. Underline numbers and words like not, twice and less than.',
    'When algebra is slow, plug in the answer choices or friendly numbers instead.'
  ],
  body: `
<h2>What maths is on the SSAT?</h2>
<p>Numbers and operations, algebra, geometry, measurement, data analysis and probability, and problem solving. No calculator is allowed. Expect a few topics you haven't been taught yet, and some you haven't used in years.</p>

<h2>1. Read slowly and underline</h2>
<p>Misreading is the most common way to lose a point. Underline the numbers and the words that change the meaning: twice, less than, product, and especially not. Before choosing, check you answered what was asked, not a step on the way.</p>

<h2>2. Work backwards from the answers</h2>
<p>The answer is one of the five on screen. Plug in the choices, starting with the middle one (C). If it's too big or too small, you know which way to go.</p>
<div class="ex"><b>15 vehicles, 36 wheels, only bikes and trikes. How many trikes?</b> Try C = 6: 9 bikes × 2 + 6 trikes × 3 = 18 + 18 = 36. Done, without setting up an equation.</div>

<h2>3. Estimate first</h2>
<p>Before solving, ask: positive or negative? Whole number or fraction? Bigger or smaller than the numbers given? Words like "about" or "approximately" invite estimation. Then cross out choices that can't be right.</p>
<div class="ex"><b>¾ of a job takes 6 hours. How long does the rest take?</b> The rest is ¼, a third as much work, so it must take less than 6 hours. Cross out anything 6 or more. (It is 2 hours.)</div>

<h2>4. Pick easy numbers</h2>
<p>For percent changes, ratios or variables, swap in friendly values and test the choices. For percentages, start from 100, and use 10% (move the decimal one place) as an anchor.</p>
<div class="ex"><b>A price rises 20% then falls 20%. Net change?</b> 100 → 120 → 96. A 4% drop, not 0%.</div>

<h2>Flag and move on</h2>
<p>Every question is worth one point. If you don't see how to start within a few seconds, flag it, do the ones you can, and come back. Three easy points beat one hard one.</p>

<h2>How to practise</h2>
<p>When you review, name the skill each missed question tested. Rebuild topics you've seen before first, then learn new ones. Do your working on scratch paper in practice, as you'll have to on test day.</p>`,
  faq: [
    ['Can you use a calculator on the SSAT?', 'No. Calculators are not allowed on either quantitative section.'],
    ['What math is on the Upper Level SSAT?', 'Numbers and operations, algebra, geometry, measurement, data analysis and probability, and problem solving.'],
    ['How many math questions are on the SSAT?', '50 on the Upper and Middle Levels: two sections of 25 questions, 30 minutes each.']
  ],
  related: ['should-you-guess-on-the-ssat', 'ssat-sections-explained', 'how-to-study-for-the-ssat']
},
{
  slug: 'ssat-essay-writing-sample', cat: 'essay', date: D,
  title: 'The SSAT writing sample: plan, write and revise in 25 minutes',
  seo: 'SSAT Essay (Writing Sample): Prompts, Structure and a 25-Minute Plan',
  desc: 'The SSAT writing sample isn\'t scored but every school reads it. How to choose a prompt, structure the essay, use your 25 minutes and what schools look for.',
  keys: [
    '25 minutes, one of two prompts: personal or general (a creative story on the Middle Level).',
    'Not scored, but sent to every school that receives your scores.',
    'Spend 2–5 minutes planning, 15–20 writing and 2–5 revising.'
  ],
  body: `
<h2>Why does an unscored essay matter?</h2>
<p>A copy goes to every school you send scores to. Schools read it for topic choice, structure, examples and details, and spelling, punctuation and grammar. Some compare it with the application essays, so the application essays should be the student's own work.</p>

<h2>How should I use the 25 minutes?</h2>
<table class="day"><thead><tr><th>Plan</th><th>Write</th><th>Revise</th></tr></thead><tbody><tr><td>2–5 min</td><td>15–20 min</td><td>2–5 min</td></tr></tbody></table>

<h2>Which prompt should I choose?</h2>
<p>Choose the one you can fill with real stories from your own life, and that shows schools who you are outside class. A personal prompt might be "Who do you admire, and why?"; a general one might be "Should students have to learn a second language?". Practise both kinds so you know which suits you.</p>

<h2>How should I structure it?</h2>
<h3>Introduction (4–5 sentences)</h3>
<p>Open with a hook: a question, an image or a moment. Then a sentence that answers the prompt, and one sentence for each of your two or three reasons.</p>
<h3>Body paragraphs (5–7 sentences each)</h3>
<p>One reason per paragraph, each backed by a specific example from your experience. Details of sight, sound and touch make it vivid. Stay on topic.</p>
<h3>Conclusion</h3>
<p>Restate your points in fresh words and add something new, such as what this means for what you'll do next.</p>

<h2>What about the creative prompt?</h2>
<p>On the Middle Level, the general prompt is replaced by a story prompt. Keep it small: one setting, one or two characters, one problem. Set it up, build to a confrontation with some dialogue, then give a full resolution in which the character changes. Avoid cliffhangers.</p>

<h2>What should I check when revising?</h2>
<p>Spelling, capitals and punctuation first. Then swap weak words for vivid ones ("walked" → "dashed"). On paper, make sure your handwriting is readable. On a computer, you'll be typing, so practise typing an essay in 25 minutes beforehand.</p>`,
  faq: [
    ['Is the SSAT essay scored?', 'No, but a copy is sent to every school that receives your scores, and admissions teams read it.'],
    ['How long is the SSAT essay?', '25 minutes on the Middle and Upper Levels. The Elementary Level has a 15-minute picture prompt.'],
    ['What are SSAT essay prompts like?', 'Upper Level students choose between a personal prompt, such as "Who do you admire, and why?", and a general one, such as "Should students have to learn a second language?". Middle Level offers a creative story prompt instead of the general one.']
  ],
  related: ['ssat-sections-explained', 'upper-level-ssat-test-day', 'how-to-study-for-the-ssat']
}
];

// Longer versions of the posts above (extra sections and FAQs), updated 22 Dec 2026.
const MORE_3 = require('./posts-expand-3.js');
const MORE_SECTIONS = { ...require('./posts-expand.js'), ...require('./posts-expand-2.js') };
POSTS.forEach(p => { const e = MORE_SECTIONS[p.slug]; if (e) { p.body += e.more + (MORE_3[p.slug] || ''); p.faq = [...p.faq, ...e.faq]; p.updated = '2026-12-22'; p.both = true; } });

// The most-asked SSAT questions, written to length (see seo/README-seo.md).
POSTS.push(...[...require('./posts-questions.js'), ...require('./posts-questions-2.js')].map(p => ({ ...p, books: true })));

module.exports = { CATS, POSTS };
