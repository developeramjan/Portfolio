import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rules = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('rules use version 2 and enforce default-deny safety net first', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  const defaultDenyIdx = rules.indexOf('match /{document=**}');
  const inquiriesIdx = rules.indexOf('match /inquiries/{inquiryId}');
  assert.ok(defaultDenyIdx !== -1 && defaultDenyIdx < inquiriesIdx);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('rules cover every collection declared in firebase-blueprint.json', () => {
  assert.ok(blueprint.firestore['/inquiries/{inquiryId}']);
  assert.ok(blueprint.firestore['/admins/{adminId}']);
  assert.ok(blueprint.firestore['/security/vault_public']);
  assert.ok(blueprint.firestore['/security/vault_private']);
  assert.ok(blueprint.firestore['/site_content/main']);

  assert.match(rules, /match \/inquiries\/\{inquiryId\}/);
  assert.match(rules, /match \/admins\/\{adminId\}/);
  assert.match(rules, /match \/security\/vault_public/);
  assert.match(rules, /match \/security\/vault_private/);
  assert.match(rules, /match \/site_content\/main/);
});

test('rules synchronize maxLength, kdfIterations, and enum bounds with firebase-blueprint.json', () => {
  const inq = blueprint.entities.Inquiry.properties;
  assert.match(rules, new RegExp(`data\\.ciphertext\\.size\\(\\) <= ${inq.ciphertext.maxLength}`));
  assert.match(rules, new RegExp(`data\\.encryptedKey\\.size\\(\\) <= ${inq.encryptedKey.maxLength}`));
  assert.match(rules, new RegExp(`data\\.name\\.size\\(\\) <= ${inq.name.maxLength}`));
  assert.match(rules, new RegExp(`data\\.details\\.size\\(\\) <= ${inq.details.maxLength}`));

  const vaultPub = blueprint.entities.EncryptionVaultPublic.properties;
  assert.match(rules, new RegExp(`data\\.publicKeySpki\\.size\\(\\) <= ${vaultPub.publicKeySpki.maxLength}`));

  const vaultPriv = blueprint.entities.EncryptionVaultPrivate.properties;
  assert.match(rules, new RegExp(`data\\.encryptedPrivateKey\\.size\\(\\) <= ${vaultPriv.encryptedPrivateKey.maxLength}`));
  assert.match(rules, /data\.kdfIterations >= 100000/);
});

test('Dirty Dozen security invariants are strictly enforced across all collections', () => {
  // Email verification & bootstrapped super admin
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.email == 'itramjanislam@gmail\.com'/);

  // Private key vault strictly isolated to Super Admin and non-deletable
  assert.match(rules, /match \/security\/vault_private\s*\{\s*allow get: if isBootstrappedAdmin\(\);\s*allow list: if false;/);
  assert.match(rules, /match \/security\/vault_public[\s\S]*?allow delete: if false;/);
  assert.match(rules, /match \/security\/vault_private[\s\S]*?allow delete: if false;/);

  // Encrypted inquiry immutability (cannot downgrade or tamper with ciphertext)
  assert.match(rules, /incoming\(\)\.ciphertext == existing\(\)\.ciphertext/);
  assert.match(rules, /incoming\(\)\.encryptedKey == existing\(\)\.encryptedKey/);
  assert.match(rules, /incoming\(\)\.iv == existing\(\)\.iv/);
  assert.match(rules, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);

  // Site Content CMS write strictly locked to Super Admin with bounded arrays
  assert.match(rules, /match \/site_content\/main\s*\{\s*allow get: if true;\s*allow list: if false;\s*allow create: if isBootstrappedAdmin\(\)/);
  assert.match(rules, /data\.projects\.size\(\) <= 30/);
  assert.match(rules, /data\.testimonials\.size\(\) <= 30/);
  assert.match(rules, /data\.updatedBy == request\.auth\.uid/);
});
