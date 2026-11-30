import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_CONTENT } from '../data/siteContent';
import {
  SITE_CONTENT_LIMITS,
  sanitizeSafeAssetUrl,
  sanitizeSiteContent,
} from './siteContentSanitizer';

test('sanitizeSafeAssetUrl allows https and root-relative paths while blocking XSS schemes', () => {
  const fallback = '/assets/default.png';
  assert.equal(sanitizeSafeAssetUrl('/assets/aistudio/avatar.png', fallback), '/assets/aistudio/avatar.png');
  assert.equal(sanitizeSafeAssetUrl('https://example.com/pic.jpg', fallback), 'https://example.com/pic.jpg');
  assert.equal(sanitizeSafeAssetUrl('javascript:alert(1)', fallback), fallback);
  assert.equal(sanitizeSafeAssetUrl('data:text/html,<script>alert(1)</script>', fallback), fallback);
  assert.equal(sanitizeSafeAssetUrl('//evil.example/a.png', fallback), fallback);
});

test('sanitizeSiteContent clamps oversized strings and arrays to Firestore rule boundaries', () => {
  const manyProjects = Array.from({ length: 45 }, (_, i) => ({
    ...DEFAULT_SITE_CONTENT.projects[0],
    id: `p-${i}`,
    title: 'ক'.repeat(200),
    image: 'javascript:alert(1)',
  }));

  const sanitized = sanitizeSiteContent({
    brand: {
      ...DEFAULT_SITE_CONTENT.brand,
      developerName: 'স'.repeat(250),
      profilePhoto: 'javascript:void(0)',
      techStack: Array.from({ length: 30 }, (_, i) => `Tech ${i}`),
    },
    projects: manyProjects,
  });

  assert.equal(sanitized.brand.developerName.length, 120);
  assert.equal(sanitized.brand.profilePhoto, DEFAULT_SITE_CONTENT.brand.profilePhoto);
  assert.equal(sanitized.brand.techStack.length, SITE_CONTENT_LIMITS.maxTechStack);
  assert.equal(sanitized.projects.length, SITE_CONTENT_LIMITS.maxProjects);
  assert.equal(sanitized.projects[0].title.length, 120);
  assert.equal(sanitized.projects[0].image, DEFAULT_SITE_CONTENT.projects[0].image);
});
