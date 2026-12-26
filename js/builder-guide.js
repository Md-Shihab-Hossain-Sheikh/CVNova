// js/builder-guide.js
// CVNova — builder helper.
// 1. Adds a "?" button to every step of the sidebar.
// 2. Adds a Help button that explains, in simple English, what to type and
//    what to do next.
// 3. Marks finished steps with a tick.
//
// It answers from a small built-in list of common questions. It does not send
// anything to a server and works offline.

(function () {
  if (window.__cvnovaBuilderGuide) return;
  window.__cvnovaBuilderGuide = true;

  var T = {
    help: 'Help',
    title: 'CV help',
    sub: 'Simple answers, step by step',
    close: 'Close',
    ask: 'Type your question…',
    send: 'Ask',
    chips: ['How do I start?', 'What is one-page A4?', 'Which text do I change?', 'How do I add a job?', 'How do I download?'],
    foot: 'This helper uses built-in answers. No data leaves your phone.',
    placeholderTip: 'Tap a question below, or type your own words.',
    stepTips: [
      '<b>Step 1 — Personal details.</b> Type your name, job title, email and phone exactly as they should print on the CV. The hint under each box shows an example.',
      '<b>Step 2 — Photo.</b> Upload one clear face photo. JPG or PNG up to 8 MB. The site makes it smaller by itself. A professional photo is required on most CVs in Bangladesh.',
      '<b>Step 3 — Experience, education and skills.</b> Example text is already there. Replace it with your own. Use <b>+ Add</b> for a new section, and the ↑ ↓ buttons to move a section up or down.',
      '<b>Step 4 — Text on CV.</b> These are the small fixed words on the paper (like “Resume of” or “E-mail”). You can change them to Bangla or your own words.',
      '<b>Finish.</b> Look at the live preview on the right. Then tap <b>Download PDF</b>.'
    ]
  };

  // Common questions. Keywords are matched in the user's own words.
  var QA = [
    {
      q: 'How do I start a CV?',
      kw: ['start', 'begin', 'first'],
      a: ['Fill Step 1 with your name, job title, email and phone.', 'Replace the example text in Step 3 with your own.', 'Add a photo in Step 2.', 'Check the preview, then tap Download PDF.']
    },
    {
      q: 'What is one-page A4?',
      kw: ['one page', 'a4', 'shrink', 'small'],
      a: ['The CV always fits on one A4 page.', 'If your text is long, the site prints it a little smaller.', 'To keep the text big, write a short summary (2–3 lines) and 2–3 bullets per job.', 'Remove sections you do not need.']
    },
    {
      q: 'Which text should I change?',
      kw: ['change', 'example', 'text', 'replace'],
      a: ['Change the example text in Step 3: jobs, education, skills.', 'Step 4 changes only the small fixed labels printed on the paper.', 'Your typed text stays as you write it.']
    },
    {
      q: 'How do I add a job or a section?',
      kw: ['add', 'job', 'section', 'experience'],
      a: ['Open Step 3.', 'Pick a section in the Add box (for example Experience).', 'Tap + Add.', 'Fill the new lines. Use ↑ ↓ to change the order.']
    },
    {
      q: 'How do I download the PDF?',
      kw: ['download', 'pdf', 'print', 'save'],
      a: ['Tap Download PDF at the top or in the last card.', 'Choose free (with watermark) or paid clean PDF.', 'Free download opens at once. Paid needs bKash payment and admin approval.']
    },
    {
      q: 'How do I change the color or font?',
      kw: ['color', 'colour', 'font', 'style', 'design'],
      a: ['Tap Style & colors at the top.', 'Pick a quick style, or open More options for colors, font, size and layout.', 'The preview changes at once. Design changes are free.']
    },
    {
      q: 'Is my work saved?',
      kw: ['save', 'saved', 'lost', 'backup'],
      a: ['The draft saves in this browser while you type.', 'Tap Save to keep it in My resumes.', 'Export makes a backup file you can import on another phone.']
    },
    {
      q: 'Can I write in Bangla?',
      kw: ['bangla', 'bengali'],
      a: ['Yes. Type Bangla in any field.', 'Step 4 lets you change the CV headings to Bangla or your own words.', 'The website itself stays in English.']
    }
  ];

  function build() {
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'bg-fab';
    fab.setAttribute('data-no-translate', '');
    fab.innerHTML = '💡 ' + T.help;

    var panel = document.createElement('div');
    panel.className = 'bg-panel';
    panel.hidden = true;
    panel.setAttribute('data-no-translate', '');
    panel.innerHTML =
      '<div class="bg-head"><div><strong>' + T.title + '</strong><small>' + T.sub + '</small></div>' +
      '<button type="button" class="bg-close" aria-label="' + T.close + '">×</button></div>' +
      '<div class="bg-body">' +
      '<div class="bg-tip" id="bgTip"></div>' +
      '<div class="bg-chips" id="bgChips"></div>' +
      '<div class="bg-ask"><input type="text" id="bgInput" placeholder="' + T.ask + '" /><button type="button" id="bgSend">' + T.send + '</button></div>' +
      '<div class="bg-answer" id="bgAnswer">' + T.placeholderTip + '</div>' +
      '<p class="bg-foot">' + T.foot + '</p>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var tipEl = panel.querySelector('#bgTip');
    var chipsEl = panel.querySelector('#bgChips');
    var answerEl = panel.querySelector('#bgAnswer');
    var input = panel.querySelector('#bgInput');

    T.chips.forEach(function (label, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bg-chip';
      b.textContent = label;
      b.addEventListener('click', function () { answer(QA[i]); });
      chipsEl.appendChild(b);
    });

    function answer(item) {
      if (!item) return;
      answerEl.innerHTML = '<strong>' + item.q + '</strong><ol class="bg-steps">' +
        item.a.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
    }

    function search(text) {
      var q = String(text || '').toLowerCase();
      var found = QA.filter(function (item) {
        return item.kw.some(function (k) { return q.indexOf(k) !== -1; });
      });
      if (!found.length) {
        answerEl.innerHTML = '<strong>No answer found</strong><p>' +
          'Pick a question below, or try simpler words. For example: download, photo, color.</p>';
        return;
      }
      answer(found[0]);
    }

    panel.querySelector('#bgSend').addEventListener('click', function () {
      search(input.value);
      input.value = '';
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); search(input.value); input.value = ''; }
    });

    panel.querySelector('.bg-close').addEventListener('click', function () {
      panel.hidden = true;
    });
    fab.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) setTip(currentStep());
    });

    // "?" button on each step opens the panel with that step's tip.
    var steps = Array.prototype.slice.call(document.querySelectorAll('.builder-form .form-step'));
    steps.forEach(function (step, i) {
      var sum = step.querySelector('summary');
      if (!sum) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bg-help-btn';
      btn.setAttribute('aria-label', 'Help for this step');
      btn.textContent = '?';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        panel.hidden = false;
        setTip(i);
        steps.forEach(function (s) { if (s !== step) s.open = false; });
        step.open = true;
      });
      sum.appendChild(btn);
    });

    function currentStep() {
      for (var i = 0; i < steps.length; i++) if (steps[i].open) return i;
      return 0;
    }

    function setTip(i) {
      var tips = T.stepTips;
      tipEl.innerHTML = tips[i] || tips[0];
    }

    setTip(currentStep());

    // Tick a step when its required details are filled.
    function updateDone() {
      var name = document.getElementById('p_fullName');
      var email = document.getElementById('p_email');
      var phone = document.getElementById('p_phone');
      var photo = document.querySelector('.photo-preview img');
      var s1 = steps[0], s2 = steps[1];
      if (s1) s1.classList.toggle('done', !!(name && name.value.trim() && email && email.value.trim() && phone && phone.value.trim()));
      if (s2) s2.classList.toggle('done', !!photo);
    }

    document.addEventListener('input', updateDone);
    document.addEventListener('change', updateDone);
    updateDone();

    // Follow the open step as the user works.
    steps.forEach(function (step, i) {
      step.addEventListener('toggle', function () {
        if (step.open && !panel.hidden) setTip(i);
      });
    });

  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
