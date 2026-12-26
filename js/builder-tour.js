// js/builder-tour.js
// CVNova — a short guided tour of the editor (CV builder and letter builder).
// It puts a spotlight on the real buttons and says, in one or two lines, what
// each one does. The user can go back, go next, or skip at any time.
// The tour stays done after the first time: it is saved in this browser.
// Start it again from the "Take a tour" button.
(function () {
  'use strict';
  if (window.CVNovaTour) return;

  var KEY = 'cvnova-tour-done-v1';
  var isLetter = Boolean(document.getElementById('letterForm'));

  var CSS = `
  .ctv-hole{position:absolute;z-index:100000;border-radius:14px;pointer-events:none;
    box-shadow:0 0 0 9999px rgba(15,23,42,.72),0 0 0 3px rgba(99,102,241,.95);
    transition:left .18s ease,top .18s ease,width .18s ease,height .18s ease}
  .ctv-tip{position:absolute;z-index:100001;width:min(320px,calc(100vw - 24px));border-radius:16px;
    padding:13px 14px 11px;background:#fff;color:#0f172a;border:1px solid #e2e8f0;
    box-shadow:0 20px 46px rgba(15,23,42,.34);font-family:Inter,system-ui,sans-serif}
  .ctv-tip h3{margin:0 0 4px;font-size:.95rem;display:flex;align-items:center;gap:6px}
  .ctv-tip h3 span{font:700 .7rem Inter,system-ui,sans-serif;color:#4f46e5;background:#eef2ff;
    border-radius:999px;padding:3px 8px}
  .ctv-tip p{margin:0 0 10px;font-size:.85rem;line-height:1.5;color:#334155}
  .ctv-tip .ctv-bn{display:block;margin-top:4px;color:#64748b;font-size:.8rem}
  .ctv-row{display:flex;gap:7px;align-items:center}
  .ctv-row button{border:0;border-radius:10px;padding:9px 12px;min-height:40px;cursor:pointer;
    font:700 .84rem Inter,system-ui,sans-serif}
  .ctv-next{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff}
  .ctv-back{background:#f1f5f9;color:#0f172a;border:1px solid #e2e8f0 !important}
  .ctv-skip{margin-left:auto;background:transparent;color:#64748b;font-weight:600}
  .ctv-dots{margin-left:auto;font:600 .74rem Inter,system-ui,sans-serif;color:#64748b}
  .ctv-invite{position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9998;
    display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px);
    padding:10px 12px;border-radius:14px;background:var(--surface,#fff);color:var(--text-main,#0f172a);
    border:1px solid #e2e8f0;box-shadow:0 12px 30px rgba(15,23,42,.18);font-family:Inter,system-ui,sans-serif}
  .ctv-invite strong{font-size:.85rem;display:block}
  .ctv-invite small{font-size:.74rem;color:#64748b}
  .ctv-invite button{border:0;border-radius:10px;padding:8px 12px;min-height:36px;cursor:pointer;
    font:700 .8rem Inter,system-ui,sans-serif}
  .ctv-invite .go{background:#4f46e5;color:#fff}
  .ctv-invite .no{background:transparent;color:#64748b}
  @media (max-width:600px){.ctv-invite{left:8px;right:8px;max-width:none}}
  @media print{.ctv-hole,.ctv-tip,.ctv-invite{display:none !important}}
  `;

  var STEPS = isLetter ? [
    {
      sel: '#letterForm details.form-step',
      title: 'Fill the letter step by step',
      text: 'Tap one step to open it. The other steps close, so the page stays easy to read on a phone.',
      bn: 'একটি ধাপে ট্যাপ করুন। বাকিগুলো বন্ধ হয়ে যায়, তাই ফোনে পড়তে সহজ।'
    },
    {
      sel: '#letterPreviewStage',
      title: 'Your A4 letter, live',
      text: 'The paper is always A4. What you see here is exactly what the PDF shows.',
      bn: 'কাগজ সবসময় A4। এখানে যা দেখছেন, পিডিএফেও ঠিক তাই থাকবে।'
    },
    {
      sel: '.ls-color-card',
      title: 'Colour is optional',
      text: 'Keep it plain black and white, or pick one colour. The PDF uses the same colour.',
      bn: 'সাদা-কালো রাখুন, বা একটি রঙ বাছুন। পিডিএফেও সেই রঙ থাকবে।'
    },
    {
      sel: '#letterDownloadBtn',
      title: 'Download the PDF',
      text: 'Tap here to download. The file is a clean A4 PDF with no watermark.',
      bn: 'এখানে চাপলে ডাউনলোড হবে। ফাইলটি পরিষ্কার A4 পিডিএফ, কোনো ওয়াটারমার্ক নেই।'
    }
  ] : [
    {
      sel: '#builderChecklist',
      title: 'Start with the checklist',
      text: 'The checklist shows what is still missing. Tap any line to jump to that part of the form.',
      bn: 'চেকলিস্টে দেখায় কী বাকি। যেকোনো লাইনে চাপলে সেই অংশে চলে যাবে।'
    },
    {
      sel: '#p_fullName',
      title: 'Step 1 — your details',
      text: 'Type your name, job title, email and phone exactly as they should print on the CV.',
      bn: 'নাম, পদবি, ইমেইল ও ফোন ঠিক যেভাবে ছাপা হবে সেভাবে লিখুন।'
    },
    {
      sel: '.photo-upload',
      title: 'Step 2 — your photo',
      text: 'Upload one clear face photo. The site makes it smaller by itself.',
      bn: 'একটি পরিষ্কার মুখের ছবি দিন। সাইট নিজেই ছবি ছোট করে নেয়।'
    },
    {
      sel: '#sectionsForm',
      title: 'Step 3 — the main text',
      text: 'Replace the example lines with your own. Use ✨ to write a line with AI, or + Add for a new section.',
      bn: 'উদাহরণ লেখা মুছে নিজের তথ্য দিন। ✨ দিয়ে এআই লেখাবে, + Add দিয়ে নতুন অংশ যোগ হবে।'
    },
    {
      sel: '.builder-preview-wrap',
      title: 'Your A4 preview',
      text: 'This is the paper. It always stays on one A4 page, and the PDF looks the same.',
      bn: 'এটি কাগজ। সবসময় এক A4 পেজে থাকে, পিডিএফও একই রকম দেখায়।'
    },
    {
      sel: '#customizeBtn',
      title: 'Change the style',
      text: 'Pick a colour, font or layout here. Changing the design is free.',
      bn: 'এখানে রঙ, ফন্ট বা লেআউট বদলান। ডিজাইন বদলানো ফ্রি।'
    },
    {
      sel: '#scoreBtn',
      title: 'Check the score',
      text: 'Before you download, CVNova gives your CV a score and says what to fix.',
      bn: 'ডাউনলোডের আগে সিভিএনোভা স্কোর দেয় এবং কী ঠিক করতে হবে বলে দেয়।'
    },
    {
      sel: '#downloadBtn',
      title: 'Download the PDF',
      text: 'Tap here to download. The PDF is A4 and matches the preview. Free downloads carry a small CVNova watermark.',
      bn: 'এখানে চাপলে ডাউনলোড হবে। পিডিএফ A4 এবং প্রিভিউর মতোই। ফ্রি ডাউনলোডে ছোট ওয়াটারমার্ক থাকে।'
    }
  ];

  var hole = null, tip = null, index = 0, open = false, lastFocus = null;

  function addStyle() {
    if (document.getElementById('cvTourCss')) return;
    var st = document.createElement('style');
    st.id = 'cvTourCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }

  function target(step) {
    if (!step) return null;
    var el = document.querySelector(step.sel);
    return visible(el) ? el : null;
  }

  function build() {
    addStyle();
    hole = document.createElement('div');
    hole.className = 'ctv-hole';
    tip = document.createElement('div');
    tip.className = 'ctv-tip';
    tip.setAttribute('role', 'dialog');
    tip.setAttribute('aria-modal', 'false');
    tip.setAttribute('aria-label', 'Guided tour');
    document.body.appendChild(hole);
    document.body.appendChild(tip);
    tip.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tour]');
      if (!b) return;
      var act = b.getAttribute('data-tour');
      if (act === 'next') next();
      else if (act === 'back') prev();
      else finish();
    });
  }

  function place() {
    var step = STEPS[index];
    var el = target(step);
    if (!el) { next(); return; }
    // If the step was skipped because it is hidden, index moved; guard again.
    step = STEPS[index];
    el = target(step);
    if (!el) { finish(); return; }

    var r = el.getBoundingClientRect();
    var pad = 6;
    var top = r.top + window.scrollY - pad;
    var left = r.left + window.scrollX - pad;
    hole.style.top = Math.max(0, top) + 'px';
    hole.style.left = Math.max(0, left) + 'px';
    hole.style.width = Math.min(window.innerWidth - 8, r.width + pad * 2) + 'px';
    hole.style.height = Math.min(window.innerHeight - 8, r.height + pad * 2) + 'px';

    tip.innerHTML =
      '<h3><span>' + (index + 1) + '/' + STEPS.length + '</span>' +
      escapeHtml(step.title) + '</h3>' +
      '<p>' + escapeHtml(step.text) + '<span class="ctv-bn" lang="bn">' + escapeHtml(step.bn || '') + '</span></p>' +
      '<div class="ctv-row">' +
      (index > 0 ? '<button type="button" class="ctv-back" data-tour="back">Back</button>' : '') +
      '<button type="button" class="ctv-next" data-tour="next">' + (index === STEPS.length - 1 ? 'Finish' : 'Next') + '</button>' +
      '<button type="button" class="ctv-skip" data-tour="skip">Skip tour</button>' +
      '</div>';

    // Place the tip under the target when there is room, else above it.
    var tw = Math.min(320, window.innerWidth - 24);
    var th = tip.offsetHeight || 180;
    var below = r.bottom + 14;
    var above = r.top - th - 14;
    var ty = below + th < window.innerHeight - 10 ? below : Math.max(10, above);
    var tx = Math.min(Math.max(10, r.left + r.width / 2 - tw / 2), window.innerWidth - tw - 10);
    // The tip is placed on the page (absolute), so add the scroll offset.
    tip.style.top = (ty + window.scrollY) + 'px';
    tip.style.left = (tx + window.scrollX) + 'px';

    var nextBtn = tip.querySelector('[data-tour="next"]');
    if (nextBtn) nextBtn.focus({ preventScroll: true });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function scrollToTarget(step) {
    var el = target(step);
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.6 || r.bottom < 80) {
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); }
    }
    // Open the step that holds the field, so the highlight is not hidden.
    var det = el.closest && el.closest('details.form-step');
    if (det && !det.open) det.open = true;
  }

  function show(i) {
    index = Math.max(0, Math.min(STEPS.length - 1, i));
    scrollToTarget(STEPS[index]);
    // Wait for the smooth scroll and the open step to settle.
    setTimeout(place, 260);
    setTimeout(place, 620);
  }

  function next() {
    if (index >= STEPS.length - 1) { finish(); return; }
    var i = index + 1;
    // Skip steps whose target is not on this page or is hidden.
    while (i < STEPS.length && !target(STEPS[i])) i++;
    if (i >= STEPS.length) { finish(); return; }
    show(i);
  }

  function prev() {
    var i = index - 1;
    while (i >= 0 && !target(STEPS[i])) i--;
    if (i < 0) return;
    show(i);
  }

  function finish() {
    if (!open) return;
    open = false;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    if (hole) hole.remove();
    if (tip) tip.remove();
    hole = null; tip = null;
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', place, true);
    var invite = document.getElementById('ctvInvite');
    if (invite) invite.remove();
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); finish(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  }

  function start() {
    if (open) return;
    if (!STEPS.some(function (s) { return target(s); })) return;
    var inviteBox = document.getElementById('ctvInvite');
    if (inviteBox) inviteBox.remove();
    open = true;
    lastFocus = document.activeElement;
    build();
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    var i = 0;
    while (i < STEPS.length && !target(STEPS[i])) i++;
    show(i);
  }

  function done() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; }
  }

  function invite() {
    if (done() || document.getElementById('ctvInvite')) return;
    var box = document.createElement('div');
    box.className = 'ctv-invite';
    box.id = 'ctvInvite';
    box.setAttribute('role', 'status');
    box.innerHTML =
      '<div><strong>New here? Take a 1-minute tour</strong>' +
      '<small lang="bn">নতুন? এক মিনিটের ট্যুর দেখুন</small></div>' +
      '<button type="button" class="go">Start tour</button>' +
      '<button type="button" class="no">Skip</button>';
    box.querySelector('.go').addEventListener('click', function () { box.remove(); start(); });
    box.querySelector('.no').addEventListener('click', function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      box.remove();
    });
    document.body.appendChild(box);
  }

  window.CVNovaTour = { start: start, finish: finish, invite: invite };

  function boot() {
    var btn = document.getElementById('takeTourBtn');
    if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); start(); });
    if (!done()) setTimeout(invite, 2200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
