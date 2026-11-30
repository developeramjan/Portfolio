export const ENCRYPTION_VERSION = 'RSA-OAEP-256+AES-256-GCM-v1' as const;
export const VAULT_KDF = 'PBKDF2-SHA256' as const;
export const VAULT_KDF_ITERATIONS = 310000;
export const MIN_VAULT_PASSPHRASE_LENGTH = 10;

export interface VaultPublicDocument {
  algorithm: typeof ENCRYPTION_VERSION;
  publicKeySpki: string;
  keyFingerprint: string;
}

export interface VaultPrivateDocument {
  algorithm: typeof ENCRYPTION_VERSION;
  kdf: typeof VAULT_KDF;
  kdfIterations: number;
  salt: string;
  iv: string;
  encryptedPrivateKey: string;
  keyFingerprint: string;
}

export interface HybridCipherEnvelope {
  ciphertext: string;
  encryptedKey: string;
  iv: string;
}

function getSubtleCrypto(): SubtleCrypto {
  const c = globalThis.crypto;
  if (!c?.subtle) {
    throw new Error('এই ব্রাউজারে Web Crypto API সাপোর্ট পাওয়া যায়নি।');
  }
  return c.subtle;
}

function getRandomBytes(length: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(length));
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function derivePassphraseKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usages,
  );
}

export async function computePublicKeyFingerprint(spkiBytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const subtle = getSubtleCrypto();
  const digest = await subtle.digest('SHA-256', spkiBytes);
  return bytesToHex(new Uint8Array(digest));
}

export async function createEncryptionVault(passphrase: string): Promise<{
  publicDoc: VaultPublicDocument;
  privateDoc: VaultPrivateDocument;
  publicKey: CryptoKey;
  privateKey: CryptoKey;
}> {
  if (passphrase.trim().length < MIN_VAULT_PASSPHRASE_LENGTH) {
    throw new Error(
      `মাস্টার পাসফ্রেজ কমপক্ষে ${MIN_VAULT_PASSPHRASE_LENGTH} অক্ষরের হতে হবে।`,
    );
  }

  const subtle = getSubtleCrypto();
  const keyPair = await subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  );

  const spkiBuffer = await subtle.exportKey('spki', keyPair.publicKey);
  const spkiBytes = new Uint8Array(spkiBuffer);
  const publicKeySpki = bytesToBase64(spkiBytes);
  const keyFingerprint = await computePublicKeyFingerprint(spkiBytes);

  const pkcs8Buffer = await subtle.exportKey('pkcs8', keyPair.privateKey);
  const salt = getRandomBytes(16);
  const iv = getRandomBytes(12);
  const wrappingKey = await derivePassphraseKey(
    passphrase,
    salt,
    VAULT_KDF_ITERATIONS,
    ['encrypt'],
  );

  const encryptedPrivateBuf = await subtle.encrypt(
    { name: 'AES-GCM', iv },
    wrappingKey,
    pkcs8Buffer,
  );

  return {
    publicDoc: {
      algorithm: ENCRYPTION_VERSION,
      publicKeySpki,
      keyFingerprint,
    },
    privateDoc: {
      algorithm: ENCRYPTION_VERSION,
      kdf: VAULT_KDF,
      kdfIterations: VAULT_KDF_ITERATIONS,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      encryptedPrivateKey: bytesToBase64(new Uint8Array(encryptedPrivateBuf)),
      keyFingerprint,
    },
    publicKey: keyPair.publicKey,
    privateKey: keyPair.privateKey,
  };
}

export async function importPublicKey(publicKeySpki: string): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const spkiBytes = base64ToBytes(publicKeySpki);
  return subtle.importKey(
    'spki',
    spkiBytes,
    {
      name: 'RSA-OAEP',
      hash: 'SHA-256',
    },
    false,
    ['encrypt'],
  );
}

export async function unlockPrivateKey(
  privateDoc: VaultPrivateDocument,
  passphrase: string,
): Promise<CryptoKey> {
  if (!passphrase) {
    throw new Error('মাস্টার পাসফ্রেজ লিখুন।');
  }

  const subtle = getSubtleCrypto();
  const salt = base64ToBytes(privateDoc.salt);
  const iv = base64ToBytes(privateDoc.iv);
  const encryptedBytes = base64ToBytes(privateDoc.encryptedPrivateKey);

  try {
    const wrappingKey = await derivePassphraseKey(
      passphrase,
      salt,
      privateDoc.kdfIterations,
      ['decrypt'],
    );
    const pkcs8Buffer = await subtle.decrypt(
      { name: 'AES-GCM', iv },
      wrappingKey,
      encryptedBytes,
    );

    return await subtle.importKey(
      'pkcs8',
      pkcs8Buffer,
      {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      },
      false,
      ['decrypt'],
    );
  } catch {
    throw new Error('ভুল মাস্টার পাসফ্রেজ! সঠিক পাসফ্রেজ দিয়ে আবার চেষ্টা করুন।');
  }
}

export async function encryptWithPublicKey(
  publicKey: CryptoKey,
  plaintext: string,
): Promise<HybridCipherEnvelope> {
  const subtle = getSubtleCrypto();
  const encoder = new TextEncoder();

  // Fresh ephemeral AES-256-GCM data key per record
  const aesKey = await subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
  const iv = getRandomBytes(12);
  const ciphertextBuf = await subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoder.encode(plaintext),
  );

  const rawAesKey = await subtle.exportKey('raw', aesKey);
  const wrappedKeyBuf = await subtle.encrypt(
    { name: 'RSA-OAEP' },
    publicKey,
    rawAesKey,
  );

  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertextBuf)),
    encryptedKey: bytesToBase64(new Uint8Array(wrappedKeyBuf)),
    iv: bytesToBase64(iv),
  };
}

export async function decryptWithPrivateKey(
  privateKey: CryptoKey,
  envelope: HybridCipherEnvelope,
): Promise<string> {
  const subtle = getSubtleCrypto();
  const decoder = new TextDecoder();

  const rawAesKey = await subtle.decrypt(
    { name: 'RSA-OAEP' },
    privateKey,
    base64ToBytes(envelope.encryptedKey),
  );

  const aesKey = await subtle.importKey(
    'raw',
    rawAesKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );

  const plaintextBuf = await subtle.decrypt(
    { name: 'AES-GCM', iv: base64ToBytes(envelope.iv) },
    aesKey,
    base64ToBytes(envelope.ciphertext),
  );

  return decoder.decode(plaintextBuf);
}
