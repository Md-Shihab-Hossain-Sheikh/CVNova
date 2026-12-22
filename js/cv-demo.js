// js/cv-demo.js
// CVNova — builds the home-page demo "video" with code.
// It plays a short, silent walkthrough of making a full CV:
//   1. choose a template   2. choose a color   3. type name, title, summary
//   4. add skills           5. click Download PDF → PDF ready.
// No video file is needed.

(function () {
  'use strict';

  var root = document.getElementById('cvDemo');
  if (!root) return;

  var stage = root.querySelector('.dp-stage');
  var nameVal = root.querySelector('#dpName');
  var titleVal = root.querySelector('#dpTitle');
  var summaryVal = root.querySelector('#dpSummary');
  var fieldName = root.querySelector('[data-field="name"]');
  var fieldTitle = root.querySelector('[data-field="title"]');
  var fieldSummary = root.querySelector('[data-field="summary"]');

  var docEl = root.querySelector('#dpDoc') || root.querySelector('.dp-doc');
  var docName = root.querySelector('#dpDocName');
  var docRole = root.querySelector('#dpDocRole');
  var docSummary = root.querySelector('#dpDocSummary');
  var avatar = root.querySelector('#dpAvatar');
  var chipsBox = root.querySelector('#dpChips');
  var pdfStamp = root.querySelector('#dpPdf');
  var dlBtn = root.querySelector('#dpDownload');
  var dlLabel = root.querySelector('#dpDownloadLabel');
  var pointer = root.querySelector('#dpPointer');
  var ripple = root.querySelector('#dpRipple');
  var endCard = root.querySelector('#dpEnd');
  var fill = root.querySelector('#dpFill');
  var bar = root.querySelector('#dpBar');
  var timeEl = root.querySelector('#dpTime');
  var playBtn = root.querySelector('#dpPlay');

  var tplBtns = Array.prototype.slice.call(root.querySelectorAll('.dp-tpl-btn'));
  var swatches = Array.prototype.slice.call(root.querySelectorAll('.dp-swatch'));

  var DATA = {
    name: 'Shihab Hossain',
    title: 'Full Stack Developer',
    summary: 'Full Stack Developer with 4 years of experience building fast, friendly web apps.',
    skills: ['React', 'Node.js', 'MongoDB']
  };

  // Choices the demo picks (with the pointer) and when.
  var PICK = {
    template: 'classic',
    color: '#0d9488',
    colorDark: '#0f766e'
  };

  // Timeline (seconds)
  var T = {
    tplMove: [0.7, 1.5],
    tplClick: 1.75,
    colorMove: [2.35, 3.1],
    colorClick: 3.35,
    name: [4.0, 5.6],
    title: [5.8, 7.2],
    summary: [7.4, 11.2],
    chip: [11.7, 12.25, 12.8],
    dlMove: [13.4, 14.5],
    press: 14.6,
    click: 14.9,
    end: 16.0,
    total: 18.4
  };
  var TOTAL = T.total;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  var t = 0;
  var playing = false;
  var started = false;
  var rafId = 0;
  var lastTs = 0;
  var chipEls = [];
  var rippleDone = { tpl: false, color: false, dl: false };

  // Build the skill chips once.
  DATA.skills.forEach(function (label) {
    var el = document.createElement('span');
    el.className = 'dp-chip';
    el.textContent = label;
    chipsBox.appendChild(el);
    chipEls.push(el);
  });

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(p) { return p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p; }
  function typed(text, range, time) {
    var p = clamp((time - range[0]) / (range[1] - range[0]), 0, 1);
    var n = Math.round(text.length * p);
    return text.slice(0, n);
  }
  function fmt(sec) {
    var s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function setField(field, valueEl, text, placeholder, active) {
    field.classList.toggle('dp-active', !!active);
    valueEl.textContent = text || placeholder;
    valueEl.classList.toggle('dp-placeholder', !text);
  }

  function targetPoint(el) {
    var sRect = stage.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return { x: sRect.width - 40, y: sRect.height - 40 };
    return { x: r.left - sRect.left + r.width * 0.55, y: r.top - sRect.top + r.height * 0.55 };
  }
  function dlPoint() {
    var sRect = stage.getBoundingClientRect();
    var bRect = dlBtn.getBoundingClientRect();
    var isMobile = window.getComputedStyle(dlBtn).display === 'none' || bRect.width === 0;
    if (isMobile) return { x: sRect.width - 46, y: sRect.height - 46 };
    return { x: bRect.left - sRect.left + bRect.width * 0.62, y: bRect.top - sRect.top + bRect.height * 0.55 };
  }
  function tplEl() { return root.querySelector('.dp-tpl-btn[data-tpl="' + PICK.template + '"]') || tplBtns[1] || tplBtns[0]; }
  function colorEl() { return root.querySelector('.dp-swatch[data-color="' + PICK.color + '"]') || swatches[1] || swatches[0]; }

  function fireRipple(key, pt) {
    if (!ripple || rippleDone[key]) return;
    rippleDone[key] = true;
    ripple.style.left = Math.round(pt.x) + 'px';
    ripple.style.top = Math.round(pt.y) + 'px';
    ripple.classList.remove('dp-go');
    void ripple.offsetWidth;
    ripple.classList.add('dp-go');
  }

  function resetOneShots() {
    rippleDone = { tpl: false, color: false, dl: false };
    dlBtn.classList.remove('dp-clicked', 'dp-done');
    ripple.classList.remove('dp-go');
    pdfStamp.classList.remove('dp-show');
    avatar.classList.remove('dp-pop');
    endCard.classList.remove('dp-show');
    pointer.classList.remove('dp-press');
    dlLabel.textContent = 'Download PDF';
    // Undo template + color picks.
    if (docEl) docEl.className = 'dp-doc dp-tpl-modern';
    tplBtns.forEach(function (b) { b.classList.toggle('dp-on', b.dataset.tpl === 'modern'); });
    swatches.forEach(function (s) { s.classList.toggle('dp-on', s.dataset.color === '#6366f1'); });
    root.style.removeProperty('--dp-accent');
    root.style.removeProperty('--dp-accent-2');
  }

  function render(time) {
    /* ---- Step 1: template pick ---- */
    var pickedTpl = time >= T.tplClick;
    if (docEl) {
      docEl.classList.toggle('dp-tpl-modern', !pickedTpl);
      docEl.classList.toggle('dp-tpl-classic', pickedTpl);
      docEl.classList.toggle('dp-tpl-exec', false);
    }
    tplBtns.forEach(function (b) {
      b.classList.toggle('dp-on', pickedTpl ? b.dataset.tpl === PICK.template : b.dataset.tpl === 'modern');
    });

    /* ---- Step 2: color pick ---- */
    var pickedColor = time >= T.colorClick;
    if (pickedColor) {
      root.style.setProperty('--dp-accent', PICK.color);
      root.style.setProperty('--dp-accent-2', PICK.colorDark);
    } else {
      root.style.removeProperty('--dp-accent');
      root.style.removeProperty('--dp-accent-2');
    }
    swatches.forEach(function (s) {
      s.classList.toggle('dp-on', pickedColor ? s.dataset.color === PICK.color : s.dataset.color === '#6366f1');
    });

    /* ---- Step 3: typing ---- */
    var n = typed(DATA.name, T.name, time);
    var ti = typed(DATA.title, T.title, time);
    var su = typed(DATA.summary, T.summary, time);

    setField(fieldName, nameVal, n, 'Type your name…', time >= T.name[0] - 0.2 && time < T.title[0]);
    setField(fieldTitle, titleVal, ti, 'Type your job title…', time >= T.title[0] - 0.2 && time < T.summary[0]);
    setField(fieldSummary, summaryVal, su, 'Write 2 lines about you…', time >= T.summary[0] - 0.2 && time < T.chip[0]);

    docName.textContent = n || 'Your Name';
    docRole.textContent = ti || 'Job title';
    docSummary.textContent = su || 'Your summary appears here as you type.';

    // Avatar pops when the name starts.
    avatar.classList.toggle('dp-pop', time >= T.name[0] && time < T.title[0]);

    // Skill chips
    for (var i = 0; i < chipEls.length; i++) {
      chipEls[i].classList.toggle('dp-show', time >= T.chip[i]);
    }

    /* ---- Pointer: moves to template, color, then Download ---- */
    var tplPt = targetPoint(tplEl());
    var colorPt = targetPoint(colorEl());
    var dlPt = dlPoint();

    var showPtr = false;
    var px = 0, py = 0, pressed = false;

    if (time >= T.tplMove[0] && time < T.colorMove[0]) {
      // Move from the bottom-right corner to the Classic template button.
      showPtr = true;
      var p1 = ease(clamp((time - T.tplMove[0]) / (T.tplMove[1] - T.tplMove[0]), 0, 1));
      var sRect = stage.getBoundingClientRect();
      px = (sRect.width - 14) + (tplPt.x - (sRect.width - 14)) * p1;
      py = (sRect.height - 6) + (tplPt.y - (sRect.height - 6)) * p1;
      if (time >= T.tplClick) fireRipple('tpl', tplPt);
    } else if (time >= T.colorMove[0] && time < T.name[0]) {
      // Move from the Classic button to the teal swatch.
      showPtr = true;
      var p2 = ease(clamp((time - T.colorMove[0]) / (T.colorMove[1] - T.colorMove[0]), 0, 1));
      px = tplPt.x + (colorPt.x - tplPt.x) * p2;
      py = tplPt.y + (colorPt.y - tplPt.y) * p2;
      if (time >= T.colorClick) fireRipple('color', colorPt);
    } else if (time >= T.dlMove[0]) {
      // Move from the swatch to the Download PDF button.
      showPtr = true;
      var p3 = ease(clamp((time - T.dlMove[0]) / (T.dlMove[1] - T.dlMove[0]), 0, 1));
      px = colorPt.x + (dlPt.x - colorPt.x) * p3;
      py = colorPt.y + (dlPt.y - colorPt.y) * p3;
      pressed = time >= T.press && time < T.press + 0.25;
      if (time >= T.click) fireRipple('dl', dlPt);
    }
    // Ripple animation can only run forward; reset flags if the user seeks back.
    if (time < T.tplClick) rippleDone.tpl = false;
    if (time < T.colorClick) rippleDone.color = false;
    if (time < T.click) rippleDone.dl = false;

    pointer.classList.toggle('dp-show', showPtr);
    pointer.classList.toggle('dp-press', pressed);
    if (showPtr) {
      pointer.style.transform = 'translate(' + Math.round(px - 2) + 'px,' + Math.round(py - 2) + 'px) scale(' + (pressed ? 0.82 : 1) + ')';
    }

    /* ---- Step 4: Download click → PDF ready ---- */
    if (time >= T.click) {
      dlBtn.classList.remove('dp-clicked');
      dlBtn.classList.add('dp-done');
      dlLabel.textContent = 'Saved ✓';
      pdfStamp.classList.add('dp-show');
    } else {
      dlBtn.classList.remove('dp-done');
      dlLabel.textContent = 'Download PDF';
      pdfStamp.classList.remove('dp-show');
      dlBtn.classList.toggle('dp-clicked', time >= T.press - 0.02);
    }

    // End card
    endCard.classList.toggle('dp-show', time >= T.end);

    // Progress
    var pct = clamp(time / TOTAL, 0, 1) * 100;
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeEl.textContent = fmt(time) + ' / ' + fmt(TOTAL);

    // Play button icon
    var ended = time >= TOTAL - 0.01;
    playBtn.textContent = playing ? '❚❚' : (ended ? '↻' : '▶');
    playBtn.setAttribute('aria-label', playing ? 'Pause demo' : (ended ? 'Replay demo' : 'Play demo'));
  }

  function frame(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.2) dt = 0.2; // tab was in the background
    t += dt;
    if (t >= TOTAL) {
      t = TOTAL;
      playing = false;
    }
    render(t);
    if (playing) rafId = requestAnimationFrame(frame);
  }

  function play() {
    if (playing) return;
    if (t >= TOTAL - 0.01) { t = 0; resetOneShots(); }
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
    resetOneShots();
    if (t >= T.tplClick) rippleDone.tpl = true; // do not replay old clicks
    if (t >= T.colorClick) rippleDone.color = true;
    if (t >= T.click) rippleDone.dl = true;
    render(t);
    if (playing) { lastTs = 0; }
  }

  playBtn.addEventListener('click', function () {
    started = true;
    if (playing) pause(); else play();
  });

  bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect();
    var ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    started = true;
    seek(ratio * TOTAL);
    if (!playing) play();
  });

  // Autoplay once, when the demo scrolls into view.
  if (reduceMotion) {
    t = TOTAL;
    render(t);
  } else if ('IntersectionObserver' in window) {
    resetOneShots();
    render(0);
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (seen) return;
        if (en.isIntersecting) {
          seen = true;
          started = true;
          play();
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(root);
  } else {
    resetOneShots();
    render(0);
    started = true;
    play();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && playing) pause();
  });

  // Keep the pointer on target if the layout changes size (rotate / resize).
  window.addEventListener('resize', function () {
    if (!playing) render(t);
  });
})();
