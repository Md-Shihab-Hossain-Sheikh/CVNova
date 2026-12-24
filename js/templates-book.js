// js/templates-book.js
// CVNova — 1,000 extra CV designs in the standard Bangladeshi CV format that
// the exam book (প্রিলি টেস্ট ও রচনামূলক প্রস্তুতি) shows. The sample text
// follows the book order: Objectives → Personal Information → Fields of
// Interest → Academic Qualification → Computer Literacy → Extra Curriculum →
// Achievements → Experience → References. Every design gets its own name,
// accent colour, paper tint, font and layout, in serial order (CV-001 … CV-1000).

const FIRST = [
  'Md. Belal', 'Md. Mozammel', 'Md. Jahangir', 'Md. Rafiqul', 'Md. Shahin',
  'Abul Kalam', 'Abdul Karim', 'S.M. Rasel', 'Md. Aminul', 'Md. Nazrul',
  'Mostafa', 'Shafiqul', 'Mizanur', 'Anwar', 'Rezaul', 'Kamrul', 'Habibur',
  'Sabbir', 'Tanvir', 'Arif', 'Rashed', 'Mehedi', 'Nazmul', 'Jamil', 'Sumon',
  'Nusrat', 'Farhana', 'Shirin', 'Tahmina', 'Salma', 'Ayesha', 'Jannat',
  'Rokeya', 'Nasima', 'Sharmin', 'Rubina', 'Anjuman', 'Bilkis', 'Dilara',
  'Ferdousi'
];
const LAST = [
  'Hossain', 'Hasan', 'Islam', 'Rahman', 'Ahmed', 'Uddin', 'Khan', 'Ali',
  'Akter', 'Khatun', 'Begum', 'Sarker', 'Mia', 'Chowdhury', 'Sikder', 'Talukder',
  'Molla', 'Bhuiyan', 'Sheikh', 'Patwary'
];
const FATHER = [
  'Md. A. Khalik', 'Md. Jasim Uddin', 'Md. Abdul Malek', 'Md. Shamsul Haque',
  'Md. Nurul Islam', 'Md. Idris Mia', 'Md. Fazlul Karim', 'Md. Abdus Salam',
  'Md. Harun-or-Rashid', 'Md. Anwar Hossain'
];
const MOTHER = [
  'Shahina Begum', 'Mst. Amina Begum', 'Rokeya Khatun', 'Rabeya Begum',
  'Mst. Sufia Begum', 'Nasima Akter', 'Mst. Jobeda Khatun', 'Hosne Ara',
  'Mst. Kalpana Begum', 'Rahima Khatun'
];
const DISTRICTS = [
  'Dhaka', 'Chattogram', 'Cumilla', 'Chandpur', 'Hajiganj', 'Narayanganj',
  'Gazipur', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur',
  'Mymensingh', 'Bogura', 'Jashore', 'Narsingdi', 'Tangail', 'Cox’s Bazar',
  'Noakhali', 'Kushtia'
];
const BOARDS = [
  'Dhaka Board', 'Chattogram Board', 'Cumilla Board', 'Rajshahi Board',
  'Jashore Board', 'Barishal Board', 'Sylhet Board', 'Dinajpur Board',
  'Mymensingh Board'
];
const INSTITUTES = [
  'National University', 'Dhaka University', 'Dhaka College',
  'Govt. Kabi Nazrul College', 'Jagannath University', 'Chittagong University',
  'Rajshahi University', 'Jahangirnagar University', 'Cumilla Victoria College',
  'Titumir College'
];
const EXAMS = [
  { degree: 'MBS (Accounting)', result: '2nd Class' },
  { degree: 'MBA (Marketing)', result: 'CGPA 3.20' },
  { degree: 'BBS (Management)', result: '2nd Class' },
  { degree: 'BSc in CSE', result: 'CGPA 3.67' },
  { degree: 'MSS (Economics)', result: 'CGPA 3.45' },
  { degree: 'B.A. (Honours) in English', result: '3rd Class' },
  { degree: 'Diploma in Computer Technology', result: 'CGPA 3.10' },
  { degree: 'B.Sc in Electrical Engineering', result: 'CGPA 3.52' }
];
const GROUPS = ['Accounting', 'Management', 'Business Studies', 'Science', 'Humanities', 'Marketing'];
const ROLES = [
  'Assistant Finance Manager', 'Marketing Executive Officer', 'Management Trainee',
  'Computer Operator', 'Account Officer', 'Sales Executive', 'HR Officer',
  'Store Keeper', 'Junior Accountant', 'Office Assistant'
];
const COMPANIES = [
  'Beximco Company Limited', 'Angel Publication', 'Beximco Group',
  'Square Pharmaceuticals', 'BRAC Bank', 'Agrani Bank', 'Sonali Bank',
  'Pran-RFL Group', 'Walton Group', 'ACI Limited', 'City Bank',
  'Islami Bank Bangladesh', 'Bashundhara Group', 'Transcom Group',
  'Akij Group', 'Meghna Group', 'Berger Paints Bangladesh', 'bKash'
];
const REFS = [
  { name: 'Dr. Mustafizur Rahman', designation: 'Professor, Dept. of Accounting' },
  { name: 'Mr. M.A. Muzid', designation: 'G.M. of Agrani Bank' },
  { name: 'Md. Mobarak Hossain', designation: 'Pr. Manager, HR' },
  { name: 'Ms. Rehana Parvin', designation: 'Assistant Professor' },
  { name: 'Mr. Mizanur Rahman', designation: 'Assistant Professor' },
  { name: 'Mr. Md. Kalam', designation: 'Asst. Professor' }
];
const INTERESTS = [
  'Keen interest in reading cultural activities, creative thinking, debating, traveling and improving skills under a private sector organisation.',
  'Reading books and newspapers, cultural activities, cricket, traveling and social work.',
  'Writing, sports, computer practice and gathering knowledge about the financial market.',
  'Community work, debating, singing and improving computer skills.',
  'Travelling, teaching, sports and creative writing.'
];
const SKILL_TEXT = [
  'Operating System: Dos, Windows 7/10/11. Application package: MS Word, MS Excel, PowerPoint. Course: Introduction to Computer.',
  'Operating System: Windows 10. MS Excel, MS Word, MS PowerPoint, Access and Internet use.',
  'Windows 11, MS Excel (advanced), MS Word, Photoshop and Google Workspace.',
  'Typing in English and Bangla, MS Word, MS Excel, PowerPoint and e-mail handling.',
  'Windows, MS Excel, MS Word, Tally and basic web browsing.'
];
const BLOOD = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-'];
const ACCENTS = [
  '#1d4ed8', '#0f766e', '#b91c1c', '#7c3aed', '#c2410c', '#0369a1',
  '#4d7c0f', '#be123c', '#4338ca', '#0e7490', '#a16207', '#15803d',
  '#9333ea', '#dc2626', '#0891b2', '#65a30d', '#6d28d9', '#c026d3',
  '#047857', '#ea580c', '#1e40af', '#9d174d', '#0d9488', '#7e22ce'
];
const TINTS = [
  { bg: '#f8fafc', canvas: '#e2e8f0' },
  { bg: '#fbf9f4', canvas: '#efe8da' },
  { bg: '#f5f8ff', canvas: '#e0e7ff' },
  { bg: '#f5fbf8', canvas: '#d8efe7' },
  { bg: '#fdf6f9', canvas: '#f6dee8' },
  { bg: '#f9f9f6', canvas: '#e7e7dd' }
];
const BOOK_FONTS = ['inter', 'sourcesans', 'ibmplex', 'lora', 'merriweather', 'librebaskerville', 'playfair', 'robotoslab', 'dmsans', 'notoserifbangla'];
const CATEGORIES = ['professional', 'minimal', 'ats', 'academic', 'modern', 'executive', 'student', 'creative'];
const ARCHES = [
  'classic-boxed', 'bd-table', 'ats-pure', 'banner-bd', 'sidebar-left',
  'minimal-teal', 'europass', 'ats-table', 'sidebar-right', 'timeline'
];
const STYLE_CLASS = {
  modern: 't-modern', professional: 't-pro', minimal: 't-minimal',
  creative: 't-creative', executive: 't-exec', student: 't-student',
  academic: 't-academic', ats: 't-ats'
};
const CAT_LABEL = {
  modern: 'Modern', professional: 'Professional', minimal: 'Minimal',
  creative: 'Creative', executive: 'Executive', student: 'Student',
  academic: 'Academic', ats: 'ATS-Friendly'
};
const PATTERN = [
  ['standard', 'classic', 'formal'], ['bd-cv', 'national-university', 'job-ready'],
  ['book-format', 'bangladesh', 'entry-level'], ['office', 'accounting', 'commercial'],
  ['ats', 'clean', 'simple'], ['government', 'bank', 'corporate']
];
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const ser = (n) => String(n).padStart(3, '0');

const book = [];
for (let i = 0; i < 1000; i++) {
  const first = FIRST[i % FIRST.length];
  const last = LAST[Math.floor(i / FIRST.length) % LAST.length];
  const person = `${first} ${last}`;
  const category = CATEGORIES[i % CATEGORIES.length];
  const district = DISTRICTS[(i * 7 + 3) % DISTRICTS.length];
  const company = COMPANIES[(i * 5 + 1) % COMPANIES.length];
  const role = ROLES[(i * 3 + 2) % ROLES.length];
  const serial = i + 1;
  book.push({
    id: 'bk-' + ser(serial),
    name: person,
    serial,
    kind: 'book',
    lang: 'en',
    category,
    categoryLabel: CAT_LABEL[category],
    styleClass: STYLE_CLASS[category],
    tags: [...PATTERN[i % PATTERN.length], 'book-cv', slug(district), slug(company)],
    description: `Book CV ${serial} of 1000 — ${person}, ${role} at ${company}, ${district}. Sample text follows the book order (objectives, personal information, academic qualification, computer literacy, extra curriculum, achievements, experience, references).`,
    popularity: 80 + ((i * 7) % 19),
    archetype: ARCHES[(i * 3 + 1) % ARCHES.length],
    person,
    role,
    company,
    city: district,
    look: {
      accent: ACCENTS[i % ACCENTS.length],
      font: BOOK_FONTS[(i * 3) % BOOK_FONTS.length],
      headingCase: ['uppercase', 'capitalize', 'none'][i % 3],
      ...TINTS[i % TINTS.length]
    }
  });
}

export const BOOK_TEMPLATES = book;

/** Sample CV for one book template. The sections follow the book order. */
export function bookSampleFor(t) {
  const i = ((t && t.serial) || 1) - 1;
  const person = (t && t.person) || 'Md. Belal Hossain';
  const district = (t && t.city) || 'Dhaka';
  const role = (t && t.role) || 'Marketing Executive Officer';
  const company = (t && t.company) || 'Beximco Company Limited';
  const pick = (arr, step, off = 0) => arr[(i * step + off) % arr.length];
  const exam1 = pick(EXAMS, 3, 1);
  const exam2 = pick(EXAMS, 5, 4);
  const group = pick(GROUPS, 2, 1);
  const ref1 = pick(REFS, 5);
  const ref2 = pick(REFS, 3, 2);
  const email = slug(person).replace(/-/g, '.') + '96@gmail.com';
  const hsc = 2010 + (i % 6);
  const ssc = hsc - 2;
  const grad = hsc + 4;

  return {
    personal: {
      fullName: person,
      title: role,
      email,
      phone: '01' + (7 + (i % 3)) + 'XXXXXXX',
      location: district + ', Bangladesh',
      linkedin: '',
      github: '',
      website: '',
      photo: null
    },
    sections: [
      {
        id: 'summary', type: 'summary', title: 'Objectives', visible: true, column: 'main',
        content: `Building up a challenging and rewarding career in an organisation that provides structure and face challenging opportunities with sincerity, commitment, self-competency and hard work, especially in the ${role.toLowerCase()} area.`
      },
      {
        id: 'personal', type: 'personal', title: 'Personal Information', visible: true, column: 'main',
        items: [
          { label: "Father's Name", value: pick(FATHER, 3) },
          { label: "Mother's Name", value: pick(MOTHER, 7, 2) },
          { label: 'Date of Birth', value: `0${1 + (i % 9)}/1${i % 2}/19${84 + (i % 12)}` },
          { label: 'Nationality', value: 'Bangladeshi' },
          { label: 'Sex', value: i % 2 ? 'Male' : 'Female' },
          { label: 'Marital Status', value: i % 3 ? 'Unmarried' : 'Married' },
          { label: 'Religion', value: i % 5 ? 'Islam' : 'Hindu' },
          { label: 'Blood Group', value: pick(BLOOD, 5) },
          { label: 'Permanent Address', value: `Vill: ${district} Sadar, P.O.: ${district}, Dist.: ${district}` }
        ]
      },
      {
        id: 'interests', type: 'interests', title: 'Fields of Interest', visible: true, column: 'main',
        content: pick(INTERESTS, 2)
      },
      {
        id: 'education', type: 'education', title: 'Academic Qualification', visible: true, column: 'main',
        items: [
          { degree: exam1.degree, school: pick(INSTITUTES, 3), location: pick(BOARDS, 4), dates: `${grad}–${grad + 1}`, details: exam1.result },
          { degree: 'BBS (Pass)', school: pick(INSTITUTES, 5, 1), location: pick(BOARDS, 2, 3), dates: `${grad - 4}–${grad}`, details: '2nd Class' },
          { degree: 'HSC (Business Studies)', school: pick(INSTITUTES, 7, 4), location: pick(BOARDS, 3, 1), dates: String(hsc), details: '1st Division' },
          { degree: 'SSC (Business Studies)', school: pick(INSTITUTES, 2, 6), location: pick(BOARDS, 5, 2), dates: String(ssc), details: '1st Division' }
        ]
      },
      {
        id: 'skills', type: 'skills', title: 'Computer Literacy', visible: true, column: 'sidebar',
        content: pick(SKILL_TEXT, 3)
      },
      {
        id: 'custom', type: 'custom', title: 'Extra Curriculum Activities', visible: true, column: 'main',
        items: [
          { title: 'Member of the university cricket team', subtitle: `${grad - 4}–${grad - 3}`, dates: '', description: '' },
          { title: 'Won the prize as the best speaker in a national debate competition', subtitle: '2013', dates: '', description: '' }
        ]
      },
      {
        id: 'awards', type: 'awards', title: 'Achievements', visible: true, column: 'sidebar',
        items: [
          { name: 'Junior Scholarship', issuer: 'Board of Intermediate Education', dates: String(ssc - 4), description: '' },
          { name: 'Reward in Essay Competition', issuer: 'District Level', dates: String(hsc), description: '' }
        ]
      },
      {
        id: 'experience', type: 'experience', title: 'Experience', visible: true, column: 'main',
        items: [
          {
            role, company, location: district, dates: `${2019 + (i % 5)} – Present`,
            bullets: `Serving as ${role} and handling daily office work, records and reporting.\nWorked with the accounts and sales team to keep monthly reports on time.`
          },
          {
            role: 'Part time teacher', company: pick(['Dhaka City College', 'Local High School', 'Coaching Centre'], 2), location: district, dates: `${2016 + (i % 4)} – ${2019 + (i % 4)}`,
            bullets: 'Taught students and prepared class notes and exam sheets.'
          }
        ]
      },
      {
        id: 'references', type: 'references', title: 'References', visible: true, column: 'main',
        items: [
          { name: ref1.name, designation: ref1.designation, organization: pick(INSTITUTES, 3), email: '', phone: '', relationship: '' },
          { name: ref2.name, designation: ref2.designation, organization: pick(BOARDS, 2), email: '', phone: '', relationship: '' }
        ]
      }
    ],
    labels: { ...(t && t.labels ? t.labels : {}) }
  };
}
