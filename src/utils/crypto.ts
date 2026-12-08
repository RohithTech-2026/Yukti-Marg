import type { HashedSecret } from '../types/app';

const DEFAULT_ITERATIONS = 100_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(hex.length / 2);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Constant-time string comparison to reduce timing side-channels during verification.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getSubtleCrypto(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API is not available in this environment.');
  }
  return subtle;
}

async function derivePbkdf2Hex(
  secret: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<string> {
  const subtle = getSubtleCrypto();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

/**
 * Generates a salted PBKDF2-SHA256 hash record for passwords and App Lock secrets.
 */
export async function hashSecret(
  secret: string,
  iterations: number = DEFAULT_ITERATIONS
): Promise<HashedSecret> {
  const saltBuffer = new ArrayBuffer(16);
  const saltBytes = new Uint8Array(saltBuffer);
  globalThis.crypto.getRandomValues(saltBytes);
  const hash = await derivePbkdf2Hex(secret, saltBytes, iterations);

  return {
    salt: bytesToHex(saltBytes),
    hash,
    iterations,
    algorithm: 'PBKDF2-SHA256',
  };
}

/**
 * Verifies a plaintext input against a stored salted PBKDF2-SHA256 hash.
 */
export async function verifySecret(
  candidate: string,
  record: HashedSecret
): Promise<boolean> {
  if (!candidate || !record?.salt || !record?.hash) {
    return false;
  }
  const saltBytes = hexToBytes(record.salt);
  const derivedHash = await derivePbkdf2Hex(candidate, saltBytes, record.iterations);
  return constantTimeEqual(derivedHash, record.hash);
}
