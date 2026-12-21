// js/pricing.js
// CVNova — template pricing (৳30–৳300 by design quality) + ৳5 service charge,
// price-tier filters, bKash payment details and the support link.

export const SERVICE_CHARGE = 5;
export const BKASH_NUMBER = '01307082141';
export const BKASH_NUMBER_FULL = '+8801307082141';
export const FACEBOOK_URL = 'https://www.facebook.com/cvnova123';

export const MIN_PRICE = 30;
export const MAX_PRICE = 300;

// Base price per template category (low → high quality)
const CATEGORY_BASE = {
  ats: 30,
  minimal: 42,
  student: 55,
  professional: 88,
  modern: 110,
  academic: 125,
  creative: 175,
  executive: 250
};

// Extra price for richer page structures
const ARCHETYPE_BONUS = {
  'ats-pure': 0, 'ats-table': 0, 'europass': 8, 'minimal-teal': 8,
  'classic-boxed': 12, 'bd-table': 16, 'sidebar-left': 20, 'sidebar-right': 20,
  'timeline': 26, 'sidebar-bars': 30, 'sidebar-dark': 32,
  'banner-bd': 36, 'banner-split': 42
};

const clamp = (n) => Math.max(MIN_PRICE, Math.min(MAX_PRICE, Math.round(n)));

function popularityBonus(pop) {
  const p = Number(pop) || 0;
  if (p >= 95) return 25;
  if (p >= 90) return 16;
  if (p >= 85) return 8;
  return 0;
}

/** Price (৳30–৳300) for a template, based on its design. */
export function priceForTemplate(t) {
  if (!t) return MIN_PRICE;
  const base = CATEGORY_BASE[t.category] ?? 60;
  const arch = ARCHETYPE_BONUS[t.archetype] ?? 12;
  // Entry-level ATS templates start at ৳30 — popularity does not raise them.
  const pop = t.category === 'ats' ? 0 : popularityBonus(t.popularity);
  return clamp(base + arch + pop);
}

/** Price after the user customizes the design (layout, font, photo, extras). */
export function priceForDesign(t, design) {
  let price = priceForTemplate(t);
  if (!t || !design) return price;
  if (design.archetype && design.archetype !== t.archetype) price += 10;
  const baseFont = t.look && t.look.font;
  if (baseFont && design.font && design.font !== baseFont) price += 4;
  if (design.photo && design.photo.show) price += 4;
  const extras = (design.extraSections || 0);
  if (extras > 0) price += Math.min(6, extras);
  return clamp(price);
}

/** Full quote: design price + service charge = total payable. */
export function quote(t, design) {
  const price = design ? priceForDesign(t, design) : priceForTemplate(t);
  return { price, service: SERVICE_CHARGE, total: price + SERVICE_CHARGE };
}

export const taka = (n) => '৳' + Math.max(0, Math.round(Number(n) || 0));

/** Short label for cards: "৳82 + ৳5 service". */
export function priceLabel(t) {
  return `${taka(priceForTemplate(t))} + ${taka(SERVICE_CHARGE)} service`;
}

/** Full label: "৳87 total". */
export function totalLabel(t, design) {
  return taka(quote(t, design).total) + ' total';
}

/* ============================================================
   PRICE-TIER FILTERS — user picks a price, we show matching CVs
   ============================================================ */
export const PRICE_TIERS = [
  { id: 'all', label: 'All prices', min: MIN_PRICE, max: MAX_PRICE, short: 'All' },
  { id: 'p30', label: '৳30–৳60', min: 30, max: 60, short: '৳30–60' },
  { id: 'p60', label: '৳61–৳100', min: 61, max: 100, short: '৳61–100' },
  { id: 'p100', label: '৳101–৳150', min: 101, max: 150, short: '৳101–150' },
  { id: 'p150', label: '৳151–৳200', min: 151, max: 200, short: '৳151–200' },
  { id: 'p200', label: '৳201–৳250', min: 201, max: 250, short: '৳201–250' },
  { id: 'p250', label: '৳251–৳300', min: 251, max: 300, short: '৳251–300' }
];

export function tierById(id) {
  return PRICE_TIERS.find(t => t.id === id) || PRICE_TIERS[0];
}

/** True when the template price falls inside the chosen price tier. */
export function inPriceTier(template, tierId) {
  if (!tierId || tierId === 'all') return true;
  const tier = tierById(tierId);
  const p = priceForTemplate(template);
  return p >= tier.min && p <= tier.max;
}
