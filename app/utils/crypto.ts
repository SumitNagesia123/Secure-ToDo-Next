/**
 * Cryptographic helper utilities for FortressTodo.
 * Uses native Web Crypto API (supported in all modern browsers).
 */

// Convert ArrayBuffer or SharedArrayBuffer to Base64 string
export function arrayBufferToBase64(buffer: ArrayBufferLike): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Convert Base64 string to ArrayBuffer
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// Generate a cryptographically secure random salt (16 bytes)
export function generateSalt(): Uint8Array {
  return window.crypto.getRandomValues(new Uint8Array(16));
}

// Generate a cryptographically secure random IV (12 bytes for AES-GCM)
export function generateIv(): Uint8Array {
  return window.crypto.getRandomValues(new Uint8Array(12));
}

/**
 * Derive a 256-bit AES-GCM key from a passphrase and salt using PBKDF2.
 */
export async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passphraseBytes = encoder.encode(passphrase);

  // Import the raw passphrase bytes as a key
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    passphraseBytes,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Derive the AES-GCM key
  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false, // key is not exportable
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt plaintext using AES-GCM 256-bit.
 * Returns Base64-encoded ciphertext and IV.
 */
export async function encryptText(
  plaintext: string,
  key: CryptoKey
): Promise<{ ciphertext: string; iv: string }> {
  const encoder = new TextEncoder();
  const plaintextBytes = encoder.encode(plaintext);
  const iv = generateIv();

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
    },
    key,
    plaintextBytes
  );

  return {
    ciphertext: arrayBufferToBase64(ciphertextBuffer),
    iv: arrayBufferToBase64(iv.buffer),
  };
}

/**
 * Decrypt AES-GCM 255-bit ciphertext.
 * Expects Base64-encoded ciphertext and IV.
 */
export async function decryptText(
  ciphertext: string,
  iv: string,
  key: CryptoKey
): Promise<string> {
  const ciphertextBuffer = base64ToArrayBuffer(ciphertext);
  const ivBuffer = base64ToArrayBuffer(iv);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(ivBuffer) as BufferSource,
    },
    key,
    ciphertextBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

/**
 * Create a vault verification block.
 * Encrypts a known string so we can verify if a password is correct.
 */
export async function createVerificationBlock(
  key: CryptoKey
): Promise<{ ciphertext: string; iv: string }> {
  return await encryptText('FortressTodo-Verification-Payload', key);
}

/**
 * Verify if a key is correct by attempting to decrypt the verification block.
 */
export async function verifyKey(
  ciphertext: string,
  iv: string,
  key: CryptoKey
): Promise<boolean> {
  try {
    const decrypted = await decryptText(ciphertext, iv, key);
    return decrypted === 'FortressTodo-Verification-Payload';
  } catch (e) {
    return false;
  }
}

/**
 * Generate a SHA-256 hash of a string (useful for password hashing).
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
