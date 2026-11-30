import { useState, FormEvent } from 'react';
import { PageRoute, ProjectItem } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import { ResilientImage } from '../components/ResilientImage';
import {
  INQUIRY_LIMITS,
  RawInquiryInput,
  validateInquiryInput,
} from '../utils/inquiryValidation';

interface HomeViewProps {
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
  onSelectProject: (project: ProjectItem) => void;
  onQuickInquirySubmit: (input: RawInquiryInput) => Promise<void>;
}

type ProjectFilter = 'all' | 'ecommerce' | 'saas';

export function HomeView({
  siteContent,
  onNavigate,
  onSelectProject,
  onQuickInquirySubmit,
}: HomeViewProps) {
  const { brand, contact, projects, testimonials } = siteContent;
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [name, setName] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [projectType, setProjectType] = useState('ecommerce');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredProjects = projects.filter((p) => {
    if (projectFilter === 'all') return true;
    return p.category === projectFilter;
  });

  const handleHomeFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitted(false);

    const rawInput: RawInquiryInput = {
      name,
      contact: contactInput,
      projectType,
      details,
      source: 'home_brief',
    };
    const check = validateInquiryInput(rawInput);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }

    setSubmitting(true);
    try {
      await onQuickInquirySubmit(rawInput);
      setFormSubmitted(true);
      setName('');
      setContactInput('');
      setProjectType('ecommerce');
      setDetails('');
    } catch {
      setFormError('বার্তা পাঠাতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Decorative Ambient Backdrops */}
      <div className="relative w-full">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[130px] pointer-events-none -z-10" />
        <div className="absolute top-80 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute top-[1200px] left-10 w-[500px] h-[500px] bg-tertiary/5 rounded-full blur-[160px] pointer-events-none -z-10" />

        {/* 1. HERO SECTION */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-10 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Column: Copy & CTA */}
            <div className="lg:col-span-7 flex flex-col items-start space-y-6">
              {/* Availability Badge */}
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-high/70 backdrop-blur-md shadow-sm">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary" />
                </span>
                <span className="font-label-md text-label-md text-secondary">
                  {brand.heroBadge}
                </span>
              </div>

              {/* Main Bold Headline */}
              <h1 className="font-display-hero text-display-hero text-on-surface tracking-tight">
                {brand.heroHeadlinePrefix}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">
                  {brand.heroHeadlineHighlight}
                </span>{' '}
                {brand.heroHeadlineSuffix}
              </h1>

              {/* Subheadline */}
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
                {brand.heroSubheadline}
              </p>

              {/* Action CTA Group */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-[0_0_25px_rgba(192,193,255,0.35)] hover:shadow-[0_0_35px_rgba(192,193,255,0.55)] hover:bg-primary-container hover:text-on-primary transition-all duration-300 cursor-pointer"
                >
                  <span>আমার কাজ দেখুন</span>
                  <span className="material-symbols-outlined text-xl">arrow_outward</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-3 px-7 py-4 rounded-xl bg-surface-container-high/90 text-on-surface font-label-lg text-label-lg hover:bg-surface-container-highest hover:text-secondary transition-all duration-300 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-secondary">forum</span>
                  <span>বিনামূল্যে পরামর্শ নিন</span>
                </button>
              </div>

              {/* Quick Micro Metrics List */}
              <div className="pt-6 flex flex-wrap items-center gap-y-3 gap-x-6 text-on-surface-variant">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-lg">verified</span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    ১০০% কাস্টম কোডিং
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">speed</span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    আল্ট্রা-ফাস্ট পেজ লোডিং
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg">devices</span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    রেসপন্সিভ মোবাইল ডিজাইন
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Right Column: Profile Showcase & Floating Bento Stack */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="w-full max-w-md bg-surface-container-low/90 backdrop-blur-2xl p-6 rounded-2xl shadow-2xl relative">
                {/* Floating Code Badge */}
                <div className="absolute -top-4 -right-2 sm:-right-4 bg-surface-container-highest/95 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-3 z-10">
                  <span className="material-symbols-outlined text-tertiary text-xl">code</span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface">
                      ক্লিন কোড স্ট্যান্ডার্ড
                    </span>
                    <span className="font-body-sm text-[11px] text-tertiary">
                      Next.js • Node • Tailwind
                    </span>
                  </div>
                </div>

                {/* Profile Image Container */}
                <div className="relative w-full aspect-square rounded-xl overflow-hidden shadow-inner bg-gradient-to-b from-surface-container-high/80 via-surface-container to-surface-container-lowest flex items-start justify-center pt-7 group">
                  <div className="absolute top-12 w-56 h-56 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
                  <div className="relative w-[68%] aspect-square rounded-full overflow-hidden ring-2 ring-primary/35 shadow-[0_14px_40px_rgba(6,14,32,0.75)] bg-surface-container-highest">
                    <ResilientImage
                      src={brand.profilePhoto}
                      alt={brand.developerName}
                      className="w-full h-full object-cover object-top scale-[1.07] group-hover:scale-[1.12] transition-transform duration-700"
                      fallbackIcon="person"
                      fallbackLabel={brand.developerName}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold leading-tight">
                        {brand.developerName}
                      </h3>
                      <p className="font-label-sm text-label-sm text-secondary">
                        {brand.fullRoleTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('skills')}
                      aria-label="দক্ষতা দেখুন"
                      className="w-10 h-10 rounded-full bg-surface-container-high/80 backdrop-blur-md flex items-center justify-center text-tertiary shadow-sm hover:bg-surface-bright transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined">terminal</span>
                    </button>
                  </div>
                </div>

                {/* Tech Stack Cloud */}
                <div className="mt-5 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      টেকনোলজি স্ট্যাক
                    </span>
                    <span className="font-label-sm text-label-sm text-secondary">
                      লেটেস্ট ফ্রেমওয়ার্ক
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {brand.techStack.map((label, idx) => {
                      const hover =
                        idx % 3 === 0
                          ? 'hover:text-primary'
                          : idx % 3 === 1
                            ? 'hover:text-secondary'
                            : 'hover:text-tertiary';
                      return (
                        <button
                          key={`${label}-${idx}`}
                          type="button"
                          onClick={() => onNavigate('skills')}
                          className={`px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm text-on-surface ${hover} transition-colors cursor-pointer`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Floating Status Ribbon */}
                <div className="mt-4 p-3 rounded-lg bg-surface-container-highest/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse shrink-0" />
                    <span className="font-body-sm text-body-sm text-on-surface truncate">
                      {brand.slotRibbonText}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="font-label-sm text-label-sm text-secondary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    বুক করুন →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* High-Impact Statistics Counter Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-surface-container-low/70 backdrop-blur-xl shadow-xl">
            {brand.stats.map((stat, idx) => {
              const grad =
                idx % 3 === 0
                  ? 'from-on-surface to-secondary'
                  : idx % 3 === 1
                    ? 'from-on-surface to-tertiary'
                    : 'from-on-surface to-primary';
              return (
                <div key={idx} className="flex flex-col p-4 rounded-xl bg-surface-container/50">
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`font-display-hero text-headline-lg text-transparent bg-clip-text bg-gradient-to-r ${grad} tabular-nums`}
                    >
                      {stat.value}
                    </span>
                  </div>
                  <span className="font-headline-sm text-label-lg text-on-surface mt-1">
                    {stat.title}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    {stat.subtitle}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 2. COMPREHENSIVE SERVICES HIGHLIGHTS (BENTO GRID) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 w-full" id="services">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-secondary font-label-sm text-label-sm mb-3">
              <span className="material-symbols-outlined text-sm">view_quilt</span>
              <span>সার্ভিস এক্সিলেন্স</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              যেকোনো ধরণের ওয়েবসাইট সমাধান
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-xl">
              আপনার ব্যবসার ব্র্যান্ড ভ্যালু ও সেলস বহুগুণ বাড়াতে আধুনিক প্রযুক্তি ও আকর্ষণীয় ইউজার ইন্টারফেসের সমন্বয়ে তৈরি করি নির্ভরযোগ্য ওয়েবসাইট।
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest hover:text-secondary transition-colors self-start md:self-auto cursor-pointer whitespace-nowrap"
          >
            <span>সকল সার্ভিস দেখুন</span>
            <span className="material-symbols-outlined text-base">east</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Card 1: E-commerce */}
          <div className="md:col-span-7 bg-surface-container-low/80 backdrop-blur-md p-8 rounded-2xl flex flex-col justify-between hover:bg-surface-container-high/90 transition-all duration-300 shadow-lg group">
            <div>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-secondary-container/20 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">
                    shopping_cart_checkout
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container-highest font-label-sm text-label-sm text-secondary">
                  পেমেন্ট গেটওয়ে ইন্টিগ্রেশন
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-3">
                ই-কমার্স ওয়েবসাইট
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-6">
                বিকাশ, নগদ, রকেট, ভিসা/মাস্টারকার্ড এবং স্ট্রাইপ গেটওয়েসহ সম্পূর্ণ সুরক্ষিত অনলাইন শপ। রিয়েল-টাইম ইনভেন্টরি, কাস্টমার অর্ডার ট্র্যাকিং ও দ্রুত চেকআউট সিস্টেম।
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-lowest/70 backdrop-blur-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary">check_circle</span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  bKash, Nagad, Stripe এপিআই
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary">check_circle</span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  অটোমেটিক ইনভয়েস জেনারেটর
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="font-label-md text-label-md text-primary font-semibold hover:text-secondary transition-colors cursor-pointer"
              >
                ফুল শপ সেটআপ →
              </button>
            </div>
          </div>

          {/* Card 2: High-converting Landing Page */}
          <div className="md:col-span-5 bg-surface-container-low/80 backdrop-blur-md p-8 rounded-2xl flex flex-col justify-between hover:bg-surface-container-high/90 transition-all duration-300 shadow-lg group">
            <div>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary-container/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">ads_click</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container-highest font-label-sm text-label-sm text-primary">
                  উচ্চ কনভার্সন রেট
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-3">
                হাই-কনভার্টিং ল্যান্ডিং পেজ
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-6">
                টার্গেটেড কাস্টমারদের আকর্ষণ করার জন্য আকর্ষণীয় সেলস ফানেল, বিজ্ঞাপন-বান্ধব অপ্টিমাইজড পেজ এবং লিড কালেক্টর ফর্ম।
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-lowest/70 backdrop-blur-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">bolt</span>
                <span className="font-label-sm text-label-sm text-on-surface">
                  ১ সেকেন্ডের নিচে লোড স্পিড
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-tertiary">A/B টেস্ট রেডি</span>
            </div>
          </div>

          {/* Card 3: Corporate & Business Websites */}
          <div className="md:col-span-5 bg-surface-container-low/80 backdrop-blur-md p-8 rounded-2xl flex flex-col justify-between hover:bg-surface-container-high/90 transition-all duration-300 shadow-lg group">
            <div>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-tertiary-container/20 flex items-center justify-center text-tertiary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">corporate_fare</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container-highest font-label-sm text-label-sm text-tertiary">
                  ব্র্যান্ড অথোরিটি
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-3">
                কর্পোরেট ও বিজনেস ওয়েবসাইট
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-6">
                কোম্পানির বিশ্বস্ততা বৃদ্ধি ও আন্তর্জাতিক মানের ডিজিটাল ব্র্যান্ডিং। লিড জেনারেশন, টিম শোকেস এবং ক্লায়েন্ট প্রেজেন্টেশন ফ্রেমওয়ার্ক।
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-lowest/70 backdrop-blur-sm flex items-center justify-between">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                এসইও অপটিমাইজড স্ট্রাকচার
              </span>
              <span className="material-symbols-outlined text-secondary">trending_up</span>
            </div>
          </div>

          {/* Card 4: Custom Full-Stack Web Application */}
          <div className="md:col-span-7 bg-surface-container-low/80 backdrop-blur-md p-8 rounded-2xl flex flex-col justify-between hover:bg-surface-container-high/90 transition-all duration-300 shadow-lg group">
            <div>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-secondary-container/20 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">developer_board</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container-highest font-label-sm text-label-sm text-secondary">
                  SaaS • CRM • Portal
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-3">
                কাস্টম ফুল-স্ট্যাক ওয়েব অ্যাপ্লিকেশন
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-6">
                যেকোনো জটিল বিজনেস লজিক, এডমিন ড্যাশবোর্ড, ডাটাবেজ আর্কিটেকচার, এআই এপিআই ইন্টিগ্রেশন এবং কাস্টম ওয়েব পোর্টাল ডেভেলপমেন্ট।
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-lowest/70 backdrop-blur-sm grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="p-2 rounded-lg bg-surface-container">
                <span className="font-label-sm text-label-sm text-primary block font-bold">
                  Node / Express
                </span>
                <span className="font-body-sm text-[12px] text-on-surface-variant">
                  REST &amp; GraphQL API
                </span>
              </div>
              <div className="p-2 rounded-lg bg-surface-container">
                <span className="font-label-sm text-label-sm text-secondary block font-bold">
                  PostgreSQL / Mongo
                </span>
                <span className="font-body-sm text-[12px] text-on-surface-variant">
                  রিলেশনাল ডাটাবেজ
                </span>
              </div>
              <div className="p-2 rounded-lg bg-surface-container">
                <span className="font-label-sm text-label-sm text-tertiary block font-bold">
                  Next.js SSR
                </span>
                <span className="font-body-sm text-[12px] text-on-surface-variant">
                  ডায়নামিক ইউজার ইন্টারফেস
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROJECTS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 w-full" id="projects">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm mb-3">
              <span className="material-symbols-outlined text-sm">rocket_launch</span>
              <span>সাম্প্রতিক কাজসমূহ</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              নির্বাচিত প্রজেক্ট শোকেস
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-xl">
              বাস্তব ব্যবসা এবং আন্তর্জাতিক ক্লায়েন্টদের জন্য নির্মিত কিছু সফল ও উচ্চ পারফর্ম্যান্স ওয়েব সলিউশন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'all' as ProjectFilter, label: 'সকল প্রজেক্ট' },
              { key: 'ecommerce' as ProjectFilter, label: 'ই-কমার্স' },
              { key: 'saas' as ProjectFilter, label: 'SaaS' },
            ].map((tab) => {
              const active = projectFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setProjectFilter(tab.key)}
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-primary/20 text-primary font-semibold'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => {
            const catColor =
              project.categoryColor === 'secondary'
                ? 'text-secondary'
                : project.categoryColor === 'tertiary'
                  ? 'text-tertiary'
                  : 'text-primary';
            const titleHoverColor =
              project.categoryColor === 'secondary'
                ? 'group-hover:text-secondary'
                : project.categoryColor === 'tertiary'
                  ? 'group-hover:text-tertiary'
                  : 'group-hover:text-primary';

            return (
              <div
                key={project.id}
                className="bg-surface-container-low/90 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col group"
              >
                <div className="relative w-full h-56 bg-surface-container overflow-hidden">
                  <ResilientImage
                    src={project.image}
                    alt={project.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackIcon="web"
                    fallbackLabel={project.title}
                  />
                  <div className="absolute top-4 left-4">
                    <span
                      className={`px-3 py-1 rounded-full bg-surface-container-lowest/80 backdrop-blur-md font-label-sm text-label-sm ${catColor}`}
                    >
                      {project.categoryLabel}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3
                      className={`font-headline-sm text-headline-sm text-on-surface ${titleHoverColor} transition-colors`}
                    >
                      {project.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-md bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-2 font-label-md text-label-md text-primary hover:text-secondary transition-colors cursor-pointer"
                    >
                      <span>লাইভ প্রিভিউ দেখুন</span>
                      <span className="material-symbols-outlined text-sm">open_in_new</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. CLIENT TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm mb-3">
            <span className="material-symbols-outlined text-sm">hotel_class</span>
            <span>ক্লায়েন্ট অভিজ্ঞতা</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            ক্লায়েন্টরা আমার কাজে যা বলছেন
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">
            সঠিক সময়ে ডেলিভারি, আধুনিক কোড কোয়ালিটি ও সার্বক্ষণিক যোগাযোগে শতভাগ ক্লায়েন্ট নির্ভরতা।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((review) => (
            <div
              key={review.id}
              className="bg-surface-container-low/80 backdrop-blur-md p-8 rounded-2xl flex flex-col justify-between shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-secondary" aria-label="৫ স্টার রেটিং">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <span key={idx} className="material-symbols-outlined text-lg">
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body-md text-body-md text-on-surface italic leading-relaxed">
                  {review.quote}
                </p>
              </div>
              <div className="pt-6 mt-6 flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center font-headline-sm ${review.initialColor} font-bold shrink-0`}
                >
                  {review.initial}
                </div>
                <div>
                  <h4 className="font-label-lg text-label-lg text-on-surface">
                    {review.name}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {review.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. DIRECT PROJECT INQUIRY CTA & CONTACT FORM BANNER */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 w-full mb-12" id="contact">
        <div className="relative rounded-3xl bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-lowest p-8 lg:p-14 overflow-hidden shadow-2xl">
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            {/* Inquiry Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-lowest/80 text-secondary font-label-sm text-label-sm">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                <span>সরাসরি প্রজেক্ট আলোচনা</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface leading-tight">
                {contact.homeBriefTitle}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                {contact.homeBriefSubtitle}
              </p>

              {/* Contact Quick Handles */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary shrink-0">
                    <span className="material-symbols-outlined">mail</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">
                      সরাসরি ইমেইল
                    </span>
                    <span className="font-label-lg text-label-lg text-on-surface">
                      {contact.directEmail}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-tertiary shrink-0">
                    <span className="material-symbols-outlined">chat</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">
                      হোয়াটসঅ্যাপ চ্যাট
                    </span>
                    <span className="font-label-lg text-label-lg text-on-surface">
                      {contact.whatsappDisplay}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Direct Message Form */}
            <div className="lg:col-span-6 bg-surface-container-lowest/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl">
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-6">
                প্রজেক্ট ব্রিফ পাঠান
              </h3>
              <form className="space-y-4" onSubmit={handleHomeFormSubmit}>
                <div>
                  <label
                    htmlFor="home-client-name"
                    className="block font-label-md text-label-md text-on-surface mb-2"
                  >
                    আপনার নাম
                  </label>
                  <input
                    id="home-client-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md"
                    placeholder="উদাঃ সাকিব আহমেদ"
                    maxLength={INQUIRY_LIMITS.nameMax}
                    required
                    type="text"
                  />
                </div>
                <div>
                  <label
                    htmlFor="home-client-contact"
                    className="block font-label-md text-label-md text-on-surface mb-2"
                  >
                    ইমেইল বা ফোন নম্বর
                  </label>
                  <input
                    id="home-client-contact"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md"
                    placeholder="উদাঃ sakib@business.com অথবা ০১৭xxxxxxxx"
                    minLength={INQUIRY_LIMITS.contactMin}
                    maxLength={INQUIRY_LIMITS.contactMax}
                    required
                    type="text"
                  />
                </div>
                <div>
                  <label
                    htmlFor="home-project-type"
                    className="block font-label-md text-label-md text-on-surface mb-2"
                  >
                    প্রজেক্টের ধরন
                  </label>
                  <select
                    id="home-project-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md cursor-pointer"
                  >
                    <option value="ecommerce">ই-কমার্স ওয়েবসাইট</option>
                    <option value="landing">হাই-কনভার্টিং ল্যান্ডিং পেজ</option>
                    <option value="corporate">কর্পোরেট বিজনেস ওয়েবসাইট</option>
                    <option value="custom_app">কাস্টম ফুল-স্ট্যাক ওয়েব অ্যাপ্লিকেশন</option>
                    <option value="other">অন্যান্য / রি-ডিজাইন</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="home-project-details"
                    className="block font-label-md text-label-md text-on-surface mb-2"
                  >
                    প্রজেক্ট সম্পর্কিত বিস্তারিত
                  </label>
                  <textarea
                    id="home-project-details"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md"
                    placeholder="আপনার রিকোয়ারমেন্টস এবং বাজেট সম্পর্কিত কিছু তথ্য লিখুন..."
                    minLength={INQUIRY_LIMITS.detailsMin}
                    maxLength={INQUIRY_LIMITS.detailsMax}
                    required
                    rows={3}
                  />
                </div>
                <button
                  disabled={submitting}
                  className={`w-full py-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-[0_0_20px_rgba(192,193,255,0.35)] hover:bg-primary-container transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    submitting ? 'opacity-75 cursor-wait' : ''
                  }`}
                  type="submit"
                >
                  <span>{submitting ? 'ডাটাবেজে পাঠানো হচ্ছে...' : 'মেসেজ পাঠান'}</span>
                  <span className="material-symbols-outlined">send</span>
                </button>
              </form>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 p-4 rounded-lg bg-error-container/30 text-error flex items-center gap-3"
                >
                  <span className="material-symbols-outlined shrink-0">error</span>
                  <span className="font-body-md text-body-md">{formError}</span>
                </div>
              )}

              {formSubmitted && (
                <div
                  role="status"
                  className="mt-4 p-4 rounded-lg bg-tertiary-container/30 text-tertiary flex items-center gap-3"
                >
                  <span className="material-symbols-outlined shrink-0">check_circle</span>
                  <span className="font-body-md text-body-md">
                    ধন্যবাদ! আপনার প্রজেক্ট ব্রিফ অ্যাডমিন পোর্টালে জমা হয়েছে। অতিশীঘ্রই যোগাযোগ করা হবে।
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
