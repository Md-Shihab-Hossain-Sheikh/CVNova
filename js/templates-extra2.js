// js/templates-extra2.js
// CVNova — 1,000 BD-person CV designs (serial order text: summary, experience,
// education, skills). Each template uses a real-style Bangladeshi name, a
// target company and a role, plus rotating category / layout / colors.
const BD_FIRST = [
  'Arif', 'Rahim', 'Karim', 'Nadia', 'Farhana', 'Tanvir', 'Sajid', 'Mim', 'Nusrat', 'Shakib',
  'Mahmud', 'Sabbir', 'Imran', 'Rashed', 'Jannat', 'Ayesha', 'Fahim', 'Rakib', 'Sumaiya', 'Tahsin',
  'Mehedi', 'Nazmul', 'Rezaul', 'Sahana', 'Tariq', 'Ullash', 'Wahid', 'Yasin', 'Zubair', 'Anika',
  'Bappy', 'Chandan', 'Delwar', 'Ehsan', 'Faria', 'Golam', 'Habib', 'Ishita', 'Jamil', 'Kamrul',
  'Liton', 'Mazhar', 'Nadim', 'Obayed', 'Parvez', 'Quddus', 'Rafiq', 'Shafiq', 'Tania', 'Utpal'
];
const BD_LAST = [
  'Hasan', 'Hossain', 'Islam', 'Rahman', 'Ahmed', 'Chowdhury', 'Khan', 'Sarker', 'Mia', 'Uddin',
  'Akter', 'Khatun', 'Ali', 'Alam', 'Mahbub', 'Siddique', 'Talukder', 'Bhuiyan', 'Mondal', 'Sheikh'
];
const BD_CITIES = [
  'Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal',
  'Rangpur', 'Mymensingh', 'Gazipur', 'Narayanganj', 'Cumilla', 'Bogura'
];
export const BD_COMPANIES = [
  'Grameenphone', 'Robi Axiata', 'Banglalink', 'BRAC', 'BRAC Bank',
  'Square Pharmaceuticals', 'Beximco Group', 'Unilever Bangladesh', 'Nestle Bangladesh', 'City Bank',
  'Eastern Bank', 'Dutch-Bangla Bank', 'Islami Bank Bangladesh', 'Sonali Bank', 'Janata Bank',
  'Petrobangla', 'BPDB', 'DESCO', 'Titas Gas', 'Bangladesh Railway',
  'Biman Bangladesh Airlines', 'Shahjalal Islami Bank', 'Prime Bank', 'Bank Asia', 'Mercantile Bank',
  'Walton Group', 'Pran-RFL Group', 'ACI Limited', 'Akij Group', 'Bashundhara Group',
  'Meghna Group', 'Partex Group', 'Transcom Group', 'Navana Group', 'Rangs Group',
  'Anwar Group', 'Jamuna Group', 'Olympic Industries', 'British American Tobacco Bangladesh', 'Reckitt Bangladesh',
  'Berger Paints Bangladesh', 'LafargeHolcim Bangladesh', 'Marico Bangladesh', 'Samsung R&D Institute Bangladesh', 'Grameenphone IT',
  'bKash', 'Nagad', 'Pathao', 'Foodpanda Bangladesh', 'Sheba.xyz'
];
const ROLE_BY_CAT = {
  modern: 'Full Stack Developer',
  professional: 'Finance Manager',
  minimal: 'Operations Executive',
  creative: 'Graphic Designer',
  executive: 'General Manager',
  student: 'Management Trainee',
  academic: 'Lecturer',
  ats: 'HR Officer'
};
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
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const bd = [];
for (let i = 0; i < 1000; i++) {
  const first = BD_FIRST[i % BD_FIRST.length];
  const last = BD_LAST[Math.floor(i / BD_FIRST.length) % BD_LAST.length];
  const person = `${first} ${last}`;
  const category = CATEGORY_CYCLE[i % CATEGORY_CYCLE.length];
  const company = BD_COMPANIES[(i * 7 + 3) % BD_COMPANIES.length];
  const city = BD_CITIES[(i * 5) % BD_CITIES.length];
  const role = ROLE_BY_CAT[category];
  bd.push({
    id: 'bd-' + slug(person),
    name: person,
    lang: 'en',
    category,
    tags: [...TAGS_BY_CAT[category], 'bangladesh', 'bd-cv', slug(company)],
    description: `${person} — ${category} CV for ${role} roles at ${company}, ${city}. Serial text: summary, experience, education, skills.`,
    popularity: 82 + ((i * 3) % 13),
    archetype: ARCH_CYCLE[(i * 5 + 3) % ARCH_CYCLE.length],
    person,
    company,
    role,
    city
  });
}

export const BD_TEMPLATES = bd;
