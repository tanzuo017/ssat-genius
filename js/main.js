/* Boot: theme variables, the signed-in profile, smooth scrolling, and the router. */
(function () {
  'use strict';
  const T = window.THEME;
  const root = document.getElementById('root');

  // theme.js → CSS variables
  const css = document.documentElement.style;
  Object.entries(T.colors).forEach(([k, v]) => css.setProperty('--' + k, v));
  ['topBar', 'strip', 'bottomBar', 'bottomLine', 'railWidth', 'railButton', 'question', 'choice', 'essay', 'contentMaxWidth']
    .forEach(k => css.setProperty('--' + k, T.sizes[k] + 'px'));
  css.setProperty('--choiceBorderW', T.sizes.choiceBorder + 'px');
  css.setProperty('--chosenBorderW', T.sizes.chosenBorder + 'px');

  function applyProfile() { Store.load(); T.candidate = Store.displayName() || 'Candidate'; }
  applyProfile();
  window.addEventListener('examroom:signin', () => { applyProfile(); setTimeout(route, 0); });

  // Smooth scrolling on the website pages only. The exam scrolls like the real one.
  let lenis = null, raf = 0;
  function smooth(on) {
    if (on && !lenis && window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, easing: t => 1 - Math.pow(1 - t, 4) });
      lenis.on('scroll', onScroll); window.__lenis = lenis;
      const loop = t => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    } else if (!on && lenis) { cancelAnimationFrame(raf); lenis.destroy(); lenis = null; window.__lenis = null; }
  }

  // Reveal on scroll, a small stagger, and slow parallax for the pencils. Never inside the exam.
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null, pars = [];
  function onScroll() {
    const y = lenis ? lenis.scroll : window.scrollY;
    pars.forEach(el => { const r = el.dataset.tilt ? Math.max(-14, Math.min(14, y * +el.dataset.tilt)) : 0; el.style.transform = `translate3d(0, ${(y * +el.dataset.par).toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg)`; });
  }
  window.addEventListener('scroll', () => { if (!lenis) onScroll(); }, { passive: true });
  function motion(scope) {
    pars = [...scope.querySelectorAll('[data-par]')];
    if (io) io.disconnect();
    if (still()) return;
    const els = new Set();
    scope.querySelectorAll('[data-rv]').forEach(el => els.add(el));
    scope.querySelectorAll('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.style.setProperty('--d', i * 90 + 'ms'); els.add(c); }));
    scope.querySelectorAll('.plain h1, .plain h2, .plain .tiles, .plain .chart, .plain table.r, .plain .card2, .plain .ins, .plain .card-word, .plain .banner').forEach(el => els.add(el));
    scope.querySelectorAll('.plain .tests, .plain .ws').forEach(g => [...g.children].forEach((c, i) => { c.style.setProperty('--d', (i % 4) * 70 + 'ms'); els.add(c); }));
    io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el); el.classList.add('on');
      const done = () => { el.classList.remove('rv', 'on'); el.style.removeProperty('--d'); el.removeEventListener('transitionend', done); };
      el.addEventListener('transitionend', done);
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    els.forEach(el => { el.classList.add('rv'); io.observe(el); });
  }

  const titles = { home: 'Dashboard', plan: 'Plan', progress: 'Progress', errors: 'Mistakes', words: 'Vocabulary', patterns: 'Maths by pattern', worksheets: 'Worksheets', report: 'Report', sections: 'One section', paper: 'Paper answers', welcome: 'Free SSAT Practice Tests (Upper Level) on a Prometric-Style Screen', ssat: 'What is the SSAT?' };
  const isRunning = () => { const st = Store.state; return !!(st.active && st.attempts[st.active] && st.attempts[st.active].phase !== 'complete'); };

  let booted = false;
  function route() {
    if (window.Fx) Fx.unmount();
    const h = location.hash.replace(/^#/, '') || 'home';
    const [page, arg] = h.split('/');

    // The old SSAT explainer now lives in the blog
    if (page === 'ssat') { location.replace('blog/what-is-the-ssat/'); return; }
    // Guests can use everything; their landing page is the website. Opened as a file there are no accounts
    // to save to, so that version still asks for an email first.
    const guest = !Store.currentProfile();
    const landing = guest && (!Cloud.enabled || page === 'welcome' || !location.hash);
    if (landing && !(booted && isRunning())) {
      Exam.unmount(); smooth(true);
      document.title = titles.welcome + ' | ' + T.appName;
      Pages.welcome(root); booted = true; motion(root); onScroll(); Fx.mountPublic(root, 'welcome'); return;
    }
    if (page === 'welcome') { location.replace('#home'); return; }

    // During a test the exam is the only page. Back, forward and typed addresses return to it.
    // (On first load the dashboard is allowed, so a reload or crash offers "Continue".)
    const running = isRunning();
    // Phones never open the test screen: it needs a computer.
    if (page === 'exam' && Pages.phone()) { history.replaceState(null, '', '#home'); route(); Pages.phoneDialog(); return; }
    if (running && !Pages.phone() && page !== 'exam' && (booted || page !== 'home')) { history.replaceState(null, '', '#exam'); return route(); }
    booted = true;

    if (page === 'exam') {
      if (!running) { location.replace('#home'); return; }
      smooth(false);
      document.title = T.appName + ' · exam in progress';
      // Compare the object itself: after a sign-in the state is a new copy.
      if (!Exam.attempt || Exam.attempt !== Store.state.attempts[Store.state.active]) Exam.resume(Store.state.active);
      Exam.mount(root);
      history.pushState(null, '', '#exam'); // keep the browser's Back button inside the test
      return;
    }

    Exam.unmount();
    document.title = T.appName + ' · ' + (titles[page] || 'Dashboard');
    root.innerHTML = `${Pages.topbar(titles[page] ? page : 'home')}<div data-page></div>`;
    const nav = root.querySelector('.topbar .nav'), here = nav.querySelector('.on');
    if (here && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = here.offsetLeft - nav.offsetLeft - (nav.clientWidth - here.offsetWidth) / 2;   // phones: keep the current page in view
    const el = root.querySelector('[data-page]');
    smooth(true);
    if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    el.classList.add('page-in');
    if (page === 'report') Report.render(el, arg);
    else if (page === 'sections') Pages.sections(el, arg);
    else if (page === 'paper') Pages.paper(el, arg);
    else if (page === 'plan') Plan.page(el);
    else if (page === 'progress') Pages.progress(el);
    else if (page === 'errors') Pages.errors(el);
    else if (page === 'words') { if (arg === 'cards') Pages.words(el); else if (arg === 'roots') Roots.page(el); else if (arg === 'analogies') Analogies.page(el); else if (arg === 'devices') Devices.page(el); else Verbal.page(el, arg); }
    else if (page === 'patterns') { if (arg === 'facts') Facts.page(el); else Patterns.page(el); }
    else if (page === 'worksheets') Pages.worksheets(el);
    else Pages.home(el);
    motion(el);
  }

  window.addEventListener('popstate', () => {
    if (isRunning() && Exam.attempt && Exam.attempt.phase !== 'complete') history.pushState(null, '', '#exam');
  });
  document.addEventListener('click', e => {
    const menu = document.querySelector('[data-acct-menu]');
    const btn = e.target.closest('[data-acct]');
    if (btn && menu) { const open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); return; }
    const g = e.target.closest('[data-google]');
    if (g) {
      g.disabled = true;
      Cloud.signInWithGoogle().catch(err => {
        g.disabled = false;
        const box = g.closest('[data-ask]'), out = box && box.querySelector('[data-err]');
        if (out) out.textContent = err.message; else alert(err.message);
      });
      return;
    }
    if (e.target.closest('[data-savedlg]')) { Pages.saveDialog(); return; }
    if (e.target.closest('[data-savelater]')) { Pages.saveLater(); e.target.closest('[data-ask]').remove(); return; }
    if (e.target.closest('[data-logout]')) {
      if (isRunning()) return;
      Cloud.signOut().then(() => {
        applyProfile();
        if (location.hash === '#welcome') route(); else location.hash = '#welcome';
      });
      return;
    }
    if (menu && !menu.hidden && !e.target.closest('[data-acct-menu]')) menu.hidden = true;
  });
  document.addEventListener('keydown', e => { const m = document.querySelector('[data-acct-menu]'); if (e.key === 'Escape' && m) m.hidden = true; });
  let lastPage = '';
  window.addEventListener('hashchange', () => { const pg = (location.hash.slice(1) || 'home').split('/')[0]; if (window.Fx && !Store.currentProfile() && pg !== lastPage && (pg === 'ssat' || lastPage === 'ssat')) Fx.Sound.play('swoosh'); lastPage = pg; });
  window.addEventListener('hashchange', route);
  route();
  Cloud.init().catch(e => console.warn('Sign-in unavailable', e));

  // Loading screen: stays at least a moment (no flash), waits for the font and, on the homepage,
  // for the 3D pencil, but never longer than about 2 seconds.
  (function () {
    const ld = document.getElementById('ld'); if (!ld) return;
    const started = performance.now();
    let gone = false;
    const hide = () => {
      if (gone) return; gone = true;
      const wait = Math.max(0, 300 - (performance.now() - started));
      setTimeout(() => { ld.classList.add('out'); setTimeout(() => ld.remove(), 600); }, wait);
    };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const onHome = !!document.querySelector('[data-pencil3d]');
    const pencil = onHome && !matchMedia('(prefers-reduced-motion: reduce)').matches
      ? new Promise(r => { document.addEventListener('pencilready', r, { once: true }); setTimeout(r, 1500); })
      : Promise.resolve();
    Promise.all([fonts, pencil]).then(hide);
    setTimeout(hide, 3000);
  })();
})();
