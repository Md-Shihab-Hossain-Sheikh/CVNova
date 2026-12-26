// js/page-drawer.js
// CVNova — slide-out sidebar for pages that do not use the main app shell
// (builder.html, letter-builder.html).
//   • Swipe slightly from the left edge to the right -> sidebar opens.
//   • While a finger touches the sidebar it stays open; 5 seconds after the
//     finger lifts, it closes by itself.
//   • Menu button (☰) also opens it. Tap the backdrop, × or a link to close.

(function () {
  'use strict';

  if (document.getElementById('pdSidebar')) return;

  // Use the same sidebar look as the rest of the site.
  if (!document.querySelector('link[data-sidebar-css]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/sidebar.css';
    link.setAttribute('data-sidebar-css', '');
    document.head.appendChild(link);
  }

  function currentEmail() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.includes('-auth-token')) {
          var d = JSON.parse(localStorage.getItem(k));
          var u = d && (d.user || (d.currentSession && d.currentSession.user));
          if (u && u.email) return String(u.email).trim().toLowerCase();
        }
      }
    } catch (e) {}
    return '';
  }
  function signedIn() { return !!currentEmail(); }
  var OWNER_EMAILS = ['mdshihabshak62@gmail.com'];

  var guestLinks = [
    { href: './', label: 'Home', icon: '🏠' },
    { href: 'templates', label: 'CV Templates', icon: '🎨' },
    { href: 'letters', label: 'Letters & Applications', icon: '📝' },
    { href: 'builder', label: 'Resume Builder', icon: '✏️' },
    { href: 'history', label: 'History', icon: '🕘' },
    { href: 'pricing', label: 'Pricing', icon: '💳' }
  ];
  var appLinks = [
    { href: 'dashboard', label: 'Dashboard', icon: '📊' },
    { href: 'templates', label: 'CV Templates', icon: '🎨' },
    { href: 'letters', label: 'Letters & Applications', icon: '📝' },
    { href: 'builder', label: 'Resume Builder', icon: '✏️' },
    { href: 'history', label: 'History', icon: '🕘' },
    { href: 'profile', label: 'Profile', icon: '👤' },
    { href: 'settings', label: 'Settings', icon: '⚙️' }
  ];
  var links = signedIn() ? appLinks.slice() : guestLinks;
  if (signedIn() && OWNER_EMAILS.indexOf(currentEmail()) !== -1) {
    links.push({ href: 'admin', label: 'Admin panel', icon: '🛡️' });
  }

  var aside = document.createElement('aside');
  aside.className = 'app-sidebar pd-sidebar';
  aside.id = 'pdSidebar';
  aside.setAttribute('aria-label', 'Main navigation');
  aside.innerHTML =
    '<div class="sb-head">' +
      '<a href="./" class="brand"><span class="brand-mark">CV</span><span>CVNova</span></a>' +
      '<button type="button" class="sb-close" id="pdClose" aria-label="Close menu">×</button>' +
    '</div>' +
    '<nav class="sb-nav">' +
      '<div class="sb-group"><div class="sb-label">Menu</div>' +
        links.map(function (l) {
          return '<a href="' + l.href + '" class="sb-link"><span class="ico" aria-hidden="true">' + l.icon + '</span><span>' + l.label + '</span></a>';
        }).join('') +
      '</div>' +
    '</nav>';
  document.body.insertBefore(aside, document.body.firstChild);

  var backdrop = document.createElement('div');
  backdrop.className = 'sb-backdrop pd-backdrop';
  backdrop.id = 'pdBackdrop';
  document.body.appendChild(backdrop);

  var topbar = document.querySelector('.builder-topbar');
  if (topbar) {
    var menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'pd-menu-btn';
    menuBtn.id = 'pdMenuBtn';
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.textContent = '☰';
    var host = topbar.querySelector('.btb-left') || topbar;
    host.insertBefore(menuBtn, host.firstChild);
  }

  var AUTO_MS = 5000;
  var autoTimer = null;
  var touching = false;
  function clearAuto() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  }
  function scheduleAuto() {
    clearAuto();
    if (touching) return;
    autoTimer = setTimeout(function () {
      if (!touching && aside.classList.contains('open')) close();
    }, AUTO_MS);
  }
  function holdOpen() {
    touching = true;
    clearAuto();
  }
  function releaseHold() {
    if (!touching) return;
    touching = false;
    if (aside.classList.contains('open')) scheduleAuto();
  }
  function open() {
    aside.classList.add('open');
    backdrop.classList.add('open');
    scheduleAuto();
  }
  function close() {
    clearAuto();
    touching = false;
    aside.classList.remove('open');
    backdrop.classList.remove('open');
  }

  var menuBtnEl = document.getElementById('pdMenuBtn');
  if (menuBtnEl) menuBtnEl.addEventListener('click', open);
  document.getElementById('pdClose').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  aside.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    else if (aside.classList.contains('open')) scheduleAuto();
  });

  // Hold open while a finger touches the sidebar; close 5s after it lifts.
  ['touchstart', 'pointerdown'].forEach(function (ev) {
    aside.addEventListener(ev, holdOpen, { passive: true });
  });
  ['touchend', 'touchcancel', 'pointerup', 'pointercancel'].forEach(function (ev) {
    document.addEventListener(ev, releaseHold, { passive: true });
  });
  ['pointermove', 'touchmove', 'scroll', 'wheel'].forEach(function (ev) {
    aside.addEventListener(ev, function () {
      if (!touching && aside.classList.contains('open')) scheduleAuto();
    }, { passive: true });
  });

  // Swipe from the left edge to the right -> open. Swipe left inside -> close.
  var swipeStart = null;
  var edge = 28;
  document.addEventListener('touchstart', function (e) {
    swipeStart = null;
    if (e.touches.length !== 1) return;
    var t = e.touches[0];
    var onField = e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]');
    if (!aside.classList.contains('open') && t.clientX <= edge && !onField) {
      swipeStart = { x: t.clientX, y: t.clientY, mode: 'open' };
    } else if (aside.classList.contains('open') && e.target && e.target.closest && e.target.closest('#pdSidebar')) {
      swipeStart = { x: t.clientX, y: t.clientY, mode: 'close' };
      scheduleAuto();
    }
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!swipeStart || e.touches.length !== 1) return;
    var t = e.touches[0];
    var dx = t.clientX - swipeStart.x;
    var dy = t.clientY - swipeStart.y;
    if (Math.abs(dy) > Math.abs(dx) + 12) { swipeStart = null; return; }
    if (swipeStart.mode === 'open' && dx > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swipeStart = null;
      open();
    } else if (swipeStart.mode === 'close' && dx < -46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swipeStart = null;
      close();
    }
  }, { passive: true });
  document.addEventListener('touchend', function () { swipeStart = null; }, { passive: true });
  document.addEventListener('touchcancel', function () { swipeStart = null; }, { passive: true });
})();
