// js/nav-fast.js
// CVNova — faster page changes.
// 1. Opens the next page in the background as soon as the visitor points at a
//    menu link, so the old page does not stay on screen for long.
// 2. Shows a thin progress bar at the top during the change.
// It only touches links inside this site. No data is sent anywhere.

(function () {
  if (window.__cvnovaNavFast) return;
  window.__cvnovaNavFast = true;

  /* ---------- thin top progress bar ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.nf-bar{position:fixed;top:0;left:0;right:0;height:3px;z-index:2147483600;',
    'background:transparent;pointer-events:none;opacity:0;transition:opacity .15s ease}',
    '.nf-bar.on{opacity:1}',
    '.nf-bar span{display:block;height:100%;width:0;border-radius:0 3px 3px 0;',
    'background:linear-gradient(90deg,#6366f1,#8b5cf6,#0ea5e9);transition:width .35s ease}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  var bar = document.createElement('div');
  bar.className = 'nf-bar';
  bar.innerHTML = '<span></span>';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(bar); });

  var fill = bar.firstChild;
  var hideTimer = null;

  function startBar() {
    if (!bar.isConnected) return;
    clearTimeout(hideTimer);
    bar.classList.add('on');
    fill.style.width = '18%';
    setTimeout(function () { fill.style.width = '62%'; }, 60);
    setTimeout(function () { fill.style.width = '86%'; }, 500);
    hideTimer = setTimeout(stopBar, 9000);
  }
  function stopBar() {
    clearTimeout(hideTimer);
    fill.style.width = '100%';
    setTimeout(function () {
      bar.classList.remove('on');
      fill.style.width = '0';
    }, 220);
  }
  window.addEventListener('pageshow', stopBar);

  /* ---------- background open (prefetch) ---------- */
  var seen = new Set();

  function sameSiteLink(a) {
    if (!a || !a.href) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download')) return null;
    var url;
    try { url = new URL(a.href); } catch (e) { return null; }
    if (url.origin !== location.origin) return null;
    if (url.pathname === location.pathname && url.search === location.search) return null;
    if (!/^https?:$/.test(url.protocol)) return null;
    return url;
  }

  function warm(target) {
    if (!target) return;
    var key = target.pathname + target.search;
    if (seen.has(key)) return;
    seen.add(key);
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = target.href;
    link.as = 'document';
    document.head.appendChild(link);
  }

  document.addEventListener('pointerover', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    warm(sameSiteLink(a));
  }, { passive: true });

  document.addEventListener('focusin', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    warm(sameSiteLink(a));
  });

  document.addEventListener('touchstart', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    warm(sameSiteLink(a));
  }, { passive: true });

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (!sameSiteLink(a)) return;
    warm(sameSiteLink(a));
    startBar();
  }, true);
})();
