// js/pricing.js
// CVNova — template pricing (৳50–৳125 by design) + ৳5 service charge,
// bKash payment details and the support link.

export const SERVICE_CHARGE = 5;
export const BKASH_NUMBER = '01307082141';
export const BKASH_NUMBER_FULL = '+8801307082141';
export const FACEBOOK_URL = 'https://www.facebook.com/cvnova123';

const MIN_PRICE = 50;
const MAX_PRICE = 125;

// Base price per template category
const CATEGORY_BASE = {
  minimal: 50,
  ats: 50,
  student: 54,
  professional: 62,
  academic: 66,
  modern: 72,
  executive: 88,
  creative: 94
};

// Extra price for richer page structures
const ARCHETYPE_BONUS = {
  'ats-pure': 0, 'ats-table': 0, 'europass': 4, 'minimal-teal': 4,
  'classic-boxed': 6, 'bd-table': 8, 'sidebar-left': 10, 'sidebar-right': 10,
  'timeline': 12, 'sidebar-dark': 14, 'sidebar-bars': 14,
  'banner-bd': 16, 'banner-split': 18
};

const clamp = (n) => Math.max(MIN_PRICE, Math.min(MAX_PRICE, Math.round(n)));

function popularityBonus(pop) {
  const p = Number(pop) || 0;
  if (p >= 95) return 12;
  if (p >= 90) return 8;
  if (p >= 85) return 4;
  return 0;
}

/** Price (৳50–৳125) for a template, based on its design. */
export function priceForTemplate(t) {
  if (!t) return MIN_PRICE;
  const base = CATEGORY_BASE[t.category] ?? 60;
  const arch = ARCHETYPE_BONUS[t.archetype] ?? 8;
  return clamp(base + arch + popularityBonus(t.popularity));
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
