// Homepage effects: sounds, the 3D pencil, the custom cursor and the click pop.
// Everything here runs on the public pages only; the exam never loads any of it.
(function () {
  'use strict';
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => window.matchMedia('(pointer: fine)').matches;

  // ------------------------------------------------------------ Sounds
  const SFX = { click: .32, pop: .5, scribble: .35, flip: .5, swoosh: .3 };
  const LEN = { pop: .2, swoosh: .45, flip: .45 };   // seconds; cut with a quick fade so they stay snappy
  let woke = false;
  const MUTE = 'examroom.muted';
  // Web Audio plays a decoded buffer with no start-up delay; leading silence is trimmed so the
  // sound lands on the click. <audio> is only a fallback (e.g. when opened from file://).
  let ctx = null;
  const buf = {}, offset = {}, el = {};
  function audioCtx() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    return ctx;
  }
  function load(name) {
    if (buf[name] || buf[name] === null) return;
    buf[name] = null;
    const c = audioCtx();
    const fallback = () => { buf[name] = undefined; el[name] = new Audio('assets/sfx/' + name + '.m4a'); el[name].preload = 'auto'; };
    if (!c || location.protocol === 'file:') return fallback();
    fetch('assets/sfx/' + name + '.m4a').then(r => r.arrayBuffer()).then(d => new Promise((res, rej) => c.decodeAudioData(d, res, rej))).then(b => {
      const ch = b.getChannelData(0); let i = 0;
      while (i < ch.length && Math.abs(ch[i]) < 0.02) i++;
      offset[name] = Math.max(0, i / b.sampleRate - 0.004);
      buf[name] = b;
    }).catch(fallback);
  }
  const Sound = {
    get muted() { try { return localStorage.getItem(MUTE) === '1'; } catch (e) { return false; } },
    set muted(v) { try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch (e) { /* ignore */ } },
    play(name) {
      if (this.muted || !SFX[name]) return;
      try {
        if (buf[name] && ctx) {
          if (ctx.state === 'suspended') ctx.resume();
          const src = ctx.createBufferSource(), g = ctx.createGain();
          src.buffer = buf[name]; g.gain.value = SFX[name];
          src.connect(g).connect(ctx.destination);
          const now = ctx.currentTime, len = LEN[name];
          if (len) { g.gain.setValueAtTime(SFX[name], now + len * .55); g.gain.linearRampToValueAtTime(0, now + len); src.start(now, offset[name] || 0, len + .02); }
          else src.start(now, offset[name] || 0);
          return;
        }
        if (el[name]) { const a = el[name].cloneNode(); a.volume = SFX[name]; a.play().catch(() => {}); if (LEN[name]) setTimeout(() => a.pause(), LEN[name] * 1000 + 120); return; }
        load(name);
      } catch (e) { /* no audio */ }
    },
    preload() {
      Object.keys(SFX).forEach(load);
      // browsers start audio suspended until the first touch; wake it on the first press
      if (woke) return; woke = true;
      const wake = () => { if (ctx && ctx.state === 'suspended') ctx.resume(); window.removeEventListener('pointerdown', wake, true); };
      window.addEventListener('pointerdown', wake, true);
    }
  };

  // ------------------------------------------------------------ three.js loader (once)
  let threeP = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threeP) return threeP;
    threeP = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/three@0.149.0/build/three.min.js';
      s.onload = () => window.THREE ? res(window.THREE) : rej();
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return threeP;
  }

  // ------------------------------------------------------------ 3D pencil
  function pencil3D(host) {
    const THREE = window.THREE;
    let W = host.clientWidth, H = host.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    // render a little above the screen's own resolution on 1x screens so the edges stay smooth;
    // if frames run slow, step this down (see frame())
    const maxPR = () => Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    let pr = maxPR();
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    host.appendChild(renderer.domElement);
    // the bulb's glow is a soft CSS light behind the canvas, so it can spread without being cut off
    const halo = document.createElement('div'); halo.className = 'pen-glow'; host.appendChild(halo);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, W / H, .1, 100);
    const DIST = 17;
    camera.position.set(0, 0, DIST);

    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8a7a55, .7));
    const key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(-5, 7, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xfff1c9, .55); rim.position.set(6, -3, -4); scene.add(rim);

    const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .5, metalness: 0 }, o || {}));
    const tilt = new THREE.Group();   // follows the cursor
    const spin = new THREE.Group();   // turns around the pencil's own axis
    tilt.add(spin); scene.add(tilt);

    // Everything is built along +X: bulb at -X, tip at +X.
    const along = g => { g.rotateZ(-Math.PI / 2); return g; };
    const L = 5.2, R = .52;
    // hexagonal yellow body, with flat facets so it reads as a real pencil
    const body = new THREE.Mesh(along(new THREE.CylinderGeometry(R, R, L, 6)), std(0xf2b81c, { flatShading: true, roughness: .38 }));
    spin.add(body);
    // thin darker stripes on alternate facet edges
    const edge = new THREE.Mesh(along(new THREE.CylinderGeometry(R * 1.003, R * 1.003, L, 6, 1, true)), new THREE.MeshBasicMaterial({ color: 0xe2a90f, wireframe: true, transparent: true, opacity: .5 }));
    spin.add(edge);
    // sharpened wood cone, still hexagonal where it meets the paint
    const wood = new THREE.Mesh(along(new THREE.CylinderGeometry(.13, R, 1.15, 6)), std(0xe8c48c, { flatShading: true, roughness: .8 }));
    wood.position.x = L / 2 + .575; spin.add(wood);
    const tip = new THREE.Mesh(along(new THREE.ConeGeometry(.13, .36, 16)), std(0x2a2d33, { roughness: .35, metalness: .35 }));
    tip.position.x = L / 2 + 1.15 + .18; spin.add(tip);
    // metal ferrule with grooves
    const fer = new THREE.Mesh(along(new THREE.CylinderGeometry(R + .04, R + .04, .8, 32)), std(0xd9dde3, { metalness: .35, roughness: .32 }));
    fer.position.x = -L / 2 - .4; spin.add(fer);
    [-.2, .05, .3].forEach(dx => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + .05, .025, 8, 40), std(0x9aa0a8, { metalness: .3, roughness: .4 }));
      ring.rotation.y = Math.PI / 2; ring.position.x = -L / 2 - .4 + dx; spin.add(ring);
    });
    // the lightbulb
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe9a0, emissive: 0xf5b400, emissiveIntensity: .25, roughness: .2, metalness: .05 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.78, 40, 28), bulbMat);
    bulb.position.x = -L / 2 - .8 - .62; spin.add(bulb);
    const fil = new THREE.Mesh(new THREE.TorusKnotGeometry(.2, .035, 60, 6, 2, 3), new THREE.MeshBasicMaterial({ color: 0xd4432c }));
    fil.position.copy(bulb.position); spin.add(fil);
    const glow = new THREE.PointLight(0xffd25a, .6, 6); glow.position.copy(bulb.position); spin.add(glow);

    // centre the pencil and lay it on a diagonal, tip up to the right
    spin.position.x = .55;
    const BASE_Z = .32;
    tilt.rotation.z = BASE_Z;

    // interaction state
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(-9, -9);
    let tx = 0, ty = 0, hover = false, pressed = false, flash = 0, glowT = 0, sc = 1, scV = 0, spinV = .35, t0 = performance.now(), raf = 0, alive = true;
    const still = reduce();

    let px = -1e4, py = -1e4, moved = false, rect = renderer.domElement.getBoundingClientRect(), frameN = 0;
    let visible = true, slow = 0, lastNow = 0;
    const v3 = new THREE.Vector3();
    function onMove(e) { px = e.clientX; py = e.clientY; moved = true; }
    function updateNdc() {
      ndc.set(((px - rect.left) / rect.width) * 2 - 1, -((py - rect.top) / rect.height) * 2 + 1);
      if (px < -1e3) return;      // no pointer yet: stay centred
      tx = Math.max(-1, Math.min(1, (px / window.innerWidth - .5) * 2));
      ty = Math.max(-1, Math.min(1, (py / window.innerHeight - .5) * 2));
    }
    function hit() {
      if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return false;
      ray.setFromCamera(ndc, camera);
      return ray.intersectObjects([body, wood, tip, fer, bulb], false).length > 0;
    }
    function onDown(e) {
      px = e.clientX; py = e.clientY; rect = renderer.domElement.getBoundingClientRect(); updateNdc();
      if (!hit()) return;
      Sound.play('pop');          // on touch, not on release
      pressed = true; flash = 1;
      host.dispatchEvent(new CustomEvent('pencilpop', { bubbles: true }));
    }
    function onUp() {
      if (!pressed) return;
      pressed = false;
      scV += .05;                 // spring back with a little overshoot
    }
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      pr = Math.min(pr, maxPR()) || maxPR();
      if (w !== W || h !== H || renderer.getPixelRatio() !== pr) {
        W = w; H = h; renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
        camera.aspect = W / H; camera.updateProjectionMatrix();
      }
    }
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(host);
    const dprQ = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const onDpr = () => { pr = maxPR(); resize(); };
    if (dprQ.addEventListener) dprQ.addEventListener('change', onDpr);
    // stop drawing while the hero is scrolled away or the tab is hidden
    const vis = window.IntersectionObserver ? new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible && !raf && alive) raf = requestAnimationFrame(frame); }) : null;
    if (vis) vis.observe(host);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', onUp);

    function frame(now) {
      raf = 0;
      if (!alive || !visible || document.hidden) { if (alive && document.hidden) document.addEventListener('visibilitychange', () => { if (!raf && alive) raf = requestAnimationFrame(frame); }, { once: true }); return; }
      const dt = lastNow ? now - lastNow : 16; lastNow = now;
      const k60 = Math.min(3, dt / 16.67);          // keep speeds steady at any frame rate
      const t = (now - t0) / 1000;
      frameN++;
      if (moved || frameN % 3 === 0) {
        if (moved || frameN % 30 === 0) rect = renderer.domElement.getBoundingClientRect();
        moved = false; updateNdc();
        const h = hit();
        if (h !== hover) { hover = h; document.documentElement.classList.toggle('cur-pencil', h); }
      }
      // turning around its own axis: slow when idle, quicker on hover, fastest while held
      const target = still ? 0 : pressed ? 3.2 : hover ? 1.6 : .35;
      spinV += (target - spinV) * (pressed ? .06 : .03) * k60;
      spin.rotation.x += spinV * .016 * k60;
      const k = hover ? .55 : .3;
      tilt.rotation.y += ((still ? 0 : tx * k) - tilt.rotation.y) * .06 * k60;
      tilt.rotation.x += ((still ? 0 : ty * k * .7) - tilt.rotation.x) * .06 * k60;
      tilt.rotation.z = BASE_Z + (still ? 0 : Math.sin(t * .6) * .04);
      tilt.position.y = still ? 0 : Math.sin(t * .9) * .18;
      // press: squash a little and glow while held; release: spring back. All eased, no jumps.
      const scT = still ? 1 : pressed ? .93 : hover ? 1.05 : 1;
      scV += (scT - sc) * .16; scV *= .74; sc += scV;
      tilt.scale.setScalar(sc);
      flash *= Math.pow(.93, k60);
      glowT += ((pressed ? 1 : hover ? .45 : 0) - glowT) * .12 * k60;
      const g = Math.max(glowT, flash);
      bulbMat.emissiveIntensity = .25 + g * 1.1;
      glow.intensity = .6 + g * 2.4;
      renderer.render(scene, camera);
      // place the CSS glow on the bulb
      v3.setFromMatrixPosition(bulb.matrixWorld).project(camera);
      const perUnit = H / (2 * DIST * Math.tan(camera.fov * Math.PI / 360));
      const size = (2.6 + g * 1.8) * sc * perUnit;
      halo.style.transform = `translate(${((v3.x + 1) / 2 * W - size / 2).toFixed(1)}px,${((1 - v3.y) / 2 * H - size / 2).toFixed(1)}px)`;
      halo.style.width = halo.style.height = size.toFixed(0) + 'px';
      halo.style.opacity = (.45 + g * .55).toFixed(3);
      // slow machine: lower the render resolution a step at a time
      if (dt > 24 && dt < 60) slow++; else if (slow > 0) slow -= .5;
      if (slow > 40 && pr > 1) { pr = Math.max(1, pr - .25); slow = 0; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    host.classList.add('is-3d');
    document.dispatchEvent(new Event('pencilready'));

    return function destroy() {
      alive = false; cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); if (vis) vis.disconnect();
      if (dprQ.removeEventListener) dprQ.removeEventListener('change', onDpr);
      halo.remove();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onUp);
      document.documentElement.classList.remove('cur-pencil');
      renderer.dispose(); renderer.domElement.remove();
    };
  }

  // ------------------------------------------------------------ Custom cursor + click pop
  const POP_COLORS = ['#f5c330', '#d4432c', '#1e2127', '#f9d45c', '#e2a90f'];
  const CLICKABLE = 'a,button,[data-as],.pbtn,.faq summary,.ill.card,[data-jump],label';
  function cursor() {
    if (!finePointer()) return () => {};
    const c = document.createElement('div'); c.className = 'cur-arrow';
    c.innerHTML = '<svg viewBox="0 0 24 30" width="24" height="30" aria-hidden="true"><path class="sh" d="M3.5 3.5v20.5l5.6-5.4 3.6 8.4 3.6-1.6-3.5-8.2h7.7z"/><path class="fill" d="M2 2v20.5l5.6-5.4 3.6 8.4 3.6-1.6-3.5-8.2h7.7z"/></svg>';
    document.body.appendChild(c);
    document.documentElement.classList.add('has-cur');
    let cx = -100, cy = -100, cRaf = 0;
    const paint = () => { cRaf = 0; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; };
    const move = e => { cx = e.clientX; cy = e.clientY; if (!cRaf) cRaf = requestAnimationFrame(paint); };
    const over = e => {
      const t = e.target;
      c.classList.toggle('is-link', !!(t.closest && t.closest(CLICKABLE)));
      document.documentElement.classList.toggle('cur-text', !!(t.closest && t.closest('input,textarea')));
    };
    const down = e => {
      c.classList.add('is-down');
      const onPencil = document.documentElement.classList.contains('cur-pencil');
      const onThing = e.target.closest && e.target.closest(CLICKABLE);
      if ((onPencil || onThing) && !reduce()) burst(e.clientX, e.clientY, onPencil ? 16 : 10);
    };
    const up = () => c.classList.remove('is-down');
    const leave = () => { c.style.opacity = 0; };
    const enter = () => { c.style.opacity = ''; };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      cancelAnimationFrame(cRaf);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
      c.remove();
      document.documentElement.classList.remove('has-cur', 'cur-text', 'cur-pencil');
    };
  }
  function burst(x, y, n) {
    const wrap = document.createElement('div'); wrap.className = 'pop-burst';
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * .5, d = 22 + Math.random() * 26;
      p.style.setProperty('--x', Math.cos(a) * d + 'px');
      p.style.setProperty('--y', Math.sin(a) * d + 'px');
      p.style.setProperty('--r', (Math.random() * 180 - 90) + 'deg');
      p.style.background = POP_COLORS[i % POP_COLORS.length];
      if (i % 3 === 0) p.className = 'sq'; else if (i % 3 === 1) p.className = 'bar';
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 700);
  }

  // ------------------------------------------------------------ Mount on the public pages
  let cleanups = [];
  function unmount() { cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = []; }

  function wireSounds(root) {
    const on = (sel, ev, name) => root.querySelectorAll(sel).forEach(el => el.addEventListener(ev, () => Sound.play(name)));
    on('.pbtn:not([type=submit]), .linkbtn, .toplink', 'click', 'click');
    on('.faq summary', 'click', 'flip');
    on('.ill.card', 'click', 'flip');
    root.querySelectorAll('[data-join]').forEach(f => f.addEventListener('submit', () => { if (f.checkValidity()) Sound.play('scribble'); }));
    // the mute switch
    const b = root.querySelector('[data-sound]');
    if (b) {
      const paint = () => { b.classList.toggle('off', Sound.muted); b.setAttribute('aria-pressed', String(!Sound.muted)); b.title = Sound.muted ? 'Sound off' : 'Sound on'; };
      paint();
      b.addEventListener('click', () => { Sound.muted = !Sound.muted; paint(); Sound.play('click'); });
    }
  }

  function mountPublic(root, page) {
    unmount();
    Sound.preload();
    wireSounds(root);
    if (page === 'welcome') {
      cleanups.push(cursor());
      // the flashcard flips when clicked
      const card = root.querySelector('.ill.card');
      if (card) card.addEventListener('click', () => card.classList.toggle('flipped'));
      const host = root.querySelector('[data-pencil3d]');
      if (host && !reduce()) {
        loadThree().then(() => {
          if (!host.isConnected) return;
          try { cleanups.push(pencil3D(host)); } catch (e) { /* keep the flat pencil */ }
        }).catch(() => { /* offline: keep the flat pencil */ });
      }
    }
  }

  window.Fx = { mountPublic, unmount, Sound };
})();
