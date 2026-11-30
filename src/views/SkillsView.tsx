import { useState } from 'react';
import { PageRoute } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';

interface SkillsViewProps {
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
}

type SkillCategory = 'all' | 'frontend' | 'backend' | 'devops';

export function SkillsView({ siteContent, onNavigate }: SkillsViewProps) {
  const { skills } = siteContent;
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('all');

  const isVisible = (cardCat: 'frontend' | 'backend' | 'devops' | 'all') => {
    if (activeCategory === 'all') return true;
    return cardCat === activeCategory || cardCat === 'all';
  };

  return (
    <div className="flex flex-col w-full relative overflow-hidden">
      {/* Ambient cybernetic glow underlays */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full bg-primary-container/10 blur-[130px] pointer-events-none" />
      <div className="absolute top-80 right-10 w-[30rem] h-[30rem] rounded-full bg-secondary-container/10 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 rounded-full bg-tertiary-container/15 blur-[120px] pointer-events-none" />

      {/* Hero Header Block */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-8 pb-14 w-full relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
          <div className="max-w-3xl flex flex-col gap-space-sm">
            <div className="inline-flex items-center gap-2 px-space-md py-1 rounded-full bg-surface-container-high w-fit shadow-sm">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">
                {skills.heroBadge}
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              {skills.heroTitle}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              {skills.heroSubtitle}
            </p>
          </div>

          {/* Quick Interactive Filter Tabs */}
          <div className="flex flex-wrap items-center gap-space-xs p-1.5 rounded-xl bg-surface-container-low shadow-md backdrop-blur-md">
            {[
              { key: 'all' as SkillCategory, label: 'সকল দক্ষতা' },
              { key: 'frontend' as SkillCategory, label: 'ফ্রন্টএন্ড' },
              { key: 'backend' as SkillCategory, label: 'ব্যাকএন্ড' },
              { key: 'devops' as SkillCategory, label: 'ডিভঅপস' },
            ].map((tab) => {
              const isSelected = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Bento Metric Cards */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-16 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {skills.metrics.map((metric, idx) => {
            const textColor =
              metric.color === 'secondary'
                ? 'text-secondary'
                : metric.color === 'tertiary'
                  ? 'text-tertiary'
                  : 'text-primary';
            const hoverColor =
              metric.color === 'secondary'
                ? 'group-hover:text-secondary'
                : metric.color === 'tertiary'
                  ? 'group-hover:text-tertiary'
                  : 'group-hover:text-primary';

            return (
              <div
                key={idx}
                className="p-space-lg rounded-xl bg-surface-container backdrop-blur-xl shadow-md hover:bg-surface-container-high transition-all flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between">
                  <span className={`p-2.5 rounded-lg bg-surface-container-lowest ${textColor}`}>
                    <span className="material-symbols-outlined text-2xl">{metric.icon}</span>
                  </span>
                  <span className={`font-label-sm text-label-sm ${textColor} uppercase tracking-wider`}>
                    {metric.tag}
                  </span>
                </div>
                <div className="mt-6 flex flex-col gap-1">
                  <div
                    className={`font-display-hero-mobile text-display-hero-mobile text-on-surface ${hoverColor} transition-colors tabular-nums`}
                  >
                    {metric.value}
                  </div>
                  <p className="font-label-md text-label-md text-on-surface-variant">
                    {metric.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technical Bento Mosaic */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* 1. Frontend Mastery (Span 7) */}
          {isVisible('frontend') && (
            <div className="lg:col-span-7 p-space-lg lg:p-space-xl rounded-xl bg-surface-container-low backdrop-blur-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-start justify-between gap-space-md mb-8">
                <div className="flex items-center gap-space-md">
                  <div className="w-12 h-12 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary shadow-sm">
                    <span className="material-symbols-outlined text-2xl">desktop_windows</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                      কোর আর্কিটেকচার
                    </span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      ফ্রন্টএন্ড ডেভেলপমেন্ট
                    </h2>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm text-secondary whitespace-nowrap">
                  ৭টি মূল ফ্রেমওয়ার্ক
                </span>
              </div>

              {/* Progress Meters List */}
              <div className="flex flex-col gap-5">
                {skills.frontendSkills.map((skill, idx) => {
                  const textColor =
                    skill.color === 'secondary'
                      ? 'text-secondary'
                      : skill.color === 'tertiary'
                        ? 'text-tertiary'
                        : skill.color === 'neutral'
                          ? 'text-on-surface-variant'
                          : 'text-primary';
                  const barColor =
                    skill.color === 'secondary'
                      ? 'bg-secondary'
                      : skill.color === 'tertiary'
                        ? 'bg-tertiary'
                        : skill.color === 'neutral'
                          ? 'bg-surface-tint'
                          : 'bg-primary';

                  return (
                    <div key={`${skill.name}-${idx}`} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between font-label-md text-label-md gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-on-surface font-semibold">{skill.name}</span>
                          <span className={`${textColor} text-xs`}>{skill.sub}</span>
                        </div>
                        <span className={`${textColor} font-bold tabular-nums`}>
                          {skill.percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full transition-all duration-1000`}
                          style={{ width: `${skill.percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Badges Strip */}
              <div className="flex flex-wrap gap-2 pt-6 mt-6 border-t-0 bg-surface-container-lowest/40 -mx-space-lg lg:-mx-space-xl px-space-lg lg:px-space-xl py-3 -mb-space-lg lg:-mb-space-xl">
                {[
                  { label: 'Next.js 14', dot: 'bg-primary' },
                  { label: 'Redux Toolkit', dot: 'bg-secondary' },
                  { label: 'Responsive Design', dot: 'bg-tertiary' },
                  { label: 'Microfrontends', dot: 'bg-primary-fixed' },
                ].map((item) => (
                  <span
                    key={item.label}
                    className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm flex items-center gap-1.5"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 2. Backend & Database (Span 5) */}
          {isVisible('backend') && (
            <div className="lg:col-span-5 p-space-lg lg:p-space-xl rounded-xl bg-surface-container backdrop-blur-xl shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex items-center gap-space-md mb-6">
                  <div className="w-12 h-12 rounded-lg bg-secondary-container/20 flex items-center justify-center text-secondary shadow-sm">
                    <span className="material-symbols-outlined text-2xl">dns</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
                      সার্ভার ও স্টোরেজ
                    </span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      ব্যাকএন্ড ও ডেটাবেজ
                    </h2>
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  হাই-কনকারেন্সি এপিআই আর্কিটেকচার এবং ফল্ট-টলারেন্ট ডেটাবেজ স্কেলিং এ দক্ষ।
                </p>

                <div className="grid grid-cols-2 gap-space-sm mb-6">
                  <div className="p-3.5 rounded-lg bg-surface-container-low shadow-sm flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-xl">layers</span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        Node.js
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Express.js
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-low shadow-sm flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-xl">
                      database
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        PostgreSQL
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Prisma ORM
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-low shadow-sm flex items-center gap-3">
                    <span className="material-symbols-outlined text-tertiary text-xl">hub</span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        MongoDB
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        NoSQL Clusters
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-low shadow-sm flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-xl">code</span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        Python
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Django / FastAPI
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-space-md rounded-lg bg-surface-container-lowest flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">
                    sync_alt
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    RESTful APIs &amp; GraphQL
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  ৯৫% কার্যক্ষমতা
                </span>
              </div>
            </div>
          )}

          {/* 3. CMS & eCommerce (Span 4) */}
          {isVisible('all') && (
            <div className="lg:col-span-4 p-space-lg lg:p-space-xl rounded-xl bg-surface-container backdrop-blur-xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-space-md mb-6">
                  <div className="w-12 h-12 rounded-lg bg-tertiary-container/20 flex items-center justify-center text-tertiary shadow-sm">
                    <span className="material-symbols-outlined text-2xl">shopping_cart</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">
                      ই-কমার্স সল্যুশন
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">
                      সিএমএস ও শপ
                    </h2>
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  দ্রুততম সময়ে ক্লায়েন্ট-ম্যানেজেবল প্ল্যাটফর্ম ও সেলস-ফানেল ইন্টিগ্রেশন।
                </p>
                <div className="flex flex-col gap-3">
                  {[
                    {
                      name: 'WordPress & Custom Plugin',
                      badge: 'এক্সপার্ট',
                      color: 'text-tertiary',
                    },
                    {
                      name: 'WooCommerce Engine',
                      badge: 'ফুল সেটআপ',
                      color: 'text-secondary',
                    },
                    {
                      name: 'Shopify Liquid / Store',
                      badge: 'কাস্টম থিম',
                      color: 'text-primary',
                    },
                    {
                      name: 'Strapi Headless CMS',
                      badge: 'হেডলেস স্ট্যাক',
                      color: 'text-tertiary',
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low"
                    >
                      <span className="font-label-md text-label-md text-on-surface">
                        {item.name}
                      </span>
                      <span className={`font-label-sm text-label-sm ${item.color}`}>
                        {item.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-base text-tertiary">
                  check_circle
                </span>
                <span>পেমেন্ট গেটওয়ে (bKash, SSLCommerz, Stripe) রেডি</span>
              </div>
            </div>
          )}

          {/* 4. UI/UX Design & Architecture (Span 4) */}
          {isVisible('all') && (
            <div className="lg:col-span-4 p-space-lg lg:p-space-xl rounded-xl bg-surface-container-high backdrop-blur-xl shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex items-center gap-space-md mb-6">
                  <div className="w-12 h-12 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary shadow-sm">
                    <span className="material-symbols-outlined text-2xl">architecture</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                      ডিজাইন কৌশল
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">
                      UI/UX ও আর্কিটেকচার
                    </h2>
                  </div>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="p-3.5 rounded-lg bg-surface-container-lowest flex items-start gap-3">
                    <span className="material-symbols-outlined text-secondary mt-0.5">draw</span>
                    <div>
                      <h3 className="font-label-md text-label-md text-on-surface font-semibold">
                        Figma &amp; Prototyping
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        কম্পোনেন্ট বেসড ডিজাইন সিস্টেম ও ইন্টারঅ্যাক্টিভ ওয়্যারফ্রেম
                      </p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-lowest flex items-start gap-3">
                    <span className="material-symbols-outlined text-tertiary mt-0.5">
                      devices
                    </span>
                    <div>
                      <h3 className="font-label-md text-label-md text-on-surface font-semibold">
                        Responsive &amp; Fluid Web
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        মোবাইল থেকে আল্ট্রা-ওয়াইড স্ক্রিনের জন্য উপযুক্ত অ্যাডাপ্টিভ ডিজাইন
                      </p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-lowest flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary mt-0.5">
                      clean_hands
                    </span>
                    <div>
                      <h3 className="font-label-md text-label-md text-on-surface font-semibold">
                        Clean Code Architecture
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        মডুলার স্ট্রাকচার, রিইউজেবল প্যাটার্ন এবং সহজ ডকুমেন্টেশন
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                <span>ডিজাইন ফিডেলিটি</span>
                <span className="text-primary font-semibold">১০০% পিক্সেল পারফেক্ট</span>
              </div>
            </div>
          )}

          {/* 5. DevOps & Tools (Span 4) */}
          {isVisible('devops') && (
            <div className="lg:col-span-4 p-space-lg lg:p-space-xl rounded-xl bg-surface-container backdrop-blur-xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-space-md mb-6">
                  <div className="w-12 h-12 rounded-lg bg-secondary-container/20 flex items-center justify-center text-secondary shadow-sm">
                    <span className="material-symbols-outlined text-2xl">cloud_done</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
                      ডিপ্লয়মেন্ট ও স্কেলিং
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">
                      ডিভঅপস ও ক্লাউড
                    </h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-6">
                  <div className="p-3 rounded-lg bg-surface-container-low text-center">
                    <span className="material-symbols-outlined text-primary mb-1 text-2xl">
                      deployed_code
                    </span>
                    <p className="font-label-md text-label-md text-on-surface">Docker</p>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low text-center">
                    <span className="material-symbols-outlined text-secondary mb-1 text-2xl">
                      terminal
                    </span>
                    <p className="font-label-md text-label-md text-on-surface">
                      Git &amp; GitHub
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low text-center">
                    <span className="material-symbols-outlined text-tertiary mb-1 text-2xl">
                      cloud_sync
                    </span>
                    <p className="font-label-md text-label-md text-on-surface">
                      AWS &amp; Cloudflare
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low text-center">
                    <span className="material-symbols-outlined text-primary-fixed-dim mb-1 text-2xl">
                      speed
                    </span>
                    <p className="font-label-md text-label-md text-on-surface">
                      Vercel &amp; CI/CD
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
                  <div className="flex justify-between font-label-sm text-label-sm gap-2">
                    <span className="text-on-surface">SEO ও পারফরম্যান্স অপ্টিমাইজেশন</span>
                    <span className="text-tertiary font-bold whitespace-nowrap">শীর্ষ রেটিং</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    কোর ওয়েব ভাইটালস (LCP, FID, CLS) অপ্টিমাইজেশন ও মেটা স্ট্রাকচার্ড ডেটা।
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm pt-4">
                <span>ক্লাউড আপটাইম</span>
                <span className="text-tertiary font-bold">৯৯.৯% গ্যারান্টিড</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Workflow Strip */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-20 w-full">
        <div className="p-space-xl rounded-xl bg-surface-container-low backdrop-blur-2xl shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-space-lg">
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              উন্নত কাজের পদ্ধতি
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              আপনার প্রজেক্টের জন্য সঠিক স্ট্যাক নির্বাচন করতে চান?
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              প্রতিটি অ্যাপ্লিকেশনের চাহিদা অনন্য। বাজেট, পারফরম্যান্স এবং ট্রাফিকের লক্ষ্য বিবেচনা করে আমি সেরা টেকনোলজি স্ট্যাক সাজিয়ে দিই।
            </p>
          </div>
          <div className="flex items-center gap-space-md flex-shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] cursor-pointer whitespace-nowrap"
            >
              <span>ফ্রি কনসালটেশন নিন</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
