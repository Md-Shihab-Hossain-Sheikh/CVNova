// js/first-cv.js
// CVNova — first CV guide for new users.
//
// What it does:
// 1. A new visitor gets one offer: "Build my first CV — step by step".
// 2. The offer opens the CV builder with a full-screen guide.
// 3. The guide asks one thing at a time (CV type, name, contact, summary,
//    education, skills, latest job, photo) and says exactly what to write
//    in each box.
// 4. At the end it writes everything into the real CV and opens the FREE PDF
//    with the CVNova watermark. No payment, no sign-in.
// 5. The guide never shows again after it is finished or skipped.
//
// It writes into the normal builder fields, so the builder stays the single
// owner of the CV data.
(function () {
  'use strict';
  if (window.CVNovaFirstCV) return;

  var DONE = 'cvnova-firstcv-done-v2';
  var params = new URLSearchParams(location.search);
  var isBuilder = Boolean(document.getElementById('sectionsForm'));
  var wantGuide = params.get('firstcv') === '1' || params.get('onb') === '1';

  /* ---------------- new user check ---------------- */

  function hasOwnCV() {
    try {
      if (localStorage.getItem('cvnova-resumes')) {
        var list = JSON.parse(localStorage.getItem('cvnova-resumes'));
        if (Array.isArray(list) && list.length) return true;
      }
      var keys = Object.keys(localStorage).filter(function (k) { return k.indexOf('cvnova-resume-data') === 0; });
      for (var i = 0; i < keys.length; i++) {
        var d = JSON.parse(localStorage.getItem(keys[i]) || 'null');
        var n = d && d.personal && String(d.personal.fullName || '').trim();
        if (n && !/^your name$/i.test(n)) return true;
      }
    } catch (e) {}
    return false;
  }

  function done() {
    try { return localStorage.getItem(DONE) === '1'; } catch (e) { return true; }
  }
  function markDone() {
    try { localStorage.setItem(DONE, '1'); } catch (e) {}
  }

  /* ---------------- styles ---------------- */

  var CSS = '\
.fc-scrim{position:fixed;inset:0;z-index:100060;background:rgba(15,23,42,.55);backdrop-filter:blur(2px);\
  display:flex;align-items:center;justify-content:center;padding:14px;font-family:Inter,system-ui,sans-serif}\
.fc-card{width:min(520px,100%);max-height:calc(100vh - 28px);display:flex;flex-direction:column;overflow:hidden;\
  border-radius:20px;background:var(--surface,#fff);color:var(--text-main,#0f172a);border:1px solid #e2e8f0;\
  box-shadow:0 28px 70px rgba(15,23,42,.4)}\
.fc-top{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}\
.fc-badge{font:700 .68rem Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#4f46e5;\
  background:#eef2ff;border-radius:999px;padding:4px 9px}\
.fc-count{margin-left:auto;font:600 .74rem Inter,system-ui,sans-serif;color:#64748b}\
.fc-x{border:0;background:transparent;color:#64748b;font-size:1.4rem;line-height:1;cursor:pointer;padding:0 4px}\
.fc-bar{height:5px;margin:0 14px;border-radius:999px;background:#e5e7eb;overflow:hidden}\
.fc-bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,#6366f1,#8b5cf6);transition:width .25s}\
.fc-body{padding:14px;overflow-y:auto;flex:1;overscroll-behavior:contain}\
.fc-body h2{margin:0 0 6px;font-size:1.12rem;line-height:1.25}\
.fc-body p.fc-lede{margin:0 0 12px;font-size:.88rem;line-height:1.5;color:#334155}\
.fc-field{display:block;margin-bottom:11px}\
.fc-field > span{display:block;font:700 .8rem Inter,system-ui,sans-serif;margin-bottom:4px}\
.fc-field > small{display:block;font-size:.76rem;line-height:1.45;color:#64748b;margin:0 0 5px}\
.fc-field input,.fc-field textarea{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;\
  border:1.5px solid #cbd5e1;background:transparent;color:inherit;font:400 16px Inter,system-ui,sans-serif}\
.fc-field textarea{min-height:92px;resize:vertical;line-height:1.5}\
.fc-field input:focus,.fc-field textarea:focus{outline:none;border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.16)}\
.fc-types{display:grid;gap:9px}\
.fc-type{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:12px;border-radius:12px;\
  border:1.5px solid #e2e8f0;background:transparent;color:inherit;cursor:pointer;font:inherit}\
.fc-type:hover{border-color:#6366f1;background:#f5f3ff}\
.fc-type .fc-ico{font-size:1.25rem;line-height:1}\
.fc-type b{display:block;font-size:.9rem}\
.fc-type small{display:block;font-size:.76rem;color:#64748b;line-height:1.4}\
.fc-foot{display:flex;gap:8px;align-items:center;padding:10px 14px 14px;border-top:1px solid #eef2f7}\
.fc-btn{border:0;border-radius:11px;padding:12px 16px;min-height:46px;cursor:pointer;\
  font:700 .9rem Inter,system-ui,sans-serif}\
.fc-btn.primary{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;box-shadow:0 8px 20px rgba(79,70,229,.28)}\
.fc-btn.ghost{background:#f1f5f9;color:#0f172a;border:1px solid #e2e8f0}\
.fc-btn.link{background:transparent;color:#64748b;font-weight:600;padding:12px 8px;margin-left:auto}\
.fc-next{margin-left:auto}\
.fc-photo{display:flex;gap:12px;align-items:center;margin-bottom:10px}\
.fc-photo img{width:74px;height:88px;object-fit:cover;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc}\
.fc-photo .fc-empty{width:74px;height:88px;border-radius:10px;border:1.5px dashed #cbd5e1;display:grid;\
  place-items:center;color:#94a3b8;font-size:.7rem;text-align:center;padding:4px}\
.fc-file{border:1.5px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px;font:600 .82rem Inter,system-ui,sans-serif;cursor:pointer}\
.fc-review{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:6px}\
.fc-review li{display:flex;gap:8px;font-size:.84rem;line-height:1.4;background:#f8fafc;border:1px solid #e5e7eb;\
  border-radius:10px;padding:8px 10px}\
.fc-review b{flex:0 0 92px;font-size:.78rem;color:#475569}\
.fc-review li span{min-width:0;overflow-wrap:anywhere;word-break:break-word}\
.fc-tpls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 10px}\
.fc-tpl{display:block;padding:0;border:2px solid #e2e8f0;border-radius:11px;overflow:hidden;background:#f8fafc;\
  cursor:pointer;text-align:left;color:inherit;font:inherit}\
.fc-tpl:hover{border-color:#a5b4fc}\
.fc-tpl .tpl-thumb{display:block;width:100%;aspect-ratio:3/4;border-bottom:0;background:#eef2f7}\
.fc-tpl .fc-tpl-name{display:block;padding:6px 7px;font:700 .72rem Inter,system-ui,sans-serif;\
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.fc-tpl.on{border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.2)}\
.fc-tpl.on .fc-tpl-name{color:#4338ca}\
.fc-note{font-size:.76rem;line-height:1.45;color:#64748b;margin:0 0 4px}\
.fc-invite{position:fixed;left:12px;right:12px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:9997;\
  max-width:430px;margin:0 auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;\
  border-radius:16px;background:var(--surface,#fff);color:var(--text-main,#0f172a);border:1px solid #e2e8f0;\
  box-shadow:0 16px 40px rgba(15,23,42,.22);font-family:Inter,system-ui,sans-serif}\
.fc-invite .fc-iv-text{flex:1 1 170px}\
.fc-invite strong{display:block;font-size:.9rem}\
.fc-invite small{display:block;font-size:.76rem;color:#64748b;line-height:1.4;margin-top:2px}\
.fc-invite .fc-btn{padding:10px 14px;min-height:42px}\
.fc-invite .fc-btn.link{margin-left:0;flex:0 0 auto}\
@media (max-width:480px){.fc-body h2{font-size:1.05rem}.fc-card{max-height:calc(100vh - 16px)}}\
\
@media (max-width:420px){.fc-tpls{grid-template-columns:repeat(2,1fr)}.fc-tpl .fc-tpl-name{font-size:.78rem}}\
@media (max-width:380px){.fc-review b{flex-basis:76px}}\
\
/* Guided mode: the builder sits clearly under the scrim until Skip or finish. */\
\
body.fc-guided .builder-topbar,body.fc-guided .builder-layout,body.fc-guided .company-banner{filter:blur(3px) saturate(.7);opacity:.5;pointer-events:none;user-select:none;\
  transition:filter .2s,opacity .2s}\
@media (max-width:700px){body.fc-guided .builder-topbar,body.fc-guided .builder-layout,body.fc-guided .company-banner{filter:blur(2px) saturate(.75);opacity:.45}}\
@media print{body.fc-guided .builder-topbar,body.fc-guided .builder-layout,body.fc-guided .company-banner{filter:none;opacity:1}}\
@media print{.fc-scrim,.fc-invite{display:none !important}}\
';

  function addCss() {
    if (document.getElementById('firstCvCss')) return;
    var st = document.createElement('style');
    st.id = 'firstCvCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- builder write helpers ---------------- */

  function setInput(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function card(type) {
    return document.querySelector('.sec-card[data-type="' + type + '"]');
  }

  function setSectionText(type, text) {
    var c = card(type);
    var box = c && c.querySelector('[data-content]');
    if (!box) return false;
    box.value = text;
    box.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  function setItemField(type, field, value, index) {
    var c = card(type);
    if (!c) return false;
    var rows = c.querySelectorAll('.sec-item');
    var row = rows[index || 0];
    if (!row) return false;
    var input = row.querySelector('[data-field="' + field + '"]');
    if (!input) return false;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  function addSection(type) {
    var sel = document.getElementById('addSectionSelect');
    var btn = document.getElementById('addSectionBtn');
    if (!sel || !btn) return;
    sel.value = type;
    btn.click();
  }

  /* ---------------- photo ---------------- */

  var pickedPhoto = null;

  function pushPhoto(file) {
    var input = document.getElementById('photoInput');
    if (!input || !file) return false;
    try {
      var dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- guide ---------------- */

  var form = {
    name: '', title: '', email: '', phone: '', location: '',
    summary: '', degree: '', school: '', years: '', skills: '',
    role: '', company: '', dates: '', bullets: ''
  };

  var startId = params.get('start') || '';
  var stepIndex = 0;
  var steps = [];
  var scrim = null;

  function typeStep() {
    return {
      title: 'Which CV do you need?',
      lede: 'Pick one. The editor will open with the right parts already in place.',
      html: function () {
        var types = [
          ['fresher', '🎓', 'Fresher / student', 'No job yet. Study, projects and skills come first.'],
          ['experienced', '💼', 'Experienced (1–5 years)', 'Work first, then education and skills.'],
          ['senior', '🏆', 'Senior / manager', 'Results, leadership and certificates.'],
          ['change', '🔄', 'Career change', 'Skills and training first, old jobs after.']
        ];
        return '<div class="fc-types">' + types.map(function (x) {
          return '<button type="button" class="fc-type" data-ctype="' + x[0] + '">' +
            '<span class="fc-ico" aria-hidden="true">' + x[1] + '</span>' +
            '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span></button>';
        }).join('') + '</div>';
      },
      after: function (body) {
        body.querySelectorAll('[data-ctype]').forEach(function (b) {
          b.addEventListener('click', function () {
            location.href = 'builder?start=' + b.dataset.ctype + '&firstcv=1';
          });
        });
      },
      noNext: true // the type cards move on by themselves
    };
  }

  function nameStep() {
    return {
      title: 'Step 1 — your name and job title',
      lede: 'These two lines sit at the top of the CV. A recruiter reads them first.',
      html: function () {
        return field('fcName', 'Full name', 'Write your name as it is on your NID or certificate. Example: Md. Arif Hasan.', form.name, 'name') +
          field('fcTitle', 'Job title you want', 'The job you apply for, not your old job. Example: Junior Accountant.', form.title, 'text');
      },
      collect: function (body) {
        form.name = val(body, 'fcName');
        form.title = val(body, 'fcTitle');
      }
    };
  }

  function contactStep() {
    return {
      title: 'Step 2 — how they reach you',
      lede: 'Use the phone you answer every day, and one simple email address.',
      html: function () {
        return field('fcEmail', 'Email', 'Example: arif.hasan@gmail.com. No nicknames.', form.email, 'email') +
          field('fcPhone', 'Phone', 'With the country code: +880 1712 345678.', form.phone, 'tel') +
          field('fcLocation', 'Where you live', 'City and country. Example: Dhaka, Bangladesh.', form.location, 'text');
      },
      collect: function (body) {
        form.email = val(body, 'fcEmail');
        form.phone = val(body, 'fcPhone');
        form.location = val(body, 'fcLocation');
      }
    };
  }

  function summaryStep() {
    return {
      title: 'Step 3 — two lines about you',
      lede: 'Say what you do, how long you have done it, and one result. No long story.',
      html: function () {
        return '<label class="fc-field"><span>' + 'Short summary' + '</span>' +
          '<small>' + '2 to 3 lines. Example: “Accountant with 3 years of experience in VAT and bank reconciliation. Cut monthly closing time by 3 days.”' + '</small>' +
          '<textarea id="fcSummary" rows="4">' + esc(form.summary) + '</textarea></label>';
      },
      collect: function (body) {
        form.summary = val(body, 'fcSummary');
      }
    };
  }

  function eduStep() {
    return {
      title: 'Step 4 — your education',
      lede: 'Write your highest exam first. The year can be a range.',
      html: function () {
        return field('fcDegree', 'Exam or degree', 'Example: BBA in Accounting, or HSC (Business Studies).', form.degree, 'text') +
          field('fcSchool', 'School, college or university', 'Example: Dhaka College. Add the board if it applies.', form.school, 'text') +
          field('fcYears', 'Years', 'Example: 2018 – 2022.', form.years, 'text');
      },
      collect: function (body) {
        form.degree = val(body, 'fcDegree');
        form.school = val(body, 'fcSchool');
        form.years = val(body, 'fcYears');
      }
    };
  }

  function skillsStep() {
    return {
      title: 'Step 5 — your skills',
      lede: 'Write 5 to 8 skills, separated by commas. Use the words a job ad uses.',
      html: function () {
        return field('fcSkills', 'Skills', 'Example: Excel, Tally, VAT, Bank reconciliation, Communication.', form.skills, 'text');
      },
      collect: function (body) {
        form.skills = val(body, 'fcSkills');
      }
    };
  }

  function jobStep() {
    return {
      title: 'Step 6 — your latest job',
      lede: 'One job is enough for now. Two result lines are stronger than a long list.',
      html: function () {
        return field('fcRole', 'Your position', 'Example: Senior Accountant.', form.role, 'text') +
          field('fcCompany', 'Company', 'Example: Meghna Group.', form.company, 'text') +
          field('fcDates', 'From – to', 'Example: 2022 – Present.', form.dates, 'text') +
          '<label class="fc-field"><span>' + 'Two results you are proud of' + '</span>' +
          '<small>' + 'One per line. Start with a verb and add a number. Example: “Cut VAT errors by 40%.”' + '</small>' +
          '<textarea id="fcBullets" rows="3">' + esc(form.bullets) + '</textarea></label>';
      },
      collect: function (body) {
        form.role = val(body, 'fcRole');
        form.company = val(body, 'fcCompany');
        form.dates = val(body, 'fcDates');
        form.bullets = val(body, 'fcBullets');
      }
    };
  }

  function photoStep() {
    return {
      title: 'Step 7 — your photo',
      lede: 'A clear face photo. Plain background, no cap or sunglasses. JPG or PNG.',
      html: function () {
        return '<div class="fc-photo"><div id="fcPhotoBox">' +
          (pickedPhoto ? '<img alt="" src="' + pickedPhoto.preview + '">' : '<div class="fc-empty">' + 'No photo yet' + '</div>') +
          '</div><div><label class="fc-file" for="fcPhotoInput">📷 ' + 'Choose a photo' + '</label>' +
          '<input type="file" id="fcPhotoInput" accept="image/*" hidden>' +
          '<p class="fc-msg" id="fcPhotoMsg">' + 'A photo is required before the free download.' + '</p></div></div>';
      },
      after: function (body) {
        var input = body.querySelector('#fcPhotoInput');
        var box = body.querySelector('#fcPhotoBox');
        input.addEventListener('change', function () {
          var file = input.files && input.files[0];
          if (!file) return;
          if (!/^image\//.test(file.type)) return;
          pickedPhoto = { file: file, preview: URL.createObjectURL(file) };
          box.innerHTML = '<img alt="" src="' + pickedPhoto.preview + '">';
        });
      }
    };
  }

  var chosenTpl = '';

  function designStep() {
    return {
      title: 'Pick a design',
      lede: 'Tap a look you like. Your CV will open in this design. You can change it any time.',
      html: function () {
        return '<div class="fc-tpls" id="fcTpls"><p class="fc-note">' + 'Loading designs…' + '</p></div>' +
          '<p class="fc-note">' + 'More designs are in “Style & colors” after the guide.' + '</p>';
      },
      after: function (body) {
        var grid = body.querySelector('#fcTpls');
        if (!grid) return;
        Promise.all([import('./templates-data.js'), import('./template-preview.js')]).then(function (mods) {
          var TEMPLATES = mods[0].TEMPLATES;
          var hydrate = mods[1].hydrateTemplateThumbs;
          var cur = (window.__cvnovaTemplate && window.__cvnovaTemplate()) || null;
          var cats = startId === 'fresher' ? ['student', 'modern', 'minimal']
            : startId === 'senior' ? ['executive', 'professional', 'minimal']
            : startId === 'change' ? ['creative', 'modern', 'ats']
            : ['modern', 'professional', 'minimal'];
          var picks = [];
          function add(tpl) { if (tpl && !picks.some(function (p) { return p.id === tpl.id; })) picks.push(tpl); }
          if (cur) add(TEMPLATES.find(function (x) { return x.id === cur.id; }));
          cats.forEach(function (c) {
            TEMPLATES.filter(function (x) { return x.category === c && !/^(bd|en|bk)-/.test(x.id); })
              .sort(function (a, b) { return b.popularity - a.popularity; })
              .slice(0, 2).forEach(add);
          });
          picks = picks.slice(0, 6);
          if (!picks.length) return;
          grid.innerHTML = picks.map(function (x) {
            var on = chosenTpl ? chosenTpl === x.id : (cur && cur.id === x.id);
            return '<button type="button" class="fc-tpl' + (on ? ' on' : '') + '" data-tpl="' + esc(x.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
              '<span class="tpl-thumb" data-tpl-id="' + esc(x.id) + '"></span>' +
              '<span class="fc-tpl-name">' + esc(x.name) + '</span></button>';
          }).join('');
          try { hydrate(grid); } catch (e) {}
          grid.addEventListener('click', function (e) {
            var b = e.target.closest('[data-tpl]');
            if (!b) return;
            var id = b.dataset.tpl;
            if (typeof window.__cvnovaApplyTemplate === 'function') window.__cvnovaApplyTemplate(id);
            chosenTpl = id;
            grid.querySelectorAll('.fc-tpl').forEach(function (x) {
              var on = x === b;
              x.classList.toggle('on', on);
              x.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
          });
        }).catch(function () {
          grid.innerHTML = '<p class="fc-note">' + 'Designs did not load. You can pick one later in “Style & colors”.' + '</p>';
        });
      }
    };
  }

  function finishStep() {
    return {
      title: 'All done — check and download',
      lede: 'Your free PDF carries a small CVNova watermark. You can change anything later.',
      html: function () {
        var rows = [
          ['Name', form.name],
          ['Job title', form.title],
          ['Contact', [form.phone, form.email].filter(Boolean).join(' · ')],
          ['Summary', form.summary],
          ['Education', [form.degree, form.school, form.years].filter(Boolean).join(', ')],
          ['Skills', form.skills],
          ['Job', [form.role, form.company, form.dates].filter(Boolean).join(', ')],
          ['Photo', pickedPhoto ? 'Added' : 'Missing'],
          ['Design', (window.__cvnovaTemplate && window.__cvnovaTemplate() || {}).name || '']
        ].filter(function (r) { return String(r[1] || '').trim(); });
        return '<ul class="fc-review">' + rows.map(function (r) {
          return '<li><b>' + esc(r[0]) + '</b><span>' + esc(String(r[1]).slice(0, 160)) + '</span></li>';
        }).join('') + '</ul>' +
          '<p class="fc-msg" id="fcFinalMsg" hidden></p>';
      },
      nextLabel: '⬇ Download free PDF'
    };
  }

  /* ---------------- step plumbing ---------------- */

  function field(id, label, help, value, type) {
    return '<label class="fc-field"><span>' + esc(label) + '</span><small>' + esc(help) + '</small>' +
      '<input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value || '') + '" autocomplete="off" /></label>';
  }

  function val(body, id) {
    var el = body.querySelector('#' + id);
    return el ? String(el.value || '').trim() : '';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildSteps() {
    steps = [];
    if (!startId) steps.push(typeStep());
    steps.push(nameStep(), contactStep(), summaryStep(), eduStep(), skillsStep());
    if (startId !== 'fresher') steps.push(jobStep());
    steps.push(photoStep(), designStep(), finishStep());
  }

  function render() {
    addCss();
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'fc-scrim';
      scrim.innerHTML = '<div class="fc-card" role="dialog" aria-modal="true" aria-label="First CV guide">' +
        '<div class="fc-top"><span class="fc-badge">CVNova · ' + 'First CV' + '</span>' +
        '<span class="fc-count" id="fcCount"></span>' +
        '<button type="button" class="fc-x" id="fcClose" aria-label="' + 'Close the guide' + '">×</button></div>' +
        '<div class="fc-bar"><span id="fcFill"></span></div>' +
        '<div class="fc-body" id="fcBody"></div>' +
        '<div class="fc-foot">' +
        '<button type="button" class="fc-btn ghost" id="fcBack">' + 'Back' + '</button>' +
        '<button type="button" class="fc-btn primary fc-next" id="fcNext">' + 'Next' + '</button>' +
        '<button type="button" class="fc-btn link" id="fcSkip">' + 'Skip' + '</button>' +
        '</div></div>';
      document.body.appendChild(scrim);
      document.body.classList.add('fc-guided');
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      scrim.querySelector('#fcClose').addEventListener('click', close);
      scrim.querySelector('#fcSkip').addEventListener('click', function () {
        markDone();
        close();
      });
      scrim.querySelector('#fcBack').addEventListener('click', back);
      scrim.querySelector('#fcNext').addEventListener('click', next);
    }
    var step = steps[stepIndex];
    var body = scrim.querySelector('#fcBody');
    body.innerHTML = '<h2>' + esc(step.title) + '</h2>' +
      '<p class="fc-lede">' + esc(step.lede) + '</p>' + step.html();
    if (step.after) step.after(body);
    scrim.querySelector('#fcCount').textContent = (stepIndex + 1) + ' / ' + steps.length;
    scrim.querySelector('#fcFill').style.width = Math.round(((stepIndex + 1) / steps.length) * 100) + '%';
    scrim.querySelector('#fcBack').style.visibility = stepIndex ? 'visible' : 'hidden';
    var nextBtn = scrim.querySelector('#fcNext');
    nextBtn.hidden = Boolean(step.noNext);
    nextBtn.textContent = step.nextLabel || 'Next';
    var first = body.querySelector('input, textarea');
    if (first && !step.nextLabel) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
    body.scrollTop = 0;
  }

  function back() {
    if (stepIndex === 0) return;
    var step = steps[stepIndex];
    if (step.collect) step.collect(scrim.querySelector('#fcBody'));
    stepIndex--;
    render();
  }

  function next() {
    var step = steps[stepIndex];
    if (step.collect) step.collect(scrim.querySelector('#fcBody'));
    if (stepIndex === steps.length - 1) { finish(); return; }
    stepIndex++;
    render();
  }

  /* ---------------- write the CV ---------------- */

  function applyToBuilder() {
    if (form.name) setInput('p_fullName', form.name);
    if (form.title) setInput('p_title', form.title);
    if (form.email) setInput('p_email', form.email);
    if (form.phone) setInput('p_phone', form.phone);
    if (form.location) setInput('p_location', form.location);
    if (form.summary) setSectionText('summary', form.summary);
    if (form.skills) setSectionText('skills', form.skills);
    if (form.degree || form.school) {
      if (!card('education')) addSection('education');
      if (form.degree) setItemField('education', 'degree', form.degree);
      if (form.school) setItemField('education', 'school', form.school);
      if (form.years) setItemField('education', 'dates', form.years);
    }
    if (form.role || form.company || form.bullets) {
      if (!card('experience')) addSection('experience');
      if (form.role) setItemField('experience', 'role', form.role);
      if (form.company) setItemField('experience', 'company', form.company);
      if (form.dates) setItemField('experience', 'dates', form.dates);
      if (form.bullets) setItemField('experience', 'bullets', form.bullets);
    }
    if (pickedPhoto) pushPhoto(pickedPhoto.file);
    var nameInput = document.getElementById('resumeName');
    if (nameInput && !nameInput.value.trim() && form.name) {
      nameInput.value = form.name + ' - Resume';
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function finish() {
    var body = scrim.querySelector('#fcBody');
    var msg = body.querySelector('#fcFinalMsg');
    var btn = scrim.querySelector('#fcNext');
    applyToBuilder();
    if (!pickedPhoto && !document.querySelector('.photo-preview img')) {
      msg.hidden = false;
      msg.textContent = 'A photo is required. Go back one step and add it.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Opening the PDF…';
    setTimeout(async function () {
      var ok = false;
      try {
        if (typeof window.__cvnovaFreeDownload === 'function') ok = await window.__cvnovaFreeDownload();
      } catch (e) { ok = false; }
      markDone();
      btn.disabled = false;
      btn.textContent = '⬇ Download again';
      if (!ok) {
        msg.hidden = false;
        msg.textContent = 'The PDF did not open. Tap Download PDF at the top of the builder.';
        return;
      }
      close();
      showDoneCard();
    }, 500);
  }

  function close() {
    if (!scrim) return;
    scrim.remove();
    scrim = null;
    document.body.classList.remove('fc-guided');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  /* ---------------- after the first download ---------------- */

  function showDoneCard() {
    addCss();
    var card = document.createElement('div');
    card.className = 'fc-invite';
    card.innerHTML =
      '<div class="fc-iv-text"><strong>' + 'Your first CV is ready 🎉' + '</strong>' +
      '<small>' + 'The free PDF has the CVNova watermark. Change the style, or start another CV any time.' + '</small></div>' +
      '<button type="button" class="fc-btn primary" id="fcAgain">' + '⬇ Download again' + '</button>' +
      '<button type="button" class="fc-btn link" id="fcCloseDone">' + 'Close' + '</button>';
    document.body.appendChild(card);
    card.querySelector('#fcAgain').addEventListener('click', function () {
      if (typeof window.__cvnovaFreeDownload === 'function') window.__cvnovaFreeDownload();
    });
    card.querySelector('#fcCloseDone').addEventListener('click', function () { card.remove(); });
    setTimeout(function () { if (card.parentNode) card.remove(); }, 20000);
  }

  /* ---------------- invite on other pages ---------------- */

  function invite() {
    if (done() || hasOwnCV() || document.getElementById('fcInvite')) return;
    addCss();
    var box = document.createElement('div');
    box.className = 'fc-invite';
    box.id = 'fcInvite';
    box.setAttribute('role', 'status');
    box.innerHTML =
      '<div class="fc-iv-text"><strong>' + 'New here? Build your first CV' + '</strong>' +
      '<small>' + 'Step by step, simple questions. Free PDF in about 5 minutes.' + '</small></div>' +
      '<button type="button" class="fc-btn primary" id="fcStart">' + 'Start' + '</button>' +
      '<button type="button" class="fc-btn link" id="fcNo">' + 'Not now' + '</button>';
    document.body.appendChild(box);
    box.querySelector('#fcStart').addEventListener('click', function () {
      location.href = 'builder?firstcv=1';
    });
    box.querySelector('#fcNo').addEventListener('click', function () {
      markDone();
      box.remove();
    });
  }

  /* ---------------- boot ---------------- */

  function builderReady(cb) {
    var tries = 0;
    (function wait() {
      if (document.querySelector('.sec-card') || tries > 30) { cb(); return; }
      tries++;
      setTimeout(wait, 150);
    })();
  }

  function boot() {
    addCss();
    if (!isBuilder) {
      if (done() || hasOwnCV()) return;
      setTimeout(invite, 2200);
      return;
    }
    if (done() && !wantGuide) return;
    if (!wantGuide && hasOwnCV()) return;
    if (!wantGuide && done()) return;
    builderReady(function () {
      setTimeout(function () {
        if (wantGuide) {
          // Remove the example CV (sample names, links, projects) so the
          // first CV holds only what the user types.
          if (typeof window.__cvnovaClearExample === 'function') window.__cvnovaClearExample();
          buildSteps(); render(); return;
        }
        // A brand-new user opened the builder with no CV type: guide them once.
        // When a type was picked on the templates page, the guide stays away.
        if (!startId && !done() && !hasOwnCV()) { buildSteps(); render(); }
      }, wantGuide ? 350 : 1200);
    });
  }

  window.CVNovaFirstCV = {
    start: function () {
      if (isBuilder) {
        if (typeof window.__cvnovaClearExample === 'function') window.__cvnovaClearExample();
        buildSteps(); stepIndex = 0; render();
      }
      else location.href = 'builder?firstcv=1';
    },
    done: done
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
