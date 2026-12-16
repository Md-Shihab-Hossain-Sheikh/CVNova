// js/templates-data.js
const STYLE_MAP = {
  modern: 't-modern', professional: 't-pro', minimal: 't-minimal',
  creative: 't-creative', executive: 't-exec', student: 't-student',
  academic: 't-academic', ats: 't-ats'
};
const LABEL = {
  modern: 'Modern', professional: 'Professional', minimal: 'Minimal',
  creative: 'Creative', executive: 'Executive', student: 'Student',
  academic: 'Academic', ats: 'ATS-Friendly'
};
const mk = (id, name, category, tags, description, popularity, archetype = 'sidebar-left') => ({
  id, name, category,
  categoryLabel: LABEL[category],
  styleClass: STYLE_MAP[category],
  tags, description, popularity, archetype
});

export const CATEGORIES = [
  { id: 'modern',       label: 'Modern',       icon: '✨', desc: 'Clean, contemporary layouts with gradient accents.',      heading: 'Modern Templates',       longDesc: 'Recruiter-tested modern designs — great for tech, product, marketing.' },
  { id: 'professional', label: 'Professional', icon: '💼', desc: 'Formal, timeless designs for corporate roles.',          heading: 'Professional Templates', longDesc: 'Traditional structure with clear headings — finance, law, consulting.' },
  { id: 'minimal',      label: 'Minimal',      icon: '◻️', desc: 'Whitespace-first, ATS-safe, no distractions.',           heading: 'Minimal Templates',      longDesc: 'Quiet typography, maximum readability.' },
  { id: 'creative',     label: 'Creative',     icon: '🎨', desc: 'Bold, expressive layouts for designers.',                heading: 'Creative Templates',     longDesc: 'Show your taste — but stay readable and ATS-safe.' },
  { id: 'executive',    label: 'Executive',    icon: '👔', desc: 'Senior-level, leadership-focused designs.',              heading: 'Executive Templates',    longDesc: 'Boardroom-ready layouts for C-suite & directors.' },
  { id: 'student',      label: 'Student',      icon: '🎓', desc: 'For freshers & first jobs — education first.',           heading: 'Student Templates',      longDesc: 'Put projects, education and skills front and center.' },
  { id: 'academic',     label: 'Academic',     icon: '📚', desc: 'Long-form CVs for research & teaching.',                 heading: 'Academic Templates',     longDesc: 'Publications, grants, citations-friendly layout.' },
  { id: 'ats',          label: 'ATS-Friendly', icon: '🤖', desc: 'Simplest layout — maximum parser compatibility.',        heading: 'ATS-Friendly Templates', longDesc: 'No columns, no graphics — pure text structure.' }
];

export const TEMPLATES = [
  // ---------- Modern (10) ----------
  mk('aurora','Aurora','modern',['tech','minimal','gradient'],'Clean modern layout with soft gradient accents.',98,'sidebar-left'),
  mk('indigo-wave','Indigo Wave','modern',['tech','gradient','creative'],'Indigo gradient header with clean body.',94,'banner-split'),
  mk('cobalt','Cobalt','modern',['tech','minimal','corporate'],'Blue-accented professional layout.',92,'sidebar-right'),
  mk('prism','Prism','modern',['tech','gradient','creative'],'Multi-color accent, single column.',90,'minimal-teal'),
  mk('slate','Slate','modern',['minimal','corporate','tech'],'Gray palette, razor-clean typography.',91,'classic-boxed'),
  mk('nova','Nova','modern',['tech','gradient'],'Violet gradient accents, modern spacing.',93,'timeline'),
  mk('vivid','Vivid','modern',['creative','gradient','marketing'],'Bold accents for marketing roles.',88,'banner-split'),
  mk('lumen','Lumen','modern',['minimal','tech'],'Light, airy, high whitespace.',89,'ats-pure'),
  mk('halo','Halo','modern',['tech','minimal'],'Minimal halo header with mono details.',87,'europass'),
  mk('apex','Apex','modern',['corporate','tech','finance'],'Sharp header, ATS-safe structure.',90,'bd-table'),

  // ---------- Professional (10) ----------
  mk('lattice-pro','Lattice Pro','professional',['corporate','finance','law'],'Classic layout with structured sections.',95,'classic-boxed'),
  mk('corporate','Corporate','professional',['corporate','finance','consulting'],'Corporate standard — formal typography.',96,'bd-table'),
  mk('sterling','Sterling','professional',['finance','law','formal'],'Serif-friendly, formal document look.',92,'banner-bd'),
  mk('stockholm','Stockholm','professional',['corporate','consulting'],'Nordic minimal professional style.',90,'sidebar-left'),
  mk('executive-line','Executive Line','professional',['corporate','leadership'],'Leadership-oriented hierarchy.',91,'banner-bd'),
  mk('meridian','Meridian','professional',['corporate','finance'],'Meridian divider with clean sections.',89,'bd-table'),
  mk('vertex','Vertex','professional',['corporate','consulting'],'Angular accents, structured grid.',88,'sidebar-right'),
  mk('portfolio-pro','Portfolio Pro','professional',['corporate','creative'],'Portfolio section built-in.',87,'minimal-teal'),
  mk('classic-pro','Classic Pro','professional',['law','finance','formal'],'Timeless serif classic.',94,'classic-boxed'),
  mk('summit','Summit','professional',['corporate','leadership'],'Executive polish, single-column.',90,'banner-bd'),

  // ---------- Minimal (8) ----------
  mk('whitespace','Whitespace','minimal',['minimal','clean','tech'],'Maximum whitespace, minimal ink.',96,'ats-pure'),
  mk('quill','Quill','minimal',['minimal','academic','clean'],'Serif touch, quiet layout.',92,'classic-boxed'),
  mk('muse','Muse','minimal',['minimal','creative','clean'],'Artistic minimalism with subtle rules.',89,'minimal-teal'),
  mk('plain-mark','Plain Mark','minimal',['minimal','ats','clean'],'Plain text — most ATS-safe.',97,'ats-pure'),
  mk('paper','Paper','minimal',['minimal','clean'],'Paper-like feel, generous margins.',90,'classic-boxed'),
  mk('ink','Ink','minimal',['minimal','clean','tech'],'Ink-black typography, no color.',88,'ats-pure'),
  mk('quiet','Quiet','minimal',['minimal','clean'],'Understated, calm design.',87,'sidebar-left'),
  mk('serif','Serif','minimal',['minimal','academic','formal'],'Serif-only minimal layout.',91,'europass'),

  // ---------- Creative (6) ----------
  mk('sunset-pop','Sunset Pop','creative',['creative','design','portfolio'],'Warm gradient, portfolio-ready.',93,'minimal-teal'),
  mk('aurora-pop','Aurora Pop','creative',['creative','design','gradient'],'Vibrant aurora accents.',91,'banner-split'),
  mk('funky-bunch','Funky Bunch','creative',['creative','design','bold'],'Playful grid — still readable.',85,'sidebar-bars'),
  mk('palette','Palette','creative',['creative','design','marketing'],'Color-block side accents.',88,'sidebar-right'),
  mk('bold-studio','Bold Studio','creative',['creative','design','portfolio'],'Studio-style bold headings.',90,'banner-split'),
  mk('mosaic','Mosaic','creative',['creative','design','portfolio'],'Mosaic skills chips.',86,'timeline'),

  // ---------- Executive (5) ----------
  mk('boardroom','Boardroom','executive',['executive','corporate','leadership'],'Board-ready, dense-but-clear.',94,'banner-bd'),
  mk('capstone','Capstone','executive',['executive','leadership','finance'],'Achievement-first structure.',92,'bd-table'),
  mk('director','Director','executive',['executive','leadership'],'Director-level hierarchy.',90,'sidebar-dark'),
  mk('c-suite','C-Suite','executive',['executive','leadership','corporate'],'C-suite resume with impact metric slots.',93,'europass'),
  mk('legacy','Legacy','executive',['executive','formal','corporate'],'Classic executive typography.',91,'classic-boxed'),

  // ---------- Student (5) ----------
  mk('fresh-grad','Fresh Grad','student',['student','entry-level','education'],'Education + projects front and center.',95,'minimal-teal'),
  mk('campus-launch','Campus Launch','student',['student','entry-level'],'Campus-recruiting friendly.',93,'sidebar-left'),
  mk('newcomer','Newcomer','student',['student','entry-level','tech'],'For first tech jobs.',91,'timeline'),
  mk('intern','Intern','student',['student','entry-level'],'Internship-focused layout.',90,'ats-pure'),
  mk('first-step','First Step','student',['student','entry-level'],'Minimal student design.',89,'classic-boxed'),

  // ---------- Academic (3) ----------
  mk('scholar','Scholar','academic',['academic','research','formal'],'Publications section, formal serif.',94,'europass'),
  mk('researcher','Researcher','academic',['academic','research'],'Grants & citations ready.',92,'classic-boxed'),
  mk('thesis','Thesis','academic',['academic','research','minimal'],'Thesis & teaching sections.',90,'bd-table'),

  // ---------- ATS-Friendly (3) ----------
  mk('pure-ats','Pure ATS','ats',['ats','minimal','clean'],'Single column, no graphics, no tables.',99,'ats-pure'),
  mk('robot-ready','Robot-Ready','ats',['ats','minimal','tech'],'Optimized for Workday/Greenhouse/Lever.',97,'ats-table'),
  mk('bullet-proof','Bullet-Proof','ats',['ats','corporate','clean'],'Bullet-first ATS layout.',96,'classic-boxed')
];