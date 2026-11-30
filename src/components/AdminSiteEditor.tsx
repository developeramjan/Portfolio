import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { DEFAULT_SITE_CONTENT, SiteContent } from '../data/siteContent';
import { PricingPlan, ProjectItem } from '../data/portfolioData';
import {
  resetSiteContentToDefault,
  saveSiteContent,
} from '../services/siteContentService';
import { SITE_CONTENT_LIMITS } from '../utils/siteContentSanitizer';

interface AdminSiteEditorProps {
  user: User;
  siteContent: SiteContent;
  isCustomContent: boolean;
  onNotify: (message: string) => void;
}

type EditorSection = 'brand' | 'contact' | 'projects' | 'services' | 'skills';

const SECTION_TABS: { key: EditorSection; label: string; icon: string }[] = [
  { key: 'brand', label: 'ব্র্যান্ড ও হিরো', icon: 'home' },
  { key: 'contact', label: 'যোগাযোগ তথ্য', icon: 'contact_mail' },
  { key: 'projects', label: 'প্রজেক্টস', icon: 'work' },
  { key: 'services', label: 'সার্ভিস ও প্যাকেজ', icon: 'sell' },
  { key: 'skills', label: 'দক্ষতা ও রিভিউ', icon: 'stars' },
];

export function AdminSiteEditor({
  user,
  siteContent,
  isCustomContent,
  onNotify,
}: AdminSiteEditorProps) {
  const [section, setSection] = useState<EditorSection>('brand');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [techStackText, setTechStackText] = useState(siteContent.brand.techStack.join(', '));
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setDraft(siteContent);
    setTechStackText(siteContent.brand.techStack.join(', '));
  }, [siteContent]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const parsedStack = techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, SITE_CONTENT_LIMITS.maxTechStack);

      const nextContent: SiteContent = {
        ...draft,
        brand: {
          ...draft.brand,
          techStack: parsedStack.length > 0 ? parsedStack : DEFAULT_SITE_CONTENT.brand.techStack,
        },
      };

      await saveSiteContent(user, nextContent);
      onNotify('পুরো ওয়েবসাইটের পরিবর্তন লাইভ ডাটাবেজে সংরক্ষিত হয়েছে');
    } catch {
      onNotify('ওয়েবসাইট কনটেন্ট সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetSiteContentToDefault();
      setConfirmReset(false);
      onNotify('ওয়েবসাইট কনটেন্ট ডিফল্ট অবস্থায় রিস্টোর হয়েছে');
    } catch {
      onNotify('রিস্টোর করতে সমস্যা হয়েছে');
    } finally {
      setResetting(false);
    }
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  };

  const addProject = () => {
    if (draft.projects.length >= SITE_CONTENT_LIMITS.maxProjects) return;
    const nextItem: ProjectItem = {
      id: `project-${Date.now()}`,
      title: 'নতুন ওয়েব প্রজেক্ট',
      category: 'ecommerce',
      categoryLabel: 'ই-কমার্স প্ল্যাটফর্ম',
      categoryColor: 'secondary',
      description: 'প্রজেক্টের সংক্ষিপ্ত বিবরণ এখানে লিখুন।',
      fullSummary: 'প্রজেক্টের বিস্তারিত কেস স্টাডি ও আর্কিটেকচার এখানে লিখুন।',
      image: DEFAULT_SITE_CONTENT.projects[0].image,
      alt: 'নতুন প্রজেক্ট প্রিভিউ',
      tags: ['React', 'Tailwind', 'Firebase'],
      client: 'ক্লায়েন্টের নাম',
      duration: '৩ সপ্তাহ',
      metrics: [
        { label: 'স্পিড স্কোর', value: '৯৮/১০০' },
        { label: 'কনভার্সন', value: '+৫০%' },
        { label: 'আপটাইম', value: '৯৯.৯%' },
      ],
      features: ['আধুনিক রেসপন্সিভ ডিজাইন', 'দ্রুতগতির পারফরম্যান্স'],
      liveUrlLabel: 'example.com',
      inquiryTypeValue: 'ecommerce',
    };
    setDraft((prev) => ({ ...prev, projects: [nextItem, ...prev.projects] }));
  };

  const removeProject = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== idx),
    }));
  };

  const updatePlan = (idx: number, patch: Partial<PricingPlan>) => {
    setDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        pricingPlans: prev.services.pricingPlans.map((p, i) =>
          i === idx ? { ...p, ...patch } : p,
        ),
      },
    }));
  };

  const addPlan = () => {
    if (draft.services.pricingPlans.length >= SITE_CONTENT_LIMITS.maxPricingPlans) return;
    const newPlan: PricingPlan = {
      id: `plan-${Date.now()}`,
      kicker: 'কাস্টম প্যাকেজ',
      badge: 'নতুন',
      name: 'নতুন প্যাকেজ',
      subtitle: 'প্যাকেজের সংক্ষিপ্ত বিবরণ',
      price: '৳২০,০০০',
      priceNote: '/ থেকে শুরু',
      featured: false,
      accentColor: 'primary',
      budgetValue: '35k_70k',
      projectTypeValue: 'corporate',
      ctaLabel: 'প্যাকেজ বেছে নিন',
      features: [{ text: 'রেসপন্সিভ ও আধুনিক ডিজাইন', included: true }],
    };
    setDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        pricingPlans: [...prev.services.pricingPlans, newPlan],
      },
    }));
  };

  const removePlan = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        pricingPlans: prev.services.pricingPlans.filter((_, i) => i !== idx),
      },
    }));
  };

  const addTestimonial = () => {
    if (draft.testimonials.length >= SITE_CONTENT_LIMITS.maxTestimonials) return;
    setDraft((prev) => ({
      ...prev,
      testimonials: [
        {
          id: `review-${Date.now()}`,
          initial: 'ক',
          initialColor: 'text-secondary',
          name: 'নতুন ক্লায়েন্ট',
          role: 'প্রতিষ্ঠাতা, কোম্পানি',
          quote: '"চমৎকার কাজ ও সময়মতো ডেলিভারি পেয়েছি!"',
        },
        ...prev.testimonials,
      ],
    }));
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/60';
  const labelClass = 'block font-label-sm text-label-sm text-on-surface-variant mb-1';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-surface-container rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">edit_document</span>
            <span>সম্পূর্ণ ওয়েবসাইট কনটেন্ট এডিটর (Super Admin CMS)</span>
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            {isCustomContent
              ? 'বর্তমানে আপনার কাস্টম ডাটাবেজ কনটেন্ট লাইভ দেখানো হচ্ছে। যেকোনো পরিবর্তন সেভ করলেই সাথে সাথে পুরো সাইটে আপডেট হবে।'
              : 'বর্তমানে ডিফল্ট কনটেন্ট চলছে। নিচে যেকোনো অংশ এডিট করে সেভ করলেই তা লাইভ হয়ে যাবে।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {confirmReset ? (
            <>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl bg-error-container text-on-error-container font-label-sm text-label-sm cursor-pointer"
              >
                {resetting ? 'রিস্টোর হচ্ছে...' : 'হ্যাঁ, ডিফল্ট রিস্টোর করুন'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-label-sm text-label-sm cursor-pointer"
              >
                বাতিল
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm cursor-pointer"
            >
              ডিফল্ট রিস্টোর
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] flex items-center gap-2 cursor-pointer disabled:opacity-70"
          >
            <span className="material-symbols-outlined text-lg">publish</span>
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'ওয়েবসাইটে লাইভ সেভ করুন'}</span>
          </button>
        </div>
      </div>

      {/* Section Sub-Navigation */}
      <div className="flex flex-wrap gap-2 bg-surface-container-low p-2 rounded-xl">
        {SECTION_TABS.map((tab) => {
          const active = section === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSection(tab.key)}
              className={`px-4 py-2.5 rounded-lg font-label-md text-label-md flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: BRAND & HERO */}
      {section === 'brand' && (
        <div className="bg-surface-container rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>ডেভেলপারের নাম (হেডার, প্রোফাইল ও ফুটার)</label>
              <input
                type="text"
                maxLength={120}
                value={draft.brand.developerName}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, developerName: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>সংক্ষিপ্ত পদবি (হেডার)</label>
              <input
                type="text"
                maxLength={120}
                value={draft.brand.roleTitle}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, roleTitle: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>পূর্ণ পদবি (প্রোফাইল কার্ড)</label>
              <input
                type="text"
                maxLength={160}
                value={draft.brand.fullRoleTitle}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, fullRoleTitle: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>প্রোফাইল ছবির URL (https:// বা /assets/...)</label>
              <input
                type="text"
                maxLength={1000}
                value={draft.brand.profilePhoto}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, profilePhoto: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হেডার অ্যাভেইলেবিলিটি ব্যাজ</label>
              <input
                type="text"
                maxLength={60}
                value={draft.brand.availabilityLabel}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, availabilityLabel: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হিরো টপ ব্যাজ</label>
              <input
                type="text"
                maxLength={140}
                value={draft.brand.heroBadge}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, heroBadge: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>হিরো শিরোনাম (প্রথম অংশ)</label>
              <input
                type="text"
                maxLength={120}
                value={draft.brand.heroHeadlinePrefix}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, heroHeadlinePrefix: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হিরো শিরোনাম (হাইলাইট অংশ)</label>
              <input
                type="text"
                maxLength={160}
                value={draft.brand.heroHeadlineHighlight}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, heroHeadlineHighlight: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হিরো শিরোনাম (শেষ অংশ)</label>
              <input
                type="text"
                maxLength={160}
                value={draft.brand.heroHeadlineSuffix}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, heroHeadlineSuffix: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>হিরো সাব-হেডলাইন বিবরণ</label>
            <textarea
              rows={3}
              maxLength={800}
              value={draft.brand.heroSubheadline}
              onChange={(e) =>
                setDraft((p) => ({ ...p, brand: { ...p.brand, heroSubheadline: e.target.value } }))
              }
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>প্রজেক্ট স্লট ব্যানার টেক্সট</label>
              <input
                type="text"
                maxLength={120}
                value={draft.brand.slotRibbonText}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, slotRibbonText: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>ফুটার কপিরাইট টেক্সট</label>
              <input
                type="text"
                maxLength={160}
                value={draft.brand.footerCopyright}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, footerCopyright: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>টেকনোলজি স্ট্যাক ট্যাগ (কমা দিয়ে আলাদা করুন)</label>
            <input
              type="text"
              value={techStackText}
              onChange={(e) => setTechStackText(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-3">
            <h3 className="font-label-lg text-label-lg text-on-surface">
              হোম পেজ পরিসংখ্যান (৪টি কার্ড)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.brand.stats.map((stat, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-surface-container-low space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className={labelClass}>সংখ্যা</label>
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            brand: {
                              ...p.brand,
                              stats: p.brand.stats.map((s, i) =>
                                i === idx ? { ...s, value: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className={labelClass}>শিরোনাম</label>
                      <input
                        type="text"
                        value={stat.title}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            brand: {
                              ...p.brand,
                              stats: p.brand.stats.map((s, i) =>
                                i === idx ? { ...s, title: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>সাব-টেক্সট</label>
                    <input
                      type="text"
                      value={stat.subtitle}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: {
                            ...p.brand,
                            stats: p.brand.stats.map((s, i) =>
                              i === idx ? { ...s, subtitle: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CONTACT */}
      {section === 'contact' && (
        <div className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>হোম পেজ ডাইরেক্ট ইমেইল</label>
              <input
                type="email"
                value={draft.contact.directEmail}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contact: { ...p.contact, directEmail: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>যোগাযোগ ও ফুটার অফিসিয়াল ইমেইল</label>
              <input
                type="email"
                value={draft.contact.officialEmail}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, officialEmail: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হোয়াটসঅ্যাপ প্রদর্শিত নম্বর</label>
              <input
                type="text"
                value={draft.contact.whatsappDisplay}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, whatsappDisplay: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হোয়াটসঅ্যাপ কপি নম্বর (ইংরেজি ফরম্যাট)</label>
              <input
                type="text"
                value={draft.contact.whatsappRaw}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contact: { ...p.contact, whatsappRaw: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>অবস্থান</label>
              <input
                type="text"
                value={draft.contact.location}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contact: { ...p.contact, location: e.target.value } }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>অবস্থান সাব-টেক্সট</label>
              <input
                type="text"
                value={draft.contact.locationSubtitle}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, locationSubtitle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>উন্মুক্ত প্রজেক্ট ব্যাজ</label>
              <input
                type="text"
                value={draft.contact.availabilityPill}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, availabilityPill: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>রিপ্লাই সময় নোট</label>
              <input
                type="text"
                value={draft.contact.replyTimeNote}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, replyTimeNote: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className={labelClass}>হোম পেজ ব্রিফ সেকশন শিরোনাম</label>
              <input
                type="text"
                value={draft.contact.homeBriefTitle}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, homeBriefTitle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হোম পেজ ব্রিফ বিবরণ</label>
              <input
                type="text"
                value={draft.contact.homeBriefSubtitle}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, homeBriefSubtitle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>যোগাযোগ পেজ শিরোনাম (প্রথম অংশ)</label>
              <input
                type="text"
                value={draft.contact.contactHeroTitlePrefix}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, contactHeroTitlePrefix: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>যোগাযোগ পেজ শিরোনাম (হাইলাইট অংশ)</label>
              <input
                type="text"
                value={draft.contact.contactHeroTitleHighlight}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, contactHeroTitleHighlight: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>যোগাযোগ পেজ সাব-হেডলাইন</label>
            <textarea
              rows={2}
              value={draft.contact.contactHeroSubtitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  contact: { ...p.contact, contactHeroSubtitle: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* SECTION 3: PROJECTS */}
      {section === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              প্রজেক্ট তালিকা ({draft.projects.length}/{SITE_CONTENT_LIMITS.maxProjects})
            </h3>
            <button
              type="button"
              onClick={addProject}
              className="px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              <span>নতুন প্রজেক্ট যোগ করুন</span>
            </button>
          </div>

          {draft.projects.map((project, idx) => (
            <div
              key={project.id}
              className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-lg"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-label-lg text-label-lg text-secondary">
                  প্রজেক্ট #{idx + 1}: {project.title}
                </span>
                <button
                  type="button"
                  onClick={() => removeProject(idx)}
                  className="px-3 py-1.5 rounded-lg text-error hover:bg-error-container/30 font-label-sm text-label-sm flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                  <span>মুছুন</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>প্রজেক্টের নাম</label>
                  <input
                    type="text"
                    value={project.title}
                    onChange={(e) => updateProject(idx, { title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ক্যাটাগরি</label>
                  <select
                    value={project.category}
                    onChange={(e) =>
                      updateProject(idx, {
                        category: e.target.value as ProjectItem['category'],
                      })
                    }
                    className={inputClass}
                  >
                    <option value="ecommerce">ই-কমার্স (ecommerce)</option>
                    <option value="saas">SaaS (saas)</option>
                    <option value="corporate">কর্পোরেট (corporate)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>ক্যাটাগরি লেবেল</label>
                  <input
                    type="text"
                    value={project.categoryLabel}
                    onChange={(e) => updateProject(idx, { categoryLabel: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ক্লায়েন্ট</label>
                  <input
                    type="text"
                    value={project.client}
                    onChange={(e) => updateProject(idx, { client: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>সময়কাল</label>
                  <input
                    type="text"
                    value={project.duration}
                    onChange={(e) => updateProject(idx, { duration: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>লাইভ ডোমেইন লেবেল</label>
                  <input
                    type="text"
                    value={project.liveUrlLabel}
                    onChange={(e) => updateProject(idx, { liveUrlLabel: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>ছবির URL</label>
                  <input
                    type="text"
                    value={project.image}
                    onChange={(e) => updateProject(idx, { image: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ট্যাগসমূহ (কমা দিয়ে)</label>
                  <input
                    type="text"
                    value={project.tags.join(', ')}
                    onChange={(e) =>
                      updateProject(idx, {
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>সংক্ষিপ্ত বিবরণ (কার্ড)</label>
                <textarea
                  rows={2}
                  value={project.description}
                  onChange={(e) => updateProject(idx, { description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>বিস্তারিত কেস স্টাডি (মডাল ও প্রজেক্ট পেজ)</label>
                <textarea
                  rows={2}
                  value={project.fullSummary}
                  onChange={(e) => updateProject(idx, { fullSummary: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>মূল ফিচারসমূহ (প্রতি লাইনে একটি)</label>
                <textarea
                  rows={3}
                  value={project.features.join('\n')}
                  onChange={(e) =>
                    updateProject(idx, {
                      features: e.target.value
                        .split('\n')
                        .map((f) => f.trim())
                        .filter(Boolean),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: SERVICES & PRICING */}
      {section === 'services' && (
        <div className="space-y-6">
          <div className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              সার্ভিস পেজ হেডার
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>ব্যাজ টেক্সট</label>
                <input
                  type="text"
                  value={draft.services.heroBadge}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      services: { ...p.services, heroBadge: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>মূল শিরোনাম</label>
                <input
                  type="text"
                  value={draft.services.heroTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      services: { ...p.services, heroTitle: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>সাব-হেডলাইন</label>
              <textarea
                rows={2}
                value={draft.services.heroSubtitle}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    services: { ...p.services, heroSubtitle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                প্রাইসিং প্যাকেজসমূহ ({draft.services.pricingPlans.length})
              </h3>
              <button
                type="button"
                onClick={addPlan}
                className="px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>নতুন প্যাকেজ যোগ করুন</span>
              </button>
            </div>

            {draft.services.pricingPlans.map((plan, idx) => (
              <div
                key={plan.id}
                className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-label-lg text-label-lg text-primary">
                    প্যাকেজ #{idx + 1}: {plan.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(plan.featured)}
                        onChange={(e) => updatePlan(idx, { featured: e.target.checked })}
                      />
                      <span>জনপ্রিয় হাইলাইট</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removePlan(idx)}
                      className="px-3 py-1.5 rounded-lg text-error hover:bg-error-container/30 font-label-sm text-label-sm cursor-pointer"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>প্যাকেজের নাম</label>
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) => updatePlan(idx, { name: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>মূল্য (উদাঃ ৳২৫,০০০)</label>
                    <input
                      type="text"
                      value={plan.price}
                      onChange={(e) => updatePlan(idx, { price: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>মূল্য নোট</label>
                    <input
                      type="text"
                      value={plan.priceNote}
                      onChange={(e) => updatePlan(idx, { priceNote: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>কিকার লেবেল</label>
                    <input
                      type="text"
                      value={plan.kicker}
                      onChange={(e) => updatePlan(idx, { kicker: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>ব্যাজ</label>
                    <input
                      type="text"
                      value={plan.badge}
                      onChange={(e) => updatePlan(idx, { badge: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>বাটন টেক্সট</label>
                    <input
                      type="text"
                      value={plan.ctaLabel}
                      onChange={(e) => updatePlan(idx, { ctaLabel: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>সাবটাইটেল</label>
                  <input
                    type="text"
                    value={plan.subtitle}
                    onChange={(e) => updatePlan(idx, { subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    ফিচারসমূহ (প্রতি লাইনে একটি; না থাকলে শুরুতে `- ` লিখুন)
                  </label>
                  <textarea
                    rows={4}
                    value={plan.features
                      .map((f) => (f.included ? f.text : `- ${f.text}`))
                      .join('\n')}
                    onChange={(e) =>
                      updatePlan(idx, {
                        features: e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line) =>
                            line.startsWith('- ')
                              ? { text: line.slice(2).trim(), included: false }
                              : { text: line, included: true },
                          ),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              কাজের ধাপসমূহ (Workflow Steps)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.services.workflowSteps.map((step, idx) => (
                <div key={step.num} className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <div className="font-label-sm text-secondary">ধাপ {step.num}</div>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        services: {
                          ...p.services,
                          workflowSteps: p.services.workflowSteps.map((w, i) =>
                            i === idx ? { ...w, title: e.target.value } : w,
                          ),
                        },
                      }))
                    }
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={step.desc}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        services: {
                          ...p.services,
                          workflowSteps: p.services.workflowSteps.map((w, i) =>
                            i === idx ? { ...w, desc: e.target.value } : w,
                          ),
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: SKILLS & TESTIMONIALS */}
      {section === 'skills' && (
        <div className="space-y-6">
          <div className="bg-surface-container rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              দক্ষতা পেজ হেডার ও মেট্রিক্স
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>দক্ষতা শিরোনাম</label>
                <input
                  type="text"
                  value={draft.skills.heroTitle}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, skills: { ...p.skills, heroTitle: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>দক্ষতা বিবরণ</label>
                <input
                  type="text"
                  value={draft.skills.heroSubtitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      skills: { ...p.skills, heroSubtitle: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {draft.skills.metrics.map((m, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-surface-container-low grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelClass}>সংখ্যা</label>
                    <input
                      type="text"
                      value={m.value}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            metrics: p.skills.metrics.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={labelClass}>লেবেল</label>
                    <input
                      type="text"
                      value={m.label}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            metrics: p.skills.metrics.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="font-label-lg text-label-lg text-on-surface">
                ফ্রন্টএন্ড স্কিল প্রোগ্রেস বার
              </h4>
              {draft.skills.frontendSkills.map((sk, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-surface-container-low grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                >
                  <div className="md:col-span-5">
                    <input
                      type="text"
                      value={sk.name}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            frontendSkills: p.skills.frontendSkills.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      value={sk.sub}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            frontendSkills: p.skills.frontendSkills.map((item, i) =>
                              i === idx ? { ...item, sub: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-3 flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sk.percent}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            frontendSkills: p.skills.frontendSkills.map((item, i) =>
                              i === idx ? { ...item, percent: Number(e.target.value) } : item,
                            ),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                    <span className="font-label-md text-secondary">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                ক্লায়েন্ট রিভিউ ({draft.testimonials.length})
              </h3>
              <button
                type="button"
                onClick={addTestimonial}
                className="px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>নতুন রিভিউ যোগ করুন</span>
              </button>
            </div>

            {draft.testimonials.map((review, idx) => (
              <div
                key={review.id}
                className="bg-surface-container rounded-2xl p-5 space-y-3 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-secondary">রিভিউ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        testimonials: p.testimonials.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-error font-label-sm text-label-sm hover:underline cursor-pointer"
                  >
                    মুছুন
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>ক্লায়েন্টের নাম</label>
                    <input
                      type="text"
                      value={review.name}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          testimonials: p.testimonials.map((t, i) =>
                            i === idx
                              ? { ...t, name: e.target.value, initial: e.target.value.charAt(0) || t.initial }
                              : t,
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>পদবি ও প্রতিষ্ঠান</label>
                    <input
                      type="text"
                      value={review.role}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          testimonials: p.testimonials.map((t, i) =>
                            i === idx ? { ...t, role: e.target.value } : t,
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>মতামত</label>
                  <textarea
                    rows={2}
                    value={review.quote}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        testimonials: p.testimonials.map((t, i) =>
                          i === idx ? { ...t, quote: e.target.value } : t,
                        ),
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
