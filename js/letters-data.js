// js/letters-data.js
// CVNova — Appointment Letters (500) + Application Letters (500).
// 500 appointment letters: 250 English + 250 Bangla. Big-company letterhead
// styles for Bangladesh standard jobs. Each has its own price (৳115–৳235).
// 500 application letters: 250 English + 250 Bangla. Plain black & white,
// simple layout, fixed price ৳20, no admin approval needed.

export const APPLICATION_LETTER_PRICE = 20;
export const LETTER_SERVICE_CHARGE = 5;

/* ============================================================
   BANGLADESH STANDARD JOBS (50 roles)
   ============================================================ */
export const LETTER_ROLES = [
  { id: 'software-engineer', en: 'Software Engineer', bn: 'সফটওয়্যার ইঞ্জিনিয়ার', deptEn: 'Information Technology', deptBn: 'তথ্য ও প্রযুক্তি', salary: 45000 },
  { id: 'it-support', en: 'IT Support Officer', bn: 'আইটি সাপোর্ট অফিসার', deptEn: 'Information Technology', deptBn: 'তথ্য ও প্রযুক্তি', salary: 24000 },
  { id: 'network-engineer', en: 'Network Engineer', bn: 'নেটওয়ার্ক ইঞ্জিনিয়ার', deptEn: 'Information Technology', deptBn: 'তথ্য ও প্রযুক্তি', salary: 38000 },
  { id: 'graphic-designer', en: 'Graphic Designer', bn: 'গ্রাফিক ডিজাইনার', deptEn: 'Creative & Brand', deptBn: 'ক্রিয়েটিভ ও ব্র্যান্ড', salary: 28000 },
  { id: 'digital-marketing', en: 'Digital Marketing Executive', bn: 'ডিজিটাল মার্কেটিং এক্সিকিউটিভ', deptEn: 'Marketing', deptBn: 'মার্কেটিং', salary: 26000 },
  { id: 'sales-executive', en: 'Sales Executive', bn: 'সেলস এক্সিকিউটিভ', deptEn: 'Sales', deptBn: 'বিক্রয়', salary: 22000 },
  { id: 'marketing-executive', en: 'Marketing Executive', bn: 'মার্কেটিং এক্সিকিউটিভ', deptEn: 'Marketing', deptBn: 'মার্কেটিং', salary: 25000 },
  { id: 'medical-rep', en: 'Medical Representative', bn: 'মেডিকেল রিপ্রেজেন্টেটিভ', deptEn: 'Sales', deptBn: 'বিক্রয়', salary: 23000 },
  { id: 'accountant', en: 'Accountant', bn: 'হিসাবরক্ষক', deptEn: 'Accounts', deptBn: 'হিসাব', salary: 28000 },
  { id: 'finance-officer', en: 'Finance Officer', bn: 'ফিন্যান্স অফিসার', deptEn: 'Finance', deptBn: 'ফিন্যান্স', salary: 32000 },
  { id: 'audit-officer', en: 'Audit Officer', bn: 'অডিট অফিসার', deptEn: 'Internal Audit', deptBn: 'ইন্টারনাল অডিট', salary: 30000 },
  { id: 'hr-officer', en: 'HR Officer', bn: 'এইচআর অফিসার', deptEn: 'Human Resources', deptBn: 'মানবসম্পদ', salary: 26000 },
  { id: 'admin-officer', en: 'Admin Officer', bn: 'অ্যাডমিন অফিসার', deptEn: 'Administration', deptBn: 'প্রশাসন', salary: 24000 },
  { id: 'receptionist', en: 'Receptionist', bn: 'রিসেপশনিস্ট', deptEn: 'Front Office', deptBn: 'ফ্রন্ট অফিস', salary: 18000 },
  { id: 'customer-service', en: 'Customer Service Representative', bn: 'কাস্টমার সার্ভিস রিপ্রেজেন্টেটিভ', deptEn: 'Customer Service', deptBn: 'কাস্টমার সার্ভিস', salary: 20000 },
  { id: 'call-center', en: 'Call Center Agent', bn: 'কল সেন্টার এজেন্ট', deptEn: 'Customer Service', deptBn: 'কাস্টমার সার্ভিস', salary: 18000 },
  { id: 'data-entry', en: 'Data Entry Operator', bn: 'ডাটা এন্ট্রি অপারেটর', deptEn: 'Administration', deptBn: 'প্রশাসন', salary: 17000 },
  { id: 'office-assistant', en: 'Office Assistant', bn: 'অফিস অ্যাসিস্ট্যান্ট', deptEn: 'Administration', deptBn: 'প্রশাসন', salary: 16000 },
  { id: 'cashier', en: 'Cashier', bn: 'ক্যাশিয়ার', deptEn: 'Accounts', deptBn: 'হিসাব', salary: 19000 },
  { id: 'store-keeper', en: 'Store Keeper', bn: 'স্টোর কিপার', deptEn: 'Store', deptBn: 'স্টোর', salary: 20000 },
  { id: 'warehouse-manager', en: 'Warehouse Manager', bn: 'ওয়্যারহাউস ম্যানেজার', deptEn: 'Warehouse', deptBn: 'ওয়্যারহাউস', salary: 42000 },
  { id: 'procurement-officer', en: 'Procurement Officer', bn: 'প্রকিউরমেন্ট অফিসার', deptEn: 'Supply Chain', deptBn: 'সাপ্লাই চেইন', salary: 32000 },
  { id: 'logistics-coordinator', en: 'Logistics Coordinator', bn: 'লজিস্টিকস কোঅর্ডিনেটর', deptEn: 'Logistics', deptBn: 'লজিস্টিকস', salary: 27000 },
  { id: 'delivery-rider', en: 'Delivery Rider', bn: 'ডেলিভারি রাইডার', deptEn: 'Logistics', deptBn: 'লজিস্টিকস', salary: 16000 },
  { id: 'driver', en: 'Driver', bn: 'ড্রাইভার', deptEn: 'Transport', deptBn: 'পরিবহন', salary: 17000 },
  { id: 'security-guard', en: 'Security Guard', bn: 'সিকিউরিটি গার্ড', deptEn: 'Security', deptBn: 'নিরাপত্তা', salary: 15000 },
  { id: 'production-supervisor', en: 'Production Supervisor', bn: 'প্রোডাকশন সুপারভাইজার', deptEn: 'Production', deptBn: 'উৎপাদন', salary: 30000 },
  { id: 'quality-inspector', en: 'Quality Inspector', bn: 'কোয়ালিটি ইন্সপেক্টর', deptEn: 'Quality Assurance', deptBn: 'কোয়ালিটি অ্যাসুরেন্স', salary: 22000 },
  { id: 'merchandiser', en: 'Garments Merchandiser', bn: 'গার্মেন্টস মার্চেন্ডাইজার', deptEn: 'Merchandising', deptBn: 'মার্চেন্ডাইজিং', salary: 32000 },
  { id: 'floor-manager', en: 'Floor Manager', bn: 'ফ্লোর ম্যানেজার', deptEn: 'Retail', deptBn: 'রিটেইল', salary: 35000 },
  { id: 'showroom-salesman', en: 'Showroom Salesman', bn: 'শোরুম সেলসম্যান', deptEn: 'Retail', deptBn: 'রিটেইল', salary: 18000 },
  { id: 'civil-engineer', en: 'Civil Engineer', bn: 'সিভিল ইঞ্জিনিয়ার', deptEn: 'Engineering', deptBn: 'ইঞ্জিনিয়ারিং', salary: 45000 },
  { id: 'electrical-engineer', en: 'Electrical Engineer', bn: 'ইলেকট্রিক্যাল ইঞ্জিনিয়ার', deptEn: 'Engineering', deptBn: 'ইঞ্জিনিয়ারিং', salary: 42000 },
  { id: 'mechanical-engineer', en: 'Mechanical Engineer', bn: 'মেকানিক্যাল ইঞ্জিনিয়ার', deptEn: 'Engineering', deptBn: 'ইঞ্জিনিয়ারিং', salary: 42000 },
  { id: 'electrician', en: 'Electrician', bn: 'ইলেকট্রিশিয়ান', deptEn: 'Maintenance', deptBn: 'রক্ষণাবেক্ষণ', salary: 18000 },
  { id: 'plumber', en: 'Plumber', bn: 'প্লাম্বার', deptEn: 'Maintenance', deptBn: 'রক্ষণাবেক্ষণ', salary: 17000 },
  { id: 'welder', en: 'Welder', bn: 'ওয়েল্ডার', deptEn: 'Production', deptBn: 'উৎপাদন', salary: 18000 },
  { id: 'mechanic', en: 'Mechanic', bn: 'মেকানিক', deptEn: 'Maintenance', deptBn: 'রক্ষণাবেক্ষণ', salary: 19000 },
  { id: 'school-teacher', en: 'Secondary School Teacher', bn: 'মাধ্যমিক স্কুল শিক্ষক', deptEn: 'Education', deptBn: 'শিক্ষা', salary: 24000 },
  { id: 'lecturer', en: 'Lecturer', bn: 'প্রভাষক', deptEn: 'Education', deptBn: 'শিক্ষা', salary: 38000 },
  { id: 'nurse', en: 'Nurse', bn: 'নার্স', deptEn: 'Health', deptBn: 'স্বাস্থ্য', salary: 25000 },
  { id: 'pharmacist', en: 'Pharmacist', bn: 'ফার্মাসিস্ট', deptEn: 'Health', deptBn: 'স্বাস্থ্য', salary: 30000 },
  { id: 'lab-technician', en: 'Lab Technician', bn: 'ল্যাব টেকনিশিয়ান', deptEn: 'Health', deptBn: 'স্বাস্থ্য', salary: 22000 },
  { id: 'bank-officer', en: 'Bank Officer', bn: 'ব্যাংক অফিসার', deptEn: 'Banking', deptBn: 'ব্যাংকিং', salary: 40000 },
  { id: 'credit-officer', en: 'Credit Officer', bn: 'ক্রেডিট অফিসার', deptEn: 'Banking', deptBn: 'ব্যাংকিং', salary: 32000 },
  { id: 'insurance-agent', en: 'Insurance Agent', bn: 'ইন্স্যুরেন্স এজেন্ট', deptEn: 'Insurance', deptBn: 'ইন্স্যুরেন্স', salary: 22000 },
  { id: 'field-officer', en: 'Field Officer', bn: 'ফিল্ড অফিসার', deptEn: 'Field Operations', deptBn: 'ফিল্ড অপারেশন্স', salary: 20000 },
  { id: 'microfinance-officer', en: 'Microfinance Officer', bn: 'মাইক্রোফাইন্যান্স অফিসার', deptEn: 'Microfinance', deptBn: 'মাইক্রোফাইন্যান্স', salary: 21000 },
  { id: 'ngo-field-worker', en: 'NGO Field Worker', bn: 'এনজিও ফিল্ড ওয়ার্কার', deptEn: 'Programme', deptBn: 'প্রোগ্রাম', salary: 19000 },
  { id: 'real-estate-agent', en: 'Real Estate Agent', bn: 'রিয়েল এস্টেট এজেন্ট', deptEn: 'Sales', deptBn: 'বিক্রয়', salary: 23000 }
];

/* ============================================================
   BIG-COMPANY SAMPLE LETTERHEADS (editable in the builder)
   ============================================================ */
const COMPANIES = {
  en: [
    { name: 'Bengal Horizon Group', mark: 'BH', address: 'Corporate Tower, 45 Gulshan Avenue, Dhaka 1212, Bangladesh', phone: '+880 2 5566 7788', email: 'hr@bengalhorizon.com', website: 'www.bengalhorizon.com' },
    { name: 'Delta Star Corporation', mark: 'DS', address: 'Delta Tower, 12 Kawran Bazar, Dhaka 1215, Bangladesh', phone: '+880 2 4488 9900', email: 'careers@deltastar.com.bd', website: 'www.deltastar.com.bd' },
    { name: 'Meghna Global Industries', mark: 'MG', address: 'Meghna House, 78 Motijheel C/A, Dhaka 1000, Bangladesh', phone: '+880 2 4711 2233', email: 'hr@meghnaglobal.com', website: 'www.meghnaglobal.com' },
    { name: 'Padma Prime Holdings', mark: 'PP', address: 'Padma Centre, 33 Banglamotor, Dhaka 1000, Bangladesh', phone: '+880 2 5861 4455', email: 'people@padmaprime.com', website: 'www.padmaprime.com' },
    { name: 'Jamuna United Ltd.', mark: 'JU', address: 'Jamuna Tower, 101 Uttara Sector 7, Dhaka 1230, Bangladesh', phone: '+880 2 4890 1122', email: 'hr@jamunaunited.com', website: 'www.jamunaunited.com' },
    { name: 'Karnaphuli Logistics Ltd.', mark: 'KL', address: 'Karnaphuli House, 24 Agrabad C/A, Chattogram 4100, Bangladesh', phone: '+880 31 2550 889', email: 'hr@karnaphulilogistics.com', website: 'www.karnaphulilogistics.com' },
    { name: 'Surma Advanced Manufacturing', mark: 'SA', address: 'Surma Industrial Park, Sylhet 3100, Bangladesh', phone: '+880 821 710 445', email: 'hr@surmamanufacturing.com', website: 'www.surmamanufacturing.com' },
    { name: 'Teesta Power & Infra', mark: 'TP', address: 'Teesta Tower, 15 Kemal Ataturk Avenue, Banani, Dhaka 1213, Bangladesh', phone: '+880 2 5560 3322', email: 'hr@teestapower.com', website: 'www.teestapower.com' },
    { name: 'Rupsha Enterprise Group', mark: 'RE', address: 'Rupsha Centre, 9 Khan Jahan Ali Road, Khulna 9100, Bangladesh', phone: '+880 41 720 330', email: 'careers@rupshaenterprise.com', website: 'www.rupshaenterprise.com' },
    { name: 'Bay Group of Industries', mark: 'BG', address: 'Bay Tower, 55 Shahid Tajuddin Ahmed Sarani, Dhaka 1208, Bangladesh', phone: '+880 2 4100 5566', email: 'hr@baygroup.com.bd', website: 'www.baygroup.com.bd' }
  ],
  bn: [
    { name: 'বেঙ্গল হরাইজন গ্রুপ', mark: 'বিএইচ', address: 'কর্পোরেট টাওয়ার, ৪৫ গুলশান এভিনিউ, ঢাকা ১২১২, বাংলাদেশ', phone: '+৮৮০ ২ ৫৫৬৬ ৭৭৮৮', email: 'hr@bengalhorizon.com', website: 'www.bengalhorizon.com' },
    { name: 'ডেল্টা স্টার কর্পোরেশন', mark: 'ডিএস', address: 'ডেল্টা টাওয়ার, ১২ কাওরান বাজার, ঢাকা ১২১৫, বাংলাদেশ', phone: '+৮৮০ ২ ৪৪৮৮ ৯৯০০', email: 'careers@deltastar.com.bd', website: 'www.deltastar.com.bd' },
    { name: 'মেঘনা গ্লোবাল ইন্ডাস্ট্রিজ', mark: 'এমজি', address: 'মেঘনা হাউস, ৭৮ মতিঝিল বাণিজ্যিক এলাকা, ঢাকা ১০০০, বাংলাদেশ', phone: '+৮৮০ ২ ৪৭১১ ২২৩৩', email: 'hr@meghnaglobal.com', website: 'www.meghnaglobal.com' },
    { name: 'পদ্মা প্রাইম হোল্ডিংস', mark: 'পিপি', address: 'পদ্মা সেন্টার, ৩৩ বাংলামোটর, ঢাকা ১০০০, বাংলাদেশ', phone: '+৮৮০ ২ ৫৮৬১ ৪৪৫৫', email: 'people@padmaprime.com', website: 'www.padmaprime.com' },
    { name: 'যমুনা ইউনাইটেড লিমিটেড', mark: 'জেইউ', address: 'যমুনা টাওয়ার, ১০১ উত্তরা সেক্টর ৭, ঢাকা ১২৩০, বাংলাদেশ', phone: '+৮৮০ ২ ৪৮৯০ ১১২২', email: 'hr@jamunaunited.com', website: 'www.jamunaunited.com' },
    { name: 'কর্ণফুলী লজিস্টিকস লিমিটেড', mark: 'কেএল', address: 'কর্ণফুলী হাউস, ২৪ আগ্রাবাদ বাণিজ্যিক এলাকা, চট্টগ্রাম ৪১০০, বাংলাদেশ', phone: '+৮৮০ ৩১ ২৫৫০ ৮৮৯', email: 'hr@karnaphulilogistics.com', website: 'www.karnaphulilogistics.com' },
    { name: 'সুরমা অ্যাডভান্সড ম্যানুফ্যাকচারিং', mark: 'এসএ', address: 'সুরমা ইন্ডাস্ট্রিয়াল পার্ক, সিলেট ৩১০০, বাংলাদেশ', phone: '+৮৮০ ৮২১ ৭১০ ৪৪৫', email: 'hr@surmamanufacturing.com', website: 'www.surmamanufacturing.com' },
    { name: 'তিস্তা পাওয়ার অ্যান্ড ইনফ্রা', mark: 'টিপি', address: 'তিস্তা টাওয়ার, ১৫ কেমাল আতাতুর্ক এভিনিউ, বনানী, ঢাকা ১২১৩, বাংলাদেশ', phone: '+৮৮০ ২ ৫৫৬০ ৩৩২২', email: 'hr@teestapower.com', website: 'www.teestapower.com' },
    { name: 'রূপসা এন্টারপ্রাইজ গ্রুপ', mark: 'আরই', address: 'রূপসা সেন্টার, ৯ খান জাহান আলী রোড, খুলনা ৯১০০, বাংলাদেশ', phone: '+৮৮০ ৪১ ৭২০ ৩৩০', email: 'careers@rupshaenterprise.com', website: 'www.rupshaenterprise.com' },
    { name: 'বঙ্গোপসাগর ইন্ডাস্ট্রিজ', mark: 'বিজি', address: 'বে টাওয়ার, ৫৫ শহীদ তাজউদ্দীন আহমেদ সরণি, ঢাকা ১২০৮, বাংলাদেশ', phone: '+৮৮০ ২ ৪১০০ ৫৫৬৬', email: 'hr@baygroup.com.bd', website: 'www.baygroup.com.bd' }
  ]
};

const PEOPLE = {
  en: [
    { name: 'Md. Rakib Hasan', address: 'House 24, Road 6, Dhanmondi, Dhaka 1209, Bangladesh' },
    { name: 'Sadia Afrin', address: 'Flat 5B, Road 12, Banani, Dhaka 1213, Bangladesh' },
    { name: 'Tanvir Ahmed', address: 'House 18, Road 3, Uttara Sector 10, Dhaka 1230, Bangladesh' },
    { name: 'Nusrat Jahan', address: 'House 7, Lane 2, Halishahar, Chattogram 4216, Bangladesh' },
    { name: 'Mehedi Hasan', address: 'House 42, Road 8, Mohammadpur, Dhaka 1207, Bangladesh' },
    { name: 'Farhana Akter', address: 'House 11, Road 5, Mirpur DOHS, Dhaka 1216, Bangladesh' },
    { name: 'Arif Chowdhury', address: 'House 30, Road 1, Khulshi, Chattogram 4225, Bangladesh' },
    { name: 'Sumaiya Islam', address: 'House 9, Road 14, Bashundhara R/A, Dhaka 1229, Bangladesh' },
    { name: 'Imran Hossain', address: 'House 16, Road 4, Sonadanga, Khulna 9100, Bangladesh' },
    { name: 'Jannatul Ferdous', address: 'House 21, Road 7, Uttara Sector 4, Dhaka 1230, Bangladesh' }
  ],
  bn: [
    { name: 'মোঃ রাকিব হাসান', address: 'বাড়ি ২৪, রোড ৬, ধানমন্ডি, ঢাকা ১২০৯, বাংলাদেশ' },
    { name: 'সাদিয়া আফরিন', address: 'ফ্ল্যাট ৫বি, রোড ১২, বনানী, ঢাকা ১২১৩, বাংলাদেশ' },
    { name: 'তানভীর আহমেদ', address: 'বাড়ি ১৮, রোড ৩, উত্তরা সেক্টর ১০, ঢাকা ১২৩০, বাংলাদেশ' },
    { name: 'নুসরাত জাহান', address: 'বাড়ি ৭, লেন ২, হালিশহর, চট্টগ্রাম ৪২১৬, বাংলাদেশ' },
    { name: 'মেহেদী হাসান', address: 'বাড়ি ৪২, রোড ৮, মোহাম্মদপুর, ঢাকা ১২০৭, বাংলাদেশ' },
    { name: 'ফারহানা আক্তার', address: 'বাড়ি ১১, রোড ৫, মিরপুর ডিওএইচএস, ঢাকা ১২১৬, বাংলাদেশ' },
    { name: 'আরিফ চৌধুরী', address: 'বাড়ি ৩০, রোড ১, খুলশী, চট্টগ্রাম ৪২২৫, বাংলাদেশ' },
    { name: 'সুমাইয়া ইসলাম', address: 'বাড়ি ৯, রোড ১৪, বসুন্ধরা আবাসিক এলাকা, ঢাকা ১২২৯, বাংলাদেশ' },
    { name: 'ইমরান হোসেন', address: 'বাড়ি ১৬, রোড ৪, সোনাডাঙ্গা, খুলনা ৯১০০, বাংলাদেশ' },
    { name: 'জান্নাতুল ফেরদৌস', address: 'বাড়ি ২১, রোড ৭, উত্তরা সেক্টর ৪, ঢাকা ১২৩০, বাংলাদেশ' }
  ]
};

const SIGNATORIES = {
  en: [
    { name: 'Farzana Rahman', title: 'Head of Human Resources' },
    { name: 'Kamrul Islam', title: 'Deputy General Manager (HR & Admin)' },
    { name: 'Shahriar Kabir', title: 'Senior Manager, Human Resources' },
    { name: 'Nazmul Huda', title: 'Manager, HR & Administration' }
  ],
  bn: [
    { name: 'ফারজানা রহমান', title: 'প্রধান, মানবসম্পদ বিভাগ' },
    { name: 'কামরুল ইসলাম', title: 'ডেপুটি জেনারেল ম্যানেজার (এইচআর ও অ্যাডমিন)' },
    { name: 'শাহরিয়ার কবির', title: 'সিনিয়র ম্যানেজার, মানবসম্পদ' },
    { name: 'নাজমুল হুদা', title: 'ম্যানেজার, এইচআর ও প্রশাসন' }
  ]
};

/* ============================================================
   APPOINTMENT LETTER STYLES (big corporate letterheads)
   ============================================================ */
const APPOINTMENT_STYLES = [
  { id: 'navy-band',      en: 'Navy Crest',        bn: 'নেভি ক্রেস্ট',        layout: 'band',      accent: '#0f2a4a', font: "'Inter', Arial, sans-serif",           price: 149 },
  { id: 'royal-classic',  en: 'Royal Classic',     bn: 'রয়্যাল ক্লাসিক',      layout: 'classic',   accent: '#1d4ed8', font: "'Playfair Display', Georgia, serif",    price: 169 },
  { id: 'emerald-split',  en: 'Emerald Executive', bn: 'এমেরাল্ড এক্সিকিউটিভ', layout: 'split',     accent: '#0f5132', font: "'Source Sans 3', Arial, sans-serif",    price: 139 },
  { id: 'burgundy-box',   en: 'Burgundy Formal',   bn: 'বারগান্ডি ফরমাল',     layout: 'boxed',     accent: '#7f1d1d', font: "'Merriweather', Georgia, serif",        price: 189 },
  { id: 'charcoal-bar',   en: 'Charcoal Prestige', bn: 'চারকোল প্রেস্টিজ',     layout: 'leftbar',   accent: '#1f2937', font: "'Plus Jakarta Sans', Arial, sans-serif", price: 159 },
  { id: 'teal-crest',     en: 'Teal Crest',        bn: 'টিল ক্রেস্ট',          layout: 'crest',     accent: '#0f4c5c', font: "'Lora', Georgia, serif",                price: 179 },
  { id: 'indigo-modern',  en: 'Indigo Corporate',  bn: 'ইন্ডিগো কর্পোরেট',    layout: 'modern',    accent: '#312e81', font: "'Poppins', Arial, sans-serif",          price: 129 },
  { id: 'gold-executive', en: 'Gold Executive',    bn: 'গোল্ড এক্সিকিউটিভ',   layout: 'executive', accent: '#8a6d1f', font: "'Libre Baskerville', Georgia, serif",   price: 219 },
  { id: 'maroon-monogram',en: 'Maroon Monogram',   bn: 'মেরুন মোনোগ্রাম',     layout: 'monogram',  accent: '#6b1d2b', font: "'Cormorant Garamond', Georgia, serif",  price: 199 },
  { id: 'slate-minimal',  en: 'Slate Signature',   bn: 'স্লেট সিগনেচার',       layout: 'minimal',   accent: '#334155', font: "'Manrope', Arial, sans-serif",          price: 119 }
];

/* ============================================================
   APPLICATION LETTER STYLES (plain black & white, no color)
   ============================================================ */
const APPLICATION_STYLES = [
  { id: 'plain-formal',  en: 'Classic Formal',   bn: 'ক্লাসিক ফরমাল',   font: "'Lora', Georgia, serif",          heading: 'bold',      spacing: 1.6 },
  { id: 'plain-simple',  en: 'Simple Straight',  bn: 'সিম্পল স্ট্রেইট',  font: "'Inter', Arial, sans-serif",      heading: 'semibold',  spacing: 1.55 },
  { id: 'plain-standard',en: 'BD Standard',      bn: 'বিডি স্ট্যান্ডার্ড',font: "'Merriweather', Georgia, serif",  heading: 'underline', spacing: 1.65 },
  { id: 'plain-clean',   en: 'Clean Simple',     bn: 'ক্লিন সিম্পল',    font: "'Source Sans 3', Arial, sans-serif", heading: 'bold',   spacing: 1.5 },
  { id: 'plain-compact', en: 'Compact One Page', bn: 'কম্প্যাক্ট ওয়ান পেজ', font: "'Inter', Arial, sans-serif",  heading: 'plain',     spacing: 1.45 }
];

/* ============================================================
   BUILD THE 1,000 TEMPLATES
   ============================================================ */
function buildAppointmentTemplates() {
  const out = [];
  let n = 0;
  for (const lang of ['en', 'bn']) {
    for (let s = 0; s < APPOINTMENT_STYLES.length; s++) {
      const st = APPOINTMENT_STYLES[s];
      const roleSlice = ROLES_SLICE(s);
      for (const role of roleSlice) {
        n += 1;
        const id = 'ap-' + String(n).padStart(3, '0');
        // Every style has 25 roles; both halves of the 50 BD jobs are covered.
        const price = Math.max(99, Math.min(299, Math.round((st.price + ((n % 3) * 10)) / 5) * 5 - 5));
        const roleName = lang === 'bn' ? role.bn : role.en;
        const styleName = st[lang];
        out.push({
          id,
          kind: 'appointment',
          name: lang === 'bn' ? `${styleName} — ${roleName}` : `${styleName} — ${roleName}`,
          category: 'appointment',
          categoryLabel: 'Appointment Letter',
          lang,
          langLabel: lang === 'bn' ? 'বাংলা' : 'English',
          roleId: role.id,
          roleEn: role.en,
          roleBn: role.bn,
          dept: lang === 'bn' ? role.deptBn : role.deptEn,
          styleId: st.id,
          styleName,
          layout: st.layout,
          accent: st.accent,
          font: st.font,
          price,
          tags: ['appointment', 'letter', 'corporate', role.id, role.en.toLowerCase(), role.deptEn.toLowerCase(), st.layout, lang === 'bn' ? 'bangla' : 'english'],
          description: lang === 'bn'
            ? `${role.bn} পদের জন্য বড় কোম্পানির ফরম্যাটে নিয়োগপত্র (অ্যাপয়েন্টমেন্ট লেটার)।`
            : `Big-company appointment letter for ${role.en} with corporate letterhead and full terms.`
        });
      }
    }
  }
  return out;
}

// 25 roles per style, alternating the first and last 25 of the 50 roles.
function ROLES_SLICE(styleIndex) {
  const first = styleIndex % 2 === 0 ? LETTER_ROLES.slice(0, 25) : LETTER_ROLES.slice(25);
  return first;
}

function buildApplicationTemplates() {
  const out = [];
  let n = 0;
  for (const lang of ['en', 'bn']) {
    for (const st of APPLICATION_STYLES) {
      for (const role of LETTER_ROLES) {
        n += 1;
        const id = 'al-' + String(n).padStart(3, '0');
        const roleName = lang === 'bn' ? role.bn : role.en;
        const styleName = st[lang];
        out.push({
          id,
          kind: 'application',
          name: `${styleName} — ${roleName}`,
          category: 'application',
          categoryLabel: 'Application Letter',
          lang,
          langLabel: lang === 'bn' ? 'বাংলা' : 'English',
          roleId: role.id,
          roleEn: role.en,
          roleBn: role.bn,
          dept: lang === 'bn' ? role.deptBn : role.deptEn,
          styleId: st.id,
          styleName,
          layout: 'plain',
          heading: st.heading,
          spacing: st.spacing,
          accent: '',
          font: lang === 'bn' && /Georgia|serif/.test(st.font)
            ? "'Tiro Bangla', 'Lora', serif"
            : lang === 'bn'
              ? "'Hind Siliguri', 'Inter', sans-serif"
              : st.font,
          price: APPLICATION_LETTER_PRICE,
          tags: ['application', 'letter', 'job', role.id, role.en.toLowerCase(), role.deptEn.toLowerCase(), lang === 'bn' ? 'bangla' : 'english', 'plain'],
          description: lang === 'bn'
            ? `${role.bn} পদের জন্য সহজ, সাদা-কালো (রঙ ছাড়া) আবেদনপত্র।`
            : `Plain black & white application letter for ${role.en}. Simple and job-ready.`
        });
      }
    }
  }
  return out;
}

export const APPOINTMENT_TEMPLATES = buildAppointmentTemplates();
export const APPLICATION_TEMPLATES = buildApplicationTemplates();
export const LETTER_TEMPLATES = [...APPOINTMENT_TEMPLATES, ...APPLICATION_TEMPLATES];

const BY_ID = new Map(LETTER_TEMPLATES.map(t => [t.id, t]));
export function getLetterTemplate(id) {
  return BY_ID.get(String(id || '')) || null;
}

/** Price shown on cards: appointment = template price + service; application = flat ৳20. */
export function letterPriceInfo(t) {
  if (!t) return { price: 0, service: 0, total: 0 };
  if (t.kind === 'application') return { price: APPLICATION_LETTER_PRICE, service: 0, total: APPLICATION_LETTER_PRICE };
  const price = Number(t.price) || 99;
  return { price, service: LETTER_SERVICE_CHARGE, total: price + LETTER_SERVICE_CHARGE };
}

export function letterTaka(n) {
  return '৳' + Math.max(0, Math.round(Number(n) || 0));
}

/* ============================================================
   SAMPLE DATA (Bangladesh standard jobs, English + Bangla)
   ============================================================ */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const bnNum = (v) => String(v).replace(/\d/g, d => BN_DIGITS[+d]);
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

function fmtDate(date, lang) {
  const d = date.getDate(), m = date.getMonth(), y = date.getFullYear();
  if (lang === 'bn') return `${bnNum(d)} ${BN_MONTHS[m]} ${bnNum(y)}`;
  return `${d} ${EN_MONTHS[m]} ${y}`;
}

function addDays(base, days) {
  const d = new Date(base.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

export const LETTER_LABELS = {
  en: {
    ref: 'Ref', date: 'Date', to: 'To', subject: 'Subject', dear: 'Dear',
    appointmentSubject: (role) => `Appointment Letter for the Post of ${role}`,
    applicationSubject: (role) => `Application for the post of ${role}`,
    applicationHeading: 'APPLICATION',
    termsIntro: 'Your appointment is subject to the following terms and conditions:',
    yours: 'Yours sincerely,', faithful: 'Yours faithfully,',
    ackTitle: 'Acknowledgment by Employee',
    ackText: 'I accept the appointment on the terms and conditions stated above.',
    signature: 'Signature', copy: 'Copy to:',
    enclosure: 'Enclosure:'
  },
  bn: {
    ref: 'স্মারক নং', date: 'তারিখ', to: 'প্রতি', subject: 'বিষয়', dear: 'প্রিয়',
    appointmentSubject: (role) => `${role} পদে নিয়োগপত্র`,
    applicationSubject: (role) => `${role} পদে আবেদন`,
    applicationHeading: 'আবেদনপত্র',
    termsIntro: 'আপনার নিয়োগ নিম্নলিখিত শর্ত ও নিয়মাবলীর অধীনে অনুমোদিত হলো:',
    yours: 'বিনীত নিবেদক,', faithful: 'নিবেদক,',
    ackTitle: 'কর্মচারীর স্বীকৃতি',
    ackText: 'আমি উপরোক্ত শর্তাবলীতে নিয়োগ গ্রহণ করলাম।',
    signature: 'স্বাক্ষর', copy: 'অনুলিপি:',
    enclosure: 'সংযুক্তি:'
  }
};

export const LETTER_TERMS_LABELS = {
  en: {
    position: 'Position', department: 'Department', joining: 'Joining Date', location: 'Work Location',
    salary: 'Salary & Allowances', probation: 'Probation Period', hours: 'Working Hours', leave: 'Leave Entitlement'
  },
  bn: {
    position: 'পদবি', department: 'বিভাগ', joining: 'যোগদানের তারিখ', location: 'কর্মস্থল',
    salary: 'বেতন ও ভাতাদি', probation: 'পরীক্ষাকাল', hours: 'কর্মঘণ্টা', leave: 'ছুটির সুবিধা'
  }
};

/** Sample letter content for a template (edit it in the builder). */
export function letterSampleFor(t, today = new Date()) {
  if (!t) return {};
  const lang = t.lang === 'bn' ? 'bn' : 'en';
  const bn = lang === 'bn';
  const role = LETTER_ROLES.find(r => r.id === t.roleId) || LETTER_ROLES[0];
  const roleName = bn ? role.bn : role.en;
  const dept = bn ? role.deptBn : role.deptEn;
  const company = COMPANIES[lang][(role.salary + (t.name || '').length) % COMPANIES[lang].length];
  const person = PEOPLE[lang][(_styleIndex(t) + LETTER_ROLES.indexOf(role)) % PEOPLE[lang].length];
  const signer = SIGNATORIES[lang][_styleIndex(t) % SIGNATORIES[lang].length];
  const date = today instanceof Date ? today : new Date();
  const dateText = fmtDate(date, lang);
  const joiningText = fmtDate(addDays(date, 14), lang);
  const salaryTxt = bn
    ? `${bnNum(role.salary.toLocaleString('en-IN'))} টাকা (মাসিক) ও কোম্পানির নীতিমালা অনুযায়ী ভাতাদি`
    : `BDT ${role.salary.toLocaleString('en-US')} per month plus allowances as per company policy`;

  if (t.kind === 'application') {
    const applicant = PEOPLE[lang][LETTER_ROLES.indexOf(role) % PEOPLE[lang].length];
    const recipient = company;
    const body = bn
      ? `আপনার প্রতিষ্ঠানের ${roleName} পদে নিয়োগের জন্য আমি আগ্রহসহ আবেদন করছি। আমি আমার শিক্ষাজীবন সফলভাবে সম্পন্ন করেছি এবং এই পদের জন্য প্রয়োজনীয় অভিজ্ঞতা ও দক্ষতা অর্জন করেছি।\n\nআমি সৎ, পরিশ্রমী ও দায়িত্বশীল। দলগত কাজে ও চাপের মধ্যে কাজ করার সামর্থ্য আমার আছে। আমি বিশ্বাস করি, আমার জ্ঞান ও পরিশ্রম আপনার প্রতিষ্ঠানের উন্নয়নে সহায়ক হবে।\n\nআমাকে একজন যোগ্য প্রার্থী হিসেবে বিবেচনা করে একটি সাক্ষাৎকারের সুযোগ দিলে আমি কৃতজ্ঞ থাকব। আপনার মূল্যবান সময় ও বিবেচনার জন্য ধন্যবাদ।`
      : `I am writing to apply for the post of ${roleName} at ${recipient.name}. I have completed my education and gained the practical skills and experience required for this position.\n\nI am honest, hardworking and able to work with a team under pressure. I am confident that my skills and dedication will help your organisation grow.\n\nI would be grateful for the opportunity to attend an interview at your convenience. Thank you for your kind consideration and time.`;
    return {
      date: dateText,
      applicantName: applicant.name,
      applicantAddress: applicant.address,
      applicantPhone: '+880 1712-345678',
      applicantEmail: 'yourname@example.com',
      recipientTitle: bn ? 'প্রতি, মানবসম্পদ বিভাগ' : 'The Head of Human Resources',
      recipientCompany: recipient.name,
      recipientAddress: recipient.address,
      subject: LETTER_LABELS[lang].applicationSubject(roleName),
      salutation: bn ? 'জনাব / জনাবা,' : 'Dear Sir/Madam,',
      body,
      closing: LETTER_LABELS[lang].faithful,
      signatureName: applicant.name,
      enclosure: bn ? 'শিক্ষাগত সনদপত্র, জাতীয় পরিচয়পত্র ও ছবির সত্যায়িত কপি।' : 'Attested copies of academic certificates, National ID and photographs.'
    };
  }

  // Appointment letter (big-company style)
  const refNo = `${company.mark}/${bn ? 'এইচআর' : 'HR'}/AL-${bn ? bnNum(date.getFullYear()) : date.getFullYear()}/${bn ? bnNum(1042 + _styleIndex(t)) : (1042 + _styleIndex(t))}`;
  const workLocation = bn ? 'প্রধান কার্যালয়, ঢাকা' : 'Head Office, Dhaka';
  const probation = bn ? '৬ (ছয়) মাস' : '6 (six) months';
  const workingHours = bn ? 'সকাল ৯:০০টা থেকে সন্ধ্যা ৬:০০টা, রবিবার থেকে বৃহস্পতিবার' : '9:00 AM to 6:00 PM, Sunday to Thursday';
  const leavePolicy = bn
    ? 'বছরে ২০ দিন বার্ষিক ছুটি, ১৪ দিন অসুস্থতার ছুটি ও ১০ দিন নৈমিত্তিক ছুটি'
    : '20 days annual leave, 14 days sick leave and 10 days casual leave per year';
  const terms = bn
    ? [
      `যোগদানের তারিখ থেকে আপনি ${probation} পরীক্ষাকালে থাকবেন। সন্তোষজনক পারফরম্যান্স মূল্যায়নের পর আপনার চাকরি স্থায়ী করা হবে।`,
      `আপনার মাসিক বেতন ও ভাতাদি হবে ${salaryTxt}। প্রতিটি মাসের ৫ম কর্মদিবসের মধ্যে ব্যাংক একাউন্টে বেতন পরিশোধ করা হবে।`,
      `আপনি ${workingHours} পর্যন্ত কর্মরত থাকবেন। কোম্পানির প্রয়োজনে অতিরিক্ত সময় কাজ করতে হতে পারে।`,
      `কোম্পানির নীতিমালা অনুযায়ী আপনি ${leavePolicy}-র সুবিধা পাবেন।`,
      `কোম্পানির সকল গোপনীয় তথ্য কঠোরভাবে সংরক্ষণ করতে হবে এবং লিখিত অনুমতি ছাড়া অন্য কোনো চাকরি বা ব্যবসায় জড়িত হওয়া যাবে না।`,
      `প্রতি ছয় মাস পর পর আপনার কর্মদক্ষতা মূল্যায়ন করা হবে। বেতন বৃদ্ধি ও পদোন্নতি আপনার পারফরম্যান্স ও কোম্পানির নীতির উপর নির্ভর করবে।`,
      `উভয় পক্ষ ৩০ (ত্রিশ) দিনের লিখিত নোটিশ দিয়ে অথবা নোটিশের সমপরিমাণ বেতন প্রদান করে এই নিয়োগ বাতিল করতে পারবে।`,
      `যোগদানের দিন শিক্ষাগত সনদপত্র, জাতীয় পরিচয়পত্র, পাসপোর্ট সাইজের ছবি ও পূর্ব অভিজ্ঞতার সনদের সত্যায়িত কপি জমা দিতে হবে।`
    ]
    : [
      `You will be on probation for ${probation} from your date of joining. Your service may be confirmed after a satisfactory performance review.`,
      `Your monthly salary and allowances will be ${salaryTxt}. Salary will be paid through bank transfer by the 5th working day of each month.`,
      `You will work from ${workingHours}. You may be asked to work extra hours when required by the company.`,
      `You are entitled to ${leavePolicy}, as per the company leave policy.`,
      `You must keep all company information strictly confidential and must not engage in any other employment or business without written permission.`,
      `Your performance will be reviewed every six months. Increment and promotion depend on your performance and company policy.`,
      `Either party may terminate this appointment by giving 30 (thirty) days\' written notice or salary in lieu of notice.`,
      `You must submit attested copies of your academic certificates, National ID card, passport-size photographs and previous experience certificates on the joining date.`
    ];

  const openingText = bn
    ? `${company.name}-এর ${dept} বিভাগে ${roleName} পদে আপনাকে নিয়োগ দেওয়া হচ্ছে। ${joiningText} তারিখ থেকে আপনার নিয়োগ কার্যকর হবে, নিম্নলিখিত শর্ত ও নিয়মাবলীর অধীনে।`
    : `We are pleased to appoint you as ${roleName} in the ${dept} department of ${company.name}. Your appointment will take effect from ${joiningText}, subject to the terms and conditions stated below.`;
  const closingText = bn
    ? `এই নিয়োগপত্রের নকল কপিতে স্বাক্ষর করে সাত (৭) দিনের মধ্যে ফেরত পাঠানোর অনুরোধ করা হলো। ${company.name}-এর সাথে আপনার কর্মজীবন সফল হোক।`
    : `Please sign and return the duplicate copy of this letter within seven (7) days as a token of your acceptance. We wish you a successful career with ${company.name}.`;

  return {
    companyName: company.name,
    companyAddress: company.address,
    companyPhone: company.phone,
    companyEmail: company.email,
    companyWebsite: company.website,
    logoMark: company.mark,
    refNo,
    date: dateText,
    employeeName: person.name,
    employeeAddress: person.address,
    designation: roleName,
    department: dept,
    joiningDate: joiningText,
    workLocation,
    salary: salaryTxt,
    probation,
    workingHours,
    leavePolicy,
    openingText,
    terms: terms.join('\n'),
    closingText,
    signatoryName: signer.name,
    signatoryTitle: signer.title,
    copyTo: bn ? 'ব্যক্তিগত ফাইল, পে-রোল বিভাগ' : 'Personal File, Payroll Section'
  };
}

function _styleIndex(t) {
  const i = LETTER_TEMPLATES.indexOf(t);
  return i < 0 ? 0 : i;
}
