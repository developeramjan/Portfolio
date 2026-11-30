import { DEFAULT_SITE_CONTENT, SiteContent } from '../data/siteContent';
import { PricingPlan, ProjectItem } from '../data/portfolioData';

export const SITE_CONTENT_LIMITS = {
  maxProjects: 30,
  maxTestimonials: 30,
  maxPricingPlans: 12,
  maxWorkflowSteps: 10,
  maxStats: 8,
  maxTechStack: 20,
  maxSkillMetrics: 8,
  maxFrontendSkills: 15,
} as const;

export function sanitizeSafeAssetUrl(url: string, fallback: string): string {
  const trimmed = (url ?? '').trim().slice(0, 1000);
  if (!trimmed) return fallback;
  // Allow root-relative local asset paths (e.g., /assets/...)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function clampString(value: unknown, fallback: string, maxLength: number, minLength = 0): string {
  const str = typeof value === 'string' ? value.trim() : '';
  const safe = str.length >= minLength ? str : fallback;
  return safe.slice(0, maxLength);
}

export function sanitizeSiteContent(input?: Partial<SiteContent> | null): SiteContent {
  const d = DEFAULT_SITE_CONTENT;
  const raw = input ?? {};

  const rawBrand = raw.brand ?? d.brand;
  const stats = Array.isArray(rawBrand.stats)
    ? rawBrand.stats.slice(0, SITE_CONTENT_LIMITS.maxStats).map((s, idx) => {
        const fb = d.brand.stats[idx] ?? { value: '১০+', title: 'মেট্রিক', subtitle: '' };
        return {
          value: clampString(s?.value, fb.value, 40, 1),
          title: clampString(s?.title, fb.title, 80, 1),
          subtitle: clampString(s?.subtitle, fb.subtitle, 120),
        };
      })
    : d.brand.stats;

  const techStack = Array.isArray(rawBrand.techStack)
    ? rawBrand.techStack
        .map((t) => (typeof t === 'string' ? t.trim().slice(0, 40) : ''))
        .filter((t) => t.length > 0)
        .slice(0, SITE_CONTENT_LIMITS.maxTechStack)
    : d.brand.techStack;

  const rawContact = raw.contact ?? d.contact;
  const rawServices = raw.services ?? d.services;

  const pricingPlans: PricingPlan[] = Array.isArray(rawServices.pricingPlans)
    ? rawServices.pricingPlans.slice(0, SITE_CONTENT_LIMITS.maxPricingPlans).map((p, idx) => {
        const fb = d.services.pricingPlans[idx] ?? d.services.pricingPlans[0];
        return {
          id: clampString(p?.id, `plan-${idx + 1}`, 60, 1),
          kicker: clampString(p?.kicker, fb.kicker, 80, 1),
          badge: clampString(p?.badge, fb.badge, 40, 1),
          name: clampString(p?.name, fb.name, 80, 1),
          subtitle: clampString(p?.subtitle, fb.subtitle, 160),
          price: clampString(p?.price, fb.price, 40, 1),
          priceNote: clampString(p?.priceNote, fb.priceNote, 60),
          featured: Boolean(p?.featured),
          accentColor:
            p?.accentColor === 'primary' ||
            p?.accentColor === 'secondary' ||
            p?.accentColor === 'tertiary'
              ? p.accentColor
              : fb.accentColor,
          budgetValue: clampString(p?.budgetValue, fb.budgetValue, 40, 1),
          projectTypeValue: clampString(p?.projectTypeValue, fb.projectTypeValue, 40, 1),
          ctaLabel: clampString(p?.ctaLabel, fb.ctaLabel, 80, 1),
          features: Array.isArray(p?.features)
            ? p.features.slice(0, 12).map((f) => ({
                text: clampString(f?.text, 'ফিচার', 160, 1),
                included: Boolean(f?.included),
              }))
            : fb.features,
        };
      })
    : d.services.pricingPlans;

  const workflowSteps = Array.isArray(rawServices.workflowSteps)
    ? rawServices.workflowSteps.slice(0, SITE_CONTENT_LIMITS.maxWorkflowSteps).map((w, idx) => {
        const fb = d.services.workflowSteps[idx] ?? d.services.workflowSteps[0];
        return {
          num: clampString(w?.num, fb.num, 10, 1),
          icon: clampString(w?.icon, fb.icon, 40, 1),
          color: clampString(w?.color, fb.color, 40, 1),
          title: clampString(w?.title, fb.title, 80, 1),
          desc: clampString(w?.desc, fb.desc, 260, 1),
        };
      })
    : d.services.workflowSteps;

  const projects: ProjectItem[] = Array.isArray(raw.projects)
    ? raw.projects.slice(0, SITE_CONTENT_LIMITS.maxProjects).map((p, idx) => {
        const fb = d.projects[idx] ?? d.projects[0];
        const category =
          p?.category === 'ecommerce' || p?.category === 'saas' || p?.category === 'corporate'
            ? p.category
            : 'ecommerce';
        const categoryColor =
          p?.categoryColor === 'primary' ||
          p?.categoryColor === 'secondary' ||
          p?.categoryColor === 'tertiary'
            ? p.categoryColor
            : category === 'ecommerce'
              ? 'secondary'
              : category === 'saas'
                ? 'tertiary'
                : 'primary';

        return {
          id: clampString(p?.id, `project-${idx + 1}`, 64, 1),
          title: clampString(p?.title, fb.title, 120, 1),
          category,
          categoryLabel: clampString(p?.categoryLabel, fb.categoryLabel, 60, 1),
          categoryColor,
          description: clampString(p?.description, fb.description, 400, 1),
          fullSummary: clampString(p?.fullSummary, fb.fullSummary, 1000, 1),
          image: sanitizeSafeAssetUrl(p?.image ?? '', fb.image),
          alt: clampString(p?.alt, p?.title || fb.alt, 200, 1),
          tags: Array.isArray(p?.tags)
            ? p.tags
                .map((t) => (typeof t === 'string' ? t.trim().slice(0, 40) : ''))
                .filter(Boolean)
                .slice(0, 10)
            : fb.tags,
          client: clampString(p?.client, fb.client, 100, 1),
          duration: clampString(p?.duration, fb.duration, 40, 1),
          metrics: Array.isArray(p?.metrics)
            ? p.metrics.slice(0, 6).map((m) => ({
                label: clampString(m?.label, 'মেট্রিক', 60, 1),
                value: clampString(m?.value, '১০০%', 40, 1),
              }))
            : fb.metrics,
          features: Array.isArray(p?.features)
            ? p.features
                .map((f) => (typeof f === 'string' ? f.trim().slice(0, 180) : ''))
                .filter(Boolean)
                .slice(0, 10)
            : fb.features,
          liveUrlLabel: clampString(p?.liveUrlLabel, fb.liveUrlLabel, 120, 1),
          inquiryTypeValue: clampString(p?.inquiryTypeValue, fb.inquiryTypeValue, 40, 1),
        };
      })
    : d.projects;

  const rawSkills = raw.skills ?? d.skills;
  const skillMetrics = Array.isArray(rawSkills.metrics)
    ? rawSkills.metrics.slice(0, SITE_CONTENT_LIMITS.maxSkillMetrics).map((m, idx) => {
        const fb = d.skills.metrics[idx] ?? d.skills.metrics[0];
        return {
          tag: clampString(m?.tag, fb.tag, 40, 1),
          value: clampString(m?.value, fb.value, 40, 1),
          label: clampString(m?.label, fb.label, 120, 1),
          icon: clampString(m?.icon, fb.icon, 40, 1),
          color:
            m?.color === 'primary' || m?.color === 'secondary' || m?.color === 'tertiary'
              ? m.color
              : fb.color,
        };
      })
    : d.skills.metrics;

  const frontendSkills = Array.isArray(rawSkills.frontendSkills)
    ? rawSkills.frontendSkills.slice(0, SITE_CONTENT_LIMITS.maxFrontendSkills).map((s, idx) => {
        const fb = d.skills.frontendSkills[idx] ?? d.skills.frontendSkills[0];
        const numericPct = Number(s?.percent);
        const percent = Number.isFinite(numericPct)
          ? Math.min(100, Math.max(0, Math.round(numericPct)))
          : fb.percent;
        return {
          name: clampString(s?.name, fb.name, 80, 1),
          sub: clampString(s?.sub, fb.sub, 60),
          percent,
          color:
            s?.color === 'primary' ||
            s?.color === 'secondary' ||
            s?.color === 'tertiary' ||
            s?.color === 'neutral'
              ? s.color
              : fb.color,
        };
      })
    : d.skills.frontendSkills;

  const testimonials = Array.isArray(raw.testimonials)
    ? raw.testimonials.slice(0, SITE_CONTENT_LIMITS.maxTestimonials).map((t, idx) => {
        const fb = d.testimonials[idx] ?? d.testimonials[0];
        const name = clampString(t?.name, fb.name, 80, 1);
        return {
          id: clampString(t?.id, `review-${idx + 1}`, 60, 1),
          initial: clampString(t?.initial, name.charAt(0) || 'ক', 4, 1),
          initialColor: clampString(t?.initialColor, fb.initialColor, 40, 1),
          quote: clampString(t?.quote, fb.quote, 500, 1),
          name,
          role: clampString(t?.role, fb.role, 120, 1),
        };
      })
    : d.testimonials;

  return {
    brand: {
      developerName: clampString(rawBrand.developerName, d.brand.developerName, 120, 1),
      roleTitle: clampString(rawBrand.roleTitle, d.brand.roleTitle, 120, 1),
      fullRoleTitle: clampString(rawBrand.fullRoleTitle, d.brand.fullRoleTitle, 160, 1),
      availabilityLabel: clampString(rawBrand.availabilityLabel, d.brand.availabilityLabel, 60, 1),
      heroBadge: clampString(rawBrand.heroBadge, d.brand.heroBadge, 140, 1),
      heroHeadlinePrefix: clampString(rawBrand.heroHeadlinePrefix, d.brand.heroHeadlinePrefix, 120),
      heroHeadlineHighlight: clampString(
        rawBrand.heroHeadlineHighlight,
        d.brand.heroHeadlineHighlight,
        160,
        1,
      ),
      heroHeadlineSuffix: clampString(rawBrand.heroHeadlineSuffix, d.brand.heroHeadlineSuffix, 160),
      heroSubheadline: clampString(rawBrand.heroSubheadline, d.brand.heroSubheadline, 800, 1),
      slotRibbonText: clampString(rawBrand.slotRibbonText, d.brand.slotRibbonText, 120, 1),
      profilePhoto: sanitizeSafeAssetUrl(rawBrand.profilePhoto, d.brand.profilePhoto),
      logoUrl: sanitizeSafeAssetUrl(rawBrand.logoUrl, d.brand.logoUrl),
      techStack,
      stats,
      footerCopyright: clampString(rawBrand.footerCopyright, d.brand.footerCopyright, 160, 1),
    },
    contact: {
      directEmail: clampString(rawContact.directEmail, d.contact.directEmail, 160, 3),
      officialEmail: clampString(rawContact.officialEmail, d.contact.officialEmail, 160, 3),
      whatsappDisplay: clampString(rawContact.whatsappDisplay, d.contact.whatsappDisplay, 60, 3),
      whatsappRaw: clampString(rawContact.whatsappRaw, d.contact.whatsappRaw, 30, 3),
      location: clampString(rawContact.location, d.contact.location, 120, 1),
      locationSubtitle: clampString(rawContact.locationSubtitle, d.contact.locationSubtitle, 160),
      availabilityPill: clampString(rawContact.availabilityPill, d.contact.availabilityPill, 120),
      replyTimeNote: clampString(rawContact.replyTimeNote, d.contact.replyTimeNote, 120),
      contactHeroTitlePrefix: clampString(
        rawContact.contactHeroTitlePrefix,
        d.contact.contactHeroTitlePrefix,
        140,
      ),
      contactHeroTitleHighlight: clampString(
        rawContact.contactHeroTitleHighlight,
        d.contact.contactHeroTitleHighlight,
        140,
        1,
      ),
      contactHeroSubtitle: clampString(
        rawContact.contactHeroSubtitle,
        d.contact.contactHeroSubtitle,
        500,
      ),
      homeBriefTitle: clampString(rawContact.homeBriefTitle, d.contact.homeBriefTitle, 200, 1),
      homeBriefSubtitle: clampString(
        rawContact.homeBriefSubtitle,
        d.contact.homeBriefSubtitle,
        500,
      ),
    },
    services: {
      heroBadge: clampString(rawServices.heroBadge, d.services.heroBadge, 140),
      heroTitle: clampString(rawServices.heroTitle, d.services.heroTitle, 240, 1),
      heroSubtitle: clampString(rawServices.heroSubtitle, d.services.heroSubtitle, 600),
      pricingPlans,
      workflowSteps,
    },
    projects,
    skills: {
      heroBadge: clampString(rawSkills.heroBadge, d.skills.heroBadge, 120),
      heroTitle: clampString(rawSkills.heroTitle, d.skills.heroTitle, 240, 1),
      heroSubtitle: clampString(rawSkills.heroSubtitle, d.skills.heroSubtitle, 500),
      metrics: skillMetrics,
      frontendSkills,
    },
    testimonials,
  };
}
