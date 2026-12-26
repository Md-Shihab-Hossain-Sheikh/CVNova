// js/templates-bn.js
// CVNova — 2,700 Bangla CV templates:
//   • 500 original Bangla designs (restored, ids bn-001 … bn-500)
//   • 2,200 Bangla mirrors of the English designs (same layout, category,
//     colour family and price; Bangla name, Bangla sample text, Bangla font).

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

/* ---------- Original 500 Bangla templates (restored) ---------- */
const BN_ADJ = [
  'উজ্জ্বল', 'নীল', 'সবুজ', 'স্মার্ট', 'আধুনিক', 'পরিষ্কার', 'সুন্দর', 'প্রফেশনাল', 'সৃজনশীল', 'নবীন',
  'শীর্ষ', 'মেধাবী', 'স্বপ্নময়', 'সম্মানিত', 'বিশ্বস্ত', 'সহজ', 'সুশৃঙ্খল', 'গতিশীল', 'উন্নত', 'নির্বাচিত',
  'সফল', 'অগ্রগামী', 'প্রিয়', 'রঙিন', 'শান্ত'
];
const BN_NOUN = [
  'সিভি', 'রেজুমে', 'প্রোফাইল', 'জীবনী', 'কর্মপথ', 'ক্যারিয়ার', 'পরিচিতি', 'প্রতিবেদন', 'পোর্টফোলিও', 'উপস্থাপনা',
  'নথি', 'অভিযাত্রা', 'পদক্ষেপ', 'নকশা', 'ছন্দ', 'প্রভা', 'আলো', 'বৃত্তান্ত', 'ডায়েরি', 'সংকলন'
];
const BN_DESC = [
  'পরিষ্কার ও পেশাদার বাংলা সিভি — চাকরির আবেদনের জন্য সহজে পড়া যায়।',
  'আধুনিক বাংলা রেজুমে ডিজাইন — অভিজ্ঞতা ও দক্ষতা সাজানো থাকে গুছিয়ে।',
  'সুন্দর ও গোছানো বাংলা সিভি, নিয়োগকর্তার জন্য দ্রুত স্ক্যানযোগ্য।',
  'পেশাদার বাংলা জীবনবৃত্তান্ত — শিরোনাম স্পষ্ট, লেখা পরিষ্কার।',
  'নতুন ও অভিজ্ঞ সবার জন্য মানানসই আধুনিক বাংলা সিভি লেআউট।',
  'সহজ ভাষার বাংলা সিভি — শিক্ষা, অভিজ্ঞতা ও দক্ষতা আলাদা ব্লকে।'
];

const LEGACY_BN = [];
for (let i = 0; i < 500; i++) {
  const name = `${BN_ADJ[i % BN_ADJ.length]} ${BN_NOUN[Math.floor(i / BN_ADJ.length)]}`;
  const category = CATEGORY_CYCLE[(i + 3) % CATEGORY_CYCLE.length];
  LEGACY_BN.push({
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

/* ---------- 2,200 Bangla mirrors of the English designs ---------- */
// Two separate word pools give every mirror its own Bangla name.
const M_ADJ = [
  'সুবিন্যস্ত', 'লাবণ্যময়', 'দৃঢ়', 'অভিজাত', 'তীক্ষ্ণ', 'উৎসাহী', 'দক্ষ', 'পরিপাটি', 'মনোরম', 'উদ্যোগী',
  'প্রাণবন্ত', 'নিরাপদ', 'স্বতন্ত্র', 'ভরসাযোগ্য', 'সমৃদ্ধ', 'চমৎকার', 'সরল', 'প্রাঞ্জল', 'বিনম্র', 'দূরদর্শী',
  'কর্মঠ', 'আন্তরিক', 'স্পষ্ট', 'ঐতিহ্যবাহী', 'নিখুঁত', 'গোছানো', 'আকর্ষণীয়', 'শালীন', 'বহুমুখী', 'প্রতিষ্ঠিত'
];
const M_NOUN = [
  'শৈলী', 'বিন্যাস', 'কাঠামো', 'রূপ', 'ধারা', 'পৃষ্ঠা', 'তালিকা', 'সংক্ষেপ', 'বর্ণনা', 'প্রস্তুতি',
  'সূচনা', 'প্রয়াস', 'নির্বাচন', 'প্রতিচ্ছবি', 'প্রবাহ', 'স্তর', 'সারাংশ', 'ভিত্তি', 'চিত্র', 'অধ্যায়',
  'গ্রন্থ', 'পত্র', 'সম্ভার', 'বুনন', 'আলেখ্য', 'মেলবন্ধন', 'অভিলাষ', 'সাজসজ্জা', 'লহর', 'বর্ণালী'
];
const M_SUFFIX = ['', 'প্রো', 'প্লাস'];

export function buildBanglaTemplates(enTemplates) {
  const mirrors = [];
  const sources = enTemplates.slice(0, 2200);
  sources.forEach((src, i) => {
    const category = src.category || 'modern';
    const block = Math.floor(i / 900);
    const name = `${M_ADJ[i % M_ADJ.length]} ${M_NOUN[Math.floor(i / M_ADJ.length) % M_NOUN.length]}${M_SUFFIX[Math.min(block, M_SUFFIX.length - 1)] ? ' ' + M_SUFFIX[Math.min(block, M_SUFFIX.length - 1)] : ''}`;
    const tags = [...new Set([
      ...(src.tags || []).filter(t => t !== 'english'),
      'bangla', 'বাংলা', BN_CAT_WORD[category]
    ])];
    mirrors.push({
      id: 'bn-' + src.id,
      name,
      lang: 'bn',
      category,
      tags,
      description: `${BN_DESC[(i + 2) % BN_DESC.length]} (${BN_CAT_WORD[category]} ধাঁচ)`,
      popularity: src.popularity || 80,
      archetype: src.archetype || 'classic-boxed'
    });
  });
  return [...LEGACY_BN, ...mirrors];
}
