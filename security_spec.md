# Security Specification — Portfolio Backend, Super Admin CMS & E2EE Vault

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside `/inquiries/{inquiryId}`, `/admins/{adminId}`, `/security/{vault_public|vault_private}`, and `/site_content/main` is unconditionally denied.
2. **Super Admin Identity Hardening**: Privileged reads/writes require `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'itramjanislam@gmail.com'`. Unverified tokens or non-admin Google accounts are denied everywhere.
3. **End-to-End Encrypted Inquiries**:
   - Visitors may create an encrypted inquiry (`isEncrypted == true`, `ciphertext`, `encryptedKey`, `iv`, `status == 'new'`, empty encrypted admin notes) OR legacy pre-vault inquiry (`status == 'new'`, `adminNotes == ''`).
   - Visitors can NEVER read, list, update, or delete `/inquiries`.
   - Once encrypted (`isEncrypted == true`), an inquiry can NEVER be downgraded to plaintext, and `ciphertext`, `encryptedKey`, `iv`, `source`, `isEncrypted`, `encryptionVersion`, and `createdAt` are immutable.
   - Super Admin can upgrade a legacy inquiry to encrypted (`!('isEncrypted' in existing()) -> isValidEncryptedInquiry(incoming())`), preserving `createdAt`.
4. **Zero-Knowledge Encryption Vault Isolation**:
   - `/security/vault_public` is readable (`get` only, no `list`) so visitors can fetch the RSA-OAEP public key to encrypt outgoing inquiries. Only Super Admin may create/update it, and `updatedBy == request.auth.uid`.
   - `/security/vault_private` (containing the PBKDF2 + AES-256-GCM encrypted private key) is readable and writable (`get`, `create`, `update`) EXCLUSIVELY by the Super Admin. No public or non-admin access is ever permitted.
   - Deletion of `/security/*` documents is forbidden to prevent accidental permanent key loss.
5. **Super Admin Full-Website CMS (`/site_content/main`)**:
   - Public visitors may `get` ONLY `/site_content/main` (no `list`, no writes).
   - Only Super Admin may `create`, `update`, or `delete` `/site_content/main`, with strict schema, type, size, and bounded array checks (`projects <= 30`, `testimonials <= 30`), `updatedBy == request.auth.uid`, and server timestamps (`request.time`).
6. **Evaluation Order & Cost Guard**: Auth -> Static Validation -> Relational Lookups. Zero `get()`/`exists()` inside `allow list`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Encrypted Inquiry**: Visitor submits encrypted inquiry with extra `"isAdmin": true` ghost field -> DENIED (`hasOnly`).
2. **Email Spoofing Attack**: Attacker signs in with `email: 'itramjanislam@gmail.com'` and `email_verified: false` -> DENIED (`isVerifiedUser`).
3. **PII Blanket Read / List**: Non-admin user attempts `get` or `list` on `/inquiries` -> DENIED.
4. **Private Key Vault Exfiltration**: Visitor or non-admin user attempts `get` on `/security/vault_private` -> DENIED.
5. **Public Key Hijacking**: Non-admin attempts `update` on `/security/vault_public` to swap in attacker's RSA key -> DENIED.
6. **Unauthorized Website Defacement**: Non-admin attempts `update` or `create` on `/site_content/main` -> DENIED.
7. **Encrypted Inquiry Downgrade Attack**: Admin or attacker attempts to overwrite an `isEncrypted: true` inquiry with plaintext fields -> DENIED.
8. **Immutable Ciphertext Tampering**: Admin update attempts to alter `ciphertext` or `createdAt` on an encrypted inquiry -> DENIED.
9. **Client Timestamp Forgery**: Create/update supplies backdated client timestamp instead of `request.time` -> DENIED.
10. **ID Poisoning / Denial of Wallet**: 1.5KB junk document ID or oversized >16KB ciphertext -> DENIED (`isValidId` + `.size()`).
11. **Vault Key Destruction**: Attempt to `delete` `/security/vault_public` or `/security/vault_private` -> DENIED.
12. **CMS Array Flooding**: Super Admin CMS write attempts >30 projects or >30 testimonials or spoofed `updatedBy != request.auth.uid` -> DENIED.
