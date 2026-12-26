// js/cv-tour.js
// CVNova — 1-minute full website demo, built with code (no video file).
// It plays inside a modal and shows the whole flow:
//   home → templates → builder style & colors → type details →
//   add sections → download PDF → done.
// Open it from the "Watch 1-min demo" button on the home page.

(function () {
  'use strict';

  var overlay = document.getElementById('cvTour');
  if (!overlay) return;

  var openBtn = document.getElementById('openTourBtn');
  var closeBtn = document.getElementById('tourClose');
  var playBtn = document.getElementById('tourPlay');
  var bar = document.getElementById('tourBar');
  var fill = document.getElementById('tourFill');
  var timeEl = document.getElementById('tourTime');
  var screen = document.getElementById('tourScreen');
  var captionEl = document.getElementById('tourCaption');
  var urlEl = document.getElementById('tourUrl');

  var scenes = {
    home: overlay.querySelector('[data-scene="home"]'),
    templates: overlay.querySelector('[data-scene="templates"]'),
    builder: overlay.querySelector('[data-scene="builder"]')
  };
  var tplCard = document.getElementById('tourTplCard');
  var stylePanel = document.getElementById('tourStylePanel');
  var paper = document.getElementById('tourPaper');
  var styleBtn = document.getElementById('tourStyleBtn');
  var addSectionBtn = document.getElementById('tourAddSection');
  var dlDialog = document.getElementById('tourDlDialog');
  var endCard = document.getElementById('tourEnd');
  var cursor = document.getElementById('tourCursor');
  var ripple = document.getElementById('tourRipple');

  var fields = {
    name: { form: overlay.querySelector('[data-f="name"]'), val: document.getElementById('tourFName') },
    title: { form: overlay.querySelector('[data-f="title"]'), val: document.getElementById('tourFTitle') },
    email: { form: overlay.querySelector('[data-f="email"]'), val: document.getElementById('tourFEmail') },
    summary: { form: overlay.querySelector('[data-f="summary"]'), val: document.getElementById('tourFSummary') }
  };
  var doc = {
    name: document.getElementById('tourDocName'),
    role: document.getElementById('tourDocRole'),
    email: document.getElementById('tourDocEmail'),
    summary: document.getElementById('tourDocSummary')
  };
  var reveals = Array.prototype.slice.call(overlay.querySelectorAll('[data-r]'));
  var lookBtns = Array.prototype.slice.call(overlay.querySelectorAll('.tsp-look'));
  var swatches = Array.prototype.slice.call(overlay.querySelectorAll('.tsp-swatch'));

  var DATA = {
    name: 'Shihab Hossain',
    title: 'Full Stack Developer',
    email: 'shihab@email.com',
    summary: 'I build fast, friendly web apps with React and Node.js. 4 years of experience in Dhaka.'
  };

  // Timeline (seconds), total 60.
  var T = {
    homeOut: 6.0,
    cardClick: 9.65,
    useClick: 12.15,
    builderIn: 13.6,
    styleOpen: 17.35,
    colorClick: 20.85,
    lookClick: 23.95,
    styleClose: 26.45,
    name: [28.0, 29.9],
    title: [30.1, 31.7],
    email: [32.0, 33.4],
    summary: [34.0, 39.0],
    exp: 39.8,
    edu: 41.4,
    skills: 43.0,
    proj: 45.2,
    dlClick: 48.15,
    dlFreeClick: 50.55,
    end: 54.0,
    total: 60.0
  };
  var TOTAL = T.total;

  // Cursor steps: move to an element, then click it.
  var PH = [
    { sel: '#tourHomeStart', move: [4.5, 5.35], click: 5.6 },
    { sel: '#tourTplCard', move: [8.3, 9.3], click: T.cardClick },
    { sel: '#tourUseBtn', move: [11.0, 11.85], click: T.useClick },
    { sel: '#tourStyleBtn', move: [16.1, 17.0], click: T.styleOpen },
    { sel: '#tourSwatchTeal', move: [19.4, 20.4], click: T.colorClick },
    { sel: '#tourLook2', move: [22.7, 23.6], click: T.lookClick },
    { sel: '#tourStyleClose', move: [25.5, 26.15], click: T.styleClose },
    { sel: '#tourDownload', move: [46.9, 47.8], click: T.dlClick },
    { sel: '#tourDlFree', move: [49.6, 50.35], click: T.dlFreeClick }
  ];

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var t = 0;
  var playing = false;
  var rafId = 0;
  var lastTs = 0;
  var rippleDone = {};
  var lastFocus = null;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(p) { return p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p; }
  function typed(text, range, time) {
    var p = clamp((time - range[0]) / (range[1] - range[0]), 0, 1);
    return text.slice(0, Math.round(text.length * p));
  }
  function fmt(sec) {
    var s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function setField(key, text, placeholder, active) {
    var f = fields[key];
    if (!f || !f.val) return;
    f.val.textContent = text || placeholder;
    f.val.classList.toggle('ph', !text);
    if (f.form) f.form.classList.toggle('on', !!active);
  }

  function captionFor(s) {
    if (s < T.homeOut) return 'Step 1 · Start on CVNova — building a CV is free';
    if (s < T.builderIn) return 'Step 2 · Pick a template — 5,400 CV designs (English + Bangla) with live previews';
    if (s < T.styleClose + 0.1) return 'Step 3 · Open “Style & colors”, pick a color and a quick style';
    if (s < T.exp - 0.2) return 'Step 4 · Type your details — name, title, email and summary';
    if (s < T.dlClick - 0.6) return 'Step 5 · Add experience, education, skills and extra sections';
    if (s < T.end) return 'Step 6 · Download free with a watermark, or pay for a clean PDF';
    return 'Done! Your CV is ready — try it free on CVNova';
  }

  function screenPoint(sel) {
    var el = overlay.querySelector(sel);
    if (!el) return null;
    var sRect = screen.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    // Element may be inside a hidden scene (zero rect) — ignore it.
    if (r.width === 0 || r.height === 0) return null;
    return { x: r.left - sRect.left + r.width * 0.55, y: r.top - sRect.top + r.height * 0.55 };
  }
  function cornerPoint() {
    var sRect = screen.getBoundingClientRect();
    return { x: sRect.width - 16, y: sRect.height - 10 };
  }

  function fireRipple(key, pt) {
    if (!ripple || rippleDone[key]) return;
    rippleDone[key] = true;
    ripple.style.left = Math.round(pt.x) + 'px';
    ripple.style.top = Math.round(pt.y) + 'px';
    ripple.classList.remove('go');
    void ripple.offsetWidth;
    ripple.classList.add('go');
  }

  function render(time) {
    var s = time;

    /* ---------- Scenes + URL ---------- */
    var isHome = s < T.homeOut;
    var isTpl = s >= T.homeOut && s < T.builderIn;
    var isBuilder = s >= T.builderIn;
    if (scenes.home) scenes.home.classList.toggle('tour-active', isHome);
    if (scenes.templates) scenes.templates.classList.toggle('tour-active', isTpl);
    if (scenes.builder) scenes.builder.classList.toggle('tour-active', isBuilder);
    if (urlEl) {
      urlEl.textContent = 'md-shihab-hossain-sheikh.github.io/CVNova/' + (isBuilder ? 'builder' : (isTpl ? 'templates' : ''));
    }

    /* ---------- Templates ---------- */
    if (tplCard) tplCard.classList.toggle('tt-sel', s >= T.cardClick);

    /* ---------- Style & colors ---------- */
    if (stylePanel) stylePanel.classList.toggle('open', s >= T.styleOpen && s < T.styleClose);
    if (styleBtn) styleBtn.classList.toggle('primary', s >= T.styleOpen && s < T.styleClose);
    var pickedColor = s >= T.colorClick;
    var pickedLook = s >= T.lookClick;
    if (screen) {
      var accent = pickedColor ? '#0d9488' : '#6366f1';
      var accent2 = pickedLook ? '#0f766e' : (pickedColor ? '#0f766e' : '#4338ca');
      screen.style.setProperty('--ta', accent);
      screen.style.setProperty('--ta2', pickedLook ? '#134e4a' : accent2);
    }
    if (paper) paper.classList.toggle('look2', pickedLook);
    swatches.forEach(function (el) {
      el.classList.toggle('on', pickedColor ? el.dataset.c === '#0d9488' : el.dataset.c === '#6366f1');
    });
    lookBtns.forEach(function (el) {
      el.classList.toggle('on', pickedLook ? el.dataset.look === '2' : el.dataset.look === '1');
    });

    /* ---------- Typing ---------- */
    var n = typed(DATA.name, T.name, time);
    var ti = typed(DATA.title, T.title, time);
    var em = typed(DATA.email, T.email, time);
    var su = typed(DATA.summary, T.summary, time);

    setField('name', n, 'Type your name…', time >= T.name[0] - 0.2 && time < T.title[0]);
    setField('title', ti, 'Your job title…', time >= T.title[0] - 0.2 && time < T.email[0]);
    setField('email', em, 'you@email.com', time >= T.email[0] - 0.2 && time < T.summary[0]);
    setField('summary', su, 'Write 2 lines about yourself…', time >= T.summary[0] - 0.2 && time < T.exp - 0.2);

    if (doc.name) doc.name.textContent = n || 'Your Name';
    if (doc.role) doc.role.textContent = ti || 'Job title';
    if (doc.email) doc.email.textContent = (em || 'you@email.com') + ' · Dhaka, Bangladesh';
    if (doc.summary) doc.summary.textContent = su || 'Your summary appears here as you type.';

    /* ---------- Sections that get filled ---------- */
    var open = { exp: s >= T.exp, edu: s >= T.edu, skills: s >= T.skills, proj: s >= T.proj };
    reveals.forEach(function (el) {
      el.classList.toggle('in', !!open[el.dataset.r]);
    });
    if (addSectionBtn) {
      addSectionBtn.classList.toggle('added', open.proj);
      addSectionBtn.textContent = open.proj ? '✓ Projects section added' : '＋ Add section';
    }

    /* ---------- Download dialog ---------- */
    if (dlDialog) {
      dlDialog.classList.toggle('show', s >= T.dlClick && s < T.end);
      dlDialog.classList.toggle('done', s >= T.dlFreeClick);
    }

    /* ---------- End card ---------- */
    if (endCard) endCard.classList.toggle('show', s >= T.end);

    /* ---------- Cursor ---------- */
    if (cursor) {
      var active = -1;
      for (var i = 0; i < PH.length; i++) {
        if (s >= PH[i].move[0] && s <= PH[i].click + 0.65) { active = i; break; }
      }
      if (active >= 0) {
        var ph = PH[active];
        var to = screenPoint(ph.sel);
        var from = active === 0 ? cornerPoint() : (screenPoint(PH[active - 1].sel) || cornerPoint());
        if (!to) to = from;
        var p = ease(clamp((s - ph.move[0]) / (ph.move[1] - ph.move[0]), 0, 1));
        var px = from.x + (to.x - from.x) * p;
        var py = from.y + (to.y - from.y) * p;
        var pressing = s >= ph.click - 0.14 && s <= ph.click + 0.08;
        cursor.classList.add('show');
        cursor.classList.toggle('press', pressing);
        var scale = pressing ? 0.82 : 1;
        cursor.style.transform = 'translate(' + Math.round(px - 4) + 'px,' + Math.round(py - 4) + 'px) scale(' + scale + ')';
        if (s >= ph.click && s <= ph.click + 0.55) fireRipple(ph.sel, to);
      } else {
        cursor.classList.remove('show', 'press');
      }
    }

    /* ---------- Caption + progress ---------- */
    if (captionEl) captionEl.textContent = captionFor(s);
    var pct = clamp(time / TOTAL, 0, 1) * 100;
    if (fill) fill.style.width = pct + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (timeEl) timeEl.textContent = fmt(time) + ' / ' + fmt(TOTAL);
    if (playBtn) {
      var ended = time >= TOTAL - 0.01;
      playBtn.textContent = playing ? '❚❚' : (ended ? '↻' : '▶');
      playBtn.setAttribute('aria-label', playing ? 'Pause demo' : (ended ? 'Replay demo' : 'Play demo'));
    }
  }

  function resetAll() {
    rippleDone = {};
    if (ripple) ripple.classList.remove('go');
    if (cursor) cursor.classList.remove('show', 'press');
  }

  function frame(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.2) dt = 0.2;
    t += dt;
    if (t >= TOTAL) { t = TOTAL; playing = false; }
    render(t);
    if (playing) rafId = requestAnimationFrame(frame);
  }

  function play() {
    if (playing) return;
    if (t >= TOTAL - 0.01) { t = 0; resetAll(); }
    playing = true;
    lastTs = 0;
    render(t);
    rafId = requestAnimationFrame(frame);
  }
  function pause() {
    if (!playing) return;
    playing = false;
    if (rafId) cancelAnimationFrame(rafId);
    render(t);
  }
  function seek(time) {
    t = clamp(time, 0, TOTAL);
    resetAll();
    // Skip ripples for clicks that already passed.
    PH.forEach(function (ph) { if (t >= ph.click) rippleDone[ph.sel] = true; });
    render(t);
    if (playing) lastTs = 0;
  }

  function openTour() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    t = 0;
    resetAll();
    if (reduceMotion) {
      t = TOTAL;
      render(t);
    } else {
      render(0);
      play();
    }
    if (playBtn) playBtn.focus({ preventScroll: true });
  }
  function closeTour() {
    pause();
    overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  // The home page loads this file only when the demo button is tapped.
  if (openBtn && !window.CVNovaTourLazy) openBtn.addEventListener('click', openTour);
  if (closeBtn) closeBtn.addEventListener('click', closeTour);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeTour();
  });
  document.addEventListener('keydown', function (e) {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { closeTour(); e.preventDefault(); }
    else if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      if (playing) pause(); else play();
    }
  });

  if (playBtn) playBtn.addEventListener('click', function () {
    if (playing) pause(); else play();
  });
  if (bar) bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect();
    var ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    seek(ratio * TOTAL);
    if (!playing) play();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && playing) pause();
  });
  window.addEventListener('resize', function () {
    if (!overlay.hidden && !playing) render(t);
  });

  window.CVNovaTour = { open: openTour, close: closeTour };
})();
