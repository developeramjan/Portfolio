import { User } from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  InquiryBudget,
  InquiryProjectType,
  InquirySource,
  InquiryStatus,
  InquiryTimeline,
  RawInquiryInput,
  StoredInquiryRecord,
  sanitizeAdminUpdate,
  validateInquiryInput,
} from '../utils/inquiryValidation';
import {
  ENCRYPTION_VERSION,
  HybridCipherEnvelope,
  decryptWithPrivateKey,
  encryptWithPublicKey,
} from '../utils/cryptoVault';
import { fetchPublicVault } from './vaultService';

const INQUIRIES_COLLECTION = 'inquiries';
const ADMINS_COLLECTION = 'admins';

export interface RawFirestoreInquiryDoc {
  id: string;
  isEncrypted: boolean;
  source: InquirySource;
  status: InquiryStatus;
  createdAtMs: number;
  updatedAtMs: number;
  createdAtRaw: Timestamp | null;
  // Encrypted fields (when isEncrypted === true)
  ciphertext?: string;
  encryptedKey?: string;
  iv?: string;
  adminNotesCiphertext?: string;
  adminNotesEncryptedKey?: string;
  adminNotesIv?: string;
  // Legacy plaintext fields (when isEncrypted === false)
  name?: string;
  contact?: string;
  projectType?: InquiryProjectType;
  budget?: InquiryBudget;
  timeline?: InquiryTimeline;
  details?: string;
  adminNotes?: string;
}

export interface DecryptedInquiryView extends StoredInquiryRecord {
  isEncrypted: boolean;
  decryptionState: 'decrypted' | 'locked' | 'error' | 'plaintext';
  createdAtRaw: Timestamp | null;
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  return Date.now();
}

export async function submitInquiryToFirestore(
  input: RawInquiryInput,
): Promise<{ id: string; encrypted: boolean }> {
  const validation = validateInquiryInput(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  try {
    const publicVault = await fetchPublicVault();

    if (publicVault) {
      const sensitiveJson = JSON.stringify({
        name: validation.payload.name,
        contact: validation.payload.contact,
        projectType: validation.payload.projectType,
        budget: validation.payload.budget,
        timeline: validation.payload.timeline,
        details: validation.payload.details,
        source: validation.payload.source,
      });

      const envelope = await encryptWithPublicKey(
        publicVault.publicKey,
        sensitiveJson,
      );

      const docRef = await addDoc(collection(db, INQUIRIES_COLLECTION), {
        isEncrypted: true,
        encryptionVersion: ENCRYPTION_VERSION,
        ciphertext: envelope.ciphertext,
        encryptedKey: envelope.encryptedKey,
        iv: envelope.iv,
        source: validation.payload.source,
        status: 'new',
        adminNotesCiphertext: '',
        adminNotesEncryptedKey: '',
        adminNotesIv: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docRef.id, encrypted: true };
    }

    // Fallback before Super Admin initializes their Master Passphrase
    const docRef = await addDoc(collection(db, INQUIRIES_COLLECTION), {
      ...validation.payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, encrypted: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, INQUIRIES_COLLECTION);
  }
}

export function subscribeToRawInquiries(
  onData: (inquiries: RawFirestoreInquiryDoc[]) => void,
  onError: (error: Error) => void,
): () => void {
  const q = query(
    collection(db, INQUIRIES_COLLECTION),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: RawFirestoreInquiryDoc[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const isEncrypted = data.isEncrypted === true;
        const createdAtRaw = data.createdAt instanceof Timestamp ? data.createdAt : null;

        if (isEncrypted) {
          return {
            id: docSnap.id,
            isEncrypted: true,
            source: data.source ?? 'contact_page',
            status: data.status ?? 'new',
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
            createdAtRaw,
            ciphertext: String(data.ciphertext ?? ''),
            encryptedKey: String(data.encryptedKey ?? ''),
            iv: String(data.iv ?? ''),
            adminNotesCiphertext: String(data.adminNotesCiphertext ?? ''),
            adminNotesEncryptedKey: String(data.adminNotesEncryptedKey ?? ''),
            adminNotesIv: String(data.adminNotesIv ?? ''),
          };
        }

        return {
          id: docSnap.id,
          isEncrypted: false,
          source: data.source ?? 'contact_page',
          status: data.status ?? 'new',
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
          createdAtRaw,
          name: String(data.name ?? ''),
          contact: String(data.contact ?? ''),
          projectType: data.projectType ?? 'other',
          budget: data.budget ?? 'not_specified',
          timeline: data.timeline ?? 'not_specified',
          details: String(data.details ?? ''),
          adminNotes: String(data.adminNotes ?? ''),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function decryptRawInquiry(
  raw: RawFirestoreInquiryDoc,
  privateKey: CryptoKey | null,
): Promise<DecryptedInquiryView> {
  if (!raw.isEncrypted) {
    return {
      id: raw.id,
      name: raw.name ?? '',
      contact: raw.contact ?? '',
      projectType: raw.projectType ?? 'other',
      budget: raw.budget ?? 'not_specified',
      timeline: raw.timeline ?? 'not_specified',
      details: raw.details ?? '',
      source: raw.source,
      status: raw.status,
      adminNotes: raw.adminNotes ?? '',
      createdAtMs: raw.createdAtMs,
      updatedAtMs: raw.updatedAtMs,
      isEncrypted: false,
      decryptionState: 'plaintext',
      createdAtRaw: raw.createdAtRaw,
    };
  }

  if (!privateKey) {
    return {
      id: raw.id,
      name: 'এনক্রিপ্টেড ইনকোয়ারি (লকড)',
      contact: 'ভল্ট আনলক করে দেখুন',
      projectType: 'other',
      budget: 'not_specified',
      timeline: 'not_specified',
      details: 'এই ইনকোয়ারিটি এন্ড-টু-এন্ড এনক্রিপ্টেড। দেখতে উপরে মাস্টার পাসফ্রেজ দিয়ে ভল্ট আনলক করুন।',
      source: raw.source,
      status: raw.status,
      adminNotes: '',
      createdAtMs: raw.createdAtMs,
      updatedAtMs: raw.updatedAtMs,
      isEncrypted: true,
      decryptionState: 'locked',
      createdAtRaw: raw.createdAtRaw,
    };
  }

  try {
    const mainEnvelope: HybridCipherEnvelope = {
      ciphertext: raw.ciphertext ?? '',
      encryptedKey: raw.encryptedKey ?? '',
      iv: raw.iv ?? '',
    };
    const jsonText = await decryptWithPrivateKey(privateKey, mainEnvelope);
    const parsed = JSON.parse(jsonText) as {
      name?: string;
      contact?: string;
      projectType?: InquiryProjectType;
      budget?: InquiryBudget;
      timeline?: InquiryTimeline;
      details?: string;
    };

    let decryptedNotes = '';
    if (raw.adminNotesCiphertext && raw.adminNotesEncryptedKey && raw.adminNotesIv) {
      decryptedNotes = await decryptWithPrivateKey(privateKey, {
        ciphertext: raw.adminNotesCiphertext,
        encryptedKey: raw.adminNotesEncryptedKey,
        iv: raw.adminNotesIv,
      });
    }

    return {
      id: raw.id,
      name: String(parsed.name ?? ''),
      contact: String(parsed.contact ?? ''),
      projectType: parsed.projectType ?? 'other',
      budget: parsed.budget ?? 'not_specified',
      timeline: parsed.timeline ?? 'not_specified',
      details: String(parsed.details ?? ''),
      source: raw.source,
      status: raw.status,
      adminNotes: decryptedNotes,
      createdAtMs: raw.createdAtMs,
      updatedAtMs: raw.updatedAtMs,
      isEncrypted: true,
      decryptionState: 'decrypted',
      createdAtRaw: raw.createdAtRaw,
    };
  } catch {
    return {
      id: raw.id,
      name: 'ডিক্রিপ্ট করা যায়নি',
      contact: 'ভিন্ন কী দিয়ে এনক্রিপ্ট করা হয়েছে',
      projectType: 'other',
      budget: 'not_specified',
      timeline: 'not_specified',
      details: 'এই রেকর্ডটি বর্তমান ভল্ট কী দিয়ে ডিক্রিপ্ট করা সম্ভব হয়নি।',
      source: raw.source,
      status: raw.status,
      adminNotes: '',
      createdAtMs: raw.createdAtMs,
      updatedAtMs: raw.updatedAtMs,
      isEncrypted: true,
      decryptionState: 'error',
      createdAtRaw: raw.createdAtRaw,
    };
  }
}

export async function updateInquiryFollowUp(
  inquiry: DecryptedInquiryView,
  status: InquiryStatus,
  adminNotes: string,
  publicKey: CryptoKey | null,
): Promise<void> {
  const sanitized = sanitizeAdminUpdate(status, adminNotes);
  const path = `${INQUIRIES_COLLECTION}/${inquiry.id}`;

  try {
    if (inquiry.isEncrypted) {
      if (sanitized.adminNotes.length > 0) {
        if (!publicKey) {
          throw new Error('এনক্রিপ্টেড নোট সংরক্ষণের জন্য পাবলিক কী পাওয়া যায়নি।');
        }
        const notesEnv = await encryptWithPublicKey(publicKey, sanitized.adminNotes);
        await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiry.id), {
          status: sanitized.status,
          adminNotesCiphertext: notesEnv.ciphertext,
          adminNotesEncryptedKey: notesEnv.encryptedKey,
          adminNotesIv: notesEnv.iv,
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiry.id), {
          status: sanitized.status,
          adminNotesCiphertext: '',
          adminNotesEncryptedKey: '',
          adminNotesIv: '',
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }

    await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiry.id), {
      status: sanitized.status,
      adminNotes: sanitized.adminNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function migrateLegacyInquiryToEncrypted(
  inquiry: DecryptedInquiryView,
  publicKey: CryptoKey,
): Promise<void> {
  if (inquiry.isEncrypted || !inquiry.createdAtRaw) return;
  const path = `${INQUIRIES_COLLECTION}/${inquiry.id}`;

  try {
    const payloadJson = JSON.stringify({
      name: inquiry.name,
      contact: inquiry.contact,
      projectType: inquiry.projectType,
      budget: inquiry.budget,
      timeline: inquiry.timeline,
      details: inquiry.details,
      source: inquiry.source,
    });
    const mainEnv = await encryptWithPublicKey(publicKey, payloadJson);

    let adminNotesCiphertext = '';
    let adminNotesEncryptedKey = '';
    let adminNotesIv = '';
    if (inquiry.adminNotes.trim().length > 0) {
      const notesEnv = await encryptWithPublicKey(publicKey, inquiry.adminNotes.trim());
      adminNotesCiphertext = notesEnv.ciphertext;
      adminNotesEncryptedKey = notesEnv.encryptedKey;
      adminNotesIv = notesEnv.iv;
    }

    // Full overwrite wipes all legacy plaintext fields from Firestore while preserving createdAt
    await setDoc(doc(db, INQUIRIES_COLLECTION, inquiry.id), {
      isEncrypted: true,
      encryptionVersion: ENCRYPTION_VERSION,
      ciphertext: mainEnv.ciphertext,
      encryptedKey: mainEnv.encryptedKey,
      iv: mainEnv.iv,
      source: inquiry.source,
      status: inquiry.status,
      adminNotesCiphertext,
      adminNotesEncryptedKey,
      adminNotesIv,
      createdAt: inquiry.createdAtRaw,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryById(inquiryId: string): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  try {
    await deleteDoc(doc(db, INQUIRIES_COLLECTION, inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function isVerifiedAdminUser(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
  );
}

export async function syncAdminProfile(user: User): Promise<void> {
  if (!isVerifiedAdminUser(user)) return;
  const adminRef = doc(db, ADMINS_COLLECTION, user.uid);
  const path = `${ADMINS_COLLECTION}/${user.uid}`;

  try {
    const snap = await getDoc(adminRef);
    const displayName = (user.displayName || 'সৈয়দ রমজান ইসলাম').trim().slice(0, 120);
    const email = (user.email || PRIMARY_ADMIN_EMAIL).trim().slice(0, 160);

    if (!snap.exists()) {
      await setDoc(adminRef, {
        email,
        displayName,
        role: 'super_admin',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(adminRef, {
        email,
        displayName,
        role: 'super_admin',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
