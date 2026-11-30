import { User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { DEFAULT_SITE_CONTENT, SiteContent } from '../data/siteContent';
import { sanitizeSiteContent } from '../utils/siteContentSanitizer';

const SITE_CONTENT_COLLECTION = 'site_content';
const MAIN_DOC_ID = 'main';

export function subscribeToSiteContent(
  onData: (content: SiteContent, isCustom: boolean) => void,
): () => void {
  const ref = doc(db, SITE_CONTENT_COLLECTION, MAIN_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_CONTENT, false);
        return;
      }
      const data = snap.data() as Partial<SiteContent>;
      onData(sanitizeSiteContent(data), true);
    },
    (error) => {
      console.warn('Site content fallback to defaults:', error);
      onData(DEFAULT_SITE_CONTENT, false);
    },
  );
}

export async function saveSiteContent(user: User, content: SiteContent): Promise<void> {
  const ref = doc(db, SITE_CONTENT_COLLECTION, MAIN_DOC_ID);
  const path = `${SITE_CONTENT_COLLECTION}/${MAIN_DOC_ID}`;
  const sanitized = sanitizeSiteContent(content);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        brand: sanitized.brand,
        contact: sanitized.contact,
        services: sanitized.services,
        projects: sanitized.projects,
        skills: sanitized.skills,
        testimonials: sanitized.testimonials,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        brand: sanitized.brand,
        contact: sanitized.contact,
        services: sanitized.services,
        projects: sanitized.projects,
        skills: sanitized.skills,
        testimonials: sanitized.testimonials,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSiteContentToDefault(): Promise<void> {
  const ref = doc(db, SITE_CONTENT_COLLECTION, MAIN_DOC_ID);
  const path = `${SITE_CONTENT_COLLECTION}/${MAIN_DOC_ID}`;
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
