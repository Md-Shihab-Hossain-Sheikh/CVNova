// js/templates-data.js
// CVNova — 5,400 unique CV designs across 8 categories and 2 languages:
//   2,700 English (200 original + 500 named + 1,000 BD-person + 1,000 book-format)
//   2,700 Bangla  (500 original + 2,200 Bangla mirrors of the English designs)
// Every template has its own name, archetype, accent color, font and paper tint.
import { defaultDesignFor } from './design-presets.js';
import { EXTRA_TEMPLATES } from './templates-extra.js';
import { BD_TEMPLATES } from './templates-extra2.js';
import { BOOK_TEMPLATES } from './templates-book.js';
import { buildBanglaTemplates } from './templates-bn.js';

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
  tags, description, popularity, archetype,
  lang: 'en', langLabel: 'English'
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

const BASE_TEMPLATES = [
  // ---------- Modern (16) ----------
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
  mk('orbit','Orbit','modern',['tech','product','modern'],'Rounded header with a clean accent line.',90,'sidebar-right'),
  mk('zenith','Zenith','modern',['tech','leadership','modern'],'Bold top band with clear hierarchy.',89,'banner-bd'),
  mk('drift','Drift','modern',['minimal','tech','remote'],'Relaxed spacing built for remote roles.',88,'minimal-teal'),
  mk('spectrum','Spectrum','modern',['creative','tech','gradient'],'Color-rich accents on a neat grid.',87,'sidebar-bars'),
  mk('flux','Flux','modern',['tech','startup','modern'],'Startup-friendly layout for a quick scan.',86,'timeline'),
  mk('nebula','Nebula','modern',['tech','data','modern'],'Data-friendly columns with soft chips.',88,'sidebar-left'),

  // ---------- Professional (14) ----------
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
  mk('chancery','Chancery','professional',['law','formal','professional'],'Serif-led document for legal and policy roles.',88,'classic-boxed'),
  mk('ledger','Ledger','professional',['finance','accounting','corporate'],'Numbers-first layout for finance teams.',89,'bd-table'),
  mk('regent','Regent','professional',['consulting','management','corporate'],'Structured consulting-style brief.',88,'sidebar-left'),
  mk('broadstreet','Broadstreet','professional',['banking','finance','formal'],'Traditional banking look with strong headings.',87,'banner-bd'),

  // ---------- Minimal (12) ----------
  mk('whitespace','Whitespace','minimal',['minimal','clean','tech'],'Maximum whitespace, minimal ink.',96,'ats-pure'),
  mk('quill','Quill','minimal',['minimal','academic','clean'],'Serif touch, quiet layout.',92,'classic-boxed'),
  mk('muse','Muse','minimal',['minimal','creative','clean'],'Artistic minimalism with subtle rules.',89,'minimal-teal'),
  mk('plain-mark','Plain Mark','minimal',['minimal','ats','clean'],'Plain text — most ATS-safe.',97,'ats-pure'),
  mk('paper','Paper','minimal',['minimal','clean'],'Paper-like feel, generous margins.',90,'classic-boxed'),
  mk('ink','Ink','minimal',['minimal','clean','tech'],'Ink-black typography, no color.',88,'ats-pure'),
  mk('quiet','Quiet','minimal',['minimal','clean'],'Understated, calm design.',87,'sidebar-left'),
  mk('serif','Serif','minimal',['minimal','academic','formal'],'Serif-only minimal layout.',91,'europass'),
  mk('air','Air','minimal',['minimal','clean','creative'],'Airy single column with light rules.',88,'ats-pure'),
  mk('calm','Calm','minimal',['minimal','clean','wellbeing'],'Soft spacing for a calm read.',86,'minimal-teal'),
  mk('stone','Stone','minimal',['minimal','formal','clean'],'Grounded neutral layout.',86,'classic-boxed'),
  mk('leaf','Leaf','minimal',['minimal','sustainability','clean'],'Fresh, light design with soft accents.',85,'sidebar-left'),

  // ---------- Creative (12) ----------
  mk('sunset-pop','Sunset Pop','creative',['creative','design','portfolio'],'Warm gradient, portfolio-ready.',93,'minimal-teal'),
  mk('aurora-pop','Aurora Pop','creative',['creative','design','gradient'],'Vibrant aurora accents.',91,'banner-split'),
  mk('funky-bunch','Funky Bunch','creative',['creative','design','bold'],'Playful grid — still readable.',85,'sidebar-bars'),
  mk('palette','Palette','creative',['creative','design','marketing'],'Color-block side accents.',88,'sidebar-right'),
  mk('bold-studio','Bold Studio','creative',['creative','design','portfolio'],'Studio-style bold headings.',90,'banner-split'),
  mk('mosaic','Mosaic','creative',['creative','design','portfolio'],'Mosaic skills chips.',86,'timeline'),
  mk('confetti','Confetti','creative',['creative','design','bold'],'Playful accents for portfolios and brands.',85,'banner-split'),
  mk('bauhaus','Bauhaus','creative',['creative','design','geometric'],'Geometric blocks with strong typography.',87,'sidebar-bars'),
  mk('inkwell','Inkwell','creative',['creative','writing','portfolio'],'Editorial layout for writers and creatives.',86,'classic-boxed'),
  mk('collage','Collage','creative',['creative','design','portfolio'],'Layered sections for visual work.',84,'timeline'),
  mk('wavelength','Wavelength','creative',['creative','music','marketing'],'Rhythmic bands with bold headers.',85,'banner-split'),
  mk('neon-mint','Neon Mint','creative',['creative','tech','modern'],'Bright mint accents with dark chips.',86,'sidebar-right'),

  // ---------- Executive (10) ----------
  mk('boardroom','Boardroom','executive',['executive','corporate','leadership'],'Board-ready, dense-but-clear.',94,'banner-bd'),
  mk('capstone','Capstone','executive',['executive','leadership','finance'],'Achievement-first structure.',92,'bd-table'),
  mk('director','Director','executive',['executive','leadership'],'Director-level hierarchy.',90,'sidebar-dark'),
  mk('c-suite','C-Suite','executive',['executive','leadership','corporate'],'C-suite resume with impact metric slots.',93,'europass'),
  mk('legacy','Legacy','executive',['executive','formal','corporate'],'Classic executive typography.',91,'classic-boxed'),
  mk('chairman','Chairman','executive',['executive','leadership','formal'],'Formal board-level presentation.',90,'banner-bd'),
  mk('titan','Titan','executive',['executive','leadership','corporate'],'Strong header with impact sections.',89,'sidebar-dark'),
  mk('pinnacle','Pinnacle','executive',['executive','strategy','leadership'],'Strategy-first executive layout.',89,'classic-boxed'),
  mk('chancellor','Chancellor','executive',['executive','academic','leadership'],'Executive-academic crossover style.',87,'europass'),
  mk('magnate','Magnate','executive',['executive','finance','leadership'],'Confident layout for senior finance.',88,'bd-table'),

  // ---------- Student (12) ----------
  mk('fresh-grad','Fresh Grad','student',['student','entry-level','education'],'Education + projects front and center.',95,'minimal-teal'),
  mk('campus-launch','Campus Launch','student',['student','entry-level'],'Campus-recruiting friendly.',93,'sidebar-left'),
  mk('newcomer','Newcomer','student',['student','entry-level','tech'],'For first tech jobs.',91,'timeline'),
  mk('intern','Intern','student',['student','entry-level'],'Internship-focused layout.',90,'ats-pure'),
  mk('first-step','First Step','student',['student','entry-level'],'Minimal student design.',89,'classic-boxed'),
  mk('fresher','Fresher','student',['student','entry-level','graduate'],'Simple layout for first applications.',90,'sidebar-left'),
  mk('launchpad','Launchpad','student',['student','entry-level','tech'],'Project-first design for tech students.',90,'timeline'),
  mk('deans-list',"Dean's List",'student',['student','academic','scholarship'],'Highlights results and awards.',88,'classic-boxed'),
  mk('junior','Junior','student',['student','entry-level','creative'],'Friendly layout for creative starters.',86,'minimal-teal'),
  mk('pathfinder','Pathfinder','student',['student','career-change','entry-level'],'Clear story flow for career switchers.',87,'sidebar-left'),
  mk('bright-start','Bright Start','student',['student','entry-level','minimal'],'Clean, bright layout for freshers.',88,'ats-pure'),
  mk('campus-pro','Campus Pro','student',['student','internship','corporate'],'Campus to corporate transition style.',87,'banner-bd'),

  // ---------- Academic (10) ----------
  mk('scholar','Scholar','academic',['academic','research','formal'],'Publications section, formal serif.',94,'europass'),
  mk('researcher','Researcher','academic',['academic','research'],'Grants & citations ready.',92,'classic-boxed'),
  mk('thesis','Thesis','academic',['academic','research','minimal'],'Thesis & teaching sections.',90,'bd-table'),
  mk('dissertation','Dissertation','academic',['academic','research','formal'],'Formal layout for long CVs.',90,'classic-boxed'),
  mk('laureate','Laureate','academic',['academic','research','awards'],'Award-ready academic layout.',88,'europass'),
  mk('fellow','Fellow','academic',['academic','research','grants'],'Grants and fellowships friendly.',88,'sidebar-left'),
  mk('monograph','Monograph','academic',['academic','publications','formal'],'Publication-heavy format.',87,'bd-table'),
  mk('syllabus','Syllabus','academic',['academic','teaching','education'],'Teaching-focused academic design.',86,'classic-boxed'),
  mk('tenure','Tenure','academic',['academic','research','senior'],'Senior research profile layout.',86,'europass'),
  mk('citation','Citation','academic',['academic','research','minimal'],'Simple reference-style layout.',85,'ats-pure'),

  // ---------- ATS-Friendly (14) ----------
  mk('pure-ats','Pure ATS','ats',['ats','minimal','clean'],'Single column, no graphics, no tables.',99,'ats-pure'),
  mk('robot-ready','Robot-Ready','ats',['ats','minimal','tech'],'Optimized for Workday/Greenhouse/Lever.',97,'ats-table'),
  mk('bullet-proof','Bullet-Proof','ats',['ats','corporate','clean'],'Bullet-first ATS layout.',96,'classic-boxed'),
  mk('clear-text','Clear Text','ats',['ats','minimal','clean'],'Plain headings and clean text blocks.',95,'ats-pure'),
  mk('keyword-pro','Keyword Pro','ats',['ats','skills','corporate'],'Skills-first layout for keyword matching.',94,'ats-pure'),
  mk('recruiter','Recruiter','ats',['ats','corporate','hr'],'HR-friendly structure and clear dates.',93,'classic-boxed'),
  mk('simple-scan','Simple Scan','ats',['ats','minimal','clean'],'Easy left-to-right reading order.',93,'ats-pure'),
  mk('plain-pro','Plain Pro','ats',['ats','professional','clean'],'No-frills professional text layout.',94,'ats-table'),
  mk('fast-parse','Fast Parse','ats',['ats','tech','clean'],'Built for fast parser reading.',93,'ats-pure'),
  mk('core-ats','Core ATS','ats',['ats','corporate','clean'],'Core sections in standard order.',95,'ats-table'),
  mk('applicant','Applicant','ats',['ats','entry-level','clean'],'Simple and safe from top to bottom.',92,'ats-pure'),
  mk('talent-scan','Talent Scan','ats',['ats','corporate','sales'],'Results-focused plain layout.',92,'classic-boxed'),
  mk('career-plain','Career Plain','ats',['ats','minimal','career-change'],'Clear, plain layout for any role.',93,'ats-pure'),
  mk('std-resume','Standard Resume','ats',['ats','formal','corporate'],'Meet the classic standard format.',94,'ats-table'),

  // ---------- Modern (14 more → 30) ----------
  mk('vertex-wave','Vertex Wave','modern',['tech','gradient','startup'],'Wave accents with a crisp single-column body.',86,'sidebar-left'),
  mk('pulse','Pulse','modern',['tech','startup','product'],'Pulse timeline for fast-moving product teams.',87,'timeline'),
  mk('beacon','Beacon','modern',['corporate','tech','leadership'],'Bright header band with clear section markers.',86,'banner-split'),
  mk('horizon','Horizon','modern',['minimal','tech','clean'],'Wide margins and a calm horizontal header.',85,'minimal-teal'),
  mk('quartz','Quartz','modern',['tech','data','analytics'],'Crystal-clear data role layout with neat chips.',86,'sidebar-right'),
  mk('signal','Signal','modern',['tech','engineering','clean'],'Plain, parser-friendly layout for engineers.',85,'ats-pure'),
  mk('canvas-pro','Canvas Pro','modern',['creative','tech','portfolio'],'Portfolio-ready modern split banner.',86,'banner-split'),
  mk('glacier','Glacier','modern',['minimal','corporate','clean'],'Cool blue tones with a Europass-style header.',85,'europass'),
  mk('kinetic','Kinetic','modern',['tech','startup','marketing'],'Bold sidebar bars for growth and marketing roles.',84,'sidebar-bars'),
  mk('lucid','Lucid','modern',['minimal','design','clean'],'Framed sections with plenty of breathing room.',85,'classic-boxed'),
  mk('modular','Modular','modern',['tech','product','engineering'],'Block-based timeline for product builders.',84,'timeline'),
  mk('northstar','Northstar','modern',['corporate','strategy','consulting'],'Clear hierarchy for strategy and ops roles.',87,'sidebar-left'),
  mk('polaris','Polaris','modern',['tech','science','research'],'Structured two-column design for R&D profiles.',84,'europass'),
  mk('stripe-line','Stripe Line','modern',['minimal','tech','finance'],'Thin striped table for tidy credentials.',83,'bd-table'),

  // ---------- Professional (14 more → 28) ----------
  mk('aldgate','Aldgate','professional',['finance','banking','formal'],'Traditional banking format with steady rules.',87,'classic-boxed'),
  mk('archway','Archway','professional',['consulting','corporate','strategy'],'Structured table layout for consulting profiles.',86,'bd-table'),
  mk('barrister','Barrister','professional',['law','formal','legal'],'Strong banner for legal and compliance roles.',88,'banner-bd'),
  mk('cambridge','Cambridge','professional',['academic','professional','formal'],'Classic academic-professional look.',87,'classic-boxed'),
  mk('cardinal','Cardinal','professional',['corporate','management','hr'],'Sidebar summary for managers and HR leads.',86,'sidebar-left'),
  mk('charter','Charter','professional',['consulting','finance','corporate'],'Europass-style profile for finance consultants.',86,'europass'),
  mk('civic','Civic','professional',['government','policy','public'],'Clear table format for public sector roles.',85,'bd-table'),
  mk('clarendon','Clarendon','professional',['law','consulting','formal'],'Formal boxed sections for advisory roles.',85,'classic-boxed'),
  mk('concord','Concord','professional',['corporate','hr','operations'],'Banner header for operations and HR.',84,'banner-bd'),
  mk('cornwall','Cornwall','professional',['finance','formal','accounting'],'Right sidebar for finance and audit profiles.',85,'sidebar-right'),
  mk('guildhall','Guildhall','professional',['banking','law','formal'],'Boxed classic layout for banking roles.',86,'classic-boxed'),
  mk('harvard-line','Harvard Line','professional',['academic','professional','research'],'Banner-led layout for research professionals.',85,'banner-bd'),
  mk('jubilee','Jubilee','professional',['corporate','sales','marketing'],'Tidy table for sales and account managers.',84,'bd-table'),
  mk('kensington','Kensington','professional',['consulting','strategy','corporate'],'Left sidebar with a clear consulting brief.',85,'sidebar-left'),

  // ---------- Minimal (12 more → 24) ----------
  mk('cotton','Cotton','minimal',['minimal','clean','soft'],'Soft, plain single column with light spacing.',85,'ats-pure'),
  mk('dawn','Dawn','minimal',['minimal','clean','student'],'Fresh right-side accent for early careers.',84,'minimal-teal'),
  mk('fern','Fern','minimal',['minimal','sustainability','clean'],'Grounded boxed layout with quiet headings.',84,'classic-boxed'),
  mk('linen','Linen','minimal',['minimal','clean','formal'],'Europass-style simplicity with airy margins.',83,'europass'),
  mk('mist','Mist','minimal',['minimal','creative','clean'],'Light and plain, built for easy reading.',84,'ats-pure'),
  mk('nordic','Nordic','minimal',['minimal','clean','corporate'],'Left sidebar with Scandinavian restraint.',86,'sidebar-left'),
  mk('pebble','Pebble','minimal',['minimal','clean','simple'],'Boxed sections with even spacing.',83,'classic-boxed'),
  mk('reed','Reed','minimal',['minimal','writing','editorial'],'Europass layout for writers and editors.',83,'europass'),
  mk('sage','Sage','minimal',['minimal','wellbeing','clean'],'Calm right-side accent for care roles.',82,'minimal-teal'),
  mk('still','Still','minimal',['minimal','clean','ats'],'Quiet plain text, maximum ATS safety.',83,'ats-pure'),
  mk('timber','Timber','minimal',['minimal','formal','clean'],'Warm neutral boxed layout.',82,'classic-boxed'),
  mk('willow','Willow','minimal',['minimal','creative','clean'],'Soft sidebar for creative minimalists.',83,'sidebar-left'),

  // ---------- Creative (12 more → 24) ----------
  mk('artisan','Artisan','creative',['creative','design','portfolio'],'Split banner with a handcrafted feel.',87,'banner-split'),
  mk('brushline','Brushline','creative',['creative','art','portfolio'],'Expressive right accent for visual artists.',86,'minimal-teal'),
  mk('chroma','Chroma','creative',['creative','design','gradient'],'Colour-bar sidebar for brand designers.',85,'sidebar-bars'),
  mk('doodle','Doodle','creative',['creative','illustration','playful'],'Playful timeline for illustrators.',84,'timeline'),
  mk('fresco','Fresco','creative',['creative','art','portfolio'],'Framed sections for studio portfolios.',85,'classic-boxed'),
  mk('graffiti','Graffiti','creative',['creative','bold','street'],'Bold split banner with high contrast.',84,'banner-split'),
  mk('kairos','Kairos','creative',['creative','marketing','brand'],'Right sidebar for brand and content roles.',85,'sidebar-right'),
  mk('lumen-pop','Lumen Pop','creative',['creative','design','modern'],'Bright timeline for design teams.',84,'timeline'),
  mk('mandala','Mandala','creative',['creative','culture','design'],'Patterned sidebar for cultural roles.',83,'sidebar-left'),
  mk('papier','Papier','creative',['creative','editorial','writing'],'Europass layout with an editorial touch.',83,'europass'),
  mk('retro-print','Retro Print','creative',['creative','bold','portfolio'],'Print-style banner with strong headings.',84,'banner-bd'),
  mk('studio-noir','Studio Noir','creative',['creative','design','dark'],'Dark sidebar for studio creatives.',85,'sidebar-dark'),

  // ---------- Executive (10 more → 20) ----------
  mk('boardroom-elite','Boardroom Elite','executive',['executive','leadership','corporate'],'Top-band layout for board-level profiles.',89,'banner-bd'),
  mk('chair','Chair','executive',['executive','leadership','formal'],'Dark sidebar for department heads.',87,'sidebar-dark'),
  mk('chief','Chief','executive',['executive','corporate','strategy'],'Europass format for senior leadership.',88,'europass'),
  mk('echelon','Echelon','executive',['executive','strategy','finance'],'Table-led layout for senior finance leaders.',88,'bd-table'),
  mk('emeritus','Emeritus','executive',['executive','academic','leadership'],'Boxed classic for academic leaders.',86,'classic-boxed'),
  mk('grandee','Grandee','executive',['executive','finance','banking'],'Banner band for senior bankers.',87,'banner-bd'),
  mk('helmsman','Helmsman','executive',['executive','leadership','operations'],'Sidebar layout for operations leaders.',87,'sidebar-left'),
  mk('mandarin','Mandarin','executive',['executive','management','consulting'],'Europass format for managing partners.',86,'europass'),
  mk('premier','Premier','executive',['executive','corporate','director'],'Tidy table for director-level profiles.',88,'bd-table'),
  mk('sovereign','Sovereign','executive',['executive','formal','c-suite'],'Classic boxed layout for C-suite roles.',87,'classic-boxed'),

  // ---------- Student (14 more → 26) ----------
  mk('apprentice','Apprentice','student',['student','entry-level','training'],'Boxed layout that highlights training.',87,'classic-boxed'),
  mk('campus-ace','Campus Ace','student',['student','academic','scholarship'],'Fresh right accent for high achievers.',87,'minimal-teal'),
  mk('coed','Co-Ed','student',['student','entry-level','clean'],'Plain and safe for first applications.',85,'ats-pure'),
  mk('college-pro','College Pro','student',['student','internship','campus'],'Sidebar layout for internship seekers.',86,'sidebar-left'),
  mk('freshman','Freshman','student',['student','entry-level','first-job'],'Timeline that puts education first.',86,'timeline'),
  mk('grad-launch','Grad Launch','student',['student','graduate','entry-level'],'Right accent built for new graduates.',87,'minimal-teal'),
  mk('headstart','Headstart','student',['student','entry-level','tech'],'Plain ATS layout for tech starters.',86,'ats-pure'),
  mk('junior-pro','Junior Pro','student',['student','corporate','entry-level'],'Banner header for junior corporate roles.',85,'banner-bd'),
  mk('major','Major','student',['student','academic','education'],'Boxed format that shows your degree.',84,'classic-boxed'),
  mk('next-step','Next Step','student',['student','career-change','entry-level'],'Sidebar layout for career switchers.',85,'sidebar-left'),
  mk('rookie','Rookie','student',['student','entry-level','simple'],'Clean timeline for first-timers.',84,'timeline'),
  mk('scholar-start','Scholar Start','student',['student','scholarship','academic'],'Europass look for scholarship applications.',85,'europass'),
  mk('trainee','Trainee','student',['student','internship','training'],'Table layout for trainees and interns.',86,'ats-table'),
  mk('uni-starter','Uni Starter','student',['student','entry-level','minimal'],'Simple boxed layout for university leavers.',85,'classic-boxed'),

  // ---------- Academic (10 more → 20) ----------
  mk('citation-pro','Citation Pro','academic',['academic','research','publications'],'Boxed classic with room for citations.',86,'classic-boxed'),
  mk('dissertation-pro','Dissertation Pro','academic',['academic','research','thesis'],'Table layout for long research CVs.',86,'bd-table'),
  mk('lecturer','Lecturer','academic',['academic','teaching','education'],'Europass format for teaching profiles.',85,'europass'),
  mk('postdoc','Postdoc','academic',['academic','research','science'],'Sidebar layout for postdoctoral roles.',86,'sidebar-left'),
  mk('professor','Professor','academic',['academic','teaching','senior'],'Formal boxed format for professors.',87,'classic-boxed'),
  mk('publication','Publication','academic',['academic','publications','research'],'Table-led layout for publication lists.',84,'bd-table'),
  mk('research-pro','Research Pro','academic',['academic','research','science'],'Europass layout for research scientists.',86,'europass'),
  mk('scholar-pro','Scholar Pro','academic',['academic','research','grants'],'Framed sections for grant applications.',85,'classic-boxed'),
  mk('thesis-pro','Thesis Pro','academic',['academic','research','minimal'],'Plain text layout, easy for reviewers.',84,'ats-pure'),
  mk('university','University','academic',['academic','teaching','formal'],'Europass format for university staff.',85,'europass'),

  // ---------- ATS-Friendly (14 more → 28) ----------
  mk('ats-essential','ATS Essential','ats',['ats','minimal','clean'],'Plain single column with standard headings.',88,'ats-pure'),
  mk('ats-first','ATS First','ats',['ats','corporate','clean'],'Simple table layout for job portals.',88,'ats-table'),
  mk('ats-ready','ATS Ready','ats',['ats','tech','clean'],'No graphics, clean reading order.',87,'ats-pure'),
  mk('ats-standard','ATS Standard','ats',['ats','formal','corporate'],'Standard table layout for any role.',88,'ats-table'),
  mk('ats-select','ATS Select','ats',['ats','hr','clean'],'Plain format that HR systems parse well.',87,'ats-pure'),
  mk('ats-simple','ATS Simple','ats',['ats','minimal','clean'],'Simple single column, zero clutter.',87,'ats-pure'),
  mk('ats-smart','ATS Smart','ats',['ats','tech','minimal'],'Skills-first plain layout.',86,'ats-pure'),
  mk('ats-sure','ATS Sure','ats',['ats','corporate','clean'],'Framed sections with plain text inside.',86,'classic-boxed'),
  mk('ats-trust','ATS Trust','ats',['ats','finance','clean'],'Tidy table for finance applications.',86,'ats-table'),
  mk('clean-track','Clean Track','ats',['ats','minimal','career-change'],'Plain layout for career changers.',86,'ats-pure'),
  mk('hire-ready','Hire Ready','ats',['ats','sales','clean'],'Framed plain text for sales roles.',86,'classic-boxed'),
  mk('plain-scan','Plain Scan','ats',['ats','minimal','clean'],'Left-to-right scan in one column.',87,'ats-pure'),
  mk('resume-base','Resume Base','ats',['ats','formal','clean'],'Basic table format for any industry.',87,'ats-table'),
  mk('scan-pro','Scan Pro','ats',['ats','tech','corporate'],'Clean single column, easy to parse.',86,'ats-pure')
];

// Add 500 new English templates with category labels.
const EXTRA_MAPPED = EXTRA_TEMPLATES.map(t => ({
  ...t,
  categoryLabel: LABEL[t.category],
  styleClass: STYLE_MAP[t.category],
  lang: t.lang || 'en',
  langLabel: t.lang === 'bn' ? 'বাংলা' : 'English'
}));

// Add 1,000 BD-person CV templates (Bangladeshi names, companies, serial text).
const BD_MAPPED = BD_TEMPLATES.map(t => ({
  ...t,
  categoryLabel: LABEL[t.category],
  styleClass: STYLE_MAP[t.category],
  lang: t.lang || 'en',
  langLabel: 'English'
}));

/* 1,000 extra CVs in the standard Bangladesh CV format (book order text).
   Each one already carries its own colour, font and paper tint. */
const BOOK_MAPPED = BOOK_TEMPLATES.map(t => ({
  ...t,
  categoryLabel: LABEL[t.category],
  styleClass: STYLE_MAP[t.category],
  lang: 'en',
  langLabel: 'English'
}));

const EN_TEMPLATES = [...BASE_TEMPLATES, ...EXTRA_MAPPED, ...BD_MAPPED, ...BOOK_MAPPED];

// 2,700 Bangla CV templates: 500 original + 2,200 mirrors of the English designs.
const BN_MAPPED = buildBanglaTemplates(EN_TEMPLATES).map(t => ({
  ...t,
  categoryLabel: LABEL[t.category],
  styleClass: STYLE_MAP[t.category],
  lang: 'bn',
  langLabel: 'বাংলা'
}));

export const TEMPLATES = [...EN_TEMPLATES, ...BN_MAPPED];

/* ============================================================
   UNIQUE LOOK PER TEMPLATE
   18 accents × 17 fonts × 6 paper tints rotate across the list, so
   every template has its own colors, font and archetype.
   Bangla templates always get a Bangla web font.
   ============================================================ */
const ACCENTS = [
  '#4f46e5', '#0d9488', '#db2777', '#ea580c', '#7c3aed', '#0f172a',
  '#047857', '#b45309', '#0369a1', '#be123c', '#1d4ed8', '#0891b2',
  '#9333ea', '#c2410c', '#15803d', '#475569', '#a21caf', '#ca8a04'
];
const FONTS = [
  'inter', 'poppins', 'montserrat', 'dmsans', 'spacegrotesk', 'ibmplex',
  'sourcesans', 'plusjakarta', 'outfit', 'manrope', 'playfair', 'merriweather',
  'lora', 'cormorant', 'librebaskerville', 'robotoslab', 'jetbrains'
];
const TINTS = [
  {},
  { bg: '#f8fafc', canvas: '#e2e8f0' },
  { bg: '#fbf9f4', canvas: '#efe8da' },
  { bg: '#f5f8ff', canvas: '#e0e7ff' },
  { bg: '#f5fbf8', canvas: '#d8efe7' },
  { bg: '#fdf6f9', canvas: '#f6dee8' }
];
const BANGLA_FONTS = ['hind', 'notobangla', 'notoserifbangla', 'baloo', 'anek', 'tirobangla'];

TEMPLATES.forEach((t, i) => {
  if (t.kind === 'book') return; // these keep the look built in templates-book.js
  const isBn = t.lang === 'bn';
  const look = {
    accent: ACCENTS[i % ACCENTS.length],
    font: isBn ? BANGLA_FONTS[i % BANGLA_FONTS.length] : FONTS[(i * 7) % FONTS.length]
  };
  const cases = isBn
    ? ['none']
    : (t.category === 'ats' || t.category === 'academic')
      ? ['uppercase']
      : ['uppercase', 'capitalize', 'none'];
  look.headingCase = cases[i % cases.length];
  if (t.category !== 'ats') Object.assign(look, TINTS[i % TINTS.length]);
  t.look = look;
});

const LAYOUT_BY_ARCH = {
  'sidebar-left': 'sidebar-left', 'sidebar-dark': 'sidebar-left', 'sidebar-bars': 'sidebar-left',
  'timeline': 'sidebar-left', 'europass': 'sidebar-left', 'banner-split': 'sidebar-left',
  'sidebar-right': 'sidebar-right', 'minimal-teal': 'sidebar-right'
};

/** Full design for a template: category defaults + this template's own look. */
export function designForTemplate(t) {
  const d = defaultDesignFor(t.category);
  if (t && t.lang === 'bn') d.font = 'hind';
  const out = { ...d, ...(t.look || {}) };
  out.archetype = t.archetype;
  out.layout = LAYOUT_BY_ARCH[t.archetype] || 'single';
  out.photo = { ...d.photo, ...((t.look && t.look.photo) || {}), show: true };
  return out;
}

/** Templates similar to `t` (shared tags, same category, same structure). */
export function relatedTemplates(t, limit = 8) {
  if (!t) return [];
  const tags = new Set(t.tags || []);
  return TEMPLATES
    .filter(x => x.id !== t.id)
    .map(x => {
      const shared = (x.tags || []).filter(tag => tags.has(tag)).length;
      const score = shared * 2
        + (x.category === t.category ? 3 : 0)
        + (x.archetype === t.archetype ? 1 : 0)
        + (x.popularity || 0) / 200;
      return { x, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(r => r.x);
}
