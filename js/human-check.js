// js/human-check.js
// CVNova — human check gate.
// Before a page opens, the visitor must slide the button to the right.
// The check passes once per browser tab/session (sessionStorage).
// Loaded in <head> on every page by a plain <script> tag.

(function () {
  'use strict';

  var KEY = 'cvnova_human_ok';
  var root = document.documentElement;
  var done = false;
  var mounted = false;
  var x = 0;
  var maxX = 0;
  var dragging = false;
  var startX = 0;
  var startLeft = 0;
  var overlay = null;
  var handle = null;
  var track = null;
  var fill = null;
  var title = null;
  var desc = null;

  function alreadyOk() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markOk() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }

  if (alreadyOk()) return;

  // Hide the page at once, so no content shows before the check.
  root.classList.add('hc-locked');

  var CSS = [
    'html.hc-locked body{visibility:hidden !important}',
    '.hc-overlay{position:fixed;inset:0;z-index:2147483000;visibility:visible !important;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.74);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;opacity:1;transition:opacity .2s ease}',
    '.hc-overlay.hc-fade{opacity:0}',
    '.hc-card{width:100%;max-width:420px;background:#fff;border-radius:22px;padding:26px 22px 20px;box-shadow:0 24px 60px rgba(2,6,23,.35);text-align:center;border:1px solid rgba(99,102,241,.16)}',
    '.hc-brand{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:.95rem;color:#334155;margin-bottom:12px}',
    '.hc-mark{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:.72rem;font-weight:800}',
    '.hc-shield{width:56px;height:56px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:rgba(99,102,241,.12);color:#4f46e5;font-size:1.6rem;line-height:1}',
    '.hc-card h2{margin:0 0 8px;font-size:1.22rem;font-weight:800;letter-spacing:-.01em}',
    '.hc-card p{margin:0 0 18px;font-size:.93rem;line-height:1.5;color:#475569}',
    '.hc-track{position:relative;height:58px;border-radius:999px;background:#eef2ff;border:1px solid #c7d2fe;overflow:hidden;user-select:none;-webkit-user-select:none}',
    '.hc-track-text{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.9rem;font-weight:700;color:#6366f1;letter-spacing:.02em;padding:0 60px;pointer-events:none}',
    '.hc-fill{position:absolute;left:0;top:0;bottom:0;width:58px;background:linear-gradient(135deg,rgba(99,102,241,.18),rgba(139,92,246,.22));pointer-events:none}',
    '.hc-handle{position:absolute;left:4px;top:4px;width:50px;height:50px;border-radius:50%;border:none;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:1.25rem;font-weight:800;cursor:grab;touch-action:none;box-shadow:0 6px 16px rgba(99,102,241,.4);display:grid;place-items:center;padding:0}',
    '.hc-handle:active{cursor:grabbing}',
    '.hc-handle:focus-visible{outline:3px solid #a5b4fc;outline-offset:3px}',
    '.hc-handle.hc-anim{transition:transform .2s ease}',
    '.hc-fill.hc-anim{transition:width .2s ease}',
    '.hc-track.hc-ok{background:#dcfce7;border-color:#86efac}',
    '.hc-track.hc-ok .hc-track-text{color:#15803d}',
    '.hc-track.hc-ok .hc-fill{background:linear-gradient(135deg,rgba(16,185,129,.25),rgba(34,197,94,.3))}',
    '.hc-track.hc-ok .hc-handle{background:linear-gradient(135deg,#10b981,#22c55e);box-shadow:0 6px 16px rgba(16,185,129,.4);cursor:default}',
    '.hc-card .hc-hint{margin:12px 0 0;font-size:.78rem;color:#64748b}',
    '.hc-overlay.hc-shake .hc-card{animation:hc-shake .3s ease}',
    '@keyframes hc-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '@media (prefers-color-scheme:dark){',
    '.hc-card{background:#0f172a;color:#f1f5f9;border-color:rgba(148,163,184,.25)}',
    '.hc-brand{color:#cbd5e1}',
    '.hc-card p{color:#94a3b8}',
    '.hc-track{background:#1e1b4b;border-color:#4338ca}',
    '.hc-track-text{color:#c7d2fe}',
    '.hc-card .hc-hint{color:#94a3b8}',
    '.hc-shield{background:rgba(99,102,241,.2);color:#c7d2fe}',
    '}',
    'html[data-theme="dark"] .hc-card{background:#0f172a;color:#f1f5f9;border-color:rgba(148,163,184,.25)}',
    'html[data-theme="dark"] .hc-brand{color:#cbd5e1}',
    'html[data-theme="dark"] .hc-card p{color:#94a3b8}',
    'html[data-theme="dark"] .hc-track{background:#1e1b4b;border-color:#4338ca}',
    'html[data-theme="dark"] .hc-track-text{color:#c7d2fe}',
    'html[data-theme="dark"] .hc-card .hc-hint{color:#94a3b8}',
    'html[data-theme="dark"] .hc-shield{background:rgba(99,102,241,.2);color:#c7d2fe}',
    '@media (prefers-reduced-motion:reduce){.hc-handle.hc-anim,.hc-fill.hc-anim,.hc-overlay{transition:none}.hc-overlay.hc-shake .hc-card{animation:none}}'
  ].join('\n');

  function addStyle() {
    var st = document.createElement('style');
    st.id = 'hcStyle';
    st.textContent = CSS;
    (document.head || root).appendChild(st);
  }

  function setX(v, animate) {
    if (!handle || !track) return;
    if (animate) {
      handle.classList.add('hc-anim');
      if (fill) fill.classList.add('hc-anim');
      setTimeout(function () {
        if (handle) handle.classList.remove('hc-anim');
        if (fill) fill.classList.remove('hc-anim');
      }, 230);
    }
    x = Math.max(0, Math.min(maxX, v));
    handle.style.transform = 'translateX(' + x + 'px)';
    if (fill) fill.style.width = (x + handle.offsetWidth) + 'px';
  }

  function calcMax() {
    if (!track || !handle) return;
    maxX = Math.max(0, track.clientWidth - handle.offsetWidth - 8);
  }

  function succeed() {
    if (done) return;
    done = true;
    dragging = false;
    markOk();
    if (handle) {
      handle.textContent = '✓';
      handle.style.transform = 'translateX(' + maxX + 'px)';
      handle.setAttribute('aria-label', 'Verified');
    }
    if (fill) fill.style.width = '100%';
    if (track) {
      track.classList.add('hc-ok');
      var t = track.querySelector('.hc-track-text');
      if (t) t.textContent = 'Verified';
    }
    if (title) title.textContent = 'You are human ✓';
    if (desc) desc.textContent = 'Opening CVNova…';
    finish();
  }

  function finish() {
    root.classList.remove('hc-locked');
    if (!overlay) return;
    var el = overlay;
    overlay = null;
    el.classList.add('hc-fade');
    setTimeout(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }, 230);
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (handle) handle.classList.remove('hc-anim');
    if (done) return;
    if (maxX > 0 && x >= maxX * 0.9) {
      succeed();
    } else {
      setX(0, true);
      if (overlay) {
        overlay.classList.add('hc-shake');
        setTimeout(function () { if (overlay) overlay.classList.remove('hc-shake'); }, 320);
        if (desc) desc.textContent = 'Almost there. Slide the button all the way to the right.';
      }
    }
  }

  function build() {
    try {
      if (!document.getElementById('hcStyle')) addStyle();

      overlay = document.createElement('div');
      overlay.className = 'hc-overlay';
      overlay.id = 'hcOverlay';
      overlay.innerHTML =
        '<div class="hc-card" role="dialog" aria-modal="true" aria-labelledby="hcTitle" aria-describedby="hcDesc">' +
          '<div class="hc-brand"><span class="hc-mark">CV</span> CVNova</div>' +
          '<div class="hc-shield" aria-hidden="true">🛡️</div>' +
          '<h2 id="hcTitle">Quick human check</h2>' +
          '<p id="hcDesc">Slide the button all the way to the right to open the site.</p>' +
          '<div class="hc-track" id="hcTrack">' +
            '<span class="hc-track-text">Slide to verify →</span>' +
            '<div class="hc-fill"></div>' +
            '<button type="button" class="hc-handle" id="hcHandle" aria-label="Slide to verify">→</button>' +
          '</div>' +
          '<p class="hc-hint">Use your finger, mouse or the right arrow key. You only need to do this once per visit.</p>' +
        '</div>';

      root.appendChild(overlay);
      mounted = true;

      track = overlay.querySelector('.hc-track');
      handle = overlay.querySelector('.hc-handle');
      fill = overlay.querySelector('.hc-fill');
      title = overlay.querySelector('#hcTitle');
      desc = overlay.querySelector('#hcDesc');

      calcMax();
      setX(0);

      handle.addEventListener('pointerdown', function (e) {
        if (done || (e.button !== undefined && e.button !== 0)) return;
        e.preventDefault();
        dragging = true;
        try { handle.setPointerCapture(e.pointerId); } catch (err) {}
        handle.classList.remove('hc-anim');
        if (fill) fill.classList.remove('hc-anim');
        startX = e.clientX;
        startLeft = x;
        try { handle.focus({ preventScroll: true }); } catch (err) {}
      });
      handle.addEventListener('pointermove', function (e) {
        if (!dragging || done) return;
        setX(startLeft + (e.clientX - startX));
      });
      handle.addEventListener('pointerup', endDrag);
      handle.addEventListener('pointercancel', endDrag);
      handle.addEventListener('lostpointercapture', endDrag);

      handle.addEventListener('keydown', function (e) {
        if (done) return;
        if (e.key === 'ArrowRight' || e.key === 'End' || e.key === ' ') {
          e.preventDefault();
          setX(maxX);
          succeed();
        }
      });

      window.addEventListener('resize', function () {
        if (done || dragging) return;
        calcMax();
        setX(x);
      });
    } catch (err) {
      // Never leave the site locked because of a script problem.
      finish();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }

  // Safety net: if the overlay did not mount in time, open the site anyway.
  setTimeout(function () {
    if (!mounted) root.classList.remove('hc-locked');
  }, 5000);
})();
