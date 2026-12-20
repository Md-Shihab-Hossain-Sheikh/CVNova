// js/sample-data.js
// CVNova — sample CV data per category (shown in template previews and loaded
// into the builder so users edit real content instead of empty placeholders).

function mkSample(s) {
  const sections = [
    { id: 'summary', type: 'summary', title: s.summaryTitle || 'Professional Summary', visible: true, column: 'main', content: s.summary }
  ];
  if (s.experience?.length) {
    sections.push({ id: 'experience', type: 'experience', title: s.experienceTitle || 'Work Experience', visible: true, column: 'main', items: s.experience });
  }
  if (s.projects?.length) {
    sections.push({ id: 'projects', type: 'projects', title: 'Selected Projects', visible: true, column: 'main', items: s.projects });
  }
  if (s.education?.length) {
    sections.push({ id: 'education', type: 'education', title: s.educationTitle || 'Education', visible: true, column: 'main', items: s.education });
  }
  if (s.skills) {
    sections.push({ id: 'skills', type: 'skills', title: 'Skills', visible: true, column: 'sidebar', content: s.skills });
  }
  if (s.certifications?.length) {
    sections.push({ id: 'certifications', type: 'certifications', title: 'Certifications', visible: true, column: 'sidebar', items: s.certifications });
  }
  if (s.languages?.length) {
    sections.push({ id: 'languages', type: 'languages', title: 'Languages', visible: true, column: 'sidebar', items: s.languages });
  }
  if (s.awards?.length) {
    sections.push({ id: 'awards', type: 'awards', title: 'Awards', visible: true, column: 'main', items: s.awards });
  }
  if (s.publications?.length) {
    sections.push({ id: 'publications', type: 'publications', title: 'Publications', visible: true, column: 'main', items: s.publications });
  }
  return { personal: { photo: null, ...s.personal }, sections };
}

const en = (level) => ({ name: 'English', level });
const bn = (level = 'Native') => ({ name: 'Bangla', level });

export const SAMPLE_STATES = {
  modern: mkSample({
    personal: {
      fullName: 'Arif Hasan', title: 'Full Stack Developer',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/arifhasan',
      github: 'github.com/arifhasan', website: 'arifhasan.dev'
    },
    summary: 'Full stack developer with 5+ years of experience building fast, accessible web apps with React, Node.js and PostgreSQL. I turn product ideas into reliable software and care about clean code and measurable results.',
    experience: [
      {
        role: 'Senior Software Engineer', company: 'CloudNest', location: 'Dhaka', dates: '2022 – Present',
        bullets: 'Led the rebuild of the customer portal with React and Node.js, cutting page load time by 45%.\nDesigned REST APIs used by 3 mobile apps and 40k monthly users.\nMentored 2 junior developers and introduced code review guidelines.'
      },
      {
        role: 'Software Engineer', company: 'PixelWorks', location: 'Remote', dates: '2019 – 2022',
        bullets: 'Built booking flows and payment integration that raised checkout success by 18%.\nAutomated deployments with Docker and GitHub Actions.'
      }
    ],
    projects: [
      { name: 'FinTrack', role: 'Lead Developer', dates: '2023', description: 'Open-source budgeting dashboard with charts, CSV import and offline support.', link: 'github.com/arifhasan/fintrack' }
    ],
    education: [
      { degree: 'BSc in Computer Science & Engineering', school: 'BUET', location: 'Dhaka', dates: '2015 – 2019', details: 'CGPA 3.75 / 4.00' }
    ],
    skills: 'JavaScript, TypeScript, React, Node.js, Express, PostgreSQL, Docker, REST API, Git',
    certifications: [{ name: 'AWS Certified Developer', issuer: 'Amazon Web Services', dates: '2022', id: '' }],
    languages: [en('Professional'), bn()]
  }),

  professional: mkSample({
    personal: {
      fullName: 'Nadia Karim', title: 'Finance Manager',
      email: 'example@email.com', phone: '',
      location: 'Chattogram, Bangladesh', linkedin: 'linkedin.com/in/nadiakarim',
      github: '', website: ''
    },
    summary: 'Finance manager with 8 years of experience in budgeting, reporting and audit readiness for manufacturing and retail companies. I help leadership teams make confident decisions with clear numbers.',
    experience: [
      {
        role: 'Finance Manager', company: 'Delta Foods Ltd.', location: 'Chattogram', dates: '2021 – Present',
        bullets: 'Managed annual budgets of BDT 250M across 5 departments with 98% forecast accuracy.\nCut monthly closing time from 9 days to 5 days by redesigning the reporting process.\nLed external audits with zero major findings for 3 years in a row.'
      },
      {
        role: 'Senior Accountant', company: 'Bay Traders', location: 'Dhaka', dates: '2017 – 2021',
        bullets: 'Prepared VAT returns, reconciliations and cash-flow forecasts.\nTrained a team of 4 on the new ERP system.'
      }
    ],
    education: [
      { degree: 'MBA in Finance', school: 'University of Dhaka', location: 'Dhaka', dates: '2019 – 2021', details: 'CGPA 3.70 / 4.00' },
      { degree: 'BBA in Accounting', school: 'IIUC', location: 'Chattogram', dates: '2013 – 2017', details: 'CGPA 3.65 / 4.00' }
    ],
    skills: 'Financial Reporting, Budgeting, IFRS, VAT & Tax, Excel, ERP (SAP), Audit, Cash Flow, Team Leadership',
    certifications: [{ name: 'Chartered Accountancy (Partly Qualified)', issuer: 'ICAB', dates: '2019', id: '' }],
    languages: [en('Professional'), bn()]
  }),

  minimal: mkSample({
    personal: {
      fullName: 'Sadia Islam', title: 'Content Strategist',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/sadiaislam',
      github: '', website: 'sadiaislam.co'
    },
    summary: 'Content strategist who plans and writes clear, useful content for brands and SaaS products. I combine research, SEO and simple storytelling to help readers take action.',
    experience: [
      {
        role: 'Content Strategist', company: 'Storyline Agency', location: 'Dhaka', dates: '2021 – Present',
        bullets: 'Planned and wrote blog and landing page content for 12 client brands.\nGrew organic traffic by 60% in 9 months with a topic cluster plan.\nSet up a simple style guide used by a team of 6 writers.'
      },
      {
        role: 'Content Writer', company: 'FinTech Daily', location: 'Remote', dates: '2019 – 2021',
        bullets: 'Published 3 articles per week on personal finance and digital banking.\nInterviewed founders and turned notes into readable case studies.'
      }
    ],
    education: [
      { degree: 'BA (Hons) in English', school: 'Jahangirnagar University', location: 'Dhaka', dates: '2015 – 2019', details: 'CGPA 3.60 / 4.00' }
    ],
    skills: 'Content Strategy, SEO Writing, Editing, Keyword Research, Google Analytics, Copywriting, Storytelling',
    certifications: [{ name: 'SEO Certification', issuer: 'HubSpot Academy', dates: '2022', id: '' }],
    languages: [en('Fluent'), bn()]
  }),

  creative: mkSample({
    personal: {
      fullName: 'Ayesha Rahman', title: 'Senior Product Designer',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/ayesharahman',
      github: 'github.com/ayesha', website: 'ayesha.design'
    },
    summary: 'Product designer with 6+ years of experience shaping clear, accessible digital products for fintech and health-tech teams. I turn research insights into simple interfaces that people enjoy using.',
    experience: [
      {
        role: 'Senior Product Designer', company: 'Nimbus Labs', location: 'Dhaka', dates: '2022 – Present',
        bullets: 'Led the redesign of the mobile banking app, lifting weekly active users by 34%.\nBuilt a shared design system used by 4 product squads.\nMentored 3 junior designers and ran weekly critique sessions.'
      },
      {
        role: 'Product Designer', company: 'BrightPath', location: 'Remote', dates: '2019 – 2022',
        bullets: 'Shipped 12+ features from research to launch for a B2B analytics platform.\nImproved onboarding completion by 22% through usability testing.'
      }
    ],
    projects: [
      { name: 'FinTrack Dashboard', role: 'Lead Designer', dates: '2023', description: 'A budgeting dashboard that turns spending data into clear, actionable insights.', link: '' }
    ],
    education: [
      { degree: 'BSc in Computer Science & Engineering', school: 'North South University', location: 'Dhaka', dates: '2015 – 2019', details: 'CGPA 3.82 / 4.00' }
    ],
    skills: 'Product Design, UX Research, Figma, Design Systems, Prototyping, Usability Testing, HTML & CSS, Accessibility',
    certifications: [{ name: 'Google UX Design Certificate', issuer: 'Coursera', dates: '2021', id: '' }],
    languages: [en('Professional'), bn()]
  }),

  executive: mkSample({
    personal: {
      fullName: 'Rafiq Ahmed', title: 'Director of Operations',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/rafiqahmed',
      github: '', website: ''
    },
    summary: 'Operations leader with 14 years of experience building high-performing teams across supply chain, customer service and process improvement. I turn strategy into calm, measurable execution.',
    experience: [
      {
        role: 'Director of Operations', company: 'Meridian Group', location: 'Dhaka', dates: '2020 – Present',
        bullets: 'Led operations for 6 business units and a team of 120 staff across 3 cities.\nReduced logistics cost by 23% while improving on-time delivery to 96%.\nIntroduced monthly KPI reviews that lifted customer satisfaction from 78% to 91%.'
      },
      {
        role: 'Head of Supply Chain', company: 'Eastern Retail', location: 'Dhaka', dates: '2014 – 2020',
        bullets: 'Redesigned warehouse workflows and cut order processing time by 35%.\nNegotiated vendor contracts that saved BDT 40M over 3 years.\nBuilt a leadership pipeline with 5 internal promotions.'
      },
      {
        role: 'Operations Manager', company: 'Premier Logistics', location: 'Chattogram', dates: '2010 – 2014',
        bullets: 'Managed daily dispatch for a fleet of 45 vehicles.\nImproved safety compliance and cut delivery complaints by 30%.'
      }
    ],
    education: [
      { degree: 'MBA in Operations Management', school: 'IBA, University of Dhaka', location: 'Dhaka', dates: '2012 – 2014', details: 'CGPA 3.60 / 4.00' },
      { degree: 'BSc in Industrial Engineering', school: 'BUET', location: 'Dhaka', dates: '2006 – 2010', details: 'CGPA 3.50 / 4.00' }
    ],
    skills: 'Operations Strategy, Supply Chain, Process Improvement, P&L Management, Team Leadership, KPI Design, Vendor Management',
    certifications: [{ name: 'Lean Six Sigma Black Belt', issuer: 'ASQ', dates: '2018', id: '' }],
    languages: [en('Fluent'), bn()]
  }),

  student: mkSample({
    personal: {
      fullName: 'Tanvir Alam', title: 'Junior Software Engineer',
      email: 'example@email.com', phone: '',
      location: 'Rajshahi, Bangladesh', linkedin: 'linkedin.com/in/tanviralam',
      github: 'github.com/tanviralam', website: 'tanvir.dev'
    },
    summary: 'Computer science graduate with a strong foundation in web development and competitive programming. I enjoy building useful projects, learning fast and working in teams.',
    projects: [
      { name: 'Campus Bus Tracker', role: 'Team Project (4 members)', dates: '2024', description: 'A web app that shows real-time bus positions for our university campus. Built the frontend with React and Firebase.', link: 'github.com/tanviralam/bus-tracker' },
      { name: 'Library Manager', role: 'Solo Project', dates: '2023', description: 'A desktop-style web app to issue and return books with search and export to Excel.', link: '' }
    ],
    experience: [
      {
        role: 'Software Development Intern', company: 'CodeSpark BD', location: 'Remote', dates: 'Jun – Sep 2024',
        bullets: 'Built 6 reusable UI components used in the client dashboard.\nFixed 20+ bugs and wrote unit tests that raised coverage to 70%.'
      }
    ],
    education: [
      { degree: 'BSc in Computer Science & Engineering', school: 'RUET', location: 'Rajshahi', dates: '2020 – 2024', details: 'CGPA 3.65 / 4.00' }
    ],
    skills: 'C++, JavaScript, React, Node.js, Python, Git, MySQL, Problem Solving',
    certifications: [{ name: 'CS50: Introduction to Computer Science', issuer: 'HarvardX', dates: '2023', id: '' }],
    languages: [en('Professional'), bn()]
  }),

  academic: mkSample({
    personal: {
      fullName: 'Dr. Farhana Rahman', title: 'Assistant Professor, Economics',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/farhanarahman',
      github: '', website: 'farhanarahman.academia.edu'
    },
    summary: 'Economist and educator with 9 years of teaching and research experience in development economics and microfinance. I publish in peer-reviewed journals and supervise graduate research.',
    experience: [
      {
        role: 'Assistant Professor', company: 'University of Dhaka', location: 'Dhaka', dates: '2020 – Present',
        bullets: 'Teach research methods and development economics to 150+ students each year.\nSupervised 12 master’s theses and 3 ongoing PhD committees.\nWon a research grant of BDT 2.5M for a rural finance study.'
      },
      {
        role: 'Lecturer', company: 'East West University', location: 'Dhaka', dates: '2016 – 2020',
        bullets: 'Developed two new course syllabi and an open statistics workshop.\nCoordinated the annual economics seminar with 200 participants.'
      }
    ],
    education: [
      { degree: 'PhD in Economics', school: 'Monash University', location: 'Australia', dates: '2012 – 2016', details: 'Dissertation: Microfinance and Household Resilience' },
      { degree: 'MA in Economics', school: 'University of Dhaka', location: 'Dhaka', dates: '2010 – 2011', details: 'First Class' }
    ],
    publications: [
      { title: 'Rural credit and household resilience in Bangladesh', authors: 'Rahman, F., & Islam, M.', journal: 'Journal of Development Studies, 2023', dates: '2023', link: '' },
      { title: 'Digital payments among small traders', authors: 'Rahman, F.', journal: 'South Asian Economic Review, 2021', dates: '2021', link: '' }
    ],
    awards: [
      { name: 'Best Young Researcher Award', issuer: 'Bangladesh Economic Association', dates: '2022', description: '' }
    ],
    skills: 'Econometrics, STATA, R, Research Design, Quantitative Analysis, Academic Writing, Teaching',
    languages: [en('Fluent'), bn()]
  }),

  ats: mkSample({
    personal: {
      fullName: 'Mehedi Hasan', title: 'Software Engineer',
      email: 'example@email.com', phone: '',
      location: 'Dhaka, Bangladesh', linkedin: 'linkedin.com/in/mehedihasan',
      github: 'github.com/mehedihasan', website: ''
    },
    summary: 'Software engineer with 4 years of experience building backend services and internal tools. Strong in Python, SQL and cloud deployment. Focused on reliable systems and clear documentation.',
    experience: [
      {
        role: 'Software Engineer', company: 'DataBridge Ltd.', location: 'Dhaka', dates: '2022 – Present',
        bullets: 'Developed 8 internal tools with Python and Django that saved 120 hours of manual work each month.\nMigrated legacy reports to SQL dashboards used by 60 staff members.\nReduced API response time by 40% by adding caching and query tuning.'
      },
      {
        role: 'Junior Software Engineer', company: 'Softline', location: 'Dhaka', dates: '2020 – 2022',
        bullets: 'Built REST APIs and automated test suites for a billing platform.\nSupported production releases and resolved 100+ support tickets.'
      }
    ],
    education: [
      { degree: 'BSc in Computer Science & Engineering', school: 'AUST', location: 'Dhaka', dates: '2016 – 2020', details: 'CGPA 3.55 / 4.00' }
    ],
    skills: 'Python, Django, SQL, PostgreSQL, AWS, Docker, Git, REST API, Linux',
    certifications: [{ name: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', dates: '2023', id: '' }],
    languages: [en('Professional'), bn()]
  })
};

/** Deep-cloned sample CV for a template's category. */
export function sampleStateFor(template) {
  const cat = template && template.category;
  const base = SAMPLE_STATES[cat] || SAMPLE_STATES.modern;
  return JSON.parse(JSON.stringify(base));
}

/** Read the signed-in user's profile without network (cached token + profile cache). */
export function readCachedProfile() {
  try {
    let user = null;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sb-') && k.includes('-auth-token')) {
        const raw = localStorage.getItem(k);
        const data = JSON.parse(raw);
        const u = data && (data.user || (data.currentSession && data.currentSession.user));
        if (u && (u.email || u.id)) { user = u; break; }
      }
    }
    if (!user) return null;
    const meta = user.user_metadata || {};
    let cached = {};
    try { cached = JSON.parse(localStorage.getItem('cvnova-profile-' + user.id)) || {}; } catch (e) {}
    return {
      fullName: meta.full_name || cached.fullName || '',
      headline: meta.headline || cached.headline || '',
      phone: meta.phone || cached.phone || '',
      location: meta.location || cached.location || '',
      linkedin: meta.linkedin || cached.linkedin || '',
      website: meta.website || cached.website || '',
      bio: meta.bio || cached.bio || '',
      level: meta.level || cached.level || '',
      skills: meta.skills || cached.skills || '',
      email: user.email || ''
    };
  } catch (e) {
    return null;
  }
}

// Starter summary lines for a new resume, based on the profile's experience level.
const LEVEL_SUMMARY = {
  'Student': '{title} and current student. Eager to learn fast, build real projects and contribute to a team.',
  'Entry level': '{title} with 0–2 years of experience. Focused on learning fast and doing quality work.',
  'Mid level': '{title} with 3–5 years of experience. Known for reliable delivery and measurable results.',
  'Senior': '{title} with 6–10 years of experience. Leads projects and teams and solves complex problems.',
  'Executive': '{title} with 10+ years of experience. Sets strategy, leads teams and drives long-term growth.'
};

export function cleanSkills(value) {
  return String(value || '').split(',').map(s => s.trim()).filter(Boolean).join(', ');
}

/** Starter summary from the profile: the bio if given, else the experience level. */
export function profileStarterSummary(profile) {
  if (!profile) return '';
  const headline = String(profile.headline || '').trim() || 'Professional';
  if (profile.bio && String(profile.bio).trim()) return String(profile.bio).trim();
  return LEVEL_SUMMARY[profile.level] ? LEVEL_SUMMARY[profile.level].replace('{title}', headline) : '';
}

/** Copy saved profile details into the CV: personal fields, skills and starter summary.
 *  With opts.onlyEmptySections, existing non-empty skills/summary text is kept. */
export function applyProfileToState(state, profile, opts = {}) {
  if (!state || !profile) return false;
  const onlyEmpty = !!opts.onlyEmptySections;
  const p = state.personal || (state.personal = {});
  const set = (key, val) => { if (val) { p[key] = val; return true; } return false; };
  let changed = false;
  changed = set('fullName', profile.fullName) || changed;
  changed = set('title', profile.headline) || changed;
  changed = set('email', profile.email) || changed;
  changed = set('location', profile.location) || changed;
  // Links come only from the profile when it exists (avoid fake sample links).
  if (profile.linkedin || profile.website || profile.fullName) {
    p.linkedin = profile.linkedin || '';
    p.website = profile.website || '';
    p.github = '';
    changed = true;
  }

  // Key skills fill the Skills section.
  const skills = cleanSkills(profile.skills);
  if (skills) {
    if (!Array.isArray(state.sections)) state.sections = [];
    let sec = state.sections.find(s => s.type === 'skills');
    if (sec && onlyEmpty && String(sec.content || '').trim()) {
      // Keep the user's own skills text.
    } else if (sec) {
      sec.content = skills; sec.visible = true; changed = true;
    } else {
      state.sections.push({ id: 'skills', type: 'skills', title: 'Skills', visible: true, column: 'sidebar', content: skills });
      changed = true;
    }
  }

  // Bio (if given) or the Experience level sets the starter summary.
  const starter = profileStarterSummary(profile);
  if (starter) {
    if (!Array.isArray(state.sections)) state.sections = [];
    let sec = state.sections.find(s => s.type === 'summary');
    if (sec && onlyEmpty && String(sec.content || '').trim()) {
      // Keep the user's own summary.
    } else if (sec) {
      sec.content = starter; sec.visible = true; changed = true;
    } else {
      state.sections.unshift({ id: 'summary', type: 'summary', title: 'Professional Summary', visible: true, column: 'main', content: starter });
      changed = true;
    }
  }
  return changed;
}

/** Fresh builder state for a template: sample content + saved profile on top. */
export function seedStateFor(template, profile) {
  const state = sampleStateFor(template);
  applyProfileToState(state, profile);
  return state;
}
