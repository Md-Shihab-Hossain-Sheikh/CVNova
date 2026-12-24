// js/app-home.js
// CVNova — small app-style shortcut tiles on the landing page.
// They show on phones only (see css/phone.css). The page already has the
// same links, so nothing is lost when this script does not run.
(function () {
  'use strict';

  function build() {
    if (!document.body || !document.body.classList.contains('page-landing')) return;
    if (document.querySelector('.app-quick')) return;

    var tiles = [
      ['builder', '📝', 'New CV'],
      ['templates', '🎨', 'Templates'],
      ['letters', '✉️', 'Letters'],
      ['companies', '🏢', 'Companies']
    ];

    var nav = document.createElement('nav');
    nav.className = 'container app-quick';
    nav.setAttribute('aria-label', 'Quick actions');

    tiles.forEach(function (t) {
      var a = document.createElement('a');
      a.className = 'aq-tile';
      a.href = t[0];
      var ic = document.createElement('span');
      ic.className = 'aq-ico';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = t[1];
      var label = document.createElement('span');
      label.textContent = t[2];
      a.appendChild(ic);
      a.appendChild(label);
      nav.appendChild(a);
    });

    var hero = document.querySelector('.page-landing .hero');
    if (hero && hero.parentNode) {
      hero.parentNode.insertBefore(nav, hero.nextSibling);
    } else {
      document.body.insertBefore(nav, document.body.firstChild);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
