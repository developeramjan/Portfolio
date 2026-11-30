import { useState, FormEvent } from 'react';
import { User } from 'firebase/auth';
import {
  ENCRYPTION_VERSION,
  MIN_VAULT_PASSPHRASE_LENGTH,
  VAULT_KDF,
  VAULT_KDF_ITERATIONS,
  VaultPrivateDocument,
  createEncryptionVault,
  unlockPrivateKey,
} from '../utils/cryptoVault';
import { saveEncryptionVault } from '../services/vaultService';

interface AdminVaultPanelProps {
  user: User;
  vaultLoading: boolean;
  privateVaultDoc: VaultPrivateDocument | null;
  unlockedPrivateKey: CryptoKey | null;
  legacyInquiryCount: number;
  encryptedInquiryCount: number;
  migratingLegacy: boolean;
  onVaultCreated: (
    privateDoc: VaultPrivateDocument,
    publicKey: CryptoKey,
    privateKey: CryptoKey,
  ) => void;
  onVaultUnlocked: (privateKey: CryptoKey) => void;
  onVaultLocked: () => void;
  onMigrateLegacyInquiries: () => Promise<void>;
  onNotify: (message: string) => void;
}

export function AdminVaultPanel({
  user,
  vaultLoading,
  privateVaultDoc,
  unlockedPrivateKey,
  legacyInquiryCount,
  encryptedInquiryCount,
  migratingLegacy,
  onVaultCreated,
  onVaultUnlocked,
  onVaultLocked,
  onMigrateLegacyInquiries,
  onNotify,
}: AdminVaultPanelProps) {
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInitializeVault = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (passphrase.trim().length < MIN_VAULT_PASSPHRASE_LENGTH) {
      setError(`মাস্টার পাসফ্রেজ কমপক্ষে ${MIN_VAULT_PASSPHRASE_LENGTH} অক্ষরের হতে হবে।`);
      return;
    }
    if (passphrase !== confirmPassphrase) {
      setError('দুইটি পাসফ্রেজ মিলেনি। অনুগ্রহ করে একই পাসফ্রেজ লিখুন।');
      return;
    }

    setBusy(true);
    try {
      const created = await createEncryptionVault(passphrase);
      await saveEncryptionVault(user, created.publicDoc, created.privateDoc);
      onVaultCreated(created.privateDoc, created.publicKey, created.privateKey);
      setPassphrase('');
      setConfirmPassphrase('');
      onNotify('এন্ড-টু-এন্ড এনক্রিপশন ভল্ট সফলভাবে চালু ও আনলক হয়েছে');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'এনক্রিপশন ভল্ট সেটআপ করতে সমস্যা হয়েছে।',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!privateVaultDoc) return;
    setError(null);
    setBusy(true);

    try {
      const key = await unlockPrivateKey(privateVaultDoc, passphrase);
      onVaultUnlocked(key);
      setPassphrase('');
      onNotify('ভল্ট আনলক হয়েছে — এনক্রিপ্টেড ইনকোয়ারি এখন পাঠযোগ্য');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'ভল্ট আনলক করতে সমস্যা হয়েছে।',
      );
    } finally {
      setBusy(false);
    }
  };

  if (vaultLoading) {
    return (
      <div className="bg-surface-container rounded-2xl p-8 flex items-center gap-3 text-on-surface-variant">
        <span className="material-symbols-outlined animate-spin text-primary">
          progress_activity
        </span>
        <span className="font-body-md text-body-md">এনক্রিপশন ভল্ট স্ট্যাটাস যাচাই হচ্ছে...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Architecture Overview Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-surface-container shadow-md space-y-2">
          <div className="flex items-center gap-2 text-tertiary">
            <span className="material-symbols-outlined text-xl">verified_user</span>
            <span className="font-label-md text-label-md font-semibold">
              ডাটাবেজ লেয়ার এনক্রিপশন
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Google Cloud Firestore-এ সকল ডকুমেন্ট স্বয়ংক্রিয়ভাবে AES-256 (At-Rest) এবং TLS 1.3 (In-Transit) এনক্রিপশনে সুরক্ষিত।
          </p>
        </div>

        <div className="p-5 rounded-xl bg-surface-container shadow-md space-y-2">
          <div className="flex items-center gap-2 text-secondary">
            <span className="material-symbols-outlined text-xl">enhanced_encryption</span>
            <span className="font-label-md text-label-md font-semibold">
              জিরো-নলেজ E2EE (ইনকোয়ারি)
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            {privateVaultDoc
              ? `সক্রিয় (${ENCRYPTION_VERSION}) — ক্লায়েন্টের ডেটা ব্রাউজার থেকেই এনক্রিপ্ট হয়ে ডাটাবেজে যায়।`
              : 'চালু করা বাকি — নিচে মাস্টার পাসফ্রেজ সেট করলেই সব ইনকোয়ারি ব্রাউজার থেকে এনক্রিপ্ট হয়ে জমা হবে।'}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-surface-container shadow-md space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-xl">key</span>
            <span className="font-label-md text-label-md font-semibold">
              প্রাইভেট কী সুরক্ষা
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            প্রাইভেট কী {VAULT_KDF} ({VAULT_KDF_ITERATIONS.toLocaleString()} ইটারেশন) + AES-256-GCM দিয়ে লকড; আনলকড কী কেবল র‍্যামে থাকে।
          </p>
        </div>
      </div>

      {/* Main Vault Control Card */}
      {!privateVaultDoc ? (
        <div className="bg-surface-container rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">lock_reset</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                জিরো-নলেজ এনক্রিপশন ভল্ট চালু করুন (প্রথমবার সেটআপ)
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1 leading-relaxed">
                একটি শক্তিশালী মাস্টার পাসফ্রেজ তৈরি করুন। এটি চালু হলে ভিজিটররা ফর্ম সাবমিট করার সাথে সাথেই তাদের নাম, ফোন, ইমেইল ও প্রজেক্টের বিবরণ RSA-OAEP-256 + AES-256-GCM সাইফারটেক্সটে রূপান্তরিত হয়ে ডাটাবেজে সংরক্ষিত হবে—পাসফ্রেজ ছাড়া ডাটাবেজ থেকেও কেউ তা পড়তে পারবে না।
              </p>
            </div>
          </div>

          <form onSubmit={handleInitializeVault} className="space-y-4 max-w-xl">
            <div>
              <label
                htmlFor="vault-setup-pass"
                className="block font-label-md text-label-md text-on-surface mb-1.5"
              >
                মাস্টার ভল্ট পাসফ্রেজ (কমপক্ষে {MIN_VAULT_PASSPHRASE_LENGTH} অক্ষর)
              </label>
              <input
                id="vault-setup-pass"
                type="password"
                autoComplete="new-password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                minLength={MIN_VAULT_PASSPHRASE_LENGTH}
                required
                placeholder="শক্তিশালী পাসফ্রেজ লিখুন..."
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/60 font-body-md text-body-md"
              />
            </div>

            <div>
              <label
                htmlFor="vault-setup-confirm"
                className="block font-label-md text-label-md text-on-surface mb-1.5"
              >
                পাসফ্রেজ নিশ্চিত করুন
              </label>
              <input
                id="vault-setup-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassphrase}
                onChange={(e) => setConfirmPassphrase(e.target.value)}
                minLength={MIN_VAULT_PASSPHRASE_LENGTH}
                required
                placeholder="পুনরায় একই পাসফ্রেজ লিখুন..."
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/60 font-body-md text-body-md"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-surface-container-low text-on-surface-variant font-body-sm text-body-sm flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-lg shrink-0 mt-0.5">
                info
              </span>
              <span>
                সতর্কতা: পাসফ্রেজটি নিরাপদ স্থানে সংরক্ষণ করুন। জিরো-নলেজ নিরাপত্তার কারণে পাসফ্রেজ হারিয়ে গেলে পূর্বের এনক্রিপ্টেড ইনকোয়ারি ডিক্রিপ্ট করা যাবে না।
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-error-container/30 text-error font-body-sm text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg shrink-0">error</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] flex items-center gap-2 cursor-pointer disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-xl">encrypted</span>
              <span>
                {busy ? 'RSA-2048 কী তৈরি হচ্ছে...' : 'এনক্রিপশন ভল্ট চালু করুন'}
              </span>
            </button>
          </form>
        </div>
      ) : !unlockedPrivateKey ? (
        <div className="bg-surface-container rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">lock</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                এনক্রিপশন ভল্ট লকড রয়েছে
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                এনক্রিপ্টেড ক্লায়েন্ট ইনকোয়ারি ও অ্যাডমিন নোট পড়তে আপনার মাস্টার পাসফ্রেজ দিয়ে ভল্ট আনলক করুন।
              </p>
              <div className="mt-2 font-label-sm text-label-sm text-secondary break-all">
                কী ফিঙ্গারপ্রিন্ট: {privateVaultDoc.keyFingerprint.slice(0, 24)}...
              </div>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4 max-w-md">
            <div>
              <label
                htmlFor="vault-unlock-pass"
                className="block font-label-md text-label-md text-on-surface mb-1.5"
              >
                মাস্টার ভল্ট পাসফ্রেজ
              </label>
              <input
                id="vault-unlock-pass"
                type="password"
                autoComplete="current-password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                required
                placeholder="আপনার মাস্টার পাসফ্রেজ লিখুন..."
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/60 font-body-md text-body-md"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-error-container/30 text-error font-body-sm text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg shrink-0">error</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all flex items-center gap-2 cursor-pointer disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-xl">lock_open</span>
              <span>{busy ? 'যাচাই হচ্ছে...' : 'ভল্ট আনলক করুন'}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-surface-container rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-tertiary-container/30 text-tertiary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">verified_user</span>
              </div>
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  জিরো-নলেজ এনক্রিপশন ভল্ট আনলকড ও সক্রিয়
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  এনক্রিপ্টেড ইনকোয়ারি: <strong className="text-tertiary">{encryptedInquiryCount}টি</strong> · পূর্বের সাধারণ ইনকোয়ারি: <strong className="text-secondary">{legacyInquiryCount}টি</strong>
                </p>
                <p className="font-label-sm text-[11px] text-on-surface-variant mt-1 break-all">
                  SHA-256 কী ফিঙ্গারপ্রিন্ট: {privateVaultDoc.keyFingerprint}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onVaultLocked}
              className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-bright font-label-md text-label-md flex items-center gap-2 cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg">lock</span>
              <span>ভল্ট লক করুন</span>
            </button>
          </div>

          {legacyInquiryCount > 0 && (
            <div className="p-5 rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-secondary/25">
              <div className="space-y-1">
                <div className="font-label-lg text-label-lg text-secondary flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">security_update_good</span>
                  <span>ভল্ট চালুর আগের {legacyInquiryCount}টি ইনকোয়ারি পাওয়া গেছে</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  এক ক্লিকে সেগুলোকেও RSA-OAEP-256 + AES-256-GCM এনক্রিপ্ট করে ডাটাবেজ থেকে সব প্লেইনটেক্সট মুছে ফেলুন।
                </p>
              </div>
              <button
                type="button"
                disabled={migratingLegacy}
                onClick={onMigrateLegacyInquiries}
                className="px-5 py-3 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-lg">encrypted</span>
                <span>
                  {migratingLegacy
                    ? 'এনক্রিপ্ট হচ্ছে...'
                    : `সবগুলো (${legacyInquiryCount}টি) এনক্রিপ্ট করুন`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
