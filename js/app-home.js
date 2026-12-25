// js/app-home.js
// CVNova — small app-style shortcut tiles on the landing page, plus a small
// demo strip for the 1,000 book-format CVs (CV-001 … CV-1000).
// The tiles show on phones only (see css/phone.css). The page already has the
// same links, so nothing is lost when this script does not run.
(function () {
  'use strict';

  var DEMOS = [
    ['bk-001', 'CV-001', 'Md. Belal Hossain'],
    ['bk-002', 'CV-002', 'Md. Belal Hossain'],
    ['bk-003', 'CV-003', 'Md. Belal Hossain'],
    ['bk-004', 'CV-004', 'Md. Belal Hossain']
  ];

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

    buildBookDemos();
  }

  // Four ready-made book-format CVs, shown with their real live preview.
  function buildBookDemos() {
    if (document.getElementById('bookCvDemos')) return;

    var section = document.createElement('section');
    section.className = 'section section-sm';
    section.id = 'bookCvDemos';

    var wrap = document.createElement('div');
    wrap.className = 'container';

    var head = document.createElement('div');
    head.className = 'section-head';
    head.innerHTML =
      '<span class="eyebrow">New · Book format</span>' +
      '<h2 class="mt-4">Standard CV format, <span class="gradient-text">ready to edit</span></h2>' +
      '<p class="lead">1,000 new designs. Each one follows the standard order: objectives, personal information, academic qualification, computer literacy, experience, references.</p>';

    var grid = document.createElement('div');
    grid.className = 'template-grid';
    grid.id = 'bookDemoGrid';

    DEMOS.forEach(function (d) {
      var id = d[0];
      var card = document.createElement('article');
      card.className = 'template-card';
      card.dataset.previewTpl = id;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', 'Preview ' + d[1]);
      card.innerHTML =
        '<div class="tpl-thumb" data-tpl-id="' + id + '">' +
          '<span class="tpl-live-badge">Live preview</span>' +
          '<span class="tpl-zoom-hint">Click to see full CV</span>' +
        '</div>' +
        '<div class="template-info">' +
          '<div><div class="name">' + d[1] + '</div><div class="cat">Book format</div></div>' +
          '<span class="tpl-pop">★ 96</span>' +
        '</div>' +
        '<div class="template-cta">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-preview-tpl="' + id + '">Preview</button>' +
          '<a href="builder?t=' + id + '" class="btn btn-primary btn-sm">Use template</a>' +
        '</div>';
      grid.appendChild(card);
    });

    var more = document.createElement('div');
    more.className = 'tpl-more-links';
    more.style.cssText = 'text-align:center;margin-top:18px';
    more.innerHTML = '<a href="templates" class="btn btn-secondary">See all 1,000 book CVs →</a>';

    wrap.appendChild(head);
    wrap.appendChild(grid);
    wrap.appendChild(more);
    section.appendChild(wrap);

    var anchor = document.getElementById('template-preview');
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor.nextSibling);
    } else {
      document.body.appendChild(section);
    }

    // Fill the live previews. The module is already loaded on the landing page.
    import('./template-preview.js').then(function (m) {
      m.hydrateTemplateThumbs(grid);
      m.bindPreviewTriggers(grid);
      requestAnimationFrame(function () { m.fitAllThumbs(grid); });
      grid.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target.closest('.template-card');
        if (!card || e.target !== card) return;
        e.preventDefault();
        m.openTemplatePreview(card.dataset.previewTpl);
      });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
