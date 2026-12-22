// js/cv-demo.js
// CVNova — builds the home-page demo "video" with code.
// It plays a short, silent walkthrough: fill the form, watch the CV update
// live, then click Download PDF. No video file is needed.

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

  var DATA = {
    name: 'Shihab Hossain',
    title: 'Full Stack Developer',
    summary: 'Full Stack Developer with 4 years of experience building fast, friendly web apps.',
    skills: ['React', 'Node.js', 'MongoDB']
  };

  // Timeline (seconds)
  var T = {
    name: [1.0, 2.6],
    title: [2.8, 4.2],
    summary: [4.4, 8.6],
    chip: [9.0, 9.55, 10.1],
    pointerIn: 10.7,
    pointerMove: [10.8, 11.75],
    press: 11.8,
    click: 12.1,
    end: 12.9,
    total: 15.2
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
  var clicked = false;
  var chipEls = [];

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

  function resetOneShots() {
    clicked = false;
    dlBtn.classList.remove('dp-clicked', 'dp-done');
    ripple.classList.remove('dp-go');
    pdfStamp.classList.remove('dp-show');
    avatar.classList.remove('dp-pop');
    endCard.classList.remove('dp-show');
    pointer.classList.remove('dp-press');
    dlLabel.textContent = 'Download PDF';
  }

  function render(time) {
    // Form + CV previews
    var n = typed(DATA.name, T.name, time);
    var ti = typed(DATA.title, T.title, time);
    var su = typed(DATA.summary, T.summary, time);

    setField(fieldName, nameVal, n, 'Type your name…', time >= 0.8 && time < T.title[0]);
    setField(fieldTitle, titleVal, ti, 'Type your job title…', time >= T.title[0] && time < T.summary[0]);
    setField(fieldSummary, summaryVal, su, 'Write 2 lines about you…', time >= T.summary[0] && time < T.chip[0]);

    docName.textContent = n || 'Your Name';
    docRole.textContent = ti || 'Job title';
    docSummary.textContent = su || 'Your summary appears here as you type.';

    // Avatar pops when the name starts.
    if (time >= T.name[0] && time < T.title[0]) avatar.classList.add('dp-pop');
    else if (time >= T.title[0]) avatar.classList.remove('dp-pop');

    // Skill chips
    for (var i = 0; i < chipEls.length; i++) {
      chipEls[i].classList.toggle('dp-show', time >= T.chip[i]);
    }

    // Going back before the click (seek or replay): clear the click result.
    if (clicked && time < T.click) {
      resetOneShots();
      clicked = false;
    }

    // Pointer position
    var showPtr = time >= T.pointerIn;
    pointer.classList.toggle('dp-show', showPtr);
    var pressed = time >= T.press && time < T.press + 0.25;
    pointer.classList.toggle('dp-press', pressed);

    if (time < T.click && time >= T.press - 0.02 && time < T.click) {
      dlBtn.classList.add('dp-clicked');
    } else if (!clicked) {
      dlBtn.classList.remove('dp-clicked');
    }

    if (showPtr) {
      var sRect = stage.getBoundingClientRect();
      var bRect = dlBtn.getBoundingClientRect();
      var isMobile = window.getComputedStyle(dlBtn).display === 'none' || bRect.width === 0;
      var tx, ty, sx, sy;
      if (isMobile) {
        tx = sRect.width - 46;
        ty = sRect.height - 46;
        sx = sRect.width - 16;
        sy = sRect.height - 8;
      } else {
        tx = bRect.left - sRect.left + bRect.width * 0.62;
        ty = bRect.top - sRect.top + bRect.height * 0.55;
        sx = sRect.width - 16;
        sy = sRect.height - 8;
      }
      var p = ease(clamp((time - T.pointerMove[0]) / (T.pointerMove[1] - T.pointerMove[0]), 0, 1));
      var px = sx + (tx - sx) * p;
      var py = sy + (ty - sy) * p;
      pointer.style.transform = 'translate(' + Math.round(px - 2) + 'px,' + Math.round(py - 2) + 'px) scale(' + (pressed ? 0.82 : 1) + ')';

      if (ripple && time >= T.click) {
        ripple.style.left = Math.round(tx) + 'px';
        ripple.style.top = Math.round(ty) + 'px';
      }
    }

    // Click result: PDF ready
    if (time >= T.click) {
      if (!clicked) {
        clicked = true;
        dlBtn.classList.remove('dp-clicked');
        dlBtn.classList.add('dp-done');
        dlLabel.textContent = 'Saved ✓';
        ripple.classList.add('dp-go');
        pdfStamp.classList.add('dp-show');
      }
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
    clicked = false;
    if (t >= T.click) clicked = false; // let render re-trigger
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
})();
