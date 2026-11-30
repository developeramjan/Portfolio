import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INQUIRY_LIMITS,
  StoredInquiryRecord,
  computeInquiryStats,
  filterInquiries,
  parseContactChannel,
  sanitizeAdminUpdate,
  validateInquiryInput,
} from './inquiryValidation';

test('validateInquiryInput accepts valid project brief and enforces defaults', () => {
  const result = validateInquiryInput({
    name: '  সাকিব আহমেদ  ',
    contact: '01712345678',
    projectType: 'ecommerce',
    details: 'আমার একটি অনলাইন ফ্যাশন স্টোর দরকার যেখানে বিকাশ পেমেন্ট থাকবে।',
    source: 'home_brief',
  });

  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.payload.name, 'সাকিব আহমেদ');
    assert.equal(result.payload.budget, 'not_specified');
    assert.equal(result.payload.timeline, 'not_specified');
    assert.equal(result.payload.status, 'new');
    assert.equal(result.payload.adminNotes, '');
    assert.equal(result.payload.source, 'home_brief');
  }
});

test('validateInquiryInput rejects empty name, short contact, or short details', () => {
  assert.equal(
    validateInquiryInput({
      name: '   ',
      contact: 'a@b.com',
      projectType: 'landing',
      details: 'Need a site',
      source: 'contact_page',
    }).valid,
    false,
  );

  assert.equal(
    validateInquiryInput({
      name: 'Sakib',
      contact: '01',
      projectType: 'landing',
      details: 'Need a site',
      source: 'contact_page',
    }).valid,
    false,
  );

  assert.equal(
    validateInquiryInput({
      name: 'Sakib',
      contact: '01711111111',
      projectType: 'landing',
      details: 'Hi',
      source: 'contact_page',
    }).valid,
    false,
  );
});

test('validateInquiryInput truncates oversized inputs to blueprint limits', () => {
  const longDetails = 'a'.repeat(INQUIRY_LIMITS.detailsMax + 500);
  const result = validateInquiryInput({
    name: 'n'.repeat(200),
    contact: '01712345678',
    projectType: 'unknown_value',
    details: longDetails,
    source: 'home_brief',
  });

  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.payload.name.length, INQUIRY_LIMITS.nameMax);
    assert.equal(result.payload.details.length, INQUIRY_LIMITS.detailsMax);
    assert.equal(result.payload.projectType, 'other');
  }
});

test('parseContactChannel detects email, BD phone, and Bengali digits for WhatsApp', () => {
  const email = parseContactChannel('client@example.com');
  assert.equal(email.kind, 'email');
  assert.equal(email.mailtoHref, 'mailto:client@example.com');

  const bdPhone = parseContactChannel('01712-345678');
  assert.equal(bdPhone.kind, 'phone');
  assert.equal(bdPhone.whatsappHref, 'https://wa.me/8801712345678');

  const bnPhone = parseContactChannel('০১৭১২৩৪৫৬৭৮');
  assert.equal(bnPhone.kind, 'phone');
  assert.equal(bnPhone.whatsappHref, 'https://wa.me/8801712345678');
});

test('sanitizeAdminUpdate clamps admin notes length and status enum', () => {
  const sanitized = sanitizeAdminUpdate('contacted', 'x'.repeat(2500));
  assert.equal(sanitized.status, 'contacted');
  assert.equal(sanitized.adminNotes.length, INQUIRY_LIMITS.adminNotesMax);
});

test('filterInquiries and computeInquiryStats work accurately', () => {
  const sample: StoredInquiryRecord[] = [
    {
      id: '1',
      name: 'আরিফ',
      contact: '01700000001',
      projectType: 'ecommerce',
      budget: '70k_150k',
      timeline: 'urgent',
      details: 'ই-কমার্স ওয়েবসাইট চাই',
      source: 'home_brief',
      status: 'new',
      adminNotes: '',
      createdAtMs: 1000,
      updatedAtMs: 1000,
    },
    {
      id: '2',
      name: 'রহিম',
      contact: 'rahim@corp.com',
      projectType: 'corporate',
      budget: '35k_70k',
      timeline: 'normal',
      details: 'কর্পোরেট পোর্টফোলিও দরকার',
      source: 'contact_page',
      status: 'contacted',
      adminNotes: 'কল করা হয়েছে',
      createdAtMs: 2000,
      updatedAtMs: 2500,
    },
  ];

  const stats = computeInquiryStats(sample);
  assert.deepEqual(stats, {
    total: 2,
    newCount: 1,
    contactedCount: 1,
    activeOrDoneCount: 0,
  });

  assert.equal(
    filterInquiries(sample, { status: 'new', source: 'all', query: '' }).length,
    1,
  );
  assert.equal(
    filterInquiries(sample, { status: 'all', source: 'contact_page', query: 'rahim' }).length,
    1,
  );
});
