// js/nav-fast.js
// CVNova — progress bar for page changes.
// A measured test showed that opening pages early (prefetch) saved almost
// nothing, so this file no longer does that. It only shows a thin bar at the
// top while the next page loads, then removes it.

(function () {
  if (window.__cvnovaNavFast) return;
  window.__cvnovaNavFast = true;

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

  function start() {
    if (!bar.isConnected) return;
    clearTimeout(hideTimer);
    bar.classList.add('on');
    fill.style.width = '18%';
    setTimeout(function () { fill.style.width = '62%'; }, 60);
    setTimeout(function () { fill.style.width = '86%'; }, 400);
    hideTimer = setTimeout(stop, 9000);
  }
  function stop() {
    clearTimeout(hideTimer);
    fill.style.width = '100%';
    setTimeout(function () {
      bar.classList.remove('on');
      fill.style.width = '0';
    }, 200);
  }
  window.addEventListener('pageshow', stop);

  function sameSiteLink(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    var url;
    try { url = new URL(a.href); } catch (e) { return false; }
    if (url.origin !== location.origin) return false;
    if (!/^https?:$/.test(url.protocol)) return false;
    return true;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!sameSiteLink(a)) return;
    start();
  }, true);
})();
