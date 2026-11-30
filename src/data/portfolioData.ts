export type PageRoute = 'home' | 'services' | 'projects' | 'skills' | 'contact' | 'admin';

export interface ProjectItem {
  id: string;
  title: string;
  category: 'ecommerce' | 'saas' | 'corporate';
  categoryLabel: string;
  categoryColor: 'secondary' | 'tertiary' | 'primary';
  description: string;
  fullSummary: string;
  image: string;
  alt: string;
  tags: string[];
  client: string;
  duration: string;
  metrics: { label: string; value: string }[];
  features: string[];
  liveUrlLabel: string;
  inquiryTypeValue: string;
}

export interface InquirySubmission {
  id: string;
  name: string;
  contact: string;
  projectType: string;
  budget?: string;
  timeline?: string;
  details: string;
  submittedAt: string;
}

export const BRAND_ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrB2pthsxclwY9_7uuocCpsd1DiPPDGvHkfwsIiYav0MxkfypTorh0Mf241MiMtTkFWQ_oYeaQhohyvEMjC3g6xbqnG4uvRhEwsxZOFUoPDZxRwcOOkglhabFKo7KEfAYb2N3pEcQC72Of7YubTjoEDtVXdW_DQTrjtQpzKlNk1zpHeGsH3zxPCBuYpmMYjVJCMM4YkElHNMn06tePlXVX6UIvg6QnqBeJk7q_a7_sv5zQ',
  profilePhoto: '/assets/aistudio/ChatGPT_Image_Oct_16__2026__08_47_02_PM_db6adfc7.png',
  serviceEcommercePreview:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJgvdCP0iWnBCKwchqZ5HspCODeb-CFOCO6DHiQrgt2dQq1vl_vp544Y8xj9WuYyBVEXkHkiAEgXYABvFlLgDoJWHjH4vaMWc54C3vtm2eratTrjKOHQZCGGMBhhblCOgWAvDDLNGFg21-hj-CvjrAEKwV5se70ong8GNmLyycCoIgEcE7sJs4MWpglWc4NbDpxIp9Sehk5DQzu4XPq1sOoR5BuYGMmzKnebsYJPh',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'bazarlife',
    title: 'বাজারলাইফ অনলাইন শপিং',
    category: 'ecommerce',
    categoryLabel: 'ই-কমার্স প্ল্যাটফর্ম',
    categoryColor: 'secondary',
    description:
      'স্বয়ংক্রিয় পেমেন্ট, কাস্টমার প্রোফাইল এবং ইনভেন্টরি ম্যানেজমেন্ট সংবলিত একটি পূর্ণাঙ্গ ই-কমার্স শপ।',
    fullSummary:
      'বাংলাদেশের অন্যতম দ্রুতগতির মাল্টি-ভেন্ডর ই-কমার্স শপিং প্ল্যাটফর্ম। বিকাশ, নগদ ও কার্ড পেমেন্ট গেটওয়ে সরাসরি ইন্টিগ্রেট করা হয়েছে, সাথে রিয়েল-টাইম অর্ডার ট্র্যাকিং ও অটো-ইনভয়েসিং সুবিধা রয়েছে।',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCDvqV4T3LGrEvApTe_9iOs9Sp_RHPGH2XpNXW1FKphnLz_znj6qT_POCnZdrCMxndyKwnWfpX88zdW8PT7-5sVCPmRk07kBmTMn65c2Ir4H35NNFzDc-PQUFAkfiLIauIW4geuxWo3h_zCUzEv7dMxIxnR7In3ykUNGI-X-0VLosanQxMlh19KmRZNyqQNYZZngXx86eskW-vLQxuR1VjE0wFpT-T0OsXcvZ3tW6He',
    alt: 'Modern dark-mode Bangladeshi e-commerce website interface on laptop mockup, showing elegant clothing and electronics catalog, sleek bKash and Nagad payment options',
    tags: ['Next.js', 'Tailwind', 'bKash PGW'],
    client: 'বাজারলাইফ লিমিটেড (ঢাকা)',
    duration: '৪ সপ্তাহ',
    metrics: [
      { label: 'চেকআউট কনভার্সন', value: '+৬২%' },
      { label: 'পেজ লোড টাইম', value: '০.৮ সেকেন্ড' },
      { label: 'দৈনিক অর্ডার ক্যাপাসিটি', value: '৫,০০০+' },
    ],
    features: [
      'বিকাশ, নগদ ও SSLCommerz টোকেনাইজড পেমেন্ট গেটওয়ে',
      'রিয়েল-টাইম স্টক সিঙ্ক ও ওয়্যারহাউস অ্যালার্ট',
      'কাস্টমার অর্ডার ট্র্যাকিং ও অটোমেটেড পিডিএফ ইনভয়েস',
      'এসইও ফ্রেন্ডলি সার্ভার-সাইড রেন্ডারড প্রোডাক্ট পেজ',
    ],
    liveUrlLabel: 'bazarlife.com.bd',
    inquiryTypeValue: 'ecommerce',
  },
  {
    id: 'inventory-plus',
    title: 'ইনভেন্টরি প্লাস ক্লাউড ইআরপি',
    category: 'saas',
    categoryLabel: 'SaaS ড্যাশবোর্ড',
    categoryColor: 'tertiary',
    description:
      'বিজনেস সেলস এনালাইসিস, স্টক অ্যালার্ট ও মাল্টি-ইউজার রোল বেসড অথেন্টিকেশন সিস্টেমের অত্যাধুনিক ওয়েব সফটওয়্যার।',
    fullSummary:
      'ছোট ও মাঝারি রিটেইল চেইনের জন্য তৈরি ক্লাউড-ভিত্তিক ইনভেন্টরি এবং পিওএস (POS) SaaS প্ল্যাটফর্ম। একাধিক ব্রাঞ্চের বিক্রয়, লাভ-ক্ষতি ও কর্মীদের এক্সেস এক ড্যাশবোর্ড থেকেই নিয়ন্ত্রণ করা যায়।',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBgDcFubWk0-FQsDYpFzq6S-1l1Pu2CtbJIuT1xi4UW4CvwTpuQAz_DBwYa8yy5mpJmzdohBUrf2BjKAFptRX_GbNcesdCYMDuDocbp6wSzgAcWgkDRi0wfomzyZXm6UROipO96ScQq6rypExDtVxZwY-S5Gu0pNwYHtYPwRanVDlSkQMDSL40bByZsKeu5G2t6__NQdL8Wd18fgW6XNuNANlDnBsOGDXe0YattL5Yj',
    alt: 'High converting SaaS analytics dashboard interface with glowing cyan data charts, purple progress rings, modern Bengali typography',
    tags: ['React', 'Node.js', 'MongoDB'],
    client: 'ক্লাউডসিন্ক সলিউশনস',
    duration: '৬ সপ্তাহ',
    metrics: [
      { label: 'সক্রিয় বিজনেস', value: '১২০+' },
      { label: 'রিয়েল-টাইম আপটাইম', value: '৯৯.৯৫%' },
      { label: 'রিপোর্ট জেনারেশন', value: '< ২০০ms' },
    ],
    features: [
      'মাল্টি-টেন্যান্ট রোল বেসড এক্সেস কন্ট্রোল (RBAC)',
      'বারকোড স্ক্যানার ও থার্মাল প্রিন্টার পিওএস সাপোর্ট',
      'দৈনিক/মাসিক সেলস ও প্রফিট গ্রাফ অ্যানালিটিক্স',
      'অটোমেটেড লো-স্টক এসএমএস ও ইমেইল নোটিফিকেশন',
    ],
    liveUrlLabel: 'app.inventoryplus.io',
    inquiryTypeValue: 'custom_app',
  },
  {
    id: 'apex-capital',
    title: 'অ্যাপেক্স ক্যাপিটাল গ্লোবাল',
    category: 'corporate',
    categoryLabel: 'কর্পোরেট সাইট',
    categoryColor: 'primary',
    description:
      'আন্তর্জাতিক বিনিয়োগকারী ও ক্লায়েন্টদের জন্য প্রিমিয়াম ডিজাইন, ক্যালেন্ডার বুকিং এবং ডায়নামিক নিউজলেটার হাব।',
    fullSummary:
      'যুক্তরাজ্য ও দুবাই-ভিত্তিক আর্থিক পরামর্শদাতা প্রতিষ্ঠানের জন্য নির্মিত বহুজাতিক কর্পোরেট ওয়েবসাইট ও ক্লায়েন্ট মিটিং বুকিং পোর্টাল।',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBYpBd3EiJMgYzDyCnXGEq52HcdgKcl8CyC57rq4qFnLQOX0oDLBSt-v8yjbSGJUwjCD4gJTjiit4XVTbu7pPVN3w18ocPRbcUEbf3MNA7m8AYJDQ-IiMhZE05pgDWeGcSkbBNbpHb6ydNo9kJ5wUizX2ciSpwxzKQbMX_zRc-chWLKdUGNA0sS67oDlqh5HEfqqjJpFi05RemE5ZsKmG0TIYHNxOrgkyYIYMMrWpgp',
    alt: 'Modern corporate financial consulting website design displayed on tablet screen mockup, clean typography, navy and cyan color palette',
    tags: ['Next.js SSR', 'Framer Motion', 'PostgreSQL'],
    client: 'Apex Capital Global (UK)',
    duration: '৩ সপ্তাহ',
    metrics: [
      { label: 'লিড এনগেজমেন্ট', value: '+৮৫%' },
      { label: 'লাইটহাউস স্কোর', value: '৯৯/১০০' },
      { label: 'মাসিক বুকিং', value: '৩৪০+' },
    ],
    features: [
      'টাইমজোন-অ্যাওয়্যার ডাইরেক্ট কনসালটেশন শিডিউলিং',
      'ইনভেস্টর রিসার্চ রিপোর্ট ও ডাউনলোড গেট',
      'মাল্টি-কারেন্সি পোর্টফোলিও পারফরম্যান্স ভিউয়ার',
      'এন্টারপ্রাইজ সিকিউরিটি ও টেকনিক্যাল এসইও অপ্টিমাইজেশন',
    ],
    liveUrlLabel: 'apexcapitalglobal.co.uk',
    inquiryTypeValue: 'corporate',
  },
];

export const TESTIMONIALS = [
  {
    id: 'rafat',
    initial: 'র',
    initialColor: 'text-secondary',
    quote:
      '"সৈয়দ ভাই আমাদের অনলাইন স্টোরের জন্য অসাধারণ একটি ই-কমার্স প্ল্যাটফর্ম তৈরি করে দিয়েছেন। বিকাশ-নগদ পেমেন্ট সেটআপ একদম নিখুঁত হয়েছে। কাজের স্পিড সত্যিই প্রশংসনীয়!"',
    name: 'রাফাত হাসান',
    role: 'প্রতিষ্ঠাতা, ঢাকা ট্রেন্ড ফ্যাশন',
  },
  {
    id: 'tanvir',
    initial: 'ত',
    initialColor: 'text-primary',
    quote:
      '"আমাদের রিয়েল এস্টেট এজেন্সির ল্যান্ডিং পেজ মাত্র ৪ দিনে ডেলিভারি দিয়েছেন। সাইটটি এত ফাস্ট লোড হয় যে আমাদের বিজ্ঞাপনের সেলস কনভার্সন রেট দ্বিগুণ হয়ে গেছে!"',
    name: 'তানভীর মাহমুদ',
    role: 'মার্কেটিং হেড, প্রপার্টি ভিস্তা',
  },
  {
    id: 'david',
    initial: 'D',
    initialColor: 'text-tertiary',
    quote:
      '"Sayed is a phenomenal full-stack developer. He built our custom SaaS dashboard with React & Node.js effortlessly. Great communication and exceptional technical competence."',
    name: 'David Miller',
    role: 'CTO, CloudSync Solutions (UK)',
  },
];

export interface PricingPlan {
  id: string;
  kicker: string;
  badge: string;
  name: string;
  subtitle: string;
  price: string;
  priceNote: string;
  featured?: boolean;
  accentColor: 'secondary' | 'primary' | 'tertiary';
  budgetValue: string;
  projectTypeValue: string;
  features: { text: string; included: boolean }[];
  ctaLabel: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    kicker: 'বেসিক সমাধান',
    badge: 'এককালীন',
    name: 'স্টার্টার',
    subtitle: 'বেসিক ল্যান্ডিং পেজ ও সিঙ্গেল প্রোডাক্ট প্রোমোশন',
    price: '৳১২,০০০',
    priceNote: '/ থেকে শুরু',
    accentColor: 'secondary',
    budgetValue: 'under_30k',
    projectTypeValue: 'landing',
    ctaLabel: 'স্টার্টার সিলেক্ট করুন',
    features: [
      { text: '১ পেজ আল্ট্রা-ফাস্ট ল্যান্ডিং ডিজাইন', included: true },
      { text: 'লিড ফর্ম ও সরাসরি হোয়াটসঅ্যাপ চ্যাট', included: true },
      { text: '১০০% মোবাইল ও ট্যাব রেসপন্সিভ', included: true },
      { text: 'ফ্রি এসএসএল (SSL) ও সেটআপ সাপোর্ট', included: true },
      { text: 'পেমেন্ট গেটওয়ে সংযোগ নেই', included: false },
    ],
  },
  {
    id: 'business-pro',
    kicker: 'সম্পূর্ণ ব্র্যান্ডিং',
    badge: 'বেস্ট ভ্যালু',
    name: 'বিজনেস প্রো',
    subtitle: 'সম্পূর্ণ বিজনেস ও কর্পোরেট ওয়েবসাইট',
    price: '৳২৫,০০০',
    priceNote: '/ থেকে শুরু',
    featured: true,
    accentColor: 'secondary',
    budgetValue: '35k_70k',
    projectTypeValue: 'corporate',
    ctaLabel: 'বিজনেস প্রো বেছে নিন',
    features: [
      { text: '৫ থেকে ৭ পেজের প্রফেশনাল কাঠামো', included: true },
      { text: 'সার্ভিস ক্যাটালগ ও ক্লায়েন্ট টেস্টিমোনিয়াল', included: true },
      { text: 'অন-পেজ এসইও ও মেটা ফ্রেন্ডলি সেটআপ', included: true },
      { text: 'কনটেন্ট ম্যানেজমেন্ট সিস্টেম (CMS)', included: true },
      { text: '১ মাসের সার্বক্ষণিক টেকনিক্যাল সাপোর্ট', included: true },
    ],
  },
  {
    id: 'enterprise',
    kicker: 'স্কেলেবল সিস্টেম',
    badge: 'কাস্টম',
    name: 'কাস্টম এন্টারপ্রাইজ',
    subtitle: 'ই-কমার্স / ফুল স্ট্যাক ওয়েব অ্যাপ্লিকেশন',
    price: '৳৫০,০০০+',
    priceNote: '/ চাহিদা অনুযায়ী',
    accentColor: 'tertiary',
    budgetValue: '70k_150k',
    projectTypeValue: 'ecommerce',
    ctaLabel: 'কাস্টম কোটেশন চান',
    features: [
      { text: 'সম্পূর্ণ ই-কমার্স বা কাস্টম SaaS প্ল্যাটফর্ম', included: true },
      { text: 'অটোমেটেড লোকাল ও গ্লোবাল পেমেন্ট গেটওয়ে', included: true },
      { text: 'কাস্টম ড্যাশবোর্ড ও রোল-বেসড সিকিউরিটি', included: true },
      { text: 'ডেডিকেটেড হোস্টিং ও সার্ভার আর্কিটেকচার', included: true },
      { text: '৩ মাসের প্রায়োরিটি মেইনটেন্যান্স', included: true },
    ],
  },
];

export const WORKFLOW_STEPS = [
  {
    num: '০১',
    icon: 'psychology',
    color: 'text-secondary',
    title: 'প্ল্যানিং ও পরামর্শ',
    desc: 'আপনার ব্যবসার উদ্দেশ্য, অডিয়েন্স ও টেকনোলজির উপযুক্ত কাঠামো নির্ধারণ।',
  },
  {
    num: '০২',
    icon: 'design_services',
    color: 'text-primary',
    title: 'UI/UX ডিজাইন',
    desc: 'Figma প্রোটোটাইপ প্রস্তুত করে প্রিভিউ অনুমোদন ও ইন্টারঅ্যাকশন চূড়ান্তকরণ।',
  },
  {
    num: '০৩',
    icon: 'code',
    color: 'text-tertiary',
    title: 'কোডিং ও ডেভেলপ',
    desc: 'আধুনিক ফ্রেমওয়ার্কে ক্লিন আর্কিটেকচার বজায় রেখে শক্তিশালী ওয়েবসাইট কোডিং।',
  },
  {
    num: '০৪',
    icon: 'network_check',
    color: 'text-secondary',
    title: 'টেস্টিং ও স্পিড',
    desc: 'ক্রস-ব্রাউজার কম্প্যাটিবিলিটি ও ৯৫+ পেজস্পিড স্কোর নিশ্চিতকরণ।',
  },
  {
    num: '০৫',
    icon: 'cloud_done',
    color: 'text-tertiary',
    title: 'ফাইনাল লাইভ',
    desc: 'ডোমেইন-হোস্টিং সংযোগ, সিকিউরিটি এনক্রিপশন ও সফল ক্লায়েন্ট হ্যান্ডওভার।',
  },
];
