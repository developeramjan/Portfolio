export type InquiryProjectType =
  | 'ecommerce'
  | 'landing'
  | 'corporate'
  | 'custom_app'
  | 'redesign'
  | 'other';

export type InquiryBudget =
  | 'under_30k'
  | '35k_70k'
  | '70k_150k'
  | 'above_150k'
  | 'custom'
  | 'not_specified';

export type InquiryTimeline =
  | 'urgent'
  | 'normal'
  | 'relaxed'
  | 'planning'
  | 'not_specified';

export type InquirySource = 'home_brief' | 'contact_page';

export type InquiryStatus =
  | 'new'
  | 'contacted'
  | 'in_progress'
  | 'completed'
  | 'archived';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const INQUIRY_LIMITS = {
  nameMin: 1,
  nameMax: 120,
  contactMin: 3,
  contactMax: 160,
  detailsMin: 5,
  detailsMax: 3000,
  adminNotesMax: 2000,
} as const;

export const ALLOWED_PROJECT_TYPES: readonly InquiryProjectType[] = [
  'ecommerce',
  'landing',
  'corporate',
  'custom_app',
  'redesign',
  'other',
];

export const ALLOWED_BUDGETS: readonly InquiryBudget[] = [
  'under_30k',
  '35k_70k',
  '70k_150k',
  'above_150k',
  'custom',
  'not_specified',
];

export const ALLOWED_TIMELINES: readonly InquiryTimeline[] = [
  'urgent',
  'normal',
  'relaxed',
  'planning',
  'not_specified',
];

export const ALLOWED_SOURCES: readonly InquirySource[] = [
  'home_brief',
  'contact_page',
];

export const ALLOWED_STATUSES: readonly InquiryStatus[] = [
  'new',
  'contacted',
  'in_progress',
  'completed',
  'archived',
];

export const PROJECT_TYPE_LABELS: Record<InquiryProjectType, string> = {
  ecommerce: 'ই-কমার্স স্টোর',
  landing: 'ল্যান্ডিং পেজ',
  corporate: 'কর্পোরেট ওয়েবসাইট',
  custom_app: 'কাস্টম ওয়েব অ্যাপ / SaaS',
  redesign: 'রিডিজাইন ও অপ্টিমাইজেশন',
  other: 'অন্যান্য',
};

export const BUDGET_LABELS: Record<InquiryBudget, string> = {
  under_30k: '২০,০০০ - ৩৫,০০০ ৳',
  '35k_70k': '৩৫,০০০ - ৭০,০০০ ৳',
  '70k_150k': '৭০,০০০ - ১,৫০,০০০ ৳',
  above_150k: '১,৫০,০০০ ৳+',
  custom: 'আলোচনা সাপেক্ষে',
  not_specified: 'উল্লেখ করা হয়নি',
};

export const TIMELINE_LABELS: Record<InquiryTimeline, string> = {
  urgent: 'জরুরি (১-২ সপ্তাহ)',
  normal: 'স্বাভাবিক (২-৪ সপ্তাহ)',
  relaxed: '১-২ মাস',
  planning: 'পরিকল্পনা পর্যায়ে',
  not_specified: 'উল্লেখ করা হয়নি',
};

export const SOURCE_LABELS: Record<InquirySource, string> = {
  home_brief: 'হোম ব্রিফ',
  contact_page: 'যোগাযোগ পেজ',
};

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'নতুন',
  contacted: 'যোগাযোগ করা হয়েছে',
  in_progress: 'চলমান',
  completed: 'সম্পন্ন',
  archived: 'আর্কাইভ',
};

export interface RawInquiryInput {
  name: string;
  contact: string;
  projectType: string;
  budget?: string;
  timeline?: string;
  details: string;
  source: InquirySource;
}

export interface SanitizedInquiryPayload {
  name: string;
  contact: string;
  projectType: InquiryProjectType;
  budget: InquiryBudget;
  timeline: InquiryTimeline;
  details: string;
  source: InquirySource;
  status: 'new';
  adminNotes: '';
}

export type ValidationResult =
  | { valid: true; payload: SanitizedInquiryPayload }
  | { valid: false; error: string };

export function validateInquiryInput(input: RawInquiryInput): ValidationResult {
  const name = input.name.trim().slice(0, INQUIRY_LIMITS.nameMax);
  const contact = input.contact.trim().slice(0, INQUIRY_LIMITS.contactMax);
  const details = input.details.trim().slice(0, INQUIRY_LIMITS.detailsMax);

  if (name.length < INQUIRY_LIMITS.nameMin) {
    return { valid: false, error: 'অনুগ্রহ করে আপনার নাম লিখুন।' };
  }
  if (contact.length < INQUIRY_LIMITS.contactMin) {
    return { valid: false, error: 'সঠিক ইমেইল বা ফোন নম্বর দিন (কমপক্ষে ৩ অক্ষর)।' };
  }
  if (details.length < INQUIRY_LIMITS.detailsMin) {
    return {
      valid: false,
      error: 'প্রজেক্ট সম্পর্কে সংক্ষেপে বিস্তারিত লিখুন (কমপক্ষে ৫ অক্ষর)।',
    };
  }

  const projectType: InquiryProjectType = ALLOWED_PROJECT_TYPES.includes(
    input.projectType as InquiryProjectType,
  )
    ? (input.projectType as InquiryProjectType)
    : 'other';

  const budget: InquiryBudget =
    input.budget && ALLOWED_BUDGETS.includes(input.budget as InquiryBudget)
      ? (input.budget as InquiryBudget)
      : 'not_specified';

  const timeline: InquiryTimeline =
    input.timeline && ALLOWED_TIMELINES.includes(input.timeline as InquiryTimeline)
      ? (input.timeline as InquiryTimeline)
      : 'not_specified';

  const source: InquirySource = ALLOWED_SOURCES.includes(input.source)
    ? input.source
    : 'contact_page';

  return {
    valid: true,
    payload: {
      name,
      contact,
      projectType,
      budget,
      timeline,
      details,
      source,
      status: 'new',
      adminNotes: '',
    },
  };
}

export function sanitizeAdminUpdate(
  status: InquiryStatus,
  adminNotes: string,
): { status: InquiryStatus; adminNotes: string } {
  const safeStatus: InquiryStatus = ALLOWED_STATUSES.includes(status) ? status : 'new';
  const safeNotes = adminNotes.trim().slice(0, INQUIRY_LIMITS.adminNotesMax);
  return { status: safeStatus, adminNotes: safeNotes };
}

export interface ContactChannelAction {
  kind: 'email' | 'phone' | 'unknown';
  mailtoHref?: string;
  telHref?: string;
  whatsappHref?: string;
}

export function parseContactChannel(contact: string): ContactChannelAction {
  const trimmed = contact.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return {
      kind: 'email',
      mailtoHref: `mailto:${trimmed}`,
    };
  }

  // Convert Bengali digits to ASCII digits if entered in Bengali
  const ascii = trimmed.replace(/[০-৯]/g, (d) =>
    String('০১২৩৪৫৬৭৮৯'.indexOf(d)),
  );
  const digitsOnly = ascii.replace(/[^\d+]/g, '');
  const numeric = digitsOnly.replace(/^\+/, '');

  if (numeric.length >= 10 && numeric.length <= 15) {
    let waNumber = numeric;
    if (numeric.startsWith('01') && numeric.length === 11) {
      waNumber = `88${numeric}`;
    } else if (numeric.startsWith('00')) {
      waNumber = numeric.slice(2);
    }
    return {
      kind: 'phone',
      telHref: `tel:+${waNumber}`,
      whatsappHref: `https://wa.me/${waNumber}`,
    };
  }

  return { kind: 'unknown' };
}

export interface StoredInquiryRecord {
  id: string;
  name: string;
  contact: string;
  projectType: InquiryProjectType;
  budget: InquiryBudget;
  timeline: InquiryTimeline;
  details: string;
  source: InquirySource;
  status: InquiryStatus;
  adminNotes: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export function filterInquiries(
  items: StoredInquiryRecord[],
  criteria: {
    status: 'all' | InquiryStatus;
    source: 'all' | InquirySource;
    query: string;
  },
): StoredInquiryRecord[] {
  const q = criteria.query.trim().toLowerCase();
  return items.filter((item) => {
    if (criteria.status !== 'all' && item.status !== criteria.status) return false;
    if (criteria.source !== 'all' && item.source !== criteria.source) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.contact.toLowerCase().includes(q) ||
      item.details.toLowerCase().includes(q) ||
      item.adminNotes.toLowerCase().includes(q) ||
      PROJECT_TYPE_LABELS[item.projectType].toLowerCase().includes(q)
    );
  });
}

export function computeInquiryStats(items: StoredInquiryRecord[]) {
  return {
    total: items.length,
    newCount: items.filter((i) => i.status === 'new').length,
    contactedCount: items.filter((i) => i.status === 'contacted').length,
    activeOrDoneCount: items.filter(
      (i) => i.status === 'in_progress' || i.status === 'completed',
    ).length,
  };
}
