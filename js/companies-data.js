// js/companies-data.js
// CVNova — Bangladesh company directory, based on the Wikipedia list
// "List of companies of Bangladesh". Each company belongs to a sector group
// that gives CV roles, skills, summary text and recommended templates.

import { TEMPLATES } from './templates-data.js';

/* ============================================================
   1. SECTOR GROUPS — CV guidance for each kind of company
   ============================================================ */
export const COMPANY_SECTORS = {
  bank: {
    label: 'Banking & Financial Services', category: 'professional',
    templates: ['corporate', 'lattice-pro', 'broadstreet', 'sterling', 'ledger', 'classic-pro'],
    roles: ['Management Trainee Officer', 'Relationship Officer', 'Credit Analyst', 'Branch Operations Officer'],
    skills: 'Financial Analysis, Credit Assessment, Customer Service, MS Excel, Banking Regulations, Communication',
    summary: 'Strong foundation in financial analysis, customer service and MS Excel, with a focus on accuracy, compliance and long-term client relationships.'
  },
  finance: {
    label: 'Finance, Insurance & Investment', category: 'professional',
    templates: ['ledger', 'meridian', 'corporate', 'sterling', 'lattice-pro', 'regent'],
    roles: ['Financial Analyst', 'Investment Officer', 'Risk & Compliance Officer', 'Accounts Officer'],
    skills: 'Financial Reporting, Ratio Analysis, Risk Assessment, MS Excel, Compliance, Attention to Detail',
    summary: 'Skilled in financial reporting, risk checks and compliance, with careful attention to detail and clear reporting for decision-makers.'
  },
  textile: {
    label: 'Textiles, Garments & Jute', category: 'professional',
    templates: ['corporate', 'lattice-pro', 'plain-pro', 'core-ats', 'bullet-proof', 'classic-pro'],
    roles: ['Merchandiser', 'Production Officer', 'Quality Controller', 'HR & Compliance Officer'],
    skills: 'Merchandising, Production Planning, Quality Control, Compliance (BSCI / ISO), Supply Chain, MS Excel',
    summary: 'Hands-on understanding of merchandising, production planning and quality control, with a strong focus on compliance, deadlines and buyer requirements.'
  },
  pharma: {
    label: 'Pharmaceuticals & Healthcare', category: 'professional',
    templates: ['core-ats', 'plain-pro', 'corporate', 'keyword-pro', 'classic-pro', 'lattice-pro'],
    roles: ['Medical Promotion Officer', 'Production Officer', 'Quality Assurance Officer', 'Regulatory Affairs Officer'],
    skills: 'GMP, Quality Control, Regulatory Compliance, Product Knowledge, Territory Management, Communication',
    summary: 'Solid knowledge of GMP, quality control and regulatory standards, with the communication skills to work with doctors, retailers and production teams.'
  },
  telecom_it: {
    label: 'Telecom, IT & Electronics', category: 'modern',
    templates: ['aurora', 'cobalt', 'orbit', 'nova', 'pure-ats', 'robot-ready'],
    roles: ['Network Engineer', 'Software Engineer', 'Customer Care Executive', 'Sales & Distribution Officer'],
    skills: 'Networking, Linux, Customer Support, Sales & Distribution, MS Excel, Troubleshooting',
    summary: 'Practical technical skills in networking, troubleshooting and digital tools, plus a service mindset for customers and field teams.'
  },
  engineering: {
    label: 'Engineering, Steel, Cement & Manufacturing', category: 'professional',
    templates: ['corporate', 'apex', 'plain-pro', 'lattice-pro', 'core-ats', 'sterling'],
    roles: ['Production Engineer', 'Maintenance Engineer', 'Sales Engineer', 'Supply Chain Officer'],
    skills: 'Production Planning, Quality Control, Preventive Maintenance, AutoCAD, Lean Manufacturing, Safety',
    summary: 'Hands-on engineering knowledge in production, quality control and maintenance, with a strong commitment to safety and continuous improvement.'
  },
  conglomerate: {
    label: 'Conglomerates & Group Companies', category: 'professional',
    templates: ['corporate', 'orbit', 'lattice-pro', 'aurora', 'boardroom', 'sterling'],
    roles: ['Management Trainee', 'Executive – Operations', 'Assistant Manager – Sales', 'Supply Chain Executive'],
    skills: 'Business Operations, MS Excel, Communication, Teamwork, Problem Solving, Reporting',
    summary: 'Well-rounded business skills across operations, reporting and teamwork — ready to grow across the group’s different businesses.'
  },
  fmcg: {
    label: 'Food, Beverage & Consumer Goods', category: 'modern',
    templates: ['vivid', 'aurora', 'cobalt', 'pure-ats', 'corporate', 'orbit'],
    roles: ['Sales Executive', 'Territory Sales Officer', 'Brand Executive', 'Supply Chain Executive'],
    skills: 'Sales & Distribution, Brand Promotion, Retail Management, Negotiation, MS Excel, Market Research',
    summary: 'Energetic sales and brand skills with a good feel for retail, distribution and customer needs in fast-moving consumer markets.'
  },
  media: {
    label: 'Media, Publishing & Broadcasting', category: 'creative',
    templates: ['inkwell', 'palette', 'bold-studio', 'muse', 'sunset-pop', 'quill'],
    roles: ['Reporter / Journalist', 'Content Writer', 'Video Editor', 'Media Planning Executive'],
    skills: 'News Writing, Content Research, Editing, Social Media, Video Editing, Communication',
    summary: 'Strong writing, research and editing skills with a clear, engaging voice and the ability to tell stories for print, TV and digital audiences.'
  },
  realestate: {
    label: 'Real Estate, Construction & Housing', category: 'professional',
    templates: ['corporate', 'classic-pro', 'lattice-pro', 'sterling', 'broadstreet', 'regent'],
    roles: ['Sales Executive – Real Estate', 'Project Coordinator', 'Civil Engineer', 'Customer Relationship Officer'],
    skills: 'AutoCAD, Project Coordination, Site Supervision, Sales, Client Handling, MS Office',
    summary: 'Practical skills in project coordination, client handling and site follow-up, with a strong focus on trust and on-time delivery.'
  },
  aviation: {
    label: 'Airlines & Aviation', category: 'modern',
    templates: ['aurora', 'zenith', 'orbit', 'cobalt', 'pure-ats', 'plain-pro'],
    roles: ['Cabin Crew', 'Ground Operations Officer', 'Ticketing & Reservation Executive', 'Airport Customer Service'],
    skills: 'Customer Service, Ticketing & Reservation, Ground Handling, Communication, Safety Procedures, GDS',
    summary: 'Calm, friendly customer service with knowledge of ticketing, ground handling and safety procedures for busy travel environments.'
  },
  energy: {
    label: 'Oil, Gas, Power & Energy', category: 'professional',
    templates: ['corporate', 'apex', 'lattice-pro', 'plain-pro', 'core-ats', 'sterling'],
    roles: ['Engineer – Operations', 'HSE Officer', 'Sales & Marketing Officer', 'Maintenance Technician'],
    skills: 'HSE, Operations & Maintenance, Safety Compliance, Technical Reporting, MS Excel, Problem Solving',
    summary: 'Technical grounding in operations, maintenance and safety (HSE), with careful reporting and a strong sense of responsibility.'
  },
  agri: {
    label: 'Agriculture, Poultry & Agro', category: 'professional',
    templates: ['corporate', 'fresh-grad', 'lattice-pro', 'plain-pro', 'bullet-proof', 'classic-pro'],
    roles: ['Sales Officer', 'Production Officer', 'Veterinary Officer', 'Supply Chain Officer'],
    skills: 'Sales, Farm Management, Quality Control, Cold Chain, Distribution, MS Excel',
    summary: 'Practical knowledge of farm production, quality control and distribution, with a field-first attitude and dependable follow-through.'
  },
  state: {
    label: 'State-Owned & Public Sector', category: 'ats',
    templates: ['pure-ats', 'plain-pro', 'std-resume', 'core-ats', 'robot-ready', 'bullet-proof'],
    roles: ['Management Trainee', 'Officer', 'Executive Engineer', 'Accounts Officer'],
    skills: 'Government Procedures, Report Writing, MS Office, Public Administration, Coordination, Records Management',
    summary: 'Organised, rule-based working style with clear report writing, record keeping and coordination skills for public service.'
  },
  services: {
    label: 'Services, Education & Others', category: 'professional',
    templates: ['corporate', 'fresh-grad', 'plain-pro', 'aurora', 'classic-pro', 'pure-ats'],
    roles: ['Executive', 'Operations Officer', 'Customer Service Officer', 'Coordinator'],
    skills: 'Customer Service, MS Excel, Operations, Communication, Coordination, Time Management',
    summary: 'Reliable operations and customer service skills, with clear communication and the ability to coordinate tasks on time.'
  }
};

/* ============================================================
   2. COMPANIES — name|industry|sectorKey|hq|founded|ownership|status|focus
   ownership: P = Private, S = State · status: A = Active, D = Defunct
   ============================================================ */
const RAW = `
A K Khan & Company|Conglomerates|conglomerate|Chattogram|1945|P|A|Textiles, logistics, water, financial services, telecoms, agriculture
Aarong|Consumer goods|fmcg|Dhaka|1978|P|A|General retail
Abul Khair Group|Conglomerates|conglomerate|Chattogram|1953|P|A|Steel, cement, tobacco, food & beverage, consumer product, automobile
Adamjee Jute Mills|Consumer goods|textile|Narayanganj|1951|P|D|Jute mill, defunct 2002
Advanced Chemical Industries (ACI)|Conglomerates|conglomerate|Dhaka|1968|P|A|Chemicals, foods, pharma, consumer products, logistics, consumer electronics, automobile services, communication
Agamee Prakashani|Consumer services|media|Dhaka|1986|P|A|Publishing
Agrani Bank|Financials|bank|Dhaka|1972|S|A|State-owned bank
Airtel Bangladesh|Telecommunications|telecom_it|Dhaka|2007|P|A|4G cellular, part of Axiata (Malaysia)
Akij|Conglomerates|conglomerate|Dhaka|1940|P|A|Textiles, tobacco, food & beverage, cement, ceramics, printing, pharma, consumer products, automobile, hospital
Alim Industries Limited|Industrials|engineering|Sylhet|1990|P|A|Agricultural machinery
Amar Desh|Consumer services|media|Dhaka|2004|P|A|Newspaper
Anwar Group of Industries|Conglomerates|conglomerate|Dhaka|1834|P|A|Consumer goods, steel, cement, textile, finance, automotive
Asian TV|Consumer services|media|Dhaka|2013|P|A|Satellite TV channel
ATN Bangla|Consumer services|media|Dhaka|1997|P|A|Satellite TV channel
ATN News|Consumer services|media|Dhaka|2010|P|A|24-hour news channel
Bangladesh Bank|Financials|bank|Dhaka|1971|S|A|State bank
Bangladesh Betar|Consumer services|media|Dhaka|1939|S|A|State-owned radio broadcaster
Bangladesh Machine Tools Factory|Industrials|engineering|Gazipur City|1979|S|A|Defense vehicles
Bangladesh Petroleum Corporation|Oil & gas|energy|Dhaka|1976|S|A|State-owned petrochemical
Bangladesh Pratidin|Consumer services|media|Dhaka|2010|P|A|Newspaper
Bangladesh Railway|Industrials|state|Dhaka|1862|S|A|Railroads
Bangladesh Shipping Corporation|Industrials|state|Chattogram|1972|S|A|State-owned shipping
Bangladesh Telecommunications Company Limited|Telecommunications|telecom_it|Dhaka|1971|S|A|State-owned mobile telecommunications
Bangladesh Television|Consumer services|media|Dhaka|1964|S|A|State-owned TV broadcaster
Banglalink|Telecommunications|telecom_it|Dhaka|1996|P|A|4G cellular
Banglalion|Telecommunications|telecom_it|Dhaka|2008|P|D|4G LTE wireless broadband
Banglavision|Consumer services|media|Dhaka|2006|P|A|Satellite TV channel
Bashundhara Group|Conglomerates|conglomerate|Dhaka|1987|P|A|Property development, cement, paper, steel, food, media
Bengal Group|Conglomerates|conglomerate|Dhaka|1969|P|A|Consumer goods, construction and development, feed, plastics, cement, food, media
Best Air|Consumer services|aviation|Dhaka|2007|P|D|Private airline, defunct 2009
Beximco Pharma|Health care|pharma|Gazipur City|1980|P|A|Pharmaceuticals, part of Beximco
Beximco|Conglomerates|conglomerate|Dhaka|1972|P|A|Pharmaceuticals, textiles, ceramics, aviation, media, finance, real estate, construction
Bhorer Kagoj|Consumer services|media|Dhaka|1992|P|A|Newspaper
Bikroy.com|Technology|telecom_it|Dhaka|2012|P|A|E-commerce
Biman Bangladesh Airlines|Consumer services|aviation|Dhaka|1972|P|A|Flag carrier airline
Bismillah Airlines|Consumer services|aviation|Dhaka|1998|P|A|Airline
Bismillah Group|Consumer goods|textile|Dhaka|1988|P|A|Textiles and towels
BRAC Bank Limited|Financials|bank|Dhaka|2001|P|A|Private commercial bank
BSRM|Basic materials|engineering|Chattogram|1952|P|A|Steel products
BTCL|Telecommunications|telecom_it|Dhaka|1971|P|A|Fixed line, broadband Internet
Building Technology & Ideas|Financials|realestate|Dhaka|1984|P|A|Financial services, real estate
Channel 9|Consumer services|media|Dhaka|2011|P|A|Satellite TV channel
Channel 24|Consumer services|media|Dhaka|2012|P|A|24-hour news channel
Channel i|Consumer services|media|Dhaka|1999|P|A|Private television network
City Group|Conglomerates|conglomerate|Dhaka|1972|P|A|Consumer goods, foods, steel, printing & packaging, shipping, power & energy, financials
Citycell|Telecommunications|telecom_it|Dhaka|1989|P|D|CDMA mobile communications
Concord Group|Conglomerates|conglomerate|Dhaka|1973|P|A|Construction, real estate, architecture & design, communication, entertainment, hospitality, garments
Confidence Group|Conglomerates|engineering|Dhaka|1991|P|A|Engineering, concrete, energy, paints
Cooper's|Consumer goods|fmcg|Dhaka|1984|P|A|Bakery
Credit Rating Information and Services Limited (CRISL)|Financials|finance|Dhaka|1992|P|A|Credit ratings
Daily Inqilab|Consumer services|media|Dhaka|1986|P|A|Newspaper
DBC News|Consumer services|media|Dhaka|2016|P|A|24-hour news channel
DBL Group|Conglomerates|textile|Dhaka|1991|P|A|Textiles, pharmaceuticals, ICT, semiconductors
Deepto TV|Consumer services|media|Dhaka|2015|P|A|Satellite TV channel
Delta Brac Housing Finance Corporation|Financials|finance|Dhaka|1996|P|A|Financial services
Desh TV|Consumer services|media|Dhaka|2009|P|A|Television network
Dhaka Bank Limited|Financials|bank|Dhaka|1995|P|A|Private commercial bank
Dragon Group|Consumer goods|textile|Dhaka|1980|P|A|Clothing
Dutch Bangla Bank|Financials|bank|Dhaka|1995|P|A|Private commercial bank
Eastern Bank Limited|Financials|bank|Dhaka|1992|P|A|Private commercial bank
Eastern Housing Limited|Financials|realestate|Dhaka|1965|P|A|Real estate
Ekattor TV|Consumer services|media|Dhaka|2012|P|A|24-hour news channel
Ekushey Television|Consumer services|media|Dhaka|2000|P|A|Satellite TV channel
Eskayef Bangladesh|Health care|pharma|Dhaka|1990|P|A|Pharmaceuticals
EXIM Bank|Financials|bank|Dhaka|1999|P|A|Private commercial bank
FMC Dockyard Limited|Industrials|engineering|Chattogram|1998|P|A|Shipyard
Gazi Group|Conglomerates|engineering|Dhaka|1974|P|A|Tyres, plastic products, water tanks
General Pharma|Health care|pharma|Dhaka|1984|P|A|Pharmaceuticals
Globe Janakantha Shilpa Paribar|Conglomerates|conglomerate|Dhaka|1969|P|A|Construction, engineering, electrical cables, information technology, printing, media
GMG Airlines|Consumer services|aviation|Dhaka|1997|P|D|Airline, defunct 2012
Grameen Bank|Financials|bank|Dhaka|1983|P|A|Microfinance
Grameenphone|Telecommunications|telecom_it|Dhaka|1997|P|A|4G cellular
GTV|Consumer services|media|Dhaka|2011|P|A|Private television network
Habib Group|Conglomerates|conglomerate|Chattogram|1947|P|A|Aviation, cement, paper, energy, steel, textile
Ha-meem Group|Consumer goods|textile|Dhaka|1984|P|A|Textiles, leather, jute mill
Hatil|Consumer goods|engineering|Dhaka|1989|P|A|Furniture
HRC Group|Conglomerates|conglomerate|Dhaka|1991|P|A|Shipping, media, real estate, agri-products, IT
IDLC Asset Management Limited|Financials|finance|Dhaka|2016|P|A|Mutual funds
IDLC Finance Limited|Financials|finance|Dhaka|1985|P|A|Loans, deposits, commercial financials
IDLC Investments Limited|Financials|finance|Dhaka|2010|P|A|Merchant bank
IDLC Securities Limited|Financials|finance|Dhaka|2006|P|A|Stockbroker
IFIC Bank|Financials|bank|Dhaka|1976|P|A|Private commercial bank
Impress Group|Conglomerate|pharma|Dhaka|1999|P|A|Pharmaceuticals
Independent Television|Consumer services|media|Dhaka|2010|P|A|24-hour news channel
Investment Corporation of Bangladesh (ICB)|Financials|finance|Dhaka|1976|P|A|Investment services
Islami Bank Bangladesh Ltd|Financials|bank|Dhaka|1983|P|A|Private bank
Jaaz Multimedia|Consumer services|media|Dhaka|2011|P|A|Film production
Jaijaidin|Consumer services|media|Dhaka|2006|P|A|Newspaper
Jamuna Bank|Financials|bank|Dhaka|2001|P|A|Private commercial bank
Jamuna Group|Conglomerates|conglomerate|Dhaka|1974|P|A|Textiles, chemicals, construction, leather, engineering, beverages, media, advertisement
Jamuna Oil Company|Oil & gas|energy|Chattogram|1964|S|A|Secondary oil products, part of Bangladesh Petroleum Corporation
Jamuna Television|Consumer services|media|Dhaka|2014|P|A|24-hour news channel
Janakantha|Consumer services|media|Dhaka|1993|P|A|Newspaper
Janata Bank|Financials|bank|Dhaka|1971|S|A|State-owned bank
Jiban Bima Corporation|Financials|finance|Dhaka|1973|S|A|State-owned life insurance company
Jugantor|Consumer services|media|Dhaka|2000|P|A|Newspaper
Kaler Kantho|Consumer services|media|Dhaka|2010|P|A|Newspaper
Kallol Group of Companies|Conglomerates|conglomerate|Dhaka|1972|P|A|Foods and beverage, hygiene, fabric care, watch and instruments
Karnaphuli Group|Conglomerates|conglomerate|Chattogram|1954|P|A|Automobiles, retails, media, ports, shipping, real estate
Kazi Farms Group|Consumer goods|agri|Dhaka|1996|P|A|Poultry
KDS Group|Consumer goods|textile|Chattogram|1983|P|A|Textiles
Khulna Shipyard|Industrials|engineering|Khulna|1957|S|A|State-owned shipyard
M. M. Ispahani Limited|Conglomerates|conglomerate|Chattogram|1820|P|A|Tea, textiles, jute, shipping, real estate, food
Maasranga Television|Consumer services|media|Dhaka|2011|P|A|Private television network
Manab Zamin|Consumer services|media|Dhaka|1998|P|A|Newspaper
Mask Associates|Private limited|textile|Chattogram|1982|P|A|Jute manufacturing and export
Meghna Group of Industries|Conglomerates|conglomerate|Dhaka|1976|P|A|Chemicals, foods and beverages, printing and packaging, shipping, insurance
Meghna Group|Conglomerates|engineering|Dhaka|1989|P|A|Automobile, engineering (bicycle), cement, packaging, textile
Mohona TV|Consumer services|media|Dhaka|2010|P|A|Private television network
Monsoon Films|Consumer services|media|Dhaka|2010|P|A|Film production
Nasir Group|Conglomerates|engineering|Dhaka|1977|P|A|Glass, melamine, printing and packaging, light bulbs
Nassa Group|Conglomerates|conglomerate|Dhaka|1990|P|A|Textiles, banking, real estate, financial services, travel, education
National Bank Limited|Financials|bank|Dhaka|1983|P|A|Public limited bank
Navana Group|Conglomerates|conglomerate|Dhaka|1964|P|A|Marketing, construction, real estate
New Age|Consumer services|media|Dhaka|2003|P|A|Newspaper
News24|Consumer services|media|Dhaka|2016|P|A|24-hour news channel
Novoair|Consumer services|aviation|Dhaka|2007|P|A|Private airline
NTV|Consumer services|media|Dhaka|2003|P|A|Satellite TV channel
One Bank Limited|Financials|bank|Dhaka|1999|P|A|Commercial bank
Orion Group|Conglomerates|conglomerate|Dhaka|1985|P|A|Pharmaceuticals, real estate, construction, power, hospitality, textiles, aviation
Otobi|Consumer goods|engineering|Dhaka|1975|P|A|Furniture
Padma Oil Company|Oil & gas|energy|Dhaka|1965|P|A|Oil products
Paradise Group of Industries|Conglomerates|engineering|Narayanganj|1985|P|A|Electrical cable, textiles, engineering, real estate
Partex Group|Conglomerates|conglomerate|Dhaka|1959|P|A|Food & beverages, steel, real estate, furniture, plastics, paper, power & energy, jute, agribusiness, shipyards, shipping, textiles, construction, IT, cabling, aviation, garments, PVC, ceramics, telecommunication, oil
Petrobangla|Oil & gas|energy|Dhaka|1972|P|A|National oil company
Power Grid Company of Bangladesh|Utilities|energy|Dhaka|1996|P|A|Conventional electricity
Pragoti|Consumer goods|engineering|Chattogram|1966|S|A|Automobiles
PRAN-RFL Group|Consumer goods|fmcg|Dhaka|1981|P|A|Food and beverage, plastic products, home appliance
Pride Group|Consumer goods|textile|Dhaka|1958|P|A|Clothing
Prime Bank Limited|Financials|bank|Dhaka|1995|P|A|Private commercial bank
Prothom Alo|Consumer services|media|Dhaka|1998|P|A|Newspaper
Pubali Bank|Financials|bank|Dhaka|1959|P|A|Private commercial bank
Radiant Shipyard|Industrials|engineering|Narayanganj|2012|P|A|Shipyard
Radio Foorti|Consumer services|media|Dhaka|2006|P|A|Radio
Radio Today|Consumer services|media|Dhaka|2006|P|A|Radio
Rahimafrooz|Conglomerates|conglomerate|Chattogram|1954|P|A|Retail, electronics, automotive, oil & gas
Rajshahi Krishi Unnayan Bank|Financials|bank|Rajshahi|1986|S|A|State-owned bank
Rangs Group|Conglomerates|conglomerate|Dhaka|1979|P|A|Automobile, electronics, real estate, shipping
RanksTel|Telecommunications|telecom_it|Dhaka|2004|P|A|Fixed line
Regent Airways|Consumer services|aviation|Dhaka|2010|P|A|Private airline, part of Habib Group
Regent Power Limited|Utilities|energy|Chattogram|2007|P|A|Part of Habib Group
Renata Limited|Health care|pharma|Dhaka|1993|P|A|Pharmaceuticals
Robi|Telecommunications|telecom_it|Dhaka|1997|P|A|4G cellular
RTV|Consumer services|media|Dhaka|2005|P|A|Satellite TV channel
Runner Automobiles Ltd.|Consumer goods|engineering|Dhaka|2000|P|A|Automobiles
Rupali Bank|Financials|bank|Dhaka|1972|S|A|State-owned bank
Sadharan Bima Corporation|Financials|finance|Dhaka|1973|S|A|State-owned non-life insurance company
Sajeeb Group|Conglomerates|conglomerate|Dhaka|1982|P|A|Food & beverage, basic materials, construction, oil & gas, industrial transportation, real estate
SA TV|Consumer services|media|Dhaka|2013|P|A|Satellite TV channel
Samakal|Consumer services|media|Dhaka|2005|P|A|Newspaper
S. Alam Group of Industries|Conglomerates|conglomerate|Chattogram|1985|P|A|Food & beverage, basic materials, construction, oil & gas, industrial transportation, real estate
Sheltech|Financials|realestate|Dhaka|1988|P|A|Real estate
Shyampur Sugar Mills|Consumer goods|fmcg|Rangpur City|1967|S|A|Sugar; falls under Bangladesh Sugar and Food Industries Corporation
Sikder Group|Conglomerate|conglomerate|Dhaka|1950|P|A|Textiles, power, real estate, healthcare, banking, insurance, aviation
Somoy TV|Consumer services|media|Dhaka|2010|P|A|24-hour news channel
Sonali Bank|Financials|bank|Dhaka|1972|S|A|State-owned bank
Southeast Bank Limited|Financials|bank|Dhaka|1995|P|A|Private commercial bank
Square Group|Health care|pharma|Dhaka|1958|P|A|Pharmaceuticals
STS Group|Health care|services|Dhaka|1997|P|A|Education and healthcare
Summit Group|Conglomerates|conglomerate|Dhaka|1985|P|A|Telecommunications, oil & gas, industrial transportation
T K Group of Industries|Conglomerates|conglomerate|Chattogram|1972|P|A|Consumer goods, edible oil, paper, steel, tea, basic materials, industrial transportation, financials
The ACME Laboratories Ltd|Health care|pharma|Dhaka|1954|P|A|Pharmaceuticals
The Daily Ittefaq|Consumer services|media|Dhaka|1953|P|A|Newspaper
The Daily Star|Consumer services|media|Dhaka|1991|P|A|Newspaper
The Sangbad|Consumer services|media|Dhaka|1951|P|A|Newspaper
Titas Gas|Oil & gas|energy|Dhaka|1964|S|A|Natural gas distributor
Transcom Group|Conglomerates|conglomerate|Dhaka|1985|P|A|Beverage, pharma, newspaper, radio, electronics, foods
Trust Bank Limited|Financials|bank|Dhaka|1999|P|A|Commercial bank
United Airways|Consumer services|aviation|Dhaka|2005|P|D|Private airline, defunct 2016
United Finance|Financials|finance|Dhaka|1989|P|A|Financial services
US-Bangla Airlines|Consumer services|aviation|Dhaka|2013|P|A|Private airline
Uttara Bank Limited|Financials|bank|Dhaka|1965|P|A|Private commercial bank
Walton|Conglomerates|conglomerate|Dhaka|1977|P|A|Automobiles, consumer electronics, household goods, technology hardware, electronic equipment
Western Marine Shipyard|Industrials|engineering|Chattogram|2000|P|A|Shipyard
`;

function slugify(name) {
  return String(name).toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const COMPANIES = RAW.trim().split('\n').map((line) => {
  const [name, industry, sector, hq, founded, ownership, status, focus] =
    line.split('|').map(s => s.trim());
  const g = COMPANY_SECTORS[sector] || COMPANY_SECTORS.services;
  return {
    id: slugify(name),
    name, industry, sector, sectorLabel: g.label, hq,
    founded: Number(founded) || null,
    ownership: ownership === 'S' ? 'State-owned' : 'Private',
    active: status !== 'D',
    focus
  };
});

const BY_ID = new Map(COMPANIES.map(c => [c.id, c]));

/** Company by id/slug (e.g. "grameenphone"), or null. */
export function findCompany(id) {
  return BY_ID.get(String(id || '').trim().toLowerCase()) || null;
}

/** Sector groups with company counts, for filter chips. */
export const COMPANY_SECTOR_LIST = Object.keys(COMPANY_SECTORS).map(id => ({
  id,
  label: COMPANY_SECTORS[id].label,
  count: COMPANIES.filter(c => c.sector === id).length
})).sort((a, b) => b.count - a.count);

/** Sector guidance (roles, skills, summary) for one company. */
export function sectorForCompany(company) {
  return COMPANY_SECTORS[(company && company.sector) || 'services'] || COMPANY_SECTORS.services;
}

/** Templates recommended for a company: curated picks + top-up from its category. */
export function recommendedTemplatesForCompany(company) {
  if (!company) return [];
  const g = sectorForCompany(company);
  const picks = [];
  (g.templates || []).forEach((id) => {
    const t = TEMPLATES.find(x => x.id === id);
    if (t && !picks.some(p => p.id === t.id)) picks.push(t);
  });
  if (picks.length < 6) {
    TEMPLATES
      .filter(t => t.lang !== 'bn' && t.category === g.category && !picks.some(p => p.id === t.id))
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .forEach((t) => { if (picks.length < 6) picks.push(t); });
  }
  return picks;
}

/* ============================================================
   3. SEARCH
   ============================================================ */
export function normalizeText(value) {
  return String(value || '').toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function companySearchText(c) {
  const g = sectorForCompany(c);
  return normalizeText([c.name, c.industry, c.sectorLabel, c.hq, c.focus, g.label, (g.roles || []).join(' ')].join(' '));
}

function scoreCompany(c, q, tokens) {
  const name = normalizeText(c.name);
  const hay = companySearchText(c);
  if (!tokens.every(tok => hay.includes(tok))) return 0;

  let score = 10;
  if (name === q) score += 100;
  else if (name.startsWith(q)) score += 60;
  else if (name.includes(q)) score += 40;
  else if (tokens.some(tok => name.split(' ').some(w => w.startsWith(tok)))) score += 25;
  score += tokens.filter(tok => name.includes(tok)).length * 8;
  if (!c.active) score -= 15; // defunct companies rank lower
  return score;
}

/** Search companies by name, industry, sector, city or focus. */
export function searchCompanies(query, { sector = 'all', limit = 0 } = {}) {
  const q = normalizeText(query);
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  let list = COMPANIES.filter(c => sector === 'all' || c.sector === sector);

  if (!tokens.length) {
    list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
  } else {
    list = list
      .map(c => ({ c, score: scoreCompany(c, q, tokens) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name))
      .map(x => x.c);
  }
  return limit > 0 ? list.slice(0, limit) : list;
}

/* ============================================================
   4. COMPANY-TARGETED CV CONTENT
   Builds a company-ready summary, role title and skills on top of the
   sample CV + saved profile, so the user can start editing right away.
   ============================================================ */
export function applyCompanyToState(state, company, profile = null) {
  if (!state || !company) return state;
  const g = sectorForCompany(company);
  const p = state.personal || (state.personal = {});
  const role = (profile && profile.headline && String(profile.headline).trim()) || g.roles[0];
  p.title = role;

  if (!Array.isArray(state.sections)) state.sections = [];

  const targetLine = `Target: ${role} at ${company.name} — ${company.industry}, ${company.hq}.`;
  const ownBio = profile && profile.bio ? String(profile.bio).trim() : '';
  const summaryText = ownBio ? `${ownBio} ${targetLine}` : `${targetLine} ${g.summary}`;
  let sum = state.sections.find(s => s.type === 'summary');
  if (sum) {
    sum.content = summaryText; sum.visible = true;
  } else {
    state.sections.unshift({ id: 'summary', type: 'summary', title: 'Professional Summary', visible: true, column: 'main', content: summaryText });
  }

  const ownSkills = profile && profile.skills ? String(profile.skills).replace(/\s*,\s*/g, ', ').trim() : '';
  const skillsText = [ownSkills, g.skills].filter(Boolean).join(', ');
  let sk = state.sections.find(s => s.type === 'skills');
  if (sk) {
    sk.content = skillsText; sk.visible = true;
  } else {
    state.sections.push({ id: 'skills', type: 'skills', title: 'Skills', visible: true, column: 'sidebar', content: skillsText });
  }

  state.targetCompany = { id: company.id, name: company.name, role };
  return state;
}
