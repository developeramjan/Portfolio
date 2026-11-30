import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENCRYPTION_VERSION,
  VAULT_KDF,
  createEncryptionVault,
  decryptWithPrivateKey,
  encryptWithPublicKey,
  importPublicKey,
  unlockPrivateKey,
} from './cryptoVault';

test('createEncryptionVault rejects weak passphrases under 10 chars', async () => {
  await assert.rejects(
    () => createEncryptionVault('short123'),
    /কমপক্ষে 10 অক্ষরের/,
  );
});

test('Zero-Knowledge E2EE vault encrypts and decrypts Bengali inquiries end-to-end', async () => {
  const passphrase = 'MySuperStrongVaultPassphrase#2026!';
  const vault = await createEncryptionVault(passphrase);

  assert.equal(vault.publicDoc.algorithm, ENCRYPTION_VERSION);
  assert.equal(vault.privateDoc.kdf, VAULT_KDF);
  assert.equal(vault.publicDoc.keyFingerprint, vault.privateDoc.keyFingerprint);
  assert.ok(vault.privateDoc.kdfIterations >= 100000);

  // Visitor imports only the public key
  const visitorPublicKey = await importPublicKey(vault.publicDoc.publicKeySpki);

  const sensitiveInquiry = JSON.stringify({
    name: 'সাকিব আহমেদ',
    contact: '01711223344',
    projectType: 'ecommerce',
    budget: '70k_150k',
    timeline: 'urgent',
    details: 'গোপন প্রজেক্ট ব্রিফ: বিকাশ পেমেন্টসহ সম্পূর্ণ ই-কমার্স স্টোর।',
    source: 'home_brief',
  });

  const envelope1 = await encryptWithPublicKey(visitorPublicKey, sensitiveInquiry);
  const envelope2 = await encryptWithPublicKey(visitorPublicKey, sensitiveInquiry);

  // Semantic security: identical plaintext must produce distinct ciphertexts & IVs
  assert.notEqual(envelope1.ciphertext, envelope2.ciphertext);
  assert.notEqual(envelope1.iv, envelope2.iv);
  assert.notEqual(envelope1.encryptedKey, envelope2.encryptedKey);

  // Ciphertext contains zero plaintext PII
  assert.equal(envelope1.ciphertext.includes('সাকিব'), false);
  assert.equal(envelope1.ciphertext.includes('01711223344'), false);
  assert.equal(envelope1.ciphertext.includes('ecommerce'), false);

  // Wrong passphrase fails to unlock private key
  await assert.rejects(
    () => unlockPrivateKey(vault.privateDoc, 'WrongPassphrase!123'),
    /ভুল মাস্টার পাসফ্রেজ/,
  );

  // Correct passphrase unlocks private key and decrypts payload verbatim
  const unlockedPrivateKey = await unlockPrivateKey(vault.privateDoc, passphrase);
  const decrypted = await decryptWithPrivateKey(unlockedPrivateKey, envelope1);
  assert.equal(decrypted, sensitiveInquiry);

  // Tampering with ciphertext fails AES-GCM authentication tag check
  const tampered = {
    ...envelope1,
    ciphertext:
      envelope1.ciphertext.slice(0, -4) +
      (envelope1.ciphertext.endsWith('AAAA') ? 'BBBB' : 'AAAA'),
  };
  await assert.rejects(() => decryptWithPrivateKey(unlockedPrivateKey, tampered));
});
