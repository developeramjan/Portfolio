import {
  BRAND_ASSETS,
  PRICING_PLANS,
  PROJECTS,
  PricingPlan,
  ProjectItem,
  TESTIMONIALS,
  WORKFLOW_STEPS,
} from './portfolioData';

export interface StatItem {
  value: string;
  title: string;
  subtitle: string;
}

export interface TestimonialItem {
  id: string;
  initial: string;
  initialColor: string;
  quote: string;
  name: string;
  role: string;
}

export interface WorkflowStepItem {
  num: string;
  icon: string;
  color: string;
  title: string;
  desc: string;
}

export interface SkillMetricItem {
  tag: string;
  value: string;
  label: string;
  icon: string;
  color: 'primary' | 'secondary' | 'tertiary';
}

export interface FrontendSkillItem {
  name: string;
  sub: string;
  percent: number;
  color: 'primary' | 'secondary' | 'tertiary' | 'neutral';
}

export interface SiteBrandContent {
  developerName: string;
  roleTitle: string;
  fullRoleTitle: string;
  availabilityLabel: string;
  heroBadge: string;
  heroHeadlinePrefix: string;
  heroHeadlineHighlight: string;
  heroHeadlineSuffix: string;
  heroSubheadline: string;
  slotRibbonText: string;
  profilePhoto: string;
  logoUrl: string;
  techStack: string[];
  stats: StatItem[];
  footerCopyright: string;
}

export interface SiteContactContent {
  directEmail: string;
  officialEmail: string;
  whatsappDisplay: string;
  whatsappRaw: string;
  location: string;
  locationSubtitle: string;
  availabilityPill: string;
  replyTimeNote: string;
  contactHeroTitlePrefix: string;
  contactHeroTitleHighlight: string;
  contactHeroSubtitle: string;
  homeBriefTitle: string;
  homeBriefSubtitle: string;
}

export interface SiteServicesContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  pricingPlans: PricingPlan[];
  workflowSteps: WorkflowStepItem[];
}

export interface SiteSkillsContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  metrics: SkillMetricItem[];
  frontendSkills: FrontendSkillItem[];
}

export interface SiteContent {
  brand: SiteBrandContent;
  contact: SiteContactContent;
  services: SiteServicesContent;
  projects: ProjectItem[];
  skills: SiteSkillsContent;
  testimonials: TestimonialItem[];
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    developerName: 'সৈয়দ রমজান ইসলাম',
    roleTitle: 'ফুল স্ট্যাক ডেভেলপার',
    fullRoleTitle: 'ফুল-স্ট্যাক ওয়েব ডেভেলপার ও ইঞ্জিনিয়ার',
    availabilityLabel: 'কাজের জন্য প্রস্তুত',
    heroBadge: '⚡ যেকোনো ধরণের ওয়েবসাইট তৈরিতে পারদর্শী',
    heroHeadlinePrefix: 'আপনার ব্যবসার জন্য',
    heroHeadlineHighlight: 'আধুনিক, প্রিমিয়াম',
    heroHeadlineSuffix: 'ও দ্রুতগতির ওয়েবসাইট তৈরি করুন',
    heroSubheadline:
      'আমি সৈয়দ রমজান ইসলাম—ই-কমার্স, ল্যান্ডিং পেজ, ব্লগ, কাস্টম ওয়েব অ্যাপ থেকে শুরু করে যেকোনো জটিল ডিজিটাল প্ল্যাটফর্ম আধুনিক প্রযুক্তিতে নির্ভুল ও নিখুঁতভাবে ডেভেলপ করি।',
    slotRibbonText: 'চলতি মাসে ৩টি নতুন প্রজেক্ট স্লট খালি',
    profilePhoto: BRAND_ASSETS.profilePhoto,
    logoUrl: BRAND_ASSETS.logo,
    techStack: [
      'React',
      'Next.js 14',
      'Node.js',
      'Tailwind CSS',
      'MongoDB',
      'WordPress / Shopify',
      'Python',
    ],
    stats: [
      {
        value: '৫০+',
        title: 'সফল প্রজেক্ট ডেলিভারি',
        subtitle: 'দেশি ও আন্তর্জাতিক ক্লায়েন্ট',
      },
      {
        value: '১০০%',
        title: 'ক্লায়েন্ট সন্তুষ্টি',
        subtitle: 'টাইমলি ডেলিভারি ও সাপোর্ট',
      },
      {
        value: '৪+',
        title: 'বছরের অভিজ্ঞতা',
        subtitle: 'প্রফেশনাল ওয়েব ডেভেলপমেন্ট',
      },
      {
        value: '২৪/৭',
        title: 'টেকনিক্যাল সাপোর্ট',
        subtitle: 'সর্বদা সহযোগিতায় নিয়োজিত',
      },
    ],
    footerCopyright: '© ২০২৫ সৈয়দ রমজান ইসলাম | সর্বস্বত্ব সংরক্ষিত',
  },
  contact: {
    directEmail: 'sayedramjan.dev@gmail.com',
    officialEmail: 'contact@sayedramjan.com',
    whatsappDisplay: '+৮৮০ ১৭০০-০০০০০০',
    whatsappRaw: '+8801700000000',
    location: 'ঢাকা, বাংলাদেশ',
    locationSubtitle: 'রিমোটলি সারা বিশ্বব্যাপী সেবা প্রদান',
    availabilityPill: 'বর্তমানে নতুন প্রজেক্টের জন্য উন্মুক্ত',
    replyTimeNote: 'তাৎক্ষণিক রিপ্লাই (গড়ে ১৫ মিনিট)',
    contactHeroTitlePrefix: 'আপনার পরবর্তী প্রজেক্ট নিয়ে',
    contactHeroTitleHighlight: 'আলোচনা শুরু করুন',
    contactHeroSubtitle:
      'আপনার কি নতুন ওয়েবসাইটের প্রয়োজন, নাকি বর্তমান সাইটটি রিডিজাইন করতে চান? আজই বার্তা পাঠান এবং সেরা প্রযুক্তিগত পরামর্শ পান।',
    homeBriefTitle: 'আপনার নতুন ওয়েবসাইট প্রজেক্টটি শুরু করতে প্রস্তুত?',
    homeBriefSubtitle:
      'যেকোনো প্রশ্ন, আইডিয়া শেয়ার বা আপনার ব্যবসার উপযোগী সেরা টেকনোলজি বেছে নিতে আজই মেসেজ দিন। আমি দ্রুত সাড়া দেব।',
  },
  services: {
    heroBadge: 'সায়েন্স-ব্যাকড ইঞ্জিনিয়ারিং ও প্রিমিয়াম ডিজাইন',
    heroTitle: 'আমার সেবাসমূহ — যেকোনো ধরণের ওয়েবসাইট নির্মাণের পূর্ণাঙ্গ সমাধান',
    heroSubtitle:
      'ছোট ব্যবসা থেকে বৃহৎ প্রতিষ্ঠান—আপনার লক্ষ্যের সাথে সামঞ্জস্য রেখে আধুনিক ও দ্রুতগতির প্ল্যাটফর্ম ডেভেলপ করি। সর্বোচ্চ পারফরম্যান্স, ক্লিন কোড এবং ব্যবসায়িক কনভার্সন বৃদ্ধির নিশ্চয়তা।',
    pricingPlans: PRICING_PLANS,
    workflowSteps: WORKFLOW_STEPS,
  },
  projects: PROJECTS,
  skills: {
    heroBadge: 'ফুল স্ট্যাক আর্কিটেকচার',
    heroTitle: 'প্রযুক্তিগত দক্ষতা ও ব্যবহৃত টুলস',
    heroSubtitle:
      'আধুনিক প্রযুক্তির সমন্বয়ে যেকোনো স্কেলের ওয়েব সলিউশন তৈরিতে আমি যেসব টুল ব্যবহার করি।',
    metrics: [
      {
        tag: 'সময়কাল',
        value: '৪,০০০+',
        label: 'কোডিং এ ব্যয়িত সময় (ঘণ্টা)',
        icon: 'schedule',
        color: 'primary',
      },
      {
        tag: 'অ্যাক্টিভিটি',
        value: '২,৫০০+',
        label: 'গিটহাব কমিট (এ বছরে)',
        icon: 'commit',
        color: 'secondary',
      },
      {
        tag: 'লাইটহাউস',
        value: '৯৮%',
        label: 'গড় লাইটহাউস অপ্টিমাইজেশন',
        icon: 'bolt',
        color: 'tertiary',
      },
      {
        tag: 'স্ট্যান্ডার্ড',
        value: '১০০%',
        label: 'ক্লিন ও সিকিউর কোড বেস',
        icon: 'verified_user',
        color: 'primary',
      },
    ],
    frontendSkills: [
      {
        name: 'Next.js & React.js',
        sub: 'SSR / SSG / Edge',
        percent: 98,
        color: 'primary',
      },
      {
        name: 'TypeScript & JavaScript (ES6+)',
        sub: 'Type-Safe Logic',
        percent: 95,
        color: 'secondary',
      },
      {
        name: 'Tailwind CSS & Modern CSS3',
        sub: 'Pixel-Perfect UI',
        percent: 98,
        color: 'tertiary',
      },
      {
        name: 'Vue.js & State Management',
        sub: 'Pinia / Vuex',
        percent: 90,
        color: 'neutral',
      },
    ],
  },
  testimonials: TESTIMONIALS,
};
