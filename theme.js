/* ===== Settings: every colour, size, label and limit lives here. =====
   A correction from the video should be a one-line change in this file. */
window.THEME = {
  // People and names
  candidate: 'Candidate',            // replaced by the signed-in person's name
  testName: 'Upper Level SSAT (unofficial practice)',
  appName: 'SSAT Genius',
  // Google sign-in and saved results. Both values are safe to publish (the database rules protect the data).
  // Leave the key empty to keep email-only sign-in with results in this browser.
  supabaseUrl: 'https://ywczzdkurtzjqqtrouky.supabase.co',
  supabaseKey: 'sb_publishable_dcoYuJnRcfLQSK6hT1_0jg_F_b5tuwl',
  contactEmail: 'tanzimredwan18@gmail.com',                  // shown on the homepage for permission requests; empty = hidden
  appSubtitle: 'Unofficial SSAT practice',
  language: 'English',

  // Colours (section 9 of the manual)
  colors: {
    bar: '#555456',          // top bar
    bottom: '#3f3f41',       // bottom bar
    green: '#7ab648',        // green strip, current question, all green buttons
    greenDark: '#5f9a33',    // "This page requires scrolling" label
    greenLight: '#a9d27f',   // not answered
    answered: '#4b4b4d',     // answered (with folded corner)
    cream: '#fdf3d3',        // chosen fill, Finish Section button
    gold: '#e0a526',         // chosen border
    panel: '#ededee',        // question panel
    choiceBorder: '#222222',
    ink: '#1d1d1f',
    fiveFill: '#fff6b8',
    fiveBorder: '#d9b92e',
    breakBg: '#2f2f32',
    pdfHeader: '#38383b',
    pdfPage: '#8d8d90',
    // report charts
    right: '#3a3f47',
    wrong: '#d4432c',
    blank: '#d3d5d9',
    slow: '#e0a526'
  },

  // Sizes in px
  sizes: {
    topBar: 52, strip: 26, bottomBar: 56, bottomLine: 4,
    railWidth: 78, railButton: 30,
    question: 17, choice: 16, essay: 16, passage: 15, passageLineHeight: 1.62,
    choiceBorder: 1.5, chosenBorder: 2.5,
    contentMaxWidth: 980
  },

  // Labels on screen
  labels: {
    question: 'Question:',
    pageInfo: 'Page: Information',
    timeRemaining: 'Section Time Remaining:',
    finishSection: 'Finish Section',
    finishTest: 'Finish Test',
    back: '‹ Back',
    next: 'Next ›',
    test: 'Test:',
    candidate: 'Candidate:',
    fiveMinutes: 'You have 5 minutes left',
    needsScrolling: 'This page requires scrolling',
    pdfViewer: 'PDF Viewer: Reading',
    readingLink: 'Reading',
    resume: 'Resume Test',
    completed: 'You have completed this exam.',
    finishYes: 'Yes, I would like to finish this section',
    finishNo: 'No, I would like to return to this section',
    finishTestYes: 'Yes, I would like to finish the test',
    finishTestNo: 'No, I would like to return to this section'
  },

  // Behaviour
  confirmDetailsSeconds: 120,     // countdown on Confirm Details
  fiveMinuteWarningSeconds: 300,
  crossOutEnabled: true,          // right-click cross-out (shown in the video). Set false for no strike-through.
  reviewGridInFinishDialog: true, // answered / unanswered / flagged grid inside Confirm Finish Section
  countFocusLoss: true,           // full tests: count each time the window loses focus

  // Report: a question is "slow" above these many seconds
  paceLimits: { maths: 90, synonym: 45, analogy: 45, reading: 75 },
  // Progress chart dashed lines (raw marks)
  targets: { maths: 50, reading: 39, verbal: 53 },
  // Essay checks shown after the test
  essayChecks: [
    'Does the first paragraph answer the question?',
    'Could only you have written the examples?',
    'Does each paragraph do one job?',
    'Is it 300 to 450 words?',
    'Was there time to reread?'
  ],
  reasons: ['Method', 'Misread', 'Slip', 'Time'],
  retryAfterDays: 2,       // error log: a miss comes back as a blank question after this many days
  wordCorrectDaysToClear: 2
};
