// js/templates-extra.js
// CVNova — 500 extra English templates.
// Built from curated word pools so every template has a unique name and id.
// templates-data.js adds categoryLabel, styleClass, look (colors/font) and
// combines these with the original 200 designs (total 700).

const EN_ADJ = [
  'Aurel', 'Bold', 'Civic', 'Dawn', 'Elite', 'Grand', 'Halo', 'Ivy', 'Jade', 'Keen',
  'Lumen', 'Mint', 'Noble', 'Onyx', 'Prime', 'Quill', 'Rise', 'Swift', 'Trust', 'Urban',
  'Vista', 'Wave', 'Zen', 'Apex', 'Focus'
];
const EN_NOUN = [
  'Pro', 'Edge', 'Line', 'Craft', 'Frame', 'Grid', 'Path', 'Point', 'Works', 'Lab',
  'Space', 'View', 'Star', 'Core', 'Flow', 'Form', 'Shift', 'Desk', 'Zone', 'Hub'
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

const EN_DESC = [
  'Clean, recruiter-friendly layout with clear headings and strong hierarchy.',
  'Modern single-page design that keeps your achievements easy to scan.',
  'Sharp professional layout with balanced spacing and tidy section blocks.',
  'Polished design built for job portals and human recruiters alike.',
  'Structured modern CV with bold headers and calm, readable body text.',
  'Professional layout with a clear story flow from summary to skills.'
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

export const EXTRA_TEMPLATES = extra;
