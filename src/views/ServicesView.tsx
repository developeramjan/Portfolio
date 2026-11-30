import { BRAND_ASSETS, PageRoute, PricingPlan } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import { ResilientImage } from '../components/ResilientImage';

interface ServicesViewProps {
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
  onSelectPlan: (plan: PricingPlan) => void;
}

export function ServicesView({ siteContent, onNavigate, onSelectPlan }: ServicesViewProps) {
  const { services } = siteContent;
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col w-full overflow-hidden">
      <div className="relative w-full">
        {/* Glow Backdrops */}
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute top-80 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-tertiary/10 rounded-full blur-[130px] pointer-events-none -z-10" />

        {/* Section 1: Hero Banner */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-16 w-full">
          <div className="flex flex-col items-start gap-space-md max-w-4xl">
            <div className="inline-flex items-center gap-2 px-space-md py-1.5 rounded-full bg-surface-container-high/80 backdrop-blur-md">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
              <span className="font-label-sm text-label-sm text-secondary tracking-wide uppercase">
                {services.heroBadge}
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-2">
              {services.heroTitle}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed">
              {services.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('pricing-section')}
                className="px-space-lg py-3 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-[0_0_24px_rgba(99,102,241,0.35)] flex items-center gap-2 cursor-pointer"
              >
                <span>প্যাকেজসমূহ দেখুন</span>
                <span className="material-symbols-outlined text-lg">expand_more</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('workflow-section')}
                className="px-space-lg py-3 rounded-xl bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-container-highest transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>কাজের পদ্ধতি</span>
                <span className="material-symbols-outlined text-lg">alt_route</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: Detailed Service Offerings (Bento Grid) */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12 w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="font-label-md text-label-md text-secondary tracking-widest uppercase">
                পোর্টফোলিও কোর
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">
                স্পেশালাইজড ওয়েব সল্যুশন
              </h2>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              প্রতিটি সল্যুশন অত্যাধুনিক প্রযুক্তি ও ইন্ডাস্ট্রি-স্ট্যান্ডার্ড ফ্রেমওয়ার্ক ব্যবহার করে নির্দিষ্ট ব্যবসায়িক ফলপ্রসূতার জন্য গঠিত।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {/* Service 1: E-commerce (Span 8) */}
            <div className="lg:col-span-8 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg lg:p-space-xl flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="flex items-center justify-between mb-space-md">
                  <div className="w-14 h-14 rounded-xl bg-secondary-container/20 flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-3xl">
                      shopping_cart_checkout
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-surface-container-lowest text-secondary font-label-sm text-label-sm">
                    হাই-কনভার্সন
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  ই-কমার্স ও অনলাইন শপ ডেভেলপমেন্ট
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  পেমেন্ট গেটওয়ে সেটআপ (বিকাশ, নগদ, রকেট, ভিসা/মাস্টারকার্ড), ইনভেন্টরি ম্যানেজমেন্ট, মোবাইল-ফার্স্ট সুপারফাস্ট চেকআউট অভিজ্ঞতা ও অটোমেটেড অর্ডার নোটিফিকেশন।
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                  <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      পেমেন্ট গেটওয়ে
                    </span>
                    <span className="font-label-md text-label-md text-tertiary">
                      বিকাশ/নগদ/কার্ড
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      কার্ট স্পিড
                    </span>
                    <span className="font-label-md text-label-md text-secondary">
                      &lt;১ সেকেন্ড রিঅ্যাক্ট
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1 col-span-2 sm:col-span-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      ম্যানেজমেন্ট
                    </span>
                    <span className="font-label-md text-label-md text-primary">
                      ফুল সেলস ড্যাশবোর্ড
                    </span>
                  </div>
                </div>
              </div>
              <div className="relative w-full h-44 rounded-lg overflow-hidden bg-surface-container-lowest flex items-center justify-center">
                <ResilientImage
                  src={BRAND_ASSETS.serviceEcommercePreview}
                  alt="ই-কমার্স আর্কিটেকচার প্রিভিউ"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  fallbackIcon="shopping_cart"
                  fallbackLabel="ই-কমার্স আর্কিটেকচার প্রিভিউ"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent" />
                <span className="absolute bottom-3 left-4 font-label-sm text-label-sm text-on-surface-variant">
                  ই-কমার্স আর্কিটেকচার প্রিভিউ
                </span>
              </div>
            </div>

            {/* Service 2: Landing Page (Span 4) */}
            <div className="lg:col-span-4 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="w-14 h-14 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary mb-space-md">
                  <span className="material-symbols-outlined text-3xl">rocket_launch</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  হাই-কনভার্টিং ল্যান্ডিং পেজ
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  আধুনিক অ্যানিমেশন, লিড জেনারেশন ফর্ম, সেলস বুস্ট করার নিখুঁত ইউজার এক্সপেরিয়েন্স ও স্পিড অপ্টিমাইজেশন যা বিজ্ঞাপনের রিটার্ন অন অ্যাড স্পেন্ড (ROAS) বাড়ায়।
                </p>
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    লিড ক্যাপচার রেট
                  </span>
                  <span className="font-label-md text-label-md text-tertiary">+৪৫% বৃদ্ধি</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    মোবাইল রেসপনসিভ
                  </span>
                  <span className="font-label-md text-label-md text-secondary">
                    ১০০% ফ্লুইড
                  </span>
                </div>
              </div>
            </div>

            {/* Service 3: Corporate & Brand (Span 4) */}
            <div className="lg:col-span-4 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="w-14 h-14 rounded-xl bg-tertiary-container/20 flex items-center justify-center text-tertiary mb-space-md">
                  <span className="material-symbols-outlined text-3xl">domain</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  কর্পোরেট ও ব্র্যান্ড ওয়েবসাইট
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  প্রফেশনাল কোম্পানি প্রোফাইল, সার্ভিস ক্যাটালগ, ক্লায়েন্ট পোর্টাল ও এসইও (SEO) ফ্রেন্ডলি আর্কিটেকচার—যা বিশ্বমঞ্চে আপনার ব্র‍্যান্ডের বিশ্বাসযোগ্যতা বহুগুণ বাড়ায়।
                </p>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-tertiary text-lg">
                    verified
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">
                    সার্চ ইঞ্জিন র‍্যাংকিং
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  গুগল ও বিং-এর জন্য মেটা ও সেমান্টিক ট্যাগযুক্ত ফুল স্ট্রাকচার্ড ডেটা।
                </p>
              </div>
            </div>

            {/* Service 4: Custom Full-Stack & Dashboards (Span 8) */}
            <div className="lg:col-span-8 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg lg:p-space-xl flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="flex items-center justify-between mb-space-md gap-2">
                  <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-3xl">developer_board</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-surface-container-lowest font-label-sm text-label-sm text-primary">
                      React / Next.js
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-surface-container-lowest font-label-sm text-label-sm text-tertiary">
                      Node.js
                    </span>
                  </div>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  কাস্টম ফুলস্ট্যাক ওয়েব অ্যাপ ও ড্যাশবোর্ড
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  React, Next.js, Node.js দিয়ে স্কেলেবল ব্যাকএন্ড, রিয়েল-টাইম ডেটা অ্যানালিটিক্স ও ইন্টারেক্টিভ এডমিন প্যানেল। জটিল বিজনেস লজিক সমাধান করার জন্য নির্ভরযোগ্য কোডিং স্ট্যান্ডার্ড।
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-surface-container-low flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-secondary text-base">
                      query_stats
                    </span>
                    <span className="font-label-md text-label-md text-on-surface">
                      রিয়েল-টাইম মেট্রিক্স
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Socket.io ও REST/GraphQL এপিআই সংযোগে লাইভ আপডেট সিস্টেম।
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-surface-container-low flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-primary text-base">lock</span>
                    <span className="font-label-md text-label-md text-on-surface">
                      ভূমিকা-ভিত্তিক এক্সেস (RBAC)
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    এডমিন, ম্যানেজার ও গ্রাহকদের জন্য সুনির্দিষ্ট সিকিউর অথেন্টিকেশন।
                  </p>
                </div>
              </div>
            </div>

            {/* Service 5: Redesign & Optimization (Span 6) */}
            <div className="lg:col-span-6 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="w-14 h-14 rounded-xl bg-tertiary/10 flex items-center justify-center text-tertiary mb-space-md">
                  <span className="material-symbols-outlined text-3xl">speed</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  ওয়েবসাইট রিডিজাইন ও স্পিড অপ্টিমাইজেশন
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  পুরনো ও মন্থর সাইটকে আল্ট্রা-মডার্ন ডিজাইন দেওয়া এবং গুগল পেজস্পিডে ৯৫+ স্কোর নিশ্চিতকরণ। কোড কম্প্রেশন ও ইমেজ নেক্সট-জেন ফরম্যাটে রূপান্তর।
                </p>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-surface-container-highest"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="text-tertiary"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray="98, 100"
                        strokeLinecap="round"
                        strokeWidth="3"
                      />
                    </svg>
                    <span className="absolute font-label-sm text-label-sm text-on-surface font-bold">
                      ৯৮
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md text-on-surface">
                      গুগল পেজস্পিড গ্যারান্টি
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Core Web Vitals গ্রিন স্কোর
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-tertiary text-2xl">bolt</span>
              </div>
            </div>

            {/* Service 6: Security & Maintenance (Span 6) */}
            <div className="lg:col-span-6 rounded-xl bg-surface-container/70 backdrop-blur-md p-space-lg flex flex-col justify-between group hover:bg-surface-container-high transition-all duration-300">
              <div>
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-space-md">
                  <span className="material-symbols-outlined text-3xl">security</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                  নিরাপত্তা ও লাইফটাইম মেইনটেন্যান্স
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  নিয়মিত ক্লাউড ব্যাকআপ, সাইবার সিকিউরিটি ও ম্যালওয়্যার গার্ড, প্লাগইন আপডেট এবং ২৪/৭ যেকোনো জরুরি টেকনিক্যাল জটিলতায় দ্রুত সহায়তা।
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-surface-container-low flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-base">
                    cloud_sync
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    অটোমেটিক ব্যাকআপ
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-base">
                    shield
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    SSL ও DDoS গার্ড
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visual Divider */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4">
          <div className="w-full h-px bg-surface-container-highest" />
        </div>

        {/* Section 3: Development Workflow Steps */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 w-full" id="workflow-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-label-md text-label-md text-secondary tracking-widest uppercase">
              পরিকল্পিত কর্মপদ্ধতি
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">
              ৫টি ধাপে স্বপ্ন থেকে বাস্তবে রূপান্তর
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              স্বচ্ছতা এবং সময়মতো ডেলিভারি নিশ্চিত করতে প্রতিটি প্রজেক্টে একটি আধুনিক এজাইল ফ্রেমওয়ার্ক অনুসরণ করা হয়।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 relative">
            {services.workflowSteps.map((step) => (
              <div
                key={step.num}
                className="p-space-lg rounded-xl bg-surface-container/60 backdrop-blur-md flex flex-col justify-between hover:bg-surface-container-high transition-all duration-300 relative group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`font-headline-md text-headline-md ${step.color} opacity-60 font-bold`}
                  >
                    {step.num}
                  </span>
                  <span className={`material-symbols-outlined ${step.color} text-2xl`}>
                    {step.icon}
                  </span>
                </div>
                <div>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                    {step.title}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Pricing Packages Comparison */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 w-full" id="pricing-section">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-14">
            <span className="font-label-md text-label-md text-tertiary tracking-widest uppercase">
              স্বচ্ছ মূল্য তালিকা
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">
              বাজেট ফ্রেন্ডলি ও ভ্যালু-প্যাকড প্ল্যান
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              আপনার ব্যবসার আকার অনুযায়ী সেরা প্যাকেজটি বেছে নিন। কোনো গোপন চার্জ নেই।
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {services.pricingPlans.map((plan) => {
              const isFeatured = Boolean(plan.featured);
              const priceColor =
                plan.id === 'business-pro'
                  ? 'text-secondary'
                  : plan.id === 'enterprise'
                    ? 'text-tertiary'
                    : 'text-on-surface';

              return (
                <div
                  key={plan.id}
                  className={`rounded-xl backdrop-blur-md p-space-lg lg:p-space-xl flex flex-col justify-between relative transition-all duration-300 ${
                    isFeatured
                      ? 'bg-surface-container-high/90 shadow-[0_0_35px_rgba(99,102,241,0.2)] lg:-mt-4 lg:mb-4'
                      : 'bg-surface-container/60 hover:bg-surface-container-high'
                  }`}
                >
                  {isFeatured && (
                    <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold tracking-wide shadow-md whitespace-nowrap">
                      সর্বাধিক জনপ্রিয়
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`font-label-md text-label-md ${
                          plan.id === 'business-pro'
                            ? 'text-secondary'
                            : plan.id === 'enterprise'
                              ? 'text-tertiary'
                              : 'text-on-surface-variant'
                        }`}
                      >
                        {plan.kicker}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ${
                          isFeatured
                            ? 'bg-surface-container text-secondary'
                            : plan.id === 'enterprise'
                              ? 'bg-surface-container-low text-tertiary'
                              : 'bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    <h3 className="font-headline-md text-headline-md text-on-surface">
                      {plan.name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-6">
                      {plan.subtitle}
                    </p>

                    <div className="flex items-baseline gap-1 mb-6">
                      <span
                        className={`font-display-hero-mobile text-display-hero-mobile font-bold tabular-nums ${priceColor}`}
                      >
                        {plan.price}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {plan.priceNote}
                      </span>
                    </div>

                    <div className="w-full h-px bg-surface-container-highest mb-6" />

                    <ul className="space-y-3.5 mb-8">
                      {plan.features.map((feat) => (
                        <li
                          key={feat.text}
                          className={`flex items-start gap-2.5 ${
                            feat.included ? '' : 'opacity-40'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-base mt-0.5 ${
                              !feat.included
                                ? 'text-outline'
                                : isFeatured
                                  ? 'text-tertiary'
                                  : 'text-secondary'
                            }`}
                          >
                            {feat.included ? 'check_circle' : 'cancel'}
                          </span>
                          <span
                            className={`font-body-sm text-body-sm ${
                              feat.included ? 'text-on-surface' : 'text-on-surface-variant'
                            }`}
                          >
                            {feat.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan)}
                    className={`w-full rounded-lg font-label-md text-label-md text-center transition-all cursor-pointer ${
                      isFeatured
                        ? 'py-3.5 bg-primary text-on-primary hover:bg-primary-container shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                        : 'py-3 bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
                    }`}
                  >
                    {plan.ctaLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5: Trust Banner & Interactive CTA */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 w-full">
          <div className="rounded-xl bg-gradient-to-r from-surface-container-high via-surface-container to-surface-container-high p-8 lg:p-14 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col gap-2 max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 justify-center md:justify-start">
                <span className="material-symbols-outlined text-tertiary">check_circle</span>
                <span className="font-label-sm text-label-sm text-tertiary">
                  নিখুঁত কোডিং কোয়ালিটি ও পারফরম্যান্স গ্যারান্টি
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                আপনার কাঙ্ক্ষিত প্রজেক্টটি শুরু করতে চান?
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                একটি ফ্রি কনসালটেশন কলের মাধ্যমে আপনার প্রজেক্টের বাজেট, সময়সীমা ও টেকনিক্যাল পরিকল্পনা জেনে নিন।
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="w-full sm:w-auto px-space-lg py-3.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.35)] cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-xl">chat</span>
                <span>সরাসরি হোয়াটসঅ্যাপে কথা বলুন</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="w-full sm:w-auto px-space-lg py-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-xl">mail</span>
                <span>ইমেইল পাঠান</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
