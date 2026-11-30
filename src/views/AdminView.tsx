import { useState, useEffect, useMemo } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { PRIMARY_ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import { PageRoute } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import {
  ALLOWED_STATUSES,
  BUDGET_LABELS,
  INQUIRY_LIMITS,
  InquirySource,
  InquiryStatus,
  PROJECT_TYPE_LABELS,
  SOURCE_LABELS,
  STATUS_LABELS,
  TIMELINE_LABELS,
  computeInquiryStats,
  filterInquiries,
  parseContactChannel,
} from '../utils/inquiryValidation';
import { VaultPrivateDocument } from '../utils/cryptoVault';
import {
  DecryptedInquiryView,
  RawFirestoreInquiryDoc,
  decryptRawInquiry,
  deleteInquiryById,
  isVerifiedAdminUser,
  migrateLegacyInquiryToEncrypted,
  subscribeToRawInquiries,
  syncAdminProfile,
  updateInquiryFollowUp,
} from '../services/inquiryService';
import {
  fetchPrivateVaultEnvelope,
  fetchPublicVault,
} from '../services/vaultService';
import { AdminSiteEditor } from '../components/AdminSiteEditor';
import { AdminVaultPanel } from '../components/AdminVaultPanel';

interface AdminViewProps {
  user: User | null;
  authReady: boolean;
  siteContent: SiteContent;
  isCustomContent: boolean;
  onNavigate: (route: PageRoute) => void;
  onNotify: (message: string) => void;
}

type AdminTab = 'inquiries' | 'cms' | 'vault';

function formatDateTimeBn(ms: number): string {
  try {
    return new Date(ms).toLocaleString('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function getStatusColorClass(status: InquiryStatus): string {
  switch (status) {
    case 'new':
      return 'text-secondary bg-secondary/15';
    case 'contacted':
      return 'text-primary bg-primary/15';
    case 'in_progress':
      return 'text-tertiary bg-tertiary/15';
    case 'completed':
      return 'text-tertiary bg-tertiary-container/30';
    case 'archived':
      return 'text-on-surface-variant bg-surface-container-highest';
  }
}

export function AdminView({
  user,
  authReady,
  siteContent,
  isCustomContent,
  onNavigate,
  onNotify,
}: AdminViewProps) {
  const isAdmin = isVerifiedAdminUser(user);

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [rawInquiries, setRawInquiries] = useState<RawFirestoreInquiryDoc[]>([]);
  const [inquiries, setInquiries] = useState<DecryptedInquiryView[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Zero-Knowledge Vault state (private key held strictly in React memory)
  const [vaultLoading, setVaultLoading] = useState(false);
  const [privateVaultDoc, setPrivateVaultDoc] = useState<VaultPrivateDocument | null>(null);
  const [vaultPublicKey, setVaultPublicKey] = useState<CryptoKey | null>(null);
  const [unlockedPrivateKey, setUnlockedPrivateKey] = useState<CryptoKey | null>(null);
  const [migratingLegacy, setMigratingLegacy] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | InquirySource>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Subscribe to inquiries & load encryption vault metadata when verified Super Admin signs in
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setRawInquiries([]);
      setInquiries([]);
      setPrivateVaultDoc(null);
      setVaultPublicKey(null);
      setUnlockedPrivateKey(null);
      setLoadingData(false);
      setVaultLoading(false);
      return;
    }

    setLoadingData(true);
    setVaultLoading(true);
    setDataError(null);

    syncAdminProfile(user).catch((err) => {
      console.error('Admin profile sync warning:', err);
    });

    Promise.all([fetchPrivateVaultEnvelope(), fetchPublicVault()])
      .then(([privDoc, pubLoaded]) => {
        setPrivateVaultDoc(privDoc);
        setVaultPublicKey(pubLoaded?.publicKey ?? null);
      })
      .catch((err) => {
        console.error('Vault load warning:', err);
      })
      .finally(() => {
        setVaultLoading(false);
      });

    const unsubscribe = subscribeToRawInquiries(
      (records) => {
        setRawInquiries(records);
        setLoadingData(false);
        setDataError(null);
      },
      (err) => {
        setLoadingData(false);
        setDataError(err.message);
      },
    );

    return () => unsubscribe();
  }, [authReady, user, isAdmin]);

  // Decrypt inquiries in memory whenever raw records or vault key change
  useEffect(() => {
    let cancelled = false;
    Promise.all(rawInquiries.map((raw) => decryptRawInquiry(raw, unlockedPrivateKey))).then(
      (views) => {
        if (!cancelled) {
          setInquiries(views);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [rawInquiries, unlockedPrivateKey]);

  const stats = useMemo(() => computeInquiryStats(inquiries), [inquiries]);
  const encryptedCount = useMemo(
    () => inquiries.filter((i) => i.isEncrypted).length,
    [inquiries],
  );
  const legacyCount = useMemo(
    () => inquiries.filter((i) => !i.isEncrypted).length,
    [inquiries],
  );
  const lockedCount = useMemo(
    () => inquiries.filter((i) => i.decryptionState === 'locked').length,
    [inquiries],
  );

  const filteredInquiries = useMemo(
    () =>
      filterInquiries(inquiries, {
        status: statusFilter,
        source: sourceFilter,
        query: searchQuery,
      }) as DecryptedInquiryView[],
    [inquiries, statusFilter, sourceFilter, searchQuery],
  );

  const selectedInquiry = useMemo(() => {
    if (!selectedId) return filteredInquiries[0] ?? null;
    return (
      filteredInquiries.find((i) => i.id === selectedId) ??
      inquiries.find((i) => i.id === selectedId) ??
      filteredInquiries[0] ??
      null
    );
  }, [selectedId, filteredInquiries, inquiries]);

  useEffect(() => {
    if (selectedInquiry) {
      setDraftStatus(selectedInquiry.status);
      setDraftNotes(selectedInquiry.adminNotes);
      setConfirmDeleteId(null);
    }
  }, [selectedInquiry?.id, selectedInquiry?.status, selectedInquiry?.adminNotes]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('লগইন পপআপটি বন্ধ করা হয়েছে। আবার চেষ্টা করুন।');
      } else if (msg.includes('popup-blocked')) {
        setAuthError('ব্রাউজার পপআপ ব্লক করেছে। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।');
      } else {
        setAuthError('Google লগইন সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      setUnlockedPrivateKey(null);
      await signOut(auth);
      setSelectedId(null);
      onNotify('অ্যাডমিন অ্যাকাউন্ট থেকে সফলভাবে লগআউট হয়েছে');
    } catch {
      onNotify('লগআউট করতে সমস্যা হয়েছে');
    }
  };

  const handleSaveFollowUp = async () => {
    if (!selectedInquiry) return;
    if (selectedInquiry.isEncrypted && selectedInquiry.decryptionState === 'locked') {
      onNotify('আগে এনক্রিপশন ভল্ট আনলক করুন');
      return;
    }
    setSavingUpdate(true);
    try {
      await updateInquiryFollowUp(
        selectedInquiry,
        draftStatus,
        draftNotes,
        vaultPublicKey,
      );
      onNotify(
        selectedInquiry.isEncrypted
          ? 'স্ট্যাটাস ও এনক্রিপ্টেড ফলো-আপ নোট সংরক্ষিত হয়েছে'
          : 'ইনকোয়ারি স্ট্যাটাস ও ফলো-আপ নোট সংরক্ষিত হয়েছে',
      );
    } catch {
      onNotify('আপডেট সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleMigrateLegacyInquiries = async () => {
    if (!vaultPublicKey) {
      onNotify('এনক্রিপশন পাবলিক কী পাওয়া যায়নি');
      return;
    }
    const legacyItems = inquiries.filter((i) => !i.isEncrypted);
    if (legacyItems.length === 0) return;

    setMigratingLegacy(true);
    try {
      for (const item of legacyItems) {
        await migrateLegacyInquiryToEncrypted(item, vaultPublicKey);
      }
      onNotify(`${legacyItems.length}টি পুরানো ইনকোয়ারি সফলভাবে এন্ড-টু-এন্ড এনক্রিপ্ট হয়েছে`);
    } catch {
      onNotify('কিছু ইনকোয়ারি এনক্রিপ্ট করতে সমস্যা হয়েছে');
    } finally {
      setMigratingLegacy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteInquiryById(id);
      setConfirmDeleteId(null);
      if (selectedId === id) setSelectedId(null);
      onNotify('ইনকোয়ারিটি মুছে ফেলা হয়েছে');
    } catch {
      onNotify('মুছে ফেলতে সমস্যা হয়েছে');
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyContact = (contactValue: string) => {
    navigator.clipboard?.writeText(contactValue).catch(() => {});
    onNotify(`যোগাযোগের তথ্য (${contactValue}) কপি করা হয়েছে`);
  };

  // 1. Auth initializing state
  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-24 flex items-center justify-center">
        <div className="bg-surface-container rounded-2xl p-8 flex items-center gap-4 shadow-xl">
          <span className="material-symbols-outlined text-primary animate-spin text-2xl">
            progress_activity
          </span>
          <span className="font-body-md text-body-md text-on-surface">
            অ্যাডমিন সেশন যাচাই করা হচ্ছে...
          </span>
        </div>
      </div>
    );
  }

  // 2. Not logged in: Admin Login Gate
  if (!user) {
    return (
      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-24 left-1/3 w-96 h-96 bg-primary-container/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-xl mx-auto px-6 py-20 relative z-10">
          <div className="bg-surface-container p-8 sm:p-10 rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-tertiary" />

            <div className="w-14 h-14 rounded-2xl bg-primary-container/20 text-primary flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-3xl">admin_panel_settings</span>
            </div>

            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">
              সুপার অ্যাডমিন পোর্টাল লগইন
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">
              ক্লায়েন্টদের এনক্রিপ্টেড প্রজেক্ট ব্রিফ দেখা, পুরো ওয়েবসাইটের কনটেন্ট লাইভ আপডেট করা এবং জিরো-নলেজ এনক্রিপশন ভল্ট নিয়ন্ত্রণ করতে আপনার সুপার অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।
            </p>

            <div className="p-4 rounded-xl bg-surface-container-low mb-6 space-y-2">
              <div className="font-label-sm text-label-sm text-on-surface-variant">
                নির্ধারিত সুপার অ্যাডমিন অ্যাকাউন্ট
              </div>
              <div className="font-label-lg text-label-lg text-secondary flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-tertiary">
                  verified_user
                </span>
                <span>{PRIMARY_ADMIN_EMAIL}</span>
              </div>
              <div className="font-body-sm text-[12px] text-on-surface-variant flex items-center gap-1.5 pt-1">
                <span className="material-symbols-outlined text-sm text-primary">
                  enhanced_encryption
                </span>
                <span>AES-256 ডাটাবেজ এনক্রিপশন + RSA-OAEP-256 E2EE ভল্ট</span>
              </div>
            </div>

            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-6 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-[0_0_24px_rgba(99,102,241,0.35)] flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-xl">login</span>
              <span>
                {signingIn ? 'লগইন করা হচ্ছে...' : 'Google দিয়ে অ্যাডমিন লগইন করুন'}
              </span>
            </button>

            {authError && (
              <div className="mt-4 p-3.5 rounded-lg bg-error-container/40 text-error font-body-sm text-body-sm flex items-start gap-2">
                <span className="material-symbols-outlined text-lg shrink-0 mt-0.5">
                  error
                </span>
                <span>{authError}</span>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-surface-container-highest/60 flex items-center justify-between text-body-sm text-on-surface-variant">
              <span>ফায়ারবেজ সিকিউরিটি রুলস ও E2EE সুরক্ষিত</span>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="text-secondary hover:underline font-label-sm cursor-pointer"
              >
                ← হোম পেজে ফিরুন
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Logged in with non-admin account
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20">
        <div className="bg-surface-container p-8 sm:p-10 rounded-2xl shadow-2xl space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-error-container/40 text-error flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">gpp_bad</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            সুপার অ্যাডমিন অনুমোদন নেই
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            আপনি বর্তমানে <strong className="text-on-surface">{user.email}</strong> অ্যাকাউন্ট দিয়ে লগইন আছেন। ওয়েবসাইট এডিট এবং এনক্রিপ্টেড ইনকোয়ারি দেখার অনুমতি শুধুমাত্র নির্ধারিত সুপার অ্যাডমিন (<strong className="text-secondary">{PRIMARY_ADMIN_EMAIL}</strong>)-এর জন্য সংরক্ষিত।
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all cursor-pointer"
            >
              লগআউট করে সঠিক অ্যাকাউন্টে ঢুকুন
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-6 py-3 rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-all cursor-pointer"
            >
              হোম পেজে ফিরুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const contactAction =
    selectedInquiry && selectedInquiry.decryptionState !== 'locked'
      ? parseContactChannel(selectedInquiry.contact)
      : null;

  // 4. Verified Super Admin Dashboard (Inquiries + Full Website CMS + E2EE Vault)
  return (
    <div className="flex flex-col w-full relative overflow-hidden">
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-60 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10 w-full space-y-6">
        {/* Top Super Admin Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-label-sm text-on-surface-variant">
                <span className="text-tertiary font-semibold">সুপার অ্যাডমিন</span>
                <span aria-hidden="true">·</span>
                <span>{user.email}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    unlockedPrivateKey
                      ? 'text-tertiary font-medium'
                      : privateVaultDoc
                        ? 'text-secondary font-medium'
                        : 'text-on-surface-variant'
                  }
                >
                  {unlockedPrivateKey
                    ? 'ভল্ট আনলকড'
                    : privateVaultDoc
                      ? 'ভল্ট লকড'
                      : 'ভল্ট সেটআপ বাকি'}
                </span>
              </div>
              <h1 className="font-headline-md text-headline-md text-on-surface">
                সুপার অ্যাডমিন কন্ট্রোল প্যানেল
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base text-secondary">
                open_in_new
              </span>
              <span>লাইভ ওয়েবসাইট</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-error hover:bg-error-container/20 font-label-md text-label-md transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">logout</span>
              <span>লগআউট</span>
            </button>
          </div>
        </div>

        {/* Main Super Admin Navigation Tabs */}
        <div
          role="tablist"
          aria-label="সুপার অ্যাডমিন সেকশন"
          className="flex flex-wrap items-center gap-2 bg-surface-container-low p-2 rounded-2xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inquiries'}
            onClick={() => setActiveTab('inquiries')}
            className={`px-5 py-3 rounded-xl font-label-md text-label-md flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'inquiries'
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">inbox</span>
            <span>প্রজেক্ট ব্রিফ ও ইনকোয়ারি ({stats.total})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cms'}
            onClick={() => setActiveTab('cms')}
            className={`px-5 py-3 rounded-xl font-label-md text-label-md flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'cms'
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">edit_document</span>
            <span>পুরো ওয়েবসাইট এডিট (CMS)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vault'}
            onClick={() => setActiveTab('vault')}
            className={`px-5 py-3 rounded-xl font-label-md text-label-md flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'vault'
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-lg">enhanced_encryption</span>
            <span>ডাটাবেজ এনক্রিপশন ভল্ট</span>
            {(!privateVaultDoc || lockedCount > 0 || legacyCount > 0) && (
              <span className="w-2 h-2 rounded-full bg-secondary" />
            )}
          </button>
        </div>

        {/* TAB 2: FULL WEBSITE CMS EDITOR */}
        {activeTab === 'cms' && (
          <AdminSiteEditor
            user={user}
            siteContent={siteContent}
            isCustomContent={isCustomContent}
            onNotify={onNotify}
          />
        )}

        {/* TAB 3: ENCRYPTION VAULT */}
        {activeTab === 'vault' && (
          <AdminVaultPanel
            user={user}
            vaultLoading={vaultLoading}
            privateVaultDoc={privateVaultDoc}
            unlockedPrivateKey={unlockedPrivateKey}
            legacyInquiryCount={legacyCount}
            encryptedInquiryCount={encryptedCount}
            migratingLegacy={migratingLegacy}
            onVaultCreated={(privDoc, pubKey, privKey) => {
              setPrivateVaultDoc(privDoc);
              setVaultPublicKey(pubKey);
              setUnlockedPrivateKey(privKey);
            }}
            onVaultUnlocked={(privKey) => setUnlockedPrivateKey(privKey)}
            onVaultLocked={() => {
              setUnlockedPrivateKey(null);
              onNotify('ভল্ট লক করা হয়েছে — প্রাইভেট কী মেমোরি থেকে মুছে ফেলা হয়েছে');
            }}
            onMigrateLegacyInquiries={handleMigrateLegacyInquiries}
            onNotify={onNotify}
          />
        )}

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            {/* Contextual E2EE Banner */}
            {(!privateVaultDoc || lockedCount > 0) && !vaultLoading && (
              <div className="p-4 rounded-xl bg-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-secondary/30">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary text-2xl shrink-0">
                    {privateVaultDoc ? 'lock' : 'enhanced_encryption'}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface">
                    {privateVaultDoc
                      ? `${lockedCount}টি এন্ড-টু-এন্ড এনক্রিপ্টেড ইনকোয়ারি লকড আছে। ডিক্রিপ্ট করে দেখতে এনক্রিপশন ভল্ট আনলক করুন।`
                      : 'জিরো-নলেজ এনক্রিপশন ভল্ট এখনো চালু হয়নি। ভল্ট চালু করলে সব ক্লায়েন্ট ডেটা ব্রাউজার থেকেই RSA-2048 + AES-256-GCM এনক্রিপ্ট হয়ে ডাটাবেজে জমা হবে।'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('vault')}
                  className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  {privateVaultDoc ? 'ভল্ট আনলক করুন' : 'ভল্ট সেটআপ করুন'}
                </button>
              </div>
            )}

            {/* KPI Counter Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-surface-container shadow-md">
                <div className="font-label-sm text-label-sm text-on-surface-variant">
                  মোট ইনকোয়ারি
                </div>
                <div className="font-display-hero-mobile text-display-hero-mobile text-on-surface mt-1 tabular-nums">
                  {stats.total}
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container shadow-md">
                <div className="font-label-sm text-label-sm text-secondary">
                  নতুন (অপেক্ষমাণ)
                </div>
                <div className="font-display-hero-mobile text-display-hero-mobile text-secondary mt-1 tabular-nums">
                  {stats.newCount}
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container shadow-md">
                <div className="font-label-sm text-label-sm text-primary">
                  যোগাযোগ করা হয়েছে
                </div>
                <div className="font-display-hero-mobile text-display-hero-mobile text-primary mt-1 tabular-nums">
                  {stats.contactedCount}
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container shadow-md">
                <div className="font-label-sm text-label-sm text-tertiary">
                  E2EE এনক্রিপ্টেড রেকর্ড
                </div>
                <div className="font-display-hero-mobile text-display-hero-mobile text-tertiary mt-1 tabular-nums">
                  {encryptedCount}
                </div>
              </div>
            </div>

            {/* Search & Filters Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container-low p-4 rounded-xl">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', ...ALLOWED_STATUSES] as const).map((statusKey) => {
                  const active = statusFilter === statusKey;
                  return (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setStatusFilter(statusKey)}
                      className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {statusKey === 'all' ? 'সকল' : STATUS_LABELS[statusKey]}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <select
                  aria-label="সোর্স ফিল্টার"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as 'all' | InquirySource)}
                  className="px-3.5 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-sm text-label-sm focus:outline-none focus:ring-2 focus:ring-primary/60 cursor-pointer"
                >
                  <option value="all">সব সোর্স</option>
                  <option value="home_brief">হোম ব্রিফ</option>
                  <option value="contact_page">যোগাযোগ পেজ</option>
                </select>

                <div className="relative min-w-[240px]">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-lg">
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="নাম, ফোন, ইমেইল খুঁজুন..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/60"
                  />
                </div>
              </div>
            </div>

            {dataError && (
              <div className="p-4 rounded-xl bg-error-container/40 text-error font-body-sm text-body-sm flex items-center gap-3">
                <span className="material-symbols-outlined">warning</span>
                <span>ডাটাবেজ থেকে তথ্য লোড করতে সমস্যা হয়েছে: {dataError}</span>
              </div>
            )}

            {loadingData ? (
              <div className="bg-surface-container rounded-2xl p-12 text-center text-on-surface-variant">
                ইনকোয়ারি তালিকা লোড হচ্ছে...
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="bg-surface-container rounded-2xl p-12 text-center space-y-3">
                <span className="material-symbols-outlined text-4xl text-secondary">inbox</span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  {inquiries.length === 0
                    ? 'এখনো কোনো প্রজেক্ট ইনকোয়ারি জমা পড়েনি'
                    : 'এই ফিল্টারে কোনো ইনকোয়ারি পাওয়া যায়নি'}
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mx-auto">
                  ক্লায়েন্টরা হোম পেজের &ldquo;প্রজেক্ট ব্রিফ পাঠান&rdquo; বা &ldquo;যোগাযোগ&rdquo; ফর্ম সাবমিট করলেই সেগুলো এখানে জমা হবে।
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left List */}
                <div className="lg:col-span-5 space-y-3 max-h-[720px] overflow-y-auto pr-1">
                  {filteredInquiries.map((item) => {
                    const isSelected = selectedInquiry?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`w-full text-left p-4 rounded-xl transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-surface-container-high border-primary/50 shadow-lg'
                            : 'bg-surface-container border-transparent hover:bg-surface-container-high/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {item.isEncrypted && (
                              <span
                                title="এন্ড-টু-এন্ড এনক্রিপ্টেড"
                                className="material-symbols-outlined text-sm text-tertiary shrink-0"
                              >
                                {item.decryptionState === 'locked' ? 'lock' : 'verified_user'}
                              </span>
                            )}
                            <span className="font-label-lg text-label-lg text-on-surface truncate">
                              {item.name}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-md font-label-sm text-[11px] shrink-0 ${getStatusColorClass(item.status)}`}
                          >
                            {STATUS_LABELS[item.status]}
                          </span>
                        </div>

                        <div className="font-body-sm text-body-sm text-secondary truncate">
                          {item.contact}
                        </div>

                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-2">
                          {item.details}
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-surface-container-highest/50 flex items-center justify-between text-[12px] text-on-surface-variant gap-2">
                          <span className="truncate">
                            {PROJECT_TYPE_LABELS[item.projectType]} · {SOURCE_LABELS[item.source]}
                          </span>
                          <span className="shrink-0 tabular-nums">
                            {formatDateTimeBn(item.createdAtMs)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Detail Workspace */}
                {selectedInquiry && (
                  <div className="lg:col-span-7 bg-surface-container rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-surface-container-highest/60">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-label-sm text-on-surface-variant mb-1">
                          <span>{SOURCE_LABELS[selectedInquiry.source]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDateTimeBn(selectedInquiry.createdAtMs)}
                          </span>
                          {selectedInquiry.isEncrypted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-tertiary font-medium">E2EE এনক্রিপ্টেড</span>
                            </>
                          )}
                        </div>
                        <h2 className="font-headline-md text-headline-md text-on-surface">
                          {selectedInquiry.name}
                        </h2>
                        <div className="font-label-lg text-label-lg text-secondary mt-1">
                          {selectedInquiry.contact}
                        </div>
                      </div>

                      {selectedInquiry.decryptionState !== 'locked' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyContact(selectedInquiry.contact)}
                            className="px-3.5 py-2 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-bright font-label-sm text-label-sm flex items-center gap-1.5 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-base">
                              content_copy
                            </span>
                            <span>কপি</span>
                          </button>

                          {contactAction?.whatsappHref && (
                            <a
                              href={contactAction.whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-lg bg-tertiary-container/40 text-tertiary hover:bg-tertiary-container/60 font-label-sm text-label-sm flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-base">chat</span>
                              <span>হোয়াটসঅ্যাপ</span>
                            </a>
                          )}

                          {contactAction?.telHref && (
                            <a
                              href={contactAction.telHref}
                              className="px-3.5 py-2 rounded-lg bg-secondary/15 text-secondary hover:bg-secondary/25 font-label-sm text-label-sm flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-base">call</span>
                              <span>কল</span>
                            </a>
                          )}

                          {contactAction?.mailtoHref && (
                            <a
                              href={contactAction.mailtoHref}
                              className="px-3.5 py-2 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 font-label-sm text-label-sm flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-base">mail</span>
                              <span>ইমেইল</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {selectedInquiry.decryptionState === 'locked' ? (
                      <div className="p-6 rounded-xl bg-surface-container-low text-center space-y-4">
                        <span className="material-symbols-outlined text-4xl text-secondary">
                          lock
                        </span>
                        <p className="font-body-md text-body-md text-on-surface">
                          এই ইনকোয়ারিটি RSA-OAEP-256 + AES-256-GCM সাইফারটেক্সট হিসেবে সংরক্ষিত। ডিক্রিপ্ট করতে আপনার এনক্রিপশন ভল্ট আনলক করুন।
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('vault')}
                          className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md cursor-pointer"
                        >
                          ভল্ট আনলক করতে যান
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="p-3.5 rounded-xl bg-surface-container-low">
                            <div className="font-label-sm text-label-sm text-on-surface-variant">
                              প্রজেক্টের ধরন
                            </div>
                            <div className="font-label-md text-label-md text-on-surface mt-1">
                              {PROJECT_TYPE_LABELS[selectedInquiry.projectType]}
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl bg-surface-container-low">
                            <div className="font-label-sm text-label-sm text-on-surface-variant">
                              আনুমানিক বাজেট
                            </div>
                            <div className="font-label-md text-label-md text-on-surface mt-1">
                              {BUDGET_LABELS[selectedInquiry.budget]}
                            </div>
                          </div>
                          <div className="p-3.5 rounded-xl bg-surface-container-low">
                            <div className="font-label-sm text-label-sm text-on-surface-variant">
                              প্রত্যাশিত সময়সীমা
                            </div>
                            <div className="font-label-md text-label-md text-on-surface mt-1">
                              {TIMELINE_LABELS[selectedInquiry.timeline]}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="font-label-md text-label-md text-on-surface">
                            ক্লায়েন্টের বিস্তারিত বিবরণ
                          </div>
                          <div className="p-4 rounded-xl bg-surface-container-lowest font-body-md text-body-md text-on-surface leading-relaxed whitespace-pre-wrap">
                            {selectedInquiry.details}
                          </div>
                        </div>

                        <div className="space-y-4 pt-2 border-t border-surface-container-highest/60">
                          <div className="space-y-2">
                            <label className="block font-label-md text-label-md text-on-surface">
                              ফলো-আপ স্ট্যাটাস পরিবর্তন করুন
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {ALLOWED_STATUSES.map((st) => {
                                const active = draftStatus === st;
                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => setDraftStatus(st)}
                                    className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm transition-all cursor-pointer ${
                                      active
                                        ? 'bg-primary text-on-primary font-semibold shadow-sm'
                                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                                    }`}
                                  >
                                    {STATUS_LABELS[st]}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label
                                htmlFor="admin-followup-notes"
                                className="font-label-md text-label-md text-on-surface"
                              >
                                অ্যাডমিন নোট{' '}
                                {selectedInquiry.isEncrypted
                                  ? '(এনক্রিপ্টেড ফলো-আপ রেকর্ড)'
                                  : '(ব্যক্তিগত ফলো-আপ রেকর্ড)'}
                              </label>
                              <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                                {draftNotes.length}/{INQUIRY_LIMITS.adminNotesMax}
                              </span>
                            </div>
                            <textarea
                              id="admin-followup-notes"
                              value={draftNotes}
                              maxLength={INQUIRY_LIMITS.adminNotesMax}
                              onChange={(e) => setDraftNotes(e.target.value)}
                              rows={3}
                              placeholder="উদাঃ আগামীকাল বিকাল ৪টায় কল করব, বাজেট ৫০ হাজার আলোচনা হয়েছে..."
                              className="w-full p-3.5 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/60 resize-y"
                            />
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              disabled={savingUpdate}
                              onClick={handleSaveFollowUp}
                              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                            >
                              <span className="material-symbols-outlined text-lg">save</span>
                              <span>
                                {savingUpdate ? 'সংরক্ষণ হচ্ছে...' : 'আপডেট সংরক্ষণ করুন'}
                              </span>
                            </button>

                            {confirmDeleteId === selectedInquiry.id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={deleting}
                                  onClick={() => handleDelete(selectedInquiry.id)}
                                  className="px-4 py-2.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm hover:opacity-90 cursor-pointer"
                                >
                                  {deleting ? 'মুছছে...' : 'হ্যাঁ, মুছে ফেলুন'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-label-sm text-label-sm cursor-pointer"
                                >
                                  বাতিল
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(selectedInquiry.id)}
                                className="px-4 py-2.5 rounded-lg text-error hover:bg-error-container/30 font-label-sm text-label-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-base">delete</span>
                                <span>মুছে ফেলুন</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
