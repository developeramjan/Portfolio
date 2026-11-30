import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  ENCRYPTION_VERSION,
  VAULT_KDF,
  VaultPrivateDocument,
  VaultPublicDocument,
  importPublicKey,
} from '../utils/cryptoVault';

const SECURITY_COLLECTION = 'security';
const VAULT_PUBLIC_ID = 'vault_public';
const VAULT_PRIVATE_ID = 'vault_private';

export interface LoadedPublicVault {
  doc: VaultPublicDocument;
  publicKey: CryptoKey;
}

export async function fetchPublicVault(): Promise<LoadedPublicVault | null> {
  try {
    const snap = await getDoc(doc(db, SECURITY_COLLECTION, VAULT_PUBLIC_ID));
    if (!snap.exists()) return null;
    const data = snap.data();
    const publicDoc: VaultPublicDocument = {
      algorithm: ENCRYPTION_VERSION,
      publicKeySpki: String(data.publicKeySpki ?? ''),
      keyFingerprint: String(data.keyFingerprint ?? ''),
    };
    if (!publicDoc.publicKeySpki) return null;
    const publicKey = await importPublicKey(publicDoc.publicKeySpki);
    return { doc: publicDoc, publicKey };
  } catch (error) {
    // Public visitors should not crash if offline; log cleanly via handler only on permission issues
    console.warn('Could not fetch public encryption vault:', error);
    return null;
  }
}

export async function fetchPrivateVaultEnvelope(): Promise<VaultPrivateDocument | null> {
  const path = `${SECURITY_COLLECTION}/${VAULT_PRIVATE_ID}`;
  try {
    const snap = await getDoc(doc(db, SECURITY_COLLECTION, VAULT_PRIVATE_ID));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      algorithm: ENCRYPTION_VERSION,
      kdf: VAULT_KDF,
      kdfIterations: Number(data.kdfIterations ?? 310000),
      salt: String(data.salt ?? ''),
      iv: String(data.iv ?? ''),
      encryptedPrivateKey: String(data.encryptedPrivateKey ?? ''),
      keyFingerprint: String(data.keyFingerprint ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveEncryptionVault(
  user: User,
  publicDoc: VaultPublicDocument,
  privateDoc: VaultPrivateDocument,
): Promise<void> {
  const pubRef = doc(db, SECURITY_COLLECTION, VAULT_PUBLIC_ID);
  const privRef = doc(db, SECURITY_COLLECTION, VAULT_PRIVATE_ID);
  const path = `${SECURITY_COLLECTION}/${VAULT_PUBLIC_ID}+${VAULT_PRIVATE_ID}`;

  try {
    const [pubSnap, privSnap] = await Promise.all([getDoc(pubRef), getDoc(privRef)]);
    const batch = writeBatch(db);

    if (pubSnap.exists()) {
      batch.update(pubRef, {
        algorithm: publicDoc.algorithm,
        publicKeySpki: publicDoc.publicKeySpki,
        keyFingerprint: publicDoc.keyFingerprint,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(pubRef, {
        algorithm: publicDoc.algorithm,
        publicKeySpki: publicDoc.publicKeySpki,
        keyFingerprint: publicDoc.keyFingerprint,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (privSnap.exists()) {
      batch.update(privRef, {
        algorithm: privateDoc.algorithm,
        kdf: privateDoc.kdf,
        kdfIterations: privateDoc.kdfIterations,
        salt: privateDoc.salt,
        iv: privateDoc.iv,
        encryptedPrivateKey: privateDoc.encryptedPrivateKey,
        keyFingerprint: privateDoc.keyFingerprint,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(privRef, {
        algorithm: privateDoc.algorithm,
        kdf: privateDoc.kdf,
        kdfIterations: privateDoc.kdfIterations,
        salt: privateDoc.salt,
        iv: privateDoc.iv,
        encryptedPrivateKey: privateDoc.encryptedPrivateKey,
        keyFingerprint: privateDoc.keyFingerprint,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
