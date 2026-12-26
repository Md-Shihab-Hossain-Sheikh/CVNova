// js/sample-data.js
import { bookSampleFor } from './templates-book.js';
import { DEFAULT_LABELS } from './renderers.js';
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

/* ============================================================
   BANGLA SAMPLES (বাংলা সিভি নমুনা) — used by Bangla templates
   ============================================================ */
export const DEFAULT_LABELS_BN = {
  bannerResumeOf: 'জীবনবৃত্তান্ত',
  contact: 'যোগাযোগ',
  email: 'ইমেইল', phone: 'মোবাইল', address: 'ঠিকানা', linkedin: 'লিংকডইন', github: 'গিটহাব', website: 'ওয়েবসাইট',
  tel: 'টেলিফোন',
  eduExam: 'পরীক্ষা / ডিগ্রি', eduInstitute: 'প্রতিষ্ঠান / বোর্ড', eduResult: 'ফলাফল / বিবরণ', eduYear: 'সাল',
  declDate: 'তারিখ', declPlace: 'স্থান', declSign: 'স্বাক্ষর'
};

// Default section headings from mkSample() → Bangla, used by every Bangla sample.
const BN_SECTION_TITLES = {
  'Professional Summary': 'সারসংক্ষেপ',
  'Work Experience': 'কর্মঅভিজ্ঞতা',
  'Selected Projects': 'নির্বাচিত প্রকল্প',
  'Education': 'শিক্ষাগত যোগ্যতা',
  'Skills': 'দক্ষতা',
  'Certifications': 'সার্টিফিকেশন',
  'Languages': 'ভাষা',
  'Awards': 'পুরস্কার',
  'Publications': 'প্রকাশনা'
};

export const SAMPLE_STATES_BN = {
  modern: mkSample({
    personal: {
      fullName: 'আরিফ হাসান', title: 'ফুল স্ট্যাক ডেভেলপার',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/arifhasan',
      github: 'github.com/arifhasan', website: 'arifhasan.dev'
    },
    summaryTitle: 'সারসংক্ষেপ',
    summary: '৫ বছরের অভিজ্ঞতাসম্পন্ন ফুল স্ট্যাক ডেভেলপার। React, Node.js ও PostgreSQL দিয়ে দ্রুত ও নির্ভরযোগ্য ওয়েব অ্যাপ তৈরি করি। নতুন আইডিয়াকে কাজের সফটওয়্যারে রূপ দিতে ভালোবাসি।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার', company: 'ক্লাউডনেস্ট', location: 'ঢাকা', dates: '২০২২ – বর্তমান',
        bullets: 'React ও Node.js দিয়ে কাস্টমার পোর্টাল নতুন করে তৈরি করেছি, পেজ লোড সময় ৪৫% কমেছে।\n৩টি মোবাইল অ্যাপের জন্য REST API ডিজাইন করেছি, মাসে ৪০ হাজার ব্যবহারকারী সেবা নিচ্ছেন।\n২ জন জুনিয়র ডেভেলপারকে প্রশিক্ষণ দিয়েছি এবং কোড রিভিউ নিয়ম চালু করেছি।'
      },
      {
        role: 'সফটওয়্যার ইঞ্জিনিয়ার', company: 'পিক্সেলওয়ার্কস', location: 'রিমোট', dates: '২০১৯ – ২০২২',
        bullets: 'বুকিং ফ্লো ও পেমেন্ট ইন্টিগ্রেশন তৈরি করেছি, চেকআউট সফলতা ১৮% বেড়েছে।\nDocker ও GitHub Actions দিয়ে ডিপ্লয়মেন্ট স্বয়ংক্রিয় করেছি।'
      }
    ],
    projects: [
      { name: 'ফিনট্র্যাক', role: 'লিড ডেভেলপার', dates: '২০২৩', description: 'ওপেন-সোর্স বাজেট ড্যাশবোর্ড — চার্ট, CSV ইমপোর্ট ও অফলাইন সুবিধাসহ।', link: 'github.com/arifhasan/fintrack' }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'বিএসসি ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং', school: 'বুয়েট', location: 'ঢাকা', dates: '২০১৫ – ২০১৯', details: 'সিজিপিএ ৩.৭৫ / ৪.০০' }
    ],
    skills: 'JavaScript, TypeScript, React, Node.js, Express, PostgreSQL, Docker, REST API, Git',
    certifications: [{ name: 'AWS Certified Developer', issuer: 'Amazon Web Services', dates: '২০২২', id: '' }],
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  }),

  professional: mkSample({
    personal: {
      fullName: 'নাদিয়া করিম', title: 'হিউম্যান রিসোর্স ম্যানেজার',
      email: 'example@email.com', phone: '01700000000',
      location: 'চট্টগ্রাম, বাংলাদেশ', linkedin: 'linkedin.com/in/nadiakarim',
      github: '', website: ''
    },
    summaryTitle: 'পেশাগত পরিচিতি',
    summary: '৭ বছরের অভিজ্ঞতাসম্পন্ন মানবসম্পদ পেশাদার। নিয়োগ, কর্মচারী সম্পর্ক ও নীতিমালা প্রণয়নে দক্ষ। প্রতিষ্ঠানের কর্মসংস্কৃতি উন্নয়নে কাজ করি।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'সিনিয়র এইচআর অফিসার', company: 'গ্রীন টেক্সটাইল লিমিটেড', location: 'চট্টগ্রাম', dates: '২০২১ – বর্তমান',
        bullets: '৬ মাসে ১২০ জন নতুন কর্মী নিয়োগ সম্পন্ন করেছি।\nকর্মচারী টার্নওভার ১৫% কমিয়েছি নতুন নীতিমালার মাধ্যমে।'
      },
      {
        role: 'এইচআর এক্সিকিউটিভ', company: 'মেঘনা গ্রুপ', location: 'ঢাকা', dates: '২০১৮ – ২০২১',
        bullets: 'মাসিক বেতন ও উপস্থিতি প্রক্রিয়া স্বয়ংক্রিয় করেছি।'
      }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'এমবিএ ইন এইচআর ম্যানেজমেন্ট', school: 'ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০১৬ – ২০১৮', details: 'সিজিপিএ ৩.৬০ / ৪.০০' },
      { degree: 'বিবিএ', school: 'চট্টগ্রাম বিশ্ববিদ্যালয়', location: 'চট্টগ্রাম', dates: '২০১২ – ২০১৬', details: 'সিজিপিএ ৩.৫০ / ৪.০০' }
    ],
    skills: 'নিয়োগ ও নির্বাচন, কর্মচারী সম্পর্ক, শ্রম আইন, বেতন ব্যবস্থাপনা, MS Office, যোগাযোগ',
    certifications: [{ name: 'HR Analytics', issuer: 'Coursera', dates: '২০২৩', id: '' }],
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  }),

  minimal: mkSample({
    personal: {
      fullName: 'সাদিয়া ইসলাম', title: 'কনটেন্ট রাইটার',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/sadiaislam',
      github: '', website: 'sadiaislam.com'
    },
    summaryTitle: 'সারসংক্ষেপ',
    summary: 'সহজ ও প্রাঞ্জল ভাষায় কনটেন্ট লেখেন। ব্লগ, ওয়েবসাইট ও সোশ্যাল মিডিয়ার জন্য গবেষণাভিত্তিক লেখা তৈরি করেন।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'কনটেন্ট রাইটার', company: 'ডিজিটাল বাংলা', location: 'ঢাকা', dates: '২০২১ – বর্তমান',
        bullets: 'মাসে ২০টির বেশি ব্লগ পোস্ট লিখি।\nগুগল সার্চে ওয়েবসাইটের ভিজিটর ৩০% বাড়িয়েছি।'
      }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'বিএ ইন ইংরেজি', school: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', location: 'সাভার', dates: '২০১৬ – ২০২০', details: 'সিজিপিএ ৩.৫৫ / ৪.০০' }
    ],
    skills: 'কনটেন্ট রাইটিং, SEO, এডিটিং, গবেষণা, অনুবাদ',
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  }),

  creative: mkSample({
    personal: {
      fullName: 'আয়েশা রহমান', title: 'গ্রাফিক ডিজাইনার',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/ayesharahman',
      github: '', website: 'behance.net/ayesha'
    },
    summaryTitle: 'সৃজনশীল পরিচিতি',
    summary: 'ব্র্যান্ডিং ও ডিজিটাল ডিজাইনে অভিজ্ঞ। লোগো, পোস্টার ও সোশ্যাল মিডিয়া কনটেন্ট বানাই। রঙ, টাইপোগ্রাফি ও গল্প বলার কৌশলে বিশ্বাসী।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'সিনিয়র গ্রাফিক ডিজাইনার', company: 'স্টুডিও কালার', location: 'ঢাকা', dates: '২০২২ – বর্তমান',
        bullets: '৪০টির বেশি ব্র্যান্ডের লোগো ও আইডেন্টিটি ডিজাইন করেছি।\nসোশ্যাল মিডিয়া কনটেন্টের এনগেজমেন্ট ৫০% বাড়িয়েছি।'
      }
    ],
    projects: [
      { name: 'ব্র্যান্ড কিট', role: 'ডিজাইনার', dates: '২০২৩', description: 'ছোট ব্যবসার জন্য রঙিন ব্র্যান্ড কিট।', link: '' }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'বিএফএ ইন অ্যাপ্লাইড আর্ট', school: 'ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০১৭ – ২০২১', details: 'প্রথম শ্রেণি' }
    ],
    skills: 'Adobe Illustrator, Photoshop, Figma, ব্র্যান্ডিং, টাইপোগ্রাফি, সোশ্যাল মিডিয়া ডিজাইন',
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'ভালো' }]
  }),

  executive: mkSample({
    personal: {
      fullName: 'রফিক আহমেদ', title: 'ব্যবস্থাপনা পরিচালক',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/rafiqahmed',
      github: '', website: ''
    },
    summaryTitle: 'নেতৃত্বের সারসংক্ষেপ',
    summary: '১২ বছরের অভিজ্ঞতাসম্পন্ন ব্যবসায়িক নেতা। দল গঠন, বাজার সম্প্রসারণ ও আর্থিক পরিকল্পনায় দক্ষ।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'ব্যবস্থাপনা পরিচালক', company: 'নর্দার্ন ট্রেডার্স লিমিটেড', location: 'ঢাকা', dates: '২০১৯ – বর্তমান',
        bullets: 'বার্ষিক আয় ৩৫% বাড়িয়েছি নতুন বাজার সম্প্রসারণে।\n১৫০ জন কর্মীর দল পরিচালনা করছি।'
      },
      {
        role: 'জেনারেল ম্যানেজার', company: 'ইস্টার্ন ফুডস', location: 'চট্টগ্রাম', dates: '২০১৪ – ২০১৯',
        bullets: 'উৎপাদন খরচ ২০% কমিয়েছি নতুন সরবরাহ শৃঙ্খল চালু করে।'
      }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'এমবিএ', school: 'ইনস্টিটিউট অব বিজনেস অ্যাডমিনিস্ট্রেশন, ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০১০ – ২০১২', details: 'সিজিপিএ ৩.৭০ / ৪.০০' }
    ],
    skills: 'কৌশলগত পরিকল্পনা, নেতৃত্ব, আর্থিক ব্যবস্থাপনা, বিক্রয়, দল গঠন',
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  }),

  student: mkSample({
    personal: {
      fullName: 'তানভীর আলম', title: 'কম্পিউটার সায়েন্স শিক্ষার্থী',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/tanviralalm',
      github: 'github.com/tanviralalm', website: ''
    },
    summaryTitle: 'সারসংক্ষেপ',
    summary: 'কম্পিউটার সায়েন্সের শেষ বর্ষের শিক্ষার্থী। ওয়েব ডেভেলপমেন্টে আগ্রহী, ছোট প্রজেক্ট ও প্রতিযোগিতায় অংশ নিয়েছি। নতুন কিছু শিখতে ও দলে কাজ করতে ভালোবাসি।',
    experienceTitle: 'ইন্টার্নশিপ',
    experience: [
      {
        role: 'ওয়েব ডেভেলপমেন্ট ইন্টার্ন', company: 'টেকনো সফট', location: 'ঢাকা', dates: '২০২৪',
        bullets: 'HTML, CSS ও JavaScript দিয়ে ৫টি ল্যান্ডিং পেজ তৈরি করেছি।\nবাগ ফিক্স করে ৩০টি ইস্যু বন্ধ করেছি।'
      }
    ],
    projects: [
      { name: 'ক্যাম্পাস বাস', role: 'টিম লিড', dates: '২০২৪', description: 'শিক্ষার্থীদের জন্য বাসের সময়সূচি দেখার ওয়েব অ্যাপ।', link: 'github.com/tanviralalm' }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'বিএসসি ইন কম্পিউটার সায়েন্স', school: 'নর্থ সাউথ ইউনিভার্সিটি', location: 'ঢাকা', dates: '২০২১ – বর্তমান', details: 'সিজিপিএ ৩.৬৫ / ৪.০০' },
      { degree: 'এইচএসসি (বিজ্ঞান)', school: 'ঢাকা রেসিডেনসিয়াল মডেল কলেজ', location: 'ঢাকা', dates: '২০১৮ – ২০২০', details: 'জিপিএ ৫.০০' }
    ],
    skills: 'HTML, CSS, JavaScript, React, Python, Git, দলগত কাজ',
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'ভালো' }]
  }),

  academic: mkSample({
    personal: {
      fullName: 'ফারহানা রহমান', title: 'গবেষক ও প্রভাষক',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/farhanarahman',
      github: '', website: ''
    },
    summaryTitle: 'গবেষণা সারসংক্ষেপ',
    summary: 'অর্থনীতি ও উন্নয়ন গবেষণায় আগ্রহী। গ্রামীণ ঋণ ও পরিবারের সুরক্ষা নিয়ে কাজ করেছি। শিক্ষাদান ও গবেষণা প্রকল্প পরিচালনায় অভিজ্ঞ।',
    experienceTitle: 'অভিজ্ঞতা ও শিক্ষাদান',
    experience: [
      {
        role: 'প্রভাষক', company: 'ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০২১ – বর্তমান',
        bullets: 'স্নাতক পর্যায়ে অর্থনীতির কোর্স পড়াই।\n২টি গবেষণা প্রকল্পে সহ-গবেষক হিসেবে কাজ করছি।'
      }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'পিএইচডি ইন ইকোনমিক্স', school: 'ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০১৭ – ২০২২', details: 'রিসার্চ ফেলোশিপ' },
      { degree: 'এমএসএস ইন ইকোনমিক্স', school: 'ঢাকা বিশ্ববিদ্যালয়', location: 'ঢাকা', dates: '২০১৫ – ২০১৬', details: 'সিজিপিএ ৩.৮০ / ৪.০০' }
    ],
    publications: [
      { title: 'বাংলাদেশে গ্রামীণ ঋণ ও পরিবারের সুরক্ষা', authors: 'রহমান, ফ., ও ইসলাম, এম.', journal: 'জার্নাল অব ডেভেলপমেন্ট স্টাডিজ', dates: '২০২৩', link: '' }
    ],
    awards: [
      { name: 'শ্রেষ্ঠ তরুণ গবেষক পুরস্কার', issuer: 'বাংলাদেশ ইকোনমিক অ্যাসোসিয়েশন', dates: '২০২২', description: '' }
    ],
    skills: 'গবেষণা পদ্ধতি, পরিসংখ্যান বিশ্লেষণ, SPSS, STATA, একাডেমিক লেখা, শিক্ষাদান',
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  }),

  ats: mkSample({
    personal: {
      fullName: 'মেহেদী হাসান', title: 'সফটওয়্যার ইঞ্জিনিয়ার',
      email: 'example@email.com', phone: '01700000000',
      location: 'ঢাকা, বাংলাদেশ', linkedin: 'linkedin.com/in/mehedihasan',
      github: 'github.com/mehedihasan', website: ''
    },
    summaryTitle: 'সারসংক্ষেপ',
    summary: '৪ বছরের অভিজ্ঞতাসম্পন্ন সফটওয়্যার ইঞ্জিনিয়ার। Python, SQL ও ক্লাউড ডিপ্লয়মেন্টে দক্ষ। নির্ভরযোগ্য সিস্টেম ও পরিষ্কার ডকুমেন্টেশনে মনোযোগী।',
    experienceTitle: 'কর্মঅভিজ্ঞতা',
    experience: [
      {
        role: 'সফটওয়্যার ইঞ্জিনিয়ার', company: 'ডাটাব্রিজ লিমিটেড', location: 'ঢাকা', dates: '২০২২ – বর্তমান',
        bullets: 'Python ও Django দিয়ে ৮টি অভ্যন্তরীণ টুল তৈরি করেছি, মাসে ১২০ ঘণ্টা কাজ বেঁচেছে।\nSQL ড্যাশবোর্ডে পুরোনো রিপোর্ট সরিয়েছি, ৬০ জন কর্মী এটি ব্যবহার করেন।'
      }
    ],
    educationTitle: 'শিক্ষাগত যোগ্যতা',
    education: [
      { degree: 'বিএসসি ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং', school: 'এশিয়ান ইউনিভার্সিটি অব বাংলাদেশ', location: 'ঢাকা', dates: '২০১৬ – ২০২০', details: 'সিজিপিএ ৩.৫৫ / ৪.০০' }
    ],
    skills: 'Python, Django, SQL, PostgreSQL, AWS, Docker, Git, REST API, Linux',
    certifications: [{ name: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', dates: '২০২৩', id: '' }],
    languages: [{ name: 'বাংলা', level: 'মাতৃভাষা' }, { name: 'ইংরেজি', level: 'দক্ষ' }]
  })
};

/** Deep-cloned sample CV for a template's category (Bangla or English).
 *  BD-person templates get their own Bangladeshi name, target company,
 *  role and city, kept in serial order (summary → experience → education → skills). */
export function sampleStateFor(template) {
  // 1,000 book-format CVs carry their own sample text (book order).
  if (template && template.kind === 'book') {
    const s = bookSampleFor(template);
    s.labels = { ...DEFAULT_LABELS, ...(s.labels || {}) };
    return s;
  }
  const cat = template && template.category;
  const isBn = !!template && template.lang === 'bn';
  const table = isBn ? SAMPLE_STATES_BN : SAMPLE_STATES;
  const base = table[cat] || table.modern;
  const clone = JSON.parse(JSON.stringify(base));
  if (isBn) {
    clone.labels = { ...DEFAULT_LABELS_BN };
    (clone.sections || []).forEach(sec => {
      const bnTitle = BN_SECTION_TITLES[sec.title];
      if (bnTitle) sec.title = bnTitle;
    });
  }

  if (template && template.person) {
    const slug = String(template.person).toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const p = clone.personal || (clone.personal = {});
    p.fullName = template.person;
    p.email = slug + '@email.com';
    if (!p.phone) p.phone = '01' + String(7 + (template.person.length % 3)) + '-XXXX-XXXX';
    p.location = (template.city || 'Dhaka') + ', Bangladesh';
    p.title = template.role || p.title;
    p.linkedin = 'linkedin.com/in/' + slug.replace(/\./g, '');
    p.github = '';
    p.website = '';
    const sum = (clone.sections || []).find(s => s.type === 'summary');
    if (sum) {
      const target = `Target: ${template.role} at ${template.company}, ${template.city}. `;
      sum.content = target + String(sum.content || '');
    }
    const exp = (clone.sections || []).find(s => s.type === 'experience');
    if (exp && Array.isArray(exp.items) && exp.items.length) {
      exp.items[0].role = template.role || exp.items[0].role;
      exp.items[0].company = template.company || exp.items[0].company;
      exp.items[0].location = template.city || exp.items[0].location;
      if (exp.items[1] && template.company) {
        exp.items[1].company = template.company;
      }
    }
  }
  return clone;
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
