// js/templates-extra.js
// CVNova — 1,000 extra templates: 500 English and 500 Bangla (বাংলা).
// Built from curated word pools so every template has a unique name and id.
// templates-data.js adds categoryLabel, styleClass, look (colors/font) and
// combines these with the original 200 designs (total 1,200).

const EN_ADJ = [
  'Aurel', 'Bold', 'Civic', 'Dawn', 'Elite', 'Grand', 'Halo', 'Ivy', 'Jade', 'Keen',
  'Lumen', 'Mint', 'Noble', 'Onyx', 'Prime', 'Quill', 'Rise', 'Swift', 'Trust', 'Urban',
  'Vista', 'Wave', 'Zen', 'Apex', 'Focus'
];
const EN_NOUN = [
  'Pro', 'Edge', 'Line', 'Craft', 'Frame', 'Grid', 'Path', 'Point', 'Works', 'Lab',
  'Space', 'View', 'Star', 'Core', 'Flow', 'Form', 'Shift', 'Desk', 'Zone', 'Hub'
];

const BN_ADJ = [
  'উজ্জ্বল', 'নীল', 'সবুজ', 'স্মার্ট', 'আধুনিক', 'পরিষ্কার', 'সুন্দর', 'প্রফেশনাল', 'সৃজনশীল', 'নবীন',
  'শীর্ষ', 'মেধাবী', 'স্বপ্নময়', 'সম্মানিত', 'বিশ্বস্ত', 'সহজ', 'সুশৃঙ্খল', 'গতিশীল', 'উন্নত', 'নির্বাচিত',
  'সফল', 'অগ্রগামী', 'প্রিয়', 'রঙিন', 'শান্ত'
];
const BN_NOUN = [
  'সিভি', 'রেজুমে', 'প্রোফাইল', 'জীবনী', 'কর্মপথ', 'ক্যারিয়ার', 'পরিচিতি', 'প্রতিবেদন', 'পোর্টফোলিও', 'উপস্থাপনা',
  'নথি', 'অভিযাত্রা', 'পদক্ষেপ', 'নকশা', 'ছন্দ', 'প্রভা', 'আলো', 'বৃত্তান্ত', 'ডায়েরি', 'সংকলন'
];

const CATEGORY_CYCLE = [
  'modern', 'professional', 'minimal', 'creative',
  'executive', 'student', 'academic', 'ats'
];
const ARCH_CYCLE = [
  'sidebar-left', 'sidebar-right', 'minimal-teal', 'classic-boxed', 'timeline',
  'banner-bd', 'banner-split', 'sidebar-bars', 'sidebar-dark', 'europass',
  'bd-table', 'ats-pure', 'ats-table'
];

const TAGS_BY_CAT = {
  modern: ['modern', 'tech', 'clean', 'professional'],
  professional: ['professional', 'corporate', 'formal', 'office'],
  minimal: ['minimal', 'clean', 'simple', 'ats'],
  creative: ['creative', 'design', 'portfolio', 'bold'],
  executive: ['executive', 'leadership', 'senior', 'corporate'],
  student: ['student', 'fresher', 'entry-level', 'internship'],
  academic: ['academic', 'research', 'teaching', 'formal'],
  ats: ['ats', 'clean', 'minimal', 'corporate']
};

const BN_CAT_WORD = {
  modern: 'আধুনিক', professional: 'পেশাদার', minimal: 'মিনিমাল', creative: 'সৃজনশীল',
  executive: 'নেতৃত্বের', student: 'শিক্ষার্থী', academic: 'একাডেমিক', ats: 'এটিএস-বান্ধব'
};

const EN_DESC = [
  'Clean, recruiter-friendly layout with clear headings and strong hierarchy.',
  'Modern single-page design that keeps your achievements easy to scan.',
  'Sharp professional layout with balanced spacing and tidy section blocks.',
  'Polished design built for job portals and human recruiters alike.',
  'Structured modern CV with bold headers and calm, readable body text.',
  'Professional layout with a clear story flow from summary to skills.'
];
const BN_DESC = [
  'পরিষ্কার ও পেশাদার বাংলা সিভি — চাকরির আবেদনের জন্য সহজে পড়া যায়।',
  'আধুনিক বাংলা রেজুমে ডিজাইন — অভিজ্ঞতা ও দক্ষতা সাজানো থাকে গুছিয়ে।',
  'সুন্দর ও গোছানো বাংলা সিভি, নিয়োগকর্তার জন্য দ্রুত স্ক্যানযোগ্য।',
  'পেশাদার বাংলা জীবনবৃত্তান্ত — শিরোনাম স্পষ্ট, লেখা পরিষ্কার।',
  'নতুন ও অভিজ্ঞ সবার জন্য মানানসই আধুনিক বাংলা সিভি লেআউট।',
  'সহজ ভাষার বাংলা সিভি — শিক্ষা, অভিজ্ঞতা ও দক্ষতা আলাদা ব্লকে।'
];

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const extra = [];

// 500 English templates
for (let i = 0; i < 500; i++) {
  const name = `${EN_ADJ[i % EN_ADJ.length]} ${EN_NOUN[Math.floor(i / EN_ADJ.length)]}`;
  const category = CATEGORY_CYCLE[i % CATEGORY_CYCLE.length];
  extra.push({
    id: 'en-' + slug(name),
    name,
    lang: 'en',
    category,
    tags: [...TAGS_BY_CAT[category], 'english'],
    description: EN_DESC[i % EN_DESC.length],
    popularity: 80 + ((i * 7) % 13),
    archetype: ARCH_CYCLE[(i * 5) % ARCH_CYCLE.length]
  });
}

// 500 Bangla templates (প্রতিটির আলাদা বাংলা নাম ও আইডি)
for (let i = 0; i < 500; i++) {
  const name = `${BN_ADJ[i % BN_ADJ.length]} ${BN_NOUN[Math.floor(i / BN_ADJ.length)]}`;
  const category = CATEGORY_CYCLE[(i + 3) % CATEGORY_CYCLE.length];
  extra.push({
    id: 'bn-' + String(i + 1).padStart(3, '0'),
    name,
    lang: 'bn',
    category,
    tags: [...TAGS_BY_CAT[category], 'bangla', 'বাংলা', BN_CAT_WORD[category]],
    description: BN_DESC[i % BN_DESC.length],
    popularity: 80 + ((i * 11) % 13),
    archetype: ARCH_CYCLE[(i * 7 + 2) % ARCH_CYCLE.length]
  });
}

export const EXTRA_TEMPLATES = extra;
