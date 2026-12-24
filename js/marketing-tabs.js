// js/marketing-tabs.js
// CVNova — one part at a time on the marketing pages.
// A small tab bar lists the page parts. Tap one part: it opens and the others
// hide. Tap another: it opens and the first one hides. The page stays short.
(function () {
  'use strict';

  var PAGES = ['features', 'pricing', 'about', 'faq', 'companies', 'contact', 'letters', 'privacy', 'terms'];
  var MAX_LABEL = 16;

  function pageName() {
    var last = location.pathname.split('/').pop() || '';
    return last.replace(/\.html$/, '');
  }

  function hasHeading(el) {
    return !!el.querySelector('h2, h3, strong');
  }

  function labelOf(el, i) {
    var h = el.querySelector('h2, h3, strong');
    var text = h ? (h.textContent || '').replace(/\s+/g, ' ').trim() : '';
    if (!text) text = 'Part ' + (i + 1);
    if (text.length > MAX_LABEL) {
      var cut = text.slice(0, MAX_LABEL);
      var space = cut.lastIndexOf(' ');
      text = (space > 6 ? cut.slice(0, space) : cut).replace(/[.,:;—–-]$/, '') + '…';
    }
    return text;
  }

  /* The page parts: whole sections when the page has several, otherwise the
     big blocks inside the single section (card grid, FAQ list, CTA band). */
  function findParts() {
    var sections = Array.prototype.filter.call(
      document.querySelectorAll('section.section, .section'),
      function (s) { return hasHeading(s) && !s.classList.contains('home-perks'); }
    );
    if (sections.length >= 2) return sections;

    var box = document.querySelector('.section > .container') || document.querySelector('.section');
    if (!box) return [];

    var out = [];
    Array.prototype.forEach.call(box.children, function (el) {
      if (el.matches('.feature-grid')) {
        Array.prototype.forEach.call(el.children, function (card) {
          if (hasHeading(card)) out.push(card);
        });
      } else if (el.matches('.feature-detailed, .faq, .cta-band, .about-grid, .steps, .company-grid, .tpl-searchbar')) {
        if (hasHeading(el)) out.push(el);
      }
    });
    return out;
  }

  function build() {
    if (PAGES.indexOf(pageName()) === -1) return;
    if (document.querySelector('.mk-tabs')) return;

    var parts = findParts();
    if (parts.length < 2) return;

    var style = document.createElement('style');
    style.textContent = [
      '.mk-tabs{position:sticky;top:var(--sb-top,0px);z-index:110;display:flex;gap:8px;overflow-x:auto;',
      '-webkit-overflow-scrolling:touch;padding:8px 14px;margin:0 auto 6px;scrollbar-width:none;',
      'background:var(--bg-main,rgba(255,255,255,.92));border-bottom:1px solid var(--border,#e2e8f0)}',
      '.mk-tabs::-webkit-scrollbar{display:none}',
      '.mk-tab{flex:0 0 auto;border:1.5px solid var(--border,#e2e8f0);background:var(--surface,#fff);',
      'color:var(--text-soft,#334155);font:700 .82rem/1 Inter,system-ui,sans-serif;padding:10px 14px;',
      'border-radius:999px;cursor:pointer;white-space:nowrap;min-height:40px}',
      '.mk-tab[aria-selected="true"]{background:var(--primary,#6366f1);border-color:var(--primary,#6366f1);color:#fff}',
      '.mk-tab:active{transform:scale(.98)}',
      '[data-mk-hidden="1"]{display:none !important}',
      '@media (max-width:680px){.mk-tabs{padding:6px 10px}.mk-tab{font-size:.78rem;padding:9px 12px}}',
      '@media print{.mk-tabs{display:none !important}[data-mk-hidden="1"]{display:block !important}}'
    ].join('');
    document.head.appendChild(style);

    var bar = document.createElement('nav');
    bar.className = 'mk-tabs container';
    bar.setAttribute('aria-label', 'Page parts');
    bar.setAttribute('role', 'tablist');

    var buttons = [];
    function show(i) {
      parts.forEach(function (s, k) {
        if (k === i) s.removeAttribute('data-mk-hidden');
        else s.setAttribute('data-mk-hidden', '1');
      });
      buttons.forEach(function (b, k) {
        b.setAttribute('aria-selected', k === i ? 'true' : 'false');
        b.tabIndex = k === i ? 0 : -1;
      });
    }

    parts.forEach(function (el, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mk-tab';
      b.textContent = labelOf(el, i);
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () {
        show(i);
        var anchor = el.closest('.section') || el;
        var top = anchor.getBoundingClientRect().top + window.pageYOffset - (bar.offsetHeight + 12);
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        b.scrollIntoView({ inline: 'center', block: 'nearest' });
      });
      bar.appendChild(b);
      buttons.push(b);
    });

    var host = parts[0].closest('.section') || parts[0];
    host.parentNode.insertBefore(bar, host);

    show(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
