// js/builder-guide.js
// CVNova — builder helper.
// 1. Adds a "?" button to every step of the sidebar.
// 2. Adds a Help button that explains, in simple Bangla or English, what to
//    type and what to do next.
// 3. Marks finished steps with a tick.
//
// It answers from a small built-in list of common questions. It does not send
// anything to a server and works offline.

(function () {
  if (window.__cvnovaBuilderGuide) return;
  window.__cvnovaBuilderGuide = true;

  var BN = 'bn';

  function lang() {
    try {
      if (localStorage.getItem('cvnova-lang') === BN) return BN;
    } catch (e) {}
    return document.documentElement.lang === 'bn' ? BN : 'en';
  }

  var T = {
    en: {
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
    },
    bn: {
      help: 'সাহায্য',
      title: 'CV সাহায্য',
      sub: 'সহজ ভাষায় ধাপে ধাপে',
      close: 'বন্ধ',
      ask: 'আপনার প্রশ্ন লিখুন…',
      send: 'জিজ্ঞাসা',
      chips: ['কীভাবে শুরু করব?', 'One-page A4 কী?', 'কোন লেখা বদলাব?', 'নতুন চাকরি কীভাবে যোগ করব?', 'ডাউনলোড কীভাবে করব?'],
      foot: 'এই সাহায্যকারী নিজের ভেতরের উত্তর দেখায়। আপনার তথ্য কোথাও পাঠায় না।',
      placeholderTip: 'নিচের প্রশ্নে ট্যাপ করুন, অথবা নিজের ভাষায় লিখুন।',
      stepTips: [
        '<b>ধাপ ১ — ব্যক্তিগত তথ্য।</b> আপনার নাম, পদবি, ইমেইল ও ফোন ঠিক যেভাবে CV-তে ছাপা হবে সেভাবে লিখুন। প্রতিটি বাক্সের নিচে উদাহরণ দেওয়া আছে।',
        '<b>ধাপ ২ — ছবি।</b> একটি পরিষ্কার মুখের ছবি দিন। JPG বা PNG, সর্বোচ্চ ৮ MB। সাইট নিজেই ছবি ছোট করে নেয়। বাংলাদেশে বেশিরভাগ CV-তে ছবি লাগে।',
        '<b>ধাপ ৩ — অভিজ্ঞতা, শিক্ষা ও দক্ষতা।</b> উদাহরণ লেখা আগেই দেওয়া আছে। সেগুলো মুছে নিজের তথ্য লিখুন। নতুন অংশ যোগ করতে <b>+ Add</b>, উপরে-নিচে সরাতে ↑ ↓ বাটন।',
        '<b>ধাপ ৪ — CV-র লেখা।</b> কাগজে ছাপা ছোট শব্দগুলো (যেমন “Resume of”, “E-mail”) এখানে বদলানো যায়। বাংলাও লিখতে পারেন।',
        '<b>শেষ ধাপ।</b> ডান দিকে লাইভ প্রিভিউ দেখুন। তারপর <b>Download PDF</b> চাপুন।'
      ]
    }
  };

  // Common questions. Keywords are matched in the user's own words.
  var QA = [
    {
      q: { en: 'How do I start a CV?', bn: 'CV কীভাবে শুরু করব?' },
      kw: ['start', 'begin', 'first', 'শুরু', 'কিভাবে', 'কীভাবে'],
      a: {
        en: ['Fill Step 1 with your name, job title, email and phone.', 'Replace the example text in Step 3 with your own.', 'Add a photo in Step 2.', 'Check the preview, then tap Download PDF.'],
        bn: ['ধাপ ১-এ নাম, পদবি, ইমেইল ও ফোন লিখুন।', 'ধাপ ৩-এ উদাহরণ লেখা মুছে নিজের তথ্য দিন।', 'ধাপ ২-এ ছবি যোগ করুন।', 'প্রিভিউ দেখে Download PDF চাপুন।']
      }
    },
    {
      q: { en: 'What is one-page A4?', bn: 'One-page A4 কী?' },
      kw: ['one page', 'a4', 'shrink', 'small', 'এক পেজ', 'ছোট'],
      a: {
        en: ['The CV always fits on one A4 page.', 'If your text is long, the site prints it a little smaller.', 'To keep the text big, write a short summary (2–3 lines) and 2–3 bullets per job.', 'Remove sections you do not need.'],
        bn: ['CV সবসময় এক A4 পেজে বসে।', 'লেখা বেশি হলে সাইট লেখা একটু ছোট করে ছাপে।', 'লেখা বড় রাখতে সারসংক্ষেপ ২–৩ লাইন এবং প্রতিটি চাকরিতে ২–৩ বুলেট রাখুন।', 'যে অংশ লাগবে না, সেটি মুছে দিন।']
      }
    },
    {
      q: { en: 'Which text should I change?', bn: 'কোন লেখা বদলাব?' },
      kw: ['change', 'example', 'text', 'replace', 'বদল', 'উদাহরণ', 'লেখা'],
      a: {
        en: ['Change the example text in Step 3: jobs, education, skills.', 'Step 4 changes only the small fixed labels printed on the paper.', 'Your typed text stays as you write it.'],
        bn: ['ধাপ ৩-এর উদাহরণ লেখা বদলান: চাকরি, শিক্ষা, দক্ষতা।', 'ধাপ ৪ শুধু কাগজে ছাপা ছোট লেবেল বদলায়।', 'আপনার নিজের লেখা যেমন লিখবেন তেমনই থাকবে।']
      }
    },
    {
      q: { en: 'How do I add a job or a section?', bn: 'নতুন চাকরি বা অংশ কীভাবে যোগ করব?' },
      kw: ['add', 'job', 'section', 'experience', 'যোগ', 'চাকরি', 'অংশ'],
      a: {
        en: ['Open Step 3.', 'Pick a section in the Add box (for example Experience).', 'Tap + Add.', 'Fill the new lines. Use ↑ ↓ to change the order.'],
        bn: ['ধাপ ৩ খুলুন।', 'Add বাক্সে অংশ বাছুন (যেমন Experience)।', '+ Add চাপুন।', 'নতুন লাইন পূরণ করুন। সাজাতে ↑ ↓ ব্যবহার করুন।']
      }
    },
    {
      q: { en: 'How do I download the PDF?', bn: 'পিডিএফ কীভাবে নামাব?' },
      kw: ['download', 'pdf', 'print', 'save', 'ডাউনলোড', 'পিডিএফ', 'প্রিন্ট'],
      a: {
        en: ['Tap Download PDF at the top or in the last card.', 'Choose free (with watermark) or paid clean PDF.', 'Free download opens at once. Paid needs bKash payment and admin approval.'],
        bn: ['উপরের বা শেষ কার্ডের Download PDF চাপুন।', 'ফ্রি (ওয়াটারমার্ক সহ) বা পেইড ক্লিন পিডিএফ বাছুন।', 'ফ্রি ডাউনলোড সাথে সাথে খোলে। পেইডের জন্য বিকাশ পেমেন্ট ও অ্যাডমিন অনুমোদন লাগে।']
      }
    },
    {
      q: { en: 'How do I change the color or font?', bn: 'রঙ বা ফন্ট কীভাবে বদলাব?' },
      kw: ['color', 'colour', 'font', 'style', 'design', 'রঙ', 'ফন্ট', 'স্টাইল'],
      a: {
        en: ['Tap Style & colors at the top.', 'Pick a quick style, or open More options for colors, font, size and layout.', 'The preview changes at once. Design changes are free.'],
        bn: ['উপরে Style & colors চাপুন।', 'একটি কুইক স্টাইল বাছুন, বা More options খুলে রঙ, ফন্ট, সাইজ ও লেআউট বদলান।', 'প্রিভিউ সাথে সাথে বদলায়। ডিজাইন বদলানো ফ্রি।']
      }
    },
    {
      q: { en: 'Is my work saved?', bn: 'আমার কাজ সেভ হয়?' },
      kw: ['save', 'saved', 'lost', 'backup', 'সেভ', 'হারাবে', 'ব্যাকআপ'],
      a: {
        en: ['The draft saves in this browser while you type.', 'Tap Save to keep it in My resumes.', 'Export makes a backup file you can import on another phone.'],
        bn: ['টাইপ করার সময় ড্রাফট এই ব্রাউজারে সেভ হয়।', 'My resumes-এ রাখতে Save চাপুন।', 'Export দিয়ে ব্যাকআপ ফাইল বানান, অন্য ফোনে Import করতে পারবেন।']
      }
    },
    {
      q: { en: 'Can I write in Bangla?', bn: 'বাংলায় লিখতে পারব?' },
      kw: ['bangla', 'bengali', 'বাংলা', 'বাংলায়'],
      a: {
        en: ['Yes. Type Bangla in any field.', 'Use the বাংলা button at the bottom of the page to read the site in Bangla.', 'CV headings also change to Bangla when that button is on.'],
        bn: ['হ্যাঁ। যেকোনো ঘরে বাংলা লিখতে পারেন।', 'সাইট বাংলায় পড়তে পেজের নিচের বাংলা বাটন চাপুন।', 'বাটন চালু থাকলে CV-র শিরোনামও বাংলায় হয়।']
      }
    }
  ];

  var builtLang = null;

  function rebuildForLang() {
    if (lang() === builtLang) return;
    document.querySelectorAll('.bg-help-btn, .bg-fab, .bg-panel').forEach(function (el) { el.remove(); });
    build();
  }

  function build() {
    var t = T[lang()];
    builtLang = lang();

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'bg-fab';
    fab.setAttribute('data-no-translate', '');
    fab.innerHTML = '💡 ' + t.help;

    var panel = document.createElement('div');
    panel.className = 'bg-panel';
    panel.hidden = true;
    panel.setAttribute('data-no-translate', '');
    panel.innerHTML =
      '<div class="bg-head"><div><strong>' + t.title + '</strong><small>' + t.sub + '</small></div>' +
      '<button type="button" class="bg-close" aria-label="' + t.close + '">×</button></div>' +
      '<div class="bg-body">' +
      '<div class="bg-tip" id="bgTip"></div>' +
      '<div class="bg-chips" id="bgChips"></div>' +
      '<div class="bg-ask"><input type="text" id="bgInput" placeholder="' + t.ask + '" /><button type="button" id="bgSend">' + t.send + '</button></div>' +
      '<div class="bg-answer" id="bgAnswer">' + t.placeholderTip + '</div>' +
      '<p class="bg-foot">' + t.foot + '</p>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var tipEl = panel.querySelector('#bgTip');
    var chipsEl = panel.querySelector('#bgChips');
    var answerEl = panel.querySelector('#bgAnswer');
    var input = panel.querySelector('#bgInput');

    t.chips.forEach(function (label, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bg-chip';
      b.textContent = label;
      b.addEventListener('click', function () { answer(QA[i], t); });
      chipsEl.appendChild(b);
    });

    function answer(item, t) {
      if (!item) return;
      answerEl.innerHTML = '<strong>' + item.q[lang()] + '</strong><ol class="bg-steps">' +
        item.a[lang()].map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
    }

    function search(text) {
      var q = String(text || '').toLowerCase();
      var found = QA.filter(function (item) {
        return item.kw.some(function (k) { return q.indexOf(k) !== -1; });
      });
      if (!found.length) {
        answerEl.innerHTML = '<strong>' + (lang() === BN ? 'উত্তর পাইনি' : 'No answer found') + '</strong><p>' +
          (lang() === BN
            ? 'নিচের প্রশ্নগুলো থেকে বাছুন, অথবা সহজ শব্দে আবার লিখুন। যেমন: ডাউনলোড, ছবি, রঙ।'
            : 'Pick a question below, or try simpler words. For example: download, photo, color.') + '</p>';
        return;
      }
      answer(found[0], t);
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
      var tips = T[lang()].stepTips;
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

    // Follow the English / বাংলা switch without a page reload.
    new MutationObserver(rebuildForLang).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'lang']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
