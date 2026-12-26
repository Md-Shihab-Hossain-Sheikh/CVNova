// js/lang.js
// CVNova — English / বাংলা switch for the whole site and for CV section
// headings. It translates the text that is already in the page, so it also
// works for text added later (cards, lists, CV preview).
//
// How to use: load this file on a page. A small button (English / বাংলা) is
// added above the phone bottom bar. The choice is kept in localStorage
// ('cvnova-lang') and used again on the next page.

(function () {
  if (window.__cvnovaLang) return;
  window.__cvnovaLang = true;

  var KEY = 'cvnova-lang';
  var EN = 'en';
  var BN = 'bn';

  // English text (exact, as written in the page) -> Bangla.
  var DICT = {
    // ---- Navigation / shell ----
    'Home': 'হোম',
    'Templates': 'টেমপ্লেট',
    'CV Templates': 'CV টেমপ্লেট',
    'History': 'হিস্টরি',
    'Clear history': 'হিস্টরি মুছুন',
    'No activity yet': 'এখনো কোনো কাজের রেকর্ড নেই',
    'Which CV template or letter you opened, and when you edited it. Kept in this browser only.': 'কোন CV টেমপ্লেট বা চিঠি খুলেছেন আর কখন এডিট করেছেন, তার রেকর্ড। এটি শুধু এই ব্রাউজারে থাকে।',
    'Letters': 'চিঠি',
    'Pricing': 'মূল্য',
    'Companies': 'কোম্পানি',
    'Dashboard': 'ড্যাশবোর্ড',
    'Profile': 'প্রোফাইল',
    'Settings': 'সেটিংস',
    'Logout': 'লগআউট',
    'Log in': 'লগইন',
    'Login': 'লগইন',
    'Sign up': 'সাইন আপ',
    'Register': 'রেজিস্টার',
    'Account': 'অ্যাকাউন্ট',
    'Admin panel': 'অ্যাডমিন প্যানেল',
    'Admin': 'অ্যাডমিন',
    'Workspace': 'ওয়ার্কস্পেস',
    'Menu': 'মেনু',
    'Close': 'বন্ধ',
    'Back': 'ফিরে যান',
    'Next': 'পরবর্তী',
    'Previous': 'আগের',
    'Save': 'সেভ',
    'Cancel': 'বাতিল',
    'Delete': 'মুছুন',
    'Edit': 'এডিট',
    'Search': 'খুঁজুন',
    'Loading…': 'লোড হচ্ছে…',
    'Refresh': 'রিফ্রেশ',
    'Print': 'প্রিন্ট',
    'Download': 'ডাউনলোড',

    // ---- Home page ----
    '1,700 templates': '১,৭০০ টেমপ্লেট',
    'Pay by bKash': 'বিকাশে পেমেন্ট',
    'English templates': 'ইংরেজি ও বাংলা টেমপ্লেট',
    'Start building free': 'বিনামূল্যে শুরু করুন',
    'Browse 1,700 templates': '১,৭০০ টেমপ্লেট দেখুন',
    'Watch 1-min demo': '১ মিনিটের ডেমো দেখুন',
    'Live previews': 'লাইভ প্রিভিউ',
    'Click to see full CV': 'পুরো CV দেখতে ক্লিক করুন',
    'Live preview': 'লাইভ প্রিভিউ',
    'Preview': 'প্রিভিউ',
    'Use template': 'টেমপ্লেট ব্যবহার করুন',
    'Profile auto-fill': 'প্রোফাইল অটো-ফিল',
    'Your saved details fill every new CV.': 'সেভ করা তথ্য দিয়ে প্রতিটি নতুন CV ভরে যায়।',
    'One-click styling': 'এক ক্লিকে স্টাইল',
    'Change colors and fonts in one tap.': 'এক ট্যাপে রঙ ও ফন্ট বদলান।',
    'Editable live preview': 'এডিটযোগ্য লাইভ প্রিভিউ',
    'Edit any line and the CV updates as you type.': 'যেকোনো লাইন এডিট করুন, লেখার সাথে CV বদলায়।',
    'A4 PDF download': 'A4 পিডিএফ ডাউনলোড',
    'Download a print-ready A4 PDF from the builder.': 'বিল্ডার থেকে প্রিন্ট-রেডি A4 পিডিএফ নামান।',
    'Ready to build the CV that': 'যে CV চাকরি পেতে সাহায্য করবে, সেটি তৈরি করুন',
    'Choose a template': 'একটি টেমপ্লেট বাছুন',
    'Create account': 'অ্যাকাউন্ট খুলুন',
    'Create free account': 'ফ্রি অ্যাকাউন্ট খুলুন',
    '1,700 TEMPLATES · LIVE EDITING · A4 PDF': '১,৭০০ টেমপ্লেট · লাইভ এডিটিং · A4 পিডিএফ',
    '1,700 Templates · Live Editing · A4 PDF': '১,৭০০ টেমপ্লেট · লাইভ এডিটিং · A4 পিডিএফ',
    '174 companies · 1,700 designs · ৳30–৳300': '১৭৪ কোম্পানি · ১,৭০০ ডিজাইন · ৳৩০–৳৩০০',
    'Pick one of 1,700 designs, edit each line, and download an A4 PDF.': '১,৭০০ ডিজাইন থেকে একটি বাছুন, প্রতিটি লাইন এডিট করুন এবং A4 পিডিএফ নামান।',
    'Open a card to see the full CV. Edit every line and download as PDF.': 'কার্ড খুলে পুরো CV দেখুন। প্রতিটি লাইন এডিট করে পিডিএফ নামান।',
    'Browse all designs': 'সব ডিজাইন দেখুন',
    'Template library': 'টেমপ্লেট লাইব্রেরি',
    'All prices': 'সব মূল্য',
    'Live CV preview for': 'লাইভ CV প্রিভিউ:',

    // ---- Templates page ----
    'Find the': 'খুঁজে নিন',
    'perfect template': 'নিখুঁত টেমপ্লেট',
    'Choose your price': 'আপনার মূল্য বাছুন',
    'Tap a price to see matching CVs': 'মিলে যাওয়া CV দেখতে দামে ট্যাপ করুন',
    'All': 'সব',
    'Modern': 'মডার্ন',
    'Professional': 'প্রফেশনাল',
    'Minimal': 'মিনিমাল',
    'Creative': 'ক্রিয়েটিভ',
    'Executive': 'এক্সিকিউটিভ',
    'Student': 'স্টুডেন্ট',
    'Academic': 'অ্যাকাডেমিক',
    'ATS-Friendly': 'ATS-বান্ধব',
    'Best': 'সেরা',
    'Newest': 'নতুন',
    'Popular': 'জনপ্রিয়',
    'No templates match.': 'কোনো টেমপ্লেট মেলেনি।',
    'Clear search & filters': 'সার্চ ও ফিল্টার মুছুন',
    'Search company or template': 'কোম্পানি বা টেমপ্লেট খুঁজুন',

    // ---- Builder ----
    'Personal details': 'ব্যক্তিগত তথ্য',
    'Full name': 'পুরো নাম',
    'Job title': 'পদবি',
    'Email': 'ইমেইল',
    'Phone': 'ফোন',
    'Location': 'ঠিকানা',
    'Summary': 'সারসংক্ষেপ',
    'Experience': 'অভিজ্ঞতা',
    'Education': 'শিক্ষা',
    'Skills': 'দক্ষতা',
    'Projects': 'প্রকল্প',
    'Languages': 'ভাষা',
    'Certifications': 'সার্টিফিকেট',
    'Awards': 'পুরস্কার',
    'Interests': 'আগ্রহ',
    'References': 'রেফারেন্স',
    'Personal information': 'ব্যক্তিগত তথ্য',
    'Personal Information': 'ব্যক্তিগত তথ্য',
    'Career objective': 'ক্যারিয়ার লক্ষ্য',
    'Work experience': 'কাজের অভিজ্ঞতা',
    'Academic qualification': 'শিক্ষাগত যোগ্যতা',
    'Add section': 'সেকশন যোগ করুন',
    'Save draft': 'ড্রাফট সেভ করুন',
    'Download PDF': 'পিডিএফ ডাউনলোড',
    'Style & colors': 'স্টাইল ও রঙ',
    'Free download': 'ফ্রি ডাউনলোড',
    'Paid clean': 'পেইড ক্লিন',

    // ---- Letters / pricing ----
    'Application letter': 'আবেদনপত্র',
    'Appointment letter': 'অ্যাপয়েন্টমেন্ট লেটার',
    'English + বাংলা': 'ইংরেজি + বাংলা',
    'Service charge': 'সার্ভিস চার্জ',
    'Total': 'মোট',
    'Pay with bKash': 'বিকাশে পেমেন্ট করুন',

    // ---- Admin ----
    'Users': 'ইউজার',
    'Logins': 'লগইন',
    'Accounts': 'অ্যাকাউন্ট',
    'Traffic': 'ট্রাফিক',
    'Activity logs': 'অ্যাক্টিভিটি লগ',
    'Admins': 'অ্যাডমিন',
    'Premium': 'প্রিমিয়াম',
    'Download requests': 'ডাউনলোড রিকোয়েস্ট',
    'CV Gallery': 'CV গ্যালারি',
    'Search by name or email': 'নাম বা ইমেইল দিয়ে খুঁজুন',
    'Search email, name or method': 'ইমেইল, নাম বা পদ্ধতি খুঁজুন',
    'Free CV downloads': 'ফ্রি CV ডাউনলোড',
    'Revoke all free': 'সব ফ্রি বাতিল',
    'Set active': 'অ্যাকটিভ করুন',
    'Restrict': 'রেস্ট্রিক্ট',
    'Block 24h': '২৪ ঘণ্টা ব্লক',
    'Block': 'ব্লক',
    'Unblock': 'আনব্লক',

    // ---- Auth ----
    'Password': 'পাসওয়ার্ড',
    'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
    'Remember me': 'আমাকে মনে রাখুন',
    'Welcome back': 'আবার স্বাগতম',
    'Sign in': 'সাইন ইন',
    'Email address': 'ইমেইল ঠিকানা',

    // ---- CV headings ----
    'PROFILE': 'প্রোফাইল',
    'SUMMARY': 'সারসংক্ষেপ',
    'PROFESSIONAL SUMMARY': 'পেশাগত সারসংক্ষেপ',
    'CAREER OBJECTIVE': 'ক্যারিয়ার লক্ষ্য',
    'OBJECTIVE': 'লক্ষ্য',
    'WORK EXPERIENCE': 'কাজের অভিজ্ঞতা',
    'EXPERIENCE': 'অভিজ্ঞতা',
    'EMPLOYMENT HISTORY': 'চাকরির ইতিহাস',
    'EDUCATION': 'শিক্ষা',
    'ACADEMIC QUALIFICATION': 'শিক্ষাগত যোগ্যতা',
    'ACADEMIC QUALIFICATIONS': 'শিক্ষাগত যোগ্যতা',
    'SKILLS': 'দক্ষতা',
    'TECHNICAL SKILLS': 'কারিগরি দক্ষতা',
    'PROJECTS': 'প্রকল্প',
    'SELECTED PROJECTS': 'নির্বাচিত প্রকল্প',
    'CERTIFICATIONS': 'সার্টিফিকেট',
    'AWARDS': 'পুরস্কার',
    'ACHIEVEMENTS': 'অর্জন',
    'LANGUAGES': 'ভাষা',
    'INTERESTS': 'আগ্রহ',
    'REFERENCES': 'রেফারেন্স',
    'PERSONAL DETAILS': 'ব্যক্তিগত তথ্য',
    'PERSONAL INFORMATION': 'ব্যক্তিগত তথ্য',
    'EXTRA CURRICULAR ACTIVITIES': 'পাঠ্যক্রম বহির্ভূত কার্যক্রম',
    'DECLARATION': 'ঘোষণাপত্র',
    'CONTACT': 'যোগাযোগ',
    'Resume of': 'জীবনবৃত্তান্ত',
    'RESUME': 'জীবনবৃত্তান্ত',
    'Curriculum Vitae': 'জীবনবৃত্তান্ত',

    // ---- Page names in the sidebar ----
    'Letters & Applications': 'চিঠি ও আবেদন',
    'Resume Builder': 'রিজিউমে বিল্ডার',
    'My CVs': 'আমার CV',
    'Create': 'তৈরি করুন',
    'Builder': 'বিল্ডার',
    'Browse': 'দেখুন',
    'Get Started': 'শুরু করুন',
    'Decline': 'না',
    'Accept all': 'সব গ্রহণ করুন',
    'privacy policy': 'প্রাইভেসি পলিসি',
    'A tiny note about cookies.': 'কুকি নিয়ে ছোট্ট একটি নোট।',
    "We use a few essential cookies to make CVNova work. We don't sell anything. Read our": 'CVNova চালাতে আমরা কয়েকটি জরুরি কুকি ব্যবহার করি। আমরা কিছু বিক্রি করি না। পড়ুন আমাদের',
    'Templates library': 'টেমপ্লেট লাইব্রেরি',
    'Browse all designs': 'সব ডিজাইন দেখুন',

    // ---- Templates page cards ----
    'Achievements': 'অর্জন',
    'Objectives': 'লক্ষ্য',
    'Fields of Interest': 'আগ্রহের ক্ষেত্র',
    'Work Experience': 'কাজের অভিজ্ঞতা',
    'Selected Projects': 'নির্বাচিত প্রকল্প',
    'Professional Summary': 'পেশাগত সারসংক্ষেপ',
    'Application Letters': 'আবেদনপত্র',
    'Appointment Letters': 'অ্যাপয়েন্টমেন্ট লেটার',
    'Appointment': 'অ্যাপয়েন্টমেন্ট',
    'Application': 'আবেদন',

    // ---- Pricing page ----
    'Pricing · bKash payment': 'মূল্য · বিকাশ পেমেন্ট',
    'price in Taka': 'টাকায় মূল্য',
    'Simple designs': 'সাধারণ ডিজাইন',
    'Clean single-column layouts': 'সাদামাটা এক-কলাম লেআউট',
    'Live preview while you edit': 'এডিট করার সময় লাইভ প্রিভিউ',
    'Auto-save': 'অটো-সেভ',
    'Sidebar and banner layouts': 'সাইডবার ও ব্যানার লেআউট',
    'Company-ready CV content': 'কোম্পানির জন্য তৈরি CV কনটেন্ট',
    'Style & color editor': 'স্টাইল ও রঙ এডিটর',
    'Style & Colors': 'স্টাইল ও রঙ',
    'Quick styles — one-click makeover': 'দ্রুত স্টাইল — এক ক্লিকে রূপ বদল',
    'Design changes (font, layout, photo) are free': 'ডিজাইন বদল (ফন্ট, লেআউট, ছবি) ফ্রি',
    'Premium layouts with photo & color accents': 'ছবি ও রঙসহ প্রিমিয়াম লেআউট',
    'Pay once, download every CV and letter free': 'একবার পেমেন্ট, সব CV ও চিঠি ফ্রি ডাউনলোড',
    'Free access': 'ফ্রি অ্যাক্সেস',
    'Every CV template free — clean PDF, no watermark': 'সব CV টেমপ্লেট ফ্রি — ক্লিন পিডিএফ, ওয়াটারমার্ক নেই',
    'Appointment & application letters free': 'অ্যাপয়েন্টমেন্ট ও আবেদনপত্র ফ্রি',
    'No bKash payment on each download': 'প্রতিটি ডাউনলোডে বিকাশ পেমেন্ট নেই',

    // ---- Builder ----
    'Switch template': 'টেমপ্লেট বদলান',
    'Export': 'এক্সপোর্ট',
    'Import': 'ইমপোর্ট',
    'Resume checklist': 'রিজিউমে চেকলিস্ট',
    'Start from scratch (clear example text)': 'শুরু থেকে শুরু করুন (উদাহরণ লেখা মুছুন)',
    'Required': 'আবশ্যক',
    'Auto-fill from my profile': 'প্রোফাইল থেকে অটো-ফিল',
    'Copies your name, contact, links, key skills and starter summary.': 'আপনার নাম, যোগাযোগ, লিংক, মূল দক্ষতা ও শুরুর সারসংক্ষেপ কপি করে।',
    'AI help': 'AI সহায়তা',
    'Write with AI': 'AI দিয়ে লিখুন',
    'Pick one, or type your own in the box.': 'একটি বেছে নিন, বা বক্সে নিজে লিখুন।',
    'These are your own facts. Tap ▾ on a line to pick a standard value, or ? to see what to write.': 'এগুলো আপনার নিজের তথ্য। ▾ চাপলে বাছাই করা যায়, ? চাপলে কী লিখতে হবে দেখা যায়।',
    'AI can draft this from your details. You can also write it yourself.': 'আপনার তথ্য দিয়ে AI খসড়া লিখে দিতে পারে। নিজেও লিখতে পারেন।',
    'Ask what to write here. Writing without AI is fine too.': 'এখানে কী লিখবেন জিজ্ঞেস করুন। AI ছাড়াও লেখা যায়।',
    'Done. Edit any line you like, or write it yourself.': 'হয়ে গেছে। যেকোনো লাইন এডিট করুন, বা নিজে লিখুন।',
    'Ask what to write here. Writing without AI is fine too.': 'এখানে কী লিখবেন জিজ্ঞেস করুন। AI ছাড়াও লেখা যায়।',
    'Photo': 'ছবি',
    'Upload photo': 'ছবি আপলোড',
    'Remove': 'মুছুন',
    'Experience, education & skills': 'অভিজ্ঞতা, শিক্ষা ও দক্ষতা',
    'Text on CV (all editable)': 'CV-তে লেখা (সব এডিটযোগ্য)',
    'Ready to send?': 'পাঠানোর জন্য তৈরি?',
    'Change style': 'স্টাইল বদলান',
    'See preview': 'প্রিভিউ দেখুন',
    'My resumes': 'আমার রিজিউমে',
    'New': 'নতুন',
    'No saved resumes yet. Type a name and hit 💾 Save.': 'এখনো সেভ করা রিজিউমে নেই। নাম লিখে 💾 Save চাপুন।',

    // ---- Long intro paragraphs ----
    'Search by price, company or industry. Every card is a real CV preview. Only 10 CVs load on one page, so the site stays fast on slow internet.': 'দাম, কোম্পানি বা ইন্ডাস্ট্রি দিয়ে খুঁজুন। প্রতিটি কার্ড আসল CV প্রিভিউ। এক পেজে ১০টি CV লোড হয়, তাই ধীর ইন্টারনেটেও সাইট দ্রুত থাকে।',
    'Pick a letter, fill your details with a live A4 preview, and download a clean PDF. Appointment letters look like big-company letterheads and need admin approval. Application letters are plain black & white and cost only ৳20 — no admin approval needed.': 'চিঠি বাছুন, লাইভ A4 প্রিভিউতে আপনার তথ্য দিন, তারপর ক্লিন পিডিএফ নামান। অ্যাপয়েন্টমেন্ট লেটার বড় কোম্পানির লেটারহেডের মতো, এতে অ্যাডমিন অনুমোদন লাগে। আবেদনপত্র সাদা-কালো এবং এর দাম মাত্র ৳২০ — অ্যাডমিন অনুমোদন লাগে না।',
    'Big-company letterhead styles for Bangladesh standard jobs. Each template has its own price (৳115–৳235) + ৳5 service. Pay by bKash and the admin approves the clean PDF.': 'বাংলাদেশের চাকরির জন্য বড় কোম্পানির লেটারহেড স্টাইল। প্রতিটি টেমপ্লেটের নিজস্ব দাম (৳১১৫–৳২৩৫) + ৳৫ সার্ভিস। বিকাশে পেমেন্ট করুন, অ্যাডমিন ক্লিন পিডিএফ approve করবে।',
    'Download free with a watermark. Or pay ৳30–৳300 plus ৳5 for a clean PDF by bKash.': 'ওয়াটারমার্কসহ ফ্রি নামান। অথবা বিকাশে ৳৩০–৳৩০০ + ৳৫ দিয়ে ক্লিন পিডিএফ নিন।',
    'Pay by bKash and the admin accepts. Then every CV and letter downloads clean, with no watermark, until the package ends.': 'বিকাশে পেমেন্ট করুন, অ্যাডমিন approve করবে। তারপর প্যাকেজ শেষ হওয়া পর্যন্ত সব CV ও চিঠি ক্লিন, ওয়াটারমার্ক ছাড়া নামাতে পারবেন।',
    'Download free with a watermark, or pay by bKash for a clean PDF.': 'ওয়াটারমার্কসহ ফ্রি নামান, বা বিকাশে দিয়ে ক্লিন পিডিএফ নিন।',
    'Free to edit. Download free with a watermark, or pay for a clean PDF without watermark.': 'এডিট করা ফ্রি। ওয়াটারমার্কসহ ফ্রি নামান, বা ওয়াটারমার্ক ছাড়া ক্লিন পিডিএফের জন্য পেমেন্ট করুন।',
    'Free to build. Download free with a watermark, or pay for a clean PDF.': 'তৈরি করা ফ্রি। ওয়াটারমার্কসহ ফ্রি নামান, বা ক্লিন পিডিএফের জন্য পেমেন্ট করুন।',

    // ---- Home CV gallery (js/home-gallery.js) ----
    'Template gallery': 'টেমপ্লেট গ্যালারি',
    'All CVs in one place,': 'সব CV এক জায়গায়,',
    'sorted by style': 'স্টাইল অনুযায়ী সাজানো',
    'Pick a style. See its best designs with a real live CV inside. Open any card, edit every line, and download an A4 PDF.': 'একটি স্টাইল বাছুন। ভেতরে আসল লাইভ CV সহ তার সেরা ডিজাইনগুলো দেখুন। যেকোনো কার্ড খুলুন, প্রতিটি লাইন এডিট করুন, তারপর A4 পিডিএফ নামান।',
    '— Clean, contemporary layouts with gradient accents.': '— পরিষ্কার, আধুনিক লেআউট, গ্রেডিয়েন্ট রঙসহ।',
    '— Formal, timeless designs for corporate roles.': '— কর্পোরেট কাজের জন্য ফরমাল, চিরন্তন ডিজাইন।',
    '— Whitespace-first, ATS-safe, no distractions.': '— খালি জায়গা বেশি, ATS-নিরাপদ, বাড়তি কিছু নেই।',
    '— Bold, expressive layouts for designers.': '— ডিজাইনারদের জন্য সাহসী, ভাবপূর্ণ লেআউট।',
    '— Senior-level, leadership-focused designs.': '— সিনিয়র পদ ও নেতৃত্বের জন্য ডিজাইন।',
    '— For freshers & first jobs — education first.': '— ফ্রেশার ও প্রথম চাকরির জন্য — আগে শিক্ষা।',
    '— Long-form CVs for research & teaching.': '— গবেষণা ও শিক্ষকতার জন্য লম্বা CV।',
    '— Simplest layout — maximum parser compatibility.': '— সবচেয়ে সহজ লেআউট — সর্বোচ্চ পার্সার সহায়তা।',
    'Browse all 1,700 templates →': 'সব ১,৭০০ টেমপ্লেট দেখুন →',
    'Make a CV for a company →': 'কোম্পানির জন্য CV বানান →',
    'See all': 'সব দেখুন',

    // ---- Templates page quick start ----
    'Start a CV in one tap': 'এক ট্যাপে CV শুরু করুন',
    'Pick your CV type — the editor opens with the right sections in place.': 'আপনার CV-র ধরন বাছুন — এডিটর সঠিক সেকশনগুলো নিয়ে খুলবে।',
    'Fresher / student': 'ফ্রেশার / শিক্ষার্থী',
    'Education, projects and skills — no job needed.': 'শিক্ষা, প্রজেক্ট ও দক্ষতা — চাকরি লাগবে না।',
    'Start fresher CV →': 'ফ্রেশার CV শুরু করুন →',
    'Experienced (1–5 years)': 'অভিজ্ঞ (১–৫ বছর)',
    'Work first, then education and skills.': 'আগে কাজ, তারপর শিক্ষা ও দক্ষতা।',
    'Start experienced CV →': 'অভিজ্ঞ CV শুরু করুন →',
    'Senior / manager': 'সিনিয়র / ম্যানেজার',
    'Results, leadership, certificates and awards.': 'ফলাফল, নেতৃত্ব, সার্টিফিকেট ও পুরস্কার।',
    'Start senior CV →': 'সিনিয়র CV শুরু করুন →',
    'Career change': 'পেশা বদল',
    'Skills and training first, old jobs after.': 'আগে দক্ষতা ও প্রশিক্ষণ, পরে পুরোনো কাজ।',
    'Start career-change CV →': 'পেশা বদলের CV শুরু করুন →',

    // ---- Letters page filters and cards ----
    'English + Bengali': 'ইংরেজি + বাংলা',
    'All letters': 'সব চিঠি',
    'All languages': 'সব ভাষা',
    'Bengali': 'বাংলা',
    'English': 'ইংরেজি',
    'Need a matching': 'মিলে যাওয়া',
    'Plain black & white, simple and to the point — no colour. Fixed price': 'সাদা-কালো, সহজ ও স্পষ্ট — রঙ নেই। নির্দিষ্ট দাম',
    'admin approval': 'অ্যাডমিন অনুমোদন',
    'no admin approval needed': 'অ্যাডমিন অনুমোদন লাগে না',
    'no admin approval': 'অ্যাডমিন অনুমোদন নেই',
    'service charge': 'সার্ভিস চার্জ',

    // ---- Builder top bar and form ----
    '← Templates': '← টেমপ্লেট',
    '✦ My CV score': '✦ আমার CV স্কোর',
    'Name and email': 'নাম ও ইমেইল',
    'Photo (required)': 'ছবি (আবশ্যক)',
    'Take a tour': 'ট্যুর দেখুন',
    'Professional summary': 'পেশাগত সারসংক্ষেপ',
    'Full Name': 'পুরো নাম',
    'Job Title': 'পদবি',
    'LinkedIn': 'লিংকডইন',
    'GitHub': 'গিটহাব',
    'Website': 'ওয়েবসাইট',
    'Address': 'ঠিকানা',
    'Nationality': 'জাতীয়তা',
    'Date of birth': 'জন্ম তারিখ',
    'Marital status': 'বৈবাহিক অবস্থা',
    'Religion': 'ধর্ম',
    'Add': 'যোগ করুন',
    'Add item': 'আইটেম যোগ করুন',
    'Remove item': 'আইটেম মুছুন',
    'Choose a photo': 'ছবি বাছুন',
    'Change photo': 'ছবি বদলান',
    'Save this resume': 'এই রিজিউমে সেভ করুন',
    'Create a new CV': 'নতুন CV তৈরি করুন',
    'Back to templates': 'টেমপ্লেটে ফিরে যান',
    'Website / Portfolio': 'ওয়েবসাইট / পোর্টফোলিও',
    '💾 Save': '💾 সেভ',
    '📁 My resumes ▾': '📁 আমার রিজিউমে ▾',
    '🖨 Print': '🖨 প্রিন্ট',
    '🎨 Style & colors': '🎨 স্টাইল ও রঙ',
    '⤓ Export': '⤓ এক্সপোর্ট',
    '⤒ Import': '⤒ ইমপোর্ট',
    '🎓 Take a tour': '🎓 ট্যুর দেখুন',
    '👤 Auto-fill from my profile': '👤 প্রোফাইল থেকে অটো-ফিল',
    'Every design has its own': 'প্রতিটি ডিজাইনের নিজস্ব আছে',
    'Free with': 'ফ্রি',
    'Need a matching': 'মিলে যাওয়া',
    '🚀 Projects': '🚀 প্রকল্প',
    '🏅 Certifications': '🏅 সার্টিফিকেট',
    '🌐 Languages': '🌐 ভাষা',
    '🏆 Awards': '🏆 পুরস্কার',
    '📚 Training': '📚 প্রশিক্ষণ',
    '🤝 Volunteering': '🤝 স্বেচ্ছাসেবা',
    '📄 Publications': '📄 প্রকাশনা',
    'Add a section…': 'সেকশন যোগ করুন…',
    '✨ AI help': '✨ AI সহায়তা'
  };

  // Attributes that may hold English UI text.
  var ATTRS = ['placeholder', 'aria-label', 'title'];

  // Whole phrases inside a longer text node (headings split by <span>).
  var PHRASES = {
    'Build a': 'তৈরি করুন',
    'job-winning CV': 'চাকরি-জেতা CV',
    'in minutes.': 'মিনিটেই।',
    'See the CV': 'CV দেখুন',
    'before you click': 'ক্লিক করার আগেই',
    'Ready to build the CV that': 'যে CV চাকরি পেতে সাহায্য করবে, সেটি তৈরি করুন',
    'gets you hired?': 'চাকরি পেতে সাহায্য করবে?',
    'Free to edit.': 'এডিট করা ফ্রি।',
    'for your career': 'আপনার ক্যারিয়ারের জন্য',
    'Modern': 'মডার্ন',
    'Professional': 'প্রফেশনাল',
    'Minimal': 'মিনিমাল',
    'Creative': 'ক্রিয়েটিভ',
    'Executive': 'এক্সিকিউটিভ',
    'Student': 'স্টুডেন্ট',
    'Academic': 'অ্যাকাডেমিক',
    'ATS-Friendly': 'ATS-বান্ধব',
    'Choose a template': 'একটি টেমপ্লেট বাছুন',
    'templates': 'টেমপ্লেট',
    'all designs': 'সব ডিজাইন',
    'designs': 'ডিজাইন',
    'letters': 'চিঠি',
    'Letters': 'চিঠি',
    'all letters': 'সব চিঠি',
    'Appointment': 'অ্যাপয়েন্টমেন্ট',
    'Application': 'আবেদন',
    'all categories': 'সব ক্যাটাগরি',
    'showing': 'দেখানো হচ্ছে',
    'per page': 'প্রতি পেজে',
    'templates →': 'টেমপ্লেট →',
    'admin approval needed': 'অ্যাডমিন অনুমোদন লাগে',
    'admin approval': 'অ্যাডমিন অনুমোদন',
    'service charge': 'সার্ভিস চার্জ',
    'per day': 'প্রতিদিন',
    'days': 'দিন',
    'My resumes': 'আমার রিজিউমে',
    'Take a tour': 'ট্যুর দেখুন',
    'Style & colors': 'স্টাইল ও রঙ',
    'Auto-fill from my profile': 'প্রোফাইল থেকে অটো-ফিল',
    'Bangladesh standard jobs': 'বাংলাদেশের চাকরি',
    'English + Bengali': 'ইংরেজি + বাংলা',
    'appointment': 'অ্যাপয়েন্টমেন্ট',
    'application': 'আবেদন',
    'Premium': 'প্রিমিয়াম',
    'professional': 'প্রফেশনাল',
    'academic': 'অ্যাকাডেমিক',
    'layouts': 'লেআউট',
    'rich styling': 'সমৃদ্ধ স্টাইল',
    'only': 'মাত্র',
    'See': 'দেখুন',
    'with': 'সহ',
    'and': 'ও',
    'months': 'মাস',
    'Days': 'দিন',
    'Pick a template…': 'একটি টেমপ্লেট বাছুন…',
    'Pricing…': 'মূল্য…',
    'Open dashboard': 'ড্যাশবোর্ড খুলুন',
    'Start building free': 'বিনামূল্যে শুরু করুন'
  };

  var BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

  function toBanglaDigits(text) {
    return text.replace(/[0-9]/g, function (d) { return BN_DIGITS[+d]; });
  }

  var WORD_RE = /[A-Za-z0-9]/;

  // Longest phrase first, so "all letters" wins over "letters".
  var PHRASE_KEYS = Object.keys(PHRASES).sort(function (a, b) { return b.length - a.length; });

  function replacePhrases(text) {
    var out = text;
    PHRASE_KEYS.forEach(function (en) {
      if (out.indexOf(en) === -1) return;
      // Whole words only, so "letters" never changes the middle of a word.
      if (WORD_RE.test(en)) {
        var safe = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var re = new RegExp('(^|[^A-Za-z0-9])' + safe + '(?![A-Za-z0-9])', 'g');
        out = out.replace(re, function (m, lead) { return lead + PHRASES[en]; });
      } else {
        out = out.split(en).join(PHRASES[en]);
      }
    });
    return out;
  }

  var originals = new Map();
  var current = EN;
  var observer = null;
  var timer = null;

  function isSkipped(el) {
    if (!el || !el.tagName) return true;
    var tag = el.tagName.toLowerCase();
    return tag === 'script' || tag === 'style' || tag === 'noscript' ||
      tag === 'textarea' || tag === 'code' || tag === 'pre' ||
      el.isContentEditable || el.closest('[data-no-translate]') ||
      el.closest('.lang-switch');
  }

  function translateTextNode(node) {
    // Always work from the English text, so a louder dictionary can still
    // change a line that was translated with an older dictionary.
    var raw = node.__cvOrig !== undefined ? node.__cvOrig : node.nodeValue;
    if (!raw || !raw.trim()) return;
    var key = raw.trim();
    // The site name never changes.
    if (key.indexOf('CVNova') !== -1) return;
    var bn = DICT[key];
    if (bn) {
      if (node.__cvOrig === undefined) { node.__cvOrig = raw; originals.set(node, raw); }
      var lead = raw.slice(0, raw.indexOf(key));
      var tail = raw.slice(raw.indexOf(key) + key.length);
      node.nodeValue = lead + bn + tail;
      return;
    }

    if (/^[0-9]+$/.test(key)) {
      if (node.__cvOrig === undefined) { node.__cvOrig = raw; originals.set(node, raw); }
      node.nodeValue = raw.replace(key, toBanglaDigits(key));
      return;
    }

    var withPhrases = replacePhrases(raw);
    if (withPhrases !== raw) {
      if (node.__cvOrig === undefined) { node.__cvOrig = raw; originals.set(node, raw); }
      node.nodeValue = toBanglaDigits(withPhrases);
    }
  }

  function translateElementAttrs(el) {
    ATTRS.forEach(function (attr) {
      var v = el.getAttribute && el.getAttribute(attr);
      if (!v) return;
      var bn = DICT[v.trim()];
      if (!bn) return;
      el.setAttribute(attr, bn);
    });
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      if (!isSkipped(root.parentElement)) translateTextNode(root);
      return;
    }
    if (root.nodeType !== 1) return;
    if (isSkipped(root)) return;
    translateElementAttrs(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (!isSkipped(n.parentElement)) translateTextNode(n);
    }
    root.querySelectorAll('*').forEach(translateElementAttrs);
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (list) {
      if (current !== BN) return;
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        list.forEach(function (m) {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 1 || n.nodeType === 3) walk(n);
          });
          if (m.type === 'characterData' && m.target) walk(m.target);
        });
      }, 40);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function stopObserver() {
    if (observer) { observer.disconnect(); observer = null; }
  }

  function toBengali() {
    if (!document.body) return;
    walk(document.body);
    document.documentElement.lang = 'bn';
    document.documentElement.classList.add('lang-bn');
    startObserver();
    // Parts of the page (sidebar, cards, lists) can arrive a moment later.
    [120, 400, 900, 1600].forEach(function (ms) {
      setTimeout(function () {
        if (current === BN && document.body) walk(document.body);
      }, ms);
    });
  }

  function toEnglish() {
    stopObserver();
    originals.forEach(function (value, key) {
      if (typeof key === 'string') return;
      try { key.nodeValue = value; } catch (e) {}
      try { key.__cvOrig = undefined; } catch (e) {}
    });
    originals.clear();
    document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function (el) {
      ATTRS.forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (!v) return;
        for (var en in DICT) {
          if (DICT[en] === v) { el.setAttribute(attr, en); return; }
        }
      });
    });
    document.documentElement.lang = 'en';
    document.documentElement.classList.remove('lang-bn');
  }

  function apply(lang) {
    current = lang === BN ? BN : EN;
    if (current === BN) toBengali(); else toEnglish();
    updateButton();
  }

  var btn, btnEn, btnBn;

  function updateButton() {
    if (!btn) return;
    // English mode shows no Bangla word, and Bangla mode shows no English
    // word. The switch itself is not translated by the dictionary.
    var bnMode = current === BN;
    btnEn.textContent = bnMode ? 'ইংরেজি' : 'English';
    btnBn.textContent = bnMode ? 'বাংলা' : 'Bengali';
    btn.setAttribute('aria-label', bnMode ? 'ভাষা' : 'Language');
    btnEn.classList.toggle('on', current === EN);
    btnBn.classList.toggle('on', current === BN);
    btnEn.setAttribute('aria-pressed', current === EN ? 'true' : 'false');
    btnBn.setAttribute('aria-pressed', current === BN ? 'true' : 'false');
  }

  function set(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  }

  // ---- Drag and drop: the pill can be moved anywhere on the page ----
  var POS_KEY = 'cvnova-lang-pos';

  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  function place(x, y) {
    if (!btn) return;
    var w = btn.offsetWidth || 96;
    var h = btn.offsetHeight || 32;
    var left = clamp(x, 6, Math.max(6, window.innerWidth - w - 6));
    var top = clamp(y, 6, Math.max(6, window.innerHeight - h - 6));
    btn.style.left = left + 'px';
    btn.style.top = top + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    return { x: left, y: top };
  }

  function savePos() {
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (e) {}
  }

  function restorePos() {
    var pos = null;
    try { pos = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); } catch (e) {}
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') place(pos.x, pos.y);
  }

  var drag = null;
  var suppressClick = false;

  function enableDrag() {
    function onMove(e) {
      if (!drag) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.sx) < 5 && Math.abs(e.clientY - drag.sy) < 5) return;
        drag.moved = true;
        btn.classList.add('dragging');
      }
      if (e.cancelable) e.preventDefault();
      place(e.clientX - drag.dx, e.clientY - drag.dy);
    }

    function endDrag() {
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', endDrag, true);
      document.removeEventListener('pointercancel', endDrag, true);
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      btn.classList.remove('dragging');
      if (moved) {
        savePos();
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 120);
      }
    }

    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var r = btn.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId };
      document.addEventListener('pointermove', onMove, true);
      document.addEventListener('pointerup', endDrag, true);
      document.addEventListener('pointercancel', endDrag, true);
    });
    btn.addEventListener('click', function (e) {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    window.addEventListener('resize', function () {
      var r = btn.getBoundingClientRect();
      place(r.left, r.top);
    });
  }

  function buildButton() {
    if (document.querySelector('.lang-switch')) return;
    btn = document.createElement('div');
    btn.className = 'lang-switch';
    btn.setAttribute('data-no-translate', '');
    btn.setAttribute('role', 'group');
    btn.setAttribute('aria-label', 'Language / ভাষা');
    btn.innerHTML = '<button type="button" data-lang="en">English</button><button type="button" data-lang="bn">বাংলা</button>';
    btnEn = btn.querySelector('[data-lang="en"]');
    btnBn = btn.querySelector('[data-lang="bn"]');
    btnEn.addEventListener('click', function () { set(EN); });
    btnBn.addEventListener('click', function () { set(BN); });
    document.body.appendChild(btn);
    updateButton();
    enableDrag();
    restorePos();
  }

  var css = document.createElement('style');
  css.textContent = [
    '.lang-switch{position:fixed;right:12px;bottom:82px;z-index:9998;display:flex;gap:2px;padding:3px;',
    'border-radius:999px;background:#fff;border:1px solid #dfe5ec;box-shadow:0 6px 18px rgba(15,23,42,.16);',
    'cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.lang-switch.dragging{cursor:grabbing;box-shadow:0 10px 26px rgba(15,23,42,.26)}',
    '.lang-switch button{border:0;background:transparent;font:700 12px/1 Inter,"Noto Sans Bengali",sans-serif;',
    'padding:7px 12px;border-radius:999px;cursor:pointer;color:#475569;touch-action:manipulation}',
    '.lang-switch button.on{background:#4f46e5;color:#fff}',
    'html[data-theme="dark"] .lang-switch{background:#0f172a;border-color:#334155}',
    'html[data-theme="dark"] .lang-switch button{color:#cbd5e1}',
    'html.lang-bn body{font-family:"Noto Sans Bengali",Inter,Arial,sans-serif}',
    '@media print{.lang-switch{display:none}}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  function boot() {
    buildButton();
    var saved = EN;
    try { saved = localStorage.getItem(KEY) === BN ? BN : EN; } catch (e) {}
    apply(saved);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.CVNovaLang = { set: set, get: function () { return current; } };
})();
