// js/design-presets.js
// CVNova — Fonts, Color presets & per-category default design

/* ============================================================
   1. FONT OPTIONS + STACKS
   ============================================================ */
export const FONT_OPTIONS = [
  // ---- Sans ----
  { value:'inter',            label:'Inter — modern UI',                  group:'Sans',
    stack:"'Inter', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif" },
  { value:'poppins',          label:'Poppins — geometric',                group:'Sans',
    stack:"'Poppins', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'montserrat',       label:'Montserrat — display',               group:'Sans',
    stack:"'Montserrat', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'dmsans',           label:'DM Sans — neutral',                  group:'Sans',
    stack:"'DM Sans', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'spacegrotesk',     label:'Space Grotesk — tech',               group:'Sans',
    stack:"'Space Grotesk', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'ibmplex',          label:'IBM Plex Sans — corporate',          group:'Sans',
    stack:"'IBM Plex Sans', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'sourcesans',       label:'Source Sans 3 — readable',           group:'Sans',
    stack:"'Source Sans 3', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'plusjakarta',      label:'Plus Jakarta Sans — premium',        group:'Sans',
    stack:"'Plus Jakarta Sans', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'outfit',           label:'Outfit — clean geometric',           group:'Sans',
    stack:"'Outfit', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },
  { value:'manrope',          label:'Manrope — friendly',                 group:'Sans',
    stack:"'Manrope', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" },

  // ---- Serif ----
  { value:'playfair',         label:'Playfair Display — editorial',       group:'Serif',
    stack:"'Playfair Display', 'Noto Serif Bengali', serif" },
  { value:'merriweather',     label:'Merriweather — classic',             group:'Serif',
    stack:"'Merriweather', 'Noto Serif Bengali', serif" },
  { value:'lora',             label:'Lora — balanced',                    group:'Serif',
    stack:"'Lora', 'Noto Serif Bengali', serif" },
  { value:'cormorant',        label:'Cormorant Garamond — elegant',       group:'Serif',
    stack:"'Cormorant Garamond', 'Noto Serif Bengali', serif" },
  { value:'librebaskerville', label:'Libre Baskerville — academic',       group:'Serif',
    stack:"'Libre Baskerville', 'Noto Serif Bengali', serif" },

  // ---- Slab / Mono ----
  { value:'robotoslab',       label:'Roboto Slab — sturdy',               group:'Slab / Mono',
    stack:"'Roboto Slab', 'Hind Siliguri', serif" },
  { value:'jetbrains',        label:'JetBrains Mono — developer',         group:'Slab / Mono',
    stack:"'JetBrains Mono', ui-monospace, Menlo, monospace" },

  // ---- Bangla (web) ----
  { value:'hind',             label:'Hind Siliguri — Bangla sans',        group:'Bangla (web)',
    stack:"'Hind Siliguri', 'Inter', sans-serif" },
  { value:'notobangla',       label:'Noto Sans Bengali — Bangla clean',   group:'Bangla (web)',
    stack:"'Noto Sans Bengali', 'Inter', sans-serif" },
  { value:'notoserifbangla',  label:'Noto Serif Bengali — formal',        group:'Bangla (web)',
    stack:"'Noto Serif Bengali', 'Noto Sans Bengali', serif" },
  { value:'baloo',            label:'Baloo Da 2 — Bangla friendly',       group:'Bangla (web)',
    stack:"'Baloo Da 2', 'Hind Siliguri', sans-serif" },
  { value:'anek',             label:'Anek Bangla — Bangla modern',        group:'Bangla (web)',
    stack:"'Anek Bangla', 'Hind Siliguri', sans-serif" },
  { value:'tirobangla',       label:'Tiro Bangla — Bangla elegant',       group:'Bangla (web)',
    stack:"'Tiro Bangla', 'Noto Serif Bengali', serif" },

  // ---- Bangla (local fonts) ----
  { value:'bijoy',            label:'Bijoy Bayanno / Kalpurush — local Bangla', group:'Bangla (local)',
    stack:"'Bijoy Bayanno', 'BijoyBayanno', 'Kalpurush', 'SolaimanLipi', 'Nikosh', 'Hind Siliguri', sans-serif" }
];

// key -> CSS font-family stack
export const FONT_STACKS = Object.fromEntries(
  FONT_OPTIONS.map(f => [f.value, f.stack])
);

/* ============================================================
   2. BASE DEFAULT DESIGN (all controls have a value here)
   ============================================================ */
const BASE = {
  // --- colors ---
  bg: '#ffffff',
  text: '#1e293b',
  heading: '#0f172a',
  muted: '#64748b',
  accent: '#6366f1',
  canvas: '#eef2f7',

  // --- typography ---
  font: 'inter',
  fs: 14,               // px — body font size
  lh: 1.55,             // line-height
  ls: 0,                // letter-spacing (em)
  headingScale: 1,      // h2 size multiplier
  headingCase: 'uppercase', // 'uppercase' | 'capitalize' | 'none'

  // --- spacing ---
  padX: 44,             // horizontal padding (px)
  padY: 44,             // vertical padding (px)
  gap: 22,              // section gap (px)
  itemGap: 14,          // job/education item gap (px)

  // --- page ---
  radius: 14,           // paper border radius
  pageWidth: 820,       // preview max-width (px)
  divider: 'line',      // 'line' | 'dashed' | 'double' | 'none'
  layout: 'single',     // 'single' | 'sidebar-left' | 'sidebar-right' | 'two-col'

  // --- photo ---
  photo: {
    show: true,
    shape: 'circle',    // 'circle' | 'rounded' | 'square'
    size: 'md',         // 'sm' | 'md' | 'lg' | 'xl'
    position: 'left',   // 'left' | 'center' | 'right'
    border: false,
    shadow: false,
    grayscale: false
  },

  preset: 'custom'
};

/* ============================================================
   3. COLOR PRESETS (20)
   ============================================================ */
export const DESIGN_PRESETS = [
  { id:'classic',  name:'Classic Light', swatches:['#ffffff','#6366f1','#0f172a'],
    bg:'#ffffff', text:'#1e293b', heading:'#0f172a', muted:'#64748b', accent:'#6366f1', canvas:'#eef2f7' },

  { id:'slate',    name:'Slate Pro',     swatches:['#f8fafc','#334155','#0f172a'],
    bg:'#f8fafc', text:'#334155', heading:'#0f172a', muted:'#64748b', accent:'#334155', canvas:'#e2e8f0' },

  { id:'midnight', name:'Midnight',      swatches:['#0f172a','#a78bfa','#e2e8f0'],
    bg:'#0f172a', text:'#cbd5e1', heading:'#f1f5f9', muted:'#94a3b8', accent:'#a78bfa', canvas:'#020617' },

  { id:'ocean',    name:'Ocean',         swatches:['#f0f9ff','#0284c7','#082f49'],
    bg:'#f0f9ff', text:'#0c4a6e', heading:'#082f49', muted:'#0369a1', accent:'#0284c7', canvas:'#dbeafe' },

  { id:'forest',   name:'Forest',        swatches:['#f0fdf4','#059669','#052e16'],
    bg:'#f0fdf4', text:'#14532d', heading:'#052e16', muted:'#15803d', accent:'#059669', canvas:'#dcfce7' },

  { id:'sunset',   name:'Sunset',        swatches:['#fff7ed','#ea580c','#431407'],
    bg:'#fff7ed', text:'#7c2d12', heading:'#431407', muted:'#c2410c', accent:'#ea580c', canvas:'#ffedd5' },

  { id:'rose',     name:'Rose',          swatches:['#fff1f2','#e11d48','#4c0519'],
    bg:'#fff1f2', text:'#881337', heading:'#4c0519', muted:'#be123c', accent:'#e11d48', canvas:'#ffe4e6' },

  { id:'mono',     name:'Mono',          swatches:['#ffffff','#111827','#000000'],
    bg:'#ffffff', text:'#111827', heading:'#000000', muted:'#6b7280', accent:'#111827', canvas:'#f3f4f6' },

  { id:'sand',     name:'Sand',          swatches:['#faf6ef','#b45309','#1c1917'],
    bg:'#faf6ef', text:'#44403c', heading:'#1c1917', muted:'#78716c', accent:'#b45309', canvas:'#f5efe3' },

  { id:'royal',    name:'Royal',         swatches:['#1e1b4b','#fbbf24','#eef2ff'],
    bg:'#1e1b4b', text:'#c7d2fe', heading:'#eef2ff', muted:'#a5b4fc', accent:'#fbbf24', canvas:'#0f0d2e' },

  { id:'teal',     name:'Teal',          swatches:['#f0fdfa','#0d9488','#042f2e'],
    bg:'#f0fdfa', text:'#134e4a', heading:'#042f2e', muted:'#115e59', accent:'#0d9488', canvas:'#ccfbf1' },

  { id:'lavender', name:'Lavender',      swatches:['#f5f3ff','#7c3aed','#2e1065'],
    bg:'#f5f3ff', text:'#4c1d95', heading:'#2e1065', muted:'#6d28d9', accent:'#7c3aed', canvas:'#ede9fe' },

  { id:'coral',    name:'Coral',         swatches:['#fff7ed','#fb7185','#4c0519'],
    bg:'#fff7ed', text:'#7f1d1d', heading:'#4c0519', muted:'#be123c', accent:'#fb7185', canvas:'#fee2e2' },

  { id:'ink',      name:'Ink',           swatches:['#ffffff','#0a0a0a','#171717'],
    bg:'#ffffff', text:'#171717', heading:'#0a0a0a', muted:'#525252', accent:'#0a0a0a', canvas:'#f5f5f5' },

  { id:'obsidian', name:'Obsidian',      swatches:['#111827','#10b981','#f9fafb'],
    bg:'#111827', text:'#d1d5db', heading:'#f9fafb', muted:'#9ca3af', accent:'#10b981', canvas:'#030712' },

  { id:'gold',     name:'Gold',          swatches:['#0c0a09','#d4a017','#fafaf9'],
    bg:'#0c0a09', text:'#d6d3d1', heading:'#fafaf9', muted:'#a8a29e', accent:'#d4a017', canvas:'#050505' },

  { id:'wine',     name:'Wine',          swatches:['#fdf2f8','#9f1239','#4c0519'],
    bg:'#fdf2f8', text:'#881337', heading:'#4c0519', muted:'#9f1239', accent:'#9f1239', canvas:'#fce7f3' },

  { id:'cloud',    name:'Cloud',         swatches:['#f8fafc','#0ea5e9','#0c4a6e'],
    bg:'#f8fafc', text:'#334155', heading:'#0f172a', muted:'#64748b', accent:'#0ea5e9', canvas:'#e0f2fe' },

  { id:'papyrus',  name:'Papyrus',       swatches:['#f5f0e1','#8b5a2b','#2c1810'],
    bg:'#f5f0e1', text:'#4a3828', heading:'#2c1810', muted:'#8b5a2b', accent:'#8b5a2b', canvas:'#e8dcc0' },

  { id:'rosewood', name:'Rosewood',      swatches:['#fff1f2','#be123c','#4c0519'],
    bg:'#fff1f2', text:'#881337', heading:'#4c0519', muted:'#9f1239', accent:'#be123c', canvas:'#ffe4e6' }
];

/* ============================================================
   4. PER-CATEGORY DEFAULTS
   ============================================================ */
export const CATEGORY_DEFAULTS = {
  modern: {
    ...BASE,
    accent:'#6366f1', canvas:'#eef2f7',
    font:'inter', layout:'single'
  },
  professional: {
    ...BASE,
    accent:'#1d4ed8', canvas:'#e8eef7',
    font:'playfair', layout:'single', headingCase:'capitalize'
  },
  minimal: {
    ...BASE,
    accent:'#111827', canvas:'#f3f4f6',
    font:'inter', layout:'single', ls:0.01, divider:'none'
  },
  creative: {
    ...BASE,
    bg:'#fffbeb', accent:'#db2777', canvas:'#fde68a',
    font:'poppins', layout:'sidebar-right',
    photo:{ ...BASE.photo, shape:'rounded', size:'lg', shadow:true }
  },
  executive: {
    ...BASE,
    accent:'#0f172a', canvas:'#e2e8f0',
    font:'librebaskerville', layout:'sidebar-left',
    headingCase:'uppercase', headingScale:1.05
  },
  student: {
    ...BASE,
    accent:'#0d9488', canvas:'#e6fffa',
    font:'poppins', layout:'single',
    photo:{ ...BASE.photo, size:'sm' }
  },
  academic: {
    ...BASE,
    accent:'#1f2937', canvas:'#f1f5f9',
    font:'librebaskerville', layout:'single',
    divider:'double',
    photo:{ ...BASE.photo, show:true }
  },
  ats: {
    ...BASE,
    accent:'#111827', canvas:'#f1f5f9',
    font:'sourcesans', layout:'single',
    divider:'line', radius:0,
    photo:{ ...BASE.photo, show:true, shape:'square', size:'sm' }
  }
};

/* ============================================================
   4b. QUICK LOOKS — one-click makeovers shown at the top of the panel
   ============================================================ */
export const QUICK_LOOKS = [
  {
    id: 'modern-indigo', name: 'Modern Indigo', swatches: ['#ffffff', '#6366f1', '#0f172a'],
    colors: { bg: '#ffffff', text: '#1e293b', heading: '#0f172a', muted: '#64748b', accent: '#6366f1', canvas: '#eef2f7' },
    font: 'inter', headingCase: 'uppercase', layout: 'sidebar-left', divider: 'line', archetype: 'sidebar-left'
  },
  {
    id: 'minimal-slate', name: 'Minimal Slate', swatches: ['#f8fafc', '#334155', '#0f172a'],
    colors: { bg: '#f8fafc', text: '#334155', heading: '#0f172a', muted: '#64748b', accent: '#334155', canvas: '#e2e8f0' },
    font: 'dmsans', headingCase: 'none', layout: 'single', divider: 'none', archetype: 'ats-pure',
    photo: { shape: 'square', size: 'sm' }
  },
  {
    id: 'classic-navy', name: 'Classic Navy', swatches: ['#ffffff', '#1d4ed8', '#0f172a'],
    colors: { bg: '#ffffff', text: '#1e293b', heading: '#0f172a', muted: '#64748b', accent: '#1d4ed8', canvas: '#e8eef7' },
    font: 'playfair', headingCase: 'capitalize', layout: 'single', divider: 'double', archetype: 'classic-boxed'
  },
  {
    id: 'ats-plain', name: 'ATS Plain', swatches: ['#ffffff', '#111827', '#000000'],
    colors: { bg: '#ffffff', text: '#111827', heading: '#000000', muted: '#525252', accent: '#111827', canvas: '#f1f5f9' },
    font: 'sourcesans', headingCase: 'uppercase', layout: 'single', divider: 'line', archetype: 'ats-pure',
    photo: { show: true, shape: 'square', size: 'sm' }
  },
  {
    id: 'creative-sunset', name: 'Creative Sunset', swatches: ['#fff7ed', '#db2777', '#431407'],
    colors: { bg: '#fffbf5', text: '#7c2d12', heading: '#431407', muted: '#c2410c', accent: '#db2777', canvas: '#fde68a' },
    font: 'poppins', headingCase: 'uppercase', layout: 'sidebar-left', divider: 'line', archetype: 'banner-split',
    photo: { shape: 'rounded', size: 'lg', shadow: true }
  },
  {
    id: 'executive-amber', name: 'Executive Amber', swatches: ['#fffdf7', '#92400e', '#1c1917'],
    colors: { bg: '#fffdf7', text: '#44403c', heading: '#1c1917', muted: '#78716c', accent: '#92400e', canvas: '#efe6d8' },
    font: 'librebaskerville', headingCase: 'uppercase', layout: 'single', divider: 'double', archetype: 'banner-bd'
  },
  {
    id: 'student-teal', name: 'Student Teal', swatches: ['#f0fdfa', '#0d9488', '#042f2e'],
    colors: { bg: '#f0fdfa', text: '#134e4a', heading: '#042f2e', muted: '#115e59', accent: '#0d9488', canvas: '#ccfbf1' },
    font: 'outfit', headingCase: 'capitalize', layout: 'sidebar-right', divider: 'line', archetype: 'minimal-teal',
    photo: { size: 'md' }
  },
  {
    id: 'dark-sidebar', name: 'Dark Sidebar', swatches: ['#ffffff', '#7c3aed', '#0f172a'],
    colors: { bg: '#ffffff', text: '#1e293b', heading: '#0f172a', muted: '#64748b', accent: '#7c3aed', canvas: '#e2e8f0' },
    font: 'plusjakarta', headingCase: 'uppercase', layout: 'sidebar-left', divider: 'line', archetype: 'sidebar-dark',
    photo: { size: 'lg' }
  }
];

/* ============================================================
   5. FACTORY — returns a fresh, deep-cloned default design
   ============================================================ */
export function defaultDesignFor(category = 'modern') {
  const cat = CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS.modern;
  return {
    ...BASE,
    ...cat,
    photo: { ...BASE.photo, ...(cat.photo || {}) },
    preset: 'custom'
  };
}