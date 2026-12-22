# CVNova

Static website. Every page URL is clean (no `.html` at the end). Example: `/pricing`, `/about`.

## ১. Node দিয়ে চালানো

দরকার: Node.js 18 বা তার উপরে। (`npm install` লাগবে না, কোনো dependency নেই।)

```bash
npm start
```

অথবা:

```bash
node server.js
```

তারপর ব্রাউজারে খুলুন: http://localhost:3000

Port বদলাতে চাইলে:

```bash
PORT=4000 npm start
```

Windows PowerShell-এ:

```powershell
$env:PORT=4000; npm start
```

Host-এ চালাতে চাইলে পুরো ফোল্ডার আপলোড করুন। Host নিজেই `npm start` বা `node server.js` চালাবে আর `PORT` নেবে।

## ২. GitHub Pages-এ দেওয়া

1. সব ফাইল `main` branch-এর root-এ push করুন।
2. GitHub-এ repo খুলে যান: **Settings → Pages**।
3. **Source**: `Deploy from a branch`।
4. **Branch**: `main`, folder: `/ (root)`। তারপর **Save**।
5. ১-২ মিনিট অপেক্ষা করুন। সাইট খুলবে: `https://<username>.github.io/CVNova/`

নোট: `.nojekyll` আর `404.html` ফাইল দুটো মুছবেন না। সব লিংক relative, তাই `/CVNova/` subfolder-এ ঠিকঠাক কাজ করবে।

## ৩. দরকারি ফাইল

- `server.js` — Node server, clean URL চালায় আর `.html` URL-কে clean URL-এ redirect করে।
- `package.json` — `npm start` script।
- `.nojekyll` — GitHub Pages-এ ফাইল সরাসরি serve করার জন্য।
- `404.html` — পেজ না পাওয়া গেলে দেখায়।
- `login.html`, `register.html`, `forgot-password.html`, `reset-password.html` — লগইন, অ্যাকাউন্ট তৈরি আর পাসওয়ার্ড রিসেট পেজ।
- `dashboard.html` — লগইনের পরের ড্যাশবোর্ড (সেভ করা রিজিউমের তালিকা, লাইভ প্রিভিউ, সার্চ, ডুপ্লিকেট, এক্সপোর্ট, ডিলিট)।
- `profile.html` — ইউজারের প্রোফাইল (নাম, হেডলাইন, ফোন, লোকেশন, লিংক, বায়ো)।
- `settings.html` — সেটিংস (থিম, পাসওয়ার্ড বদল, সেভ করা রিজিউম সরাসরি A4 PDF ডাউনলোড, ডেটা এক্সপোর্ট/ইমপোর্ট/ক্লিয়ার)।
- `js/templates-data.js` — ৭০০টি ইংরেজি টেমপ্লেটের তালিকা (নাম, ক্যাটাগরি, আর্কিটাইপ, রঙ, ফন্ট) আর related template সাজেশন। নতুন ৫০০টি ইংরেজি টেমপ্লেট `js/templates-extra.js`-এ তৈরি হয়।
- `js/gallery.js` — প্রতিটি CV (নাম, যোগাযোগ, ছবি, সব তথ্য) অ্যাডমিন প্যানেলের CV Gallery-তে পাঠায়; লগইন না করেও কাজ করে। একই ব্রাউজারে একই CV বারবার সেভ করলে একই সারি আপডেট হয়, আর প্রতি ব্রাউজারে সর্বোচ্চ ৫টি CV রাখা হয়।
- `letters.html`, `letter-builder.html` — ৫০০টি অ্যাপয়েন্টমেন্ট লেটার আর ৫০০টি আবেদনপত্রের (অ্যাপ্লিকেশন লেটার) তালিকা আর বিল্ডার (লাইভ A4 প্রিভিউসহ)।
- `js/letters-data.js`, `js/letters-render.js` — ১,০০০টি লেটার টেমপ্লেট (২৫০ ইংরেজি + ২৫০ বাংলা অ্যাপয়েন্টমেন্ট, ২৫০ + ২৫০ আবেদনপত্র), বাংলাদেশের ৫০টি স্ট্যান্ডার্ড চাকরির পদ, নমুনা লেখা আর A4 রেন্ডারার।
- `js/letter-pdf.js` — পেইড লেটারের পরিষ্কার PDF; সার্ভারের একবার-ব্যবহারের টোকেন ছাড়া PDF খোলে না।
- `css/letters.css` — লেটারের কাগজের ডিজাইন (বড় কোম্পানির লেটারহেড ১০টি স্টাইল; আবেদনপত্র সাদা-কালো, রঙ ছাড়া) আর তালিকা/প্রিভিউর স্টাইল।
- `js/sample-data.js` — প্রতিটি ক্যাটাগরির স্যাম্পল CV ডেটা (প্রিভিউ আর নতুন রিজিউমে লোড হয়) আর প্রোফাইল অটো-ফিল।
- `js/pdf-export.js` — রিজিউমকে A4 প্রিন্ট ফ্রেমে রেন্ডার করে ব্রাউজারের "Save as PDF" ডায়ালগ খোলে (বিল্ডার আর সেটিংস দুটোতেই)।
- `js/main.js` — সাইডবার, মোবাইল টপবার, লগইন অবস্থার সাথে সাইডবারের Sync, থিম, ফুটার।
- `css/sidebar.css` — সাইডবার, মোবাইল ড্রয়ার আর কম্প্যাক্ট লেআউটের স্টাইল।
- `css/account.css` — ড্যাশবোর্ড, প্রোফাইল আর সেটিংস পেজের শেয়ার্ড স্টাইল।
- `js/auth.js` — Supabase দিয়ে লগইন, রেজিস্ট্রেশন, লগআউট, পাসওয়ার্ড রিসেট আর প্রোফাইল সেভ।
- `js/storage.js` — রিজিউম সেভ, ডুপ্লিকেট, ডিলিট, এক্সপোর্ট, ইমপোর্ট, সব ক্লিয়ার।
- `js/supabaseClient.js` — আপনার Supabase Project URL আর anon key।
- `css/auth.css` — লগইন/রেজিস্টার/রিসেট পেজের স্টাইল।

## ৪. লগইন, রেজিস্টার ও পাসওয়ার্ড রিসেট (Supabase)

লগইন সিস্টেম Supabase Auth দিয়ে চলে। পেজগুলো:

- `/login` — লগইন
- `/register` — নতুন অ্যাকাউন্ট তৈরি
- `/forgot-password` — পাসওয়ার্ড ভুলে গেলে রিসেট লিংকের ইমেইল পাঠায়
- `/reset-password` — ইমেইলের লিংক খোলার পর নতুন পাসওয়ার্ড সেট করা
- `/dashboard` — লগইনের পরের ড্যাশবোর্ড
- `/profile` — প্রোফাইল এডিট (লগইন লাগবে)
- `/settings` — সেটিংস (লগইন লাগবে)

### ৪.১ Project URL আর anon key বসানো

`js/supabaseClient.js` ফাইলে আপনার প্রজেক্টের URL আর publishable (anon) key বসান। Supabase Dashboard → **Project Settings → API** থেকে কপি করুন:

```js
const SUPABASE_URL = "https://<project-ref>.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_...";
```

### ৪.২ Supabase-এ URL Configuration (জরুরি)

এটা না করলে ইমেইলের লিংক ভুল ঠিকানায় (যেমন `localhost:3000`) যাবে, আর পাসওয়ার্ড রিসেট পেজ খুলবে না।

1. Supabase Dashboard → **Authentication → URL Configuration**-এ যান।
2. **Site URL**-এ আপনার সাইটের ঠিকানা দিন:
   - GitHub Pages: `https://<username>.github.io/CVNova/`
   - নিজের ডোমেইন: `https://your-domain.com/`
3. **Redirect URLs**-এ যোগ করুন:
   - `https://<username>.github.io/CVNova/dashboard`
   - `https://<username>.github.io/CVNova/reset-password`
   - `https://your-domain.com/dashboard`
   - `https://your-domain.com/reset-password`
   - লোকালে টেস্টের জন্য: `http://localhost:3000/dashboard` আর `http://localhost:3000/reset-password`
4. **Save** চাপুন।

Google আর Facebook লগইন চালু করার ধাপগুলো নিচের **৯. Supabase সেটআপ চেকলিস্ট**-এ একসাথে দেওয়া আছে।

### ৪.৩ ইমেইল আর পাসওয়ার্ড

- নতুন অ্যাকাউন্টে Supabase একটি confirmation ইমেইল পাঠায়। লিংক ক্লিক করলে অ্যাকাউন্ট চালু হয়, তারপর লগইন করা যায়।
- "Forgot password?" দিলে ইমেইলে আসা লিংক খুললে `/reset-password` পেজে নতুন পাসওয়ার্ড সেট করা যায়।
- ইমেইল না এলে Supabase → **Authentication → Users**-এ ইউজারটি আছে কি না দেখুন, আর স্প্যাম ফোল্ডার দেখুন।
- ইমেইলের লেখা বা লিংক বদলাতে: **Authentication → Email Templates**।

### ৪.৪ লগআউট করলে কী মুছে

লগআউট করলে শুধু Supabase-এর লগইন সেশন মুছে যায়। ব্রাউজারে সেভ করা রিজিউম ড্রাফট, সেভ করা রিজিউম আর থিম (localStorage) মুছে যায় না।

## ৫. সাইডবার ও লেআউট

- সব পেজে একই সাইডবার (`js/main.js` তৈরি করে, স্টাইল `css/sidebar.css`)। সাইডবারে সাইটের সব টপিক গ্রুপ করে সাজানো: **Workspace** (Home, Dashboard, Templates, Builder, Profile, Settings), **Learn**, **Help & Company**, **Legal**।
- ডেস্কটপে সাইডবার সবসময় বাঁ দিকে থাকে (236px), পেজের কনটেন্ট কম্প্যাক্ট থাকে — লম্বা স্ক্রল লাগে না।
- মোবাইলে (960px বা কম) সাইডবার ড্রয়ার হয়ে যায়। উপরে হ্যামবার্গার মেনু আর থিম বাটন থাকে।
- **লগইন অবস্থার সাথে Sync:** লগইন করা থাকলে সাইডবারের নিচে "Sign in / Get Started"-এর বদলে ইউজারের নাম, ইমেইল, Profile লিংক, Settings আর Logout বাটন দেখায়, আর Workspace-এ Dashboard / Profile / Settings লিংক যোগ হয়। হোম পেজের "Start building free" বাটনও "Open dashboard" হয়ে যায়। লগআউট করলে আবার আগের অবস্থায় ফিরে আসে।
- প্রোফাইলের নাম বদলালে সাইডবারের নামও সঙ্গে সঙ্গে বদলায়।

## ৬. অ্যাকাউন্ট পেজ

### ৬.১ ড্যাশবোর্ড (`/dashboard`)

- সেভ করা রিজিউমের তালিকা, প্রতিটির লাইভ CV প্রিভিউ, টেমপ্লেট ব্যাজ আর শেষ এডিটের সময়।
- সার্চ, Open (বিল্ডারে খোলে), Duplicate, Export JSON, Delete।
- উপরে: নাম/ইমেইল চিপ (ক্লিক করলে প্রোফাইল), Settings, থিম টগল, Logout।
- "New resume" বাটন টেমপ্লেট পেজে নিয়ে যায়।

### ৬.২ প্রোফাইল (`/profile`)

- নাম, প্রফেশনাল হেডলাইন, ফোন, লোকেশন, LinkedIn, পোর্টফোলিও/ওয়েবসাইট, ছোট বায়ো।
- সেভ করলে Supabase user metadata-তে যায় (তাই অন্য ডিভাইসেও পাওয়া যায়) আর ব্রাউজারে ক্যাশ থাকে।
- ইমেইল এখানে বদলানো যায় না (ওটা সাইন-ইন ইমেইল)।

### ৬.৩ সেটিংস (`/settings`)

- **Appearance:** Light / Dark থিম বাছাই। থিম `cvnova-theme` key-তে সেভ হয়।
- **Account:** ইমেইল দেখা, নতুন পাসওয়ার্ড সেট (কমপক্ষে ৮ অক্ষর), Logout।
- **Saved data:** সেভ করা রিজিউমের সংখ্যা আর তালিকা। প্রতিটি রিজিউমের পাশে **Download PDF** — এক ক্লিকেই A4 PDF প্রিন্ট ডায়ালগ খোলে, তারপর "Save as PDF" বেছে নিলেই ফাইল সেভ হয়। এছাড়া সব ডেটার JSON ব্যাকআপ এক্সপোর্ট, ব্যাকআপ ইমপোর্ট, সব রিজিউম ক্লিয়ার (confirm সহ)।

নোট: রিজিউম আর ড্রাফট এই ব্রাউজারের localStorage-এ থাকে (`cvnova-resumes` key)। অন্য ডিভাইসে নিতে চাইলে সেটিংস থেকে ব্যাকআপ এক্সপোর্ট করে সেখানে ইমপোর্ট করুন।

## ৬.৪ টেমপ্লেট, বিল্ডার ও প্রোফাইল অটো-ফিল

- **৭০০টি আলাদা টেমপ্লেট:** ৮টি ক্যাটাগরিতে ৭০০টি ইংরেজি টেমপ্লেট। প্রতিটির নিজের নাম, লেআউট (১৩টি আর্কিটাইপ), অ্যাকসেন্ট রঙ, ফন্ট আর পেপার টিন্ট আছে। বাংলা CV টেমপ্লেট আর টেমপ্লেট পেজের ভাষা ফিল্টার বাদ দেওয়া হয়েছে।
- **নাম বদলানো:** বিল্ডারের Personal details-এ "Full Name"-এ নিজের নাম লিখলেই CV-এর একদম উপরের নাম বদলে যায়; উপরের রিজিউম নামের ঘরও (`resumeName`) এডিট করা যায়।
- **একসাথে সব লোড হয় না:** টেমপ্লেট পেজে ক্যাটাগরি, দাম আর কোম্পানি ফিল্টার আছে, আর প্রতি পেজে ১০টি করে টেমপ্লেট লোড হয়।
- **Related সাজেশন:** যেকোনো টেমপ্লেট প্রিভিউ খুললে নিচে মিলে যাওয়া ৬টি related টেমপ্লেট দেখায় (একই ট্যাগ/ক্যাটাগরি/লেআউট)। ক্লিক করলেই সেটির প্রিভিউ খোলে। বিল্ডারেও "Switch template" মডালে বর্তমান টেমপ্লেটের ১২টি related ডিজাইন আসে; ক্লিক করলে ডেটা রেখেই নতুন স্টাইল বসে।
- **প্রিভিউর ডেটাই এডিট হয়:** টেমপ্লেট কার্ডে যে স্যাম্পল CV দেখা যায়, "Use template" করলে সেই ডেটাই বিল্ডারের ফর্মে চলে আসে — ব্যবহারকারী প্রতিটি লাইন এডিট করে নিজের CV বানাতে পারে।
- **প্রোফাইল অটো-ফিল:** নতুন রিজিউম খুললে প্রোফাইলে সেভ করা নাম, হেডলাইন, ইমেইল, ফোন, লোকেশন আর লিংক অটোমেটিক ফর্মে বসে (স্যাম্পল ডেটার উপরে)। Personal Info-তে "Fill from profile" বাটন দিয়েও যেকোনো সময় আনা যায়।
- **সহজ স্টাইল এডিটিং:** "Style & colors" প্যানেলের উপরে ৮টি এক-ক্লিক Quick style (Modern Indigo, ATS Plain, Executive Amber ইত্যাদি) আর ২০টি কালার প্যালেট। নিচের "More style options"-এ কাস্টম রঙ, ফন্ট, স্পেসিং, ফটো আর লেআউট।
- **A4 PDF (ফ্রি ও পেইড):** বিল্ডারের "Download PDF" আর সেটিংসের প্রতিটি রিজিউমের "Download PDF" একই A4 প্রিন্ট ফ্রেম ব্যবহার করে। ডাউনলোড পপআপে দুটি অপশন:
  - **Download free (৳0):** PDF-এ CVNova ওয়াটারমার্ক থাকে। লগইন, পেমেন্ট বা অ্যাডমিন অনুমোদন লাগে না — সাথে সাথে খোলে।
  - **Pay & download:** ওয়াটারমার্ক ছাড়া পরিষ্কার PDF। bKash পেমেন্ট + অ্যাডমিন অনুমোদন লাগে।
- **ব্লক/রেস্ট্রিক্ট:** লগইন করা অ্যাকাউন্ট ব্লক বা রেস্ট্রিক্ট থাকলে দুটো ডাউনলোডই বন্ধ থাকে।

## ৬.৫ হোম পেজ

হোম পেজ ছোট ও পরিষ্কার করা হয়েছে: হিরো, ৪টি লাইভ টেমপ্লেট প্রিভিউ, ৪টি ছোট ফিচার কার্ড আর একটি CTA। পুরোনো বড় স্ট্যাটস ব্যান্ড, ৬টি ফিচার কার্ডের গ্রিড আর "How it works" ধাপ বাদ দেওয়া হয়েছে।

## ৬.৬ অ্যাপয়েন্টমেন্ট ও আবেদনপত্র (Letters)

- **৫০০টি অ্যাপয়েন্টমেন্ট লেটার (২৫০ ইংরেজি + ২৫০ বাংলা):** বড় কোম্পানির লেটারহেড স্টাইলে ১০টি ডিজাইন — কোম্পানির নাম, লোগো ইনিশিয়াল, ঠিকানা, ফোন, ইমেইল, ওয়েবসাইট, স্মারক নং, তারিখ, কর্মচারীর নাম-ঠিকানা, পদবি, বিভাগ, যোগদানের তারিখ, কর্মস্থল, বেতন, পরীক্ষাকাল, কর্মঘণ্টা, ছুটি, শর্তাবলী, স্বাক্ষর আর স্বীকৃতি — সব এডিট করা যায়। বাংলাদেশের ৫০টি স্ট্যান্ডার্ড চাকরির পদ (সফটওয়্যার ইঞ্জিনিয়ার, হিসাবরক্ষক, সেলস এক্সিকিউটিভ, গার্মেন্টস মার্চেন্ডাইজার, নার্স, শিক্ষক ইত্যাদি) সাপোর্টেড।
  - প্রতিটি টেমপ্লেটের নিজের দাম (৳১১৫–৳২৩৫) + ৳৫ সার্ভিস চার্জ। bKash পেমেন্টের পর অ্যাডমিন Accept করলে তবেই পরিষ্কার PDF খোলে (আগের পেইড CV-র মতোই একবার-ব্যবহারের টোকেন দিয়ে)।
- **৫০০টি আবেদনপত্র (২৫০ ইংরেজি + ২৫০ বাংলা):** সাদা-কালো, রঙ ছাড়া, সহজ-সরল ফরম্যাট (৫টি প্লেইন স্টাইল × ৫০টি চাকরির পদ)। দাম মাত্র **৳২০** (কোনো সার্ভিস চার্জ নেই)। bKash TrxID জমা দিলেই অটো-অ্যাপ্রুভ হয়ে সাথে সাথে পরিষ্কার PDF খোলে — **অ্যাডমিন অনুমোদন লাগে না**। পেমেন্টের রেকর্ড অ্যাডমিন প্যানেলের Download requests-এ Approved হিসেবে দেখা যায় (নোট: Auto-approved — Application Letter)।
- **টোকেন:** দুটো লেটারেই পরিষ্কার PDF সার্ভারের একবার-ব্যবহারের টোকেন ছাড়া তৈরি হয় না (`supabase/paid-download-tokens.sql` লাগবে; নতুন `supabase/setup.sql`-এও আছে)।
- **সেটআপ:** `supabase/letters.sql` একবার Supabase SQL Editor-এ চালান (নতুন `supabase/setup.sql` বা `supabase/admin-panel.sql` চালালেও এটা এমনিতেই হয়ে যায়)।
- **সাইডবার/ফুটার:** মেনুতে **Letters** লিংক যোগ করা আছে।

## ৭. সাইটের পেজ

- **মূল:** `/` (হোম), `/templates`, `/builder`, `/features`, `/pricing`, `/about`, `/contact`, `/faq`
- **Android অ্যাপ:** `manifest.json`, `icons/`, `sw.js` — Chrome-এ "Install app" দিয়ে হোম স্ক্রিনে অ্যাপের মতো বসে
- **আইনি:** `/privacy` (কুকি ও GDPR তথ্যসহ), `/terms`
- **অ্যাকাউন্ট:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/dashboard`, `/profile`, `/settings`
- **অ্যাডমিন:** `/admin` (শুধু অ্যাডমিন ইমেইল)

## ৮. অ্যাডমিন প্যানেল (ব্লক, রেস্ট্রিক্ট, ডাউনলোড অ্যাপ্রুভাল)

অ্যাডমিন প্যানেল Supabase-এর টেবিল ও RPC ফাংশন ব্যবহার করে। একবার সেটআপ করতে হবে:

1. Supabase Dashboard → **SQL Editor** → **New query**।
2. `supabase/setup.sql` ফাইলের পুরো লেখা পেস্ট করুন। (এতে অ্যাডমিন প্যানেল আর লগইন রেকর্ড — দুটোই আছে।) একবার **Run** চাপলেই সব সেটআপ হয়ে যাবে; আবার চালালেও সমস্যা হয় না।
3. পুরোনো `supabase/admin-panel.sql` আর `supabase/login-records.sql` ফাইল দুটোও আগের মতোই কাজ করে (একটার পর একটা চালালে হবে)।
4. সাইটে আপনার অ্যাডমিন ইমেইল দিয়ে লগইন করলে সাইডবারে **Admin panel** লিংক দেখাবে, আর খুলবে `/admin`।
5. অন্য কাউকে অ্যাডমিন করতে চাইলে Supabase SQL Editor-এ চালান: `insert into public.admin_users(email) values ('second@example.com') on conflict do nothing;`

অ্যাডমিন যা করতে পারবে:

- **Users ট্যাব:** কাউকে **Block** (সময়সহ — ১ ঘণ্টা, ৬ ঘণ্টা, ২৪ ঘণ্টা, ৩ দিন, ৭ দিন, কাস্টম তারিখ-সময়, বা ম্যানুয়াল আনব্লক পর্যন্ত), **Restrict**, **Unblock/Unrestrict** করা। সময়সহ ব্লক নির্দিষ্ট সময় পেরোলে নিজে থেকেই খুলে যায় (ইউজারের পেজ নিজেই স্ট্যাটাস চেক করে)।
- **Download requests ট্যাব:** ইউজার পেইড (ওয়াটারমার্ক ছাড়া) PDF ডাউনলোড চাইলে রিকোয়েস্ট এখানে আসে (নতুন রিকোয়েস্টের ব্যাজও সাইডবারে দেখায়)। **Accept** করলে ইউজারের পেজ নিজেই পরিষ্কার PDF খুলে দেয়; **Reject** করলে ডাউনলোড হয় না। ফ্রি (ওয়াটারমার্কসহ) ডাউনলোড এখানে আসে না।
- **Logins ট্যাব:** প্রতিটি ইউজারের ইমেইল, লগইন পদ্ধতি (Email / Google / Facebook), শেষ লগইনের সময় আর লগইন সংখ্যা দেখায়; ইমেইল/নাম/পদ্ধতি দিয়ে সার্চ করা যায়।
- **Accounts ট্যাব:** `users` টেবিলের সব অ্যাকাউন্টের Gmail, নাম, লগইন পদ্ধতি আর `password_saved` দেখায় (Google/Facebook-এ পাসওয়ার্ড থাকে না)। আগে `supabase/users.sql` চালান।
- **CV Gallery ট্যাব:** সাইটে যে কেউ CV বানালে (লগইন করুক বা না করুক) সেটি সিরিয়াল নম্বরসহ এখানে সেভ হয় — নাম, ইমেইল, ফোন, ছবি, টেমপ্লেট, ভাষা আর CV-এর সব তথ্য। **View details** চাপলে ছবি ও পুরো CV দেখা যায়।
- **স্প্যাম বন্ধ:** একই ব্রাউজার থেকে একই রিজিউম সেভ করলে নতুন সারি হয় না, পুরোনো সারিই আপডেট হয়। এক ব্রাউজারে সর্বোচ্চ ৫টি CV থাকতে পারে; ৬ষ্ঠটি সেভ করলে ওই ব্রাউজারের সবচেয়ে পুরোনো সারিটি মুছে যায়।
- **Block** করলে ইউজার বিল্ডার ব্যবহার করতে বা ডাউনলোড করতে পারবে না। **Restrict** করলে এডিট করতে পারবে, কিন্তু ডাউনলোড বন্ধ থাকবে।
- অ্যাডমিন নিজের স্ট্যাটাস বদলাতে পারবে না (নিজেকে ব্লক হয়ে যাওয়া থেকে বাঁচাতে)। প্রতিটি অ্যাকশন `admin_logs` টেবিলে জমা থাকে।

ফ্রি বনাম পেইড ডাউনলোড:

- **ফ্রি ডাউনলোড:** সাইন-ইন, পেমেন্ট বা অ্যাপ্রুভাল লাগে না। PDF-এ সবসময় **“CVNova by Shihab”** ওয়াটারমার্ক থাকে, আর রিপিট হওয়া ওয়াটারমার্ক প্রতি পৃষ্ঠায় দেখা যায়।
- **পেইড ডাউনলোড (পরিষ্কার, ওয়াটারমার্ক ছাড়া):** bKash TrxID জমা দেওয়ার পর অ্যাডমিন Accept করলে সার্ভার একটি **একবার ব্যবহারযোগ্য টোকেন** দেয় (`complete_download`)। ব্রাউজার সেই টোকেন সার্ভারে যাচাই করে একবার ব্যবহার করে (`redeem_download_token`), তারপরই পরিষ্কার PDF তৈরি হয়। টোকেন ছাড়া, পুরোনো/ব্যবহৃত টোকেন দিয়ে বা ব্রাউজার কোড বদলে পরিষ্কার PDF বানানো যায় না — টোকেন না মিললে `js/pdf-export.js` কোনো PDF খোলে না। টোকেন ১৫ মিনিট পর্যন্ত বৈধ এবং শুধু একবার কাজ করে।
- এটি কাজ করতে `supabase/paid-download-tokens.sql` একবার Supabase SQL Editor-এ চালান (নতুন `supabase/setup.sql`-এও এটি আছে)।

ফাঁকা বা কাজ না করা কনটেন্টের পেজ (portal, press, partners, community, help-center) আর অব্যবহৃত JS ফাইল (navbar.js, animations.js, blog.js) মুছে দেওয়া হয়েছে।

অপ্রয়োজনীয় কনটেন্ট/আইনি পেজ (resume-guide, cover-letter, ats-tips, career, design, guide, blog, security, cookies, gdpr) মুছে দেওয়া হয়েছে। এসব তথ্য Privacy Policy ও ছোট FAQ-তে আছে।

লগইন করা অবস্থায় `/login` বা `/register` খুললে সেটা `/dashboard`-এ পাঠিয়ে দেয়।

## ৯. Supabase সেটআপ চেকলিস্ট (Google/Facebook লগইন + Admin panel)

নিচের ধাপগুলো উপর থেকে নিচে করুন। প্রতিটি কাজ শেষ হলে ঘরে টিক দিন।

### ৯.১ Admin panel আর Logins ট্যাব

- [ ] Supabase Dashboard → **SQL Editor** → **New query** খুলুন।
- [ ] `supabase/setup.sql` ফাইলের পুরো লেখা পেস্ট করে **Run** চাপুন। একবার চালালেই অ্যাডমিন প্যানেল আর লগইন রেকর্ড — দুটোই সেটআপ হয়। আবার চালালেও ক্ষতি নেই।
- [ ] পুরোনো দুই ফাইল আলাদা চালাতে চাইলে আগে `supabase/admin-panel.sql`, পরে `supabase/login-records.sql` চালান। দুটোই আগের মতো কাজ করে।
- [ ] Google / Facebook / ইমেইল দিয়ে বানানো প্রতিটি অ্যাকাউন্টের ইমেইল, নাম আর লগইন পদ্ধতি `public.users` টেবিলে নিজে থেকে সেভ করতে `supabase/users.sql` ফাইলটিও একবার SQL Editor-এ চালান (নতুন `supabase/setup.sql` চালালে এটাও হয়ে যায়)। এরপর Supabase Dashboard → **Table Editor → users**-এ সব ইউজার দেখা যাবে। পাসওয়ার্ড কখনো প্লেইন টেক্সটে সেভ হয় না — Google/Facebook পাসওয়ার্ড শেয়ার করে না, আর ইমেইল সাইনআপের পাসওয়ার্ড Supabase Auth হ্যাশ করে `auth.users`-এ রাখে।
- [ ] ৭০০টি টেমপ্লেটের পেইড ডাউনলোড কাজ করতে `supabase/template-prices-1200.sql` ফাইলটিও একবার SQL Editor-এ চালান (সব টেমপ্লেটের দাম বসে; আগের ডেটা নষ্ট হয় না)।
- [ ] পেইড (ওয়াটারমার্ক ছাড়া) ডাউনলোডের একবার-ব্যবহারের টোকেন চালু করতে `supabase/paid-download-tokens.sql` ফাইলটিও একবার SQL Editor-এ চালান (নতুন `supabase/setup.sql` চালালে এটা এমনিতেই হয়ে যায়)।
- [ ] অ্যাডমিন প্যানেলের **CV Gallery** ট্যাব চালু করতে `supabase/cv-gallery.sql` ফাইলটিও একবার SQL Editor-এ চালান (নতুন `supabase/setup.sql` চালানলেও এটা এমনিতেই হয়ে যায়)। আগে চালানো হয়ে থাকলে আবার চালান — প্রতি ব্রাউজারে ৫টি CV-র সীমা তখন চালু হবে আর বাড়তি পুরোনো সারি মুছে যাবে।
- [ ] অ্যাপয়েন্টমেন্ট ও আবেদনপত্রের দাম আর পেমেন্ট চালু করতে `supabase/letters.sql` ফাইলটিও একবার SQL Editor-এ চালান (নতুন `supabase/setup.sql` চালানলেও এটা এমনিতেই হয়ে যায়)।
- [ ] নিজের ইমেইল অ্যাডমিন তালিকায় আছে কি না দেখুন। `supabase/setup.sql`-এ `mdshihabshak5@gmail.com` আর `mdshihabshak62@gmail.com` লেখা আছে। অন্য ইমেইল হলে SQL Editor-এ চালান: `insert into public.admin_users(email) values ('your-email@gmail.com') on conflict do nothing;`
- [ ] সাইটে ওই ইমেইল দিয়ে লগইন করে সাইডবারে **Admin panel** লিংক দেখুন।
- [ ] Admin panel → **Logins** ট্যাবে গিয়ে ইমেইল, লগইন পদ্ধতি আর শেষ লগইনের সময় দেখুন। খালি থাকলে **Check again** চাপুন।

### ৯.২ Google লগইন

- [ ] Google Cloud Console → **APIs & Services → Credentials → Create Credentials → OAuth client ID** → **Web application** বাছুন।
- [ ] **Authorized JavaScript origins**-এ সাইটের ঠিকানা দিন: `https://md-shihab-hossain-sheikh.github.io` (নিজের ডোমেইন থাকলে সেটিও)।
- [ ] **Authorized redirect URIs**-এ হুবহু দিন: `https://nrgqfyetkixqfssyrazq.supabase.co/auth/v1/callback`।
  - `<project-ref>` বা `<username>` লেখা বসাবেন না; এগুলো শুধু উদাহরণ।
  - ফাঁকা জায়গা বা বাড়তি স্ল্যাশ দিলে Google “The attempted action failed” এরর দেখায়।
- [ ] **Use this client for an AI-powered agent** চেকবক্সটি খুলে (আনচেক) রাখুন।
- [ ] **Create** চাপুন, তারপর **Client ID** আর **Client Secret** কপি করুন।
- [ ] Supabase → **Authentication → Providers → Google** চালু করে Client ID/Secret বসিয়ে **Save** চাপুন।

### ৯.৩ Facebook লগইন

- [ ] Meta for Developers → **Create App** → প্ল্যাটফর্ম হিসেবে **Facebook** বাছুন।
- [ ] App-এর ভেতরে **Facebook Login → Settings** খুলুন।
- [ ] **Valid OAuth Redirect URIs**-এ হুবহু দিন: `https://nrgqfyetkixqfssyrazq.supabase.co/auth/v1/callback`।
- [ ] **App Settings → Basic** খুলে **App Domains** ঘরে দিন: `md-shihab-hossain-sheikh.github.io` আর `nrgqfyetkixqfssyrazq.supabase.co`। এটা না দিলে Facebook “Can't load URL” এরর দেখায়।
- [ ] **App ID** আর **App Secret** কপি করুন।
- [ ] Supabase → **Authentication → Providers → Facebook** চালু করে App ID/Secret বসিয়ে **Save** চাপুন।

### ৯.৪ ফিরে আসার ঠিকানা (Redirect URLs)

- [ ] Supabase → **Authentication → URL Configuration** → **Redirect URLs**-এ যোগ করুন:
  - `https://md-shihab-hossain-sheikh.github.io/CVNova/dashboard`
  - `https://md-shihab-hossain-sheikh.github.io/CVNova/reset-password`
  - নিজের ডোমেইন থাকলে সেই দুটোও; লোকালে `http://localhost:3000/dashboard` আর `http://localhost:3000/reset-password`
- [ ] **Site URL** সাইটের মূল ঠিকানা করে **Save** চাপুন।
- [ ]Google/Facebook থেকে ফিরে আসার লিংক এখন PKCE (`?code=...`) আর পুরোনো `#access_token=...` দুটোই ধরতে পারে, আর যেকোনো পেজে ল্যান্ড করলেও সেশন সেভ করে `/dashboard`-এ পাঠায়।

### ৯.৫ শেষ পরীক্ষা

- [ ] `/login` বা `/register` খুলে **Google** দিয়ে ঢুকুন → সরাসরি `/dashboard`-এ যাবে।
- [ ] **Facebook** দিয়েও একবার ঢুকুন → সরাসরি `/dashboard`-এ যাবে।
- [ ] রেজিস্টার পেজে **Apple** বাটন নেই; শুধু Google আর Facebook আছে।
- [ ] Admin panel → **Logins** ট্যাবে নতুন লগইনের সারি আসবে, পদ্ধতি Google/Facebook/Email দেখাবে।
- [ ] পাসওয়ার্ড কোথাও সেভ বা দেখানো হয় না; Supabase Auth পাসওয়ার্ড হ্যাশ করে রাখে।

### ৯.৬ সমস্যা হলে

- **Facebook “Can't load URL”:** Facebook app → **App Settings → Basic → App Domains**-এ `md-shihab-hossain-sheikh.github.io` আর `nrgqfyetkixqfssyrazq.supabase.co` যোগ করুন। **Facebook Login → Settings**-এর Redirect URI হুবহু মিলিয়ে **Save changes** চাপুন।
- **লগইনের পর `localhost:3000`-এ যায় বা `Unable to exchange external code` আসে:** Supabase **Site URL** আর **Redirect URLs**-এ আসল সাইটের ঠিকানা আছে কি না দেখুন। Facebook **App Secret** হুবহু বসিয়েছেন কি না দেখুন (কপি-পেস্টে বাড়তি ফাঁকা জায়গা যেন না থাকে)। Facebook app **Live** মোডে রাখুন।
- **Logins ট্যাব খালি:** আগে `supabase/setup.sql` চালান। তারপর সাইটে একবার রিফ্রেশ বা নতুন করে লগইন করুন। পুরোনো লগইনও তালিকায় দেখাবে, কারণ তালিকা `auth.users` থেকেও আসে।
