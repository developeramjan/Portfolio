import { useState, useEffect, FormEvent } from 'react';
import { InquirySubmission, PageRoute } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import {
  INQUIRY_LIMITS,
  RawInquiryInput,
  validateInquiryInput,
} from '../utils/inquiryValidation';

export interface InquiryPreset {
  projectType?: string;
  budget?: string;
  note?: string;
}

interface ContactViewProps {
  siteContent: SiteContent;
  preset?: InquiryPreset | null;
  recentSubmissions: InquirySubmission[];
  onSubmitInquiry: (input: RawInquiryInput) => Promise<void>;
  onNavigate: (route: PageRoute) => void;
  onNotify: (message: string) => void;
}

export function ContactView({
  siteContent,
  preset,
  recentSubmissions,
  onSubmitInquiry,
  onNavigate,
  onNotify,
}: ContactViewProps) {
  const { brand, contact: contactInfo } = siteContent;
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [projectType, setProjectType] = useState(preset?.projectType ?? '');
  const [budget, setBudget] = useState(preset?.budget ?? '35k_70k');
  const [timeline, setTimeline] = useState('normal');
  const [details, setDetails] = useState(preset?.note ?? '');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent'>('idle');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (preset) {
      if (preset.projectType) setProjectType(preset.projectType);
      if (preset.budget) setBudget(preset.budget);
      if (preset.note) setDetails(preset.note);
    }
  }, [preset]);

  const handleCopy = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    onNotify(`${label} (${value}) কপি করা হয়েছে`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!projectType) {
      setFormError('অনুগ্রহ করে প্রজেক্টের ধরন নির্বাচন করুন।');
      return;
    }

    const rawInput: RawInquiryInput = {
      name,
      contact,
      projectType,
      budget,
      timeline,
      details,
      source: 'contact_page',
    };
    const check = validateInquiryInput(rawInput);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }

    setStatus('submitting');
    try {
      await onSubmitInquiry(rawInput);
      setStatus('sent');
      setName('');
      setContact('');
      setProjectType('');
      setDetails('');
    } catch {
      setStatus('idle');
      setFormError('বার্তা পাঠাতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div className="relative w-full overflow-hidden">
        {/* Glow Backdrops */}
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-96 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-space-xl">
          {/* Breadcrumb & Top Label */}
          <div className="flex items-center gap-2 mb-space-sm">
            <span className="inline-block w-2 h-2 rounded-full bg-secondary" />
            <span className="font-label-sm text-label-sm text-secondary tracking-wider uppercase">
              সরাসরি সংযোগ • ২৪ ঘণ্টার মধ্যে রেসপন্স
            </span>
          </div>

          {/* Main Header */}
          <div className="max-w-3xl mb-space-xl">
            <h1 className="font-display-hero text-display-hero text-on-surface tracking-tight mb-space-sm">
              {contactInfo.contactHeroTitlePrefix}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">
                {contactInfo.contactHeroTitleHighlight}
              </span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              {contactInfo.contactHeroSubtitle}
            </p>
          </div>

          {/* Two-Column Master Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Left Column: Contact Channels & Trust Metrics (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-space-md">
              {/* Direct Channels Card */}
              <div className="bg-surface-container p-space-lg rounded-xl shadow-xl relative overflow-hidden backdrop-blur-xl">
                <div className="inline-flex items-center gap-2 px-space-md py-1.5 rounded-full bg-tertiary-container/30 mb-space-lg">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary" />
                  </span>
                  <span className="font-label-sm text-label-sm text-tertiary font-medium">
                    {contactInfo.availabilityPill}
                  </span>
                </div>

                <div className="flex flex-col gap-space-md">
                  {/* WhatsApp & Phone */}
                  <button
                    type="button"
                    onClick={() => handleCopy(contactInfo.whatsappRaw, 'হোয়াটসঅ্যাপ নম্বর')}
                    className="w-full text-left flex items-start gap-space-sm p-space-sm rounded-lg bg-surface-container-high/60 hover:bg-surface-container-high transition-all group cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl">chat</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-label-sm text-label-sm text-on-surface-variant block">
                        হোয়াটসঅ্যাপ ও সরাসরি কল (ক্লিক করে কপি করুন)
                      </span>
                      <span className="font-headline-sm text-headline-sm text-on-surface group-hover:text-secondary transition-colors block">
                        {contactInfo.whatsappDisplay}
                      </span>
                      <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-sm">bolt</span>{' '}
                        {contactInfo.replyTimeNote}
                      </span>
                    </div>
                  </button>

                  {/* Email */}
                  <button
                    type="button"
                    onClick={() => handleCopy(contactInfo.officialEmail, 'ইমেইল ঠিকানা')}
                    className="w-full text-left flex items-start gap-space-sm p-space-sm rounded-lg bg-surface-container-high/60 hover:bg-surface-container-high transition-all group cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl">mail</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-label-sm text-label-sm text-on-surface-variant block">
                        ইমেইল করুন (ক্লিক করে কপি করুন)
                      </span>
                      <span className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors truncate block">
                        {contactInfo.officialEmail}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        অফিসিয়াল ও বিজনেস প্রস্তাব
                      </span>
                    </div>
                  </button>

                  {/* Office / Remote Location */}
                  <div className="flex items-start gap-space-sm p-space-sm rounded-lg bg-surface-container-high/60">
                    <div className="w-11 h-11 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl">location_on</span>
                    </div>
                    <div className="min-w-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant block">
                        বর্তমান অবস্থান
                      </span>
                      <span className="font-headline-sm text-headline-sm text-on-surface block">
                        {contactInfo.location}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {contactInfo.locationSubtitle}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Social Media Bar */}
                <div className="mt-space-lg pt-space-md bg-surface-container-low/40 rounded-lg p-space-md">
                  <span className="font-label-sm text-label-sm text-on-surface-variant block mb-space-sm">
                    পোর্টফোলিও ও প্রোফাইল দেখুন:
                  </span>
                  <div className="flex items-center gap-space-sm">
                    <button
                      type="button"
                      aria-label="প্রযুক্তি ও দক্ষতা"
                      onClick={() => onNavigate('skills')}
                      className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface hover:text-secondary hover:bg-surface-bright transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xl">terminal</span>
                    </button>
                    <button
                      type="button"
                      aria-label="প্রজেক্টসমূহ"
                      onClick={() => onNavigate('projects')}
                      className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface hover:text-secondary hover:bg-surface-bright transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xl">work</span>
                    </button>
                    <button
                      type="button"
                      aria-label="সার্ভিসসমূহ"
                      onClick={() => onNavigate('services')}
                      className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface hover:text-secondary hover:bg-surface-bright transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xl">public</span>
                    </button>
                    <button
                      type="button"
                      aria-label="হোম পেজ"
                      onClick={() => onNavigate('home')}
                      className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface hover:text-secondary hover:bg-surface-bright transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xl">tag</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Why Work With Me Card */}
              <div className="bg-surface-container-low p-space-lg rounded-xl shadow-md">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-space-md flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    verified_user
                  </span>
                  <span>কেন আমার সাথে কাজ করবেন?</span>
                </h3>
                <div className="flex flex-col gap-space-sm">
                  {[
                    {
                      icon: 'check',
                      bg: 'bg-tertiary-container/40 text-tertiary',
                      title: 'সময়মত প্রজেক্ট ডেলিভারি',
                      desc: 'কঠোর ডেডলাইন মেনে এবং প্রতিটি মাইলস্টোন যথাসময়ে সম্পন্ন করার নিশ্চয়তা।',
                    },
                    {
                      icon: 'chat_bubble',
                      bg: 'bg-secondary-container/40 text-secondary',
                      title: 'সহজ ও স্বচ্ছ যোগাযোগ',
                      desc: 'প্রজেক্ট চলাকালীন নিয়মিত আপডেট, ভিডিও কল এবং সার্বক্ষণিক সমন্বয়।',
                    },
                    {
                      icon: 'support_agent',
                      bg: 'bg-primary-container/40 text-primary',
                      title: '৩০ দিনের ফ্রি টেকনিক্যাল সাপোর্ট',
                      desc: 'প্রজেক্ট লাইভ হওয়ার পর যেকোনো বাগ ফিক্সিং ও রক্ষণাবেক্ষণে পূর্ণ সহায়তা।',
                    },
                    {
                      icon: 'palette',
                      bg: 'bg-secondary-container/40 text-secondary',
                      title: 'প্রিমিয়াম ও ইউনিক কাস্টম ডিজাইন',
                      desc: 'কোনো রেডি টেমপ্লেট নয়, আপনার ব্র্যান্ডের লক্ষ্য অনুযায়ী সম্পূর্ণ কাস্টম আর্কিটেকচার।',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-space-sm p-space-xs rounded-lg hover:bg-surface-container transition-colors"
                    >
                      <div
                        className={`w-7 h-7 rounded-full ${item.bg} flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        <span className="material-symbols-outlined text-base">{item.icon}</span>
                      </div>
                      <div>
                        <h4 className="font-label-lg text-label-lg text-on-surface">
                          {item.title}
                        </h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mini Client Guarantee Ribbon */}
              <div className="bg-gradient-to-r from-surface-container-high to-surface-container p-space-md rounded-xl flex items-center justify-between gap-space-sm">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-secondary text-3xl">
                    handshake
                  </span>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block">
                      ১০০% সন্তুষ্টি গ্যারান্টি
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      ডিজাইন মনমতো না হওয়া পর্যন্ত রিভিশন
                    </span>
                  </div>
                </div>
                <span className="font-headline-md text-headline-md text-primary font-bold tabular-nums">
                  ১০০%
                </span>
              </div>
            </div>

            {/* Right Column: Interactive Inquiry Form (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-surface-container p-space-lg lg:p-space-xl rounded-xl shadow-2xl relative overflow-hidden">
                {/* Decorative Accent Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-tertiary" />

                <div className="mb-space-md">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface">
                    প্রজেক্ট ইনকোয়ারি ফর্ম
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                    নিচের ফর্মটি পূরণ করুন। আপনার প্রয়োজনীয়তা বুঝে আমি দ্রুত একটি নিখুঁত কর্মপরিকল্পনা ও বাজেট প্রস্তাব তৈরি করে দেব।
                  </p>
                </div>

                <form className="flex flex-col gap-space-md" onSubmit={handleSubmit}>
                  {/* Name & Contact Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div className="flex flex-col gap-1.5">
                      <label
                        className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                        htmlFor="client-name"
                      >
                        <span>আপনার নাম</span>
                        <span className="text-error">*</span>
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-on-surface-variant text-xl">
                          person
                        </span>
                        <input
                          id="client-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md shadow-inner"
                          placeholder="উদাঃ আরিফুল ইসলাম"
                          maxLength={INQUIRY_LIMITS.nameMax}
                          required
                          type="text"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                        htmlFor="client-contact"
                      >
                        <span>আপনার ইমেইল বা ফোন নম্বর</span>
                        <span className="text-error">*</span>
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-on-surface-variant text-xl">
                          contact_mail
                        </span>
                        <input
                          id="client-contact"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md shadow-inner"
                          placeholder="you@domain.com বা ০১৭১..."
                          minLength={INQUIRY_LIMITS.contactMin}
                          maxLength={INQUIRY_LIMITS.contactMax}
                          required
                          type="text"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Website Type Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                      htmlFor="project-type"
                    >
                      <span>আপনি কোন ধরণের ওয়েবসাইট বানাতে চান?</span>
                      <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-on-surface-variant text-xl">
                        web
                      </span>
                      <select
                        id="project-type"
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full bg-surface-container-lowest text-on-surface pl-11 pr-10 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md appearance-none shadow-inner cursor-pointer"
                        required
                      >
                        <option className="bg-surface-container text-on-surface-variant" disabled value="">
                          প্রজেক্টের ধরন নির্বাচন করুন
                        </option>
                        <option className="bg-surface-container text-on-surface" value="ecommerce">
                          ই-কমার্স স্টোর (অনলাইন শপ / পেমেন্ট গেটওয়ে)
                        </option>
                        <option className="bg-surface-container text-on-surface" value="landing">
                          হাই-কনভার্টিং ল্যান্ডিং পেজ
                        </option>
                        <option className="bg-surface-container text-on-surface" value="corporate">
                          কর্পোরেট বা বিজনেস ওয়েবসাইট
                        </option>
                        <option className="bg-surface-container text-on-surface" value="custom_app">
                          কাস্টম ওয়েব অ্যাপ্লিকেশন (SaaS / ড্যাশবোর্ড)
                        </option>
                        <option className="bg-surface-container text-on-surface" value="redesign">
                          বিদ্যমান ওয়েবসাইটের রিডিজাইন ও স্পিড অপটিমাইজেশন
                        </option>
                        <option className="bg-surface-container text-on-surface" value="other">
                          অন্যান্য (বিস্তারিত লিখুন)
                        </option>
                      </select>
                      <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-on-surface-variant pointer-events-none">
                        arrow_drop_down
                      </span>
                    </div>
                  </div>

                  {/* Budget & Timeline Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div className="flex flex-col gap-1.5">
                      <label
                        className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                        htmlFor="budget"
                      >
                        <span>আনুমানিক বাজেট (BDT / USD)</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                          (ঐচ্ছিক)
                        </span>
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-on-surface-variant text-xl">
                          payments
                        </span>
                        <select
                          id="budget"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          className="w-full bg-surface-container-lowest text-on-surface pl-11 pr-10 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md appearance-none shadow-inner cursor-pointer"
                        >
                          <option className="bg-surface-container text-on-surface" value="under_30k">
                            ২০,০০০ - ৩৫,০০০ ৳ (মিনিমাল/ল্যান্ডিং)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="35k_70k">
                            ৩৫,০০০ - ৭০,০০০ ৳ (স্ট্যান্ডার্ড বিজনেস)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="70k_150k">
                            ৭০,০০০ - ১,৫০,০০০ ৳ (ফুল ই-কমার্স / অ্যাপ)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="above_150k">
                            ১,৫০,০০০ ৳+ (লার্জ স্কেল এন্টারপ্রাইজ)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="custom">
                            আলোচনা সাপেক্ষে নির্ধারণ করব
                          </option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-on-surface-variant pointer-events-none">
                          arrow_drop_down
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                        htmlFor="timeline"
                      >
                        <span>প্রত্যাশিত সময়সীমা</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                          (ঐচ্ছিক)
                        </span>
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-on-surface-variant text-xl">
                          schedule
                        </span>
                        <select
                          id="timeline"
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value)}
                          className="w-full bg-surface-container-lowest text-on-surface pl-11 pr-10 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md appearance-none shadow-inner cursor-pointer"
                        >
                          <option className="bg-surface-container text-on-surface" value="urgent">
                            জরুরি (১-২ সপ্তাহ)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="normal">
                            স্বাভাবিক (২-৪ সপ্তাহ)
                          </option>
                          <option className="bg-surface-container text-on-surface" value="relaxed">
                            ১-২ মাস সময় আছে
                          </option>
                          <option className="bg-surface-container text-on-surface" value="planning">
                            এখন কেবল পরিকল্পনা করছি
                          </option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-on-surface-variant pointer-events-none">
                          arrow_drop_down
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Project Description Textarea */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-label-md text-label-md text-on-surface flex items-center gap-1"
                      htmlFor="project-details"
                    >
                      <span>প্রজেক্টের বিস্তারিত বিবরণ ও লক্ষ্য</span>
                      <span className="text-error">*</span>
                    </label>
                    <textarea
                      id="project-details"
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/60 focus:bg-surface-container-low transition-all font-body-md text-body-md shadow-inner resize-y min-h-[120px]"
                      placeholder="আপনার ব্যবসা বা আইডিয়ার সংক্ষিপ্ত বিবরণ দিন। সাইটে কী কী ফিচার বা পেজ থাকতে পারে? কোনো রেফারেন্স সাইটের লিঙ্ক থাকলে তাও শেয়ার করতে পারেন..."
                      minLength={INQUIRY_LIMITS.detailsMin}
                      maxLength={INQUIRY_LIMITS.detailsMax}
                      required
                      rows={4}
                    />
                  </div>

                  {/* Submit Action Button */}
                  <div className="pt-space-xs flex flex-col gap-space-sm">
                    <button
                      disabled={status === 'submitting'}
                      className={`w-full py-3.5 px-space-lg rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary transition-all shadow-[0_0_25px_rgba(99,102,241,0.4)] group active:scale-[0.99] cursor-pointer ${
                        status === 'submitting' ? 'opacity-80 cursor-wait' : ''
                      }`}
                      type="submit"
                    >
                      <span>
                        {status === 'submitting'
                          ? 'ডাটাবেজে পাঠানো হচ্ছে...'
                          : status === 'sent'
                            ? 'বার্তা পাঠানো হয়েছে — নতুন বার্তা পাঠান'
                            : 'বার্তা পাঠান ও ফ্রি কনসালটেশন নিন'}
                      </span>
                      <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                        send
                      </span>
                    </button>

                    {formError && (
                      <div
                        role="alert"
                        className="p-space-md rounded-lg bg-error-container/30 text-error font-body-md text-body-md flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-xl shrink-0">error</span>
                        <span>{formError}</span>
                      </div>
                    )}

                    {status === 'sent' && (
                      <div
                        role="status"
                        className="p-space-md rounded-lg bg-tertiary-container/30 text-tertiary font-body-md text-body-md flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-xl shrink-0">
                          task_alt
                        </span>
                        <span>
                          ধন্যবাদ! আপনার বার্তাটি অ্যাডমিন পোর্টালে সফলভাবে সংরক্ষিত হয়েছে। {brand.developerName} খুব শীঘ্রই আপনার সাথে যোগাযোগ করবেন।
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-2 text-on-surface-variant font-body-sm text-body-sm pt-1">
                      <span className="material-symbols-outlined text-secondary text-base">
                        lock
                      </span>
                      <span>
                        আপনার তথ্য সম্পূর্ণ নিরাপদ ও গোপনীয় থাকবে। কোনো স্প্যাম পাঠানো হবে না।
                      </span>
                    </div>
                  </div>
                </form>
              </div>

              {/* Recent submitted inquiries in this session */}
              {recentSubmissions.length > 0 && (
                <div className="bg-surface-container-low p-6 rounded-xl space-y-3">
                  <h3 className="font-label-lg text-label-lg text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-tertiary">history</span>
                    <span>আপনার পাঠানো সাম্প্রতিক ইনকোয়ারি ({recentSubmissions.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {recentSubmissions.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-lg bg-surface-container flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="font-label-md text-label-md text-on-surface truncate">
                            {item.name} · {item.contact}
                          </div>
                          <div className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            {item.details}
                          </div>
                        </div>
                        <span className="font-label-sm text-label-sm text-tertiary whitespace-nowrap shrink-0">
                          গৃহীত · {item.submittedAt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FAQ Bento Module */}
          <div className="mt-space-xl pt-space-xl">
            <div className="text-center max-w-2xl mx-auto mb-space-lg">
              <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider block mb-1">
                সাধারণ জিজ্ঞাসা
              </span>
              <h3 className="font-headline-lg text-headline-lg text-on-surface">
                প্রজেক্ট সংক্রান্ত সাধারণ প্রশ্নসমূহ
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                কাজ শুরুর আগে সচরাচর যে বিষয়গুলো জানা প্রয়োজন
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              <div className="bg-surface-container-low p-space-md rounded-xl hover:bg-surface-container transition-all">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-lg">credit_card</span>
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">
                  পেমেন্ট সিস্টেম কীভাবে কাজ করে?
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  সাধারণত প্রজেক্ট শুরুর আগে ৫০% অ্যাডভান্স এবং অবশিষ্ট ৫০% কাজ সম্পন্ন ও টেস্ট করার পর সাইট হস্তান্তরের সময় পরিশোধ করতে হয়।
                </p>
              </div>

              <div className="bg-surface-container-low p-space-md rounded-xl hover:bg-surface-container transition-all">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-lg">code</span>
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">
                  ডোমেন ও হোস্টিং কি আপনি দেবেন?
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  হ্যাঁ, প্রয়োজনে সেরা মানের ক্লাউড হোস্টিং ও ডোমেন ক্রয়ে পূর্ণ গাইডলাইন এবং সেটআপ সার্ভিস প্রদান করা হবে।
                </p>
              </div>

              <div className="bg-surface-container-low p-space-md rounded-xl hover:bg-surface-container transition-all">
                <div className="w-8 h-8 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-lg">devices</span>
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">
                  ওয়েবসাইট কি মোবাইলে দ্রুত লোড হবে?
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  অবশ্যই। প্রতিটি ওয়েবসাইটের স্পিড স্কোর ৯০+ এবং শতভাগ মোবাইল ও ট্যাবলেট রেসপন্সিভনেস নিশ্চিত করা হয়।
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
